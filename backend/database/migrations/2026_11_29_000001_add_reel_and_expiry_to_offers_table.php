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
        Schema::table('offers', function (Blueprint $table) {
            $table->dateTime('valid_until_at')->nullable()->after('valid_until');
            $table->string('reel_video_url', 500)->nullable()->after('cover_image');
            $table->boolean('is_reel')->default(false)->after('is_active');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('offers', function (Blueprint $table) {
            $table->dropColumn(['valid_until_at', 'reel_video_url', 'is_reel']);
        });
    }
};
