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
        Schema::create('b2b_tiers', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100)->unique();
            $table->string('label_ar', 100);
            $table->string('label_en', 100);
            $table->decimal('commission_rate', 5, 2)->default(10.00);
            $table->string('badge_color', 40)->default('amber');
            $table->string('description_ar', 255)->nullable();
            $table->string('description_en', 255)->nullable();
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('active')->default(true);
            $table->timestamps();
        });

        $now = now();
        DB::table('b2b_tiers')->insert([
            [
                'name' => 'Platinum VIP',
                'label_ar' => 'شريك بلاتيني VIP',
                'label_en' => 'Platinum VIP',
                'commission_rate' => 18.00,
                'badge_color' => 'purple',
                'description_ar' => 'أعلى فئة للشركاء الاستراتيجيين بحجم مبيعات مرتفع.',
                'description_en' => 'Top tier for high-volume strategic partner agencies.',
                'sort_order' => 1,
                'active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'name' => 'Gold Partner',
                'label_ar' => 'شريك ذهبي',
                'label_en' => 'Gold Partner',
                'commission_rate' => 15.00,
                'badge_color' => 'amber',
                'description_ar' => 'فئة الشركاء الذهبيين بنسبة خصم وعمولة مميزة.',
                'description_en' => 'Gold partner tier with preferred commission rate.',
                'sort_order' => 2,
                'active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'name' => 'Silver Partner',
                'label_ar' => 'شريك فضي',
                'label_en' => 'Silver Partner',
                'commission_rate' => 12.00,
                'badge_color' => 'slate',
                'description_ar' => 'فئة الشركاء الفضيين للوكالات النشطة.',
                'description_en' => 'Silver partner tier for active travel agencies.',
                'sort_order' => 3,
                'active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
            [
                'name' => 'Standard',
                'label_ar' => 'قياسي',
                'label_en' => 'Standard',
                'commission_rate' => 10.00,
                'badge_color' => 'emerald',
                'description_ar' => 'الفئة القياسية للوكلاء والعملاء الجدد.',
                'description_en' => 'Standard tier for newly approved agencies and clients.',
                'sort_order' => 4,
                'active' => true,
                'created_at' => $now,
                'updated_at' => $now,
            ],
        ]);
        Schema::table('b2b_agents', function (Blueprint $table) {
            $table->string('tier', 100)->default('Standard')->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('b2b_tiers');
    }
};
