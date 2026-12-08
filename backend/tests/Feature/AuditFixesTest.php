<?php

namespace Tests\Feature;

use App\Enums\AgentStatus;
use App\Enums\BookingStatus;
use App\Models\B2bAgent;
use App\Models\Booking;
use App\Models\Destination;
use App\Models\Offer;
use App\Models\Package;
use App\Models\User;
use App\Models\WalletTopupRequest;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuditFixesTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;
    private Package $package;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->create([
            'role' => 'super_admin',
            'active' => true,
        ]);

        $dest = Destination::create([
            'name_ar' => 'شرم الشيخ',
            'name_en' => 'Sharm',
            'slug' => 'sharm-audit',
            'country_ar' => 'مصر',
            'country_en' => 'Egypt',
        ]);

        $this->package = Package::create([
            'destination_id' => $dest->id,
            'title_ar' => 'باقة تدقيق',
            'title_en' => 'Audit Package',
            'slug' => 'audit-pkg',
            'duration_days' => 5,
            'duration_nights' => 4,
            'price_kwd' => 200.000,
            'price_usd' => 660.00,
            'price_egp' => 31000.00,
            'cover_image' => 'https://example.com/pkg.jpg',
        ]);
    }

    public function test_refund_for_soft_deleted_agent_preserves_existing_wallet_balance(): void
    {
        $agent = B2bAgent::create([
            'agent_code' => 'AGT-9901',
            'company_name' => 'Deleted Agency',
            'contact_person' => 'Ali',
            'email' => 'deleted-agency@example.com',
            'phone' => '+96550000001',
            'commission_rate' => 10,
            'status' => AgentStatus::Approved,
        ]);
        $agent->creditWallet(1000.000, 'Initial credit');

        $customer = User::factory()->create([
            'role' => 'customer',
            'agent_id' => $agent->id,
            'active' => true,
        ]);

        // Book 1 guest: 200 KWD - 10% = 180 KWD net -> wallet becomes 820 KWD
        $res = $this->actingAs($customer, 'sanctum')->postJson('/api/v1/customer/bookings', [
            'package_id' => $this->package->id,
            'customer_name' => 'Guest One',
            'customer_phone' => '+96551111111',
            'guests_count' => 1,
            'payment_method' => 'wallet',
        ])->assertCreated();

        $bookingId = $res->json('data.id');
        $this->assertEquals(820.000, (float) $agent->fresh()->wallet_balance_kwd);

        // Soft-delete the agency, then cancel its booking
        $agent->delete();

        $this->actingAs($this->admin, 'sanctum')
            ->patchJson("/api/v1/admin/bookings/{$bookingId}/status", ['status' => 'cancelled'])
            ->assertOk();

        // Balance MUST be 820 + 180 = 1000.000, NOT 0 + 180 = 180.000
        $this->assertEquals(1000.000, (float) B2bAgent::withTrashed()->find($agent->id)->wallet_balance_kwd);
    }

    public function test_approving_topup_for_soft_deleted_agent_returns_422_instead_of_500(): void
    {
        $agent = B2bAgent::create([
            'agent_code' => 'AGT-9902',
            'company_name' => 'Topup Agency',
            'contact_person' => 'Sara',
            'email' => 'topup-agency@example.com',
            'phone' => '+96550000002',
            'status' => AgentStatus::Approved,
        ]);
        $customer = User::factory()->create([
            'role' => 'customer',
            'agent_id' => $agent->id,
            'active' => true,
        ]);

        $topup = WalletTopupRequest::create([
            'b2b_agent_id' => $agent->id,
            'requested_by' => $customer->id,
            'amount_kwd' => 500,
            'transfer_reference' => 'TRX-DEL-1',
            'status' => WalletTopupRequest::PENDING,
        ]);

        $agent->delete();

        $this->actingAs($this->admin, 'sanctum')
            ->postJson("/api/v1/admin/wallet-topup-requests/{$topup->id}/approve")
            ->assertStatus(422);
    }

    public function test_suspended_agent_cannot_request_wallet_topup(): void
    {
        $agent = B2bAgent::create([
            'agent_code' => 'AGT-9903',
            'company_name' => 'Suspended Agency',
            'contact_person' => 'Omar',
            'email' => 'suspended@example.com',
            'phone' => '+96550000003',
            'status' => AgentStatus::Suspended,
        ]);
        $customer = User::factory()->create([
            'role' => 'customer',
            'agent_id' => $agent->id,
            'active' => true,
        ]);

        $this->actingAs($customer, 'sanctum')
            ->postJson('/api/v1/customer/wallet/topup-requests', [
                'amount_kwd' => 100,
                'transfer_reference' => 'TRX-SUSP-1',
            ])
            ->assertForbidden();
    }

    public function test_booking_status_transitions_do_not_double_count_or_reopen_refunded_bookings(): void
    {
        $agent = B2bAgent::create([
            'agent_code' => 'AGT-9904',
            'company_name' => 'Stats Agency',
            'contact_person' => 'Noura',
            'email' => 'stats@example.com',
            'phone' => '+96550000004',
            'commission_rate' => 10,
            'status' => AgentStatus::Approved,
        ]);
        $agent->creditWallet(500.000, 'Seed');
        $customer = User::factory()->create([
            'role' => 'customer',
            'agent_id' => $agent->id,
            'active' => true,
        ]);

        $res = $this->actingAs($customer, 'sanctum')->postJson('/api/v1/customer/bookings', [
            'package_id' => $this->package->id,
            'customer_name' => 'Pax',
            'customer_phone' => '+96552222222',
            'guests_count' => 1,
            'payment_method' => 'wallet',
        ])->assertCreated();

        $bookingId = $res->json('data.id');
        $this->assertSame(1, $agent->fresh()->total_bookings);

        // confirmed -> pending -> confirmed must keep total_bookings at 1 (not 2)
        $this->actingAs($this->admin, 'sanctum')
            ->patchJson("/api/v1/admin/bookings/{$bookingId}/status", ['status' => 'pending'])
            ->assertOk();
        $this->assertSame(0, $agent->fresh()->total_bookings);

        $this->actingAs($this->admin, 'sanctum')
            ->patchJson("/api/v1/admin/bookings/{$bookingId}/status", ['status' => 'confirmed'])
            ->assertOk();
        $this->assertSame(1, $agent->fresh()->total_bookings);

        // Cancel (refunds wallet), then attempting to re-confirm must be rejected with 422
        $this->actingAs($this->admin, 'sanctum')
            ->patchJson("/api/v1/admin/bookings/{$bookingId}/status", ['status' => 'cancelled'])
            ->assertOk();
        $this->assertEquals(500.000, (float) $agent->fresh()->wallet_balance_kwd);

        $this->actingAs($this->admin, 'sanctum')
            ->patchJson("/api/v1/admin/bookings/{$bookingId}/status", ['status' => 'confirmed'])
            ->assertStatus(422);
    }

    public function test_admin_cannot_self_deactivate_with_numeric_zero(): void
    {
        $this->actingAs($this->admin, 'sanctum')
            ->putJson("/api/v1/admin/users/{$this->admin->id}", ['active' => 0])
            ->assertStatus(422);

        $this->assertTrue((bool) $this->admin->fresh()->active);
    }

    public function test_next_agent_code_handles_soft_deleted_latest_agent(): void
    {
        $first = $this->actingAs($this->admin, 'sanctum')->postJson('/api/v1/admin/b2b-agents', [
            'company_name' => 'First Co',
            'contact_person' => 'One',
            'email' => 'first@example.com',
            'phone' => '+96550000010',
        ])->assertCreated();

        $firstId = $first->json('data.id');
        B2bAgent::find($firstId)->delete();

        $this->actingAs($this->admin, 'sanctum')->postJson('/api/v1/admin/b2b-agents', [
            'company_name' => 'Second Co',
            'contact_person' => 'Two',
            'email' => 'second@example.com',
            'phone' => '+96550000011',
            'login_password' => 'AgentPass123',
        ])->assertCreated();

        $createdUser = User::where('email', 'second@example.com')->first();
        $this->assertNotNull($createdUser);
        $this->assertSame('customer', $createdUser->role);
        $this->assertTrue(Hash::check('AgentPass123', $createdUser->password));
    }

    public function test_insufficient_wallet_balance_falls_back_to_bank_transfer_payment_method(): void
    {
        $agent = B2bAgent::create([
            'agent_code' => 'AGT-9905',
            'company_name' => 'Low Balance Agency',
            'contact_person' => 'Faisal',
            'email' => 'lowbal@example.com',
            'phone' => '+96550000005',
            'commission_rate' => 10,
            'status' => AgentStatus::Approved,
        ]);
        $customer = User::factory()->create([
            'role' => 'customer',
            'agent_id' => $agent->id,
            'active' => true,
        ]);

        $res = $this->actingAs($customer, 'sanctum')->postJson('/api/v1/customer/bookings', [
            'package_id' => $this->package->id,
            'customer_name' => 'Guest',
            'customer_phone' => '+96553333333',
            'guests_count' => 1,
            'payment_method' => 'wallet',
        ])->assertCreated();

        $this->assertSame('pending', $res->json('data.status'));
        $this->assertSame('bank_transfer', $res->json('data.payment_method'));
    }

    public function test_public_offers_hide_expired_offers(): void
    {
        Offer::create([
            'title_ar' => 'عرض منتهي',
            'title_en' => 'Expired Offer',
            'slug' => 'expired-offer',
            'original_price_kwd' => 100,
            'offer_price_kwd' => 80,
            'cover_image' => 'https://example.com/offer.jpg',
            'is_active' => true,
            'valid_until_at' => now()->subDay(),
        ]);

        $slugs = collect($this->getJson('/api/v1/offers')->assertOk()->json('data'))->pluck('slug');
        $this->assertNotContains('expired-offer', $slugs);
        $this->getJson('/api/v1/offers/expired-offer')->assertNotFound();
    }

    public function test_slug_based_put_update_succeeds_for_package(): void
    {
        $this->actingAs($this->admin, 'sanctum')
            ->putJson('/api/v1/admin/packages/audit-pkg', [
                'slug' => 'audit-pkg',
                'title_ar' => 'باقة محدثة',
            ])
            ->assertOk();
    }

    public function test_optional_pagination_returns_meta_when_per_page_is_requested(): void
    {
        $this->getJson('/api/v1/packages?per_page=1')
            ->assertOk()
            ->assertJsonPath('meta.per_page', 1)
            ->assertJsonPath('meta.current_page', 1)
            ->assertJsonCount(1, 'data');
    }
}
