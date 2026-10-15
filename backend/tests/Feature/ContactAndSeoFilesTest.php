<?php

namespace Tests\Feature;

use App\Models\BlogPost;
use App\Models\Booking;
use App\Models\ContactMessage;
use App\Models\Package;
use App\Models\PageSeoSetting;
use App\Models\User;
use Illuminate\Support\Facades\RateLimiter;
use Tests\TestCase;

/**
 * FE-05 (contact messages stored as fake bookings) and FE-12 (no robots.txt / sitemap.xml).
 */
class ContactAndSeoFilesTest extends TestCase
{
    // ---------------------------------------------------------------- FE-05

    public function test_contact_message_is_stored_as_a_message_not_a_booking(): void
    {
        $bookingsBefore = Booking::count();

        $this->postJson('/api/v1/contact-messages', [
            'name' => 'Visitor', 'phone' => '+965 1', 'subject' => 'Question', 'message' => 'Do you do Japan?',
        ])->assertStatus(201)->assertJsonPath('data.status', 'new');

        $this->assertSame($bookingsBefore, Booking::count());
        $this->assertDatabaseHas('contact_messages', ['name' => 'Visitor', 'message' => 'Do you do Japan?']);
    }

    public function test_contact_message_returns_a_reference(): void
    {
        $ref = $this->postJson('/api/v1/contact-messages', ['name' => 'V', 'phone' => '1', 'message' => 'Hi'])->json('data.reference');

        $this->assertMatchesRegularExpression('/^MSG-[A-Z0-9]{8}$/', $ref);
    }

    public function test_contact_message_requires_name_phone_and_message(): void
    {
        $this->postJson('/api/v1/contact-messages', [])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['name', 'phone', 'message']);
    }

    public function test_staff_can_list_and_handle_messages_but_visitors_cannot_list(): void
    {
        $message = ContactMessage::create(['name' => 'V', 'phone' => '1', 'message' => 'Hi']);
        $agent = User::where('role', 'booking_agent')->firstOrFail();

        $this->getJson('/api/v1/admin/contact-messages')->assertStatus(401);
        $this->actingAs(User::where('role', 'seo_specialist')->firstOrFail(), 'sanctum')->getJson('/api/v1/admin/contact-messages')->assertStatus(403);

        $this->actingAs($agent, 'sanctum')->getJson('/api/v1/admin/contact-messages')->assertOk()->assertJsonPath('data.0.reference', $message->reference);
        $this->actingAs($agent, 'sanctum')->patchJson("/api/v1/admin/contact-messages/{$message->id}/handled")->assertOk()->assertJsonPath('data.status', 'handled');
    }

    public function test_contact_form_is_rate_limited(): void
    {
        RateLimiter::clear('contact');
        $last = 0;
        for ($i = 0; $i < 11; $i++) {
            $last = $this->postJson('/api/v1/contact-messages', ['name' => 'V', 'phone' => '1', 'message' => "m{$i}"])->status();
        }

        $this->assertSame(429, $last);
    }

    // ---------------------------------------------------------------- FE-12

    public function test_robots_txt_is_served_with_admin_paths_blocked(): void
    {
        $res = $this->get('/robots.txt')->assertOk();

        $this->assertStringContainsString('text/plain', $res->headers->get('Content-Type'));
        $this->assertStringContainsString('Disallow: /admin', $res->getContent());
        $this->assertStringContainsString('Sitemap: ', $res->getContent());
    }

    public function test_robots_txt_uses_the_text_saved_by_the_admin(): void
    {
        $seo = User::where('role', 'seo_specialist')->firstOrFail();

        $this->actingAs($seo, 'sanctum')->putJson('/api/v1/admin/seo/global', [
            'meta_title' => 'T', 'meta_description' => 'D',
            'extra_schema_json' => ['robotsTxt' => "User-agent: *\nDisallow: /private"],
        ])->assertOk();

        $this->assertStringContainsString('Disallow: /private', $this->get('/robots.txt')->getContent());
    }

    public function test_noindex_site_blocks_everything(): void
    {
        PageSeoSetting::where('page_identifier', 'global')->update(['robots_index' => false, 'extra_schema_json' => null]);

        $this->assertStringContainsString("Disallow: /\n", $this->get('/robots.txt')->getContent());
    }

    public function test_sitemap_lists_pages_packages_and_published_posts_only(): void
    {
        $hidden = BlogPost::firstOrFail();
        $hidden->update(['is_published' => false]);

        $xml = $this->get('/sitemap.xml')->assertOk()->assertHeader('Content-Type', 'application/xml; charset=UTF-8')->getContent();

        $this->assertNotFalse(simplexml_load_string($xml));
        $this->assertStringContainsString('/packages/'.Package::first()->slug, $xml);
        $this->assertStringNotContainsString('/blog/'.$hidden->slug.'<', $xml);
        $this->assertStringContainsString('/blog/'.BlogPost::where('is_published', true)->value('slug'), $xml);
    }
}
