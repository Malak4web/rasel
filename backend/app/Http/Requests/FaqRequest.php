<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class FaqRequest extends FormRequest
{
    /**
     * Defence in depth: the route already requires this permission (config/permissions.php).
     */
    public function authorize(): bool
    {
        return $this->user()?->can('faq.manage') ?? false;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        if ($this->isMethod('POST')) {
            return [
                'category_ar' => 'required|string|max:100',
                'category_en' => 'nullable|string|max:100',
                'question_ar' => 'required|string',
                'question_en' => 'nullable|string',
                'answer_ar' => 'required|string',
                'answer_en' => 'nullable|string',
                'sort_order' => 'nullable|integer',
                'is_active' => 'nullable|boolean',
            ];
        }

        return [
            'category_ar' => 'sometimes|required|string|max:100',
            'category_en' => 'nullable|string|max:100',
            'question_ar' => 'sometimes|required|string',
            'question_en' => 'nullable|string',
            'answer_ar' => 'sometimes|required|string',
            'answer_en' => 'nullable|string',
            'sort_order' => 'nullable|integer',
            'is_active' => 'nullable|boolean',
        ];
    }
}
