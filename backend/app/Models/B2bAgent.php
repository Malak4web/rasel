<?php

namespace App\Models;

use App\Enums\AgentStatus;
use App\Exceptions\InsufficientWalletBalanceException;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class B2bAgent extends Model
{
    use HasFactory, SoftDeletes;

    /**
     * A removed agency keeps its ledger and bookings, but its logins stop working immediately.
     */
    protected static function booted(): void
    {
        static::deleted(function (B2bAgent $agent) {
            $agent->users()->each(fn (User $user) => $user->update(['active' => false]));
        });
    }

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
     * Credit funds to the wallet and record the ledger entry, under a row lock.
     */
    public function creditWallet(float $amount, string $description, ?int $referenceBookingId = null): WalletTransaction
    {
        return $this->applyWalletMovement('credit', $amount, $description, $referenceBookingId);
    }

    /**
     * Debit funds from the wallet and record the ledger entry, under a row lock.
     *
     * @throws InsufficientWalletBalanceException when the locked balance cannot cover the amount
     */
    public function debitWallet(float $amount, string $description, ?int $referenceBookingId = null): WalletTransaction
    {
        return $this->applyWalletMovement('debit', $amount, $description, $referenceBookingId);
    }

    /**
     * Re-read the balance with SELECT ... FOR UPDATE so concurrent movements serialize,
     * then write the new balance and its ledger row in the same transaction.
     */
    private function applyWalletMovement(string $type, float $amount, string $description, ?int $referenceBookingId): WalletTransaction
    {
        $amount = round($amount, 3);

        if ($amount <= 0) {
            throw new InvalidArgumentException('Wallet movement amount must be positive.');
        }

        return DB::transaction(function () use ($type, $amount, $description, $referenceBookingId) {
            $balance = round((float) static::withTrashed()->whereKey($this->getKey())->lockForUpdate()->value('wallet_balance_kwd'), 3);

            if ($type === 'debit' && $amount > $balance) {
                throw new InsufficientWalletBalanceException($balance, $amount);
            }

            $newBalance = round($type === 'debit' ? $balance - $amount : $balance + $amount, 3);

            $this->forceFill(['wallet_balance_kwd' => $newBalance])->save();

            return $this->walletTransactions()->create([
                'type' => $type,
                'amount_kwd' => $amount,
                'balance_after_kwd' => $newBalance,
                'description' => $description,
                'reference_booking_id' => $referenceBookingId,
            ]);
        });
    }

    /**
     * Stored as a code ("pending"); legacy Arabic labels are still accepted on write and normalized.
     */
    protected function status(): Attribute
    {
        return Attribute::make(
            get: fn (?string $value) => $value === null ? null : AgentStatus::from($value),
            set: fn (mixed $value) => $value instanceof AgentStatus ? $value->value : AgentStatus::from(AgentStatus::normalize($value))->value,
        );
    }
}
