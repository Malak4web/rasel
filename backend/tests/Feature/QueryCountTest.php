<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\Package;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

/**
 * BE-13: list endpoints must not run one extra query per row (N+1).
 */
class QueryCountTest extends TestCase
{
    private function queriesFor(callable $request): int
    {
        DB::flushQueryLog();
        DB::enableQueryLog();
        $request();
        $count = count(DB::getQueryLog());
        DB::disableQueryLog();

        return $count;
    }

    private function addBookings(int $n): void
    {
        $package = Package::firstOrFail();
        for ($i = 0; $i < $n; $i++) {
            Booking::create([
                'booking_code' => 'QC-'.uniqid().$i,
                'package_id' => $package->id,
                'customer_name' => 'x',
                'customer_phone' => '1',
                'total_price_kwd' => 10,
            ]);
        }
    }

    public function test_admin_bookings_list_query_count_does_not_grow_with_rows(): void
    {
        $staff = User::where('role', 'operations_manager')->firstOrFail();
        $call = fn () => $this->actingAs($staff, 'sanctum')->getJson('/api/v1/admin/bookings')->assertOk();

        $this->addBookings(3);
        $small = $this->queriesFor($call);

        $this->addBookings(30);
        $large = $this->queriesFor($call);

        $this->assertSame($small, $large, "Query count grew from {$small} to {$large} with 30 more bookings");
    }

    public function test_public_package_list_query_count_does_not_grow_with_rows(): void
    {
        $call = fn () => $this->getJson('/api/v1/packages')->assertOk();
        $small = $this->queriesFor($call);

        $template = Package::firstOrFail();
        for ($i = 0; $i < 20; $i++) {
            $copy = $template->replicate();
            $copy->slug = $template->slug.'-copy-'.$i;
            $copy->save();
            $copy->itineraryDays()->create(['day' => 1, 'title_ar' => 'يوم', 'title_en' => 'Day', 'description_ar' => 'و', 'description_en' => 'd']);
        }

        $this->assertSame($small, $this->queriesFor($call));
    }

    public function test_package_detail_still_includes_the_itinerary(): void
    {
        $package = Package::has('itineraryDays')->firstOrFail();

        $this->getJson("/api/v1/packages/{$package->slug}")
            ->assertOk()
            ->assertJsonCount($package->itineraryDays()->count(), 'data.itinerary');
    }
}
