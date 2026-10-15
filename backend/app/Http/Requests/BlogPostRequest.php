<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class BlogPostRequest extends FormRequest
{
    /**
     * Defence in depth: the route already requires this permission (config/permissions.php).
     */
    public function authorize(): bool
    {
        return $this->user()?->can('blog.manage') ?? false;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $id = $this->route('id') ?? $this->route('blog_post');

        if ($this->isMethod('POST')) {
            return [
                'title_ar' => 'required|string|max:255',
                'title_en' => 'required|string|max:255',
                'slug' => 'nullable|string|max:191|unique:blog_posts,slug',
                'category_ar' => 'nullable|string|max:100',
                'category_en' => 'nullable|string|max:100',
                'author_name' => 'nullable|string|max:100',
                'read_time' => 'nullable|string|max:50',
                'cover_image' => 'required|string|max:500',
                'summary_ar' => 'nullable|string',
                'summary_en' => 'nullable|string',
                'content_ar' => 'nullable|string',
                'content_en' => 'nullable|string',
                'is_published' => 'nullable|boolean',
                'published_at' => 'nullable|date',
            ];
        }

        return [
            'title_ar' => 'sometimes|required|string|max:255',
            'title_en' => 'sometimes|required|string|max:255',
            'slug' => 'nullable|string|max:191|unique:blog_posts,slug,' . $id,
            'category_ar' => 'nullable|string|max:100',
            'category_en' => 'nullable|string|max:100',
            'author_name' => 'nullable|string|max:100',
            'read_time' => 'nullable|string|max:50',
            'cover_image' => 'sometimes|required|string|max:500',
            'summary_ar' => 'nullable|string',
            'summary_en' => 'nullable|string',
            'content_ar' => 'nullable|string',
            'content_en' => 'nullable|string',
            'is_published' => 'nullable|boolean',
            'published_at' => 'nullable|date',
        ];
    }
}
