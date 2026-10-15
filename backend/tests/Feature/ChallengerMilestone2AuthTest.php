<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class ChallengerMilestone2AuthTest extends TestCase
{
    /**
     * Exact 6 demo accounts specified in Milestone 2 dispatch.
     */
    private const DEMO_ACCOUNTS = [
        [
            'email' => 'super_admin@raseel.com',
            'role' => 'super_admin',
            'label' => 'Super Admin',
        ],
        [
            'email' => 'operations@raseel.com',
            'role' => 'operations_manager',
            'label' => 'Operations Manager',
        ],
        [
            'email' => 'agent@raseel.com',
            'role' => 'booking_agent',
            'label' => 'Booking Agent',
        ],
        [
            'email' => 'editor@raseel.com',
            'role' => 'content_editor',
            'label' => 'Content Editor',
        ],
        [
            'email' => 'seo@raseel.com',
            'role' => 'seo_specialist',
            'label' => 'SEO Specialist',
        ],
        [
            'email' => 'customer@raseel.com',
            'role' => 'customer',
            'label' => 'Customer',
        ],
    ];

    /**
     * Requirement 1: Authenticate with each of the 6 roles using password123.
     * Verify token issuance, Sanctum token format, and returned role.
     */
    public function test_login_and_token_issuance_for_all_six_demo_roles(): void
    {
        foreach (self::DEMO_ACCOUNTS as $acc) {
            $response = $this->postJson('/api/v1/auth/login', [
                'email' => $acc['email'],
                'password' => 'password123',
            ]);

            $response->assertStatus(200)
                ->assertJson([
                    'success' => true,
                    'token_type' => 'Bearer',
                ])
                ->assertJsonStructure([
                    'success',
                    'token',
                    'token_type',
                    'user' => [
                        'id',
                        'name',
                        'email',
                        'role',
                    ],
                ]);

            $responseData = $response->json();
            $token = $responseData['token'];

            // Empirically verify token is non-empty string and conforms to Sanctum id|plaintext pattern
            $this->assertIsString($token, "Token for {$acc['email']} must be a string");
            $this->assertNotEmpty($token, "Token for {$acc['email']} must not be empty");
            $this->assertMatchesRegularExpression(
                '/^\d+\|[A-Za-z0-9_\-\.]+$/',
                $token,
                "Token for {$acc['email']} must match Sanctum token format '<id>|<hash>'"
            );

            // Verify user role in payload
            $this->assertEquals(
                $acc['role'],
                $responseData['user']['role'],
                "User role in login response for {$acc['email']} must be '{$acc['role']}'"
            );
        }
    }

    /**
     * Requirement 2: Verify GET /api/v1/auth/me returns the corresponding user profile and role.
     */
    public function test_get_auth_me_returns_profile_and_role_for_all_six_demo_roles(): void
    {
        foreach (self::DEMO_ACCOUNTS as $acc) {
            auth()->forgetGuards();

            // Login to obtain token
            $loginRes = $this->postJson('/api/v1/auth/login', [
                'email' => $acc['email'],
                'password' => 'password123',
            ]);
            $loginRes->assertStatus(200);
            $token = $loginRes->json('token');

            // Query /api/v1/auth/me
            $meRes = $this->withHeader('Authorization', "Bearer {$token}")
                ->getJson('/api/v1/auth/me');

            $meRes->assertStatus(200)
                ->assertJson([
                    'success' => true,
                ]);

            $userData = $meRes->json('user');
            $this->assertNotNull($userData, "Response for {$acc['email']} must contain 'user' object");
            $this->assertEquals(
                $acc['email'],
                $userData['email'],
                "GET /api/v1/auth/me returned email does not match for {$acc['email']}"
            );
            $this->assertEquals(
                $acc['role'],
                $userData['role'],
                "GET /api/v1/auth/me returned role does not match for {$acc['email']}"
            );

            // Special check: customer role must have eager-loaded agent relation
            if ($acc['role'] === 'customer') {
                $this->assertNotNull(
                    $userData['agent'] ?? null,
                    "Customer user profile must include eager-loaded 'agent' relationship"
                );
                $this->assertNotEmpty(
                    $userData['agent']['agent_code'] ?? null,
                    "Customer's agent must have a non-empty 'agent_code'"
                );
            }
        }
    }

    /**
     * Requirement 3: Verify that calling POST /api/v1/auth/logout revokes the token,
     * and subsequent calls with that token return 401 across all 6 roles.
     */
    public function test_logout_revokes_token_and_subsequent_calls_return_401_for_all_six_roles(): void
    {
        foreach (self::DEMO_ACCOUNTS as $acc) {
            // 1. Obtain fresh token
            $loginRes = $this->postJson('/api/v1/auth/login', [
                'email' => $acc['email'],
                'password' => 'password123',
            ]);
            $loginRes->assertStatus(200);
            $token = $loginRes->json('token');
            $this->assertNotEmpty($token);

            // 2. Confirm token is initially valid
            $this->withHeader('Authorization', "Bearer {$token}")
                ->getJson('/api/v1/auth/me')
                ->assertStatus(200);

            // Extract Sanctum token database ID
            [$tokenId] = explode('|', $token, 2);
            $this->assertTrue(
                DB::table('personal_access_tokens')->where('id', $tokenId)->exists(),
                "Sanctum token ID {$tokenId} should exist in personal_access_tokens table before logout"
            );

            // 3. Perform logout
            $logoutRes = $this->withHeader('Authorization', "Bearer {$token}")
                ->postJson('/api/v1/auth/logout');

            $logoutRes->assertStatus(200)
                ->assertJson([
                    'success' => true,
                    'message' => 'Logged out successfully.',
                ]);

            // 4. Verify token record is deleted from DB
            $this->assertFalse(
                DB::table('personal_access_tokens')->where('id', $tokenId)->exists(),
                "Sanctum token ID {$tokenId} must be deleted from database after logout"
            );

            // 5. Subsequent call to /api/v1/auth/me MUST return 401
            $postLogoutMeRes = $this->withHeader('Authorization', "Bearer {$token}")
                ->getJson('/api/v1/auth/me');
            $postLogoutMeRes->assertStatus(401);

            // 6. Subsequent call to /api/v1/auth/logout with revoked token MUST return 401
            $secondLogoutRes = $this->withHeader('Authorization', "Bearer {$token}")
                ->postJson('/api/v1/auth/logout');
            $secondLogoutRes->assertStatus(401);
        }
    }

    /**
     * Adversarial Test: Multi-token session isolation.
     * When a user logs in from two devices (Token A and Token B), logging out Token A
     * should invalidate Token A, but Token B MUST remain valid.
     */
    public function test_multi_token_session_isolation_and_targeted_revocation(): void
    {
        $email = 'super_admin@raseel.com';

        // Issue Token A (e.g. Device 1)
        $loginResA = $this->postJson('/api/v1/auth/login', [
            'email' => $email,
            'password' => 'password123',
        ]);
        $tokenA = $loginResA->json('token');

        // Issue Token B (e.g. Device 2)
        $loginResB = $this->postJson('/api/v1/auth/login', [
            'email' => $email,
            'password' => 'password123',
        ]);
        $tokenB = $loginResB->json('token');

        $this->assertNotEquals($tokenA, $tokenB, 'Two logins must produce distinct Sanctum tokens');

        // Both tokens valid
        $this->withHeader('Authorization', "Bearer {$tokenA}")->getJson('/api/v1/auth/me')->assertStatus(200);
        $this->withHeader('Authorization', "Bearer {$tokenB}")->getJson('/api/v1/auth/me')->assertStatus(200);

        // Logout Token A
        $this->withHeader('Authorization', "Bearer {$tokenA}")->postJson('/api/v1/auth/logout')->assertStatus(200);

        // Token A is revoked -> 401
        $this->withHeader('Authorization', "Bearer {$tokenA}")->getJson('/api/v1/auth/me')->assertStatus(401);

        // Token B remains valid -> 200
        $this->withHeader('Authorization', "Bearer {$tokenB}")->getJson('/api/v1/auth/me')->assertStatus(200);

        // Now logout Token B
        $this->withHeader('Authorization', "Bearer {$tokenB}")->postJson('/api/v1/auth/logout')->assertStatus(200);

        // Both are now revoked -> 401
        $this->withHeader('Authorization', "Bearer {$tokenB}")->getJson('/api/v1/auth/me')->assertStatus(401);
    }

    /**
     * Adversarial Test: Malformed, forged, or missing Bearer tokens return 401.
     */
    public function test_adversarial_malformed_and_forged_tokens_rejected_with_401(): void
    {
        $malformedHeaders = [
            'No header' => null,
            'Empty Bearer' => 'Bearer ',
            'Missing Bearer prefix' => 'some_token_without_bearer_prefix',
            'Garbage token string' => 'Bearer 12345abcdefnotavalidtoken',
            'Forged Sanctum ID' => 'Bearer 999999|forgedplaintexttoken1234567890',
            'Special characters token' => 'Bearer <script>alert(1)</script>',
            'SQL injection token' => "Bearer 1' OR '1'='1",
        ];

        foreach ($malformedHeaders as $caseName => $authHeader) {
            $req = $this;
            if ($authHeader !== null) {
                $req = $this->withHeader('Authorization', $authHeader);
            }

            $response = $req->getJson('/api/v1/auth/me');
            $this->assertEquals(
                401,
                $response->status(),
                "Malformed token case '{$caseName}' must return 401 Unauthenticated, got {$response->status()}"
            );
        }
    }

    /**
     * Adversarial Test: Invalid credentials, SQL injection attacks, and payload fuzzing.
     */
    public function test_adversarial_credential_attacks_and_validation(): void
    {
        // 1. SQL Injection attempt in email
        $sqliResponse = $this->postJson('/api/v1/auth/login', [
            'email' => "super_admin@raseel.com' OR '1'='1",
            'password' => 'password123',
        ]);
        $this->assertTrue(
            in_array($sqliResponse->status(), [401, 422], true),
            "SQL injection payload in email must be rejected with 401 or 422, got {$sqliResponse->status()}"
        );

        // 2. Wrong password
        $wrongPassResponse = $this->postJson('/api/v1/auth/login', [
            'email' => 'super_admin@raseel.com',
            'password' => 'WrongPassword!@#',
        ]);
        $wrongPassResponse->assertStatus(401)->assertJson(['success' => false]);

        // 3. Empty payload
        $emptyPayloadRes = $this->postJson('/api/v1/auth/login', []);
        $emptyPayloadRes->assertStatus(422)->assertJson(['success' => false]);

        // 4. Missing password
        $noPassRes = $this->postJson('/api/v1/auth/login', ['email' => 'super_admin@raseel.com']);
        $noPassRes->assertStatus(422)->assertJson(['success' => false]);

        // 5. Missing email
        $noEmailRes = $this->postJson('/api/v1/auth/login', ['password' => 'password123']);
        $noEmailRes->assertStatus(422)->assertJson(['success' => false]);

        // 6. Nonexistent email
        $nonexistentRes = $this->postJson('/api/v1/auth/login', [
            'email' => 'ghost_user_9999@raseel.com',
            'password' => 'password123',
        ]);
        $nonexistentRes->assertStatus(401)->assertJson(['success' => false]);
    }
}
