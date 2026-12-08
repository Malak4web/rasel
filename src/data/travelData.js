// Data for Raseel Travels packages
export const packagesData = [
  {
    id: 'sharm-el-sheikh-luxury',
    slug: 'sharm-el-sheikh-luxury',
    title: {
      ar: 'رحلة شرم الشيخ الفاخرة - 5 أيام شاملة الإقامة والانتقالات',
      en: 'Luxury Sharm El Sheikh - 5 Days All-Inclusive with Transfers'
    },
    destinationId: 'egypt',
    destinationName: { ar: 'مصر - شرم الشيخ', en: 'Egypt - Sharm El Sheikh' },
    durationDays: 5,
    durationNights: 4,
    priceKWD: 145,
    priceEGP: 8500,
    priceUSD: 475,
    b2bDiscountPercent: 15,
    rating: 4.9,
    reviewsCount: 312,
    badge: { ar: 'الأكثر طلباً', en: 'Best Seller' },
    featured: true,
    coverImage: 'https://images.unsplash.com/photo-1544885935-98dd03b09034?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1544885935-98dd03b09034?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80'
    ],
    overview: {
      ar: 'برنامج سياحي متكامل لقضاء عطلة استثنائية في شرم الشيخ. إقامة في منتجع 5 نجوم مع وجبات كاملة، رحلة بحرية إلى جزيرة تيران، وسفاري صحراوي بالبيتش باجي.',
      en: 'A comprehensive travel package for an unforgettable stay in Sharm El Sheikh. 5-star resort with all-inclusive meals, Tiran Island yacht trip, and desert quad safari.'
    },
    included: {
      ar: [
        'إقامة 4 ليالي في منتجع 5 نجوم (شامل الوجبات والمشروبات)',
        'استقبال وتوديع من وإلى مطار شرم الشيخ بسيارات خاصة VIP',
        'رحلة بحرية باليخت إلى جزيرة تيران مع الغداء والمشروبات ومعدات السنوركلينج',
        'سفاري صحراوي بالبيتش باجي مع عشاء بدوي وحفلة فلكلورية',
        'مرشد سياحي مرافق ودعم على مدار الساعة 24/7'
      ],
      en: [
        '4 nights accommodation in 5-star resort (All-Inclusive)',
        'VIP Airport transfers to/from Sharm El Sheikh Airport',
        'Full-day Yacht trip to Tiran Island with lunch & snorkeling gear',
        'Quad bike desert safari with Bedouin dinner & folkloric show',
        'Dedicated tour guide and 24/7 assistance'
      ]
    },
    excluded: {
      ar: [
        'تذاكر الطيران الدولي (يمكن إضافتها عند الحجز حسب الرغبة)',
        'المصاريف الشخصية والإكراميات',
        'الأنشطة المائية الاختيارية غير المذكورة'
      ],
      en: [
        'International flights (can be added upon request)',
        'Personal expenses and tips',
        'Optional water sports not specified'
      ]
    },
    itinerary: [
      {
        day: 1,
        title: { ar: 'الوصول والاستقبال في الفندق', en: 'Arrival & Hotel Check-in' },
        description: {
          ar: 'الوصول لمطار شرم الشيخ، استقبال VIP من مندوب رسيل، النقل للمنتجع واستلام الغرف، ثم وقت حر للاسترخاء والاستمتاع بمرافق الفندق والشاطئ الخاص.',
          en: 'Arrival at Sharm airport, VIP pickup by Raseel representative, hotel check-in, and free evening to relax.'
        }
      },
      {
        day: 2,
        title: { ar: 'رحلة بحرية إلى جزيرة تيران والسنوركلينج', en: 'Tiran Island Yacht Cruise' },
        description: {
          ar: 'الإبحار باليخت الفاخر إلى جزيرة تيران مع وقفات للسباحة والسنوركلينج بين أروع الشعاب المرجانية، مع بوفيه غداء مفتوح على متن اليخت.',
          en: 'Full-day luxury yacht cruise around Tiran Island with snorkeling stops among coral reefs and onboard open buffet lunch.'
        }
      },
      {
        day: 3,
        title: { ar: 'يوم حر وسفاري الصحراء مع العشاء البدوي', en: 'Desert Quad Safari & Bedouin Dinner' },
        description: {
          ar: 'صباح حر على شاطئ البحر الأحمر، وعصراً الانطلاق في مغامرة السفاري بالدبابات الصحراوية ومشاهدة الغروب بين جبال سيناء ثم عشاء بدوي ممتع.',
          en: 'Leisure morning at the beach, followed by afternoon quad biking safari through Sinai mountains with Bedouin dinner.'
        }
      },
      {
        day: 4,
        title: { ar: 'جولة في خليج نعمة وسوهو سكوير', en: 'Naama Bay & Soho Square Tour' },
        description: {
          ar: 'جولة مسائية في سوهو سكوير والنافورة الراقصة والتسوق في خليج نعمة واستكشاف المعالم السياحية الحيوية.',
          en: 'Evening city tour exploring Soho Square, dancing fountain show, and shopping in bustling Naama Bay.'
        }
      },
      {
        day: 5,
        title: { ar: 'تسجيل المغادرة والعودة بسلامة الله', en: 'Check-out & Departure' },
        description: {
          ar: 'تناول الإفطار في الفندق، استكمال إجراءات المغادرة، والنقل إلى المطار برفقة مندوبنا للعودة بسلامة الله.',
          en: 'Breakfast, check-out, and private transfer to airport for departure.'
        }
      }
    ]
  },
  {
    id: 'istanbul-bosphorus-charm',
    slug: 'istanbul-bosphorus-charm',
    title: {
      ar: 'سحر إسطنبول والبوسفور - 7 أيام في أرقى فنادق تقسيم',
      en: 'Charm of Istanbul & Bosphorus - 7 Days in Taksim Premium Hotel'
    },
    destinationId: 'turkey',
    destinationName: { ar: 'تركيا - إسطنبول', en: 'Turkey - Istanbul' },
    durationDays: 7,
    durationNights: 6,
    priceKWD: 220,
    priceEGP: 12900,
    priceUSD: 720,
    b2bDiscountPercent: 12,
    rating: 4.85,
    reviewsCount: 248,
    badge: { ar: 'عرض عائلي', en: 'Family Offer' },
    featured: true,
    coverImage: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1541432901042-2d8bd64b4a9b?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1569154941061-e231b4725ef1?auto=format&fit=crop&w=800&q=80'
    ],
    overview: {
      ar: 'استمتع بأسبوع ساحر بين عبق التاريخ وسحر البوسفور. إقامة راقية بالقرب من ميدان تقسيم مع جولات يومية لمعالم السلطان أحمد وجزر الأميرات وبورصة الخضراء.',
      en: 'Enjoy a magical week between historic landmarks and Bosphorus views. Luxury stay near Taksim with daily tours to Sultanahmet, Princes Islands, and green Bursa.'
    },
    included: {
      ar: [
        'إقامة 6 ليالي في فندق 5 نجوم شامل الإفطار اليومي',
        'توصيل خاص من وإلى مطار إسطنبول الدولي بسيارة مرسيدس فيتو VIP',
        'جولة معالم إسطنبول التاريخية (آيا صوفيا، جامع السلطان أحمد، قصر توبكابي)',
        'رحلة بحرية خاصة في مضيق البوسفور مع وجبة غداء',
        'رحلة يوم كامل إلى جزر الأميرات مع ركوب العربات الكهربائية',
        'مرشد سياحي يتحدث العربية'
      ],
      en: [
        '6 nights stay at 5-star hotel with daily breakfast',
        'Private VIP Mercedes Vito airport transfers',
        'Full-day historical city tour (Hagia Sophia, Blue Mosque, Topkapi)',
        'Private Bosphorus cruise with lunch',
        'Full-day Princes’ Islands tour',
        'Arabic/English speaking professional tour guide'
      ]
    },
    excluded: {
      ar: ['تذاكر الطيران الدولي', 'رسوم التأشيرة الإلكترونية', 'الأنشطة الاختيارية'],
      en: ['International airfare', 'E-visa fees', 'Personal expenses']
    },
    itinerary: [
      {
        day: 1,
        title: { ar: 'الاستقبال في المطار والتسكين', en: 'Arrival & Welcome' },
        description: { ar: 'الاستقبال بسيارة خاصة والتوصيل للفندق واستلام الغرف مع جولة استكشافية حرة في شارع الاستقلال.', en: 'Airport reception, VIP transfer to hotel, free evening at Istiklal Street.' }
      },
      {
        day: 2,
        title: { ar: 'معالم إسطنبول التاريخية', en: 'Historic Istanbul Landmarks' },
        description: { ar: 'زيارة آيا صوفيا ومسجد السلطان أحمد وقصر توبكابي والبازار الكبير المسقوف.', en: 'Guided tour to Hagia Sophia, Blue Mosque, Topkapi Palace and Grand Bazaar.' }
      },
      {
        day: 3,
        title: { ar: 'رحلة البوسفور وتل العرائس', en: 'Bosphorus Cruise & Camlica Hill' },
        description: { ar: 'رحلة بحرية في مضيق البوسفور، ثم الصعود إلى تل العرائس للاستمتاع بأجمل إطلالة بانورامية على شطري المدينة.', en: 'Bosphorus scenic boat tour and panoramic view from Camlica Hill.' }
      },
      {
        day: 4,
        title: { ar: 'رحلة جزر الأميرات الساحرة', en: 'Princes’ Islands Excursion' },
        description: { ar: 'ركوب العبارة إلى جزيرة بيوك أضا والاستمتاع بالطبيعة الخلابة وركوب الدراجات والعربات.', en: 'Ferry trip to Buyukada island with nature walks and relaxed dining.' }
      },
      {
        day: 5,
        title: { ar: 'رحلة اختيارية لبورصة والتلفريك', en: 'Optional Bursa & Cable Car Tour' },
        description: { ar: 'زيارة جبل أولوداغ وتلفريك بورصة والشجرة المعمرة ومصانع الحلقوم التركي العريق.', en: 'Day trip to Uludag Mountain, Bursa cable car, and historic bazaars.' }
      },
      {
        day: 6,
        title: { ar: 'يوم حر للتسوق في مولات إسطنبول', en: 'Shopping & Free Day' },
        description: { ar: 'يوم مخصص للتسوق في مول أوف إسطنبول وزورلو سنتر وجواهر مول وتناول العشاء.', en: 'Leisure day shopping in premier malls (Mall of Istanbul, Zorlu, Cevahir).' }
      },
      {
        day: 7,
        title: { ar: 'تسجيل الخروج والعودة', en: 'Departure' },
        description: { ar: 'الإفطار بالفندق وتسليم الغرف ثم النقل للمطار للعودة بسلامة الله.', en: 'Breakfast, check-out and VIP transfer back to airport.' }
      }
    ]
  },
  {
    id: 'hurghada-red-sea-escape',
    slug: 'hurghada-red-sea-escape',
    title: {
      ar: 'منتجعات الغردقة والبحر الأحمر - 4 أيام من الاسترخاء الفاخر',
      en: 'Hurghada Red Sea Getaway - 4 Days Luxury Resort'
    },
    destinationId: 'egypt',
    destinationName: { ar: 'مصر - الغردقة', en: 'Egypt - Hurghada' },
    durationDays: 4,
    durationNights: 3,
    priceKWD: 125,
    priceEGP: 7200,
    priceUSD: 410,
    b2bDiscountPercent: 14,
    rating: 4.8,
    reviewsCount: 195,
    badge: { ar: 'شامل كلياً', en: 'All Inclusive' },
    featured: true,
    coverImage: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=800&q=80'
    ],
    overview: {
      ar: 'إجازة شاطئية نقية في الغردقة مع إقامة 5 نجوم ألترا شامل، شواطئ رملية ذهبية، أكوا بارك عالمية، ورحلة بحرية إلى جزيرة الجفتون الساحرة.',
      en: 'Pure beach retreat in Hurghada featuring 5-star Ultra All-Inclusive resort, crystal turquoise waters, aqua park, and Giftun Island excursion.'
    },
    included: {
      ar: ['إقامة شاملة الوجبات والمشروبات والوجبات الخفيفة', 'انتقالات المطار الخاصة', 'رحلة جزيرة الجفتون', 'دخول غير محدود للأكوا بارك'],
      en: ['Ultra All-Inclusive meals & drinks', 'Private airport transfers', 'Giftun Island boat tour', 'Unlimited Aqua Park access']
    },
    excluded: {
      ar: ['الطيران الدولي', 'المشتريات الشخصية'],
      en: ['International flights', 'Personal incidentals']
    },
    itinerary: [
      { day: 1, title: { ar: 'الوصول والاسترخاء', en: 'Arrival & Relax' }, description: { ar: 'الاستقبال في المطار والتسكين في المنتجع والاستمتاع بالشاطئ.', en: 'Reception, resort check-in, and private beach relaxation.' } },
      { day: 2, title: { ar: 'رحلة جزيرة الجفتون البحرية', en: 'Giftun Island Tour' }, description: { ar: 'يوم بحري رائع مع وقفات غطس وسنوركلينج وغداء شهي.', en: 'Full-day boat trip to Orange Bay / Giftun island with snorkeling.' } },
      { day: 3, title: { ar: 'سفاري أو يوم أكوا بارك وسبا', en: 'Aqua Park & Spa Day' }, description: { ar: 'يوم ترفيهي عائلي في الألعاب المائية وجلسات الاسترخاء بالسبا.', en: 'Fun-filled day at resort aqua park and wellness spa.' } },
      { day: 4, title: { ar: 'تسجيل الخروج والمغادرة', en: 'Check-out & Flight Home' }, description: { ar: 'الإفطار وتوديع المنتجع ثم النقل إلى المطار.', en: 'Breakfast and private transfer to Hurghada Airport.' } }
    ]
  },
  {
    id: 'luxor-aswan-nile-cruise',
    slug: 'luxor-aswan-nile-cruise',
    title: {
      ar: 'كروز النيل الساحر بين الأقصر وأسوان - 5 أيام في قلب الحضارة',
      en: 'Historic Nile Cruise Luxor & Aswan - 5 Days 5-Star Floating Hotel'
    },
    destinationId: 'egypt',
    destinationName: { ar: 'مصر - الأقصر وأسوان', en: 'Egypt - Luxor & Aswan' },
    durationDays: 5,
    durationNights: 4,
    priceKWD: 175,
    priceEGP: 9800,
    priceUSD: 575,
    b2bDiscountPercent: 15,
    rating: 4.95,
    reviewsCount: 167,
    badge: { ar: 'رحلة ثقافية VIP', en: 'VIP Cultural' },
    featured: true,
    coverImage: 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1568322445389-f64ac2515020?auto=format&fit=crop&w=800&q=80'
    ],
    overview: {
      ar: 'أبحر عبر التاريخ الفرعوني العريق على متن باخرة نيلية 5 نجوم فاخرة بين الأقصر وأسوان، مع زيارة معابد الكرنك والأقصر وحتشبسوت ووادي الملوك ومعبد فيلة.',
      en: 'Sail through ancient history aboard a luxury 5-star Nile cruise ship between Luxor and Aswan, visiting Karnak, Luxor Temple, Valley of the Kings, and Philae.'
    },
    included: {
      ar: ['إقامة كاملة (إفطار، غداء، عشاء) على الباخرة النيلية', 'جميع رسوم المزارات وتذاكر المعابد المدرجة بالبرنامج', 'مرشد سياحي مصري مرخص متخصص بالآثار', 'حفلات فلكلورية وموسيقى ليلية على متن السفينة'],
      en: ['Full-board meals on 5-star Nile cruise', 'All temple entrance fees included', 'Expert licensed Egyptologist guide', 'Nightly onboard entertainment & folkloric shows']
    },
    excluded: {
      ar: ['تذاكر الطيران للداخلية أو الدولية', 'ركوب المنطاد الطائر (الهوت إير بالون) بالأقصر (اختياري)'],
      en: ['Flights', 'Hot Air Balloon ride in Luxor (optional)']
    },
    itinerary: [
      { day: 1, title: { ar: 'الوصول لأسوان وزيارة السد العالي وفيلة', en: 'Aswan Arrival & High Dam' }, description: { ar: 'استقبال في أسوان والتسكين بالباخرة وزيارة السد ومعبد فيلة.', en: 'Reception in Aswan, embarkation, visiting High Dam and Philae Temple.' } },
      { day: 2, title: { ar: 'الإبحار وزيارة معبد كوم أمبو وإدفو', en: 'Kom Ombo & Edfu Temples' }, description: { ar: 'الإبحار شمالاً وزيارة معبد كوم أمبو ومعبد حورس بإدفو.', en: 'Scenic sailing to Kom Ombo and Edfu Temples.' } },
      { day: 3, title: { ar: 'الوصول للأقصر وزيارة البر الشرقي', en: 'Arrival at Luxor & East Bank' }, description: { ar: 'عبور هاويس إسنا والوصول للأقصر، وزيارة معبدي الكرنك والأقصر.', en: 'Crossing Esna Lock, visiting Karnak and Luxor Temples.' } },
      { day: 4, title: { ar: 'معالم البر الغربي ووادي الملوك', en: 'West Bank & Valley of the Kings' }, description: { ar: 'زيارة وادي الملوك ومعبد حتشبسوت وتمثالي ممنون.', en: 'Exploring Valley of the Kings, Hatshepsut Temple, and Colossi of Memnon.' } },
      { day: 5, title: { ar: 'المغادرة بعد الإفطار', en: 'Disembarkation' }, description: { ar: 'الإفطار ومغادرة السفينة والتوصيل إلى محطة القطار أو المطار.', en: 'Breakfast, check-out, and transfer to Luxor Airport.' } }
    ]
  },
  {
    id: 'dubai-luxury-getaway',
    slug: 'dubai-luxury-getaway',
    title: {
      ar: 'دبي الحديثة وعالم الرفاهية - 5 أيام في قلب الخليج',
      en: 'Modern Dubai Luxury Getaway - 5 Days in the Heart of GCC'
    },
    destinationId: 'uae',
    destinationName: { ar: 'الإمارات - دبي', en: 'UAE - Dubai' },
    durationDays: 5,
    durationNights: 4,
    priceKWD: 195,
    priceEGP: 11500,
    priceUSD: 640,
    b2bDiscountPercent: 10,
    rating: 4.9,
    reviewsCount: 220,
    badge: { ar: 'عطلات نهاية الأسبوع', en: 'Weekend Escape' },
    featured: true,
    coverImage: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=800&q=80'
    ],
    overview: {
      ar: 'تجربة خليجية مبهرة في دبي مع إقامة راقية بالقرب من برج خليفة ودبي مول، رحلة سفاري صحراوي بسيارات الدفع الرباعي وعشاء فاخر، ويخت خاص في مارينا دبي.',
      en: 'Dazzling Dubai experience featuring upscale hotel near Burj Khalifa, 4x4 desert safari with BBQ dinner, and luxury Marina yacht cruise.'
    },
    included: {
      ar: ['فندق 5 نجوم شامل بوفيه الإفطار', 'سيارة خاصة طوال فترة الجولات', 'تذاكر قمة برج خليفة (الدور 124)', 'رحلة سفاري VIP وعشاء مشاوي'],
      en: ['5-star hotel with breakfast', 'Private chauffeur for tours', 'Burj Khalifa At The Top tickets', 'VIP Desert Safari with BBQ dinner']
    },
    excluded: {
      ar: ['تذاكر الطيران الدولي', 'ضريبة الدرهم السياحي بالفندق'],
      en: ['International flights', 'Tourism Dirham fee']
    },
    itinerary: [
      { day: 1, title: { ar: 'الوصول والاستقبال', en: 'Arrival' }, description: { ar: 'استقبال خاص في مطار دبي والتوصيل للفندق.', en: 'Airport pickup and hotel check-in.' } },
      { day: 2, title: { ar: 'دبي مول وبرج خليفة والنافورة', en: 'Downtown Dubai & Burj Khalifa' }, description: { ar: 'زيارة برج خليفة وأكواريوم دبي وعروض النافورة الراقصة.', en: 'Burj Khalifa, Dubai Aquarium, and fountain light show.' } },
      { day: 3, title: { ar: 'سفاري الصحراء دبي', en: 'Desert Safari' }, description: { ar: 'مغامرة الكثبان الرملية وعشاء مشاوي وعروض فنية في مخيم بدوي.', en: 'Dune bashing, camel riding, and BBQ dinner show in desert.' } },
      { day: 4, title: { ar: 'نخلة جميرا ومارينا دبي', en: 'Palm Jumeirah & Marina' }, description: { ar: 'جولة النخلة وزيارة فندق أتلانتس ويخت مارينا دبي.', en: 'Palm Jumeirah scenic tour and luxury Marina yacht ride.' } },
      { day: 5, title: { ar: 'التسوق والتوديع', en: 'Shopping & Farewell' }, description: { ar: 'وقت حر للتسوق في مول الإمارات والتوصيل للمطار.', en: 'Mall of the Emirates shopping and airport drop-off.' } }
    ]
  },
  {
    id: 'georgia-tbilisi-kazbegi',
    slug: 'georgia-tbilisi-kazbegi',
    title: {
      ar: 'طبيعة وجبال جورجيا الخلابة - 6 أيام بين تبليسي وقازبكي',
      en: 'Georgia Nature & Mountains - 6 Days Tbilisi & Kazbegi'
    },
    destinationId: 'georgia',
    destinationName: { ar: 'جورجيا - تبليسي', en: 'Georgia - Tbilisi' },
    durationDays: 6,
    durationNights: 5,
    priceKWD: 160,
    priceEGP: 9400,
    priceUSD: 520,
    b2bDiscountPercent: 12,
    rating: 4.88,
    reviewsCount: 142,
    badge: { ar: 'طبيعة ومغامرة', en: 'Nature & Adventure' },
    featured: true,
    coverImage: 'https://images.unsplash.com/photo-1565008447742-97f6f38c985c?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1565008447742-97f6f38c985c?auto=format&fit=crop&w=800&q=80'
    ],
    overview: {
      ar: 'اكتشف روعة جبال القوقاز وطبيعة جورجيا الساحرة مع جولات يومية إلى قازبكي وجبال الثلج، قلعة أنانوري، والتلفريك في تبليسي مع طقس رائع طوال العام.',
      en: 'Discover the majesty of the Caucasus mountains and Georgian nature with trips to Kazbegi peaks, Ananuri fortress, and Tbilisi cable cars.'
    },
    included: {
      ar: ['إقامة 5 ليالي في فنادق 4/5 نجوم مع الإفطار', 'سيارة خاصة بسائق مرشد طوال البرنامج', 'جولة جبال قازبكي بسيارات جيب 4x4', 'شريحة إنترنت مجانية'],
      en: ['5 nights in 4/5-star hotels with breakfast', 'Private vehicle & driver for all tours', '4x4 Jeep tour to Gergeti Trinity Church', 'Complimentary local SIM card']
    },
    excluded: {
      ar: ['تذاكر الطيران', 'المصاريف الشخصية'],
      en: ['Flights', 'Personal incidentals']
    },
    itinerary: [
      { day: 1, title: { ar: 'الوصول لتبليسي', en: 'Tbilisi Arrival' }, description: { ar: 'الاستقبال في المطار واستلام الغرف بالفندق وجولة مسائية.', en: 'Airport welcome, check-in, and evening walk in Old Tbilisi.' } },
      { day: 2, title: { ar: 'معالم تبليسي القديمة', en: 'Old Tbilisi & Cable Car' }, description: { ar: 'ركوب تلفريك ناريكالا وزيارة جسر السلام وحمامات الكبريت والشلال.', en: 'Narikala cable car, Bridge of Peace, and sulfur baths.' } },
      { day: 3, title: { ar: 'جبال قازبكي وقلعة أنانوري', en: 'Kazbegi Mountain & Ananuri' }, description: { ar: 'طريق الموت الخلاب وسد جينفالي وقلعة أنانوري وصعود قازبكي.', en: 'Ananuri Fortress, Zhinvali Reservoir, and Gergeti church at Kazbegi.' } },
      { day: 4, title: { ar: 'مدينة الحب سغناغي وكاخيتي', en: 'Sighnaghi & Kakheti' }, description: { ar: 'زيارة مزارع القوقاز وسور مدينة سغناغي التاريخي.', en: 'Picturesque Sighnaghi town and panoramic valley views.' } },
      { day: 5, title: { ar: 'مدينة متسخيتا والتسوق', en: 'Mtskheta & Shopping' }, description: { ar: 'العاصمة القديمة والتقاء النهرين ومول إيست بوينت للتسوق.', en: 'Historic Mtskheta and East Point shopping mall.' } },
      { day: 6, title: { ar: 'توديع جورجيا', en: 'Departure' }, description: { ar: 'النقل إلى مطار تبليسي الدولي للعودة.', en: 'Check-out and transfer to Tbilisi Airport.' } }
    ]
  }
];

export const destinationsData = [
  {
    id: 'egypt',
    name: { ar: 'مصر', en: 'Egypt' },
    title: { ar: 'مصر - مهد الحضارة وسحر الشواطئ', en: 'Egypt - Cradle of Civilization & Red Sea' },
    image: 'https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=800&q=80',
    count: 3,
    description: {
      ar: 'وجهة العرب المفضلة طوال العام. تجمع بين أروع شواطئ البحر الأحمر في شرم الشيخ والغردقة، وسحر التاريخ الخالد في القاهرة والأقصر وأسوان.',
      en: 'The top travel hub combining pristine Red Sea beaches in Sharm El Sheikh & Hurghada with timeless archaeological wonders in Luxor & Aswan.'
    },
    popularCities: ['شرم الشيخ', 'الغردقة', 'الأقصر وأسوان', 'القاهرة']
  },
  {
    id: 'turkey',
    name: { ar: 'تركيا', en: 'Turkey' },
    title: { ar: 'تركيا - بين الشرق والغرب', en: 'Turkey - Bridge Between Continents' },
    image: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=800&q=80',
    count: 1,
    description: {
      ar: 'طبيعة خلابة، تاريخ عثماني عريق، وتسوق لا ينتهي في شوارع إسطنبول الساحرة ومضيق البوسفور.',
      en: 'Mesmerizing landscapes, Ottoman architecture, and vibrant bazaars across Istanbul and the Bosphorus.'
    },
    popularCities: ['إسطنبول', 'بورصة', 'أنطاليا', 'طرابزون']
  },
  {
    id: 'uae',
    name: { ar: 'الإمارات', en: 'UAE' },
    title: { ar: 'الإمارات - قمة الفخامة والتطور', en: 'UAE - Ultimate Luxury & Wonder' },
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80',
    count: 1,
    description: {
      ar: 'أرقى المنتجعات، أطول ناطحات السحاب، ومراكز التسوق والترفيه العالمية المناسبة لجميع أفراد العائلة.',
      en: 'World-renowned luxury hospitality, theme parks, and futuristic entertainment for families and business travelers.'
    },
    popularCities: ['دبي', 'أبوظبي', 'الشارقة']
  },
  {
    id: 'georgia',
    name: { ar: 'جورجيا', en: 'Georgia' },
    title: { ar: 'جورجيا - لؤلؤة القوقاز الخضراء', en: 'Georgia - Pearl of the Caucasus' },
    image: 'https://images.unsplash.com/photo-1565008447742-97f6f38c985c?auto=format&fit=crop&w=800&q=80',
    count: 1,
    description: {
      ar: 'جبال ثلجية، ينابيع معدنية، وسهول خضراء خلابة مع سهولة السفر بدون تأشيرة لمعظم مواطني ومقيمي الخليج.',
      en: 'Majestic Caucasus mountain peaks, refreshing springs, and lush valleys with easy visa access.'
    },
    popularCities: ['تبليسي', 'باتومي', 'قازبكي', 'بورجومي']
  }
];

export const specialOffersData = [
  {
    id: 'offer-autumn-sharm',
    title: { ar: 'عرض خريف وشتاء شرم الشيخ 2026', en: 'Autumn & Winter Sharm 2026 Special' },
    discount: '25% خصم',
    tag: { ar: 'لفترة محدودة', en: 'Limited Time' },
    originalPriceKWD: 195,
    offerPriceKWD: 145,
    validUntil: '2026-11-30',
    image: 'https://images.unsplash.com/photo-1544885935-98dd03b09034?auto=format&fit=crop&w=800&q=80',
    description: {
      ar: 'شامل تذاكر الطيران، إقامة كاملة 5 نجوم، مع يخت جزيرة تيران وسفاري سيناء مجاناً عند الحجز لشخصين.',
      en: 'Includes 5-star all-inclusive hotel, airport VIP transfers, plus complimentary Tiran yacht trip when booking for two.'
    }
  },
  {
    id: 'offer-istanbul-family',
    title: { ar: 'باقة العائلة المميزة في إسطنبول', en: 'Istanbul Premium Family Package' },
    discount: '30% خصم للأطفال',
    tag: { ar: 'عرض عائلي', en: 'Family Deal' },
    originalPriceKWD: 290,
    offerPriceKWD: 220,
    validUntil: '2026-12-15',
    image: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=800&q=80',
    description: {
      ar: 'أجنحة فندقية واسعة بإطلالة البوسفور، جولات بسيارة خاصة، وسائق مرشد يتحدث العربية طوال الإقامة.',
      en: 'Spacious Bosphorus view suites, private minivan transport, and Arabic speaking driver throughout the stay.'
    }
  }
];

export const reviewsData = [
  {
    id: 1,
    name: 'عبدالله المطيري',
    country: 'الكويت',
    role: 'مسافر عائلي',
    rating: 5,
    comment: {
      ar: 'تعامل راقي جداً من شركة رسيل، حجزنا رحلة شرم الشيخ وكان الاستقبال بالمطار دقيق ومنظم، والفندق 5 نجوم بوفيه ممتاز ولا غلطة. شكراً لفريق الدعم على مدار الساعة!',
      en: 'Exceptional service from Raseel Travels. Our Sharm trip was flawlessly organized with VIP airport pickup and 5-star resort. 24/7 support was always attentive.'
    },
    trip: 'رحلة شرم الشيخ الفاخرة'
  },
  {
    id: 2,
    name: 'سارة الشمري',
    country: 'الكويت',
    role: 'رحلة شهر عسل',
    rating: 5,
    comment: {
      ar: 'أفضل وكالة سفريات تعاملت معها في الكويت. صمموا لنا برنامج شهر عسل في إسطنبول وبورصة بدقة واهتمام بالتفاصيل والهدايا الترحيبية بالفندق أسعدتنا كثيراً.',
      en: 'Best travel agency in Kuwait! They tailored our honeymoon in Istanbul & Bursa with so much personal care and complimentary welcome perks.'
    },
    trip: 'سحر إسطنبول والبوسفور'
  },
  {
    id: 3,
    name: 'أحمد الدوسري',
    country: 'السعودية',
    role: 'مسافر دائم',
    rating: 5,
    comment: {
      ar: 'كروز النيل بين الأقصر وأسوان كانت تجربة خيالية للأهل. المرشد السياحي كان موسوعة علمية والباخرة فاخرة ونظيفة جداً. أسعارهم واضحة بدون أي رسوم خفية.',
      en: 'The Nile cruise between Luxor and Aswan was unforgettable. The tour guide was an expert, the cruise was ultra clean, and pricing was completely transparent.'
    },
    trip: 'كروز النيل الأقصر وأسوان'
  }
];

export const blogPostsData = [
  {
    id: 'guide-sharm-el-sheikh-2026',
    slug: 'guide-sharm-el-sheikh-2026',
    title: {
      ar: 'دليلك الشامل لزيارة شرم الشيخ 2026: أفضل الفنادق والأنشطة والرحلات البحرية',
      en: 'Ultimate Sharm El Sheikh Travel Guide 2026: Top Hotels & Sea Activities'
    },
    category: { ar: 'أدلة السفر', en: 'Travel Guides' },
    date: '10 سبتمبر 2026',
    readTime: '5 دقائق قراءة',
    image: 'https://images.unsplash.com/photo-1544885935-98dd03b09034?auto=format&fit=crop&w=800&q=80',
    summary: {
      ar: 'كل ما تحتاج لمعرفته قبل السفر إلى شرم الشيخ: أفضل أوقات الزيارة، أهم معالم الغوص والسنوركلينج، ونصائح حجز المنتجعات الشاملة.',
      en: 'Everything you need to know before visiting Sharm El Sheikh: best seasons, top diving spots, and all-inclusive resort tips.'
    },
    content: {
      ar: `
        <h3>لماذا تعتبر شرم الشيخ الوجهة المثالية للمسافر الخليجي؟</h3>
        <p>تتميز شرم الشيخ بجمال شواطئها الهادئة ودفء طقسها طوال العام، فضلاً عن قرب المسافة الجوية من دول الخليج العربي. تقدم المدينة خيارات إقامة فاخرة تناسب العائلات والأزواج ومحبي المغامرات المائية.</p>
        <h3>أفضل الأنشطة في شرم الشيخ:</h3>
        <ul>
          <li><strong>رحلات اليخت إلى محمية رأس محمد وجزيرة تيران:</strong> حيث تقع واحدة من أجمل المحميات البحرية والشعاب المرجانية في العالم.</li>
          <li><strong>سفاري صحراء سيناء:</strong> تجربة قيادة الدبابات الصحراوية والاستمتاع بعشاء بدوي على أضواء الشموع تحت سماء مرصعة بالنجوم.</li>
          <li><strong>سوهو سكوير وخليج نعمة:</strong> مراكز حيوية تضم عروض النافورة الراقصة وأرقى المطاعم والمقاهي العالمية.</li>
        </ul>
        <p>مع شركة رسيل للسياحة والسفر، نوفر لك برامج متكاملة تضمن لك ولعائلتك تجربة استثنائية من البداية وحتى العودة.</p>
      `,
      en: `
        <h3>Why Sharm El Sheikh is the Perfect Getaway</h3>
        <p>Known for crystal turquoise waters, warm weather year-round, and top tier hospitality, Sharm El Sheikh remains a premier choice for Gulf travelers.</p>
      `
    }
  },
  {
    id: 'tips-for-booking-istanbul',
    slug: 'tips-for-booking-istanbul',
    title: {
      ar: '7 نصائح ذهبية قبل حجز رحلتك القادمة إلى إسطنبول وتركيا',
      en: '7 Golden Tips Before Booking Your Next Trip to Istanbul'
    },
    category: { ar: 'نصائح السفر', en: 'Travel Tips' },
    date: '02 سبتمبر 2026',
    readTime: '4 دقائق قراءة',
    image: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=800&q=80',
    summary: {
      ar: 'نصائح لا غنى عنها لاختيار مكان الإقامة المناسب، تفادي الازدحام، والاستمتاع بأجمل تجارب البوسفور والمطاعم العثمانية.',
      en: 'Essential advice on selecting prime hotel locations, avoiding traffic, and experiencing authentic Bosphorus cuisine.'
    },
    content: {
      ar: `
        <h3>اختيار الفندق في إسطنبول</h3>
        <p>يعد اختيار موقع الفندق هو العامل الأهم في نجاح رحلتك إلى إسطنبول. يفضل الكثير من المسافرين الإقامة بالقرب من ميدان تقسيم أو منطقة نيشانتاشي الراقية لسهولة الوصول إلى التسوق والمطاعم.</p>
      `,
      en: `
        <h3>Choosing the Right Neighborhood in Istanbul</h3>
        <p>Location is paramount. Staying near Taksim or upscale Nisantasi ensures seamless access to dining and landmarks.</p>
      `
    }
  }
];

export const faqsData = [
  {
    category: { ar: 'الحجوزات والأسعار', en: 'Bookings & Pricing' },
    question: {
      ar: 'كيف يمكنني حجز رحلة سياحية مع شركة رسيل؟',
      en: 'How can I book a travel package with Raseel Travels?'
    },
    answer: {
      ar: 'يمكنك الحجز بسهولة مباشرة عبر موقعنا الإلكتروني باختيار البرنامج وتعبئة نموذج الحجز السريع، أو عبر التواصل المباشر مع مستشاري السفر لدينا عبر الهاتف أو الواتساب على الرقم 22284645 (+965).',
      en: 'You can book directly through our website by selecting your package and filling the quick booking form, or by contacting our travel advisors via phone/WhatsApp at +965 22284645.'
    }
  },
  {
    category: { ar: 'الحجوزات والأسعار', en: 'Bookings & Pricing' },
    question: {
      ar: 'هل تشمل الأسعار المعروضة تذاكر الطيران الدولي؟',
      en: 'Do the package prices include international airfare?'
    },
    answer: {
      ar: 'الأسعار المعروضة في الباقات تشمل الإقامة الفاخرة، الانتقالات الخاصة، والجولات السياحية ووجبات الطعام المذكورة. ويمكننا إصدار تذاكر الطيران الدولي على أي خطوط جوية بأسعار تفضيلية حسب تاريخ سفرك ورغبتك.',
      en: 'Package prices include luxury accommodation, private VIP transfers, tours, and meals as specified. International flights can be added upon your request at preferential rates.'
    }
  },
  {
    category: { ar: 'بوابة الوكلاء B2B', en: 'B2B Agent Portal' },
    question: {
      ar: 'كيف تعمل بوابة الوكلاء B2B وما هي الشروط؟',
      en: 'How does the B2B Agent Portal work and what are the requirements?'
    },
    answer: {
      ar: 'توفر بوابة الوكلاء لشركات السياحة ومكاتب السفر أسعاراً مخفضة خاصة وعمولات فورية. للتسجيل، يكفي إنشاء حساب وكيل وتقديم بيانات السجل التجاري والترخيص السياحي ليتم اعتماده وتفعيله فوراً من قبل الإدارة.',
      en: 'The B2B Portal provides travel agencies with special discounted partner rates and custom commissions. Simply register your agency with commercial license details to get verified by our management.'
    }
  },
  {
    category: { ar: 'السياسات والتعديل', en: 'Policies & Changes' },
    question: {
      ar: 'ما هي سياسة الإلغاء وتعديل تواريخ الرحلات؟',
      en: 'What is the cancellation and rescheduling policy?'
    },
    answer: {
      ar: 'نحن نتبع سياسة مرنة وشفافة. يمكن التعديل أو الإلغاء مجاناً حتى 14 يوماً قبل موعد الرحلة (تطبق شروط سياسات الفنادق والطيران)، ويتم توضيح كافة الشروط الخاصة بكل باقة في العقد.',
      en: 'We offer flexible and transparent policies. Most packages allow free cancellation or date modification up to 14 days before departure (subject to airline and hotel partner terms).'
    }
  },
  {
    category: { ar: 'الدعم والمساعدة', en: 'Support & Assistance' },
    question: {
      ar: 'هل يتوفر دعم ومرافقة أثناء الرحلة؟',
      en: 'Is there support and assistance during the trip?'
    },
    answer: {
      ar: 'نعم بكل تأكيد! نحن في رسيل نعاملك كفرد من العائلة. يتوفر فريق دعم ومتابعة محلي على مدار الساعة 24/7 طوال فترة رحلتك من لحظة وصولك المطار وحتى عودتك بسلام.',
      en: 'Yes, absolutely! We provide dedicated 24/7 in-destination assistance from the moment you land until your safe return home.'
    }
  }
];

export const companyInfo = {
  name: { ar: 'شركة رسيل للسياحة والسفر', en: 'Raseel Travels & Tourism' },
  slogan: { ar: 'بوابتك من الكويت إلى العالم', en: 'From Kuwait to the World' },
  country: { ar: 'دولة الكويت', en: 'State of Kuwait' },
  address: {
    ar: 'مجمع السيمفوني / الشركة التجارية العقارية، محافظة حولي، منطقة السالمية، شارع سالم المبارك، قطعة 2، قسيمة 13، رقم الوحدة 35، الدور م1، الكويت',
    en: 'Symphony Style Mall (Al-Tijaria Real Estate), Hawalli Governorate, Salmiya, Salem Al-Mubarak St., Block 2, Plot 13, Unit 35, Mezzanine 1 (M1), Kuwait'
  },
  addressShort: {
    ar: 'مجمع السيمفوني، السالمية، شارع سالم المبارك، قطعة 2، الدور م1، وحدة 35، الكويت',
    en: 'Symphony Style Mall, Salmiya, Salem Al-Mubarak St., Block 2, M1, Unit 35, Kuwait'
  },
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Symphony+Style+Mall+Salem+Al-Mubarak+Street+Salmiya+Kuwait',
  mapsEmbedUrl: 'https://www.google.com/maps?q=Symphony+Style+Mall+Salem+Al-Mubarak+Street+Salmiya+Kuwait&output=embed',
  phone: '+965 22284645',
  phoneDisplay: '22284645',
  whatsapp: '+96522284645',
  email: 'info@raseeltravels.com.kw',
  instagram: '@raseel_travel',
  instagramUrl: 'https://instagram.com/raseel_travel',
  website: 'https://raseeltravels.com.kw',
  experienceYears: '25+',
  clientsCount: '200,000+',
  satisfactionRate: '99%'
};
