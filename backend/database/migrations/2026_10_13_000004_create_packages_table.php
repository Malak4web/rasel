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
        Schema::create('packages', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 191)->unique();
            $table->string('title_ar', 255);
            $table->string('title_en', 255);
            $table->foreignId('destination_id')->constrained('destinations')->restrictOnDelete();
            $table->integer('duration_days')->default(5);
            $table->integer('duration_nights')->default(4);
            $table->decimal('price_kwd', 10, 3);
            $table->decimal('price_usd', 10, 2);
            $table->decimal('price_egp', 10, 2);
            $table->decimal('b2b_discount_percent', 5, 2)->default(15.00);
            $table->decimal('rating', 3, 2)->default(5.00);
            $table->integer('reviews_count')->default(0);
            $table->string('badge_ar', 100)->nullable();
            $table->string('badge_en', 100)->nullable();
            $table->boolean('featured')->default(true);
            $table->string('cover_image', 500);
            $table->json('gallery')->nullable();
            $table->text('overview_ar')->nullable();
            $table->text('overview_en')->nullable();
            $table->json('included')->nullable();
            $table->json('excluded')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('packages');
    }
};
