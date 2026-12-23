<?php

namespace App\Http\Requests;

use App\Enums\AgentStatus;
use App\Models\B2bAgent;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class B2bAgentRequest extends FormRequest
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
        $merge = [];

        if ($this->has('companyName') && ! $this->has('company_name')) {
            $merge['company_name'] = $this->companyName;
        }

        if ($this->has('contactPerson') && ! $this->has('contact_person')) {
            $merge['contact_person'] = $this->contactPerson;
        }

        if ($this->has('licenseNumber') && ! $this->has('license_number')) {
            $merge['license_number'] = $this->licenseNumber;
        }

        if ($this->has('crNumber') && ! $this->has('cr_number')) {
            $merge['cr_number'] = $this->crNumber;
        }

        if ($this->has('commissionRate') && ! $this->has('commission_rate')) {
            $merge['commission_rate'] = $this->commissionRate;
        }

        if ($this->has('status')) {
            $merge['status'] = AgentStatus::normalize($this->input('status'));
        }

        if (! empty($merge)) {
            $this->merge($merge);
        }
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        // The route accepts a numeric id or an agent code (AGT-901); the unique rule needs the numeric id.
        $ref = $this->route('id') ?? $this->route('b2b_agent');
        $id = is_numeric($ref) ? (int) $ref : B2bAgent::withTrashed()->where('agent_code', $ref)->value('id');

        if ($this->isMethod('POST')) {
            return [
                'agent_code' => 'nullable|string|max:50|unique:b2b_agents,agent_code',
                'company_name' => 'required|string|max:255',
                'contact_person' => 'required|string|max:255',
                'email' => [
                    'required',
                    'email',
                    'max:191',
                    'unique:b2b_agents,email',
                    Rule::when($this->filled('login_password'), 'unique:users,email'),
                ],
                'phone' => 'required|string|max:50',
                'country' => 'nullable|string|max:100',
                'city' => 'nullable|string|max:100',
                'license_number' => 'nullable|string|max:100',
                'cr_number' => 'nullable|string|max:100',
                'tier' => 'nullable|string|max:100',
                'commission_rate' => 'sometimes|required|numeric|min:0|max:60',
                'wallet_balance_kwd' => 'nullable|numeric|min:0',
                'status' => ['sometimes', 'required', Rule::enum(AgentStatus::class)],
                'login_password' => ['nullable', 'string', Password::min(8)->letters()->numbers()],
            ];
        }

        return [
            'company_name' => 'sometimes|required|string|max:255',
            'contact_person' => 'sometimes|required|string|max:255',
            'email' => ['nullable', 'email', 'max:191', Rule::unique('b2b_agents', 'email')->ignore($id)],
            'phone' => 'sometimes|required|string|max:50',
            'country' => 'nullable|string|max:100',
            'city' => 'nullable|string|max:100',
            'license_number' => 'nullable|string|max:100',
            'cr_number' => 'nullable|string|max:100',
            'tier' => 'nullable|string|max:100',
            'commission_rate' => 'sometimes|required|numeric|min:0|max:60',
            // wallet_balance_kwd is intentionally absent: balances change only through ledger entries (adjustWallet).
            'status' => ['sometimes', 'required', Rule::enum(AgentStatus::class)],
        ];
    }
}
