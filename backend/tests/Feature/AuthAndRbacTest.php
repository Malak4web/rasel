<?php

namespace Tests\Feature;

use App\Models\User;
use Tests\TestCase;

class AuthAndRbacTest extends TestCase
{
    /**
     * Test successful login for all 6 demo accounts from dispatch.
     */
    public function test_login_succeeds_for_all_six_demo_users(): void
    {
        $demoUsers = [
            ['email' => 'super_admin@raseel.com', 'role' => 'super_admin'],
            ['email' => 'operations@raseel.com', 'role' => 'operations_manager'],
            ['email' => 'agent@raseel.com', 'role' => 'booking_agent'],
            ['email' => 'editor@raseel.com', 'role' => 'content_editor'],
            ['email' => 'seo@raseel.com', 'role' => 'seo_specialist'],
            ['email' => 'customer@raseel.com', 'role' => 'customer'],
        ];

        foreach ($demoUsers as $demo) {
            $response = $this->postJson('/api/v1/auth/login', [
                'email' => $demo['email'],
                'password' => 'password123',
            ]);

            $response->assertStatus(200)
                ->assertJson([
                    'success' => true,
                ])
                ->assertJsonStructure([
                    'success',
                    'token',
                    'user' => [
                        'id',
                        'name',
                        'email',
                        'role',
                    ],
                ]);

            $responseData = $response->json();
            $this->assertNotEmpty($responseData['token']);
            $this->assertEquals($demo['role'], $responseData['user']['role']);
        }
    }

    /**
     * Test login failure with invalid credentials returns 401.
     */
    public function test_login_fails_with_invalid_credentials(): void
    {
        $response = $this->postJson('/api/v1/auth/login', [
            'email' => 'super_admin@raseel.com',
            'password' => 'wrongpassword',
        ]);

        $response->assertStatus(401)
            ->assertJson([
                'success' => false,
                'message' => 'Invalid credentials.',
            ]);
    }

    /**
     * Test login failure with missing fields returns 422.
     */
    public function test_login_fails_with_missing_fields(): void
    {
        $response = $this->postJson('/api/v1/auth/login', []);

        $response->assertStatus(422)
            ->assertJson([
                'success' => false,
            ]);
    }

    /**
     * Test GET /api/v1/auth/me returns authenticated user with eager-loaded agent.
     */
    public function test_authenticated_user_profile_me_endpoint(): void
    {
        $loginRes = $this->postJson('/api/v1/auth/login', [
            'email' => 'customer@raseel.com',
            'password' => 'password123',
        ]);

        $token = $loginRes->json('token');
        $this->assertNotEmpty($token);

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/v1/auth/me');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'user' => [
                    'email' => 'customer@raseel.com',
                    'role' => 'customer',
                ],
            ]);

        $userData = $response->json('user');
        $this->assertNotNull($userData['agent'], 'Customer user should have eager-loaded agent');
        $this->assertEquals('AGT-901', $userData['agent']['agent_code']);
    }

    /**
     * Test POST /api/v1/auth/logout revokes token and subsequent requests fail.
     */
    public function test_logout_revokes_token_and_subsequent_request_fails(): void
    {
        $loginRes = $this->postJson('/api/v1/auth/login', [
            'email' => 'super_admin@raseel.com',
            'password' => 'password123',
        ]);

        $token = $loginRes->json('token');
        $this->assertNotEmpty($token);

        // Logout
        $logoutRes = $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/v1/auth/logout');

        $logoutRes->assertStatus(200)
            ->assertJson([
                'success' => true,
                'message' => 'Logged out successfully.',
            ]);

        // Attempting to access protected route with revoked token should fail (401)
        $subsequentRes = $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/v1/auth/me');

        $subsequentRes->assertStatus(401);
    }

    /**
     * Test unauthenticated access to protected route returns 401.
     */
    public function test_unauthenticated_access_returns_401(): void
    {
        $response = $this->getJson('/api/v1/admin/packages');
        $response->assertStatus(401);
    }

    /**
     * Helper to get bearer token for a demo user.
     */
    private function getTokenFor(string $email): string
    {
        $res = $this->postJson('/api/v1/auth/login', [
            'email' => $email,
            'password' => 'password123',
        ]);

        return $res->json('token');
    }

    /**
     * Test Super Admin unrestricted access across all admin routes.
     */
    public function test_super_admin_has_unrestricted_rbac_access(): void
    {
        $token = $this->getTokenFor('super_admin@raseel.com');
        $headers = ['Authorization' => "Bearer {$token}"];

        $this->withHeaders($headers)->getJson('/api/v1/admin/analytics')->assertStatus(200);
        $this->withHeaders($headers)->getJson('/api/v1/admin/bookings')->assertStatus(200);
        $this->withHeaders($headers)->getJson('/api/v1/admin/b2b-agents')->assertStatus(200);
        $this->withHeaders($headers)->getJson('/api/v1/admin/packages')->assertStatus(200);
        $this->withHeaders($headers)->getJson('/api/v1/admin/destinations')->assertStatus(200);
        $this->withHeaders($headers)->getJson('/api/v1/admin/seo')->assertStatus(200);
        $this->withHeaders($headers)->getJson('/api/v1/admin/users')->assertStatus(200);
    }

    /**
     * Test Operations Manager access and system-level rejections.
     */
    public function test_operations_manager_rbac_permissions_and_rejections(): void
    {
        $token = $this->getTokenFor('operations@raseel.com');
        $headers = ['Authorization' => "Bearer {$token}"];

        // Allowed
        $this->withHeaders($headers)->getJson('/api/v1/admin/bookings')->assertStatus(200);
        $this->withHeaders($headers)->getJson('/api/v1/admin/b2b-agents')->assertStatus(200);
        $this->withHeaders($headers)->getJson('/api/v1/admin/packages')->assertStatus(200);
        $this->withHeaders($headers)->getJson('/api/v1/admin/analytics')->assertStatus(200);

        // Forbidden
        $this->withHeaders($headers)->getJson('/api/v1/admin/users')
            ->assertStatus(403)
            ->assertJson([
                'success' => false,
                'message' => 'Forbidden. Insufficient role permissions.',
            ]);

        $this->withHeaders($headers)->getJson('/api/v1/admin/seo')
            ->assertStatus(403)
            ->assertJson([
                'success' => false,
                'message' => 'Forbidden. Insufficient role permissions.',
            ]);
    }

    /**
     * Test Booking Agent access and package/system rejections.
     */
    public function test_booking_agent_rbac_permissions_and_rejections(): void
    {
        $token = $this->getTokenFor('agent@raseel.com');
        $headers = ['Authorization' => "Bearer {$token}"];

        // Allowed
        $this->withHeaders($headers)->getJson('/api/v1/admin/bookings')->assertStatus(200);

        // Forbidden
        $this->withHeaders($headers)->postJson('/api/v1/admin/packages', ['title_ar' => 'اختبار'])
            ->assertStatus(403)
            ->assertJson([
                'success' => false,
                'message' => 'Forbidden. Insufficient role permissions.',
            ]);

        $this->withHeaders($headers)->getJson('/api/v1/admin/b2b-agents')->assertStatus(403);
        $this->withHeaders($headers)->getJson('/api/v1/admin/users')->assertStatus(403);
        $this->withHeaders($headers)->getJson('/api/v1/admin/seo')->assertStatus(403);
    }

    /**
     * Test Content Editor access and bookings/b2b rejections.
     */
    public function test_content_editor_rbac_permissions_and_rejections(): void
    {
        $token = $this->getTokenFor('editor@raseel.com');
        $headers = ['Authorization' => "Bearer {$token}"];

        // Allowed
        $this->withHeaders($headers)->getJson('/api/v1/admin/packages')->assertStatus(200);
        $this->withHeaders($headers)->getJson('/api/v1/admin/destinations')->assertStatus(200);
        $this->withHeaders($headers)->getJson('/api/v1/admin/blog-posts')->assertStatus(200);

        // Forbidden
        $this->withHeaders($headers)->getJson('/api/v1/admin/bookings')
            ->assertStatus(403)
            ->assertJson([
                'success' => false,
                'message' => 'Forbidden. Insufficient role permissions.',
            ]);

        $this->withHeaders($headers)->getJson('/api/v1/admin/b2b-agents')->assertStatus(403);
        $this->withHeaders($headers)->getJson('/api/v1/admin/users')->assertStatus(403);
    }

    /**
     * Test SEO Specialist access and catalog/finance rejections.
     */
    public function test_seo_specialist_rbac_permissions_and_rejections(): void
    {
        $token = $this->getTokenFor('seo@raseel.com');
        $headers = ['Authorization' => "Bearer {$token}"];

        // Allowed
        $this->withHeaders($headers)->getJson('/api/v1/admin/seo')->assertStatus(200);

        // Revenue analytics are not part of the SEO role (BE-02)
        $this->withHeaders($headers)->getJson('/api/v1/admin/analytics')->assertStatus(403);

        // Forbidden
        $this->withHeaders($headers)->postJson('/api/v1/admin/packages', ['title_ar' => 'اختبار'])
            ->assertStatus(403)
            ->assertJson([
                'success' => false,
                'message' => 'Forbidden. Insufficient role permissions.',
            ]);

        $this->withHeaders($headers)->getJson('/api/v1/admin/bookings')->assertStatus(403);
        $this->withHeaders($headers)->getJson('/api/v1/admin/b2b-agents')->assertStatus(403);
    }

    /**
     * Test Customer role isolation: accesses customer portal, blocked from all admin routes.
     */
    public function test_customer_rbac_isolation_and_portal_access(): void
    {
        $token = $this->getTokenFor('customer@raseel.com');
        $headers = ['Authorization' => "Bearer {$token}"];

        // Allowed: Customer Portal
        $this->withHeaders($headers)->getJson('/api/v1/customer/profile')->assertStatus(200);
        $this->withHeaders($headers)->getJson('/api/v1/customer/wallet')->assertStatus(200);
        $this->withHeaders($headers)->getJson('/api/v1/customer/bookings')->assertStatus(200);

        // Forbidden: All Admin Endpoints
        $this->withHeaders($headers)->getJson('/api/v1/admin/bookings')->assertStatus(403);
        $this->withHeaders($headers)->getJson('/api/v1/admin/packages')->assertStatus(403);
        $this->withHeaders($headers)->getJson('/api/v1/admin/b2b-agents')->assertStatus(403);
        $this->withHeaders($headers)->getJson('/api/v1/admin/analytics')->assertStatus(403);
        $this->withHeaders($headers)->getJson('/api/v1/admin/seo')->assertStatus(403);
        $this->withHeaders($headers)->getJson('/api/v1/admin/users')->assertStatus(403);
    }
}
