<?php

namespace Database\Seeders;

use App\Models\Offer;
use Illuminate\Database\Seeder;

class OfferSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $offers = [
            [
                'slug' => 'offer-autumn-sharm',
                'title_ar' => 'عرض خريف وشتاء شرم الشيخ 2026',
                'title_en' => 'Autumn & Winter Sharm 2026 Special',
                'discount_text_ar' => '25% خصم',
                'discount_text_en' => '25% OFF',
                'discount_percent' => 25.00,
                'tag_ar' => 'لفترة محدودة',
                'tag_en' => 'Limited Time',
                'original_price_kwd' => 195.000,
                'offer_price_kwd' => 145.000,
                'valid_until' => '2026-11-30',
                'cover_image' => 'https://images.unsplash.com/photo-1544885935-98dd03b09034?auto=format&fit=crop&w=800&q=80',
                'description_ar' => 'شامل تذاكر الطيران، إقامة كاملة 5 نجوم، مع يخت جزيرة تيران وسفاري سيناء مجاناً عند الحجز لشخصين.',
                'description_en' => 'Includes 5-star all-inclusive hotel, airport VIP transfers, plus complimentary Tiran yacht trip when booking for two.',
                'is_active' => true,
            ],
            [
                'slug' => 'offer-istanbul-family',
                'title_ar' => 'باقة العائلة المميزة في إسطنبول',
                'title_en' => 'Istanbul Premium Family Package',
                'discount_text_ar' => '30% خصم للأطفال',
                'discount_text_en' => '30% OFF for Kids',
                'discount_percent' => 30.00,
                'tag_ar' => 'عرض عائلي',
                'tag_en' => 'Family Deal',
                'original_price_kwd' => 290.000,
                'offer_price_kwd' => 220.000,
                'valid_until' => '2026-12-15',
                'cover_image' => 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=800&q=80',
                'description_ar' => 'أجنحة فندقية واسعة بإطلالة البوسفور، جولات بسيارة خاصة، وسائق مرشد يتحدث العربية طوال الإقامة.',
                'description_en' => 'Spacious Bosphorus view suites, private minivan transport, and Arabic speaking driver throughout the stay.',
                'is_active' => true,
            ],
        ];

        foreach ($offers as $offer) {
            Offer::updateOrCreate(
                ['slug' => $offer['slug']],
                $offer
            );
        }
    }
}
