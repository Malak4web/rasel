<?php

namespace Tests\Feature;

use App\Exceptions\InsufficientWalletBalanceException;
use App\Models\B2bAgent;
use App\Models\Booking;
use App\Models\Package;
use App\Models\User;
use App\Models\WalletTransaction;
use RuntimeException;
use Tests\TestCase;

/**
 * SEC-02 (anonymous wallet drain), SEC-03 (client-chosen price/status),
 * FIN-01/02/03 (wallet locking, atomicity, no silent clamping), FIN-10 (booking codes).
 */
class BookingWalletSecurityTest extends TestCase
{
    private function approvedAgent(float $balance = 1000, float $commission = 20): B2bAgent
    {
        return B2bAgent::create([
            'agent_code' => 'AGT-T' . uniqid(),
            'company_name' => 'Test Agency',
            'contact_person' => 'Tester',
            'email' => uniqid('agency') . '@test.local',
            'phone' => '+965 1111',
            'commission_rate' => $commission,
            'wallet_balance_kwd' => $balance,
            'status' => 'معتمد',
        ]);
    }

    private function agentUser(B2bAgent $agent): User
    {
        return User::create([
            'name' => 'Agency User',
            'email' => uniqid('agent-user') . '@test.local',
            'password' => 'irrelevant-secret',
            'role' => 'customer',
            'agent_id' => $agent->id,
            'active' => true,
        ]);
    }

    private function bookingPayload(array $overrides = []): array
    {
        return array_merge([
            'package_id' => Package::first()->id,
            'customer_name' => 'Traveller',
            'customer_phone' => '+965 2222',
            'guests_count' => 2,
        ], $overrides);
    }

    // ---------------------------------------------------------------- SEC-02

    public function test_anonymous_wallet_booking_is_rejected_and_balance_untouched(): void
    {
        $agent = $this->approvedAgent(1450);

        $this->postJson('/api/v1/bookings', $this->bookingPayload([
            'b2b_agent_id' => $agent->id,
            'payment_method' => 'wallet',
            'is_b2b' => true,
        ]))->assertStatus(403);

        $this->assertEqualsWithDelta(1450, (float) $agent->fresh()->wallet_balance_kwd, 0.0005);
        $this->assertSame(0, WalletTransaction::where('b2b_agent_id', $agent->id)->count());
    }

    public function test_anonymous_booking_cannot_attach_itself_to_an_agent(): void
    {
        $agent = $this->approvedAgent();

        $res = $this->postJson('/api/v1/bookings', $this->bookingPayload(['b2b_agent_id' => $agent->id, 'is_b2b' => true]))
            ->assertStatus(201);

        $this->assertFalse($res->json('data.is_b2b'));
        $this->assertNull(Booking::find($res->json('data.id'))->b2b_agent_id);
    }

    public function test_agent_cannot_charge_another_agents_wallet(): void
    {
        $mine = $this->approvedAgent(1000);
        $victim = $this->approvedAgent(1000);

        $this->actingAs($this->agentUser($mine), 'sanctum')
            ->postJson('/api/v1/customer/bookings', $this->bookingPayload([
                'b2b_agent_id' => $victim->id,
                'payment_method' => 'wallet',
            ]))->assertStatus(201);

        $this->assertEqualsWithDelta(1000, (float) $victim->fresh()->wallet_balance_kwd, 0.0005);
        $this->assertLessThan(1000, (float) $mine->fresh()->wallet_balance_kwd);
    }

    public function test_staff_cannot_spend_an_agents_wallet(): void
    {
        $agent = $this->approvedAgent(1000);
        $staff = User::where('role', 'booking_agent')->firstOrFail();

        $this->actingAs($staff, 'sanctum')
            ->postJson('/api/v1/admin/bookings', $this->bookingPayload([
                'b2b_agent_id' => $agent->id,
                'payment_method' => 'wallet',
            ]))->assertStatus(403);

        $this->assertEqualsWithDelta(1000, (float) $agent->fresh()->wallet_balance_kwd, 0.0005);
    }

    public function test_unapproved_agent_cannot_book(): void
    {
        $agent = $this->approvedAgent();
        $agent->update(['status' => 'موقوف']);

        $this->actingAs($this->agentUser($agent), 'sanctum')
            ->postJson('/api/v1/customer/bookings', $this->bookingPayload(['payment_method' => 'wallet']))
            ->assertStatus(403);
    }

    // ---------------------------------------------------------------- SEC-03

    public function test_client_sent_zero_price_is_replaced_by_catalog_price(): void
    {
        $package = Package::first();

        $res = $this->postJson('/api/v1/bookings', $this->bookingPayload(['guests_count' => 10, 'total_price_kwd' => 0]))
            ->assertStatus(201);

        $this->assertEqualsWithDelta((float) $package->price_kwd * 10, $res->json('data.total_price_kwd'), 0.0005);
    }

    public function test_client_cannot_mark_public_booking_confirmed_or_paid(): void
    {
        $res = $this->postJson('/api/v1/bookings', $this->bookingPayload([
            'status' => 'مؤكد',
            'payment_status' => 'مدفوع',
        ]))->assertStatus(201);

        $this->assertSame('قيد المراجعة', $res->json('data.status'));
        $this->assertNotSame('مدفوع', $res->json('data.payment_status'));
    }

    public function test_public_inquiry_without_package_is_not_priced_by_client(): void
    {
        $res = $this->postJson('/api/v1/bookings', [
            'customer_name' => 'Contact form',
            'customer_phone' => '+965 3333',
            'total_price_kwd' => 9999,
        ])->assertStatus(201);

        $this->assertEqualsWithDelta(0, $res->json('data.total_price_kwd'), 0.0005);
    }

    public function test_staff_can_still_set_status_on_admin_route(): void
    {
        $staff = User::where('role', 'booking_agent')->firstOrFail();

        $this->actingAs($staff, 'sanctum')
            ->postJson('/api/v1/admin/bookings', $this->bookingPayload(['status' => 'مؤكد']))
            ->assertStatus(201)
            ->assertJsonPath('data.status', 'مؤكد');
    }

    public function test_package_can_be_referenced_by_slug(): void
    {
        $package = Package::first();

        $res = $this->postJson('/api/v1/bookings', $this->bookingPayload(['package_id' => $package->slug, 'guests_count' => 3]))
            ->assertStatus(201);

        $this->assertSame($package->id, $res->json('data.package_id'));
        $this->assertEqualsWithDelta((float) $package->price_kwd * 3, $res->json('data.total_price_kwd'), 0.0005);
    }

    public function test_agent_booking_without_package_is_not_debited(): void
    {
        $agent = $this->approvedAgent(1000);

        $res = $this->actingAs($this->agentUser($agent), 'sanctum')
            ->postJson('/api/v1/customer/bookings', [
                'customer_name' => 'Custom trip',
                'customer_phone' => '+965 4444',
                'payment_method' => 'wallet',
                'total_price_kwd' => 800,
            ])->assertStatus(201);

        $this->assertSame('قيد المراجعة', $res->json('data.status'));
        $this->assertEqualsWithDelta(1000, (float) $agent->fresh()->wallet_balance_kwd, 0.0005);
    }

    // ---------------------------------------------------------------- FIN-01 / FIN-03

    public function test_stale_model_cannot_overspend_wallet(): void
    {
        $agent = $this->approvedAgent(1000);
        $first = B2bAgent::find($agent->id);
        $second = B2bAgent::find($agent->id); // both instances believe the balance is 1000

        $first->debitWallet(700, 'first');

        $this->expectException(InsufficientWalletBalanceException::class);
        try {
            $second->debitWallet(700, 'second');
        } finally {
            $this->assertEqualsWithDelta(300, (float) $agent->fresh()->wallet_balance_kwd, 0.0005);
            $this->assertSame(1, WalletTransaction::where('b2b_agent_id', $agent->id)->count());
        }
    }

    public function test_overdraft_debit_throws_and_writes_nothing(): void
    {
        $agent = $this->approvedAgent(100);

        try {
            $agent->debitWallet(250, 'too much');
            $this->fail('Expected InsufficientWalletBalanceException');
        } catch (InsufficientWalletBalanceException) {
        }

        $this->assertEqualsWithDelta(100, (float) $agent->fresh()->wallet_balance_kwd, 0.0005);
        $this->assertSame(0, WalletTransaction::where('b2b_agent_id', $agent->id)->count());
    }

    public function test_ledger_always_matches_balance(): void
    {
        $agent = $this->approvedAgent(0);
        $agent->creditWallet(500, 'top-up');
        $agent->debitWallet(120.5, 'booking');
        $agent->creditWallet(10.25, 'refund');

        $credits = (float) WalletTransaction::where('b2b_agent_id', $agent->id)->where('type', 'credit')->sum('amount_kwd');
        $debits = (float) WalletTransaction::where('b2b_agent_id', $agent->id)->where('type', 'debit')->sum('amount_kwd');

        $this->assertEqualsWithDelta($credits - $debits, (float) $agent->fresh()->wallet_balance_kwd, 0.0005);
        $this->assertEqualsWithDelta(389.75, (float) $agent->fresh()->wallet_balance_kwd, 0.0005);
    }

    public function test_insufficient_balance_booking_stays_pending_without_debit(): void
    {
        $agent = $this->approvedAgent(1);

        $res = $this->actingAs($this->agentUser($agent), 'sanctum')
            ->postJson('/api/v1/customer/bookings', $this->bookingPayload(['payment_method' => 'wallet']))
            ->assertStatus(201);

        $this->assertSame('قيد المراجعة', $res->json('data.status'));
        $this->assertEqualsWithDelta(1, (float) $agent->fresh()->wallet_balance_kwd, 0.0005);
        $this->assertSame(0, WalletTransaction::where('b2b_agent_id', $agent->id)->count());
    }

    public function test_wallet_booking_debits_net_price_once_and_links_ledger(): void
    {
        $agent = $this->approvedAgent(5000, 20);
        $package = Package::first();
        $expectedNet = round((float) $package->price_kwd * 2 * 0.8, 3);

        $res = $this->actingAs($this->agentUser($agent), 'sanctum')
            ->postJson('/api/v1/customer/bookings', $this->bookingPayload(['payment_method' => 'wallet']))
            ->assertStatus(201)
            ->assertJsonPath('data.status', 'مؤكد');

        $tx = WalletTransaction::where('b2b_agent_id', $agent->id)->sole();
        $this->assertSame($res->json('data.id'), $tx->reference_booking_id);
        $this->assertEqualsWithDelta($expectedNet, (float) $tx->amount_kwd, 0.0005);
        $this->assertEqualsWithDelta(5000 - $expectedNet, (float) $agent->fresh()->wallet_balance_kwd, 0.0005);
    }

    // ---------------------------------------------------------------- FIN-02

    public function test_failure_after_debit_rolls_back_booking_and_wallet(): void
    {
        $agent = $this->approvedAgent(5000);
        $bookingsBefore = Booking::count();

        // Make the post-debit booking update blow up mid-transaction.
        Booking::updating(fn () => throw new RuntimeException('simulated crash'));

        $this->actingAs($this->agentUser($agent), 'sanctum')
            ->postJson('/api/v1/customer/bookings', $this->bookingPayload(['payment_method' => 'wallet']))
            ->assertStatus(500);

        $this->assertSame($bookingsBefore, Booking::count());
        $this->assertEqualsWithDelta(5000, (float) $agent->fresh()->wallet_balance_kwd, 0.0005);
        $this->assertSame(0, WalletTransaction::where('b2b_agent_id', $agent->id)->count());
    }

    // ---------------------------------------------------------------- FIN-10

    public function test_booking_codes_have_large_keyspace(): void
    {
        $code = Booking::generateCode('INQ-');

        $this->assertMatchesRegularExpression('/^INQ-[A-Z0-9]{8}$/', $code);
    }

    public function test_code_generation_is_bounded_when_every_candidate_collides(): void
    {
        $this->expectException(RuntimeException::class);

        // A prefix-only keyspace of size 0 is impossible to hit, so simulate exhaustion with 0 attempts.
        Booking::generateCode('INQ-', 0);
    }
}
