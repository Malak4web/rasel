<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

/**
 * SEC-10: a deactivated account must lose access immediately, not only at its next login.
 */
class AccountDeactivationTest extends TestCase
{
    private function tokenFor(User $user): string
    {
        return $user->createToken('test')->plainTextToken;
    }

    public function test_token_issued_before_deactivation_is_rejected(): void
    {
        $agent = User::where('role', 'booking_agent')->firstOrFail();
        $token = $this->tokenFor($agent);

        $this->withToken($token)->getJson('/api/v1/auth/me')->assertOk();

        // Deactivate directly in the DB (bypassing the admin endpoint) to prove the per-request check.
        User::whereKey($agent->id)->update(['active' => false]);
        $this->app['auth']->forgetGuards();

        $this->withToken($token)->getJson('/api/v1/admin/bookings')
            ->assertStatus(401)
            ->assertJsonPath('error_code', 'ACCOUNT_DEACTIVATED');
    }

    public function test_deactivating_through_admin_endpoint_revokes_all_tokens(): void
    {
        $admin = User::where('role', 'super_admin')->firstOrFail();
        $agent = User::where('role', 'booking_agent')->firstOrFail();
        $this->tokenFor($agent);
        $this->tokenFor($agent);
        $this->assertSame(2, $agent->tokens()->count());

        $this->actingAs($admin, 'sanctum')
            ->putJson("/api/v1/admin/users/{$agent->id}", ['active' => false])
            ->assertOk();

        $this->assertSame(0, $agent->tokens()->count());
    }

    public function test_password_change_revokes_existing_tokens(): void
    {
        $agent = User::where('role', 'booking_agent')->firstOrFail();
        $this->tokenFor($agent);

        $agent->update(['password' => Hash::make('Brand-New-Pass-1')]);

        $this->assertSame(0, $agent->tokens()->count());
    }

    public function test_role_change_revokes_existing_tokens(): void
    {
        $agent = User::where('role', 'booking_agent')->firstOrFail();
        $this->tokenFor($agent);

        $agent->update(['role' => 'content_editor']);

        $this->assertSame(0, $agent->tokens()->count());
    }

    public function test_unrelated_profile_edit_keeps_sessions(): void
    {
        $agent = User::where('role', 'booking_agent')->firstOrFail();
        $this->tokenFor($agent);

        $agent->update(['phone' => '+965 0000']);

        $this->assertSame(1, $agent->tokens()->count());
    }

    public function test_reactivated_account_can_log_in_again(): void
    {
        $agent = User::where('role', 'booking_agent')->firstOrFail();
        $agent->update(['active' => false]);

        $this->postJson('/api/v1/auth/login', ['email' => $agent->email, 'password' => 'password123'])->assertStatus(403);

        $agent->update(['active' => true]);

        $this->postJson('/api/v1/auth/login', ['email' => $agent->email, 'password' => 'password123'])->assertOk();
    }

    public function test_admin_cannot_deactivate_or_demote_themselves(): void
    {
        $admin = User::where('role', 'super_admin')->firstOrFail();

        $this->actingAs($admin, 'sanctum')->putJson("/api/v1/admin/users/{$admin->id}", ['active' => false])->assertStatus(422);
        $this->actingAs($admin, 'sanctum')->putJson("/api/v1/admin/users/{$admin->id}", ['role' => 'customer'])->assertStatus(422);

        $this->assertTrue((bool) $admin->fresh()->active);
        $this->assertSame('super_admin', $admin->fresh()->role);
    }
}
