<?php

namespace Tests\Feature;

use App\Models\Review;
use App\Models\User;
use Tests\TestCase;

/**
 * SEC-09 (public reviews bypassing moderation) and BE-03 (unvalidated review edits).
 */
class ReviewModerationTest extends TestCase
{
    private function review(array $overrides = []): array
    {
        return array_merge([
            'customer_name' => 'Visitor',
            'rating' => 5,
            'comment_ar' => 'رحلة رائعة',
        ], $overrides);
    }

    public function test_public_review_sent_as_approved_is_stored_unapproved(): void
    {
        $id = $this->postJson('/api/v1/reviews', $this->review(['is_approved' => true, 'is_featured' => true]))
            ->assertStatus(201)->json('data.id');

        $review = Review::findOrFail($id);
        $this->assertFalse((bool) $review->is_approved);
        $this->assertFalse((bool) $review->is_featured);
    }

    public function test_unapproved_review_is_not_listed_publicly(): void
    {
        $this->postJson('/api/v1/reviews', $this->review(['customer_name' => 'Spammer X', 'is_approved' => true]))->assertStatus(201);

        $names = collect($this->getJson('/api/v1/reviews')->assertOk()->json('data'))->pluck('customer_name');
        $this->assertNotContains('Spammer X', $names);
    }

    public function test_staff_review_is_published_and_can_be_left_pending(): void
    {
        $editor = User::where('role', 'content_editor')->firstOrFail();

        $published = $this->actingAs($editor, 'sanctum')->postJson('/api/v1/admin/reviews', $this->review())->json('data.id');
        $pending = $this->actingAs($editor, 'sanctum')->postJson('/api/v1/admin/reviews', $this->review(['is_approved' => false]))->json('data.id');

        $this->assertTrue((bool) Review::findOrFail($published)->is_approved);
        $this->assertFalse((bool) Review::findOrFail($pending)->is_approved);
    }

    public function test_moderator_approval_makes_the_review_public(): void
    {
        $editor = User::where('role', 'content_editor')->firstOrFail();
        $id = $this->postJson('/api/v1/reviews', $this->review(['customer_name' => 'Real Guest']))->json('data.id');

        $this->actingAs($editor, 'sanctum')->patchJson("/api/v1/admin/reviews/{$id}/toggle-approval")->assertOk();

        $names = collect($this->getJson('/api/v1/reviews')->json('data'))->pluck('customer_name');
        $this->assertContains('Real Guest', $names);
    }

    // ---------------------------------------------------------------- BE-03

    public function test_edit_rejects_out_of_range_rating(): void
    {
        $editor = User::where('role', 'content_editor')->firstOrFail();
        $review = Review::firstOrFail();

        $this->actingAs($editor, 'sanctum')->putJson("/api/v1/admin/reviews/{$review->id}", ['rating' => 999])
            ->assertStatus(422)->assertJsonValidationErrors(['rating']);

        $this->assertNotEquals(999, $review->fresh()->rating);
    }

    public function test_edit_ignores_unknown_columns(): void
    {
        $editor = User::where('role', 'content_editor')->firstOrFail();
        $review = Review::firstOrFail();
        $createdAt = $review->created_at;

        $this->actingAs($editor, 'sanctum')->putJson("/api/v1/admin/reviews/{$review->id}", [
            'customer_name' => 'Edited',
            'id' => 99999,
            'created_at' => '2000-01-01 00:00:00',
        ])->assertOk();

        $fresh = Review::findOrFail($review->id);
        $this->assertSame('Edited', $fresh->customer_name);
        $this->assertEquals($createdAt, $fresh->created_at);
    }
}
