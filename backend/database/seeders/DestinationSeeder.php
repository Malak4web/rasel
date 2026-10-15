<?php

namespace Database\Seeders;

use App\Models\Destination;
use Illuminate\Database\Seeder;

class DestinationSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $destinations = [
            [
                'slug' => 'egypt',
                'name_ar' => 'مصر',
                'name_en' => 'Egypt',
                'title_ar' => 'مصر - مهد الحضارة وسحر الشواطئ',
                'title_en' => 'Egypt - Cradle of Civilization & Red Sea',
                'country_ar' => 'مصر',
                'country_en' => 'Egypt',
                'cover_image' => 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=800&q=80',
                'description_ar' => 'وجهة العرب المفضلة طوال العام. تجمع بين أروع شواطئ البحر الأحمر في شرم الشيخ والغردقة، وسحر التاريخ الخالد في القاهرة والأقصر وأسوان.',
                'description_en' => 'The top travel hub combining pristine Red Sea beaches in Sharm El Sheikh & Hurghada with timeless archaeological wonders in Luxor & Aswan.',
                'is_featured' => true,
                'packages_count' => 3,
            ],
            [
                'slug' => 'turkey',
                'name_ar' => 'تركيا',
                'name_en' => 'Turkey',
                'title_ar' => 'تركيا - بين الشرق والغرب',
                'title_en' => 'Turkey - Bridge Between Continents',
                'country_ar' => 'تركيا',
                'country_en' => 'Turkey',
                'cover_image' => 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=800&q=80',
                'description_ar' => 'طبيعة خلابة، تاريخ عثماني عريق، وتسوق لا ينتهي في شوارع إسطنبول الساحرة ومضيق البوسفور.',
                'description_en' => 'Mesmerizing landscapes, Ottoman architecture, and vibrant bazaars across Istanbul and the Bosphorus.',
                'is_featured' => true,
                'packages_count' => 1,
            ],
            [
                'slug' => 'uae',
                'name_ar' => 'الإمارات',
                'name_en' => 'UAE',
                'title_ar' => 'الإمارات - قمة الفخامة والتطور',
                'title_en' => 'UAE - Ultimate Luxury & Wonder',
                'country_ar' => 'الإمارات',
                'country_en' => 'UAE',
                'cover_image' => 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80',
                'description_ar' => 'أرقى المنتجعات، أطول ناطحات السحاب، ومراكز التسوق والترفيه العالمية المناسبة لجميع أفراد العائلة.',
                'description_en' => 'World-renowned luxury hospitality, theme parks, and futuristic entertainment for families and business travelers.',
                'is_featured' => true,
                'packages_count' => 1,
            ],
            [
                'slug' => 'georgia',
                'name_ar' => 'جورجيا',
                'name_en' => 'Georgia',
                'title_ar' => 'جورجيا - لؤلؤة القوقاز الخضراء',
                'title_en' => 'Georgia - Pearl of the Caucasus',
                'country_ar' => 'جورجيا',
                'country_en' => 'Georgia',
                'cover_image' => 'https://images.unsplash.com/photo-1565008447742-97f6f38c985c?auto=format&fit=crop&w=800&q=80',
                'description_ar' => 'جبال ثلجية، ينابيع معدنية، وسهول خضراء خلابة مع سهولة السفر بدون تأشيرة لمعظم مواطني ومقيمي الخليج.',
                'description_en' => 'Majestic Caucasus mountain peaks, refreshing springs, and lush valleys with easy visa access.',
                'is_featured' => true,
                'packages_count' => 1,
            ],
        ];

        foreach ($destinations as $dest) {
            Destination::updateOrCreate(
                ['slug' => $dest['slug']],
                $dest
            );
        }
    }
}
