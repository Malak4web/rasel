<?php

namespace App\Http\Requests;

use App\Enums\BookingStatus;
use App\Models\Package;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class BookingRequest extends FormRequest
{
    /**
     * Public inquiries are allowed; who may set what is decided in BookingController::store.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Prepare inputs for validation (handling camelCase inputs).
     */
    protected function prepareForValidation(): void
    {
        $merge = [];

        if ($this->has('customerName') && ! $this->has('customer_name')) {
            $merge['customer_name'] = $this->customerName;
        }

        if ($this->has('leadPassenger') && ! $this->has('customer_name')) {
            $merge['customer_name'] = $this->leadPassenger;
        }

        if ($this->has('customerPhone') && ! $this->has('customer_phone')) {
            $merge['customer_phone'] = $this->customerPhone;
        }

        if ($this->has('phone') && ! $this->has('customer_phone')) {
            $merge['customer_phone'] = $this->phone;
        }

        if ($this->has('customerEmail') && ! $this->has('customer_email')) {
            $merge['customer_email'] = $this->customerEmail;
        }

        if ($this->has('email') && ! $this->has('customer_email')) {
            $merge['customer_email'] = $this->email;
        }

        if ($this->has('packageId') && ! $this->has('package_id')) {
            $merge['package_id'] = $this->packageId;
        }

        if ($this->has('guestsCount') && ! $this->has('guests_count')) {
            $merge['guests_count'] = $this->guestsCount;
        }

        if ($this->has('passengersCount') && ! $this->has('guests_count')) {
            $merge['guests_count'] = $this->passengersCount;
        }

        if ($this->has('travelersCount') && ! $this->has('guests_count')) {
            $merge['guests_count'] = $this->travelersCount;
        }

        if ($this->has('travelDate') && ! $this->has('travel_date')) {
            $merge['travel_date'] = $this->travelDate;
        }

        if ($this->has('totalPriceKWD') && ! $this->has('total_price_kwd')) {
            $merge['total_price_kwd'] = $this->totalPriceKWD;
        }

        if ($this->has('regularTotalKWD') && ! $this->has('total_price_kwd')) {
            $merge['total_price_kwd'] = $this->regularTotalKWD;
        }

        if ($this->has('paymentMethod') && ! $this->has('payment_method')) {
            $merge['payment_method'] = $this->paymentMethod;
        }

        if ($this->has('isB2B') && ! $this->has('is_b2b')) {
            $merge['is_b2b'] = $this->isB2B;
        }

        // The storefront identifies packages by slug; resolve it so pricing can use the catalog row.
        $packageRef = $merge['package_id'] ?? $this->input('package_id');
        if (is_string($packageRef) && $packageRef !== '' && ! ctype_digit($packageRef)) {
            $merge['package_id'] = Package::where('slug', $packageRef)->value('id') ?? $packageRef;
        }

        if ($this->has('status')) {
            $merge['status'] = BookingStatus::normalize($this->input('status'));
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
        if ($this->isMethod('POST')) {
            return [
                'package_id' => 'nullable|exists:packages,id',
                'package_name' => 'nullable|string|max:255',
                'customer_name' => 'required|string|max:255',
                'customer_email' => 'nullable|email|max:191',
                'customer_phone' => 'required|string|max:50',
                'guests_count' => 'nullable|integer|min:1',
                'travel_date' => 'nullable|date',
                'total_price_kwd' => 'nullable|numeric|min:0',
                'payment_method' => 'nullable|string|in:wallet,bank_transfer,inquiry,cash,card',
                'notes' => 'nullable|string',
                'is_b2b' => 'nullable|boolean',
                'b2b_agent_id' => ['nullable', Rule::exists('b2b_agents', 'id')->whereNull('deleted_at')],
                'status' => ['nullable', Rule::enum(BookingStatus::class)],
                'payment_status' => 'nullable|string|max:100',
            ];
        }

        return [
            'status' => ['sometimes', Rule::enum(BookingStatus::class)],
            'notes' => 'nullable|string',
            'payment_status' => 'nullable|string|max:100',
            'net_price_kwd' => 'nullable|numeric|min:0',
            'agent_profit_kwd' => 'nullable|numeric|min:0',
        ];
    }
}
