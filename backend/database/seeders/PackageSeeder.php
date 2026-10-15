<?php

namespace Database\Seeders;

use App\Models\Destination;
use App\Models\Package;
use Illuminate\Database\Seeder;

class PackageSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $egypt = Destination::where('slug', 'egypt')->first();
        $turkey = Destination::where('slug', 'turkey')->first();
        $uae = Destination::where('slug', 'uae')->first();
        $georgia = Destination::where('slug', 'georgia')->first();

        $packages = [
            [
                'slug' => 'sharm-el-sheikh-luxury',
                'title_ar' => 'رحلة شرم الشيخ الفاخرة - 5 أيام شاملة الإقامة والانتقالات',
                'title_en' => 'Luxury Sharm El Sheikh - 5 Days All-Inclusive with Transfers',
                'destination_id' => $egypt->id,
                'duration_days' => 5,
                'duration_nights' => 4,
                'price_kwd' => 145.000,
                'price_usd' => 475.00,
                'price_egp' => 8500.00,
                'b2b_discount_percent' => 15.00,
                'rating' => 4.90,
                'reviews_count' => 312,
                'badge_ar' => 'الأكثر طلباً',
                'badge_en' => 'Best Seller',
                'featured' => true,
                'cover_image' => 'https://images.unsplash.com/photo-1544885935-98dd03b09034?auto=format&fit=crop&w=1200&q=80',
                'gallery' => [
                    'https://images.unsplash.com/photo-1544885935-98dd03b09034?auto=format&fit=crop&w=800&q=80',
                    'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=800&q=80',
                    'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80',
                ],
                'overview_ar' => 'برنامج سياحي متكامل لقضاء عطلة استثنائية في شرم الشيخ. إقامة في منتجع 5 نجوم مع وجبات كاملة، رحلة بحرية إلى جزيرة تيران، وسفاري صحراوي بالبيتش باجي.',
                'overview_en' => 'A comprehensive travel package for an unforgettable stay in Sharm El Sheikh. 5-star resort with all-inclusive meals, Tiran Island yacht trip, and desert quad safari.',
                'included' => [
                    'ar' => [
                        'إقامة 4 ليالي في منتجع 5 نجوم (شامل الوجبات والمشروبات)',
                        'استقبال وتوديع من وإلى مطار شرم الشيخ بسيارات خاصة VIP',
                        'رحلة بحرية باليخت إلى جزيرة تيران مع الغداء والمشروبات ومعدات السنوركلينج',
                        'سفاري صحراوي بالبيتش باجي مع عشاء بدوي وحفلة فلكلورية',
                        'مرشد سياحي مرافق ودعم على مدار الساعة 24/7',
                    ],
                    'en' => [
                        '4 nights accommodation in 5-star resort (All-Inclusive)',
                        'VIP Airport transfers to/from Sharm El Sheikh Airport',
                        'Full-day Yacht trip to Tiran Island with lunch & snorkeling gear',
                        'Quad bike desert safari with Bedouin dinner & folkloric show',
                        'Dedicated tour guide and 24/7 assistance',
                    ],
                ],
                'excluded' => [
                    'ar' => [
                        'تذاكر الطيران الدولي (يمكن إضافتها عند الحجز حسب الرغبة)',
                        'المصاريف الشخصية والإكراميات',
                        'الأنشطة المائية الاختيارية غير المذكورة',
                    ],
                    'en' => [
                        'International flights (can be added upon request)',
                        'Personal expenses and tips',
                        'Optional water sports not specified',
                    ],
                ],
                'itinerary' => [
                    [
                        'day' => 1,
                        'title_ar' => 'الوصول والاستقبال في الفندق',
                        'title_en' => 'Arrival & Hotel Check-in',
                        'description_ar' => 'الوصول لمطار شرم الشيخ، استقبال VIP من مندوب رسيل، النقل للمنتجع واستلام الغرف، ثم وقت حر للاسترخاء والاستمتاع بمرافق الفندق والشاطئ الخاص.',
                        'description_en' => 'Arrival at Sharm airport, VIP pickup by Raseel representative, hotel check-in, and free evening to relax.',
                    ],
                    [
                        'day' => 2,
                        'title_ar' => 'رحلة بحرية إلى جزيرة تيران والسنوركلينج',
                        'title_en' => 'Tiran Island Yacht Cruise',
                        'description_ar' => 'الإبحار باليخت الفاخر إلى جزيرة تيران مع وقفات للسباحة والسنوركلينج بين أروع الشعاب المرجانية، مع بوفيه غداء مفتوح على متن اليخت.',
                        'description_en' => 'Full-day luxury yacht cruise around Tiran Island with snorkeling stops among coral reefs and onboard open buffet lunch.',
                    ],
                    [
                        'day' => 3,
                        'title_ar' => 'يوم حر وسفاري الصحراء مع العشاء البدوي',
                        'title_en' => 'Desert Quad Safari & Bedouin Dinner',
                        'description_ar' => 'صباح حر على شاطئ البحر الأحمر، وعصراً الانطلاق في مغامرة السفاري بالدبابات الصحراوية ومشاهدة الغروب بين جبال سيناء ثم عشاء بدوي ممتع.',
                        'description_en' => 'Leisure morning at the beach, followed by afternoon quad biking safari through Sinai mountains with Bedouin dinner.',
                    ],
                    [
                        'day' => 4,
                        'title_ar' => 'جولة في خليج نعمة وسوهو سكوير',
                        'title_en' => 'Naama Bay & Soho Square Tour',
                        'description_ar' => 'جولة مسائية في سوهو سكوير والنافورة الراقصة والتسوق في خليج نعمة واستكشاف المعالم السياحية الحيوية.',
                        'description_en' => 'Evening city tour exploring Soho Square, dancing fountain show, and shopping in bustling Naama Bay.',
                    ],
                    [
                        'day' => 5,
                        'title_ar' => 'تسجيل المغادرة والعودة بسلامة الله',
                        'title_en' => 'Check-out & Departure',
                        'description_ar' => 'تناول الإفطار في الفندق، استكمال إجراءات المغادرة، والنقل إلى المطار برفقة مندوبنا للعودة بسلامة الله.',
                        'description_en' => 'Breakfast, check-out, and private transfer to airport for departure.',
                    ],
                ],
            ],
            [
                'slug' => 'istanbul-bosphorus-charm',
                'title_ar' => 'سحر إسطنبول والبوسفور - 7 أيام في أرقى فنادق تقسيم',
                'title_en' => 'Charm of Istanbul & Bosphorus - 7 Days in Taksim Premium Hotel',
                'destination_id' => $turkey->id,
                'duration_days' => 7,
                'duration_nights' => 6,
                'price_kwd' => 220.000,
                'price_usd' => 720.00,
                'price_egp' => 12900.00,
                'b2b_discount_percent' => 12.00,
                'rating' => 4.85,
                'reviews_count' => 248,
                'badge_ar' => 'عرض عائلي',
                'badge_en' => 'Family Offer',
                'featured' => true,
                'cover_image' => 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=1200&q=80',
                'gallery' => [
                    'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=800&q=80',
                    'https://images.unsplash.com/photo-1541432901042-2d8bd64b4a9b?auto=format&fit=crop&w=800&q=80',
                    'https://images.unsplash.com/photo-1569154941061-e231b4725ef1?auto=format&fit=crop&w=800&q=80',
                ],
                'overview_ar' => 'استمتع بأسبوع ساحر بين عبق التاريخ وسحر البوسفور. إقامة راقية بالقرب من ميدان تقسيم مع جولات يومية لمعالم السلطان أحمد وجزر الأميرات وبورصة الخضراء.',
                'overview_en' => 'Enjoy a magical week between historic landmarks and Bosphorus views. Luxury stay near Taksim with daily tours to Sultanahmet, Princes Islands, and green Bursa.',
                'included' => [
                    'ar' => [
                        'إقامة 6 ليالي في فندق 5 نجوم شامل الإفطار اليومي',
                        'توصيل خاص من وإلى مطار إسطنبول الدولي بسيارة مرسيدس فيتو VIP',
                        'جولة معالم إسطنبول التاريخية (آيا صوفيا، جامع السلطان أحمد، قصر توبكابي)',
                        'رحلة بحرية خاصة في مضيق البوسفور مع وجبة غداء',
                        'رحلة يوم كامل إلى جزر الأميرات مع ركوب العربات الكهربائية',
                        'مرشد سياحي يتحدث العربية',
                    ],
                    'en' => [
                        '6 nights stay at 5-star hotel with daily breakfast',
                        'Private VIP Mercedes Vito airport transfers',
                        'Full-day historical city tour (Hagia Sophia, Blue Mosque, Topkapi)',
                        'Private Bosphorus cruise with lunch',
                        'Full-day Princes’ Islands tour',
                        'Arabic/English speaking professional tour guide',
                    ],
                ],
                'excluded' => [
                    'ar' => ['تذاكر الطيران الدولي', 'رسوم التأشيرة الإلكترونية', 'الأنشطة الاختيارية'],
                    'en' => ['International airfare', 'E-visa fees', 'Personal expenses'],
                ],
                'itinerary' => [
                    [
                        'day' => 1,
                        'title_ar' => 'الاستقبال في المطار والتسكين',
                        'title_en' => 'Arrival & Welcome',
                        'description_ar' => 'الاستقبال بسيارة خاصة والتوصيل للفندق واستلام الغرف مع جولة استكشافية حرة في شارع الاستقلال.',
                        'description_en' => 'Airport reception, VIP transfer to hotel, free evening at Istiklal Street.',
                    ],
                    [
                        'day' => 2,
                        'title_ar' => 'معالم إسطنبول التاريخية',
                        'title_en' => 'Historic Istanbul Landmarks',
                        'description_ar' => 'زيارة آيا صوفيا ومسجد السلطان أحمد وقصر توبكابي والبازار الكبير المسقوف.',
                        'description_en' => 'Guided tour to Hagia Sophia, Blue Mosque, Topkapi Palace and Grand Bazaar.',
                    ],
                    [
                        'day' => 3,
                        'title_ar' => 'رحلة البوسفور وتل العرائس',
                        'title_en' => 'Bosphorus Cruise & Camlica Hill',
                        'description_ar' => 'رحلة بحرية في مضيق البوسفور، ثم الصعود إلى تل العرائس للاستمتاع بأجمل إطلالة بانورامية على شطري المدينة.',
                        'description_en' => 'Bosphorus scenic boat tour and panoramic view from Camlica Hill.',
                    ],
                    [
                        'day' => 4,
                        'title_ar' => 'رحلة جزر الأميرات الساحرة',
                        'title_en' => 'Princes’ Islands Excursion',
                        'description_ar' => 'ركوب العبارة إلى جزيرة بيوك أضا والاستمتاع بالطبيعة الخلابة وركوب الدراجات والعربات.',
                        'description_en' => 'Ferry trip to Buyukada island with nature walks and relaxed dining.',
                    ],
                    [
                        'day' => 5,
                        'title_ar' => 'رحلة اختيارية لبورصة والتلفريك',
                        'title_en' => 'Optional Bursa & Cable Car Tour',
                        'description_ar' => 'زيارة جبل أولوداغ وتلفريك بورصة والشجرة المعمرة ومصانع الحلقوم التركي العريق.',
                        'description_en' => 'Day trip to Uludag Mountain, Bursa cable car, and historic bazaars.',
                    ],
                    [
                        'day' => 6,
                        'title_ar' => 'يوم حر للتسوق في مولات إسطنبول',
                        'title_en' => 'Shopping & Free Day',
                        'description_ar' => 'يوم مخصص للتسوق في مول أوف إسطنبول وزورلو سنتر وجواهر مول وتناول العشاء.',
                        'description_en' => 'Leisure day shopping in premier malls (Mall of Istanbul, Zorlu, Cevahir).',
                    ],
                    [
                        'day' => 7,
                        'title_ar' => 'تسجيل الخروج والعودة',
                        'title_en' => 'Departure',
                        'description_ar' => 'الإفطار بالفندق وتسليم الغرف ثم النقل للمطار للعودة بسلامة الله.',
                        'description_en' => 'Breakfast, check-out and VIP transfer back to airport.',
                    ],
                ],
            ],
            [
                'slug' => 'hurghada-red-sea-escape',
                'title_ar' => 'منتجعات الغردقة والبحر الأحمر - 4 أيام من الاسترخاء الفاخر',
                'title_en' => 'Hurghada Red Sea Getaway - 4 Days Luxury Resort',
                'destination_id' => $egypt->id,
                'duration_days' => 4,
                'duration_nights' => 3,
                'price_kwd' => 125.000,
                'price_usd' => 410.00,
                'price_egp' => 7200.00,
                'b2b_discount_percent' => 14.00,
                'rating' => 4.80,
                'reviews_count' => 195,
                'badge_ar' => 'شامل كلياً',
                'badge_en' => 'All Inclusive',
                'featured' => true,
                'cover_image' => 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
                'gallery' => [
                    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
                    'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=800&q=80',
                ],
                'overview_ar' => 'إجازة شاطئية نقية في الغردقة مع إقامة 5 نجوم ألترا شامل، شواطئ رملية ذهبية، أكوا بارك عالمية، ورحلة بحرية إلى جزيرة الجفتون الساحرة.',
                'overview_en' => 'Pure beach retreat in Hurghada featuring 5-star Ultra All-Inclusive resort, crystal turquoise waters, aqua park, and Giftun Island excursion.',
                'included' => [
                    'ar' => ['إقامة شاملة الوجبات والمشروبات والوجبات الخفيفة', 'انتقالات المطار الخاصة', 'رحلة جزيرة الجفتون', 'دخول غير محدود للأكوا بارك'],
                    'en' => ['Ultra All-Inclusive meals & drinks', 'Private airport transfers', 'Giftun Island boat tour', 'Unlimited Aqua Park access'],
                ],
                'excluded' => [
                    'ar' => ['الطيران الدولي', 'المشتريات الشخصية'],
                    'en' => ['International flights', 'Personal incidentals'],
                ],
                'itinerary' => [
                    ['day' => 1, 'title_ar' => 'الوصول والاسترخاء', 'title_en' => 'Arrival & Relax', 'description_ar' => 'الاستقبال في المطار والتسكين في المنتجع والاستمتاع بالشاطئ.', 'description_en' => 'Reception, resort check-in, and private beach relaxation.'],
                    ['day' => 2, 'title_ar' => 'رحلة جزيرة الجفتون البحرية', 'title_en' => 'Giftun Island Tour', 'description_ar' => 'يوم بحري رائع مع وقفات غطس وسنوركلينج وغداء شهي.', 'description_en' => 'Full-day boat trip to Orange Bay / Giftun island with snorkeling.'],
                    ['day' => 3, 'title_ar' => 'سفاري أو يوم أكوا بارك وسبا', 'title_en' => 'Aqua Park & Spa Day', 'description_ar' => 'يوم ترفيهي عائلي في الألعاب المائية وجلسات الاسترخاء بالسبا.', 'description_en' => 'Fun-filled day at resort aqua park and wellness spa.'],
                    ['day' => 4, 'title_ar' => 'تسجيل الخروج والمغادرة', 'title_en' => 'Check-out & Flight Home', 'description_ar' => 'الإفطار وتوديع المنتجع ثم النقل إلى المطار.', 'description_en' => 'Breakfast and private transfer to Hurghada Airport.'],
                ],
            ],
            [
                'slug' => 'luxor-aswan-nile-cruise',
                'title_ar' => 'كروز النيل الساحر بين الأقصر وأسوان - 5 أيام في قلب الحضارة',
                'title_en' => 'Historic Nile Cruise Luxor & Aswan - 5 Days 5-Star Floating Hotel',
                'destination_id' => $egypt->id,
                'duration_days' => 5,
                'duration_nights' => 4,
                'price_kwd' => 175.000,
                'price_usd' => 575.00,
                'price_egp' => 9800.00,
                'b2b_discount_percent' => 15.00,
                'rating' => 4.95,
                'reviews_count' => 167,
                'badge_ar' => 'رحلة ثقافية VIP',
                'badge_en' => 'VIP Cultural',
                'featured' => true,
                'cover_image' => 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=1200&q=80',
                'gallery' => [
                    'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=800&q=80',
                    'https://images.unsplash.com/photo-1568322445389-f64ac2515020?auto=format&fit=crop&w=800&q=80',
                ],
                'overview_ar' => 'أبحر عبر التاريخ الفرعوني العريق على متن باخرة نيلية 5 نجوم فاخرة بين الأقصر وأسوان، مع زيارة معابد الكرنك والأقصر وحتشبسوت ووادي الملوك ومعبد فيلة.',
                'overview_en' => 'Sail through ancient history aboard a luxury 5-star Nile cruise ship between Luxor and Aswan, visiting Karnak, Luxor Temple, Valley of the Kings, and Philae.',
                'included' => [
                    'ar' => ['إقامة كاملة (إفطار، غداء، عشاء) على الباخرة النيلية', 'جميع رسوم المزارات وتذاكر المعابد المدرجة بالبرنامج', 'مرشد سياحي مصري مرخص متخصص بالآثار', 'حفلات فلكلورية وموسيقى ليلية على متن السفينة'],
                    'en' => ['Full-board meals on 5-star Nile cruise', 'All temple entrance fees included', 'Expert licensed Egyptologist guide', 'Nightly onboard entertainment & folkloric shows'],
                ],
                'excluded' => [
                    'ar' => ['تذاكر الطيران للداخلية أو الدولية', 'ركوب المنطاد الطائر (الهوت إير بالون) بالأقصر (اختياري)'],
                    'en' => ['Flights', 'Hot Air Balloon ride in Luxor (optional)'],
                ],
                'itinerary' => [
                    ['day' => 1, 'title_ar' => 'الوصول لأسوان وزيارة السد العالي وفيلة', 'title_en' => 'Aswan Arrival & High Dam', 'description_ar' => 'استقبال في أسوان والتسكين بالباخرة وزيارة السد ومعبد فيلة.', 'description_en' => 'Reception in Aswan, embarkation, visiting High Dam and Philae Temple.'],
                    ['day' => 2, 'title_ar' => 'الإبحار وزيارة معبد كوم أمبو وإدفو', 'title_en' => 'Kom Ombo & Edfu Temples', 'description_ar' => 'الإبحار شمالاً وزيارة معبد كوم أمبو ومعبد حورس بإدفو.', 'description_en' => 'Scenic sailing to Kom Ombo and Edfu Temples.'],
                    ['day' => 3, 'title_ar' => 'الوصول للأقصر وزيارة البر الشرقي', 'title_en' => 'Arrival at Luxor & East Bank', 'description_ar' => 'عبور هاويس إسنا والوصول للأقصر، وزيارة معبدي الكرنك والأقصر.', 'description_en' => 'Crossing Esna Lock, visiting Karnak and Luxor Temples.'],
                    ['day' => 4, 'title_ar' => 'معالم البر الغربي ووادي الملوك', 'title_en' => 'West Bank & Valley of the Kings', 'description_ar' => 'زيارة وادي الملوك ومعبد حتشبسوت وتمثالي ممنون.', 'description_en' => 'Exploring Valley of the Kings, Hatshepsut Temple, and Colossi of Memnon.'],
                    ['day' => 5, 'title_ar' => 'المغادرة بعد الإفطار', 'title_en' => 'Disembarkation', 'description_ar' => 'الإفطار ومغادرة السفينة والتوصيل إلى محطة القطار أو المطار.', 'description_en' => 'Breakfast, check-out, and transfer to Luxor Airport.'],
                ],
            ],
            [
                'slug' => 'dubai-luxury-getaway',
                'title_ar' => 'دبي الحديثة وعالم الرفاهية - 5 أيام في قلب الخليج',
                'title_en' => 'Modern Dubai Luxury Getaway - 5 Days in the Heart of GCC',
                'destination_id' => $uae->id,
                'duration_days' => 5,
                'duration_nights' => 4,
                'price_kwd' => 195.000,
                'price_usd' => 640.00,
                'price_egp' => 11500.00,
                'b2b_discount_percent' => 10.00,
                'rating' => 4.90,
                'reviews_count' => 220,
                'badge_ar' => 'عطلات نهاية الأسبوع',
                'badge_en' => 'Weekend Escape',
                'featured' => true,
                'cover_image' => 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80',
                'gallery' => [
                    'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80',
                    'https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=800&q=80',
                ],
                'overview_ar' => 'تجربة خليجية مبهرة في دبي مع إقامة راقية بالقرب من برج خليفة ودبي مول، رحلة سفاري صحراوي بسيارات الدفع الرباعي وعشاء فاخر، ويخت خاص في مارينا دبي.',
                'overview_en' => 'Dazzling Dubai experience featuring upscale hotel near Burj Khalifa, 4x4 desert safari with BBQ dinner, and luxury Marina yacht cruise.',
                'included' => [
                    'ar' => ['فندق 5 نجوم شامل بوفيه الإفطار', 'سيارة خاصة طوال فترة الجولات', 'تذاكر قمة برج خليفة (الدور 124)', 'رحلة سفاري VIP وعشاء مشاوي'],
                    'en' => ['5-star hotel with breakfast', 'Private chauffeur for tours', 'Burj Khalifa At The Top tickets', 'VIP Desert Safari with BBQ dinner'],
                ],
                'excluded' => [
                    'ar' => ['تذاكر الطيران الدولي', 'ضريبة الدرهم السياحي بالفندق'],
                    'en' => ['International flights', 'Tourism Dirham fee'],
                ],
                'itinerary' => [
                    ['day' => 1, 'title_ar' => 'الوصول والاستقبال', 'title_en' => 'Arrival', 'description_ar' => 'استقبال خاص في مطار دبي والتوصيل للفندق.', 'description_en' => 'Airport pickup and hotel check-in.'],
                    ['day' => 2, 'title_ar' => 'دبي مول وبرج خليفة والنافورة', 'title_en' => 'Downtown Dubai & Burj Khalifa', 'description_ar' => 'زيارة برج خليفة وأكواريوم دبي وعروض النافورة الراقصة.', 'description_en' => 'Burj Khalifa, Dubai Aquarium, and fountain light show.'],
                    ['day' => 3, 'title_ar' => 'سفاري الصحراء دبي', 'title_en' => 'Desert Safari', 'description_ar' => 'مغامرة الكثبان الرملية وعشاء مشاوي وعروض فنية في مخيم بدوي.', 'description_en' => 'Dune bashing, camel riding, and BBQ dinner show in desert.'],
                    ['day' => 4, 'title_ar' => 'نخلة جميرا ومارينا دبي', 'title_en' => 'Palm Jumeirah & Marina', 'description_ar' => 'جولة النخلة وزيارة فندق أتلانتس ويخت مارينا دبي.', 'description_en' => 'Palm Jumeirah scenic tour and luxury Marina yacht ride.'],
                    ['day' => 5, 'title_ar' => 'التسوق والتوديع', 'title_en' => 'Shopping & Farewell', 'description_ar' => 'وقت حر للتسوق في مول الإمارات والتوصيل للمطار.', 'description_en' => 'Mall of the Emirates shopping and airport drop-off.'],
                ],
            ],
            [
                'slug' => 'georgia-tbilisi-kazbegi',
                'title_ar' => 'طبيعة وجبال جورجيا الخلابة - 6 أيام بين تبليسي وقازبكي',
                'title_en' => 'Georgia Nature & Mountains - 6 Days Tbilisi & Kazbegi',
                'destination_id' => $georgia->id,
                'duration_days' => 6,
                'duration_nights' => 5,
                'price_kwd' => 160.000,
                'price_usd' => 520.00,
                'price_egp' => 9400.00,
                'b2b_discount_percent' => 12.00,
                'rating' => 4.88,
                'reviews_count' => 142,
                'badge_ar' => 'طبيعة ومغامرة',
                'badge_en' => 'Nature & Adventure',
                'featured' => true,
                'cover_image' => 'https://images.unsplash.com/photo-1565008447742-97f6f38c985c?auto=format&fit=crop&w=1200&q=80',
                'gallery' => [
                    'https://images.unsplash.com/photo-1565008447742-97f6f38c985c?auto=format&fit=crop&w=800&q=80',
                ],
                'overview_ar' => 'اكتشف روعة جبال القوقاز وطبيعة جورجيا الساحرة مع جولات يومية إلى قازبكي وجبال الثلج، قلعة أنانوري، والتلفريك في تبليسي مع طقس رائع طوال العام.',
                'overview_en' => 'Discover the majesty of the Caucasus mountains and Georgian nature with trips to Kazbegi peaks, Ananuri fortress, and Tbilisi cable cars.',
                'included' => [
                    'ar' => ['إقامة 5 ليالي في فنادق 4/5 نجوم مع الإفطار', 'سيارة خاصة بسائق مرشد طوال البرنامج', 'جولة جبال قازبكي بسيارات جيب 4x4', 'شريحة إنترنت مجانية'],
                    'en' => ['5 nights in 4/5-star hotels with breakfast', 'Private vehicle & driver for all tours', '4x4 Jeep tour to Gergeti Trinity Church', 'Complimentary local SIM card'],
                ],
                'excluded' => [
                    'ar' => ['تذاكر الطيران', 'المصاريف الشخصية'],
                    'en' => ['Flights', 'Personal incidentals'],
                ],
                'itinerary' => [
                    ['day' => 1, 'title_ar' => 'الوصول لتبليسي', 'title_en' => 'Tbilisi Arrival', 'description_ar' => 'الاستقبال في المطار واستلام الغرف بالفندق وجولة مسائية.', 'description_en' => 'Airport welcome, check-in, and evening walk in Old Tbilisi.'],
                    ['day' => 2, 'title_ar' => 'معالم تبليسي القديمة', 'title_en' => 'Old Tbilisi & Cable Car', 'description_ar' => 'ركوب تلفريك ناريكالا وزيارة جسر السلام وحمامات الكبريت والشلال.', 'description_en' => 'Narikala cable car, Bridge of Peace, and sulfur baths.'],
                    ['day' => 3, 'title_ar' => 'جبال قازبكي وقلعة أنانوري', 'title_en' => 'Kazbegi Mountain & Ananuri', 'description_ar' => 'طريق الموت الخلاب وسد جينفالي وقلعة أنانوري وصعود قازبكي.', 'description_en' => 'Ananuri Fortress, Zhinvali Reservoir, and Gergeti church at Kazbegi.'],
                    ['day' => 4, 'title_ar' => 'مدينة الحب سغناغي وكاخيتي', 'title_en' => 'Sighnaghi & Kakheti', 'description_ar' => 'زيارة مزارع القوقاز وسور مدينة سغناغي التاريخي.', 'description_en' => 'Picturesque Sighnaghi town and panoramic valley views.'],
                    ['day' => 5, 'title_ar' => 'مدينة متسخيتا والتسوق', 'title_en' => 'Mtskheta & Shopping', 'description_ar' => 'العاصمة القديمة والتقاء النهرين ومول إيست بوينت للتسوق.', 'description_en' => 'Historic Mtskheta and East Point shopping mall.'],
                    ['day' => 6, 'title_ar' => 'توديع جورجيا', 'title_en' => 'Departure', 'description_ar' => 'النقل إلى مطار تبليسي الدولي للعودة.', 'description_en' => 'Check-out and transfer to Tbilisi Airport.'],
                ],
            ],
        ];

        foreach ($packages as $pkgData) {
            $itinerary = $pkgData['itinerary'];
            unset($pkgData['itinerary']);

            $package = Package::updateOrCreate(
                ['slug' => $pkgData['slug']],
                $pkgData
            );

            // Synchronize itinerary days
            $package->itineraryDays()->delete();
            foreach ($itinerary as $dayData) {
                $package->itineraryDays()->create($dayData);
            }
        }
    }
}
