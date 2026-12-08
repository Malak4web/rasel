<?php

namespace App\Http\Requests;

use App\Models\Offer;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class OfferRequest extends FormRequest
{
    /**
     * Defence in depth: the route already requires this permission (config/permissions.php).
     */
    public function authorize(): bool
    {
        return $this->user()?->can('offers.manage') ?? false;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $ref = $this->route('id') ?? $this->route('offer');
        $id = is_numeric($ref) ? (int) $ref : Offer::where('slug', $ref)->value('id');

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
                'valid_until_at' => 'nullable|date',
                'cover_image' => 'required|string|max:500',
                'reel_video_url' => 'nullable|string|max:500',
                'description_ar' => 'nullable|string',
                'description_en' => 'nullable|string',
                'is_active' => 'nullable|boolean',
                'is_reel' => 'nullable|boolean',
            ];
        }

        return [
            'title_ar' => 'sometimes|required|string|max:255',
            'title_en' => 'sometimes|required|string|max:255',
            'slug' => ['sometimes', 'required', 'string', 'max:191', Rule::unique('offers', 'slug')->ignore($id)],
            'original_price_kwd' => 'sometimes|required|numeric|min:0',
            'offer_price_kwd' => 'sometimes|required|numeric|min:0',
            'discount_percent' => 'nullable|numeric|min:0|max:100',
            'discount_text_ar' => 'nullable|string|max:100',
            'discount_text_en' => 'nullable|string|max:100',
            'tag_ar' => 'nullable|string|max:100',
            'tag_en' => 'nullable|string|max:100',
            'valid_until' => 'nullable|date',
            'valid_until_at' => 'nullable|date',
            'cover_image' => 'sometimes|required|string|max:500',
            'reel_video_url' => 'nullable|string|max:500',
            'description_ar' => 'nullable|string',
            'description_en' => 'nullable|string',
            'is_active' => 'nullable|boolean',
            'is_reel' => 'nullable|boolean',
        ];
    }
}
