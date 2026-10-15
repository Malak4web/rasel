<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class B2bAgentResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'agent_code' => $this->agent_code,
            'agentCode' => $this->agent_code,
            'company_name' => $this->company_name,
            'companyName' => $this->company_name,
            'contact_person' => $this->contact_person,
            'contactPerson' => $this->contact_person,
            'email' => $this->email,
            'phone' => $this->phone,
            'country' => $this->country,
            'city' => $this->city,
            'license_number' => $this->license_number,
            'licenseNumber' => $this->license_number,
            'cr_number' => $this->cr_number,
            'crNumber' => $this->cr_number,
            'tier' => $this->tier,
            'commission_rate' => (float) $this->commission_rate,
            'commissionRate' => (float) $this->commission_rate,
            'wallet_balance_kwd' => (float) $this->wallet_balance_kwd,
            'walletBalanceKWD' => (float) $this->wallet_balance_kwd,
            'total_bookings' => (int) $this->total_bookings,
            'totalBookings' => (int) $this->total_bookings,
            'total_revenue_kwd' => (float) $this->total_revenue_kwd,
            'totalRevenueKWD' => (float) $this->total_revenue_kwd,
            // Language-neutral code ("confirmed"); the label is for display only.
            'status' => $this->status?->value,
            'status_label' => $this->status ? ['ar' => $this->status->label('ar'), 'en' => $this->status->label('en')] : null,
            'wallet_transactions' => WalletTransactionResource::collection($this->whenLoaded('walletTransactions')),
            'walletTransactions' => WalletTransactionResource::collection($this->whenLoaded('walletTransactions')),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
