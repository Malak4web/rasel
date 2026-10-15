<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PackageItineraryDayResource extends JsonResource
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
            'package_id' => $this->package_id,
            'day' => (int) $this->day,
            'title' => [
                'ar' => $this->title_ar,
                'en' => $this->title_en,
            ],
            'title_ar' => $this->title_ar,
            'title_en' => $this->title_en,
            'titleAr' => $this->title_ar,
            'titleEn' => $this->title_en,
            'description' => [
                'ar' => $this->description_ar,
                'en' => $this->description_en,
            ],
            'desc' => [
                'ar' => $this->description_ar,
                'en' => $this->description_en,
            ],
            'description_ar' => $this->description_ar,
            'description_en' => $this->description_en,
            'descAr' => $this->description_ar,
            'descEn' => $this->description_en,
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
