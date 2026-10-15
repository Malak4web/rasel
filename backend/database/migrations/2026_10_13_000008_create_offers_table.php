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
        Schema::create('offers', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 191)->unique();
            $table->string('title_ar', 255);
            $table->string('title_en', 255);
            $table->string('discount_text_ar', 100)->nullable();
            $table->string('discount_text_en', 100)->nullable();
            $table->decimal('discount_percent', 5, 2)->nullable();
            $table->string('tag_ar', 100)->nullable();
            $table->string('tag_en', 100)->nullable();
            $table->decimal('original_price_kwd', 10, 3);
            $table->decimal('offer_price_kwd', 10, 3);
            $table->date('valid_until')->nullable();
            $table->string('cover_image', 500);
            $table->text('description_ar')->nullable();
            $table->text('description_en')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('offers');
    }
};
