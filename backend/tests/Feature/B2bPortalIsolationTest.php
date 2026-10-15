<?php

namespace Tests\Feature;

use App\Models\B2bAgent;
use App\Models\Booking;
use App\Models\User;
use Tests\TestCase;

/**
 * SEC-11: an agency sees only its own data through the portal endpoints.
 */
class B2bPortalIsolationTest extends TestCase
{
    private function agency(string $tag): array
    {
        $agent = B2bAgent::create([
            'agent_code' => 'AGT-' . $tag,
            'company_name' => "Agency {$tag}",
            'contact_person' => 'x',
            'email' => "agency-{$tag}@test.local",
            'phone' => '1',
            'status' => 'معتمد',
        ]);
        $user = User::create([
            'name' => "User {$tag}",
            'email' => "user-{$tag}@test.local",
            'password' => 'irrelevant-secret',
            'role' => 'customer',
            'agent_id' => $agent->id,
            'active' => true,
        ]);
        Booking::create([
            'booking_code' => 'B2B-' . $tag,
            'customer_name' => "Traveller of {$tag}",
            'customer_phone' => '1',
            'total_price_kwd' => 100,
            'is_b2b' => true,
            'b2b_agent_id' => $agent->id,
        ]);

        return [$agent, $user];
    }

    public function test_agency_sees_only_its_own_bookings(): void
    {
        [, $userA] = $this->agency('A1');
        $this->agency('B1');

        $codes = collect($this->actingAs($userA, 'sanctum')->getJson('/api/v1/customer/bookings')->assertOk()->json('data'))
            ->pluck('booking_code');

        $this->assertContains('B2B-A1', $codes);
        $this->assertNotContains('B2B-B1', $codes);
    }

    public function test_b2b_alias_route_is_scoped_too(): void
    {
        [, $userA] = $this->agency('A2');
        $this->agency('B2');

        $codes = collect($this->actingAs($userA, 'sanctum')->getJson('/api/v1/b2b/bookings')->assertOk()->json('data'))
            ->pluck('booking_code');

        $this->assertSame(['B2B-A2'], $codes->all());
    }

    public function test_profile_returns_the_callers_agency_only(): void
    {
        [$agentA, $userA] = $this->agency('A3');
        $this->agency('B3');

        $this->actingAs($userA, 'sanctum')->getJson('/api/v1/customer/profile')
            ->assertOk()
            ->assertJsonPath('agent.agent_code', $agentA->agent_code);
    }

    public function test_agency_cannot_read_another_agencys_booking_by_id(): void
    {
        [, $userA] = $this->agency('A4');
        $this->agency('B4');
        $other = Booking::where('booking_code', 'B2B-B4')->firstOrFail();

        $this->actingAs($userA, 'sanctum')->getJson("/api/v1/admin/bookings/{$other->id}")->assertStatus(403);
        $this->actingAs($userA, 'sanctum')->getJson('/api/v1/admin/bookings')->assertStatus(403);
        $this->actingAs($userA, 'sanctum')->getJson('/api/v1/admin/b2b-agents')->assertStatus(403);
    }

    public function test_anonymous_visitor_gets_401_on_portal_endpoints(): void
    {
        foreach (['/api/v1/customer/bookings', '/api/v1/customer/profile', '/api/v1/b2b/bookings', '/api/v1/b2b/wallet'] as $url) {
            $this->getJson($url)->assertStatus(401);
        }
    }
}
