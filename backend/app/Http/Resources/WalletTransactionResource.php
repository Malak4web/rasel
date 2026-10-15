<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class WalletTransactionResource extends JsonResource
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
            'b2b_agent_id' => $this->b2b_agent_id,
            'type' => $this->type,
            'amount_kwd' => (float) $this->amount_kwd,
            'amount' => (float) $this->amount_kwd,
            'balance_after_kwd' => (float) $this->balance_after_kwd,
            'balance_after' => (float) $this->balance_after_kwd,
            'description' => $this->description,
            'reference_booking_id' => $this->reference_booking_id,
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
