<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class B2bTierRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('b2b.manage') ?? false;
    }

    protected function prepareForValidation(): void
    {
        $merge = [];

        if ($this->has('labelAr') && ! $this->has('label_ar')) {
            $merge['label_ar'] = $this->labelAr;
        }
        if ($this->has('labelEn') && ! $this->has('label_en')) {
            $merge['label_en'] = $this->labelEn;
        }
        if ($this->has('commissionRate') && ! $this->has('commission_rate')) {
            $merge['commission_rate'] = $this->commissionRate;
        }
        if ($this->has('badgeColor') && ! $this->has('badge_color')) {
            $merge['badge_color'] = $this->badgeColor;
        }
        if ($this->has('descriptionAr') && ! $this->has('description_ar')) {
            $merge['description_ar'] = $this->descriptionAr;
        }
        if ($this->has('descriptionEn') && ! $this->has('description_en')) {
            $merge['description_en'] = $this->descriptionEn;
        }
        if ($this->has('sortOrder') && ! $this->has('sort_order')) {
            $merge['sort_order'] = $this->sortOrder;
        }

        // Default `name` to `label_en` (or `label_ar`) when not explicitly supplied on create.
        if (! $this->filled('name') && ($merge['label_en'] ?? $this->input('label_en') ?? $merge['label_ar'] ?? $this->input('label_ar'))) {
            $merge['name'] = trim((string) ($merge['label_en'] ?? $this->input('label_en') ?? $merge['label_ar'] ?? $this->input('label_ar')));
        }

        if (! empty($merge)) {
            $this->merge($merge);
        }
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $id = $this->route('id');
        $allowedColors = ['amber', 'slate', 'emerald', 'purple', 'blue', 'rose'];

        if ($this->isMethod('POST')) {
            return [
                'name' => 'required|string|max:100|unique:b2b_tiers,name',
                'label_ar' => 'required|string|max:100',
                'label_en' => 'required|string|max:100',
                'commission_rate' => 'required|numeric|min:0|max:60',
                'badge_color' => ['nullable', 'string', Rule::in($allowedColors)],
                'description_ar' => 'nullable|string|max:255',
                'description_en' => 'nullable|string|max:255',
                'sort_order' => 'nullable|integer|min:0|max:9999',
                'active' => 'sometimes|boolean',
            ];
        }

        return [
            'name' => ['sometimes', 'required', 'string', 'max:100', Rule::unique('b2b_tiers', 'name')->ignore($id)],
            'label_ar' => 'sometimes|required|string|max:100',
            'label_en' => 'sometimes|required|string|max:100',
            'commission_rate' => 'sometimes|required|numeric|min:0|max:60',
            'badge_color' => ['nullable', 'string', Rule::in($allowedColors)],
            'description_ar' => 'nullable|string|max:255',
            'description_en' => 'nullable|string|max:255',
            'sort_order' => 'nullable|integer|min:0|max:9999',
            'active' => 'sometimes|boolean',
        ];
    }
}
