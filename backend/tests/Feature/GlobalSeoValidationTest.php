<?php

namespace Tests\Feature;

use App\Models\PageSeoSetting;
use App\Models\User;
use Tests\TestCase;

/**
 * BE-04: PUT /admin/seo/global used to store $request->all().
 */
class GlobalSeoValidationTest extends TestCase
{
    private function seo(): User
    {
        return User::where('role', 'seo_specialist')->firstOrFail();
    }

    public function test_global_seo_is_saved_from_validated_fields(): void
    {
        $this->actingAs($this->seo(), 'sanctum')->putJson('/api/v1/admin/seo/global', [
            'meta_title' => 'Raseel Travels',
            'meta_description' => 'Luxury travel from Kuwait',
            'robots_index' => true,
        ])->assertOk();

        $global = PageSeoSetting::where('page_identifier', 'global')->sole();
        $this->assertSame('Raseel Travels', $global->meta_title);
    }

    public function test_unknown_fields_are_not_stored(): void
    {
        $this->actingAs($this->seo(), 'sanctum')->putJson('/api/v1/admin/seo/global', [
            'meta_title' => 'T',
            'meta_description' => 'D',
            'id' => 99999,
            'created_at' => '2000-01-01 00:00:00',
        ])->assertOk();

        $global = PageSeoSetting::where('page_identifier', 'global')->sole();
        $this->assertNotSame(99999, $global->id);
        $this->assertNotSame('2000-01-01', $global->created_at->toDateString());
    }

    public function test_the_global_row_identity_cannot_be_changed(): void
    {
        $this->actingAs($this->seo(), 'sanctum')->putJson('/api/v1/admin/seo/global', [
            'meta_title' => 'T',
            'meta_description' => 'D',
            'page_identifier' => 'home',
            'path' => '/hijack',
        ])->assertOk();

        $this->assertSame(1, PageSeoSetting::where('page_identifier', 'global')->count());
        $this->assertNotSame('/hijack', PageSeoSetting::where('page_identifier', 'global')->value('path'));
    }

    public function test_invalid_values_are_rejected(): void
    {
        $this->actingAs($this->seo(), 'sanctum')->putJson('/api/v1/admin/seo/global', [
            'meta_title' => str_repeat('x', 300),
            'meta_description' => 'D',
            'priority' => 7,
            'robots_index' => 'maybe',
        ])->assertStatus(422)->assertJsonValidationErrors(['meta_title', 'priority', 'robots_index']);
    }
}
