<?php

namespace Tests\Feature;

use App\Models\B2bAgent;
use App\Models\Booking;
use App\Models\User;
use Tests\TestCase;

/**
 * BE-14: a booking's agentId must be the agency's real agent_code, not 'AGT-'.(900 + id).
 */
class BookingAgentCodeTest extends TestCase
{
    public function test_agent_id_in_admin_list_equals_agent_code(): void
    {
        // An agency whose code doesn't follow the 900+id pattern
        $agent = B2bAgent::create([
            'agent_code' => 'AGT-KW-77', 'company_name' => 'x', 'contact_person' => 'x',
            'email' => 'kw77@test.local', 'phone' => '1', 'status' => 'approved',
        ]);
        $booking = Booking::create([
            'booking_code' => 'B2B-CODE1', 'customer_name' => 'x', 'customer_phone' => '1',
            'total_price_kwd' => 10, 'is_b2b' => true, 'b2b_agent_id' => $agent->id,
        ]);

        $row = collect($this->actingAs(User::where('role', 'super_admin')->firstOrFail(), 'sanctum')
            ->getJson('/api/v1/admin/bookings')->json('data'))->firstWhere('id', $booking->id);

        $this->assertSame('AGT-KW-77', $row['agentId']);
    }

    public function test_agent_id_in_customer_list_equals_agent_code(): void
    {
        $customer = User::where('email', 'customer@raseel.com')->firstOrFail();

        $ids = collect($this->actingAs($customer, 'sanctum')->getJson('/api/v1/customer/bookings')->json('data'))
            ->pluck('agentId')->unique()->values()->all();

        $this->assertSame([$customer->agent->agent_code], $ids);
    }

    public function test_inquiry_without_agency_has_no_agent_id(): void
    {
        $inquiry = Booking::whereNull('b2b_agent_id')->firstOrFail();

        $this->actingAs(User::where('role', 'super_admin')->firstOrFail(), 'sanctum')
            ->getJson("/api/v1/admin/bookings/{$inquiry->id}")
            ->assertJsonPath('data.agentId', null);
    }
}
