<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class B2bTierResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'label_ar' => $this->label_ar,
            'labelAr' => $this->label_ar,
            'label_en' => $this->label_en,
            'labelEn' => $this->label_en,
            'commission_rate' => (float) $this->commission_rate,
            'commissionRate' => (float) $this->commission_rate,
            'badge_color' => $this->badge_color ?? 'amber',
            'badgeColor' => $this->badge_color ?? 'amber',
            'description_ar' => $this->description_ar,
            'descriptionAr' => $this->description_ar,
            'description_en' => $this->description_en,
            'descriptionEn' => $this->description_en,
            'sort_order' => (int) $this->sort_order,
            'sortOrder' => (int) $this->sort_order,
            'active' => (bool) $this->active,
            'agents_count' => isset($this->agents_count) ? (int) $this->agents_count : 0,
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
