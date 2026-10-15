<?php

declare(strict_types=1);

namespace Tests\Feature;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class ChallengerMilestone1Test extends TestCase
{
    /**
     * Required tables and minimum row count thresholds from Milestone 1 dispatch.
     */
    private const REQUIRED_TABLE_COUNTS = [
        'users' => 6,
        'destinations' => 4,
        'packages' => 6,
        'package_itinerary_days' => 30,
        'b2b_agents' => 5,
        'bookings' => 5,
        'wallet_transactions' => 5,
        'offers' => 2,
        'blog_posts' => 2,
        'reviews' => 3,
        'faqs' => 5,
        'page_seo_settings' => 5,
    ];

    /**
     * Test all 12 required tables exist in the live database schema.
     */
    public function test_all_12_tables_exist(): void
    {
        foreach (array_keys(self::REQUIRED_TABLE_COUNTS) as $table) {
            $this->assertTrue(
                Schema::hasTable($table),
                "Required table '{$table}' does not exist in live schema."
            );
        }
    }

    /**
     * Test all 12 tables meet or exceed the row count requirements.
     */
    public function test_all_12_table_row_counts_satisfy_thresholds(): void
    {
        foreach (self::REQUIRED_TABLE_COUNTS as $table => $minCount) {
            $count = DB::table($table)->count();
            $this->assertGreaterThanOrEqual(
                $minCount,
                $count,
                "Table '{$table}' has {$count} rows, which is less than required {$minCount}."
            );
        }
    }

    /**
     * Test all 6 RBAC roles exist in users table and have validly hashed passwords.
     */
    public function test_all_six_rbac_roles_exist_and_passwords_hashed(): void
    {
        $expectedRoles = [
            'super_admin',
            'operations_manager',
            'booking_agent',
            'content_editor',
            'seo_specialist',
            'customer',
        ];

        $existingRoles = DB::table('users')->distinct()->pluck('role')->toArray();

        foreach ($expectedRoles as $role) {
            $this->assertContains(
                $role,
                $existingRoles,
                "Role '{$role}' is missing from seeded users table."
            );
        }

        // Check password123 hashes
        $users = DB::table('users')->get();
        foreach ($users as $user) {
            $this->assertTrue(
                Hash::check('password123', $user->password),
                "User '{$user->email}' does not have verifiable password 'password123'."
            );
        }
    }

    /**
     * Adversarial test: Verify relational integrity and no orphan rows.
     */
    public function test_relational_integrity_no_orphan_rows(): void
    {
        // 1. Itinerary days reference valid packages
        $orphanItinerary = DB::table('package_itinerary_days')
            ->whereNotIn('package_id', DB::table('packages')->select('id'))
            ->count();
        $this->assertSame(0, $orphanItinerary, 'Orphan itinerary days found with invalid package_id.');

        // 2. Packages reference valid destinations
        $orphanPackages = DB::table('packages')
            ->whereNotIn('destination_id', DB::table('destinations')->select('id'))
            ->count();
        $this->assertSame(0, $orphanPackages, 'Orphan packages found with invalid destination_id.');

        // 3. Bookings reference valid packages
        $orphanBookings = DB::table('bookings')
            ->whereNotIn('package_id', DB::table('packages')->select('id'))
            ->count();
        $this->assertSame(0, $orphanBookings, 'Orphan bookings found with invalid package_id.');

        // 4. Wallet transactions reference valid B2B agents
        $orphanWallet = DB::table('wallet_transactions')
            ->whereNotIn('b2b_agent_id', DB::table('b2b_agents')->select('id'))
            ->count();
        $this->assertSame(0, $orphanWallet, 'Orphan wallet transactions found with invalid b2b_agent_id.');
    }

    /**
     * Adversarial test: Package JSON fields (gallery, included, excluded) are well-formed.
     */
    public function test_package_json_payloads_are_valid(): void
    {
        $packages = DB::table('packages')->select('id', 'title_en', 'gallery', 'included', 'excluded')->get();

        foreach ($packages as $pkg) {
            foreach (['gallery', 'included', 'excluded'] as $field) {
                $raw = $pkg->$field;
                if ($raw !== null) {
                    $decoded = json_decode($raw, true);
                    $this->assertSame(
                        JSON_ERROR_NONE,
                        json_last_error(),
                        "Field '{$field}' on package ID {$pkg->id} contains invalid JSON: {$raw}"
                    );
                    $this->assertIsArray($decoded, "Field '{$field}' on package ID {$pkg->id} must decode to an array.");
                }
            }
        }
    }
}
