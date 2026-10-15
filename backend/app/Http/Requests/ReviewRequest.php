<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ReviewRequest extends FormRequest
{
    /**
     * Anyone may submit a review (it waits for moderation); editing one requires reviews.manage.
     */
    public function authorize(): bool
    {
        return $this->isMethod('POST') || ($this->user()?->can('reviews.manage') ?? false);
    }

    /**
     * Prepare inputs for validation.
     */
    protected function prepareForValidation(): void
    {
        $merge = [];

        if ($this->has('name') && ! $this->has('customer_name')) {
            $merge['customer_name'] = $this->name;
        }

        if ($this->has('trip') && ! $this->has('trip_title')) {
            $merge['trip_title'] = $this->trip;
        }

        if ($this->has('role') && ! $this->has('role_title')) {
            $merge['role_title'] = $this->role;
        }

        if ($this->has('comment') && is_string($this->comment) && ! $this->has('comment_ar')) {
            $merge['comment_ar'] = $this->comment;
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
        if ($this->isMethod('POST')) {
            return [
                'customer_name' => 'required|string|max:255',
                'country' => 'nullable|string|max:100',
                'role_title' => 'nullable|string|max:100',
                'rating' => 'required|integer|min:1|max:5',
                'comment_ar' => 'required|string',
                'comment_en' => 'nullable|string',
                'trip_title' => 'nullable|string|max:255',
                'avatar' => 'nullable|string|max:500',
                'is_approved' => 'nullable|boolean',
                'is_featured' => 'nullable|boolean',
            ];
        }

        return [
            'customer_name' => 'sometimes|required|string|max:255',
            'country' => 'nullable|string|max:100',
            'role_title' => 'nullable|string|max:100',
            'rating' => 'sometimes|required|integer|min:1|max:5',
            'comment_ar' => 'sometimes|required|string',
            'comment_en' => 'nullable|string',
            'trip_title' => 'nullable|string|max:255',
            'avatar' => 'nullable|string|max:500',
            'is_approved' => 'nullable|boolean',
            'is_featured' => 'nullable|boolean',
        ];
    }
}
