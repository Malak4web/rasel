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
        Schema::create('bookings', function (Blueprint $table) {
            $table->id();
            $table->string('booking_code', 50)->unique();
            $table->foreignId('package_id')->nullable()->constrained('packages')->nullOnDelete();
            $table->string('package_name', 255)->nullable();
            $table->string('customer_name', 255);
            $table->string('customer_email', 191)->nullable();
            $table->string('customer_phone', 50);
            $table->integer('guests_count')->default(1);
            $table->date('travel_date')->nullable();
            $table->decimal('total_price_kwd', 10, 3);
            $table->decimal('net_price_kwd', 10, 3)->nullable();
            $table->decimal('agent_profit_kwd', 10, 3)->nullable();
            $table->enum('status', ['مؤكد', 'قيد المراجعة', 'ملغي'])->default('قيد المراجعة'); // converted to codes by 2026_10_15_000003
            $table->string('payment_status', 100)->nullable();
            $table->string('payment_method', 100)->nullable();
            $table->text('notes')->nullable();
            $table->boolean('is_b2b')->default(false);
            $table->foreignId('b2b_agent_id')->nullable()->constrained('b2b_agents')->nullOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('bookings');
    }
};
