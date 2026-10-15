<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class FaqResource extends JsonResource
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
            'category' => [
                'ar' => $this->category_ar,
                'en' => $this->category_en ?? $this->category_ar,
            ],
            'category_ar' => $this->category_ar,
            'category_en' => $this->category_en,
            'question' => [
                'ar' => $this->question_ar,
                'en' => $this->question_en ?? $this->question_ar,
            ],
            'question_ar' => $this->question_ar,
            'question_en' => $this->question_en,
            'answer' => [
                'ar' => $this->answer_ar,
                'en' => $this->answer_en ?? $this->answer_ar,
            ],
            'answer_ar' => $this->answer_ar,
            'answer_en' => $this->answer_en,
            'sort_order' => (int) $this->sort_order,
            'is_active' => (bool) $this->is_active,
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
