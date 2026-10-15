<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BookingResource extends JsonResource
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
            'booking_code' => $this->booking_code,
            'bookingCode' => $this->booking_code,
            'package_id' => $this->package_id,
            'packageId' => $this->package_id,
            'package_name' => $this->package_name,
            'packageName' => $this->package_name,
            'customer_name' => $this->customer_name,
            'customerName' => $this->customer_name,
            'customer_email' => $this->customer_email,
            'customerEmail' => $this->customer_email,
            'customer_phone' => $this->customer_phone,
            'customerPhone' => $this->customer_phone,
            'guests_count' => (int) $this->guests_count,
            'guestsCount' => (int) $this->guests_count,
            'travel_date' => $this->travel_date ? (is_string($this->travel_date) ? $this->travel_date : $this->travel_date->format('Y-m-d')) : null,
            'travelDate' => $this->travel_date ? (is_string($this->travel_date) ? $this->travel_date : $this->travel_date->format('Y-m-d')) : null,
            'total_price_kwd' => (float) $this->total_price_kwd,
            'totalPriceKWD' => (float) $this->total_price_kwd,
            'net_price_kwd' => (float) ($this->net_price_kwd ?? $this->total_price_kwd),
            'netPriceKWD' => (float) ($this->net_price_kwd ?? $this->total_price_kwd),
            'agent_profit_kwd' => (float) ($this->agent_profit_kwd ?? 0),
            'agentProfitKWD' => (float) ($this->agent_profit_kwd ?? 0),
            // Language-neutral code ("confirmed"); the label is for display only.
            'status' => $this->status?->value,
            'status_label' => $this->status ? ['ar' => $this->status->label('ar'), 'en' => $this->status->label('en')] : null,
            'payment_status' => $this->payment_status,
            'paymentStatus' => $this->payment_status,
            'payment_method' => $this->payment_method,
            'paymentMethod' => $this->payment_method,
            'notes' => $this->notes,
            'is_b2b' => (bool) $this->is_b2b,
            'isB2B' => (bool) $this->is_b2b,
            'b2b_agent_id' => $this->b2b_agent_id,
            // The real code from b2b_agents (it was computed as AGT-(900+id), which drifts from agent_code).
            'agentId' => $this->relationLoaded('b2bAgent') ? $this->b2bAgent?->agent_code : null,
            'user_id' => $this->user_id,
            'package' => new PackageResource($this->whenLoaded('package')),
            'b2b_agent' => new B2bAgentResource($this->whenLoaded('b2bAgent')),
            'wallet_transaction' => new WalletTransactionResource($this->whenLoaded('walletTransaction')),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
