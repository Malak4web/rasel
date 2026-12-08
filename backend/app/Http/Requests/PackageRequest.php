<?php

namespace App\Http\Requests;

use App\Models\Package;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PackageRequest extends FormRequest
{
    /**
     * Defence in depth: the route already requires this permission (config/permissions.php).
     */
    public function authorize(): bool
    {
        return $this->user()?->can('packages.manage') ?? false;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $ref = $this->route('id') ?? $this->route('package');
        $id = is_numeric($ref) ? (int) $ref : Package::where('slug', $ref)->value('id');

        if ($this->isMethod('POST')) {
            return [
                'title_ar' => 'required|string|max:255',
                'title_en' => 'required|string|max:255',
                'slug' => 'nullable|string|max:191|unique:packages,slug',
                'destination_id' => 'required|exists:destinations,id',
                'duration_days' => 'required|integer|min:1',
                'duration_nights' => 'required|integer|min:0',
                'price_kwd' => 'required|numeric|min:0',
                'price_usd' => 'nullable|numeric|min:0',
                'price_egp' => 'nullable|numeric|min:0',
                'b2b_discount_percent' => 'nullable|numeric|min:0|max:100',
                'rating' => 'nullable|numeric|min:0|max:5',
                'reviews_count' => 'nullable|integer|min:0',
                'badge_ar' => 'nullable|string|max:100',
                'badge_en' => 'nullable|string|max:100',
                'featured' => 'nullable|boolean',
                'cover_image' => 'required|string|max:500',
                'gallery' => 'nullable|array',
                'overview_ar' => 'nullable|string',
                'overview_en' => 'nullable|string',
                'included' => 'nullable',
                'excluded' => 'nullable',
                'itinerary' => 'nullable|array',
                'itinerary.*.day' => 'required_with:itinerary|integer',
                'itinerary.*.title_ar' => 'required_with:itinerary|string|max:255',
                'itinerary.*.title_en' => 'required_with:itinerary|string|max:255',
                'itinerary.*.description_ar' => 'required_with:itinerary|string',
                'itinerary.*.description_en' => 'required_with:itinerary|string',
            ];
        }

        // PUT/PATCH
        return [
            'title_ar' => 'sometimes|required|string|max:255',
            'title_en' => 'sometimes|required|string|max:255',
            'slug' => ['sometimes', 'required', 'string', 'max:191', Rule::unique('packages', 'slug')->ignore($id)],
            'destination_id' => 'sometimes|required|exists:destinations,id',
            'duration_days' => 'sometimes|required|integer|min:1',
            'duration_nights' => 'sometimes|required|integer|min:0',
            'price_kwd' => 'sometimes|required|numeric|min:0',
            'price_usd' => 'nullable|numeric|min:0',
            'price_egp' => 'nullable|numeric|min:0',
            'b2b_discount_percent' => 'nullable|numeric|min:0|max:100',
            'rating' => 'nullable|numeric|min:0|max:5',
            'reviews_count' => 'nullable|integer|min:0',
            'badge_ar' => 'nullable|string|max:100',
            'badge_en' => 'nullable|string|max:100',
            'featured' => 'nullable|boolean',
            'cover_image' => 'sometimes|required|string|max:500',
            'gallery' => 'nullable|array',
            'overview_ar' => 'nullable|string',
            'overview_en' => 'nullable|string',
            'included' => 'nullable',
            'excluded' => 'nullable',
            'itinerary' => 'nullable|array',
            'itinerary.*.day' => 'required_with:itinerary|integer',
            'itinerary.*.title_ar' => 'required_with:itinerary|string|max:255',
            'itinerary.*.title_en' => 'required_with:itinerary|string|max:255',
            'itinerary.*.description_ar' => 'required_with:itinerary|string',
            'itinerary.*.description_en' => 'required_with:itinerary|string',
        ];
    }
}
