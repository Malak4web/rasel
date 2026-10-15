<?php

namespace Tests\Feature;

use App\Enums\AgentStatus;
use App\Models\B2bAgent;
use App\Models\User;
use App\Models\WalletTransaction;
use Tests\TestCase;

/**
 * SEC-04 (public registration mass-assignment) and FIN-04 (balance written without a ledger entry).
 */
class B2bRegistrationAndLedgerTest extends TestCase
{
    private function registration(array $overrides = []): array
    {
        return array_merge([
            'company_name' => 'New Horizons Travel',
            'contact_person' => 'Fatima',
            'email' => 'newagency@test.local',
            'phone' => '+965 5555',
            'password' => 'Agency-Pass-2026',
            'password_confirmation' => 'Agency-Pass-2026',
        ], $overrides);
    }

    // ---------------------------------------------------------------- SEC-04

    public function test_registration_ignores_wallet_balance(): void
    {
        $this->postJson('/api/v1/b2b/register', $this->registration(['wallet_balance_kwd' => 999999]))->assertStatus(201);

        $agent = B2bAgent::where('email', 'newagency@test.local')->sole();
        $this->assertEqualsWithDelta(0, (float) $agent->wallet_balance_kwd, 0.0005);
        $this->assertSame(0, WalletTransaction::where('b2b_agent_id', $agent->id)->count());
    }

    public function test_registration_ignores_status(): void
    {
        $this->postJson('/api/v1/b2b/register', $this->registration(['status' => 'معتمد']))->assertStatus(201);

        $this->assertSame(AgentStatus::Pending, B2bAgent::where('email', 'newagency@test.local')->value('status'));
    }

    public function test_registration_ignores_commission_tier_and_agent_code(): void
    {
        $this->postJson('/api/v1/b2b/register', $this->registration([
            'commission_rate' => 60,
            'tier' => 'Platinum VIP',
            'agent_code' => 'AGT-901',
        ]))->assertStatus(201);

        $agent = B2bAgent::where('email', 'newagency@test.local')->sole();
        $this->assertEqualsWithDelta(10, (float) $agent->commission_rate, 0.001);
        $this->assertSame('Standard', $agent->tier);
        $this->assertNotSame('AGT-901', $agent->agent_code);
    }

    public function test_registration_creates_a_login_for_the_agency(): void
    {
        $this->postJson('/api/v1/b2b/register', $this->registration())->assertStatus(201);

        $user = User::where('email', 'newagency@test.local')->sole();
        $this->assertSame('customer', $user->role);
        $this->assertSame(B2bAgent::where('email', 'newagency@test.local')->value('id'), $user->agent_id);

        $this->postJson('/api/v1/auth/login', ['email' => 'newagency@test.local', 'password' => 'Agency-Pass-2026'])
            ->assertOk();
    }

    public function test_pending_agency_cannot_book_yet(): void
    {
        $this->postJson('/api/v1/b2b/register', $this->registration())->assertStatus(201);
        $user = User::where('email', 'newagency@test.local')->sole();

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/v1/customer/bookings', ['customer_name' => 'x', 'customer_phone' => '1'])
            ->assertStatus(403);
    }

    public function test_registration_requires_a_confirmed_strong_password(): void
    {
        $this->postJson('/api/v1/b2b/register', $this->registration(['password' => null, 'password_confirmation' => null]))
            ->assertStatus(422)->assertJsonValidationErrors(['password']);

        $this->postJson('/api/v1/b2b/register', $this->registration(['password_confirmation' => 'different-1']))
            ->assertStatus(422)->assertJsonValidationErrors(['password']);

        $this->postJson('/api/v1/b2b/register', $this->registration(['password' => 'short', 'password_confirmation' => 'short']))
            ->assertStatus(422)->assertJsonValidationErrors(['password']);
    }

    public function test_registration_rejects_an_email_that_already_has_an_account(): void
    {
        $existing = User::where('role', 'super_admin')->value('email');

        $this->postJson('/api/v1/b2b/register', $this->registration(['email' => $existing]))
            ->assertStatus(422)->assertJsonValidationErrors(['email']);
    }

    // ---------------------------------------------------------------- FIN-04

    public function test_admin_update_cannot_overwrite_wallet_balance(): void
    {
        $admin = User::where('role', 'super_admin')->firstOrFail();
        $agent = B2bAgent::where('agent_code', 'AGT-901')->firstOrFail();
        $before = (float) $agent->wallet_balance_kwd;
        $ledgerBefore = $agent->walletTransactions()->count();

        $this->actingAs($admin, 'sanctum')
            ->putJson("/api/v1/admin/b2b-agents/{$agent->id}", ['wallet_balance_kwd' => 50000])
            ->assertOk();

        $this->assertEqualsWithDelta($before, (float) $agent->fresh()->wallet_balance_kwd, 0.0005);
        $this->assertSame($ledgerBefore, $agent->walletTransactions()->count());
    }

    public function test_wallet_adjustment_endpoint_records_ledger_entry_with_reason(): void
    {
        $admin = User::where('role', 'super_admin')->firstOrFail();
        $agent = B2bAgent::where('agent_code', 'AGT-901')->firstOrFail();
        $before = (float) $agent->wallet_balance_kwd;

        $this->actingAs($admin, 'sanctum')
            ->postJson("/api/v1/admin/b2b-agents/{$agent->id}/wallet", ['amount' => 250, 'type' => 'credit', 'description' => 'Bank transfer #77'])
            ->assertOk();

        $tx = $agent->walletTransactions()->latest('id')->first();
        $this->assertSame('Bank transfer #77', $tx->description);
        $this->assertEqualsWithDelta($before + 250, (float) $tx->balance_after_kwd, 0.0005);
        $this->assertEqualsWithDelta($before + 250, (float) $agent->fresh()->wallet_balance_kwd, 0.0005);
    }

    public function test_wallet_adjustment_overdraft_returns_422(): void
    {
        $admin = User::where('role', 'super_admin')->firstOrFail();
        $agent = B2bAgent::where('agent_code', 'AGT-901')->firstOrFail();

        $this->actingAs($admin, 'sanctum')
            ->postJson("/api/v1/admin/b2b-agents/{$agent->id}/wallet", ['amount' => 10000000, 'type' => 'debit'])
            ->assertStatus(422)
            ->assertJsonPath('error_code', 'INSUFFICIENT_WALLET_BALANCE');
    }

    public function test_admin_created_agent_opening_balance_goes_through_ledger(): void
    {
        $admin = User::where('role', 'super_admin')->firstOrFail();

        $this->actingAs($admin, 'sanctum')->postJson('/api/v1/admin/b2b-agents', [
            'company_name' => 'Opening Co',
            'contact_person' => 'Ali',
            'email' => 'opening@test.local',
            'phone' => '+965 6666',
            'wallet_balance_kwd' => 300,
        ])->assertStatus(201);

        $agent = B2bAgent::where('email', 'opening@test.local')->sole();
        $tx = $agent->walletTransactions()->sole();
        $this->assertSame('credit', $tx->type);
        $this->assertEqualsWithDelta(300, (float) $tx->amount_kwd, 0.0005);
        $this->assertEqualsWithDelta(300, (float) $agent->wallet_balance_kwd, 0.0005);
    }
}
