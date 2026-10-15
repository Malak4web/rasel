<?php

namespace Tests\Feature;

use App\Models\B2bAgent;
use App\Models\Booking;
use App\Models\User;
use App\Models\WalletTopupRequest;
use Illuminate\Support\Facades\Gate;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/**
 * BE-01 (policies / authorize) and BE-02 (one permission table for API and SPA).
 */
class PermissionMatrixTest extends TestCase
{
    private const EMAILS = [
        'super_admin' => 'super_admin@raseel.com',
        'operations_manager' => 'operations@raseel.com',
        'booking_agent' => 'agent@raseel.com',
        'content_editor' => 'editor@raseel.com',
        'seo_specialist' => 'seo@raseel.com',
        'customer' => 'customer@raseel.com',
    ];

    private function as(string $role): User
    {
        return User::where('email', self::EMAILS[$role])->firstOrFail();
    }

    /**
     * [role, method, uri, allowed?]. "allowed" means not 401/403 (validation errors still count as allowed).
     */
    public static function matrix(): array
    {
        $rows = [];
        $endpoints = [
            'analytics' => ['GET', '/api/v1/admin/analytics', ['super_admin', 'operations_manager']],
            'bookings list' => ['GET', '/api/v1/admin/bookings', ['super_admin', 'operations_manager', 'booking_agent']],
            'booking delete' => ['DELETE', '/api/v1/admin/bookings/{booking}', ['super_admin', 'operations_manager']],
            'booking status' => ['PATCH', '/api/v1/admin/bookings/{booking}/status', ['super_admin', 'operations_manager', 'booking_agent']],
            'agents list' => ['GET', '/api/v1/admin/b2b-agents', ['super_admin', 'operations_manager']],
            'wallet adjust' => ['POST', '/api/v1/admin/b2b-agents/{agent}/wallet', ['super_admin', 'operations_manager']],
            'packages admin list' => ['GET', '/api/v1/admin/packages', ['super_admin', 'operations_manager', 'content_editor']],
            'package create' => ['POST', '/api/v1/admin/packages', ['super_admin', 'operations_manager', 'content_editor']],
            'blog create' => ['POST', '/api/v1/admin/blog-posts', ['super_admin', 'content_editor']],
            'reviews admin' => ['GET', '/api/v1/admin/reviews', ['super_admin', 'content_editor']],
            'faq create' => ['POST', '/api/v1/admin/faqs', ['super_admin', 'content_editor']],
            'seo pages' => ['GET', '/api/v1/admin/seo/pages', ['super_admin', 'seo_specialist']],
            'users list' => ['GET', '/api/v1/admin/users', ['super_admin']],
            'topup approve' => ['POST', '/api/v1/admin/wallet-topup-requests/{topup}/approve', ['super_admin', 'operations_manager']],
        ];

        foreach ($endpoints as $name => [$method, $uri, $allowedRoles]) {
            foreach (array_keys(self::EMAILS) as $role) {
                $rows["{$name} as {$role}"] = [$role, $method, $uri, in_array($role, $allowedRoles, true)];
            }
        }

        return $rows;
    }

    #[DataProvider('matrix')]
    public function test_permission_matrix(string $role, string $method, string $uri, bool $allowed): void
    {
        $booking = Booking::firstOrFail();
        $agent = B2bAgent::firstOrFail();
        $topup = WalletTopupRequest::create(['b2b_agent_id' => $agent->id, 'amount_kwd' => 1, 'transfer_reference' => 'M', 'status' => 'pending']);
        $uri = str_replace(['{booking}', '{agent}', '{topup}'], [$booking->id, $agent->id, $topup->id], $uri);

        $status = $this->actingAs($this->as($role), 'sanctum')->json($method, $uri, ['status' => 'قيد المراجعة', 'amount' => 1, 'type' => 'credit'])->status();

        if ($allowed) {
            $this->assertNotContains($status, [401, 403], "{$role} should be allowed on {$method} {$uri}, got {$status}");
        } else {
            $this->assertSame(403, $status, "{$role} should be forbidden on {$method} {$uri}, got {$status}");
        }
    }

    public function test_reported_cases_are_fixed(): void
    {
        $this->actingAs($this->as('seo_specialist'), 'sanctum')->getJson('/api/v1/admin/analytics')->assertStatus(403);

        $booking = Booking::firstOrFail();
        $this->actingAs($this->as('booking_agent'), 'sanctum')->deleteJson("/api/v1/admin/bookings/{$booking->id}")->assertStatus(403);
        $this->assertNotSoftDeleted('bookings', ['id' => $booking->id]);
    }

    public function test_auth_me_returns_the_configured_permissions(): void
    {
        foreach (array_keys(self::EMAILS) as $role) {
            $user = $this->as($role);
            $expected = $role === 'super_admin' ? config('permissions.all') : config("permissions.roles.{$role}");

            $this->actingAs($user, 'sanctum')->getJson('/api/v1/auth/me')
                ->assertOk()
                ->assertJsonPath('permissions', $expected);

            $this->app['auth']->forgetGuards();
        }
    }

    public function test_login_response_includes_permissions(): void
    {
        $this->postJson('/api/v1/auth/login', ['email' => self::EMAILS['seo_specialist'], 'password' => 'password123'])
            ->assertOk()
            ->assertJsonPath('permissions', ['seo.manage']);
    }

    public function test_inactive_user_has_no_permissions(): void
    {
        $user = $this->as('operations_manager');
        $user->active = false;

        $this->assertSame([], $user->permissions());
        $this->assertFalse($user->can('bookings.view'));
    }

    // ---------------------------------------------------------------- Policies

    public function test_booking_policy_lets_a_customer_see_only_their_agency_bookings(): void
    {
        $customer = $this->as('customer');
        $own = Booking::where('b2b_agent_id', $customer->agent_id)->firstOrFail();
        $other = Booking::where('b2b_agent_id', '!=', $customer->agent_id)->whereNotNull('b2b_agent_id')->firstOrFail();

        $this->assertTrue(Gate::forUser($customer)->allows('view', $own));
        $this->assertFalse(Gate::forUser($customer)->allows('view', $other));
        $this->assertFalse(Gate::forUser($customer)->allows('delete', $own));
    }

    public function test_agent_policy_never_lets_an_agency_adjust_its_own_wallet(): void
    {
        $customer = $this->as('customer');
        $agency = B2bAgent::findOrFail($customer->agent_id);

        $this->assertTrue(Gate::forUser($customer)->allows('view', $agency));
        $this->assertFalse(Gate::forUser($customer)->allows('adjustWallet', $agency));
        $this->assertTrue(Gate::forUser($this->as('operations_manager'))->allows('adjustWallet', $agency));
    }

    public function test_user_policy_blocks_self_deletion(): void
    {
        $admin = $this->as('super_admin');

        $this->assertFalse(Gate::forUser($admin)->allows('delete', $admin));
        $this->assertTrue(Gate::forUser($admin)->allows('delete', $this->as('booking_agent')));
    }

    public function test_staff_without_an_agency_cannot_file_topup_requests(): void
    {
        $this->actingAs($this->as('booking_agent'), 'sanctum')
            ->postJson('/api/v1/customer/wallet/topup-requests', ['amount_kwd' => 10, 'transfer_reference' => 'X'])
            ->assertStatus(403);
    }

    // ---------------------------------------------------------------- FormRequest authorize()

    public function test_form_requests_check_permissions_not_true(): void
    {
        $requests = glob(app_path('Http/Requests/*Request.php'));
        $public = ['BookingRequest.php', 'B2bRegistrationRequest.php'];

        foreach ($requests as $path) {
            if (in_array(basename($path), $public, true)) {
                continue;
            }
            $this->assertDoesNotMatchRegularExpression(
                '/function authorize\(\): bool\s*\{\s*return true;/',
                file_get_contents($path),
                basename($path).' still authorizes everyone'
            );
        }
    }
}
