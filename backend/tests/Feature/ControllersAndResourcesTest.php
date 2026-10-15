<?php

namespace Tests\Feature;

use App\Models\B2bAgent;
use App\Models\Booking;
use App\Models\Destination;
use App\Models\Package;
use App\Models\PackageItineraryDay;
use App\Models\User;
use App\Models\WalletTransaction;
use Tests\TestCase;

class ControllersAndResourcesTest extends TestCase
{
    protected function tearDown(): void
    {
        // Ensure AGT-901 keeps 15.00% commission for cross-suite consistency
        $agent1 = B2bAgent::where('agent_code', 'AGT-901')->first();
        if ($agent1 && (string) $agent1->commission_rate !== '15.00') {
            $agent1->update(['commission_rate' => 15.00]);
        }

        parent::tearDown();
    }

    /**
     * 1. Test public catalog endpoints return bilingual API resources.
     */
    public function test_public_catalog_endpoints_return_bilingual_resources(): void
    {
        // 1.1 Destinations
        $destRes = $this->getJson('/api/v1/destinations');
        $destRes->assertStatus(200)
            ->assertJsonPath('success', true);
        $this->assertNotEmpty($destRes->json('data'));
        $firstDest = $destRes->json('data.0');
        $this->assertArrayHasKey('name', $firstDest);
        $this->assertArrayHasKey('ar', $firstDest['name']);
        $this->assertArrayHasKey('en', $firstDest['name']);
        $this->assertArrayHasKey('country', $firstDest);

        // 1.2 Packages
        $pkgRes = $this->getJson('/api/v1/packages');
        $pkgRes->assertStatus(200)
            ->assertJsonPath('success', true);
        $this->assertNotEmpty($pkgRes->json('data'));
        $firstPkg = $pkgRes->json('data.0');
        $this->assertArrayHasKey('title', $firstPkg);
        $this->assertArrayHasKey('ar', $firstPkg['title']);
        $this->assertArrayHasKey('en', $firstPkg['title']);
        $this->assertArrayHasKey('duration', $firstPkg);
        $this->assertArrayHasKey('price', $firstPkg);
        $this->assertArrayHasKey('kwd', $firstPkg['price']);

        // 1.3 Offers
        $offerRes = $this->getJson('/api/v1/offers');
        $offerRes->assertStatus(200)
            ->assertJsonPath('success', true);
        $this->assertNotEmpty($offerRes->json('data'));
        $firstOffer = $offerRes->json('data.0');
        $this->assertArrayHasKey('title', $firstOffer);
        $this->assertArrayHasKey('ar', $firstOffer['title']);

        // 1.4 Blog Posts
        $blogRes = $this->getJson('/api/v1/blog-posts');
        $blogRes->assertStatus(200)
            ->assertJsonPath('success', true);
        $this->assertNotEmpty($blogRes->json('data'));
        $firstPost = $blogRes->json('data.0');
        $this->assertArrayHasKey('title', $firstPost);
        $this->assertArrayHasKey('category', $firstPost);

        // 1.5 Reviews
        $revRes = $this->getJson('/api/v1/reviews');
        $revRes->assertStatus(200)
            ->assertJsonPath('success', true);
        $this->assertNotEmpty($revRes->json('data'));
        $firstRev = $revRes->json('data.0');
        $this->assertArrayHasKey('comment', $firstRev);

        // 1.6 FAQs
        $faqRes = $this->getJson('/api/v1/faqs');
        $faqRes->assertStatus(200)
            ->assertJsonPath('success', true);
        $this->assertNotEmpty($faqRes->json('data'));
        $firstFaq = $faqRes->json('data.0');
        $this->assertArrayHasKey('question', $firstFaq);
        $this->assertArrayHasKey('answer', $firstFaq);

        // 1.7 SEO Setting
        $seoRes = $this->getJson('/api/v1/seo/home');
        $seoRes->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.page_identifier', 'home');
    }

    /**
     * 2. Test Admin CRUD for Packages including nested daily itineraries.
     */
    public function test_admin_package_crud_with_nested_itinerary(): void
    {
        $admin = User::where('role', 'super_admin')->first();
        $this->assertNotNull($admin);

        $uniqueSlug = 'feature-test-package-' . time() . '-' . mt_rand(100, 999);
        $destination = Destination::first();
        $this->assertNotNull($destination);

        $createPayload = [
            'title_ar' => 'رحلة الميزات البرمجية التجريبية',
            'title_en' => 'Feature Test Software Journey',
            'slug' => $uniqueSlug,
            'destination_id' => $destination->id,
            'duration_days' => 4,
            'duration_nights' => 3,
            'price_kwd' => 110.000,
            'price_usd' => 360.00,
            'price_egp' => 17000.00,
            'b2b_discount_percent' => 15.00,
            'rating' => 5.00,
            'reviews_count' => 1,
            'featured' => true,
            'cover_image' => 'https://images.unsplash.com/photo-test-pkg.jpg',
            'overview_ar' => 'نظرة عامة على رحلة الاختبار الفنية',
            'overview_en' => 'Overview of the technical test tour',
            'itinerary' => [
                [
                    'day' => 1,
                    'title_ar' => 'اليوم الأول: الوصول',
                    'title_en' => 'Day 1: Arrival',
                    'description_ar' => 'الوصول إلى الفندق والاستقبال',
                    'description_en' => 'Hotel arrival and check-in',
                ],
                [
                    'day' => 2,
                    'title_ar' => 'اليوم الثاني: رحلة بحرية',
                    'title_en' => 'Day 2: Cruise Trip',
                    'description_ar' => 'جولة بحرية باليخت الفاخر',
                    'description_en' => 'Luxury yacht cruise',
                ],
                [
                    'day' => 3,
                    'title_ar' => 'اليوم الثالث: سفاري صحراوي',
                    'title_en' => 'Day 3: Desert Safari',
                    'description_ar' => 'سفاري مسائي وعشاء بدوي',
                    'description_en' => 'Evening safari and Bedouin dinner',
                ],
                [
                    'day' => 4,
                    'title_ar' => 'اليوم الرابع: المغادرة',
                    'title_en' => 'Day 4: Departure',
                    'description_ar' => 'التوصيل للمطار والتوديع',
                    'description_en' => 'Airport transfer and farewell',
                ],
            ],
        ];

        // 2.1 Create Package
        $createRes = $this->actingAs($admin, 'sanctum')
            ->postJson('/api/v1/admin/packages', $createPayload);

        $createRes->assertStatus(201)
            ->assertJsonPath('success', true);

        $packageId = $createRes->json('data.id') ?? $createRes->json('id');
        $this->assertNotNull($packageId);

        // 2.2 Verify Public Fetch with Itinerary
        $getRes = $this->getJson("/api/v1/packages/{$uniqueSlug}");
        $getRes->assertStatus(200)
            ->assertJsonPath('success', true);
        $itinerary = $getRes->json('data.itinerary');
        $this->assertCount(4, $itinerary);
        $this->assertEquals('اليوم الأول: الوصول', $itinerary[0]['title']['ar']);

        // 2.3 Update Package and Sync Itinerary
        $updatePayload = [
            'title_ar' => 'رحلة الميزات البرمجية التجريبية (محدث)',
            'title_en' => 'Feature Test Journey (Updated)',
            'price_kwd' => 135.000,
            'duration_days' => 2,
            'duration_nights' => 1,
            'cover_image' => 'https://images.unsplash.com/photo-test-pkg-updated.jpg',
            'destination_id' => $destination->id,
            'itinerary' => [
                [
                    'day' => 1,
                    'title_ar' => 'اليوم الأول المحدث',
                    'title_en' => 'Updated Day 1',
                    'description_ar' => 'وصف اليوم الأول المحدث',
                    'description_en' => 'Updated Day 1 description',
                ],
                [
                    'day' => 2,
                    'title_ar' => 'اليوم الثاني المحدث',
                    'title_en' => 'Updated Day 2',
                    'description_ar' => 'وصف اليوم الثاني المحدث',
                    'description_en' => 'Updated Day 2 description',
                ],
            ],
        ];

        $updateRes = $this->actingAs($admin, 'sanctum')
            ->putJson("/api/v1/admin/packages/{$packageId}", $updatePayload);

        $updateRes->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.price.kwd', 135);

        $freshDaysCount = PackageItineraryDay::where('package_id', $packageId)->count();
        $this->assertEquals(2, $freshDaysCount);

        // 2.4 Delete Package and cascade itinerary
        $delRes = $this->actingAs($admin, 'sanctum')
            ->deleteJson("/api/v1/admin/packages/{$packageId}");

        $delRes->assertStatus(200)
            ->assertJsonPath('success', true);

        $this->assertNull(Package::find($packageId));
        $this->assertEquals(0, PackageItineraryDay::where('package_id', $packageId)->count());
    }

    /**
     * 3. Test standard booking inquiry creation.
     */
    public function test_standard_booking_creation_inquiry(): void
    {
        $payload = [
            'customer_name' => 'محمد العجمي',
            'customer_email' => 'alajmi@test.kw',
            'customer_phone' => '+965 99887766',
            'guests_count' => 3,
            'travel_date' => '2026-11-20',
            'total_price_kwd' => 450.000,
            'notes' => 'غرفتان متصلتان مطله على البحر',
        ];

        $res = $this->postJson('/api/v1/bookings', $payload);

        $res->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.customer_name', 'محمد العجمي')
            ->assertJsonPath('data.is_b2b', false)
            ->assertJsonPath('data.status', 'pending');

        $this->assertStringStartsWith('INQ-', $res->json('data.booking_code'));

        // Clean up created booking
        Booking::where('customer_email', 'alajmi@test.kw')->delete();
    }

    /**
     * 4. Test B2B booking creation with custom commission discount and wallet debit.
     */
    public function test_b2b_booking_creation_with_commission_and_wallet_debit(): void
    {
        // 4.1 Create test B2B partner agent with known balance & commission
        $agent = B2bAgent::create([
            'agent_code' => 'AGT-TEST-' . mt_rand(1000, 9999),
            'company_name' => 'وكالة الاختبار المالي للسياحة',
            'contact_person' => 'سالم التميمي',
            'email' => 'finance-test-' . mt_rand(1000, 9999) . '@agency.kw',
            'phone' => '+965 22998800',
            'country' => 'الكويت',
            'city' => 'مدينة الكويت',
            'tier' => 'Platinum VIP',
            'commission_rate' => 20.00,
            'wallet_balance_kwd' => 1000.000,
            'status' => 'معتمد',
        ]);

        $customerUser = User::create([
            'name' => 'سالم التميمي (ممثل الوكالة)',
            'email' => 'client-test-' . mt_rand(1000, 9999) . '@agency.kw',
            'role' => 'customer',
            'password' => 'password123',
            'agent_id' => $agent->id,
            'active' => true,
        ]);

        $package = Package::first();
        $this->assertNotNull($package);

        $bookingPayload = [
            'package_id' => $package->id,
            'customer_name' => 'حمد مبارك الصباح',
            'customer_phone' => '+965 91122334',
            'guests_count' => 2,
            'travel_date' => '2026-12-15',
            'total_price_kwd' => 500.000,
            'payment_method' => 'wallet',
            'is_b2b' => true,
        ];

        // 4.2 Submit booking as authenticated B2B customer
        $res = $this->actingAs($customerUser, 'sanctum')
            ->postJson('/api/v1/customer/bookings', $bookingPayload);

        // Price is computed server-side from the catalog: the client-sent 500 is ignored.
        $expectedTotal = round((float) $package->price_kwd * 2, 3);
        $expectedProfit = round($expectedTotal * 0.20, 3);
        $expectedNet = round($expectedTotal - $expectedProfit, 3);

        $res->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.is_b2b', true)
            ->assertJsonPath('data.status', 'confirmed')
            ->assertJsonPath('data.payment_status', 'مدفوع من المحفظة');
        $this->assertEqualsWithDelta($expectedTotal, $res->json('data.total_price_kwd'), 0.0005);
        $this->assertEqualsWithDelta($expectedNet, $res->json('data.net_price_kwd'), 0.0005);
        $this->assertEqualsWithDelta($expectedProfit, $res->json('data.agent_profit_kwd'), 0.0005);

        // 4.3 Verify wallet was atomically debited by net price
        $agent->refresh();
        $this->assertEqualsWithDelta(1000 - $expectedNet, (float) $agent->wallet_balance_kwd, 0.0005);

        // 4.4 Verify transaction ledger record exists
        $tx = WalletTransaction::where('b2b_agent_id', $agent->id)
            ->where('type', 'debit')
            ->first();

        $this->assertNotNull($tx);
        $this->assertEqualsWithDelta($expectedNet, (float) $tx->amount_kwd, 0.0005);
        $this->assertEqualsWithDelta(1000 - $expectedNet, (float) $tx->balance_after_kwd, 0.0005);

        // Cleanup
        Booking::where('customer_phone', '+965 91122334')->delete();
        $agent->walletTransactions()->delete();
        $customerUser->delete();
        $agent->delete();
    }

    /**
     * 5. Test B2B agent commission update and wallet top-up.
     */
    public function test_b2b_agent_commission_update_and_wallet_topup(): void
    {
        $opsManager = User::where('role', 'operations_manager')->first();
        $this->assertNotNull($opsManager);

        $agent = B2bAgent::create([
            'agent_code' => 'AGT-OPS-' . mt_rand(1000, 9999),
            'company_name' => 'وكالة العمليات التجريبية',
            'contact_person' => 'فيصل الحربي',
            'email' => 'ops-test-' . mt_rand(1000, 9999) . '@agency.kw',
            'phone' => '+965 22001122',
            'tier' => 'Standard',
            'commission_rate' => 10.00,
            'wallet_balance_kwd' => 200.000,
            'status' => 'معتمد',
        ]);

        // 5.1 Update Commission Rate
        $commRes = $this->actingAs($opsManager, 'sanctum')
            ->putJson("/api/v1/admin/b2b-agents/{$agent->id}/commission", [
                'commission_rate' => 17.50,
            ]);

        $commRes->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.commission_rate', 17.5);

        $agent->refresh();
        $this->assertEquals('17.50', (string) $agent->commission_rate);

        // 5.2 Wallet Top-Up Deposit
        $walletRes = $this->actingAs($opsManager, 'sanctum')
            ->postJson("/api/v1/admin/b2b-agents/{$agent->id}/wallet", [
                'amount' => 350.000,
                'type' => 'credit',
                'description' => 'إيداع بنكي تجريبي لزيادة الرصيد',
            ]);

        $walletRes->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('wallet_balance_kwd', 550);

        $agent->refresh();
        $this->assertEquals('550.000', (string) $agent->wallet_balance_kwd);

        // 5.3 Verify transaction record
        $creditTx = WalletTransaction::where('b2b_agent_id', $agent->id)
            ->where('type', 'credit')
            ->latest('id')
            ->first();

        $this->assertNotNull($creditTx);
        $this->assertEquals('350.000', (string) $creditTx->amount_kwd);
        $this->assertEquals('550.000', (string) $creditTx->balance_after_kwd);

        // Cleanup
        $agent->walletTransactions()->delete();
        $agent->delete();
    }

    /**
     * 6. Test customer profile & customer bookings endpoints.
     */
    public function test_customer_profile_and_bookings_endpoints(): void
    {
        $customer = User::where('email', 'client@alofoktravel.com')->first();
        $this->assertNotNull($customer);

        // 6.1 Profile
        $profileRes = $this->actingAs($customer, 'sanctum')
            ->getJson('/api/v1/customer/profile');

        $profileRes->assertStatus(200)
            ->assertJsonPath('success', true);
        $this->assertEquals('client@alofoktravel.com', $profileRes->json('data.user.email'));
        $this->assertNotNull($profileRes->json('data.agent'));

        // 6.2 B2B Profile Alias
        $b2bProfileRes = $this->actingAs($customer, 'sanctum')
            ->getJson('/api/v1/customer/b2b-profile');

        $b2bProfileRes->assertStatus(200)
            ->assertJsonPath('success', true);

        // 6.3 Wallet Ledger
        $walletRes = $this->actingAs($customer, 'sanctum')
            ->getJson('/api/v1/customer/wallet');

        $walletRes->assertStatus(200)
            ->assertJsonPath('success', true);
        $this->assertNotNull($walletRes->json('data.wallet_balance_kwd'));
        $this->assertIsArray($walletRes->json('data.transactions'));

        // 6.4 Bookings List
        $bookingsRes = $this->actingAs($customer, 'sanctum')
            ->getJson('/api/v1/customer/bookings');

        $bookingsRes->assertStatus(200)
            ->assertJsonPath('success', true);
        $this->assertIsArray($bookingsRes->json('data'));
    }

    /**
     * 7. Test Form Request Validation Rejection (HTTP 422).
     */
    public function test_form_request_validation_rejections(): void
    {
        $admin = User::where('role', 'super_admin')->first();

        // 7.1 Missing title and destination in PackageRequest
        $badPkgRes = $this->actingAs($admin, 'sanctum')
            ->postJson('/api/v1/admin/packages', [
                'duration_days' => 5,
            ]);

        $badPkgRes->assertStatus(422)
            ->assertJsonValidationErrors(['title_ar', 'title_en', 'destination_id']);

        // 7.2 Out-of-bounds commission rate (> 60%) in CommissionUpdateRequest
        $badCommRes = $this->actingAs($admin, 'sanctum')
            ->putJson('/api/v1/admin/b2b-agents/1/commission', [
                'commission_rate' => 85.00,
            ]);

        $badCommRes->assertStatus(422)
            ->assertJsonValidationErrors(['commission_rate']);
    }
}
