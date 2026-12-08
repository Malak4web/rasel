<?php

namespace App\Models;

use App\Enums\BookingStatus;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use RuntimeException;

class Booking extends Model
{
    use HasFactory, SoftDeletes;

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
        return $this->belongsTo(B2bAgent::class, 'b2b_agent_id')->withTrashed();
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /**
     * The wallet debit that paid for this booking (if it was paid from an agency wallet).
     */
    public function walletTransaction(): HasOne
    {
        return $this->hasOne(WalletTransaction::class, 'reference_booking_id')->where('type', 'debit');
    }

    /**
     * The credit that gave the wallet payment back, once the booking was cancelled or removed.
     * Scoped to refund entries so a manual wallet credit referencing this booking cannot block a real refund.
     */
    public function refundTransaction(): HasOne
    {
        return $this->hasOne(WalletTransaction::class, 'reference_booking_id')
            ->where('type', 'credit')
            ->where('description', 'like', 'استرداد حجز %');
    }

    /**
     * Give a wallet payment back to the agency, at most once per booking.
     * Returns the refund ledger entry, or null when nothing was paid from a wallet or it was already refunded.
     */
    public function refundWalletPayment(string $reason): ?WalletTransaction
    {
        return DB::transaction(function () use ($reason) {
            // Locking the booking row serialises concurrent cancel/delete requests for the same booking.
            $locked = static::withTrashed()->whereKey($this->getKey())->lockForUpdate()->first();

            $debit = $locked?->walletTransaction()->first();
            if (! $debit || $locked->refundTransaction()->exists()) {
                return null;
            }

            $agent = B2bAgent::withTrashed()->findOrFail($debit->b2b_agent_id);

            return $agent->creditWallet(
                (float) $debit->amount_kwd,
                "استرداد حجز {$locked->booking_code} - {$reason}",
                $locked->id
            );
        });
    }

    /**
     * Generate a unique booking code such as "INQ-7K3P9QXZ" (36^8 combinations per prefix).
     * Retries are bounded so a pathological collision run fails loudly instead of looping forever.
     */
    public static function generateCode(string $prefix, int $maxAttempts = 10): string
    {
        for ($attempt = 0; $attempt < $maxAttempts; $attempt++) {
            $code = $prefix.strtoupper(Str::random(8));

            if (! static::withTrashed()->where('booking_code', $code)->exists()) {
                return $code;
            }
        }

        throw new RuntimeException("Unable to generate a unique booking code after {$maxAttempts} attempts.");
    }

    /**
     * Stored as a code ("pending"); legacy Arabic labels are still accepted on write and normalized.
     */
    protected function status(): Attribute
    {
        return Attribute::make(
            get: fn (?string $value) => $value === null ? null : BookingStatus::from($value),
            set: fn (mixed $value) => $value instanceof BookingStatus ? $value->value : BookingStatus::from(BookingStatus::normalize($value))->value,
        );
    }
}
