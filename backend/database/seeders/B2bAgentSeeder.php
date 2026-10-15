<?php

namespace Database\Seeders;

use App\Models\B2bAgent;
use Illuminate\Database\Seeder;

class B2bAgentSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $agents = [
            [
                'agent_code' => 'AGT-901',
                'company_name' => 'وكالة الأفق للسياحة والسفر',
                'license_number' => 'TR-KW-44912',
                'cr_number' => 'CR-883019',
                'country' => 'الكويت',
                'city' => 'مدينة الكويت - العاصمة',
                'contact_person' => 'خالد المنصور',
                'phone' => '+965 22441188',
                'email' => 'client@alofoktravel.com',
                'status' => 'approved',
                'tier' => 'Gold Partner',
                'commission_rate' => 15.00,
                'wallet_balance_kwd' => 1450.000,
                'total_bookings' => 28,
                'total_revenue_kwd' => 4890.000,
            ],
            [
                'agent_code' => 'AGT-902',
                'company_name' => 'شركة مسار العالم للسفريات',
                'license_number' => 'TR-SA-11029',
                'cr_number' => 'CR-402918',
                'country' => 'السعودية',
                'city' => 'الرياض',
                'contact_person' => 'عبدالعزيز الزهراني',
                'phone' => '+966 501122334',
                'email' => 'b2b@masarworld.sa',
                'status' => 'approved',
                'tier' => 'Silver Partner',
                'commission_rate' => 12.00,
                'wallet_balance_kwd' => 820.000,
                'total_bookings' => 14,
                'total_revenue_kwd' => 2650.000,
            ],
            [
                'agent_code' => 'AGT-903',
                'company_name' => 'مكتب الدانة للسياحة والرحلات',
                'license_number' => 'TR-KW-99120',
                'cr_number' => 'CR-102948',
                'country' => 'الكويت',
                'city' => 'حولي',
                'contact_person' => 'سالم الكندري',
                'phone' => '+965 99001122',
                'email' => 'aldana@tours.kw',
                'status' => 'pending',
                'tier' => 'Standard',
                'commission_rate' => 10.00,
                'wallet_balance_kwd' => 0.000,
                'total_bookings' => 0,
                'total_revenue_kwd' => 0.000,
            ],
            [
                'agent_code' => 'AGT-904',
                'company_name' => 'مجموعة الفهد لخدمات السفر الفاخر',
                'license_number' => 'TR-AE-55201',
                'cr_number' => 'CR-772910',
                'country' => 'الإمارات',
                'city' => 'دبي',
                'contact_person' => 'فهد الشامسي',
                'phone' => '+971 501234567',
                'email' => 'fahad@alfahadtravel.ae',
                'status' => 'approved',
                'tier' => 'Platinum VIP',
                'commission_rate' => 20.00,
                'wallet_balance_kwd' => 3200.000,
                'total_bookings' => 42,
                'total_revenue_kwd' => 8900.000,
            ],
            [
                'agent_code' => 'AGT-905',
                'company_name' => 'شركة النورس الدولية للرحلات',
                'license_number' => 'TR-KW-33109',
                'cr_number' => 'CR-554109',
                'country' => 'الكويت',
                'city' => 'الفروانية',
                'contact_person' => 'مبارك العجمي',
                'phone' => '+965 98765432',
                'email' => 'info@al-nawras.kw',
                'status' => 'suspended',
                'tier' => 'Standard',
                'commission_rate' => 8.00,
                'wallet_balance_kwd' => 120.000,
                'total_bookings' => 3,
                'total_revenue_kwd' => 450.000,
            ],
        ];

        foreach ($agents as $agent) {
            // Balances come from ledger entries (WalletTransactionSeeder), never from a direct write.
            unset($agent['wallet_balance_kwd']);

            B2bAgent::updateOrCreate(
                ['agent_code' => $agent['agent_code']],
                $agent
            );
        }
    }
}
