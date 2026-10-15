<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class B2bAgent extends Model
{
    use HasFactory;

    protected $table = 'b2b_agents';

    protected $fillable = [
        'agent_code',
        'company_name',
        'contact_person',
        'email',
        'phone',
        'country',
        'city',
        'license_number',
        'cr_number',
        'tier',
        'commission_rate',
        'wallet_balance_kwd',
        'total_bookings',
        'total_revenue_kwd',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'commission_rate' => 'decimal:2',
            'wallet_balance_kwd' => 'decimal:3',
            'total_bookings' => 'integer',
            'total_revenue_kwd' => 'decimal:3',
        ];
    }

    public function users(): HasMany
    {
        return $this->hasMany(User::class, 'agent_id');
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class, 'b2b_agent_id');
    }

    public function walletTransactions(): HasMany
    {
        return $this->hasMany(WalletTransaction::class, 'b2b_agent_id');
    }

    /**
     * Credit funds to wallet and create transaction record.
     */
    public function creditWallet(float $amount, string $description, ?int $referenceBookingId = null): WalletTransaction
    {
        $newBalance = (float) $this->wallet_balance_kwd + $amount;
        $this->update(['wallet_balance_kwd' => $newBalance]);

        return $this->walletTransactions()->create([
            'type' => 'credit',
            'amount_kwd' => $amount,
            'balance_after_kwd' => $newBalance,
            'description' => $description,
            'reference_booking_id' => $referenceBookingId,
        ]);
    }

    /**
     * Debit funds from wallet and create transaction record.
     */
    public function debitWallet(float $amount, string $description, ?int $referenceBookingId = null): WalletTransaction
    {
        $newBalance = max(0, (float) $this->wallet_balance_kwd - $amount);
        $this->update(['wallet_balance_kwd' => $newBalance]);

        return $this->walletTransactions()->create([
            'type' => 'debit',
            'amount_kwd' => $amount,
            'balance_after_kwd' => $newBalance,
            'description' => $description,
            'reference_booking_id' => $referenceBookingId,
        ]);
    }
}
