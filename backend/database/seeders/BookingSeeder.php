<?php

namespace Database\Seeders;

use App\Models\B2bAgent;
use App\Models\Booking;
use App\Models\Package;
use App\Models\User;
use Illuminate\Database\Seeder;

class BookingSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $sharm = Package::where('slug', 'sharm-el-sheikh-luxury')->first();
        $istanbul = Package::where('slug', 'istanbul-bosphorus-charm')->first();
        $luxor = Package::where('slug', 'luxor-aswan-nile-cruise')->first();
        $georgia = Package::where('slug', 'georgia-tbilisi-kazbegi')->first();

        $agent901 = B2bAgent::where('agent_code', 'AGT-901')->first();
        $agent902 = B2bAgent::where('agent_code', 'AGT-902')->first();

        $customerUser = User::where('email', 'client@alofoktravel.com')->first()
            ?? User::where('email', 'customer@raseel.com')->first();

        $bookings = [
            // Public Inquiries
            [
                'booking_code' => 'INQ-1082',
                'package_id' => $sharm?->id,
                'package_name' => 'رحلة شرم الشيخ الفاخرة - 5 أيام',
                'customer_name' => 'فهد العازمي',
                'customer_email' => 'fahad@example.com',
                'customer_phone' => '+965 99887766',
                'guests_count' => 4,
                'travel_date' => '2026-11-05',
                'total_price_kwd' => 580.000,
                'net_price_kwd' => null,
                'agent_profit_kwd' => null,
                'status' => 'confirmed',
                'payment_status' => 'مدفوع',
                'payment_method' => 'knet',
                'notes' => 'يفضل غرفة مطلة على البحر وطابق علوي',
                'is_b2b' => false,
                'b2b_agent_id' => null,
                'user_id' => null,
            ],
            [
                'booking_code' => 'INQ-1083',
                'package_id' => $istanbul?->id,
                'package_name' => 'سحر إسطنبول والبوسفور - 7 أيام',
                'customer_name' => 'منى الهاجري',
                'customer_email' => 'muna@example.com',
                'customer_phone' => '+965 55443322',
                'guests_count' => 2,
                'travel_date' => '2026-11-12',
                'total_price_kwd' => 440.000,
                'net_price_kwd' => null,
                'agent_profit_kwd' => null,
                'status' => 'pending',
                'payment_status' => 'في انتظار التحويل',
                'payment_method' => 'bank_transfer',
                'notes' => 'طلب استقبال VIP بسيارة مرسيدس',
                'is_b2b' => false,
                'b2b_agent_id' => null,
                'user_id' => null,
            ],
            [
                'booking_code' => 'INQ-1084',
                'package_id' => $georgia?->id,
                'package_name' => 'جورجيا وتبليسي - 6 أيام',
                'customer_name' => 'عبدالله الشمري',
                'customer_email' => 'abdullah@example.com',
                'customer_phone' => '+965 66778899',
                'guests_count' => 3,
                'travel_date' => '2026-11-25',
                'total_price_kwd' => 510.000,
                'net_price_kwd' => null,
                'agent_profit_kwd' => null,
                'status' => 'pending',
                'payment_status' => 'قيد المراجعة',
                'payment_method' => 'knet',
                'notes' => 'رحلة عائلية مع أطفال',
                'is_b2b' => false,
                'b2b_agent_id' => null,
                'user_id' => null,
            ],

            // B2B Partner Bookings
            [
                'booking_code' => 'B2B-8801',
                'package_id' => $sharm?->id,
                'package_name' => 'رحلة شرم الشيخ الفاخرة - 5 أيام',
                'customer_name' => 'عمر فهد السعد',
                'customer_email' => 'omar.saad@example.com',
                'customer_phone' => '+965 99112233',
                'guests_count' => 4,
                'travel_date' => '2026-11-10',
                'total_price_kwd' => 580.000,
                'net_price_kwd' => 493.000,
                'agent_profit_kwd' => 87.000,
                'status' => 'confirmed',
                'payment_status' => 'مدفوع من المحفظة',
                'payment_method' => 'wallet',
                'notes' => 'حجز B2B معتمد عبر وكالة الأفق',
                'is_b2b' => true,
                'b2b_agent_id' => $agent901?->id,
                'user_id' => $customerUser?->id,
            ],
            [
                'booking_code' => 'B2B-8802',
                'package_id' => $istanbul?->id,
                'package_name' => 'سحر إسطنبول والبوسفور - 7 أيام',
                'customer_name' => 'جاسم محمد التميمي',
                'customer_email' => 'jassem.tamimi@example.com',
                'customer_phone' => '+965 55223344',
                'guests_count' => 2,
                'travel_date' => '2026-11-20',
                'total_price_kwd' => 440.000,
                'net_price_kwd' => 374.000,
                'agent_profit_kwd' => 66.000,
                'status' => 'pending',
                'payment_status' => 'في انتظار التحويل',
                'payment_method' => 'bank_transfer',
                'notes' => 'طلب إطلالة على البوسفور مباشرة',
                'is_b2b' => true,
                'b2b_agent_id' => $agent901?->id,
                'user_id' => $customerUser?->id,
            ],
            [
                'booking_code' => 'B2B-8803',
                'package_id' => $luxor?->id,
                'package_name' => 'كروز النيل الساحر بين الأقصر وأسوان - 5 أيام',
                'customer_name' => 'عبدالرحمن العتيبي',
                'customer_email' => 'otaibi@example.com',
                'customer_phone' => '+965 66334455',
                'guests_count' => 3,
                'travel_date' => '2026-12-05',
                'total_price_kwd' => 525.000,
                'net_price_kwd' => 446.250,
                'agent_profit_kwd' => 78.750,
                'status' => 'confirmed',
                'payment_status' => 'مدفوع من المحفظة',
                'payment_method' => 'wallet',
                'notes' => 'جناح عائلي على سطح الباخرة',
                'is_b2b' => true,
                'b2b_agent_id' => $agent901?->id,
                'user_id' => $customerUser?->id,
            ],
            [
                'booking_code' => 'B2B-8804',
                'package_id' => $georgia?->id,
                'package_name' => 'طبيعة وجبال جورجيا الخلابة - 6 أيام',
                'customer_name' => 'سلطان القحطاني',
                'customer_email' => 'qahtani@example.com',
                'customer_phone' => '+966 50998877',
                'guests_count' => 2,
                'travel_date' => '2026-11-15',
                'total_price_kwd' => 320.000,
                'net_price_kwd' => 281.600,
                'agent_profit_kwd' => 38.400,
                'status' => 'confirmed',
                'payment_status' => 'مدفوع',
                'payment_method' => 'knet',
                'notes' => 'سيارة دفع رباعي خاصة مع سائق عربي',
                'is_b2b' => true,
                'b2b_agent_id' => $agent902?->id,
                'user_id' => null,
            ],
        ];

        foreach ($bookings as $b) {
            Booking::updateOrCreate(
                ['booking_code' => $b['booking_code']],
                $b
            );
        }
    }
}
