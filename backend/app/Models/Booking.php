<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Booking extends Model
{
    use HasFactory;

    protected $fillable = [
        'booking_code',
        'package_id',
        'package_name',
        'customer_name',
        'customer_email',
        'customer_phone',
        'guests_count',
        'travel_date',
        'total_price_kwd',
        'net_price_kwd',
        'agent_profit_kwd',
        'status',
        'payment_status',
        'payment_method',
        'notes',
        'is_b2b',
        'b2b_agent_id',
        'user_id',
    ];

    protected function casts(): array
    {
        return [
            'guests_count' => 'integer',
            'travel_date' => 'date',
            'total_price_kwd' => 'decimal:3',
            'net_price_kwd' => 'decimal:3',
            'agent_profit_kwd' => 'decimal:3',
            'is_b2b' => 'boolean',
        ];
    }

    public function package(): BelongsTo
    {
        return $this->belongsTo(Package::class, 'package_id');
    }

    public function b2bAgent(): BelongsTo
    {
        return $this->belongsTo(B2bAgent::class, 'b2b_agent_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function walletTransaction(): HasOne
    {
        return $this->hasOne(WalletTransaction::class, 'reference_booking_id');
    }
}
