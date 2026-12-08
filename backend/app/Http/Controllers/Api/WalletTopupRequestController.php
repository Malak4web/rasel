<?php

namespace App\Http\Controllers\Api;

use App\Enums\AgentStatus;
use App\Http\Controllers\Controller;
use App\Models\WalletTopupRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

/**
 * There is no payment gateway: an agency pays by bank transfer and files a top-up request;
 * staff check the transfer and approve it, which credits the wallet through the ledger.
 */
class WalletTopupRequestController extends Controller
{
    use ApiResponseTrait;

    public function customerIndex(Request $request): JsonResponse
    {
        $agentId = $request->user()->agent_id;
        if (! $agentId) {
            return $this->errorResponse('Only agency accounts have a wallet.', 403);
        }

        $items = WalletTopupRequest::with('agent')->where('b2b_agent_id', $agentId)->latest('id')->get();

        return $this->successResponse($items->map->toApiArray(), 'Top-up requests retrieved.');
    }

    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        Gate::authorize('create', WalletTopupRequest::class);

        $data = $request->validate([
            'amount_kwd' => 'required|numeric|min:1|max:100000',
            'transfer_reference' => 'required|string|max:100',
            'notes' => 'nullable|string|max:1000',
        ]);

        $topup = WalletTopupRequest::create($data + [
            'b2b_agent_id' => $user->agent_id,
            'requested_by' => $user->id,
            'status' => WalletTopupRequest::PENDING,
        ]);

        return $this->successResponse($topup->load('agent')->toApiArray(), 'Top-up request submitted for review.', 201);
    }

    public function adminIndex(Request $request): JsonResponse
    {
        $query = WalletTopupRequest::with('agent')->latest('id');
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        return $this->successResponse($query->get()->map->toApiArray(), 'Top-up requests retrieved.');
    }

    public function approve(Request $request, int $id): JsonResponse
    {
        return $this->review($request, $id, approve: true);
    }

    public function reject(Request $request, int $id): JsonResponse
    {
        return $this->review($request, $id, approve: false);
    }

    private function review(Request $request, int $id, bool $approve): JsonResponse
    {
        $note = $request->validate(['review_note' => 'nullable|string|max:255'])['review_note'] ?? null;

        // The request row is locked so two staff members can't both approve (and double-credit) it.
        [$status, $message, $topup] = DB::transaction(function () use ($request, $id, $approve, $note) {
            $topup = WalletTopupRequest::whereKey($id)->lockForUpdate()->first();

            if (! $topup) {
                return [404, 'Top-up request not found.', null];
            }
            Gate::forUser($request->user())->authorize('review', $topup);

            if ($topup->status !== WalletTopupRequest::PENDING) {
                return [409, 'This request has already been reviewed.', $topup];
            }

            $fields = [
                'status' => $approve ? WalletTopupRequest::APPROVED : WalletTopupRequest::REJECTED,
                'reviewed_by' => $request->user()->id,
                'reviewed_at' => now(),
                'review_note' => $note,
            ];

            if ($approve) {
                $agent = $topup->agent;
                if (! $agent || $agent->trashed()) {
                    return [422, 'Cannot approve top-up request for a deleted agency.', $topup];
                }
                if ($agent->status !== AgentStatus::Approved) {
                    return [422, 'Cannot approve top-up request for an agency that is not approved.', $topup];
                }
                $tx = $agent->creditWallet(
                    (float) $topup->amount_kwd,
                    "شحن محفظة - تحويل بنكي {$topup->transfer_reference}"
                );
                $fields['wallet_transaction_id'] = $tx->id;
            }

            $topup->update($fields);

            return [200, $approve ? 'Top-up approved and wallet credited.' : 'Top-up request rejected.', $topup];
        });

        if ($status !== 200) {
            return $this->errorResponse($message, $status);
        }

        $freshTopup = $topup->fresh('agent');

        return $this->successResponse($freshTopup->toApiArray(), $message, 200, [
            'wallet_balance_kwd' => (float) ($freshTopup->agent?->wallet_balance_kwd ?? 0),
        ]);
    }
}
