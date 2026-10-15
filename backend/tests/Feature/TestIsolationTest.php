<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Support\Facades\DB;
use PHPUnit\Framework\Attributes\Depends;
use Tests\TestCase;

/**
 * Guards the test environment itself: tests must never run against the real
 * MySQL database, and every test must start from a freshly seeded state.
 */
class TestIsolationTest extends TestCase
{
    private const MARKER_EMAIL = 'isolation-marker@test.local';

    public function test_tests_run_on_in_memory_sqlite(): void
    {
        $this->assertSame('sqlite', DB::connection()->getDriverName());
        $this->assertSame(':memory:', DB::connection()->getDatabaseName());
    }

    public function test_first_test_writes_a_marker_row(): void
    {
        User::create([
            'name' => 'Isolation Marker',
            'email' => self::MARKER_EMAIL,
            'password' => 'irrelevant-secret',
            'role' => 'customer',
        ]);

        $this->assertDatabaseHas('users', ['email' => self::MARKER_EMAIL]);
    }

    #[Depends('test_first_test_writes_a_marker_row')]
    public function test_next_test_starts_without_the_marker_row(): void
    {
        $this->assertDatabaseMissing('users', ['email' => self::MARKER_EMAIL]);
        $this->assertGreaterThan(0, User::count(), 'Seed data should be present in every test.');
    }
}
