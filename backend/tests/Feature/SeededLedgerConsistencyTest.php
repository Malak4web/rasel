<?php

namespace Tests\Feature;

use App\Models\B2bAgent;
use App\Models\Booking;
use Database\Seeders\DatabaseSeeder;
use Tests\TestCase;

/**
 * FIN-11: after db:seed every agency's balance equals its ledger, and every wallet-paid booking has a debit.
 */
class SeededLedgerConsistencyTest extends TestCase
{
    private function assertLedgerMatchesBalances(): void
    {
        foreach (B2bAgent::with('walletTransactions')->get() as $agent) {
            $credits = (float) $agent->walletTransactions->where('type', 'credit')->sum('amount_kwd');
            $debits = (float) $agent->walletTransactions->where('type', 'debit')->sum('amount_kwd');

            $this->assertEqualsWithDelta(
                $credits - $debits,
                (float) $agent->wallet_balance_kwd,
                0.0005,
                "{$agent->agent_code}: balance does not match its ledger"
            );

            $last = $agent->walletTransactions->sortBy('id')->last();
            if ($last) {
                $this->assertEqualsWithDelta((float) $agent->wallet_balance_kwd, (float) $last->balance_after_kwd, 0.0005, "{$agent->agent_code}: last balance_after is wrong");
            }
        }
    }

    public function test_every_seeded_balance_equals_its_ledger(): void
    {
        $this->assertLedgerMatchesBalances();
    }

    public function test_every_wallet_paid_booking_has_a_matching_debit(): void
    {
        $paid = Booking::where('payment_method', 'wallet')->where('payment_status', 'مدفوع من المحفظة')->with('walletTransaction')->get();
        $this->assertNotEmpty($paid);

        foreach ($paid as $booking) {
            $this->assertNotNull($booking->walletTransaction, "{$booking->booking_code} has no wallet debit");
            $this->assertEqualsWithDelta((float) $booking->net_price_kwd, (float) $booking->walletTransaction->amount_kwd, 0.0005);
        }
    }

    public function test_demo_balances_are_unchanged_for_the_ui(): void
    {
        $this->assertEqualsWithDelta(1450, (float) B2bAgent::where('agent_code', 'AGT-901')->value('wallet_balance_kwd'), 0.0005);
        $this->assertEqualsWithDelta(820, (float) B2bAgent::where('agent_code', 'AGT-902')->value('wallet_balance_kwd'), 0.0005);
    }

    public function test_running_the_seeder_again_keeps_the_ledger_consistent(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->assertLedgerMatchesBalances();
    }
}
