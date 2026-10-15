<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class WalletAdjustmentRequest extends FormRequest
{
    /**
     * Defence in depth: the route already requires this permission (config/permissions.php).
     */
    public function authorize(): bool
    {
        return $this->user()?->can('b2b.manage') ?? false;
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
