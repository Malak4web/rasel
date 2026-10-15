<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ReviewResource extends JsonResource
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
            'customer_name' => $this->customer_name,
            'name' => $this->customer_name,
            'country' => $this->country,
            'role_title' => $this->role_title,
            'role' => $this->role_title,
            'rating' => (int) $this->rating,
            'comment' => [
                'ar' => $this->comment_ar,
                'en' => $this->comment_en ?? $this->comment_ar,
            ],
            'comment_ar' => $this->comment_ar,
            'comment_en' => $this->comment_en,
            'trip_title' => $this->trip_title,
            'trip' => $this->trip_title,
            'avatar' => $this->avatar,
            'is_approved' => (bool) $this->is_approved,
            'approved' => (bool) $this->is_approved,
            'is_featured' => (bool) $this->is_featured,
            'date' => $this->created_at ? $this->created_at->format('Y-m-d') : null,
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
