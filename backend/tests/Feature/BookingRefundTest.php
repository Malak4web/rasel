<?php

namespace Tests\Feature;

use App\Models\B2bAgent;
use App\Models\Booking;
use App\Models\Package;
use App\Models\User;
use App\Models\WalletTransaction;
use Tests\TestCase;

/**
 * FIN-08: cancelling or deleting a booking paid from a wallet gives the money back, exactly once.
 */
class BookingRefundTest extends TestCase
{
    private B2bAgent $agent;
    private User $agencyUser;
    private User $staff;

    protected function setUp(): void
    {
        parent::setUp();

        $this->agent = B2bAgent::create([
            'agent_code' => 'AGT-RF1', 'company_name' => 'Refund Co', 'contact_person' => 'x',
            'email' => 'refund@test.local', 'phone' => '1', 'commission_rate' => 20,
            'wallet_balance_kwd' => 5000, 'status' => 'معتمد',
        ]);
        $this->agencyUser = User::create([
            'name' => 'Refund User', 'email' => 'refund-user@test.local', 'password' => 'irrelevant-secret',
            'role' => 'customer', 'agent_id' => $this->agent->id, 'active' => true,
        ]);
        $this->staff = User::where('role', 'operations_manager')->firstOrFail();
    }

    private function paidBooking(): Booking
    {
        $id = $this->actingAs($this->agencyUser, 'sanctum')->postJson('/api/v1/customer/bookings', [
            'package_id' => Package::first()->id, 'customer_name' => 'Traveller', 'customer_phone' => '1',
            'guests_count' => 2, 'payment_method' => 'wallet',
        ])->assertStatus(201)->assertJsonPath('data.status', 'confirmed')->json('data.id');

        return Booking::findOrFail($id);
    }

    private function balance(): float
    {
        return (float) $this->agent->fresh()->wallet_balance_kwd;
    }

    public function test_cancelling_a_wallet_booking_refunds_it(): void
    {
        $booking = $this->paidBooking();
        $this->assertLessThan(5000, $this->balance());

        $this->actingAs($this->staff, 'sanctum')
            ->patchJson("/api/v1/admin/bookings/{$booking->id}/status", ['status' => 'ملغي'])
            ->assertOk()
            ->assertJsonPath('data.payment_status', 'مسترد للمحفظة');

        $this->assertEqualsWithDelta(5000, $this->balance(), 0.0005);
        $refund = WalletTransaction::where('reference_booking_id', $booking->id)->where('type', 'credit')->sole();
        $this->assertStringContainsString($booking->booking_code, $refund->description);
    }

    public function test_cancelling_twice_refunds_once(): void
    {
        $booking = $this->paidBooking();

        $this->actingAs($this->staff, 'sanctum')->patchJson("/api/v1/admin/bookings/{$booking->id}/status", ['status' => 'ملغي'])->assertOk();
        $this->actingAs($this->staff, 'sanctum')->patchJson("/api/v1/admin/bookings/{$booking->id}/status", ['status' => 'قيد المراجعة'])->assertOk();
        $this->actingAs($this->staff, 'sanctum')->patchJson("/api/v1/admin/bookings/{$booking->id}/status", ['status' => 'ملغي'])->assertOk();

        $this->assertSame(1, WalletTransaction::where('reference_booking_id', $booking->id)->where('type', 'credit')->count());
        $this->assertEqualsWithDelta(5000, $this->balance(), 0.0005);
    }

    public function test_deleting_a_wallet_booking_refunds_it(): void
    {
        $booking = $this->paidBooking();

        $this->actingAs($this->staff, 'sanctum')->deleteJson("/api/v1/admin/bookings/{$booking->id}")->assertOk();

        $this->assertEqualsWithDelta(5000, $this->balance(), 0.0005);
        $this->assertSoftDeleted('bookings', ['id' => $booking->id]);
    }

    public function test_cancel_then_delete_refunds_once(): void
    {
        $booking = $this->paidBooking();

        $this->actingAs($this->staff, 'sanctum')->patchJson("/api/v1/admin/bookings/{$booking->id}/status", ['status' => 'ملغي'])->assertOk();
        $this->actingAs($this->staff, 'sanctum')->deleteJson("/api/v1/admin/bookings/{$booking->id}")->assertOk();

        $this->assertSame(1, WalletTransaction::where('reference_booking_id', $booking->id)->where('type', 'credit')->count());
        $this->assertEqualsWithDelta(5000, $this->balance(), 0.0005);
    }

    public function test_cancelling_a_non_wallet_booking_moves_no_money(): void
    {
        $id = $this->postJson('/api/v1/bookings', ['package_id' => Package::first()->id, 'customer_name' => 'x', 'customer_phone' => '1'])->json('data.id');
        $ledgerBefore = WalletTransaction::count();

        $this->actingAs($this->staff, 'sanctum')->patchJson("/api/v1/admin/bookings/{$id}/status", ['status' => 'ملغي'])->assertOk();

        $this->assertSame($ledgerBefore, WalletTransaction::count());
    }

    public function test_cancellation_reverses_agent_booking_stats(): void
    {
        $booking = $this->paidBooking();
        $this->assertSame(1, $this->agent->fresh()->total_bookings);

        $this->actingAs($this->staff, 'sanctum')->patchJson("/api/v1/admin/bookings/{$booking->id}/status", ['status' => 'ملغي'])->assertOk();

        $this->assertSame(0, $this->agent->fresh()->total_bookings);
        $this->assertEqualsWithDelta(0, (float) $this->agent->fresh()->total_revenue_kwd, 0.0005);
    }

    public function test_prices_cannot_be_edited_after_creation(): void
    {
        $booking = $this->paidBooking();
        $net = (float) $booking->net_price_kwd;

        $this->actingAs($this->staff, 'sanctum')
            ->putJson("/api/v1/admin/bookings/{$booking->id}", ['net_price_kwd' => 1, 'agent_profit_kwd' => 9999])
            ->assertOk();

        $this->assertEqualsWithDelta($net, (float) $booking->fresh()->net_price_kwd, 0.0005);
    }

    public function test_ledger_still_matches_balance_after_refund(): void
    {
        $this->paidBooking();
        $booking = $this->paidBooking();
        $this->actingAs($this->staff, 'sanctum')->patchJson("/api/v1/admin/bookings/{$booking->id}/status", ['status' => 'ملغي'])->assertOk();

        $credits = (float) WalletTransaction::where('b2b_agent_id', $this->agent->id)->where('type', 'credit')->sum('amount_kwd');
        $debits = (float) WalletTransaction::where('b2b_agent_id', $this->agent->id)->where('type', 'debit')->sum('amount_kwd');
        $this->assertEqualsWithDelta(5000 + $credits - $debits, $this->balance(), 0.0005);
    }
}
