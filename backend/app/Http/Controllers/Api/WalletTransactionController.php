<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\WalletTransactionResource;
use App\Models\WalletTransaction;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WalletTransactionController extends Controller
{
    use ApiResponseTrait;

    /**
     * Display a listing of wallet ledger transactions (Admin).
     */
    public function index(Request $request): JsonResponse
    {
        $query = WalletTransaction::with(['b2bAgent', 'booking']);

        if ($request->filled('b2b_agent_id')) {
            $query->where('b2b_agent_id', $request->b2b_agent_id);
        }

        if ($request->filled('type')) {
            $query->where('type', $request->type);
        }

        $transactions = $query->latest('id')->get();

        return $this->successResponse(
            WalletTransactionResource::collection($transactions),
            'Wallet transactions retrieved successfully.'
        );
    }

    /**
     * Display current authenticated customer's wallet balance and transactions.
     */
    public function customerTransactions(Request $request): JsonResponse
    {
        $user = $request->user();
        $agent = $user->agent;

        $balance = $agent ? (float) $agent->wallet_balance_kwd : 0.000;
        $transactions = $agent
            ? $agent->walletTransactions()->latest('id')->get()
            : collect([]);

        return response()->json([
            'success' => true,
            'message' => 'Customer wallet ledger retrieved successfully.',
            'data' => [
                'wallet_balance_kwd' => $balance,
                'balance_kwd' => $balance,
                'transactions' => WalletTransactionResource::collection($transactions),
            ],
            'wallet_balance_kwd' => $balance,
            'balance_kwd' => $balance,
            'transactions' => WalletTransactionResource::collection($transactions),
        ], 200);
    }
}
