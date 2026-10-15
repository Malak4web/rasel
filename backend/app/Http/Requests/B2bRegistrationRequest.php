<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

/**
 * Public self-registration of a travel agency. Only identity fields are accepted:
 * status, tier, commission and wallet balance are always server defaults.
 */
class B2bRegistrationRequest extends FormRequest
{
    /**
     * Public self-registration; only identity fields are accepted (see rules()).
     */
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $aliases = [
            'companyName' => 'company_name',
            'contactPerson' => 'contact_person',
            'licenseNumber' => 'license_number',
            'crNumber' => 'cr_number',
            'passwordConfirmation' => 'password_confirmation',
        ];

        $merge = [];
        foreach ($aliases as $camel => $snake) {
            if ($this->has($camel) && ! $this->has($snake)) {
                $merge[$snake] = $this->input($camel);
            }
        }

        if ($merge) {
            $this->merge($merge);
        }
    }

    public function rules(): array
    {
        return [
            'company_name' => 'required|string|max:255',
            'contact_person' => 'required|string|max:255',
            'email' => 'required|email|max:191|unique:b2b_agents,email|unique:users,email',
            'phone' => 'required|string|max:50',
            'country' => 'nullable|string|max:100',
            'city' => 'nullable|string|max:100',
            'license_number' => 'nullable|string|max:100',
            'cr_number' => 'nullable|string|max:100',
            'password' => ['required', 'string', 'confirmed', Password::min(8)->letters()->numbers()],
            // Commercial registration / tourism licence scans (optional)
            'documents' => 'nullable|array|max:3',
            'documents.*' => 'file|mimes:pdf,jpg,jpeg,png|max:10240',
        ];
    }
}
