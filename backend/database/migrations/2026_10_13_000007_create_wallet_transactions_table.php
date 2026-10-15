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
        Schema::create('wallet_transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('b2b_agent_id')->constrained('b2b_agents')->restrictOnDelete();
            $table->enum('type', ['credit', 'debit']);
            $table->decimal('amount_kwd', 10, 3);
            $table->decimal('balance_after_kwd', 10, 3);
            $table->string('description', 255);
            $table->foreignId('reference_booking_id')->nullable()->constrained('bookings')->nullOnDelete();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('wallet_transactions');
    }
};
