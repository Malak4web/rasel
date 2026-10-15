<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Columns used in WHERE / ORDER BY by the public and admin listings.
     * (bookings.status and b2b_agents.status are indexed by 2026_10_15_000003.)
     */
    private const INDEXES = [
        'bookings' => [['is_b2b'], ['created_at']],
        'offers' => [['is_active', 'valid_until']],
        'blog_posts' => [['is_published', 'published_at']],
        'reviews' => [['is_approved']],
        'faqs' => [['is_active', 'sort_order']],
        'packages' => [['featured']],
        'destinations' => [['is_featured']],
        'users' => [['role', 'active']],
    ];

    public function up(): void
    {
        foreach (self::INDEXES as $table => $indexes) {
            Schema::table($table, function (Blueprint $t) use ($indexes) {
                foreach ($indexes as $columns) {
                    $t->index($columns);
                }
            });
        }
    }

    public function down(): void
    {
        foreach (self::INDEXES as $table => $indexes) {
            Schema::table($table, function (Blueprint $t) use ($indexes) {
                foreach ($indexes as $columns) {
                    $t->dropIndex($columns);
                }
            });
        }
    }
};
