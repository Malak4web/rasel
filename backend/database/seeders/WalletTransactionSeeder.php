<?php

namespace Database\Seeders;

use App\Models\B2bAgent;
use App\Models\Booking;
use Illuminate\Database\Seeder;

/**
 * Builds every demo wallet from ledger entries, so that for each agency
 * wallet_balance_kwd == sum(credits) - sum(debits) and every wallet-paid booking has its debit.
 */
class WalletTransactionSeeder extends Seeder
{
    /**
     * Demo balance each agency should end up with, after its wallet-paid bookings are debited.
     */
    private const TARGET_BALANCES = [
        'AGT-901' => 1450.000,
        'AGT-902' => 820.000,
        'AGT-903' => 0.000,
        'AGT-904' => 3200.000,
        'AGT-905' => 120.000,
    ];

    private const OPENING_DESCRIPTIONS = [
        'AGT-901' => 'شحن رصيد افتتاحي معتمد للمحفظة - وكالة الأفق',
        'AGT-902' => 'إيداع بنكي - تحويل مصرفي معتمد (مسار العالم)',
        'AGT-904' => 'شحن رصيد VIP سنوي - مجموعة الفهد',
        'AGT-905' => 'رصيد افتتاحي متبقي - شركة النورس',
    ];

    public function run(): void
    {
        foreach (self::TARGET_BALANCES as $code => $target) {
            $agent = B2bAgent::where('agent_code', $code)->first();

            // Re-running the seeder must not duplicate an existing ledger.
            if (! $agent || $agent->walletTransactions()->exists()) {
                continue;
            }

            $walletBookings = Booking::where('b2b_agent_id', $agent->id)
                ->where('payment_method', 'wallet')
                ->where('payment_status', 'مدفوع من المحفظة')
                ->orderBy('id')
                ->get();

            $opening = round($target + (float) $walletBookings->sum('net_price_kwd'), 3);

            if ($opening > 0) {
                $agent->creditWallet($opening, self::OPENING_DESCRIPTIONS[$code] ?? 'رصيد افتتاحي');
            }

            foreach ($walletBookings as $booking) {
                $agent->debitWallet(
                    (float) $booking->net_price_kwd,
                    "سداد حجز {$booking->package_name} ({$booking->booking_code}) من المحفظة",
                    $booking->id
                );
            }
        }
    }
}
