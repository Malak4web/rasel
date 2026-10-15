<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class PageSeoSettingRequest extends FormRequest
{
    /**
     * Defence in depth: the route already requires this permission (config/permissions.php).
     */
    public function authorize(): bool
    {
        return $this->user()?->can('seo.manage') ?? false;
    }

    /**
     * Prepare inputs for validation.
     */
    protected function prepareForValidation(): void
    {
        $merge = [];

        if ($this->has('title') && ! $this->has('meta_title')) {
            $merge['meta_title'] = $this->title;
        }

        if ($this->has('description') && ! $this->has('meta_description')) {
            $merge['meta_description'] = $this->description;
        }

        if ($this->has('keywords') && ! $this->has('meta_keywords')) {
            $merge['meta_keywords'] = $this->keywords;
        }

        if ($this->has('index') && ! $this->has('robots_index')) {
            $merge['robots_index'] = $this->index;
        }

        if (! empty($merge)) {
            $this->merge($merge);
        }
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'page_identifier' => 'nullable|string|max:100',
            'path' => 'nullable|string|max:255',
            'page_name_ar' => 'nullable|string|max:255',
            'meta_title' => 'required|string|max:255',
            'meta_description' => 'required|string',
            'meta_keywords' => 'nullable|string',
            'canonical_url' => 'nullable|string|max:500',
            'og_image' => 'nullable|string|max:500',
            'robots_index' => 'nullable|boolean',
            'changefreq' => 'nullable|string|max:50',
            'priority' => 'nullable|numeric|min:0.1|max:1.0',
            'extra_schema_json' => 'nullable|array',
            'extra_schema_json.robotsTxt' => 'nullable|string|max:5000',
        ];
    }
}
