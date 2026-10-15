<?php

namespace Tests\Feature;

use App\Models\B2bAgent;
use App\Models\BlogPost;
use App\Models\Booking;
use App\Models\Destination;
use App\Models\Faq;
use App\Models\Offer;
use App\Models\Package;
use App\Models\PackageItineraryDay;
use App\Models\PageSeoSetting;
use App\Models\Review;
use App\Models\User;
use App\Models\WalletTransaction;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class Milestone1SchemaTest extends TestCase
{
    /**
     * Test that all 12 database tables exist.
     */
    public function test_all_12_relational_tables_exist(): void
    {
        $tables = [
            'users',
            'destinations',
            'packages',
            'package_itinerary_days',
            'b2b_agents',
            'wallet_transactions',
            'bookings',
            'offers',
            'blog_posts',
            'reviews',
            'faqs',
            'page_seo_settings',
        ];

        foreach ($tables as $table) {
            $this->assertTrue(Schema::hasTable($table), "Table {$table} does not exist in database.");
        }
    }

    /**
     * Test that seeded record counts satisfy specification requirements.
     */
    public function test_seeded_record_counts(): void
    {
        $this->assertGreaterThanOrEqual(6, User::count());
        $this->assertGreaterThanOrEqual(4, Destination::count());
        $this->assertGreaterThanOrEqual(5, Package::count());
        $this->assertGreaterThanOrEqual(20, PackageItineraryDay::count());
        $this->assertGreaterThanOrEqual(5, B2bAgent::count());
        $this->assertGreaterThanOrEqual(6, Booking::count());
        $this->assertGreaterThanOrEqual(4, WalletTransaction::count());
        $this->assertGreaterThanOrEqual(2, Offer::count());
        $this->assertGreaterThanOrEqual(2, BlogPost::count());
        $this->assertGreaterThanOrEqual(3, Review::count());
        $this->assertGreaterThanOrEqual(5, Faq::count());
        $this->assertGreaterThanOrEqual(9, PageSeoSetting::count());
    }

    /**
     * Test demo users across all 6 roles with hashed password123.
     */
    public function test_demo_users_roles_and_passwords(): void
    {
        $requiredRoles = [
            'super_admin',
            'operations_manager',
            'booking_agent',
            'content_editor',
            'seo_specialist',
            'customer',
        ];

        foreach ($requiredRoles as $role) {
            $user = User::where('role', $role)->first();
            $this->assertNotNull($user, "User with role {$role} was not found.");
            $this->assertTrue(Hash::check('password123', $user->password), "Password check failed for {$role}.");
            $this->assertTrue($user->active, "User {$role} should be active.");
        }

        // Verify dispatch demo emails
        $dispatchEmails = [
            'super_admin@raseel.com' => 'super_admin',
            'operations@raseel.com' => 'operations_manager',
            'agent@raseel.com' => 'booking_agent',
            'editor@raseel.com' => 'content_editor',
            'seo@raseel.com' => 'seo_specialist',
            'customer@raseel.com' => 'customer',
        ];

        foreach ($dispatchEmails as $email => $expectedRole) {
            $u = User::where('email', $email)->first();
            $this->assertNotNull($u, "Dispatch account {$email} must exist.");
            $this->assertEquals($expectedRole, $u->role);
            $this->assertTrue(Hash::check('password123', $u->password));
        }

        // Verify authoritative spec demo emails
        $specEmails = [
            'admin@raseeltravels.com.kw' => 'super_admin',
            'operations@raseeltravels.com.kw' => 'operations_manager',
            'reservations@raseeltravels.com.kw' => 'booking_agent',
            'content@raseeltravels.com.kw' => 'content_editor',
            'seo@raseeltravels.com.kw' => 'seo_specialist',
            'client@alofoktravel.com' => 'customer',
        ];

        foreach ($specEmails as $email => $expectedRole) {
            $u = User::where('email', $email)->first();
            $this->assertNotNull($u, "Spec account {$email} must exist.");
            $this->assertEquals($expectedRole, $u->role);
            $this->assertTrue(Hash::check('password123', $u->password));
        }
    }

    /**
     * Test B2B customer agent relationship and commission rate.
     */
    public function test_customer_agent_link_and_commission(): void
    {
        $customer = User::where('email', 'client@alofoktravel.com')->first();
        $this->assertNotNull($customer);
        $this->assertNotNull($customer->agent);
        $this->assertEquals('AGT-901', $customer->agent->agent_code);
        $this->assertEquals('15.00', (string) $customer->agent->commission_rate);
        $this->assertEquals('Gold Partner', $customer->agent->tier);
    }

    /**
     * Test Package model JSON array casts and itinerary days relation.
     */
    public function test_package_casts_and_relations(): void
    {
        $pkg = Package::where('slug', 'sharm-el-sheikh-luxury')->first();
        $this->assertNotNull($pkg);
        $this->assertIsArray($pkg->gallery);
        $this->assertCount(3, $pkg->gallery);
        $this->assertIsArray($pkg->included);
        $this->assertIsArray($pkg->excluded);
        $this->assertNotNull($pkg->destination);
        $this->assertEquals('egypt', $pkg->destination->slug);
        $this->assertCount(5, $pkg->itineraryDays);
        $this->assertEquals(1, $pkg->itineraryDays->first()->day);
    }

    /**
     * Test B2B agent wallet transactions and ledger entries.
     */
    public function test_b2b_agent_wallet_and_ledger(): void
    {
        $agent = B2bAgent::where('agent_code', 'AGT-901')->first();
        $this->assertNotNull($agent);
        $this->assertGreaterThan(0, $agent->walletTransactions->count());

        $hasCredit = $agent->walletTransactions->contains('type', 'credit');
        $this->assertTrue($hasCredit, 'AGT-901 should have credit transactions.');
    }

    /**
     * Test Booking model relations.
     */
    public function test_booking_relations(): void
    {
        $b2bBooking = Booking::where('booking_code', 'B2B-8801')->first();
        $this->assertNotNull($b2bBooking);
        $this->assertTrue($b2bBooking->is_b2b);
        $this->assertNotNull($b2bBooking->b2bAgent);
        $this->assertEquals('AGT-901', $b2bBooking->b2bAgent->agent_code);
        $this->assertNotNull($b2bBooking->package);
        $this->assertEquals('sharm-el-sheikh-luxury', $b2bBooking->package->slug);
    }
}
