<?php

namespace Tests\Feature;

use App\Models\B2bAgent;
use App\Models\Booking;
use App\Models\User;
use App\Models\WalletTransaction;
use Tests\TestCase;

/**
 * FIN-07: deleting an agency (or a booking) must not destroy financial history.
 */
class FinancialHistoryProtectionTest extends TestCase
{
    private function admin(): User
    {
        return User::where('role', 'super_admin')->firstOrFail();
    }

    public function test_deleting_an_agency_keeps_its_ledger(): void
    {
        $agent = B2bAgent::where('agent_code', 'AGT-901')->firstOrFail();
        $ledgerCount = $agent->walletTransactions()->count();
        $this->assertGreaterThan(0, $ledgerCount);

        $this->actingAs($this->admin(), 'sanctum')->deleteJson("/api/v1/admin/b2b-agents/{$agent->id}")->assertOk();

        $this->assertSame($ledgerCount, WalletTransaction::where('b2b_agent_id', $agent->id)->count());
        $this->assertSoftDeleted('b2b_agents', ['id' => $agent->id]);
    }

    public function test_deleting_an_agency_keeps_its_bookings_linked(): void
    {
        $agent = B2bAgent::where('agent_code', 'AGT-901')->firstOrFail();
        $bookings = Booking::where('b2b_agent_id', $agent->id)->count();

        $this->actingAs($this->admin(), 'sanctum')->deleteJson("/api/v1/admin/b2b-agents/{$agent->id}")->assertOk();

        $this->assertSame($bookings, Booking::where('b2b_agent_id', $agent->id)->count());
    }

    public function test_deleted_agency_disappears_from_lists_and_its_login_stops_working(): void
    {
        $agent = B2bAgent::where('agent_code', 'AGT-901')->firstOrFail();
        $agencyUser = User::where('agent_id', $agent->id)->firstOrFail();
        $token = $agencyUser->createToken('t')->plainTextToken;

        $this->actingAs($this->admin(), 'sanctum')->deleteJson("/api/v1/admin/b2b-agents/{$agent->id}")->assertOk();
        $this->app['auth']->forgetGuards();

        $codes = collect($this->actingAs($this->admin(), 'sanctum')->getJson('/api/v1/admin/b2b-agents')->json('data'))->pluck('agent_code');
        $this->assertNotContains('AGT-901', $codes);

        $this->app['auth']->forgetGuards();
        $this->withToken($token)->getJson('/api/v1/customer/profile')->assertStatus(401);
    }

    public function test_deleted_agency_can_be_listed_and_restored(): void
    {
        $agent = B2bAgent::where('agent_code', 'AGT-901')->firstOrFail();
        $admin = $this->admin();

        $this->actingAs($admin, 'sanctum')->deleteJson("/api/v1/admin/b2b-agents/{$agent->id}")->assertOk();

        $trashed = collect($this->actingAs($admin, 'sanctum')->getJson('/api/v1/admin/b2b-agents?trashed=1')->json('data'))->pluck('agent_code');
        $this->assertContains('AGT-901', $trashed);

        $this->actingAs($admin, 'sanctum')->postJson("/api/v1/admin/b2b-agents/{$agent->id}/restore")->assertOk();

        $this->assertNotSoftDeleted('b2b_agents', ['id' => $agent->id]);
        $this->assertEqualsWithDelta((float) $agent->wallet_balance_kwd, (float) $agent->fresh()->wallet_balance_kwd, 0.0005);
    }

    public function test_ledger_rows_cannot_be_removed_by_hard_deleting_the_agency(): void
    {
        $agent = B2bAgent::where('agent_code', 'AGT-901')->firstOrFail();

        $this->expectException(\Illuminate\Database\QueryException::class);
        $agent->forceDelete();
    }

    public function test_deleting_a_booking_is_a_soft_delete(): void
    {
        $booking = Booking::firstOrFail();
        $staff = User::where('role', 'operations_manager')->firstOrFail();

        $this->actingAs($staff, 'sanctum')->deleteJson("/api/v1/admin/bookings/{$booking->id}")->assertOk();

        $this->assertSoftDeleted('bookings', ['id' => $booking->id]);
    }
}
