<?php

namespace Tests\Feature;

use App\Models\B2bAgent;
use App\Models\User;
use Tests\TestCase;

/**
 * BE-09: updating an agent addressed by its code (AGT-901) rejected its own email as "taken".
 */
class AgentUpdateUniqueEmailTest extends TestCase
{
    private function admin(): User
    {
        return User::where('role', 'super_admin')->firstOrFail();
    }

    public function test_update_by_agent_code_with_its_own_email_succeeds(): void
    {
        $agent = B2bAgent::where('agent_code', 'AGT-901')->firstOrFail();

        $this->actingAs($this->admin(), 'sanctum')
            ->putJson('/api/v1/admin/b2b-agents/AGT-901', ['email' => $agent->email, 'company_name' => 'Renamed'])
            ->assertOk();

        $this->assertSame('Renamed', $agent->fresh()->company_name);
    }

    public function test_update_by_numeric_id_with_its_own_email_succeeds(): void
    {
        $agent = B2bAgent::where('agent_code', 'AGT-901')->firstOrFail();

        $this->actingAs($this->admin(), 'sanctum')
            ->putJson("/api/v1/admin/b2b-agents/{$agent->id}", ['email' => $agent->email])
            ->assertOk();
    }

    public function test_taking_another_agents_email_is_still_rejected(): void
    {
        $other = B2bAgent::where('agent_code', 'AGT-902')->firstOrFail();

        $this->actingAs($this->admin(), 'sanctum')
            ->putJson('/api/v1/admin/b2b-agents/AGT-901', ['email' => $other->email])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['email']);
    }
}
