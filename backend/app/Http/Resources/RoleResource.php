<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RoleResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'name_ar' => $this->name_ar,
            'nameAr' => $this->name_ar,
            'name_en' => $this->name_en,
            'nameEn' => $this->name_en,
            'description_ar' => $this->description_ar,
            'descriptionAr' => $this->description_ar,
            'description_en' => $this->description_en,
            'descriptionEn' => $this->description_en,
            'badge_color' => $this->badge_color ?? 'slate',
            'badgeColor' => $this->badge_color ?? 'slate',
            'permissions' => array_values($this->permissions ?? []),
            'is_system' => (bool) $this->is_system,
            'isSystem' => (bool) $this->is_system,
            'users_count' => isset($this->users_count) ? (int) $this->users_count : 0,
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
