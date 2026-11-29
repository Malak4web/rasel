<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OfferResource extends JsonResource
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
            'discount_text' => [
                'ar' => $this->discount_text_ar,
                'en' => $this->discount_text_en,
            ],
            'discount_text_ar' => $this->discount_text_ar,
            'discount_text_en' => $this->discount_text_en,
            'discount_percent' => (float) $this->discount_percent,
            'discountPercent' => (float) $this->discount_percent,
            'tag' => [
                'ar' => $this->tag_ar,
                'en' => $this->tag_en,
            ],
            'badge' => [
                'ar' => $this->tag_ar,
                'en' => $this->tag_en,
            ],
            'tag_ar' => $this->tag_ar,
            'tag_en' => $this->tag_en,
            'original_price_kwd' => (float) $this->original_price_kwd,
            'originalPriceKWD' => (float) $this->original_price_kwd,
            'offer_price_kwd' => (float) $this->offer_price_kwd,
            'offerPriceKWD' => (float) $this->offer_price_kwd,
            'dealPriceKWD' => (float) $this->offer_price_kwd,
            'valid_until' => $this->valid_until ? (is_string($this->valid_until) ? $this->valid_until : $this->valid_until->format('Y-m-d')) : null,
            'validUntil' => $this->valid_until ? (is_string($this->valid_until) ? $this->valid_until : $this->valid_until->format('Y-m-d')) : null,
            'valid_until_at' => $this->valid_until_at?->toISOString(),
            'validUntilAt' => $this->valid_until_at?->toISOString(),
            'cover_image' => $this->cover_image,
            'image' => $this->cover_image,
            'reel_video_url' => $this->reel_video_url,
            'reelVideoUrl' => $this->reel_video_url,
            'description' => [
                'ar' => $this->description_ar,
                'en' => $this->description_en,
            ],
            'description_ar' => $this->description_ar,
            'description_en' => $this->description_en,
            'is_active' => (bool) $this->is_active,
            'active' => (bool) $this->is_active,
            'is_reel' => (bool) $this->is_reel,
            'isReel' => (bool) $this->is_reel,
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
