<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\B2bAgent;
use App\Models\Booking;
use App\Models\Destination;
use App\Models\Package;
use App\Models\PackageItineraryDay;
use App\Models\User;
use App\Models\WalletTransaction;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Tests\TestCase;

class AdversarialMilestone1HarnessTest extends TestCase
{
    /**
     * 1. Foreign key cascade: deleting a package cascades and deletes its package_itinerary_days.
     */
    public function test_cascade_delete_package_removes_itinerary_days(): void
    {
        $destination = Destination::firstOrFail();

        $package = Package::create([
            'slug' => 'adv-temp-cascade-'.Str::random(8),
            'title_ar' => 'باقة اختبار الحذف المتسلسل',
            'title_en' => 'Cascade Test Package',
            'destination_id' => $destination->id,
            'duration_days' => 3,
            'duration_nights' => 2,
            'price_kwd' => 120.000,
            'price_usd' => 390.00,
            'price_egp' => 19000.00,
            'b2b_discount_percent' => 10.00,
            'rating' => 5.0,
            'reviews_count' => 0,
            'cover_image' => 'https://example.com/cover.jpg',
            'gallery' => ['https://example.com/1.jpg'],
            'included' => ['Breakfast'],
            'excluded' => ['Flight'],
        ]);

        $day1 = PackageItineraryDay::create([
            'package_id' => $package->id,
            'day' => 1,
            'title_ar' => 'اليوم الأول',
            'title_en' => 'Day One',
            'description_ar' => 'وصف اليوم الأول',
            'description_en' => 'Description of Day One',
        ]);

        $day2 = PackageItineraryDay::create([
            'package_id' => $package->id,
            'day' => 2,
            'title_ar' => 'اليوم الثاني',
            'title_en' => 'Day Two',
            'description_ar' => 'وصف اليوم الثاني',
            'description_en' => 'Description of Day Two',
        ]);

        $this->assertEquals(2, PackageItineraryDay::where('package_id', $package->id)->count());

        // Delete the package
        $packageId = $package->id;
        $package->delete();

        // Check package is gone
        $this->assertNull(Package::find($packageId));

        // Empirically verify itinerary days were cascaded and removed
        $remainingDays = PackageItineraryDay::where('package_id', $packageId)->count();
        $this->assertSame(0, $remainingDays, "Expected 0 itinerary days after package deletion, but found {$remainingDays}.");
        $this->assertNull(PackageItineraryDay::find($day1->id));
        $this->assertNull(PackageItineraryDay::find($day2->id));
    }

    /**
     * 2. Deleting a destination with packages behaves predictably (restricted by FK constraint).
     */
    public function test_deleting_destination_with_packages_is_restricted_by_foreign_key(): void
    {
        $destination = Destination::has('packages')->firstOrFail();
        $packageCount = $destination->packages()->count();
        $this->assertGreaterThan(0, $packageCount);

        // Attempting to delete destination with active packages MUST throw QueryException
        $exceptionThrown = false;
        try {
            $destination->delete();
        } catch (QueryException $e) {
            $exceptionThrown = true;
            // SQLSTATE 23000 = integrity constraint violation (MySQL 1451 / SQLite "FOREIGN KEY constraint failed")
            $this->assertSame('23000', (string) $e->getCode());
            $this->assertStringContainsString('foreign key constraint fail', strtolower($e->getMessage()));
        }

        $this->assertTrue(
            $exceptionThrown,
            'Deleting a destination with active packages should be restricted by MySQL FK constraint.'
        );

        // Destination must still exist
        $this->assertNotNull(Destination::find($destination->id));
    }

    /**
     * 2b. Deleting a destination with NO packages succeeds cleanly.
     */
    public function test_deleting_destination_without_packages_succeeds(): void
    {
        $tempDest = Destination::create([
            'slug' => 'temp-empty-dest-'.Str::random(8),
            'name_ar' => 'وجهة مؤقتة فارغة',
            'name_en' => 'Temporary Empty Destination',
            'country_ar' => 'دولة تجريبية',
            'country_en' => 'Test Country',
            'packages_count' => 0,
        ]);

        $destId = $tempDest->id;
        $deleted = $tempDest->delete();

        $this->assertTrue($deleted);
        $this->assertNull(Destination::find($destId));
    }

    /**
     * 3a. Foreign key relations: B2bAgent -> WalletTransaction.
     */
    public function test_foreign_key_relations_b2b_agent_and_wallet_transactions(): void
    {
        $agent = B2bAgent::where('agent_code', 'AGT-901')->firstOrFail();

        // 1. Check Eloquent relation
        $transactions = $agent->walletTransactions;
        $this->assertNotEmpty($transactions, 'AGT-901 should have wallet transactions.');

        $firstTx = $transactions->first();
        $this->assertInstanceOf(WalletTransaction::class, $firstTx);
        $this->assertEquals($agent->id, $firstTx->b2b_agent_id);

        // Reverse relation
        $this->assertInstanceOf(B2bAgent::class, $firstTx->b2bAgent);
        $this->assertEquals('AGT-901', $firstTx->b2bAgent->agent_code);

        // 2. Removing an agent must NOT erase its ledger (FIN-07): soft delete keeps it, and a hard
        //    delete is refused by the RESTRICT foreign key.
        $tempAgent = B2bAgent::create([
            'agent_code' => 'AGT-TMP-'.Str::random(5),
            'company_name' => 'Temp Agent Co',
            'contact_person' => 'Tester',
            'email' => 'tempagent-'.Str::random(5).'@test.com',
            'phone' => '+965 11112222',
            'tier' => 'Standard',
            'commission_rate' => 10.00,
            'wallet_balance_kwd' => 50.000,
            'status' => 'معتمد',
        ]);

        $tx = WalletTransaction::create([
            'b2b_agent_id' => $tempAgent->id,
            'type' => 'credit',
            'amount_kwd' => 50.000,
            'balance_after_kwd' => 50.000,
            'description' => 'Test credit',
        ]);

        $tempAgentId = $tempAgent->id;
        $txId = $tx->id;

        $tempAgent->delete();

        $this->assertNull(B2bAgent::find($tempAgentId), 'Soft-deleted agent is hidden from normal queries.');
        $this->assertNotNull(B2bAgent::withTrashed()->find($tempAgentId));
        $this->assertNotNull(WalletTransaction::find($txId), 'Ledger rows must survive agent deletion.');

        $this->expectException(QueryException::class);
        B2bAgent::withTrashed()->find($tempAgentId)->forceDelete();
    }

    /**
     * 3b. Foreign key relations: Booking -> Package (and nullOnDelete behavior).
     */
    public function test_foreign_key_relations_booking_and_package(): void
    {
        $booking = Booking::where('booking_code', 'B2B-8801')->firstOrFail();

        // Check relation
        $this->assertNotNull($booking->package);
        $this->assertInstanceOf(Package::class, $booking->package);
        $this->assertEquals('sharm-el-sheikh-luxury', $booking->package->slug);

        // Reverse relation
        $pkg = $booking->package;
        $this->assertTrue($pkg->bookings->contains('id', $booking->id));

        // nullOnDelete test: when package is deleted, booking remains with package_id null
        $dest = Destination::firstOrFail();
        $tempPkg = Package::create([
            'slug' => 'temp-booking-pkg-'.Str::random(8),
            'title_ar' => 'باقة حجز مؤقتة',
            'title_en' => 'Temp Booking Pkg',
            'destination_id' => $dest->id,
            'duration_days' => 2,
            'duration_nights' => 1,
            'price_kwd' => 50.000,
            'price_usd' => 160.00,
            'price_egp' => 8000.00,
            'cover_image' => 'https://example.com/cover.jpg',
        ]);

        $tempBooking = Booking::create([
            'booking_code' => 'TMP-BK-'.Str::random(6),
            'package_id' => $tempPkg->id,
            'package_name' => 'Temp Booking Pkg',
            'customer_name' => 'Audit Tester',
            'customer_email' => 'audit@example.com',
            'customer_phone' => '+965 99998888',
            'guests_count' => 1,
            'total_price_kwd' => 50.000,
            'status' => 'مؤكد',
        ]);

        $tempBookingId = $tempBooking->id;
        $tempPkg->delete();

        $tempBooking->refresh();
        $this->assertNotNull($tempBooking, 'Booking must NOT be deleted when package is deleted.');
        $this->assertNull($tempBooking->package_id, 'Booking package_id must be set to null on package delete.');
        $this->assertEquals('Temp Booking Pkg', $tempBooking->package_name, 'Booking historical package_name preserved.');

        // Cleanup
        $tempBooking->delete();
    }

    /**
     * 3c. Foreign key relations: User -> B2bAgent (and nullOnDelete behavior).
     */
    public function test_foreign_key_relations_user_and_b2b_agent(): void
    {
        $user = User::where('email', 'customer@raseel.com')->firstOrFail();

        // Check user -> agent
        $this->assertNotNull($user->agent);
        $this->assertInstanceOf(B2bAgent::class, $user->agent);
        $this->assertEquals('AGT-901', $user->agent->agent_code);

        // Reverse agent -> users
        $agent = $user->agent;
        $this->assertTrue($agent->users->contains('id', $user->id));

        // nullOnDelete test
        $tempAgent = B2bAgent::create([
            'agent_code' => 'AGT-NULL-'.Str::random(5),
            'company_name' => 'Null On Delete Agent',
            'contact_person' => 'Tester',
            'email' => 'nullagent-'.Str::random(5).'@test.com',
            'phone' => '+965 11113333',
            'tier' => 'Silver',
            'commission_rate' => 12.00,
            'status' => 'معتمد',
        ]);

        $tempUser = User::create([
            'name' => 'Agent Linked User',
            'email' => 'agentlink-'.Str::random(6).'@test.com',
            'role' => 'customer',
            'password' => 'password123',
            'agent_id' => $tempAgent->id,
        ]);

        $tempAgent->delete();

        // Agents are soft-deleted (FIN-07): the link is kept for the audit trail, the login is disabled.
        $tempUser->refresh();
        $this->assertNotNull($tempUser, 'User must not be deleted when agent is deleted.');
        $this->assertSame($tempAgent->id, $tempUser->agent_id, 'User keeps its agency link after a soft delete.');
        $this->assertFalse((bool) $tempUser->active, 'Logins of a removed agency must be deactivated.');

        // Cleanup
        $tempUser->delete();
    }

    /**
     * 4. Hash::check('password123', User::where('email', ...)->first()->password) returns true for all 6 roles.
     */
    public function test_all_six_dispatch_roles_password_hash_verifiable(): void
    {
        $dispatchAccounts = [
            'super_admin' => 'super_admin@raseel.com',
            'operations_manager' => 'operations@raseel.com',
            'booking_agent' => 'agent@raseel.com',
            'content_editor' => 'editor@raseel.com',
            'seo_specialist' => 'seo@raseel.com',
            'customer' => 'customer@raseel.com',
        ];

        foreach ($dispatchAccounts as $role => $email) {
            $user = User::where('email', $email)->first();
            $this->assertNotNull($user, "Account {$email} with role {$role} must exist.");
            $this->assertSame($role, $user->role, "Account {$email} must have role {$role}.");
            $this->assertTrue(
                Hash::check('password123', $user->password),
                "Hash::check('password123', ...) returned false for {$email} ({$role})."
            );
        }
    }

    /**
     * 4b. Authoritative spec accounts password check for all 6 roles.
     */
    public function test_all_six_spec_roles_password_hash_verifiable(): void
    {
        $specAccounts = [
            'super_admin' => 'admin@raseeltravels.com.kw',
            'operations_manager' => 'operations@raseeltravels.com.kw',
            'booking_agent' => 'reservations@raseeltravels.com.kw',
            'content_editor' => 'content@raseeltravels.com.kw',
            'seo_specialist' => 'seo@raseeltravels.com.kw',
            'customer' => 'client@alofoktravel.com',
        ];

        foreach ($specAccounts as $role => $email) {
            $user = User::where('email', $email)->first();
            $this->assertNotNull($user, "Spec account {$email} with role {$role} must exist.");
            $this->assertSame($role, $user->role, "Spec account {$email} must have role {$role}.");
            $this->assertTrue(
                Hash::check('password123', $user->password),
                "Hash::check('password123', ...) returned false for {$email} ({$role})."
            );
        }
    }

    /**
     * 5. Adversarial: DB enforces enum integrity constraints for role, status, and transaction type.
     */
    public function test_adversarial_enum_constraints_enforced(): void
    {
        // 1. Invalid User role
        $roleException = false;
        try {
            DB::table('users')->insert([
                'name' => 'Hacker User',
                'email' => 'hacker-'.Str::random(5).'@evil.com',
                'role' => 'unauthorized_super_user',
                'password' => Hash::make('secret'),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        } catch (QueryException $e) {
            $roleException = true;
        }
        $this->assertTrue($roleException, 'Database should reject invalid user role enum.');

        // 2. Invalid Booking status
        $statusException = false;
        try {
            DB::table('bookings')->insert([
                'booking_code' => 'EVIL-'.Str::random(6),
                'customer_name' => 'Bad Actor',
                'customer_phone' => '+965 00000000',
                'total_price_kwd' => 10.000,
                'status' => 'hack_confirmed',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        } catch (QueryException $e) {
            $statusException = true;
        }
        $this->assertTrue($statusException, 'Database should reject invalid booking status enum.');

        // 3. Invalid WalletTransaction type
        $typeException = false;
        try {
            DB::table('wallet_transactions')->insert([
                'b2b_agent_id' => 1,
                'type' => 'counterfeit_currency',
                'amount_kwd' => 1000.000,
                'balance_after_kwd' => 1000.000,
                'description' => 'illegal inject',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        } catch (QueryException $e) {
            $typeException = true;
        }
        $this->assertTrue($typeException, 'Database should reject invalid wallet transaction type enum.');
    }

    /**
     * 6. Adversarial: DB enforces unique constraints on slug, email, booking_code, agent_code.
     */
    public function test_adversarial_unique_constraints_enforced(): void
    {
        // 1. Duplicate email
        $existingUser = User::firstOrFail();
        $dupEmailThrown = false;
        try {
            DB::table('users')->insert([
                'name' => 'Duplicate User',
                'email' => $existingUser->email,
                'role' => 'customer',
                'password' => Hash::make('secret'),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        } catch (QueryException $e) {
            $dupEmailThrown = true;
        }
        $this->assertTrue($dupEmailThrown, 'Database should reject duplicate user email.');

        // 2. Duplicate package slug
        $existingPkg = Package::firstOrFail();
        $dupSlugThrown = false;
        try {
            DB::table('packages')->insert([
                'slug' => $existingPkg->slug,
                'title_ar' => 'تكرار',
                'title_en' => 'Duplicate',
                'destination_id' => $existingPkg->destination_id,
                'price_kwd' => 100.000,
                'price_usd' => 300.00,
                'price_egp' => 15000.00,
                'cover_image' => 'https://example.com/cover.jpg',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        } catch (QueryException $e) {
            $dupSlugThrown = true;
        }
        $this->assertTrue($dupSlugThrown, 'Database should reject duplicate package slug.');

        // 3. Duplicate booking code
        $existingBooking = Booking::firstOrFail();
        $dupBookingThrown = false;
        try {
            DB::table('bookings')->insert([
                'booking_code' => $existingBooking->booking_code,
                'customer_name' => 'Dup Booking',
                'customer_phone' => '+965 11111111',
                'total_price_kwd' => 50.000,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        } catch (QueryException $e) {
            $dupBookingThrown = true;
        }
        $this->assertTrue($dupBookingThrown, 'Database should reject duplicate booking code.');

        // 4. Duplicate agent code
        $existingAgent = B2bAgent::firstOrFail();
        $dupAgentThrown = false;
        try {
            DB::table('b2b_agents')->insert([
                'agent_code' => $existingAgent->agent_code,
                'company_name' => 'Dup Company',
                'contact_person' => 'Dup Person',
                'email' => 'unique-'.Str::random(6).'@dup.com',
                'phone' => '+965 22222222',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        } catch (QueryException $e) {
            $dupAgentThrown = true;
        }
        $this->assertTrue($dupAgentThrown, 'Database should reject duplicate agent code.');
    }
}
