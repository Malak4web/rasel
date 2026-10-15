<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BlogPostResource extends JsonResource
{
    /**
     * Transform the resource into an array with bilingual formatting.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'title' => [
                'ar' => $this->title_ar,
                'en' => $this->title_en,
            ],
            'title_ar' => $this->title_ar,
            'title_en' => $this->title_en,
            'category' => [
                'ar' => $this->category_ar,
                'en' => $this->category_en,
            ],
            'category_ar' => $this->category_ar,
            'category_en' => $this->category_en,
            'author_name' => $this->author_name,
            'author' => [
                'name' => $this->author_name,
                'role' => 'فريق التحرير',
            ],
            'read_time' => $this->read_time,
            'readTime' => $this->read_time,
            'cover_image' => $this->cover_image,
            'image' => $this->cover_image,
            'summary' => [
                'ar' => $this->summary_ar,
                'en' => $this->summary_en,
            ],
            'excerpt' => [
                'ar' => $this->summary_ar,
                'en' => $this->summary_en,
            ],
            'summary_ar' => $this->summary_ar,
            'summary_en' => $this->summary_en,
            'content' => [
                'ar' => $this->content_ar,
                'en' => $this->content_en,
            ],
            'content_ar' => $this->content_ar,
            'content_en' => $this->content_en,
            'is_published' => (bool) $this->is_published,
            'published_at' => $this->published_at?->toISOString(),
            'date' => $this->published_at ? $this->published_at->format('Y-m-d') : ($this->created_at ? $this->created_at->format('Y-m-d') : null),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
