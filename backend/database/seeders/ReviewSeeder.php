<?php

namespace Database\Seeders;

use App\Models\Review;
use Illuminate\Database\Seeder;

class ReviewSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $reviews = [
            [
                'customer_name' => 'عبدالله المطيري',
                'country' => 'الكويت',
                'role_title' => 'مسافر عائلي',
                'rating' => 5,
                'comment_ar' => 'تعامل راقي جداً من شركة رسيل، حجزنا رحلة شرم الشيخ وكان الاستقبال بالمطار دقيق ومنظم، والفندق 5 نجوم بوفيه ممتاز ولا غلطة. شكراً لفريق الدعم على مدار الساعة!',
                'comment_en' => 'Exceptional service from Raseel Travels. Our Sharm trip was flawlessly organized with VIP airport pickup and 5-star resort. 24/7 support was always attentive.',
                'trip_title' => 'رحلة شرم الشيخ الفاخرة',
                'avatar' => 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
                'is_approved' => true,
                'is_featured' => true,
            ],
            [
                'customer_name' => 'سارة الشمري',
                'country' => 'الكويت',
                'role_title' => 'رحلة شهر عسل',
                'rating' => 5,
                'comment_ar' => 'أفضل وكالة سفريات تعاملت معها في الكويت. صمموا لنا برنامج شهر عسل في إسطنبول وبورصة بدقة واهتمام بالتفاصيل والهدايا الترحيبية بالفندق أسعدتنا كثيراً.',
                'comment_en' => 'Best travel agency in Kuwait! They tailored our honeymoon in Istanbul & Bursa with so much personal care and complimentary welcome perks.',
                'trip_title' => 'سحر إسطنبول والبوسفور',
                'avatar' => 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
                'is_approved' => true,
                'is_featured' => true,
            ],
            [
                'customer_name' => 'أحمد الدوسري',
                'country' => 'السعودية',
                'role_title' => 'مسافر دائم',
                'rating' => 5,
                'comment_ar' => 'كروز النيل بين الأقصر وأسوان كانت تجربة خيالية للأهل. المرشد السياحي كان موسوعة علمية والباخرة فاخرة ونظيفة جداً. أسعارهم واضحة بدون أي رسوم خفية.',
                'comment_en' => 'The Nile cruise between Luxor and Aswan was unforgettable. The tour guide was an expert, the cruise was ultra clean, and pricing was completely transparent.',
                'trip_title' => 'كروز النيل الأقصر وأسوان',
                'avatar' => 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
                'is_approved' => true,
                'is_featured' => true,
            ],
        ];

        foreach ($reviews as $rev) {
            Review::updateOrCreate(
                [
                    'customer_name' => $rev['customer_name'],
                    'trip_title' => $rev['trip_title'],
                ],
                $rev
            );
        }
    }
}
