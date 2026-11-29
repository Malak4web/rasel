<?php

namespace Tests\Feature;

use App\Enums\BookingStatus;
use App\Models\B2bAgent;
use App\Models\Booking;
use App\Models\Offer;
use App\Models\User;
use Tests\TestCase;

class ReelsAndBookingStatsTest extends TestCase
{
    public function test_admin_can_create_and_update_reel_offer_with_limited_time_expiry(): void
    {
        $admin = User::where('role', 'super_admin')->firstOrFail();

        $res = $this->actingAs($admin, 'sanctum')->postJson('/api/v1/admin/offers', [
            'title_ar' => 'عرض ريلز تجريبي',
            'title_en' => 'Test Reel Offer',
            'original_price_kwd' => 200,
            'offer_price_kwd' => 150,
            'discount_percent' => 25,
            'cover_image' => 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800',
            'reel_video_url' => '/media/hero-beach-phone.mp4',
            'valid_until_at' => '2026-12-20T23:59:00Z',
            'is_reel' => true,
            'is_active' => true,
        ]);

        $res->assertStatus(201)
            ->assertJsonPath('data.is_reel', true)
            ->assertJsonPath('data.isReel', true)
            ->assertJsonPath('data.reel_video_url', '/media/hero-beach-phone.mp4')
            ->assertJsonPath('data.valid_until', '2026-12-20');

        $offerId = $res->json('data.id');
        $this->assertNotNull($res->json('data.valid_until_at'));

        $updateRes = $this->actingAs($admin, 'sanctum')->putJson("/api/v1/admin/offers/{$offerId}", [
            'is_reel' => false,
            'valid_until_at' => '2026-12-25T18:30:00Z',
        ]);

        $updateRes->assertStatus(200)
            ->assertJsonPath('data.is_reel', false)
            ->assertJsonPath('data.valid_until', '2026-12-25');

        Offer::where('id', $offerId)->delete();
    }

    public function test_confirming_pending_b2b_booking_increments_agent_stats_and_cancelling_reverses_them(): void
    {
        $opsManager = User::where('role', 'operations_manager')->firstOrFail();

        $agent = B2bAgent::create([
            'agent_code' => 'AGT-STAT-' . mt_rand(1000, 9999),
            'company_name' => 'وكالة اختبار الإحصائيات',
            'contact_person' => 'خالد المطيري',
            'email' => 'stats-test-' . mt_rand(1000, 9999) . '@agency.kw',
            'phone' => '+965 22110099',
            'tier' => 'Gold Partner',
            'commission_rate' => 15.00,
            'wallet_balance_kwd' => 500.000,
            'total_bookings' => 0,
            'total_revenue_kwd' => 0,
            'status' => 'معتمد',
        ]);

        $booking = Booking::create([
            'booking_code' => Booking::generateCode('B2B-'),
            'b2b_agent_id' => $agent->id,
            'is_b2b' => true,
            'package_name' => 'برنامج اختبار',
            'customer_name' => 'عميل معلق',
            'customer_phone' => '+965 90000001',
            'guests_count' => 2,
            'total_price_kwd' => 300.000,
            'net_price_kwd' => 255.000,
            'agent_profit_kwd' => 45.000,
            'status' => BookingStatus::Pending,
            'payment_status' => 'في انتظار التحويل',
            'payment_method' => 'bank_transfer',
        ]);

        // Confirm pending booking -> increments total_bookings and total_revenue_kwd
        $this->actingAs($opsManager, 'sanctum')
            ->patchJson("/api/v1/admin/bookings/{$booking->id}/status", ['status' => 'confirmed'])
            ->assertStatus(200);

        $agent->refresh();
        $this->assertEquals(1, $agent->total_bookings);
        $this->assertEqualsWithDelta(300.0, (float) $agent->total_revenue_kwd, 0.001);

        // Complete confirmed booking -> does NOT double count
        $this->actingAs($opsManager, 'sanctum')
            ->patchJson("/api/v1/admin/bookings/{$booking->id}/status", ['status' => 'completed'])
            ->assertStatus(200);

        $agent->refresh();
        $this->assertEquals(1, $agent->total_bookings);
        $this->assertEqualsWithDelta(300.0, (float) $agent->total_revenue_kwd, 0.001);

        // Cancel confirmed/completed booking -> reverses stats back to 0
        $this->actingAs($opsManager, 'sanctum')
            ->patchJson("/api/v1/admin/bookings/{$booking->id}/status", ['status' => 'cancelled'])
            ->assertStatus(200);

        $agent->refresh();
        $this->assertEquals(0, $agent->total_bookings);
        $this->assertEqualsWithDelta(0.0, (float) $agent->total_revenue_kwd, 0.001);

        $booking->delete();
        $agent->delete();
    }
}
