<?php

namespace App\Http\Controllers\Api;

use App\Enums\AgentStatus;
use App\Exceptions\InsufficientWalletBalanceException;
use App\Http\Controllers\Controller;
use App\Http\Requests\B2bAgentRequest;
use App\Http\Requests\B2bRegistrationRequest;
use App\Http\Requests\CommissionUpdateRequest;
use App\Http\Requests\WalletAdjustmentRequest;
use App\Http\Resources\B2bAgentResource;
use App\Http\Resources\WalletTransactionResource;
use App\Models\AgentDocument;
use App\Models\B2bAgent;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

class B2bAgentController extends Controller
{
    use ApiResponseTrait;

    /**
     * Display a listing of B2B partner agencies.
     */
    public function index(Request $request): JsonResponse
    {
        $query = B2bAgent::query();

        if ($request->filled('status') && $request->status !== 'الكل') {
            $query->where('status', AgentStatus::normalize($request->status));
        }

        if ($request->boolean('trashed')) {
            $query->onlyTrashed();
        }

        if ($request->filled('tier')) {
            $query->where('tier', $request->tier);
        }

        if ($request->filled('search')) {
            $search = '%'.$request->search.'%';
            $query->where(function ($q) use ($search) {
                $q->where('company_name', 'like', $search)
                    ->orWhere('agent_code', 'like', $search)
                    ->orWhere('contact_person', 'like', $search)
                    ->orWhere('email', 'like', $search)
                    ->orWhere('phone', 'like', $search);
            });
        }

        return $this->respondWithList(
            $query->latest('id'),
            $request,
            B2bAgentResource::class,
            'B2B agents retrieved successfully.'
        );
    }

    /**
     * Display the specified B2B agent.
     */
    public function show(string $id): JsonResponse
    {
        $agent = B2bAgent::where('id', is_numeric($id) ? (int) $id : 0)
            ->orWhere('agent_code', $id)
            ->with(['walletTransactions' => function ($q) {
                $q->latest();
            }, 'bookings' => function ($q) {
                $q->latest();
            }])
            ->first();

        if (! $agent) {
            return $this->errorResponse('B2B agent not found.', 404);
        }

        Gate::authorize('view', $agent);

        return $this->successResponse(
            new B2bAgentResource($agent),
            'B2B agent retrieved successfully.'
        );
    }

    /**
     * Store a newly created B2B agent.
     */
    public function store(B2bAgentRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['agent_code'] ??= $this->nextAgentCode();

        // An opening balance is recorded as a ledger credit, never written straight into the column.
        $openingBalance = round((float) ($data['wallet_balance_kwd'] ?? 0), 3);
        $loginPassword = $data['login_password'] ?? null;
        unset($data['wallet_balance_kwd'], $data['login_password']);

        $agent = DB::transaction(function () use ($data, $openingBalance, $loginPassword) {
            $agent = B2bAgent::create($data);

            if ($openingBalance > 0) {
                $agent->creditWallet($openingBalance, 'رصيد افتتاحي');
            }

            if (! empty($loginPassword)) {
                User::create([
                    'name' => $agent->contact_person,
                    'email' => $agent->email,
                    'phone' => $agent->phone,
                    'role' => 'customer',
                    'password' => Hash::make($loginPassword),
                    'agent_id' => $agent->id,
                    'active' => true,
                ]);
            }

            return $agent;
        });

        return $this->successResponse(
            new B2bAgentResource($agent),
            'B2B agent registered successfully.',
            201
        );
    }

    /**
     * Public agency self-registration: creates a pending agency plus its login account.
     * Commercial terms (status, tier, commission, wallet) are never taken from the request.
     */
    public function register(B2bRegistrationRequest $request): JsonResponse
    {
        $data = $request->validated();
        $storedPaths = [];

        try {
            $agent = $this->createRegistration($request, $data, $storedPaths);
        } catch (\Throwable $e) {
            // The transaction rolled back; don't leave orphaned files behind either
            Storage::disk('local')->delete($storedPaths);
            throw $e;
        }

        return $this->registered($agent);
    }

    private function createRegistration(B2bRegistrationRequest $request, array $data, array &$storedPaths): B2bAgent
    {
        return DB::transaction(function () use ($request, $data, &$storedPaths) {
            $agent = B2bAgent::create([
                'agent_code' => $this->nextAgentCode(),
                'company_name' => $data['company_name'],
                'contact_person' => $data['contact_person'],
                'email' => $data['email'],
                'phone' => $data['phone'],
                'country' => $data['country'] ?? 'الكويت',
                'city' => $data['city'] ?? null,
                'license_number' => $data['license_number'] ?? null,
                'cr_number' => $data['cr_number'] ?? null,
                'status' => AgentStatus::Pending,
            ]);

            User::create([
                'name' => $data['contact_person'],
                'email' => $data['email'],
                'phone' => $data['phone'],
                'role' => 'customer',
                'password' => Hash::make($data['password']),
                'agent_id' => $agent->id,
                'active' => true,
            ]);

            // Private disk: the files are never publicly reachable, staff download them through the API.
            foreach ($request->file('documents', []) as $file) {
                $path = $file->store("agent-documents/{$agent->id}", 'local');
                $storedPaths[] = $path;
                AgentDocument::create([
                    'b2b_agent_id' => $agent->id,
                    'original_name' => mb_substr($file->getClientOriginalName(), 0, 255),
                    'path' => $path,
                    'mime_type' => $file->getMimeType(),
                    'size_bytes' => $file->getSize(),
                ]);
            }

            return $agent;
        });
    }

    private function registered(B2bAgent $agent): JsonResponse
    {
        return $this->successResponse(
            new B2bAgentResource($agent->fresh()),
            'Registration received. Your agency will be reviewed before activation.',
            201
        );
    }

    private function nextAgentCode(): string
    {
        $next = (B2bAgent::withTrashed()->max('id') ?? 0) + 901;
        while (B2bAgent::withTrashed()->where('agent_code', 'AGT-'.$next)->exists()) {
            $next++;
        }

        return 'AGT-'.$next;
    }

    /**
     * Update the specified B2B agent.
     */
    public function update(B2bAgentRequest $request, string $id): JsonResponse
    {
        $agent = B2bAgent::where('id', is_numeric($id) ? (int) $id : 0)
            ->orWhere('agent_code', $id)
            ->first();

        if (! $agent) {
            return $this->errorResponse('B2B agent not found.', 404);
        }

        Gate::authorize('update', $agent);

        $agent->update($request->validated());

        return $this->successResponse(
            new B2bAgentResource($agent->fresh()),
            'B2B agent updated successfully.'
        );
    }

    /**
     * Update custom commission rate for B2B agent (PUT / PATCH).
     */
    public function updateCommission(CommissionUpdateRequest $request, string $id): JsonResponse
    {
        $agent = B2bAgent::where('id', is_numeric($id) ? (int) $id : 0)
            ->orWhere('agent_code', $id)
            ->first();

        if (! $agent) {
            return $this->errorResponse('B2B agent not found.', 404);
        }

        Gate::authorize('update', $agent);

        $newRate = (float) $request->commission_rate;
        $updates = ['commission_rate' => $newRate];

        if ($request->boolean('approve')) {
            $updates['status'] = AgentStatus::Approved;
        }

        if ($request->filled('tier')) {
            $updates['tier'] = $request->input('tier');
        }

        $agent->update($updates);

        return $this->successResponse(
            new B2bAgentResource($agent->fresh()),
            $request->boolean('approve')
                ? 'Agent approved with custom commission rate successfully.'
                : 'Commission rate updated successfully.',
            200,
            ['commission_rate' => $newRate]
        );
    }

    /**
     * Credit or debit funds in agent prepaid wallet with auditable transaction.
     */
    public function adjustWallet(WalletAdjustmentRequest $request, string $id): JsonResponse
    {
        $agent = B2bAgent::where('id', is_numeric($id) ? (int) $id : 0)
            ->orWhere('agent_code', $id)
            ->first();

        if (! $agent) {
            return $this->errorResponse('B2B agent not found.', 404);
        }

        Gate::authorize('adjustWallet', $agent);

        $amount = (float) ($request->amount_kwd ?? $request->amount);
        $type = $request->type ?? 'credit';
        $description = $request->description ?? ($type === 'credit' ? 'Wallet top-up' : 'Wallet adjustment');
        $refBookingId = $request->reference_booking_id ?? null;

        try {
            $tx = $type === 'debit'
                ? $agent->debitWallet($amount, $description, $refBookingId)
                : $agent->creditWallet($amount, $description, $refBookingId);
        } catch (InsufficientWalletBalanceException $e) {
            return $this->errorResponse($e->getMessage(), 422, null, 'INSUFFICIENT_WALLET_BALANCE');
        }

        $agent->refresh();

        return response()->json([
            'success' => true,
            'message' => 'Wallet balance adjusted successfully.',
            'data' => new B2bAgentResource($agent),
            'transaction' => new WalletTransactionResource($tx),
            'wallet_balance_kwd' => (float) $agent->wallet_balance_kwd,
            'transaction_id' => $tx->id,
        ], 200);
    }

    /**
     * Return current customer's linked B2B profile and live wallet balance.
     */
    public function profile(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($user->agent_id) {
            $user->load('agent');
        }

        $agent = $user->agent;

        return response()->json([
            'success' => true,
            'message' => 'Profile retrieved successfully.',
            'data' => [
                'user' => $user,
                'agent' => $agent ? new B2bAgentResource($agent) : null,
                'wallet_balance_kwd' => $agent ? (float) $agent->wallet_balance_kwd : 0.000,
                'commission_rate' => $agent ? (float) $agent->commission_rate : 0.00,
            ],
            'user' => $user,
            'agent' => $agent ? new B2bAgentResource($agent) : null,
        ], 200);
    }

    /**
     * Bring back a soft-deleted agency (its ledger and bookings were never removed).
     * Its logins stay deactivated until staff re-enable them.
     */
    public function restore(string $id): JsonResponse
    {
        $agent = B2bAgent::onlyTrashed()
            ->where(fn ($q) => $q->where('id', is_numeric($id) ? (int) $id : 0)->orWhere('agent_code', $id))
            ->first();

        if (! $agent) {
            return $this->errorResponse('Deleted B2B agent not found.', 404);
        }

        Gate::authorize('restore', $agent);

        $agent->restore();

        return $this->successResponse(new B2bAgentResource($agent->fresh()), 'B2B agent restored.');
    }

    /**
     * Soft-delete the specified B2B agent; wallet history and bookings are kept.
     */
    public function destroy(string $id): JsonResponse
    {
        $agent = B2bAgent::where('id', is_numeric($id) ? (int) $id : 0)
            ->orWhere('agent_code', $id)
            ->first();

        if (! $agent) {
            return $this->errorResponse('B2B agent not found.', 404);
        }

        Gate::authorize('delete', $agent);

        $agent->delete();

        return $this->successResponse(
            null,
            'B2B agent deleted successfully.'
        );
    }
}
