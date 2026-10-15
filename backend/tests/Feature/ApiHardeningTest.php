<?php

namespace Tests\Feature;

use App\Models\BlogPost;
use App\Models\Offer;
use App\Models\User;
use Illuminate\Support\Facades\RateLimiter;
use Tests\TestCase;

/**
 * BE-06 (login rate limit), BE-07 (JSON errors without Accept header), BE-08 (NOT NULL cover_image).
 */
class ApiHardeningTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        RateLimiter::clear('login');
    }

    // ---------------------------------------------------------------- BE-06

    public function test_sixth_login_attempt_in_a_minute_is_throttled(): void
    {
        for ($i = 1; $i <= 5; $i++) {
            $this->postJson('/api/v1/auth/login', ['email' => 'super_admin@raseel.com', 'password' => "wrong-{$i}"])->assertStatus(401);
        }

        $this->postJson('/api/v1/auth/login', ['email' => 'super_admin@raseel.com', 'password' => 'wrong-6'])
            ->assertStatus(429)
            ->assertHeader('Retry-After');
    }

    public function test_throttle_also_blocks_the_correct_password_until_it_expires(): void
    {
        for ($i = 1; $i <= 5; $i++) {
            $this->postJson('/api/v1/auth/login', ['email' => 'super_admin@raseel.com', 'password' => "wrong-{$i}"]);
        }

        $this->postJson('/api/v1/auth/login', ['email' => 'super_admin@raseel.com', 'password' => 'password123'])->assertStatus(429);

        $this->travel(61)->seconds();

        $this->postJson('/api/v1/auth/login', ['email' => 'super_admin@raseel.com', 'password' => 'password123'])->assertOk();
    }

    public function test_spraying_many_emails_from_one_ip_is_throttled(): void
    {
        $statuses = [];
        for ($i = 1; $i <= 21; $i++) {
            $statuses[] = $this->postJson('/api/v1/auth/login', ['email' => "user{$i}@x.test", 'password' => 'x'])->status();
        }

        $this->assertSame(429, end($statuses));
    }

    // ---------------------------------------------------------------- BE-07

    public function test_protected_route_without_accept_header_returns_json_401(): void
    {
        $response = $this->call('GET', '/api/v1/admin/bookings');

        $response->assertStatus(401);
        $this->assertStringContainsString('application/json', $response->headers->get('Content-Type'));
        $this->assertSame('Unauthenticated.', $response->json('message'));
    }

    public function test_unknown_api_route_returns_json_404(): void
    {
        $response = $this->call('GET', '/api/v1/does-not-exist');

        $response->assertStatus(404);
        $this->assertStringContainsString('application/json', $response->headers->get('Content-Type'));
    }

    public function test_validation_errors_are_json_without_accept_header(): void
    {
        $response = $this->call('POST', '/api/v1/bookings', []);

        $response->assertStatus(422);
        $this->assertArrayHasKey('customer_name', $response->json('errors'));
    }

    // ---------------------------------------------------------------- BE-08

    public function test_offer_without_cover_image_is_a_validation_error_not_500(): void
    {
        $editor = User::where('role', 'content_editor')->firstOrFail();

        $this->actingAs($editor, 'sanctum')->postJson('/api/v1/admin/offers', [
            'title_ar' => 'عرض', 'title_en' => 'Offer', 'original_price_kwd' => 100, 'offer_price_kwd' => 80,
        ])->assertStatus(422)->assertJsonValidationErrors(['cover_image']);
    }

    public function test_blog_post_without_cover_image_is_a_validation_error_not_500(): void
    {
        $editor = User::where('role', 'content_editor')->firstOrFail();

        $this->actingAs($editor, 'sanctum')->postJson('/api/v1/admin/blog-posts', [
            'title_ar' => 'مقال', 'title_en' => 'Post', 'content_ar' => '<p>x</p>',
        ])->assertStatus(422)->assertJsonValidationErrors(['cover_image']);
    }

    public function test_cover_image_cannot_be_nulled_on_update(): void
    {
        $editor = User::where('role', 'content_editor')->firstOrFail();
        $offer = Offer::firstOrFail();
        $post = BlogPost::firstOrFail();

        $this->actingAs($editor, 'sanctum')->putJson("/api/v1/admin/offers/{$offer->id}", ['cover_image' => null])
            ->assertStatus(422);
        $this->actingAs($editor, 'sanctum')->putJson("/api/v1/admin/blog-posts/{$post->id}", ['cover_image' => null])
            ->assertStatus(422);
    }

    public function test_update_without_cover_image_keeps_the_existing_one(): void
    {
        $editor = User::where('role', 'content_editor')->firstOrFail();
        $offer = Offer::firstOrFail();

        $this->actingAs($editor, 'sanctum')->putJson("/api/v1/admin/offers/{$offer->id}", ['title_ar' => 'عنوان جديد'])->assertOk();

        $this->assertSame($offer->cover_image, $offer->fresh()->cover_image);
    }
}
