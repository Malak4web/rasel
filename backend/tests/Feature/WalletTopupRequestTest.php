<?php

namespace Tests\Feature;

use App\Models\B2bAgent;
use App\Models\User;
use App\Models\WalletTopupRequest;
use Tests\TestCase;

/**
 * FIN-06: customer wallet top-up used to be fake (local balance + 403/500 from the API).
 * Now it is a bank-transfer request that staff approve, crediting the wallet through the ledger.
 */
class WalletTopupRequestTest extends TestCase
{
    private function agencyUser(): User
    {
        return User::where('role', 'customer')->whereNotNull('agent_id')->firstOrFail();
    }

    private function balance(User $user): float
    {
        return (float) B2bAgent::find($user->agent_id)->wallet_balance_kwd;
    }

    public function test_old_topup_route_no_longer_exists(): void
    {
        $this->actingAs($this->agencyUser(), 'sanctum')
            ->postJson('/api/v1/customer/wallet/topup', ['amount' => 500])
            ->assertStatus(404);
    }

    public function test_customer_request_does_not_change_the_balance(): void
    {
        $user = $this->agencyUser();
        $before = $this->balance($user);

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/v1/customer/wallet/topup-requests', ['amount_kwd' => 500, 'transfer_reference' => 'TRX-1'])
            ->assertStatus(201)
            ->assertJsonPath('data.status', 'pending');

        $this->assertEqualsWithDelta($before, $this->balance($user), 0.0005);
    }

    public function test_request_requires_amount_and_transfer_reference(): void
    {
        $this->actingAs($this->agencyUser(), 'sanctum')
            ->postJson('/api/v1/customer/wallet/topup-requests', ['amount_kwd' => 0])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['amount_kwd', 'transfer_reference']);
    }

    public function test_approval_credits_the_wallet_once_through_the_ledger(): void
    {
        $user = $this->agencyUser();
        $ops = User::where('role', 'operations_manager')->firstOrFail();
        $before = $this->balance($user);

        $id = $this->actingAs($user, 'sanctum')
            ->postJson('/api/v1/customer/wallet/topup-requests', ['amount_kwd' => 300, 'transfer_reference' => 'TRX-2'])
            ->json('data.id');

        $this->actingAs($ops, 'sanctum')->postJson("/api/v1/admin/wallet-topup-requests/{$id}/approve")
            ->assertOk()
            ->assertJsonPath('data.status', 'approved');

        $this->assertEqualsWithDelta($before + 300, $this->balance($user), 0.0005);
        $topup = WalletTopupRequest::findOrFail($id);
        $this->assertNotNull($topup->wallet_transaction_id);
        $this->assertStringContainsString('TRX-2', $topup->walletTransaction->description);

        // A second approval must not credit again
        $this->actingAs($ops, 'sanctum')->postJson("/api/v1/admin/wallet-topup-requests/{$id}/approve")->assertStatus(409);
        $this->assertEqualsWithDelta($before + 300, $this->balance($user), 0.0005);
    }

    public function test_rejection_leaves_the_balance_unchanged(): void
    {
        $user = $this->agencyUser();
        $admin = User::where('role', 'super_admin')->firstOrFail();
        $before = $this->balance($user);

        $id = $this->actingAs($user, 'sanctum')
            ->postJson('/api/v1/customer/wallet/topup-requests', ['amount_kwd' => 300, 'transfer_reference' => 'TRX-3'])
            ->json('data.id');

        $this->actingAs($admin, 'sanctum')
            ->postJson("/api/v1/admin/wallet-topup-requests/{$id}/reject", ['review_note' => 'Transfer not found'])
            ->assertOk()
            ->assertJsonPath('data.status', 'rejected');

        $this->assertEqualsWithDelta($before, $this->balance($user), 0.0005);
    }

    public function test_customers_cannot_approve_their_own_request(): void
    {
        $user = $this->agencyUser();
        $id = $this->actingAs($user, 'sanctum')
            ->postJson('/api/v1/customer/wallet/topup-requests', ['amount_kwd' => 300, 'transfer_reference' => 'TRX-4'])
            ->json('data.id');

        $this->actingAs($user, 'sanctum')->postJson("/api/v1/admin/wallet-topup-requests/{$id}/approve")->assertStatus(403);
    }

    public function test_customer_only_sees_their_own_requests(): void
    {
        $user = $this->agencyUser();
        $other = B2bAgent::where('id', '!=', $user->agent_id)->firstOrFail();
        WalletTopupRequest::create(['b2b_agent_id' => $other->id, 'amount_kwd' => 10, 'transfer_reference' => 'OTHER', 'status' => 'pending']);

        $refs = collect($this->actingAs($user, 'sanctum')->getJson('/api/v1/customer/wallet/topup-requests')->assertOk()->json('data'))
            ->pluck('transfer_reference');

        $this->assertNotContains('OTHER', $refs);
    }
}
