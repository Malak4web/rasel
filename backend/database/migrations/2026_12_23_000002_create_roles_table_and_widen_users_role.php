<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('roles', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 64)->unique();
            $table->string('name_ar', 120);
            $table->string('name_en', 120);
            $table->string('description_ar', 255)->nullable();
            $table->string('description_en', 255)->nullable();
            $table->string('badge_color', 40)->default('slate');
            $table->json('permissions');
            $table->boolean('is_system')->default(false);
            $table->timestamps();
        });

        $now = now();
        $configRoles = config('permissions.roles', []);
        $allPermissions = config('permissions.all', []);

        DB::table('roles')->insert([
            [
                'slug' => 'super_admin',
                'name_ar' => 'المدير العام التنفيذي (Super Admin)',
                'name_en' => 'Super Administrator',
                'description_ar' => 'صلاحيات مطلقة لإدارة جميع أقسام المنظومة، المستخدمين، المالية، والسيو.',
                'description_en' => 'Full authority over every section of the system: users, finance and SEO.',
                'badge_color' => 'slate',
                'permissions' => json_encode($allPermissions),
                'is_system' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'slug' => 'operations_manager',
                'name_ar' => 'مدير العمليات والشؤون التشغيلية',
                'name_en' => 'Operations Manager',
                'description_ar' => 'إدارة وتأكيد الحجوزات، اعتماد وكلاء B2B، ومتابعة الأداء التشغيلي.',
                'description_en' => 'Manage and confirm bookings, approve B2B agents and monitor operational performance.',
                'badge_color' => 'amber',
                'permissions' => json_encode($configRoles['operations_manager'] ?? []),
                'is_system' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'slug' => 'booking_agent',
                'name_ar' => 'مسؤول حجوزات وخدمة عملاء',
                'name_en' => 'Reservations Specialist',
                'description_ar' => 'متابعة استفسارات العملاء، تأكيد الحجوزات، والتواصل الفوري عبر الواتساب.',
                'description_en' => 'Follow up on customer inquiries, confirm bookings and reply instantly on WhatsApp.',
                'badge_color' => 'emerald',
                'permissions' => json_encode($configRoles['booking_agent'] ?? []),
                'is_system' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'slug' => 'content_editor',
                'name_ar' => 'محرر ومسؤول المحتوى السياحي',
                'name_en' => 'Content Editor',
                'description_ar' => 'إضافة وتعديل البرامج السياحية، الوجهات، العروض، المدونة، والأسئلة الشائعة.',
                'description_en' => 'Add and edit travel packages, destinations, offers, blog posts and FAQs.',
                'badge_color' => 'blue',
                'permissions' => json_encode($configRoles['content_editor'] ?? []),
                'is_system' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'slug' => 'seo_specialist',
                'name_ar' => 'خبير محركات البحث والأرشفة (SEO)',
                'name_en' => 'SEO Specialist',
                'description_ar' => 'التحكم بالكلمات المفتاحية، الميتا تاج لكل صفحة، Schema.org وخريطة الموقع.',
                'description_en' => 'Manage keywords, per-page meta tags, Schema.org and the sitemap.',
                'badge_color' => 'purple',
                'permissions' => json_encode($configRoles['seo_specialist'] ?? []),
                'is_system' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'slug' => 'customer',
                'name_ar' => 'وكيل سياحي / عميل معتمد (B2B Client)',
                'name_en' => 'Customer / B2B Partner Agent',
                'description_ar' => 'لوحة تحكم خاصة بالعميل والوكيل، متابعة الحجوزات ونسب الخصم الخاصة والمحفظة.',
                'description_en' => 'A dedicated dashboard for customers and agents to track bookings, special discounts and the wallet.',
                'badge_color' => 'emerald',
                'permissions' => json_encode($configRoles['customer'] ?? []),
                'is_system' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
        ]);

        // Allow custom roles while keeping DB-level integrity via foreign key to roles.slug.
        Schema::table('users', function (Blueprint $table) {
            $table->string('role', 64)->default('customer')->change();
            $table->foreign('role')->references('slug')->on('roles')->cascadeOnUpdate()->restrictOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['role']);
        });

        Schema::dropIfExists('roles');
    }
};
