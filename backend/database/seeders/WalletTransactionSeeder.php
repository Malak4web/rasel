<?php

namespace Database\Seeders;

use App\Models\B2bAgent;
use App\Models\Booking;
use App\Models\WalletTransaction;
use Illuminate\Database\Seeder;

class WalletTransactionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $agent901 = B2bAgent::where('agent_code', 'AGT-901')->first();
        $agent902 = B2bAgent::where('agent_code', 'AGT-902')->first();
        $agent904 = B2bAgent::where('agent_code', 'AGT-904')->first();
        $agent905 = B2bAgent::where('agent_code', 'AGT-905')->first();

        $bookingB2B8801 = Booking::where('booking_code', 'B2B-8801')->first();

        // Initial credit transactions
        if ($agent901) {
            WalletTransaction::firstOrCreate(
                [
                    'b2b_agent_id' => $agent901->id,
                    'description' => 'شحن رصيد افتتاحي معتمد للمحفظة - وكالة الأفق',
                ],
                [
                    'type' => 'credit',
                    'amount_kwd' => 1943.000,
                    'balance_after_kwd' => 1943.000,
                    'reference_booking_id' => null,
                ]
            );

            // Deduct for booking B2B-8801
            if ($bookingB2B8801) {
                WalletTransaction::firstOrCreate(
                    [
                        'b2b_agent_id' => $agent901->id,
                        'reference_booking_id' => $bookingB2B8801->id,
                    ],
                    [
                        'type' => 'debit',
                        'amount_kwd' => 493.000,
                        'balance_after_kwd' => 1450.000,
                        'description' => 'سداد حجز رحلة شرم الشيخ (B2B-8801) من المحفظة',
                    ]
                );
            }
        }

        if ($agent902) {
            WalletTransaction::firstOrCreate(
                [
                    'b2b_agent_id' => $agent902->id,
                    'description' => 'إيداع بنكي - تحويل مصرفي معتمد (مسار العالم)',
                ],
                [
                    'type' => 'credit',
                    'amount_kwd' => 820.000,
                    'balance_after_kwd' => 820.000,
                    'reference_booking_id' => null,
                ]
            );
        }

        if ($agent904) {
            WalletTransaction::firstOrCreate(
                [
                    'b2b_agent_id' => $agent904->id,
                    'description' => 'شحن رصيد VIP سنوي - مجموعة الفهد',
                ],
                [
                    'type' => 'credit',
                    'amount_kwd' => 3200.000,
                    'balance_after_kwd' => 3200.000,
                    'reference_booking_id' => null,
                ]
            );
        }

        if ($agent905) {
            WalletTransaction::firstOrCreate(
                [
                    'b2b_agent_id' => $agent905->id,
                    'description' => 'رصيد افتتاحي متبقي - شركة النورس',
                ],
                [
                    'type' => 'credit',
                    'amount_kwd' => 120.000,
                    'balance_after_kwd' => 120.000,
                    'reference_booking_id' => null,
                ]
            );
        }
    }
}
