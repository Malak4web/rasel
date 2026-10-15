<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('b2b_agents', function (Blueprint $table) {
            $table->id();
            $table->string('agent_code', 50)->unique();
            $table->string('company_name', 255);
            $table->string('contact_person', 255);
            $table->string('email', 191)->unique();
            $table->string('phone', 50);
            $table->string('country', 100)->default('الكويت');
            $table->string('city', 100)->nullable();
            $table->string('license_number', 100)->nullable();
            $table->string('cr_number', 100)->nullable();
            $table->string('tier', 50)->default('Standard');
            $table->decimal('commission_rate', 5, 2)->default(10.00);
            $table->decimal('wallet_balance_kwd', 10, 3)->default(0.000);
            $table->integer('total_bookings')->default(0);
            $table->decimal('total_revenue_kwd', 12, 3)->default(0.000);
            $table->enum('status', ['معتمد', 'قيد المراجعة', 'موقوف', 'مرفوض'])->default('قيد المراجعة'); // converted to codes by 2026_10_15_000003
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('b2b_agents');
    }
};
