<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class OfferRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $id = $this->route('id') ?? $this->route('offer');

        if ($this->isMethod('POST')) {
            return [
                'title_ar' => 'required|string|max:255',
                'title_en' => 'required|string|max:255',
                'slug' => 'nullable|string|max:191|unique:offers,slug',
                'original_price_kwd' => 'required|numeric|min:0',
                'offer_price_kwd' => 'required|numeric|min:0',
                'discount_percent' => 'nullable|numeric|min:0|max:100',
                'discount_text_ar' => 'nullable|string|max:100',
                'discount_text_en' => 'nullable|string|max:100',
                'tag_ar' => 'nullable|string|max:100',
                'tag_en' => 'nullable|string|max:100',
                'valid_until' => 'nullable|date',
                'cover_image' => 'nullable|string|max:500',
                'description_ar' => 'nullable|string',
                'description_en' => 'nullable|string',
                'is_active' => 'nullable|boolean',
            ];
        }

        return [
            'title_ar' => 'sometimes|required|string|max:255',
            'title_en' => 'sometimes|required|string|max:255',
            'slug' => 'nullable|string|max:191|unique:offers,slug,' . $id,
            'original_price_kwd' => 'sometimes|required|numeric|min:0',
            'offer_price_kwd' => 'sometimes|required|numeric|min:0',
            'discount_percent' => 'nullable|numeric|min:0|max:100',
            'discount_text_ar' => 'nullable|string|max:100',
            'discount_text_en' => 'nullable|string|max:100',
            'tag_ar' => 'nullable|string|max:100',
            'tag_en' => 'nullable|string|max:100',
            'valid_until' => 'nullable|date',
            'cover_image' => 'nullable|string|max:500',
            'description_ar' => 'nullable|string',
            'description_en' => 'nullable|string',
            'is_active' => 'nullable|boolean',
        ];
    }
}
