<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\RoleRequest;
use App\Http\Resources\RoleResource;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class RoleController extends Controller
{
    use ApiResponseTrait;

    /**
     * List all roles (system + custom) along with the catalog of assignable permissions.
     */
    public function index(): JsonResponse
    {
        $roles = Role::withCount('users')->orderByDesc('is_system')->orderBy('id')->get();

        return $this->successResponse(
            RoleResource::collection($roles),
            'Roles retrieved successfully.',
            200,
            [
                'available_permissions' => $this->permissionCatalog(),
            ]
        );
    }

    /**
     * Create a new custom role with chosen permissions.
     */
    public function store(RoleRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['badge_color'] ??= 'slate';
        $data['permissions'] = array_values(array_unique($data['permissions']));
        $data['is_system'] = false;

        $role = Role::create($data);
        $role->users_count = 0;

        return $this->successResponse(
            new RoleResource($role),
            'Role created successfully.',
            201
        );
    }

    /**
     * Update a role's metadata and/or permissions.
     */
    public function update(RoleRequest $request, int $id): JsonResponse
    {
        $role = Role::find($id);

        if (! $role) {
            return $this->errorResponse('Role not found.', 404);
        }

        $data = $request->validated();

        // System roles keep their slug; super_admin always keeps all permissions to prevent lockout.
        if ($role->is_system) {
            unset($data['slug']);
        }

        if ($role->slug === 'super_admin') {
            $data['permissions'] = config('permissions.all', []);
        } elseif (isset($data['permissions'])) {
            $data['permissions'] = array_values(array_unique($data['permissions']));
        }

        $oldSlug = $role->slug;

        DB::transaction(function () use ($role, $oldSlug, $data) {
            $role->update($data);

            if (! $role->is_system && isset($data['slug']) && $data['slug'] !== $oldSlug) {
                User::where('role', $oldSlug)->update(['role' => $data['slug']]);
            }
        });

        $role->refresh()->loadCount('users');

        return $this->successResponse(
            new RoleResource($role),
            'Role updated successfully.'
        );
    }

    /**
     * Delete a custom role (blocked for system roles or roles still assigned to users).
     */
    public function destroy(int $id): JsonResponse
    {
        $role = Role::withCount('users')->find($id);

        if (! $role) {
            return $this->errorResponse('Role not found.', 404);
        }

        if ($role->is_system) {
            return $this->errorResponse('System roles cannot be deleted.', 422);
        }

        if ($role->users_count > 0) {
            return $this->errorResponse(
                "Cannot delete role '{$role->slug}' while {$role->users_count} user(s) are assigned to it.",
                422
            );
        }

        $role->delete();

        return $this->successResponse(
            null,
            'Role deleted successfully.'
        );
    }

    /**
     * Structured permission catalog with Arabic/English labels and group names for the UI.
     *
     * @return list<array<string, string>>
     */
    private function permissionCatalog(): array
    {
        return [
            ['key' => 'analytics.view', 'group' => 'analytics', 'group_ar' => 'التحليلات', 'group_en' => 'Analytics', 'label_ar' => 'عرض مؤشرات الأداء والتحليلات', 'label_en' => 'View KPIs & analytics'],
            ['key' => 'bookings.view', 'group' => 'bookings', 'group_ar' => 'الحجوزات', 'group_en' => 'Bookings', 'label_ar' => 'عرض الحجوزات ورسائل التواصل', 'label_en' => 'View bookings & contact messages'],
            ['key' => 'bookings.manage', 'group' => 'bookings', 'group_ar' => 'الحجوزات', 'group_en' => 'Bookings', 'label_ar' => 'إنشاء وتعديل وتأكيد الحجوزات', 'label_en' => 'Create, edit & confirm bookings'],
            ['key' => 'bookings.delete', 'group' => 'bookings', 'group_ar' => 'الحجوزات', 'group_en' => 'Bookings', 'label_ar' => 'حذف الحجوزات واسترداد المحفظة', 'label_en' => 'Delete bookings & refund wallet'],
            ['key' => 'b2b.manage', 'group' => 'b2b', 'group_ar' => 'وكلاء B2B', 'group_en' => 'B2B Agents', 'label_ar' => 'إدارة الوكلاء، برامج النسب، والمحافظ', 'label_en' => 'Manage agents, commission tiers & wallets'],
            ['key' => 'packages.view', 'group' => 'content', 'group_ar' => 'المحتوى', 'group_en' => 'Content', 'label_ar' => 'عرض البرامج السياحية', 'label_en' => 'View tour packages'],
            ['key' => 'packages.manage', 'group' => 'content', 'group_ar' => 'المحتوى', 'group_en' => 'Content', 'label_ar' => 'إضافة وتعديل وحذف البرامج السياحية', 'label_en' => 'Manage tour packages'],
            ['key' => 'destinations.manage', 'group' => 'content', 'group_ar' => 'المحتوى', 'group_en' => 'Content', 'label_ar' => 'إدارة الوجهات السياحية', 'label_en' => 'Manage destinations'],
            ['key' => 'offers.manage', 'group' => 'content', 'group_ar' => 'المحتوى', 'group_en' => 'Content', 'label_ar' => 'إدارة العروض والخصومات', 'label_en' => 'Manage offers & discounts'],
            ['key' => 'blog.manage', 'group' => 'content', 'group_ar' => 'المحتوى', 'group_en' => 'Content', 'label_ar' => 'إدارة المدونة والمقالات', 'label_en' => 'Manage blog & articles'],
            ['key' => 'reviews.manage', 'group' => 'content', 'group_ar' => 'المحتوى', 'group_en' => 'Content', 'label_ar' => 'إدارة واعتماد التقييمات', 'label_en' => 'Manage & moderate reviews'],
            ['key' => 'faq.manage', 'group' => 'content', 'group_ar' => 'المحتوى', 'group_en' => 'Content', 'label_ar' => 'إدارة الأسئلة الشائعة', 'label_en' => 'Manage FAQs'],
            ['key' => 'seo.manage', 'group' => 'seo', 'group_ar' => 'السيو والأرشفة', 'group_en' => 'SEO', 'label_ar' => 'إدارة إعدادات السيو والميتا', 'label_en' => 'Manage SEO & meta settings'],
            ['key' => 'users.manage', 'group' => 'security', 'group_ar' => 'الأمان والصلاحيات', 'group_en' => 'Security & RBAC', 'label_ar' => 'إدارة المستخدمين والأدوار والصلاحيات', 'label_en' => 'Manage users, roles & permissions'],
            ['key' => 'portal.access', 'group' => 'portal', 'group_ar' => 'بوابة العميل', 'group_en' => 'Customer Portal', 'label_ar' => 'الوصول لبوابة الوكلاء والعملاء', 'label_en' => 'Access B2B customer portal'],
        ];
    }
}
