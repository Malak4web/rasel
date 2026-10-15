<?php

namespace Database\Seeders;

use App\Models\BlogPost;
use Illuminate\Database\Seeder;

class BlogPostSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $posts = [
            [
                'slug' => 'guide-sharm-el-sheikh-2026',
                'title_ar' => 'دليلك الشامل لزيارة شرم الشيخ 2026: أفضل الفنادق والأنشطة والرحلات البحرية',
                'title_en' => 'Ultimate Sharm El Sheikh Travel Guide 2026: Top Hotels & Sea Activities',
                'category_ar' => 'أدلة السفر',
                'category_en' => 'Travel Guides',
                'author_name' => 'فريق تحرير رسيل',
                'read_time' => '5 دقائق قراءة',
                'cover_image' => 'https://images.unsplash.com/photo-1544885935-98dd03b09034?auto=format&fit=crop&w=800&q=80',
                'summary_ar' => 'كل ما تحتاج لمعرفته قبل السفر إلى شرم الشيخ: أفضل أوقات الزيارة، أهم معالم الغوص والسنوركلينج، ونصائح حجز المنتجعات الشاملة.',
                'summary_en' => 'Everything you need to know before visiting Sharm El Sheikh: best seasons, top diving spots, and all-inclusive resort tips.',
                'content_ar' => '<h3>لماذا تعتبر شرم الشيخ الوجهة المثالية للمسافر الخليجي؟</h3><p>تتميز شرم الشيخ بجمال شواطئها الهادئة ودفء طقسها طوال العام، فضلاً عن قرب المسافة الجوية من دول الخليج العربي. تقدم المدينة خيارات إقامة فاخرة تناسب العائلات والأزواج ومحبي المغامرات المائية.</p><h3>أفضل الأنشطة في شرم الشيخ:</h3><ul><li><strong>رحلات اليخت إلى محمية رأس محمد وجزيرة تيران:</strong> حيث تقع واحدة من أجمل المحميات البحرية والشعاب المرجانية في العالم.</li><li><strong>سفاري صحراء سيناء:</strong> تجربة قيادة الدبابات الصحراوية والاستمتاع بعشاء بدوي على أضواء الشموع تحت سماء مرصعة بالنجوم.</li><li><strong>سوهو سكوير وخليج نعمة:</strong> مراكز حيوية تضم عروض النافورة الراقصة وأرقى المطاعم والمقاهي العالمية.</li></ul><p>مع شركة رسيل للسياحة والسفر، نوفر لك برامج متكاملة تضمن لك ولعائلتك تجربة استثنائية من البداية وحتى العودة.</p>',
                'content_en' => '<h3>Why Sharm El Sheikh is the Perfect Getaway</h3><p>Known for crystal turquoise waters, warm weather year-round, and top tier hospitality, Sharm El Sheikh remains a premier choice for Gulf travelers.</p>',
                'is_published' => true,
                'published_at' => '2026-09-10 10:00:00',
            ],
            [
                'slug' => 'tips-for-booking-istanbul',
                'title_ar' => '7 نصائح ذهبية قبل حجز رحلتك القادمة إلى إسطنبول وتركيا',
                'title_en' => '7 Golden Tips Before Booking Your Next Trip to Istanbul',
                'category_ar' => 'نصائح السفر',
                'category_en' => 'Travel Tips',
                'author_name' => 'فريق تحرير رسيل',
                'read_time' => '4 دقائق قراءة',
                'cover_image' => 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=800&q=80',
                'summary_ar' => 'نصائح لا غنى عنها لاختيار مكان الإقامة المناسب، تفادي الازدحام، والاستمتاع بأجمل تجارب البوسفور والمطاعم العثمانية.',
                'summary_en' => 'Essential advice on selecting prime hotel locations, avoiding traffic, and experiencing authentic Bosphorus cuisine.',
                'content_ar' => '<h3>اختيار الفندق في إسطنبول</h3><p>يعد اختيار موقع الفندق هو العامل الأهم في نجاح رحلتك إلى إسطنبول. يفضل الكثير من المسافرين الإقامة بالقرب من ميدان تقسيم أو منطقة نيشانتاشي الراقية لسهولة الوصول إلى التسوق والمطاعم.</p>',
                'content_en' => '<h3>Choosing the Right Neighborhood in Istanbul</h3><p>Location is paramount. Staying near Taksim or upscale Nisantasi ensures seamless access to dining and landmarks.</p>',
                'is_published' => true,
                'published_at' => '2026-09-02 10:00:00',
            ],
        ];

        foreach ($posts as $post) {
            BlogPost::updateOrCreate(
                ['slug' => $post['slug']],
                $post
            );
        }
    }
}
