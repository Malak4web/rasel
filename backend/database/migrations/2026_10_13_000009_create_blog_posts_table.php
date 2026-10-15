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
        Schema::create('blog_posts', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 191)->unique();
            $table->string('title_ar', 255);
            $table->string('title_en', 255);
            $table->string('category_ar', 100)->default('أدلة السفر');
            $table->string('category_en', 100)->default('Travel Guides');
            $table->string('author_name', 100)->default('فريق تحرير رسيل');
            $table->string('read_time', 50)->default('4 دقائق قراءة');
            $table->string('cover_image', 500);
            $table->text('summary_ar')->nullable();
            $table->text('summary_en')->nullable();
            $table->longText('content_ar')->nullable();
            $table->longText('content_en')->nullable();
            $table->boolean('is_published')->default(true);
            $table->timestamp('published_at')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('blog_posts');
    }
};
