<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class RoleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('users.manage') ?? false;
    }

    protected function prepareForValidation(): void
    {
        $merge = [];

        if ($this->has('nameAr') && ! $this->has('name_ar')) {
            $merge['name_ar'] = $this->nameAr;
        }
        if ($this->has('nameEn') && ! $this->has('name_en')) {
            $merge['name_en'] = $this->nameEn;
        }
        if ($this->has('descriptionAr') && ! $this->has('description_ar')) {
            $merge['description_ar'] = $this->descriptionAr;
        }
        if ($this->has('descriptionEn') && ! $this->has('description_en')) {
            $merge['description_en'] = $this->descriptionEn;
        }
        if ($this->has('badgeColor') && ! $this->has('badge_color')) {
            $merge['badge_color'] = $this->badgeColor;
        }

        // Normalize slug on create (or auto-generate from name_en).
        if ($this->isMethod('POST')) {
            $rawSlug = $this->input('slug') ?: ($merge['name_en'] ?? $this->input('name_en') ?? '');
            if ($rawSlug !== '') {
                $merge['slug'] = Str::slug((string) $rawSlug, '_');
            }
        } elseif ($this->filled('slug')) {
            $merge['slug'] = Str::slug((string) $this->input('slug'), '_');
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
        $allowedPermissions = config('permissions.all', []);
        $allowedColors = ['slate', 'amber', 'emerald', 'blue', 'purple', 'rose'];

        if ($this->isMethod('POST')) {
            return [
                'slug' => ['required', 'string', 'max:64', 'regex:/^[a-z0-9_]+$/', 'unique:roles,slug'],
                'name_ar' => 'required|string|max:120',
                'name_en' => 'required|string|max:120',
                'description_ar' => 'nullable|string|max:255',
                'description_en' => 'nullable|string|max:255',
                'badge_color' => ['nullable', 'string', Rule::in($allowedColors)],
                'permissions' => 'required|array',
                'permissions.*' => ['string', Rule::in($allowedPermissions)],
            ];
        }

        return [
            'slug' => ['sometimes', 'required', 'string', 'max:64', 'regex:/^[a-z0-9_]+$/', Rule::unique('roles', 'slug')->ignore($id)],
            'name_ar' => 'sometimes|required|string|max:120',
            'name_en' => 'sometimes|required|string|max:120',
            'description_ar' => 'nullable|string|max:255',
            'description_en' => 'nullable|string|max:255',
            'badge_color' => ['nullable', 'string', Rule::in($allowedColors)],
            'permissions' => 'sometimes|required|array',
            'permissions.*' => ['string', Rule::in($allowedPermissions)],
        ];
    }
}
