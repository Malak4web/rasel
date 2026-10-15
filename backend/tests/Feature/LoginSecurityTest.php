<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/**
 * Regression tests for the removed master-password backdoor (SEC-01)
 * and for login responses that leaked account existence (BE-05).
 */
class LoginSecurityTest extends TestCase
{
    private const REAL_PASSWORD = 'Correct-Horse-Battery-9!';

    public static function formerBackdoorPasswords(): array
    {
        return [
            'password123' => ['password123'],
            '123456' => ['123456'],
        ];
    }

    private function userWithRealPassword(string $role): User
    {
        $user = User::where('role', $role)->firstOrFail();
        $user->update(['password' => Hash::make(self::REAL_PASSWORD)]);

        return $user;
    }

    #[DataProvider('formerBackdoorPasswords')]
    public function test_former_backdoor_password_is_rejected_for_super_admin(string $backdoor): void
    {
        $admin = $this->userWithRealPassword('super_admin');

        $this->postJson('/api/v1/auth/login', ['email' => $admin->email, 'password' => $backdoor])
            ->assertStatus(401)
            ->assertJson(['success' => false])
            ->assertJsonMissingPath('token');
    }

    #[DataProvider('formerBackdoorPasswords')]
    public function test_former_backdoor_password_is_rejected_for_every_role(string $backdoor): void
    {
        foreach (['super_admin', 'operations_manager', 'booking_agent', 'content_editor', 'seo_specialist', 'customer'] as $role) {
            $user = $this->userWithRealPassword($role);

            $this->postJson('/api/v1/auth/login', ['email' => $user->email, 'password' => $backdoor])
                ->assertStatus(401, "Role {$role} accepted the former backdoor password.");
        }
    }

    public function test_real_password_still_logs_in(): void
    {
        $admin = $this->userWithRealPassword('super_admin');

        $this->postJson('/api/v1/auth/login', ['email' => $admin->email, 'password' => self::REAL_PASSWORD])
            ->assertOk()
            ->assertJsonPath('user.role', 'super_admin')
            ->assertJsonStructure(['token']);
    }

    public function test_unknown_email_returns_401_not_500(): void
    {
        $this->postJson('/api/v1/auth/login', ['email' => 'nobody-here@raseel.test', 'password' => 'whatever'])
            ->assertStatus(401)
            ->assertJson(['success' => false]);
    }

    public function test_unknown_email_and_wrong_password_are_indistinguishable(): void
    {
        $admin = $this->userWithRealPassword('super_admin');

        $unknown = $this->postJson('/api/v1/auth/login', ['email' => 'nobody-here@raseel.test', 'password' => 'whatever']);
        $wrong = $this->postJson('/api/v1/auth/login', ['email' => $admin->email, 'password' => 'whatever']);

        $this->assertSame($wrong->status(), $unknown->status());
        $this->assertSame($wrong->json(), $unknown->json());
    }

    public function test_unknown_email_response_never_leaks_debug_trace(): void
    {
        config(['app.debug' => true]);

        $response = $this->postJson('/api/v1/auth/login', ['email' => 'nobody-here@raseel.test', 'password' => 'whatever']);

        $response->assertStatus(401)
            ->assertJsonMissingPath('exception')
            ->assertJsonMissingPath('trace');
    }
}
