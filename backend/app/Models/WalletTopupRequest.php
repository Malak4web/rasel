<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WalletTopupRequest extends Model
{
    public const PENDING = 'pending';
    public const APPROVED = 'approved';
    public const REJECTED = 'rejected';

    protected $fillable = [
        'b2b_agent_id',
        'requested_by',
        'amount_kwd',
        'transfer_reference',
        'notes',
        'status',
        'reviewed_by',
        'reviewed_at',
        'review_note',
        'wallet_transaction_id',
    ];

    protected function casts(): array
    {
        return [
            'amount_kwd' => 'decimal:3',
            'reviewed_at' => 'datetime',
        ];
    }

    public function agent(): BelongsTo
    {
        return $this->belongsTo(B2bAgent::class, 'b2b_agent_id')->withTrashed();
    }

    public function walletTransaction(): BelongsTo
    {
        return $this->belongsTo(WalletTransaction::class);
    }

    public function toApiArray(): array
    {
        return [
            'id' => $this->id,
            'agent_code' => $this->agent?->agent_code,
            'company_name' => $this->agent?->company_name,
            'amount_kwd' => (float) $this->amount_kwd,
            'transfer_reference' => $this->transfer_reference,
            'notes' => $this->notes,
            'status' => $this->status,
            'review_note' => $this->review_note,
            'reviewed_at' => $this->reviewed_at?->toISOString(),
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
