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
        Schema::create('reviews', function (Blueprint $table) {
            $table->id();
            $table->string('customer_name', 255);
            $table->string('country', 100)->default('الكويت');
            $table->string('role_title', 100)->nullable();
            $table->tinyInteger('rating')->default(5);
            $table->text('comment_ar');
            $table->text('comment_en')->nullable();
            $table->string('trip_title', 255)->nullable();
            $table->string('avatar', 500)->nullable();
            $table->boolean('is_approved')->default(true);
            $table->boolean('is_featured')->default(true);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('reviews');
    }
};
