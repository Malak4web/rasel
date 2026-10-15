<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DestinationResource extends JsonResource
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
            'name' => [
                'ar' => $this->name_ar,
                'en' => $this->name_en,
            ],
            'name_ar' => $this->name_ar,
            'name_en' => $this->name_en,
            'title' => [
                'ar' => $this->title_ar,
                'en' => $this->title_en,
            ],
            'title_ar' => $this->title_ar,
            'title_en' => $this->title_en,
            'country' => [
                'ar' => $this->country_ar,
                'en' => $this->country_en,
            ],
            'country_ar' => $this->country_ar,
            'country_en' => $this->country_en,
            'cover_image' => $this->cover_image,
            'image' => $this->cover_image,
            'description' => [
                'ar' => $this->description_ar,
                'en' => $this->description_en,
            ],
            'description_ar' => $this->description_ar,
            'description_en' => $this->description_en,
            'is_featured' => (bool) $this->is_featured,
            'popular' => (bool) $this->is_featured,
            'packages_count' => (int) ($this->packages_count ?? ($this->relationLoaded('packages') ? $this->packages->count() : 0)),
            'count' => (int) ($this->packages_count ?? ($this->relationLoaded('packages') ? $this->packages->count() : 0)),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
