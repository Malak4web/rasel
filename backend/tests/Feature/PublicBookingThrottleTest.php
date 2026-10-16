<?php

namespace Tests\Feature;

use App\Models\Package;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Public booking requests need no account, so they are rate limited per visitor
 * (5 a minute, 30 an hour per IP); signed-in and staff routes are not affected.
 */
class PublicBookingThrottleTest extends TestCase
{
    use RefreshDatabase;

    protected bool $seed = true;

    private function request(string $ip = '10.0.0.1', string $uri = '/api/v1/bookings')
    {
        return $this->withServerVariables(['REMOTE_ADDR' => $ip])->postJson($uri, [
            'package_id' => Package::first()->id,
            'customer_name' => 'Visitor',
            'customer_phone' => '+965 5000000',
        ]);
    }

    public function test_the_sixth_request_in_a_minute_is_refused(): void
    {
        for ($i = 0; $i < 5; $i++) {
            $this->request()->assertSuccessful();
        }

        $this->request()->assertStatus(429)->assertHeader('Retry-After');
    }

    public function test_the_inquiries_alias_shares_the_same_limit(): void
    {
        for ($i = 0; $i < 3; $i++) {
            $this->request()->assertSuccessful();
        }
        for ($i = 0; $i < 2; $i++) {
            $this->request('10.0.0.1', '/api/v1/inquiries')->assertSuccessful();
        }

        $this->request('10.0.0.1', '/api/v1/inquiries')->assertStatus(429);
    }

    public function test_the_limit_is_per_visitor(): void
    {
        for ($i = 0; $i < 5; $i++) {
            $this->request('10.0.0.1')->assertSuccessful();
        }

        $this->request('10.0.0.1')->assertStatus(429);
        $this->request('10.0.0.2')->assertSuccessful();
    }

    public function test_staff_bookings_are_not_throttled(): void
    {
        $staff = User::where('role', '!=', 'customer')->firstOrFail();

        for ($i = 0; $i < 7; $i++) {
            $this->actingAs($staff, 'sanctum')->postJson('/api/v1/admin/bookings', [
                'package_id' => Package::first()->id,
                'customer_name' => 'Walk-in',
                'customer_phone' => '+965 5000001',
            ])->assertSuccessful();
        }
    }
}
