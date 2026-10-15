<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\B2bAgent;
use App\Models\Destination;
use App\Models\Package;
use App\Models\PackageItineraryDay;
use App\Models\User;
use App\Models\WalletTransaction;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class ChallengerMilestone3Test extends TestCase
{
    private User $admin;
    private User $operations;
    private User $bookingAgent;
    private User $contentEditor;
    private User $customer;
    private Destination $destination;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::where('email', 'admin@raseeltravels.com.kw')->first()
            ?? User::where('role', 'super_admin')->first();

        $this->operations = User::where('email', 'operations@raseeltravels.com.kw')->first()
            ?? User::where('role', 'operations_manager')->first();

        $this->bookingAgent = User::where('email', 'reservations@raseeltravels.com.kw')->first()
            ?? User::where('role', 'booking_agent')->first();

        $this->contentEditor = User::where('email', 'content@raseeltravels.com.kw')->first()
            ?? User::where('role', 'content_editor')->first();

        $this->customer = User::where('email', 'client@alofoktravel.com')->first()
            ?? User::where('role', 'customer')->first();

        $this->destination = Destination::first();
    }

    /**
     * Empirical Test 1: Package Creation with Nested Itinerary Days via API and DB Persistence
     */
    public function test_package_creation_with_nested_itinerary_days_and_db_persistence(): void
    {
        $uniqueSlug = 'challenger-test-pkg-' . uniqid();

        $payload = [
            'title_ar' => 'رحلة التحدي التجريبية الفاخرة',
            'title_en' => 'Challenger Luxury Expedition',
            'slug' => $uniqueSlug,
            'destination_id' => $this->destination->id,
            'duration_days' => 3,
            'duration_nights' => 2,
            'price_kwd' => 280.000,
            'price_usd' => 920.00,
            'price_egp' => 43400.00,
            'b2b_discount_percent' => 15.00,
            'rating' => 5.0,
            'reviews_count' => 10,
            'badge_ar' => 'باقة حصرية',
            'badge_en' => 'Exclusive Package',
            'featured' => true,
            'cover_image' => '/images/packages/challenger-expedition.jpg',
            'gallery' => [
                '/images/packages/challenger-1.jpg',
                '/images/packages/challenger-2.jpg',
            ],
            'overview_ar' => 'وصف تفصيلي للباقة التجريبية الفاخرة.',
            'overview_en' => 'Detailed overview of challenger luxury package.',
            'included' => ['طيران', 'فندق فاخر', 'وجبات إفطار'],
            'excluded' => ['تأشيرة الدخول', 'مصاريف شخصية'],
            'itinerary' => [
                [
                    'day' => 1,
                    'title_ar' => 'الوصول والاستقبال',
                    'title_en' => 'Arrival & Reception',
                    'description_ar' => 'الاستقبال في المطار والانتقال للفندق.',
                    'description_en' => 'Airport meet and greet with transfer.',
                ],
                [
                    'day' => 2,
                    'title_ar' => 'جولة المعالم الأثرية',
                    'title_en' => 'Historic Monuments Tour',
                    'description_ar' => 'جولة إرشادية كاملة بين أشهر المعالم.',
                    'description_en' => 'Full day guided tour of ancient landmarks.',
                ],
                [
                    'day' => 3,
                    'title_ar' => 'التسوق والتوديع',
                    'title_en' => 'Shopping & Departure',
                    'description_ar' => 'وقت حر في الأسواق والتوصيل للمطار.',
                    'description_en' => 'Free time in local markets followed by airport transfer.',
                ],
            ],
        ];

        // 1. Post creation request with Admin token
        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/v1/admin/packages', $payload);

        $response->assertStatus(201)
            ->assertJson([
                'success' => true,
                'message' => 'Package created successfully.',
            ])
            ->assertJsonPath('data.slug', $uniqueSlug)
            ->assertJsonPath('data.title.ar', 'رحلة التحدي التجريبية الفاخرة')
            ->assertJsonPath('data.title.en', 'Challenger Luxury Expedition')
            ->assertJsonCount(3, 'data.itinerary');

        $packageId = $response->json('data.id') ?? $response->json('id');
        $this->assertNotNull($packageId);

        // 2. Oracle DB Assertions
        $this->assertDatabaseHas('packages', [
            'id' => $packageId,
            'slug' => $uniqueSlug,
            'destination_id' => $this->destination->id,
            'duration_days' => 3,
        ]);

        $this->assertEquals(3, PackageItineraryDay::where('package_id', $packageId)->count());
        $this->assertDatabaseHas('package_itinerary_days', [
            'package_id' => $packageId,
            'day' => 1,
            'title_en' => 'Arrival & Reception',
        ]);
        $this->assertDatabaseHas('package_itinerary_days', [
            'package_id' => $packageId,
            'day' => 3,
            'title_en' => 'Shopping & Departure',
        ]);

        // 3. Public GET catalog verification
        $publicRes = $this->getJson("/api/v1/packages/{$uniqueSlug}");
        $publicRes->assertStatus(200)
            ->assertJsonPath('data.title.ar', 'رحلة التحدي التجريبية الفاخرة')
            ->assertJsonCount(3, 'data.itinerary');

        // 4. Update package with synchronized itinerary (prune to 2 days)
        $updatePayload = array_merge($payload, [
            'price_kwd' => 310.000,
            'duration_days' => 2,
            'duration_nights' => 1,
            'itinerary' => [
                [
                    'day' => 1,
                    'title_ar' => 'يوم الوصول المحدث',
                    'title_en' => 'Updated Arrival Day',
                    'description_ar' => 'استقبال فندقي مباشر.',
                    'description_en' => 'Direct hotel transfer.',
                ],
                [
                    'day' => 2,
                    'title_ar' => 'يوم المغادرة المحدث',
                    'title_en' => 'Updated Departure Day',
                    'description_ar' => 'تسليم الغرف والعودة.',
                    'description_en' => 'Checkout and departure.',
                ],
            ],
        ]);

        $updateRes = $this->actingAs($this->contentEditor, 'sanctum')
            ->putJson("/api/v1/admin/packages/{$packageId}", $updatePayload);

        $updateRes->assertStatus(200)
            ->assertJsonPath('data.title.ar', 'رحلة التحدي التجريبية الفاخرة')
            ->assertJsonCount(2, 'data.itinerary');

        $this->assertEquals(2, PackageItineraryDay::where('package_id', $packageId)->count());

        // 5. Delete and cascade deletion check
        $deleteRes = $this->actingAs($this->admin, 'sanctum')
            ->deleteJson("/api/v1/admin/packages/{$packageId}");

        $deleteRes->assertStatus(200);

        $this->assertDatabaseMissing('packages', ['id' => $packageId]);
        $this->assertEquals(0, PackageItineraryDay::where('package_id', $packageId)->count());
    }

    /**
     * Empirical Test 2: B2B Agent Commission Update and Wallet Adjustment
     */
    public function test_b2b_agent_commission_update_and_wallet_adjustments(): void
    {
        // 1. Create a dedicated test agent
        $agent = B2bAgent::create([
            'agent_code' => 'AGT-TEST-' . rand(1000, 9999),
            'company_name' => 'Challenger Partner Agency',
            'contact_person' => 'Mr. Verification',
            'email' => 'partner_' . uniqid() . '@challenger.kw',
            'phone' => '+96599112233',
            'country' => 'الكويت',
            'city' => 'مدينة الكويت',
            'license_number' => 'LIC-VERIFY-' . uniqid(),
            'tier' => 'ذهبي',
            'commission_rate' => 15.00,
            'wallet_balance_kwd' => 500.000,
            'status' => 'معتمد',
        ]);

        // 2. Commission Update via Operations Manager
        $commRes = $this->actingAs($this->operations, 'sanctum')
            ->putJson("/api/v1/admin/b2b-agents/{$agent->id}/commission", [
                'commission_rate' => 24.50,
            ]);

        $commRes->assertStatus(200)
            ->assertJson(['success' => true]);

        $this->assertDatabaseHas('b2b_agents', [
            'id' => $agent->id,
            'commission_rate' => 24.50,
        ]);

        // Boundary checks (1.00% min, 60.00% max)
        $this->actingAs($this->admin, 'sanctum')
            ->putJson("/api/v1/admin/b2b-agents/{$agent->id}/commission", ['commission_rate' => 1.00])
            ->assertStatus(200);

        $this->actingAs($this->admin, 'sanctum')
            ->putJson("/api/v1/admin/b2b-agents/{$agent->id}/commission", ['commission_rate' => 60.00])
            ->assertStatus(200);

        // Commission invalid values (must return 422)
        $this->actingAs($this->admin, 'sanctum')
            ->putJson("/api/v1/admin/b2b-agents/{$agent->id}/commission", ['commission_rate' => 0])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['commission_rate']);

        $this->actingAs($this->admin, 'sanctum')
            ->putJson("/api/v1/admin/b2b-agents/{$agent->id}/commission", ['commission_rate' => -5])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['commission_rate']);

        $this->actingAs($this->admin, 'sanctum')
            ->putJson("/api/v1/admin/b2b-agents/{$agent->id}/commission", ['commission_rate' => 70])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['commission_rate']);

        $this->actingAs($this->admin, 'sanctum')
            ->putJson("/api/v1/admin/b2b-agents/{$agent->id}/commission", ['commission_rate' => 'not_a_rate'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['commission_rate']);

        // 3. Wallet Credit Adjustment (+200 KWD)
        $creditRes = $this->actingAs($this->operations, 'sanctum')
            ->postJson("/api/v1/admin/b2b-agents/{$agent->id}/wallet", [
                'amount' => 200.000,
                'type' => 'credit',
                'description' => 'Challenger Feature Test Deposit',
            ]);

        $creditRes->assertStatus(200)
            ->assertJson([
                'success' => true,
                'wallet_balance_kwd' => 700.000,
            ]);

        $agent->refresh();
        $this->assertEquals(700.000, (float) $agent->wallet_balance_kwd);

        $this->assertDatabaseHas('wallet_transactions', [
            'b2b_agent_id' => $agent->id,
            'type' => 'credit',
            'amount_kwd' => 200.000,
            'balance_after_kwd' => 700.000,
        ]);

        // 4. Wallet Debit Adjustment (-150 KWD)
        $debitRes = $this->actingAs($this->admin, 'sanctum')
            ->postJson("/api/v1/admin/b2b-agents/{$agent->id}/wallet", [
                'amount' => 150.000,
                'type' => 'debit',
                'description' => 'Challenger Feature Test Withdrawal',
            ]);

        $debitRes->assertStatus(200)
            ->assertJson([
                'success' => true,
                'wallet_balance_kwd' => 550.000,
            ]);

        $agent->refresh();
        $this->assertEquals(550.000, (float) $agent->wallet_balance_kwd);

        $this->assertDatabaseHas('wallet_transactions', [
            'b2b_agent_id' => $agent->id,
            'type' => 'debit',
            'amount_kwd' => 150.000,
            'balance_after_kwd' => 550.000,
        ]);

        // Wallet invalid payloads (must return 422)
        $this->actingAs($this->admin, 'sanctum')
            ->postJson("/api/v1/admin/b2b-agents/{$agent->id}/wallet", ['amount' => -20, 'type' => 'credit'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['amount_kwd']);

        $this->actingAs($this->admin, 'sanctum')
            ->postJson("/api/v1/admin/b2b-agents/{$agent->id}/wallet", ['amount' => 0, 'type' => 'credit'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['amount_kwd']);

        $this->actingAs($this->admin, 'sanctum')
            ->postJson("/api/v1/admin/b2b-agents/{$agent->id}/wallet", ['amount' => 100, 'type' => 'invalid_type'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['type']);

        // Teardown
        $agent->walletTransactions()->delete();
        $agent->delete();
    }

    /**
     * Empirical Test 3: Validation Errors on Malformed Payloads (HTTP 422)
     */
    public function test_malformed_payload_validation_errors(): void
    {
        // 1. Package creation with empty payload
        $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/v1/admin/packages', [])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['title_ar', 'title_en', 'destination_id', 'price_kwd', 'cover_image']);

        // 2. Package creation with non-existent foreign key
        $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/v1/admin/packages', [
                'title_ar' => 'عنوان',
                'title_en' => 'Title',
                'destination_id' => 999999,
                'duration_days' => 3,
                'duration_nights' => 2,
                'price_kwd' => 100,
                'cover_image' => '/img.jpg',
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['destination_id']);

        // 3. Booking creation with empty payload
        $this->postJson('/api/v1/bookings', [])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['customer_name', 'customer_phone']);

        // 4. Booking creation with invalid email
        $this->postJson('/api/v1/bookings', [
            'customer_name' => 'عميل تجريبي',
            'customer_email' => 'bad-email-format',
            'customer_phone' => '+96590000000',
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['customer_email']);

        // 5. Booking creation with zero guests
        $this->postJson('/api/v1/bookings', [
            'customer_name' => 'عميل تجريبي',
            'customer_phone' => '+96590000000',
            'guests_count' => 0,
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['guests_count']);

        // 6. Destination creation with empty payload
        $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/v1/admin/destinations', [])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['name_ar', 'name_en', 'country_ar', 'country_en']);
    }

    /**
     * Empirical Test 4: RBAC Isolation on Mutation Endpoints
     */
    public function test_rbac_privilege_isolation_on_mutations(): void
    {
        // 1. Customer cannot create packages (403)
        $this->actingAs($this->customer, 'sanctum')
            ->postJson('/api/v1/admin/packages', ['title_ar' => 'تعدي'])
            ->assertStatus(403);

        // 2. Booking agent cannot create packages (403)
        $this->actingAs($this->bookingAgent, 'sanctum')
            ->postJson('/api/v1/admin/packages', ['title_ar' => 'تعدي'])
            ->assertStatus(403);

        // 3. Content editor cannot update agent commission (403)
        $this->actingAs($this->contentEditor, 'sanctum')
            ->putJson('/api/v1/admin/b2b-agents/1/commission', ['commission_rate' => 20])
            ->assertStatus(403);

        // 4. Booking agent cannot adjust agent wallet (403)
        $this->actingAs($this->bookingAgent, 'sanctum')
            ->postJson('/api/v1/admin/b2b-agents/1/wallet', ['amount' => 100, 'type' => 'credit'])
            ->assertStatus(403);

        // 5. Operations manager cannot access user management (403)
        $this->actingAs($this->operations, 'sanctum')
            ->getJson('/api/v1/admin/users')
            ->assertStatus(403);
    }
}
