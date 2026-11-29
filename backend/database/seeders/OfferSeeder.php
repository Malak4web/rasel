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
        $sharmDeadline = now()->addDays(5)->endOfDay();
        $istanbulDeadline = now()->addDays(12)->endOfDay();
        $dubaiDeadline = now()->addHours(18);
        $georgiaDeadline = now()->addDays(7)->endOfDay();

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
                'valid_until' => $sharmDeadline->format('Y-m-d'),
                'valid_until_at' => $sharmDeadline->toDateTimeString(),
                'cover_image' => 'https://images.unsplash.com/photo-1544885935-98dd03b09034?auto=format&fit=crop&w=800&q=80',
                'reel_video_url' => '/media/hero-beach-phone.mp4',
                'description_ar' => 'شامل تذاكر الطيران، إقامة كاملة 5 نجوم، مع يخت جزيرة تيران وسفاري سيناء مجاناً عند الحجز لشخصين.',
                'description_en' => 'Includes 5-star all-inclusive hotel, airport VIP transfers, plus complimentary Tiran yacht trip when booking for two.',
                'is_active' => true,
                'is_reel' => true,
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
                'valid_until' => $istanbulDeadline->format('Y-m-d'),
                'valid_until_at' => $istanbulDeadline->toDateTimeString(),
                'cover_image' => 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=800&q=80',
                'reel_video_url' => null,
                'description_ar' => 'أجنحة فندقية واسعة بإطلالة البوسفور، جولات بسيارة خاصة، وسائق مرشد يتحدث العربية طوال الإقامة.',
                'description_en' => 'Spacious Bosphorus view suites, private minivan transport, and Arabic speaking driver throughout the stay.',
                'is_active' => true,
                'is_reel' => true,
            ],
            [
                'slug' => 'reel-dubai-marina-flash',
                'title_ar' => 'عرض ريلز دبي مارينا الفاخر — 4 أيام',
                'title_en' => 'Dubai Marina Luxury Flash Reel — 4 Days',
                'discount_text_ar' => '22% خصم',
                'discount_text_en' => '22% OFF',
                'discount_percent' => 22.00,
                'tag_ar' => 'عرض ريلز فوري',
                'tag_en' => 'Flash Reel Deal',
                'original_price_kwd' => 210.000,
                'offer_price_kwd' => 165.000,
                'valid_until' => $dubaiDeadline->format('Y-m-d'),
                'valid_until_at' => $dubaiDeadline->toDateTimeString(),
                'cover_image' => 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80',
                'reel_video_url' => null,
                'description_ar' => 'إقامة فاخرة مطلة على المارينا مع جولة يخت مسائية واستقبال خاص من مطار دبي.',
                'description_en' => 'Luxury Marina-view stay with an evening yacht cruise and VIP Dubai Airport meet & greet.',
                'is_active' => true,
                'is_reel' => true,
            ],
            [
                'slug' => 'reel-georgia-caucasus-escape',
                'title_ar' => 'ريلز سحر القوقاز في تبليسي وباتومي',
                'title_en' => 'Georgia Caucasus Magic Reel — Tbilisi & Batumi',
                'discount_text_ar' => '20% خصم',
                'discount_text_en' => '20% OFF',
                'discount_percent' => 20.00,
                'tag_ar' => 'الأكثر مشاهدة',
                'tag_en' => 'Trending Reel',
                'original_price_kwd' => 260.000,
                'offer_price_kwd' => 208.000,
                'valid_until' => $georgiaDeadline->format('Y-m-d'),
                'valid_until_at' => $georgiaDeadline->toDateTimeString(),
                'cover_image' => 'https://images.unsplash.com/photo-1565008576549-57569a49371d?auto=format&fit=crop&w=800&q=80',
                'reel_video_url' => null,
                'description_ar' => 'رحلة 6 أيام في قلب جبال القوقاز مع جولات يومية بسيارة خاصة وفنادق 5 نجوم.',
                'description_en' => '6-day escape across the Caucasus mountains with daily private car tours and 5-star hotels.',
                'is_active' => true,
                'is_reel' => true,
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
