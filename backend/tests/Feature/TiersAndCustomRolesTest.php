<?php

namespace Tests\Feature;

use App\Enums\AgentStatus;
use App\Models\B2bAgent;
use App\Models\B2bTier;
use App\Models\Role;
use App\Models\User;
use Tests\TestCase;

class TiersAndCustomRolesTest extends TestCase
{
    private function superAdmin(): User
    {
        return User::where('email', 'super_admin@raseel.com')->firstOrFail();
    }

    public function test_b2b_tiers_full_crud_and_agent_name_sync(): void
    {
        $admin = $this->superAdmin();

        // Default seeded tiers are returned
        $this->actingAs($admin, 'sanctum')
            ->getJson('/api/v1/admin/b2b-tiers')
            ->assertOk()
            ->assertJsonFragment(['name' => 'Gold Partner'])
            ->assertJsonFragment(['name' => 'Silver Partner']);

        // Create a new tier
        $createRes = $this->actingAs($admin, 'sanctum')
            ->postJson('/api/v1/admin/b2b-tiers', [
                'name' => 'Diamond VIP',
                'label_ar' => 'شريك ماسي VIP',
                'label_en' => 'Diamond VIP',
                'commission_rate' => 22.5,
                'badge_color' => 'blue',
                'active' => true,
            ])
            ->assertStatus(201)
            ->assertJsonPath('data.name', 'Diamond VIP')
            ->assertJsonPath('data.commission_rate', 22.5);

        $tierId = $createRes->json('data.id');

        // Assign an agent to it and rename the tier
        $agent = B2bAgent::firstOrFail();
        $agent->update(['tier' => 'Diamond VIP']);

        $this->actingAs($admin, 'sanctum')
            ->putJson("/api/v1/admin/b2b-tiers/{$tierId}", [
                'name' => 'Diamond Elite',
                'label_ar' => 'ماسي نخبوي',
                'label_en' => 'Diamond Elite',
                'commission_rate' => 25,
            ])
            ->assertOk()
            ->assertJsonPath('data.name', 'Diamond Elite');

        $this->assertSame('Diamond Elite', $agent->fresh()->tier);

        // Deleting while assigned is blocked
        $this->actingAs($admin, 'sanctum')
            ->deleteJson("/api/v1/admin/b2b-tiers/{$tierId}")
            ->assertStatus(422);

        // Reassign agent and delete succeeds
        $agent->update(['tier' => 'Gold Partner']);
        $this->actingAs($admin, 'sanctum')
            ->deleteJson("/api/v1/admin/b2b-tiers/{$tierId}")
            ->assertOk();

        $this->assertDatabaseMissing('b2b_tiers', ['id' => $tierId]);
    }

    public function test_custom_commission_can_approve_pending_agent(): void
    {
        $admin = $this->superAdmin();

        $pending = B2bAgent::create([
            'agent_code' => 'AGT-PENDING-TEST',
            'company_name' => 'Pending Travel Co',
            'contact_person' => 'Ali',
            'email' => 'pending.custom.rate@example.com',
            'phone' => '+96550000001',
            'status' => AgentStatus::Pending,
            'tier' => 'Standard',
            'commission_rate' => 10,
        ]);

        $this->actingAs($admin, 'sanctum')
            ->putJson("/api/v1/admin/b2b-agents/{$pending->id}/commission", [
                'commission_rate' => 17.5,
                'approve' => true,
                'tier' => 'Custom',
            ])
            ->assertOk()
            ->assertJsonPath('data.status', 'approved')
            ->assertJsonPath('data.commission_rate', 17.5)
            ->assertJsonPath('data.tier', 'Custom');

        $fresh = $pending->fresh();
        $this->assertSame(AgentStatus::Approved, $fresh->status);
        $this->assertEquals(17.5, (float) $fresh->commission_rate);
    }

    public function test_custom_role_crud_and_permission_enforcement(): void
    {
        $admin = $this->superAdmin();

        // List roles + permission catalog
        $this->actingAs($admin, 'sanctum')
            ->getJson('/api/v1/admin/roles')
            ->assertOk()
            ->assertJsonStructure(['data', 'available_permissions']);

        // Create a custom role with only analytics.view + bookings.view
        $roleRes = $this->actingAs($admin, 'sanctum')
            ->postJson('/api/v1/admin/roles', [
                'name_ar' => 'محاسب مالي',
                'name_en' => 'Finance Officer',
                'badge_color' => 'blue',
                'permissions' => ['analytics.view', 'bookings.view'],
            ])
            ->assertStatus(201)
            ->assertJsonPath('data.slug', 'finance_officer');

        $roleId = $roleRes->json('data.id');

        // Create a user with that custom role
        $userRes = $this->actingAs($admin, 'sanctum')
            ->postJson('/api/v1/admin/users', [
                'name' => 'Finance User',
                'email' => 'finance.officer@raseel.com',
                'password' => 'Secret1234',
                'role' => 'finance_officer',
            ])
            ->assertStatus(201)
            ->assertJsonPath('data.role', 'finance_officer');

        $customUser = User::findOrFail($userRes->json('data.id'));

        // Custom user gets exact permissions and is enforced on routes
        $this->app['auth']->forgetGuards();
        $this->actingAs($customUser, 'sanctum')
            ->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertJsonPath('permissions', ['analytics.view', 'bookings.view'])
            ->assertJsonPath('role_meta.slug', 'finance_officer');

        $this->actingAs($customUser, 'sanctum')
            ->getJson('/api/v1/admin/analytics')
            ->assertOk();

        $this->actingAs($customUser, 'sanctum')
            ->getJson('/api/v1/admin/users')
            ->assertStatus(403);

        // Cannot delete custom role while user is assigned
        $this->app['auth']->forgetGuards();
        $this->actingAs($admin, 'sanctum')
            ->deleteJson("/api/v1/admin/roles/{$roleId}")
            ->assertStatus(422);

        // Cannot delete system role
        $systemRole = Role::where('slug', 'booking_agent')->firstOrFail();
        $this->actingAs($admin, 'sanctum')
            ->deleteJson("/api/v1/admin/roles/{$systemRole->id}")
            ->assertStatus(422);

        // Reassign user and delete custom role
        $customUser->update(['role' => 'booking_agent']);
        $this->actingAs($admin, 'sanctum')
            ->deleteJson("/api/v1/admin/roles/{$roleId}")
            ->assertOk();

        $this->assertDatabaseMissing('roles', ['id' => $roleId]);
    }
}
