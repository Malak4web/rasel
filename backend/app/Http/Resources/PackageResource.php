<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PackageResource extends JsonResource
{
    /**
     * Transform the package resource into an array with bilingual formatting.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        // Format itinerary: if loaded or directly accessible
        $itinerary = null;
        if ($this->relationLoaded('itineraryDays')) {
            $itinerary = PackageItineraryDayResource::collection($this->itineraryDays);
        } elseif (isset($this->itinerary) && is_array($this->itinerary)) {
            $itinerary = $this->itinerary;
        } elseif ($this->relationLoaded('itinerary_days')) {
            $itinerary = PackageItineraryDayResource::collection($this->itinerary_days);
        } else {
            $itinerary = PackageItineraryDayResource::collection($this->itineraryDays()->get());
        }

        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'title' => [
                'ar' => $this->title_ar,
                'en' => $this->title_en,
            ],
            'title_ar' => $this->title_ar,
            'title_en' => $this->title_en,
            'destination_id' => $this->destination_id,
            'destinationId' => $this->destination_id,
            'destination' => new DestinationResource($this->whenLoaded('destination')),
            'destinationName' => $this->whenLoaded('destination', function () {
                return [
                    'ar' => $this->destination?->name_ar,
                    'en' => $this->destination?->name_en,
                ];
            }),
            'duration' => [
                'days' => (int) $this->duration_days,
                'nights' => (int) $this->duration_nights,
            ],
            'duration_days' => (int) $this->duration_days,
            'duration_nights' => (int) $this->duration_nights,
            'durationDays' => (int) $this->duration_days,
            'durationNights' => (int) $this->duration_nights,
            'price' => [
                'kwd' => (float) $this->price_kwd,
                'usd' => (float) ($this->price_usd ?? round($this->price_kwd * 3.3, 2)),
                'egp' => (float) ($this->price_egp ?? round($this->price_kwd * 155, 2)),
            ],
            'price_kwd' => (float) $this->price_kwd,
            'price_usd' => (float) ($this->price_usd ?? round($this->price_kwd * 3.3, 2)),
            'price_egp' => (float) ($this->price_egp ?? round($this->price_kwd * 155, 2)),
            'priceKWD' => (float) $this->price_kwd,
            'priceUSD' => (float) ($this->price_usd ?? round($this->price_kwd * 3.3, 2)),
            'priceEGP' => (float) ($this->price_egp ?? round($this->price_kwd * 155, 2)),
            'b2b_discount_percent' => (float) $this->b2b_discount_percent,
            'b2bDiscountPercent' => (float) $this->b2b_discount_percent,
            'rating' => (float) $this->rating,
            'reviews_count' => (int) $this->reviews_count,
            'reviewsCount' => (int) $this->reviews_count,
            'badge' => [
                'ar' => $this->badge_ar,
                'en' => $this->badge_en,
            ],
            'badge_ar' => $this->badge_ar,
            'badge_en' => $this->badge_en,
            'featured' => (bool) $this->featured,
            'cover_image' => $this->cover_image,
            'coverImage' => $this->cover_image,
            'gallery' => $this->gallery ?? [],
            'overview' => [
                'ar' => $this->overview_ar,
                'en' => $this->overview_en,
            ],
            'overview_ar' => $this->overview_ar,
            'overview_en' => $this->overview_en,
            'included' => $this->included ?? ['ar' => [], 'en' => []],
            'excluded' => $this->excluded ?? ['ar' => [], 'en' => []],
            'itinerary' => $itinerary,
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
