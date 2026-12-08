<?php

namespace App\Http\Requests;

use App\Models\Destination;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class DestinationRequest extends FormRequest
{
    /**
     * Defence in depth: the route already requires this permission (config/permissions.php).
     */
    public function authorize(): bool
    {
        return $this->user()?->can('destinations.manage') ?? false;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $ref = $this->route('id') ?? $this->route('destination');
        $id = is_numeric($ref) ? (int) $ref : Destination::where('slug', $ref)->value('id');

        if ($this->isMethod('POST')) {
            return [
                'name_ar' => 'required|string|max:255',
                'name_en' => 'required|string|max:255',
                'slug' => 'nullable|string|max:191|unique:destinations,slug',
                'country_ar' => 'required|string|max:255',
                'country_en' => 'required|string|max:255',
                'title_ar' => 'nullable|string|max:255',
                'title_en' => 'nullable|string|max:255',
                'cover_image' => 'nullable|string|max:500',
                'description_ar' => 'nullable|string',
                'description_en' => 'nullable|string',
                'is_featured' => 'nullable|boolean',
                'packages_count' => 'nullable|integer',
            ];
        }

        // PUT/PATCH
        return [
            'name_ar' => 'sometimes|required|string|max:255',
            'name_en' => 'sometimes|required|string|max:255',
            'slug' => ['sometimes', 'required', 'string', 'max:191', Rule::unique('destinations', 'slug')->ignore($id)],
            'country_ar' => 'sometimes|required|string|max:255',
            'country_en' => 'sometimes|required|string|max:255',
            'title_ar' => 'nullable|string|max:255',
            'title_en' => 'nullable|string|max:255',
            'cover_image' => 'nullable|string|max:500',
            'description_ar' => 'nullable|string',
            'description_en' => 'nullable|string',
            'is_featured' => 'nullable|boolean',
            'packages_count' => 'nullable|integer',
        ];
    }
}
