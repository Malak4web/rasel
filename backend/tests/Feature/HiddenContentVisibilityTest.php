<?php

namespace Tests\Feature;

use App\Models\BlogPost;
use App\Models\Faq;
use App\Models\Offer;
use App\Models\User;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/**
 * BE-16: hidden content vanished from the admin (it read the public endpoints), while anyone could list it
 * publicly with ?all=1 or open it by slug.
 */
class HiddenContentVisibilityTest extends TestCase
{
    public static function contentTypes(): array
    {
        return [
            'offers' => [Offer::class, 'is_active', 'offers', 'slug'],
            'blog posts' => [BlogPost::class, 'is_published', 'blog-posts', 'slug'],
            'faqs' => [Faq::class, 'is_active', 'faqs', 'id'],
        ];
    }

    private function hideOne(string $model, string $flag)
    {
        $item = $model::firstOrFail();
        $item->update([$flag => false]);

        return $item;
    }

    #[DataProvider('contentTypes')]
    public function test_public_list_never_includes_hidden_items_even_with_all_flag(string $model, string $flag, string $path): void
    {
        $hidden = $this->hideOne($model, $flag);

        foreach (["/api/v1/{$path}", "/api/v1/{$path}?all=1"] as $url) {
            $ids = collect($this->getJson($url)->assertOk()->json('data'))->pluck('id');
            $this->assertNotContains($hidden->id, $ids, "{$url} leaked a hidden item");
        }
    }

    #[DataProvider('contentTypes')]
    public function test_public_detail_of_a_hidden_item_is_404(string $model, string $flag, string $path, string $key): void
    {
        $hidden = $this->hideOne($model, $flag);

        $this->getJson("/api/v1/{$path}/{$hidden->{$key}}")->assertStatus(404);
    }

    #[DataProvider('contentTypes')]
    public function test_admin_list_includes_hidden_items_so_they_can_be_restored(string $model, string $flag, string $path): void
    {
        $hidden = $this->hideOne($model, $flag);
        $editor = User::where('role', 'content_editor')->firstOrFail();

        $ids = collect($this->actingAs($editor, 'sanctum')->getJson("/api/v1/admin/{$path}")->assertOk()->json('data'))->pluck('id');
        $this->assertContains($hidden->id, $ids);

        $this->actingAs($editor, 'sanctum')->getJson("/api/v1/admin/{$path}/{$hidden->id}")->assertOk();
    }

    public function test_hidden_offer_can_be_made_visible_again_from_admin(): void
    {
        $hidden = $this->hideOne(Offer::class, 'is_active');
        $editor = User::where('role', 'content_editor')->firstOrFail();

        $this->actingAs($editor, 'sanctum')->putJson("/api/v1/admin/offers/{$hidden->id}", ['is_active' => true])->assertOk();

        $ids = collect($this->getJson('/api/v1/offers')->json('data'))->pluck('id');
        $this->assertContains($hidden->id, $ids);
    }
}
