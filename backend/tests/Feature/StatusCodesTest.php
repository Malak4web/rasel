<?php

namespace Tests\Feature;

use App\Enums\AgentStatus;
use App\Enums\BookingStatus;
use App\Models\B2bAgent;
use App\Models\Booking;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

/**
 * BE-10 (statuses stored as Arabic text) and BE-11 (no "completed" booking status).
 */
class StatusCodesTest extends TestCase
{
    private function staff(): User
    {
        return User::where('role', 'operations_manager')->firstOrFail();
    }

    public function test_database_stores_language_neutral_codes_only(): void
    {
        $this->assertEqualsCanonicalizing(
            [],
            array_diff(DB::table('bookings')->distinct()->pluck('status')->all(), BookingStatus::values())
        );
        $this->assertEqualsCanonicalizing(
            [],
            array_diff(DB::table('b2b_agents')->distinct()->pluck('status')->all(), AgentStatus::values())
        );
    }

    public function test_api_returns_the_code_and_a_display_label(): void
    {
        $booking = Booking::where('booking_code', 'B2B-8801')->firstOrFail();

        $this->actingAs($this->staff(), 'sanctum')->getJson("/api/v1/admin/bookings/{$booking->id}")
            ->assertOk()
            ->assertJsonPath('data.status', 'confirmed')
            ->assertJsonPath('data.status_label.ar', 'مؤكد')
            ->assertJsonPath('data.status_label.en', 'Confirmed');
    }

    public function test_booking_can_be_marked_completed(): void
    {
        $booking = Booking::where('booking_code', 'B2B-8801')->firstOrFail();

        $this->actingAs($this->staff(), 'sanctum')
            ->patchJson("/api/v1/admin/bookings/{$booking->id}/status", ['status' => 'completed'])
            ->assertOk()
            ->assertJsonPath('data.status', 'completed')
            ->assertJsonPath('data.status_label.ar', 'مكتمل');

        $this->assertSame('completed', DB::table('bookings')->where('id', $booking->id)->value('status'));
    }

    public function test_legacy_arabic_input_is_still_accepted(): void
    {
        $booking = Booking::where('booking_code', 'INQ-1083')->firstOrFail();

        $this->actingAs($this->staff(), 'sanctum')
            ->patchJson("/api/v1/admin/bookings/{$booking->id}/status", ['status' => 'مكتمل'])
            ->assertOk()
            ->assertJsonPath('data.status', 'completed');
    }

    public function test_unknown_status_is_a_validation_error(): void
    {
        $booking = Booking::firstOrFail();

        $this->actingAs($this->staff(), 'sanctum')
            ->patchJson("/api/v1/admin/bookings/{$booking->id}/status", ['status' => 'hacked'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['status']);
    }

    public function test_filtering_by_code_or_legacy_label_gives_the_same_list(): void
    {
        $byCode = $this->actingAs($this->staff(), 'sanctum')->getJson('/api/v1/admin/bookings?status=pending')->json('data');
        $byLabel = $this->actingAs($this->staff(), 'sanctum')->getJson('/api/v1/admin/bookings?status='.urlencode('قيد المراجعة'))->json('data');

        $this->assertNotEmpty($byCode);
        $this->assertSame(array_column($byCode, 'id'), array_column($byLabel, 'id'));
        $this->assertSame(['pending'], array_values(array_unique(array_column($byCode, 'status'))));
    }

    public function test_agent_status_uses_codes(): void
    {
        $admin = User::where('role', 'super_admin')->firstOrFail();
        $agent = B2bAgent::where('agent_code', 'AGT-902')->firstOrFail();

        $this->actingAs($admin, 'sanctum')->putJson("/api/v1/admin/b2b-agents/{$agent->id}", ['status' => 'suspended'])
            ->assertOk()
            ->assertJsonPath('data.status', 'suspended');

        $this->assertSame(AgentStatus::Suspended, $agent->fresh()->status);
    }

    public function test_labels_are_defined_once_in_the_enum(): void
    {
        foreach (BookingStatus::cases() as $case) {
            $this->assertNotSame($case->value, $case->label('ar'));
            $this->assertNotEmpty($case->label('en'));
        }
        $this->assertSame(BookingStatus::Confirmed->value, BookingStatus::normalize('مؤكد'));
        $this->assertSame(AgentStatus::Approved->value, AgentStatus::normalize('معتمد'));
    }
}
