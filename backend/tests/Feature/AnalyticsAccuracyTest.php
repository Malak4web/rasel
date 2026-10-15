<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

/**
 * BE-15: analytics were partly hardcoded ("48.2K" visitors, "2.7%" conversion) and revenue included cancelled bookings.
 */
class AnalyticsAccuracyTest extends TestCase
{
    private function analytics(): array
    {
        return $this->actingAs(User::where('role', 'super_admin')->firstOrFail(), 'sanctum')
            ->getJson('/api/v1/admin/analytics')->assertOk()->json('data');
    }

    public function test_no_hardcoded_visitor_or_conversion_numbers(): void
    {
        $data = $this->analytics();

        $this->assertNull($data['kpis']['visitors']);
        $this->assertNull($data['kpis']['conversion_rate']);
        $this->assertFalse($data['traffic_tracking_connected']);
        $this->assertStringNotContainsString('48.2K', json_encode($data));
        $this->assertStringNotContainsString('2.7%', json_encode($data));
    }

    public function test_revenue_excludes_cancelled_and_pending_bookings(): void
    {
        $expected = round((float) DB::table('bookings')->whereNull('deleted_at')->whereIn('status', ['confirmed', 'completed'])->sum('total_price_kwd'), 3);

        $this->assertEqualsWithDelta($expected, $this->analytics()['total_revenue_kwd'], 0.0005);
    }

    public function test_cancelling_a_booking_removes_it_from_revenue(): void
    {
        $before = $this->analytics()['total_revenue_kwd'];
        $booking = Booking::where('status', 'confirmed')->firstOrFail();

        $booking->update(['status' => 'cancelled']);

        $this->assertEqualsWithDelta($before - (float) $booking->total_price_kwd, $this->analytics()['total_revenue_kwd'], 0.0005);
    }

    public function test_status_counts_add_up_to_total(): void
    {
        $data = $this->analytics();

        $this->assertSame(Booking::count(), $data['total_bookings']);
        $this->assertSame($data['total_bookings'], array_sum($data['bookings_by_status']));
    }

    public function test_monthly_series_covers_twelve_months_and_counts_this_month(): void
    {
        Booking::create(['booking_code' => 'AN-1', 'customer_name' => 'x', 'customer_phone' => '1', 'total_price_kwd' => 1]);
        $series = $this->analytics()['monthly_bookings'];

        $this->assertCount(12, $series);
        $this->assertSame(now()->format('Y-m'), end($series)['month']);
        $this->assertGreaterThanOrEqual(1, end($series)['count']);
    }

    public function test_top_packages_are_ranked_by_real_bookings(): void
    {
        $top = $this->analytics()['top_packages'];

        $this->assertNotEmpty($top);
        $counts = array_column($top, 'bookings');
        $sorted = $counts;
        rsort($sorted);
        $this->assertSame($sorted, $counts);
        $this->assertSame(
            Booking::where('package_id', $top[0]['package_id'])->where('status', '!=', 'cancelled')->count(),
            $top[0]['bookings']
        );
    }
}
