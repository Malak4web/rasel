<?php

namespace Tests\Feature;

use App\Models\User;
use Tests\TestCase;

class AdversarialSecurityTest extends TestCase
{
    /**
     * Helper to obtain a Sanctum Bearer token for a given email.
     */
    private function getTokenFor(string $email): string
    {
        $response = $this->postJson('/api/v1/auth/login', [
            'email' => $email,
            'password' => 'password123',
        ]);

        $this->assertEquals(200, $response->status(), "Login failed for email: {$email}");
        $token = $response->json('token');
        $this->assertNotEmpty($token, "No token returned for email: {$email}");

        return $token;
    }

    // =========================================================================
    // 1. FORGED, MALFORMED & MISSING BEARER TOKENS (MUST RECEIVE 401)
    // =========================================================================

    /**
     * Test missing Authorization header returns 401 on protected endpoints.
     */
    public function test_missing_bearer_token_returns_401(): void
    {
        $endpoints = [
            ['GET', '/api/v1/auth/me'],
            ['GET', '/api/v1/admin/packages'],
            ['POST', '/api/v1/admin/packages'],
            ['GET', '/api/v1/admin/bookings'],
            ['POST', '/api/v1/admin/bookings'],
            ['GET', '/api/v1/admin/b2b-agents'],
            ['PATCH', '/api/v1/admin/b2b-agents/1/commission'],
            ['GET', '/api/v1/admin/users'],
            ['GET', '/api/v1/admin/seo'],
            ['GET', '/api/v1/admin/analytics'],
            ['GET', '/api/v1/customer/profile'],
            ['GET', '/api/v1/customer/wallet'],
            ['GET', '/api/v1/customer/bookings'],
        ];

        foreach ($endpoints as [$method, $uri]) {
            $response = $this->json($method, $uri);
            $this->assertEquals(401, $response->status(), "Expected 401 for {$method} {$uri} without token, got: {$response->status()}");
        }
    }

    /**
     * Test empty or malformed Bearer tokens return 401.
     */
    public function test_malformed_bearer_tokens_return_401(): void
    {
        $malformedHeaders = [
            'Bearer ',
            'Bearer    ',
            'Bearer invalid_token_string',
            'Bearer null',
            'Bearer undefined',
            'Bearer 123456789',
            'Bearer abc.def.ghi',
            'Basic dXNlcjpwYXNzd29yZA==',
            'Token 999999abc',
            'Bearer 1|',
            'Bearer |invalidhash',
        ];

        foreach ($malformedHeaders as $header) {
            $response = $this->withHeader('Authorization', $header)->getJson('/api/v1/admin/packages');
            $this->assertEquals(401, $response->status(), "Header '{$header}' on /api/v1/admin/packages should return 401, got: {$response->status()}");

            $responseProfile = $this->withHeader('Authorization', $header)->getJson('/api/v1/auth/me');
            $this->assertEquals(401, $responseProfile->status(), "Header '{$header}' on /api/v1/auth/me should return 401, got: {$responseProfile->status()}");
        }
    }

    /**
     * Test forged Sanctum tokens return 401.
     */
    public function test_forged_sanctum_tokens_return_401(): void
    {
        $forgedTokens = [
            'Bearer 999999|b78a9c8d7e6f5a4b3c2d1e0f1234567890abcdef', // Non-existent ID
            'Bearer 1|0000000000000000000000000000000000000000000000000000000000000000', // Valid ID format with forged signature
            'Bearer 2|fedcba9876543210fedcba9876543210fedcba9876543210fedcba9876543210',
        ];

        foreach ($forgedTokens as $token) {
            $response = $this->withHeader('Authorization', $token)->getJson('/api/v1/admin/bookings');
            $this->assertEquals(401, $response->status(), "Forged token '{$token}' should return 401, got: {$response->status()}");
        }
    }

    /**
     * Test revoked token returns 401 immediately upon reuse.
     */
    public function test_revoked_token_returns_401(): void
    {
        $token = $this->getTokenFor('operations@raseel.com');

        // Verify valid access before logout
        $beforeRes = $this->withHeader('Authorization', "Bearer {$token}")->getJson('/api/v1/auth/me');
        $this->assertEquals(200, $beforeRes->status());

        // Perform logout
        $logoutRes = $this->withHeader('Authorization', "Bearer {$token}")->postJson('/api/v1/auth/logout');
        $this->assertEquals(200, $logoutRes->status());

        // Subsequent access with revoked token must fail with 401
        $afterRes = $this->withHeader('Authorization', "Bearer {$token}")->getJson('/api/v1/auth/me');
        $this->assertEquals(401, $afterRes->status(), "Revoked token must return 401, got: {$afterRes->status()}");

        $adminRes = $this->withHeader('Authorization', "Bearer {$token}")->getJson('/api/v1/admin/bookings');
        $this->assertEquals(401, $adminRes->status(), "Revoked token on admin route must return 401, got: {$adminRes->status()}");
    }

    // =========================================================================
    // 2. UNAUTHORIZED ROLES ACCESSING FORBIDDEN ROUTES (MUST RECEIVE 403)
    // =========================================================================

    /**
     * Test Customer role access rejections across admin endpoints (403 Forbidden).
     * Specifically requested:
     * - Customer token accessing /api/v1/admin/packages or /api/v1/admin/bookings (must receive 403 Forbidden).
     */
    public function test_customer_role_forbidden_from_admin_routes(): void
    {
        $token = $this->getTokenFor('customer@raseel.com');
        $headers = ['Authorization' => "Bearer {$token}"];

        // Specifically requested targets:
        $resPackagesGet = $this->withHeaders($headers)->getJson('/api/v1/admin/packages');
        $this->assertEquals(403, $resPackagesGet->status(), 'Customer accessing GET /api/v1/admin/packages must receive 403');
        $this->assertFalse($resPackagesGet->json('success'));
        $this->assertEquals('Forbidden. Insufficient role permissions.', $resPackagesGet->json('message'));
        $this->assertEquals('RBAC_FORBIDDEN_ROLE', $resPackagesGet->json('error_code'));

        $resPackagesPost = $this->withHeaders($headers)->postJson('/api/v1/admin/packages', ['title_ar' => 'محاولة اختراق']);
        $this->assertEquals(403, $resPackagesPost->status(), 'Customer accessing POST /api/v1/admin/packages must receive 403');

        $resBookingsGet = $this->withHeaders($headers)->getJson('/api/v1/admin/bookings');
        $this->assertEquals(403, $resBookingsGet->status(), 'Customer accessing GET /api/v1/admin/bookings must receive 403');
        $this->assertFalse($resBookingsGet->json('success'));
        $this->assertEquals('Forbidden. Insufficient role permissions.', $resBookingsGet->json('message'));

        $resBookingsPost = $this->withHeaders($headers)->postJson('/api/v1/admin/bookings', ['customer_name' => 'اختراق']);
        $this->assertEquals(403, $resBookingsPost->status(), 'Customer accessing POST /api/v1/admin/bookings must receive 403');

        // Additional admin route boundary checks
        $this->withHeaders($headers)->getJson('/api/v1/admin/b2b-agents')->assertStatus(403);
        $this->withHeaders($headers)->patchJson('/api/v1/admin/b2b-agents/1/commission', ['commission_rate' => 50])->assertStatus(403);
        $this->withHeaders($headers)->getJson('/api/v1/admin/users')->assertStatus(403);
        $this->withHeaders($headers)->getJson('/api/v1/admin/seo')->assertStatus(403);
        $this->withHeaders($headers)->getJson('/api/v1/admin/analytics')->assertStatus(403);
    }

    /**
     * Test Booking Agent role access rejections.
     * Specifically requested:
     * - Booking agent token accessing /api/v1/admin/packages or /api/v1/admin/b2b-agents/1/commission (must receive 403 Forbidden).
     */
    public function test_booking_agent_forbidden_from_packages_and_commission(): void
    {
        $token = $this->getTokenFor('agent@raseel.com');
        $headers = ['Authorization' => "Bearer {$token}"];

        // Specifically requested targets:
        $resPkgGet = $this->withHeaders($headers)->getJson('/api/v1/admin/packages');
        $this->assertEquals(403, $resPkgGet->status(), 'Booking Agent accessing GET /api/v1/admin/packages must receive 403');
        $this->assertFalse($resPkgGet->json('success'));
        $this->assertEquals('Forbidden. Insufficient role permissions.', $resPkgGet->json('message'));
        $this->assertEquals('RBAC_FORBIDDEN_ROLE', $resPkgGet->json('error_code'));

        $resPkgPost = $this->withHeaders($headers)->postJson('/api/v1/admin/packages', ['title_ar' => 'محاولة حجز']);
        $this->assertEquals(403, $resPkgPost->status(), 'Booking Agent accessing POST /api/v1/admin/packages must receive 403');

        $resComm = $this->withHeaders($headers)->patchJson('/api/v1/admin/b2b-agents/1/commission', ['commission_rate' => 25.0]);
        $this->assertEquals(403, $resComm->status(), 'Booking Agent accessing PATCH /api/v1/admin/b2b-agents/1/commission must receive 403');
        $this->assertFalse($resComm->json('success'));
        $this->assertEquals('Forbidden. Insufficient role permissions.', $resComm->json('message'));

        // Booking Agent is also forbidden from B2B agents list, SEO, and user management
        $this->withHeaders($headers)->getJson('/api/v1/admin/b2b-agents')->assertStatus(403);
        $this->withHeaders($headers)->getJson('/api/v1/admin/users')->assertStatus(403);
        $this->withHeaders($headers)->getJson('/api/v1/admin/seo')->assertStatus(403);

        // But allowed on bookings:
        $this->withHeaders($headers)->getJson('/api/v1/admin/bookings')->assertStatus(200);
    }

    /**
     * Test Content Editor role access rejections.
     * Specifically requested:
     * - Content editor token accessing /api/v1/admin/bookings (must receive 403 Forbidden).
     */
    public function test_content_editor_forbidden_from_bookings(): void
    {
        $token = $this->getTokenFor('editor@raseel.com');
        $headers = ['Authorization' => "Bearer {$token}"];

        // Specifically requested target:
        $resBookingsGet = $this->withHeaders($headers)->getJson('/api/v1/admin/bookings');
        $this->assertEquals(403, $resBookingsGet->status(), 'Content Editor accessing GET /api/v1/admin/bookings must receive 403');
        $this->assertFalse($resBookingsGet->json('success'));
        $this->assertEquals('Forbidden. Insufficient role permissions.', $resBookingsGet->json('message'));
        $this->assertEquals('RBAC_FORBIDDEN_ROLE', $resBookingsGet->json('error_code'));

        $resBookingsPost = $this->withHeaders($headers)->postJson('/api/v1/admin/bookings', ['customer_name' => 'اختبار محرر']);
        $this->assertEquals(403, $resBookingsPost->status(), 'Content Editor accessing POST /api/v1/admin/bookings must receive 403');

        // Content Editor is also forbidden from financial/agent management
        $this->withHeaders($headers)->getJson('/api/v1/admin/b2b-agents')->assertStatus(403);
        $this->withHeaders($headers)->patchJson('/api/v1/admin/b2b-agents/1/commission', ['commission_rate' => 30])->assertStatus(403);
        $this->withHeaders($headers)->getJson('/api/v1/admin/users')->assertStatus(403);

        // But allowed on packages and content:
        $this->withHeaders($headers)->getJson('/api/v1/admin/packages')->assertStatus(200);
        $this->withHeaders($headers)->getJson('/api/v1/admin/destinations')->assertStatus(200);
        $this->withHeaders($headers)->getJson('/api/v1/admin/blog-posts')->assertStatus(200);
    }

    /**
     * Test SEO Specialist role access rejections.
     * Specifically requested:
     * - SEO specialist token accessing /api/v1/admin/packages or /api/v1/admin/bookings (must receive 403 Forbidden).
     */
    public function test_seo_specialist_forbidden_from_packages_and_bookings(): void
    {
        $token = $this->getTokenFor('seo@raseel.com');
        $headers = ['Authorization' => "Bearer {$token}"];

        // Specifically requested targets:
        $resPkgGet = $this->withHeaders($headers)->getJson('/api/v1/admin/packages');
        $this->assertEquals(403, $resPkgGet->status(), 'SEO Specialist accessing GET /api/v1/admin/packages must receive 403');
        $this->assertFalse($resPkgGet->json('success'));
        $this->assertEquals('Forbidden. Insufficient role permissions.', $resPkgGet->json('message'));
        $this->assertEquals('RBAC_FORBIDDEN_ROLE', $resPkgGet->json('error_code'));

        $resPkgPost = $this->withHeaders($headers)->postJson('/api/v1/admin/packages', ['title_ar' => 'سيو تجريبي']);
        $this->assertEquals(403, $resPkgPost->status(), 'SEO Specialist accessing POST /api/v1/admin/packages must receive 403');

        $resBookingsGet = $this->withHeaders($headers)->getJson('/api/v1/admin/bookings');
        $this->assertEquals(403, $resBookingsGet->status(), 'SEO Specialist accessing GET /api/v1/admin/bookings must receive 403');
        $this->assertFalse($resBookingsGet->json('success'));
        $this->assertEquals('Forbidden. Insufficient role permissions.', $resBookingsGet->json('message'));

        $resBookingsPost = $this->withHeaders($headers)->postJson('/api/v1/admin/bookings', ['customer_name' => 'سيو تجريبي']);
        $this->assertEquals(403, $resBookingsPost->status(), 'SEO Specialist accessing POST /api/v1/admin/bookings must receive 403');

        // Also forbidden from B2B agents and users:
        $this->withHeaders($headers)->getJson('/api/v1/admin/b2b-agents')->assertStatus(403);
        $this->withHeaders($headers)->getJson('/api/v1/admin/users')->assertStatus(403);

        // But allowed on SEO settings:
        $this->withHeaders($headers)->getJson('/api/v1/admin/seo')->assertStatus(200);
    }

    // =========================================================================
    // 3. PRIVILEGE ESCALATION & PARAMETER TAMPERING DEFENSE
    // =========================================================================

    /**
     * Test header and payload tampering cannot bypass RBAC checks.
     */
    public function test_privilege_escalation_attacks_are_blocked(): void
    {
        $customerToken = $this->getTokenFor('customer@raseel.com');

        // Attack 1: Inject custom role headers
        $tamperedHeaders = [
            'Authorization' => "Bearer {$customerToken}",
            'X-Role' => 'super_admin',
            'X-User-Role' => 'super_admin',
            'X-Forwarded-Role' => 'super_admin',
            'Role' => 'super_admin',
        ];

        $resHeaderAttack = $this->withHeaders($tamperedHeaders)->getJson('/api/v1/admin/packages');
        $this->assertEquals(403, $resHeaderAttack->status(), 'Header spoofing X-Role cannot bypass RBAC');

        // Attack 2: Payload pollution injecting super_admin role
        $resPayloadAttack = $this->withHeaders(['Authorization' => "Bearer {$customerToken}"])
            ->postJson('/api/v1/admin/packages', [
                'role' => 'super_admin',
                'user_role' => 'super_admin',
                'title_ar' => 'محاولة اختراق بالحمولة',
            ]);
        $this->assertEquals(403, $resPayloadAttack->status(), 'Payload spoofing cannot bypass RBAC');
    }
}
