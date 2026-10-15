<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class WalletAdjustmentRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Prepare inputs for validation.
     */
    protected function prepareForValidation(): void
    {
        if ($this->has('amount') && ! $this->has('amount_kwd')) {
            $this->merge(['amount_kwd' => $this->amount]);
        }
        if ($this->has('amount_kwd') && ! $this->has('amount')) {
            $this->merge(['amount' => $this->amount_kwd]);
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
            'amount_kwd' => 'required|numeric|min:0.001',
            'amount' => 'required|numeric|min:0.001',
            'type' => 'nullable|in:credit,debit',
            'description' => 'nullable|string|max:255',
            'reference_booking_id' => 'nullable|exists:bookings,id',
        ];
    }
}
