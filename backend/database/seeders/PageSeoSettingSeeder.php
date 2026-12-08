<?php

namespace Database\Seeders;

use App\Models\PageSeoSetting;
use Illuminate\Database\Seeder;

class PageSeoSettingSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $settings = [
            [
                'page_identifier' => 'home',
                'path' => '/',
                'page_name_ar' => 'الصفحة الرئيسية',
                'meta_title' => 'شركة رسيل للسياحة والسفر | بوابتك لعالم من التجارب الاستثنائية',
                'meta_description' => 'بوابتك الأولى في الكويت لحجز أرقى العروض السياحية والرحلات الفاخرة حول العالم، مع خدمة عملاء VIP على مدار الساعة وبوابة خاصة لوكلاء السفر B2B.',
                'meta_keywords' => 'سياحة الكويت, رحلات طيران, عروض سياحية فاخرة, حجز فنادق, رسيل',
                'canonical_url' => 'https://raseeltravels.com.kw/',
                'og_image' => 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80',
                'robots_index' => true,
                'changefreq' => 'daily',
                'priority' => 1.0,
                'extra_schema_json' => [
                    '@context' => 'https://schema.org',
                    '@type' => 'TravelAgency',
                    'name' => 'شركة رسيل للسياحة والسفر | Raseel Travels',
                ],
            ],
            [
                'page_identifier' => 'packages',
                'path' => '/packages',
                'page_name_ar' => 'البرامج السياحية',
                'meta_title' => 'أفضل البرامج والرحلات السياحية 2026 | شركة رسيل للسياحة الكويت',
                'meta_description' => 'تصفح باقات السفر المتكاملة إلى شرم الشيخ، إسطنبول، دبي، جورجيا والمالديف. برامج شاملة الإقامة 5 نجوم وتذاكر الطيران والجولات السياحية.',
                'meta_keywords' => 'برامج سياحية, بكجات سفر من الكويت, رحلات شرم الشيخ, رحلات البوسفور, بكجات عائلية',
                'canonical_url' => 'https://raseeltravels.com.kw/packages',
                'og_image' => 'https://images.unsplash.com/photo-1544885935-98dd03b09034?auto=format&fit=crop&w=1200&q=80',
                'robots_index' => true,
                'changefreq' => 'weekly',
                'priority' => 0.9,
                'extra_schema_json' => null,
            ],
            [
                'page_identifier' => 'destinations',
                'path' => '/destinations',
                'page_name_ar' => 'الوجهات السياحية',
                'meta_title' => 'أشهر الوجهات السياحية العالمية والعربية | شركة رسيل للسياحة',
                'meta_description' => 'دليلك الشامل لأجمل وجهات السفر في مصر، تركيا، الإمارات، أوروبا، والمالديف مع أفضل أوقات الزيارة ونصائح المسافرين.',
                'meta_keywords' => 'وجهات سياحية, السفر لمصر, السفر لتركيا, جزر المالديف, سياحة دبي',
                'canonical_url' => 'https://raseeltravels.com.kw/destinations',
                'og_image' => 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=1200&q=80',
                'robots_index' => true,
                'changefreq' => 'weekly',
                'priority' => 0.8,
                'extra_schema_json' => null,
            ],
            [
                'page_identifier' => 'offers',
                'path' => '/offers',
                'page_name_ar' => 'العروض الخاصة والموسمية',
                'meta_title' => 'أقوى عروض وخصومات السفر الحصرية في الكويت | رسيل ترافيل',
                'meta_description' => 'خصومات تصل إلى 25% على الرحلات السياحية، عطلات نهاية الأسبوع، وعروض شهر العسل والرحلات العائلية بأفضل الأسعار بالدينار الكويتي.',
                'meta_keywords' => 'عروض سفر مخفضة, خصومات طيران, عروض سياحية الكويت, بكج رخيص',
                'canonical_url' => 'https://raseeltravels.com.kw/offers',
                'og_image' => 'https://images.unsplash.com/photo-1544885935-98dd03b09034?auto=format&fit=crop&w=1200&q=80',
                'robots_index' => true,
                'changefreq' => 'daily',
                'priority' => 0.9,
                'extra_schema_json' => null,
            ],
            [
                'page_identifier' => 'b2b',
                'path' => '/b2b',
                'page_name_ar' => 'بوابة وكلاء السفر B2B',
                'meta_title' => 'بوابة حجز وكلاء السياحة B2B والشركاء | شركة رسيل الكويت',
                'meta_description' => 'منظومة حجز B2B متطورة لوكلاء ومكاتب السفر مع عمولات فورية تصل إلى 15%، أسعار صافية خاصة، ورصيد محفظة آمن وتأكيد فوري.',
                'meta_keywords' => 'بوابة وكلاء السفر, B2B Travel Kuwait, عمولات مكاتب السياحة, حجز فنادق وكلاء',
                'canonical_url' => 'https://raseeltravels.com.kw/b2b',
                'og_image' => 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80',
                'robots_index' => true,
                'changefreq' => 'monthly',
                'priority' => 0.8,
                'extra_schema_json' => null,
            ],
            [
                'page_identifier' => 'about',
                'path' => '/about',
                'page_name_ar' => 'من نحن وقصتنا',
                'meta_title' => 'عن شركة رسيل للسياحة والسفر | رواد صناعة السياحة الفاخرة بالكويت',
                'meta_description' => 'تعرف على قصة شركة رسيل للسياحة، رؤيتنا في تقديم تجارب سفر استثنائية، فريق خبرائنا، وتراخيصنا المعتمدة في دولة الكويت.',
                'meta_keywords' => 'من نحن رسيل, وكالة معتمدة الكويت, فريق رسيل للسياحة, تراخيص السفر',
                'canonical_url' => 'https://raseeltravels.com.kw/about',
                'og_image' => 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80',
                'robots_index' => true,
                'changefreq' => 'monthly',
                'priority' => 0.7,
                'extra_schema_json' => null,
            ],
            [
                'page_identifier' => 'blog',
                'path' => '/blog',
                'page_name_ar' => 'المدونة وأدلة السفر',
                'meta_title' => 'مدونة السفر والنصائح السياحية | رسيل ترافيلز الكويت',
                'meta_description' => 'مقالات وأدلة سفر شيقة، نصائح التوفير، دليلك لاستخراج الفيزا، وأفضل المطاعم والأنشطة في مختلف الوجهات السياحية.',
                'meta_keywords' => 'مدونة سياحة, نصائح السفر, أدلة سياحية, استخراج التأشيرة, أفضل فنادق',
                'canonical_url' => 'https://raseeltravels.com.kw/blog',
                'og_image' => 'https://images.unsplash.com/photo-1544885935-98dd03b09034?auto=format&fit=crop&w=1200&q=80',
                'robots_index' => true,
                'changefreq' => 'weekly',
                'priority' => 0.7,
                'extra_schema_json' => null,
            ],
            [
                'page_identifier' => 'contact',
                'path' => '/contact',
                'page_name_ar' => 'تواصل معنا',
                'meta_title' => 'اتصل بشركة رسيل للسياحة والسفر | خدمة عملاء 24/7 في الكويت',
                'meta_description' => 'يسعدنا تواصلكم على مدار الساعة عبر الهاتف +965 22284645 أو الواتساب، أو زيارة مقرنا في مجمع السيمفوني، شارع سالم المبارك، السالمية، الكويت.',
                'meta_keywords' => 'رقم رسيل للسياحة, عنوان سفريات رسيل, حجز واتساب الكويت',
                'canonical_url' => 'https://raseeltravels.com.kw/contact',
                'og_image' => 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80',
                'robots_index' => true,
                'changefreq' => 'monthly',
                'priority' => 0.7,
                'extra_schema_json' => null,
            ],
            [
                'page_identifier' => 'faq',
                'path' => '/faq',
                'page_name_ar' => 'الأسئلة الشائعة',
                'meta_title' => 'الأسئلة الشائعة حول الحجوزات والسفر | رسيل ترافيل',
                'meta_description' => 'إجابات وافية وشاملة عن أكثر استفسارات المسافرين حول سياسة الإلغاء، طرق الدفع بالكي نت، التأشيرات، وتأكيد الحجوزات.',
                'meta_keywords' => 'اسئلة السفر, سياسة الاسترجاع, دفع كي نت, تأكيد الحجز',
                'canonical_url' => 'https://raseeltravels.com.kw/faq',
                'og_image' => 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80',
                'robots_index' => true,
                'changefreq' => 'monthly',
                'priority' => 0.6,
                'extra_schema_json' => null,
            ],
            [
                'page_identifier' => 'global',
                'path' => '/',
                'page_name_ar' => 'إعدادات السيو العامة للموقع',
                'meta_title' => 'شركة رسيل للسياحة والسفر | حجز رحلات وفنادق وطيران من الكويت',
                'meta_description' => 'اكتشف أرقى العروض السياحية وحجوزات الطيران والفنادق مع شركة رسيل للسياحة والسفر في الكويت. برامج سياحية متكاملة، وبوابة خاصة للوكلاء B2B بأسعار تنافسية.',
                'meta_keywords' => 'سياحة وسفر الكويت, حجز طيران, عروض شرم الشيخ, عروض إسطنبول, رحلات سياحية, وكالة سفريات الكويت, بوابة B2B, رسيل للسياحة',
                'canonical_url' => 'https://raseeltravels.com.kw',
                'og_image' => 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80',
                'robots_index' => true,
                'changefreq' => 'daily',
                'priority' => 1.0,
                'extra_schema_json' => [
                    'siteName' => 'شركة رسيل للسياحة والسفر | Raseel Travels',
                    'contactPhone' => '+965 22284645',
                    'contactEmail' => 'info@raseeltravels.com.kw',
                    'currency' => 'KWD',
                    'googleAnalyticsId' => 'G-RASEEL2026',
                ],
            ],
        ];

        foreach ($settings as $setting) {
            PageSeoSetting::updateOrCreate(
                ['page_identifier' => $setting['page_identifier']],
                $setting
            );
        }
    }
}
