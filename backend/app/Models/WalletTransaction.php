<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WalletTransaction extends Model
{
    use HasFactory;

    protected $fillable = [
        'b2b_agent_id',
        'type',
        'amount_kwd',
        'balance_after_kwd',
        'description',
        'reference_booking_id',
    ];

    protected function casts(): array
    {
        return [
            'amount_kwd' => 'decimal:3',
            'balance_after_kwd' => 'decimal:3',
        ];
    }

    public function b2bAgent(): BelongsTo
    {
        return $this->belongsTo(B2bAgent::class, 'b2b_agent_id')->withTrashed();
    }

    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class, 'reference_booking_id');
    }
}
