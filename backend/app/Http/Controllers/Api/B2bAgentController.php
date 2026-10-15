<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\B2bAgentRequest;
use App\Http\Requests\CommissionUpdateRequest;
use App\Http\Requests\WalletAdjustmentRequest;
use App\Http\Resources\B2bAgentResource;
use App\Http\Resources\WalletTransactionResource;
use App\Models\B2bAgent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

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
            $query->where('status', $request->status);
        }

        if ($request->filled('tier')) {
            $query->where('tier', $request->tier);
        }

        if ($request->filled('search')) {
            $search = '%' . $request->search . '%';
            $query->where(function ($q) use ($search) {
                $q->where('company_name', 'like', $search)
                    ->orWhere('agent_code', 'like', $search)
                    ->orWhere('contact_person', 'like', $search)
                    ->orWhere('email', 'like', $search)
                    ->orWhere('phone', 'like', $search);
            });
        }

        $agents = $query->latest('id')->get();

        return $this->successResponse(
            B2bAgentResource::collection($agents),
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

        if (empty($data['agent_code'])) {
            $nextId = (B2bAgent::max('id') ?? 0) + 901;
            $code = 'AGT-' . $nextId;
            while (B2bAgent::where('agent_code', $code)->exists()) {
                $nextId++;
                $code = 'AGT-' . $nextId;
            }
            $data['agent_code'] = $code;
        }

        $agent = B2bAgent::create($data);

        return $this->successResponse(
            new B2bAgentResource($agent),
            'B2B agent registered successfully.',
            201
        );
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

        $newRate = (float) $request->commission_rate;
        $agent->update(['commission_rate' => $newRate]);

        return $this->successResponse(
            new B2bAgentResource($agent->fresh()),
            'Commission rate updated successfully.',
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

        $amount = (float) ($request->amount_kwd ?? $request->amount);
        $type = $request->type ?? 'credit';
        $description = $request->description ?? ($type === 'credit' ? 'Wallet top-up' : 'Wallet adjustment');
        $refBookingId = $request->reference_booking_id ?? null;

        $tx = $type === 'debit'
            ? $agent->debitWallet($amount, $description, $refBookingId)
            : $agent->creditWallet($amount, $description, $refBookingId);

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
     * Remove the specified B2B agent.
     */
    public function destroy(string $id): JsonResponse
    {
        $agent = B2bAgent::where('id', is_numeric($id) ? (int) $id : 0)
            ->orWhere('agent_code', $id)
            ->first();

        if (! $agent) {
            return $this->errorResponse('B2B agent not found.', 404);
        }

        $agent->delete();

        return $this->successResponse(
            null,
            'B2B agent deleted successfully.'
        );
    }
}
