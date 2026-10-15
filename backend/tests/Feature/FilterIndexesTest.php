<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Schema;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/**
 * BE-12: listing filters are backed by indexes.
 */
class FilterIndexesTest extends TestCase
{
    public static function expected(): array
    {
        return [
            'bookings.status' => ['bookings', ['status']],
            'bookings.is_b2b' => ['bookings', ['is_b2b']],
            'b2b_agents.status' => ['b2b_agents', ['status']],
            'offers.is_active' => ['offers', ['is_active', 'valid_until']],
            'blog_posts.is_published' => ['blog_posts', ['is_published', 'published_at']],
            'reviews.is_approved' => ['reviews', ['is_approved']],
            'faqs.is_active' => ['faqs', ['is_active', 'sort_order']],
            'packages.featured' => ['packages', ['featured']],
            'destinations.is_featured' => ['destinations', ['is_featured']],
            'users.role' => ['users', ['role', 'active']],
        ];
    }

    #[DataProvider('expected')]
    public function test_index_exists(string $table, array $columns): void
    {
        $indexed = collect(Schema::getIndexes($table))->pluck('columns')->map(fn ($c) => array_values($c));

        $this->assertTrue($indexed->contains($columns), "Missing index on {$table}(".implode(',', $columns).')');
    }

    public function test_migration_rolls_back_cleanly(): void
    {
        $path = 'database/migrations/2026_10_15_000004_add_filter_indexes.php';
        $this->artisan('migrate:rollback', ['--path' => $path])->assertSuccessful();
        $this->assertFalse(collect(Schema::getIndexes('reviews'))->pluck('columns')->contains(['is_approved']));

        $this->artisan('migrate', ['--path' => $path])->assertSuccessful();
        $this->assertTrue(collect(Schema::getIndexes('reviews'))->pluck('columns')->contains(['is_approved']));
    }
}
