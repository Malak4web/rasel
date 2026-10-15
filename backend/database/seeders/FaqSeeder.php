<?php

namespace Database\Seeders;

use App\Models\Faq;
use Illuminate\Database\Seeder;

class FaqSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $faqs = [
            [
                'category_ar' => 'الحجوزات والأسعار',
                'category_en' => 'Bookings & Pricing',
                'question_ar' => 'كيف يمكنني حجز رحلة سياحية مع شركة رسيل؟',
                'question_en' => 'How can I book a travel package with Raseel Travels?',
                'answer_ar' => 'يمكنك الحجز بسهولة مباشرة عبر موقعنا الإلكتروني باختيار البرنامج وتعبئة نموذج الحجز السريع، أو عبر التواصل المباشر مع مستشاري السفر لدينا عبر الهاتف أو الواتساب على الرقم 22284645 (+965).',
                'answer_en' => 'You can book directly through our website by selecting your package and filling the quick booking form, or by contacting our travel advisors via phone/WhatsApp at +965 22284645.',
                'sort_order' => 1,
                'is_active' => true,
            ],
            [
                'category_ar' => 'الحجوزات والأسعار',
                'category_en' => 'Bookings & Pricing',
                'question_ar' => 'هل تشمل الأسعار المعروضة تذاكر الطيران الدولي؟',
                'question_en' => 'Do the package prices include international airfare?',
                'answer_ar' => 'الأسعار المعروضة في الباقات تشمل الإقامة الفاخرة، الانتقالات الخاصة، والجولات السياحية ووجبات الطعام المذكورة. ويمكننا إصدار تذاكر الطيران الدولي على أي خطوط جوية بأسعار تفضيلية حسب تاريخ سفرك ورغبتك.',
                'answer_en' => 'Package prices include luxury accommodation, private VIP transfers, tours, and meals as specified. International flights can be added upon your request at preferential rates.',
                'sort_order' => 2,
                'is_active' => true,
            ],
            [
                'category_ar' => 'بوابة الوكلاء B2B',
                'category_en' => 'B2B Agent Portal',
                'question_ar' => 'كيف تعمل بوابة الوكلاء B2B وما هي الشروط؟',
                'question_en' => 'How does the B2B Agent Portal work and what are the requirements?',
                'answer_ar' => 'توفر بوابة الوكلاء لشركات السياحة ومكاتب السفر أسعاراً مخفضة خاصة وعمولات فورية. للتسجيل، يكفي إنشاء حساب وكيل وتقديم بيانات السجل التجاري والترخيص السياحي ليتم اعتماده وتفعيله فوراً من قبل الإدارة.',
                'answer_en' => 'The B2B Portal provides travel agencies with special discounted partner rates and custom commissions. Simply register your agency with commercial license details to get verified by our management.',
                'sort_order' => 3,
                'is_active' => true,
            ],
            [
                'category_ar' => 'السياسات والتعديل',
                'category_en' => 'Policies & Changes',
                'question_ar' => 'ما هي سياسة الإلغاء وتعديل تواريخ الرحلات؟',
                'question_en' => 'What is the cancellation and rescheduling policy?',
                'answer_ar' => 'نحن نتبع سياسة مرنة وشفافة. يمكن التعديل أو الإلغاء مجاناً حتى 14 يوماً قبل موعد الرحلة (تطبق شروط سياسات الفنادق والطيران)، ويتم توضيح كافة الشروط الخاصة بكل باقة في العقد.',
                'answer_en' => 'We offer flexible and transparent policies. Most packages allow free cancellation or date modification up to 14 days before departure (subject to airline and hotel partner terms).',
                'sort_order' => 4,
                'is_active' => true,
            ],
            [
                'category_ar' => 'الدعم والمساعدة',
                'category_en' => 'Support & Assistance',
                'question_ar' => 'هل يتوفر دعم ومرافقة أثناء الرحلة؟',
                'question_en' => 'Is there support and assistance during the trip?',
                'answer_ar' => 'نعم بكل تأكيد! نحن في رسيل نعاملك كفرد من العائلة. يتوفر فريق دعم ومتابعة محلي على مدار الساعة 24/7 طوال فترة رحلتك من لحظة وصولك المطار وحتى عودتك بسلام.',
                'answer_en' => 'Yes, absolutely! We provide dedicated 24/7 in-destination assistance from the moment you land until your safe return home.',
                'sort_order' => 5,
                'is_active' => true,
            ],
        ];

        foreach ($faqs as $faq) {
            Faq::updateOrCreate(
                ['question_ar' => $faq['question_ar']],
                $faq
            );
        }
    }
}
