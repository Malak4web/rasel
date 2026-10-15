<template>
  <div class="space-y-20 pb-20">
    <!-- HERO SECTION (Light, Bright & Inspiring with Curated Travel Photography) -->
    <section class="relative min-h-[85vh] flex items-center justify-center overflow-hidden pt-8 pb-20">
      <!-- Background High-Res Travel Photography with Luminous Luxury Overlay -->
      <div class="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=2000&q=85"
          alt="Luxury Tropical Travel Paradise"
          class="w-full h-full object-cover object-center scale-105"
        />
        <!-- Soft gradient overlay ensuring 100% crisp readability and bright luxury vibe -->
        <div class="absolute inset-0 bg-gradient-to-b from-white/95 via-white/90 to-slate-50/95 backdrop-blur-[1.5px]"></div>
        <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-200/30 via-transparent to-transparent pointer-events-none"></div>
      </div>

      <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
        <!-- Top Pill Badge -->
        <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/95 text-amber-950 border border-amber-300 text-xs sm:text-sm font-bold shadow-sm backdrop-blur-md">
          <span class="w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>
          <span>{{ langStore.t({ ar: 'شركة رسيل للسياحة والسفر – من الكويت إلى العالم', en: 'Raseel Travels & Tours – From Kuwait to the World' }) }}</span>
        </div>

        <!-- Main Heading -->
        <h1 class="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-slate-900 max-w-5xl mx-auto leading-normal sm:leading-relaxed pb-3">
          {{ langStore.t({ ar: 'السفر ليس مجرد تذكرة..', en: 'Travel is More Than Just a Ticket..' }) }}
          <span class="block gold-gradient-text mt-3 font-black pb-3">
            {{ langStore.t({ ar: 'بل تجربة حياة استثنائية لا تُنسى', en: 'It’s a Lifetime Experience' }) }}
          </span>
        </h1>

        <!-- Subtitle -->
        <p class="text-base sm:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed font-medium">
          {{ langStore.t({
            ar: 'نصمم لك رحلات سياحية متكاملة بعناية فائقة تجمع بين الراحة، الشفافية، والتخطيط الدقيق. من أول اتصال وحتى عودتك بسلام، نحن معك في كل خطوة.',
            en: 'Crafted travel packages offering comfort, transparent pricing, and meticulous planning. From your first call to your safe return home, we stand by you.'
          }) }}
        </p>

        <!-- CTA Buttons -->
        <div class="flex flex-wrap items-center justify-center gap-4 pt-2">
          <button @click="bookingStore.openBookingModal()" class="px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-950 font-black text-base shadow-xl shadow-amber-400/30 active:scale-95 transition-all flex items-center gap-2">
            <span>{{ langStore.t({ ar: 'استكشف الباقات واحجز الآن', en: 'Explore & Book Now' }) }}</span>
            <span class="text-lg">✨</span>
          </button>

          <router-link to="/b2b" class="px-8 py-4 rounded-2xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-bold text-base shadow-sm hover:shadow transition-all flex items-center gap-2">
            <span>💼</span>
            <span>{{ langStore.t({ ar: 'بوابة الوكلاء والشركاء B2B', en: 'B2B Partner Portal' }) }}</span>
          </router-link>
        </div>

        <!-- QUICK SEARCH BOX (Crisp White Card with Soft Shadow) -->
        <div class="mt-8 max-w-5xl mx-auto bg-white p-6 sm:p-7 rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-200 text-right rtl:text-right ltr:text-left">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <!-- Filter 1: Destination -->
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-2">
                📍 {{ langStore.t({ ar: 'اختر الوجهة', en: 'Destination' }) }}
              </label>
              <select v-model="searchFilter.destination" class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-amber-500 focus:bg-white transition-colors">
                <option value="all">{{ langStore.t({ ar: 'جميع الوجهات', en: 'All Destinations' }) }}</option>
                <option v-for="dest in destinationsData" :key="dest.id" :value="dest.id">
                  {{ langStore.t(dest.name) }}
                </option>
              </select>
            </div>

            <!-- Filter 2: Duration -->
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-2">
                ⏳ {{ langStore.t({ ar: 'المدة بالأيام', en: 'Duration' }) }}
              </label>
              <select v-model="searchFilter.duration" class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-amber-500 focus:bg-white transition-colors">
                <option value="all">{{ langStore.t({ ar: 'أي مدة', en: 'Any Duration' }) }}</option>
                <option value="short">{{ langStore.t({ ar: 'عطلات قصيرة (3 - 5 أيام)', en: 'Short (3 - 5 Days)' }) }}</option>
                <option value="long">{{ langStore.t({ ar: 'أسبوع فأكثر (6+ أيام)', en: 'Week+ (6+ Days)' }) }}</option>
              </select>
            </div>

            <!-- Filter 3: Travel Type -->
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-2">
                🌴 {{ langStore.t({ ar: 'نوع الرحلة', en: 'Trip Type' }) }}
              </label>
              <select v-model="searchFilter.type" class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:border-amber-500 focus:bg-white transition-colors">
                <option value="all">{{ langStore.t({ ar: 'جميع الأنواع', en: 'All Types' }) }}</option>
                <option value="family">{{ langStore.t({ ar: 'عائلات وأطفال', en: 'Family Vacations' }) }}</option>
                <option value="honeymoon">{{ langStore.t({ ar: 'شهر عسل واستجمام', en: 'Honeymoon & Leisure' }) }}</option>
                <option value="adventure">{{ langStore.t({ ar: 'سفاري ومغامرات', en: 'Safari & Adventure' }) }}</option>
              </select>
            </div>

            <!-- Search Action -->
            <div class="flex items-end">
              <router-link to="/packages" class="w-full py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm transition-all flex items-center justify-center gap-2 shadow-md shadow-amber-400/20">
                <span>🔍</span>
                <span>{{ langStore.t({ ar: 'عرض الرحلات المتاحة', en: 'Find Packages' }) }}</span>
              </router-link>
            </div>
          </div>
        </div>

        <!-- Trust Stats Ribbon (Light & Elegant) -->
        <div class="pt-6 grid grid-cols-2 md:grid-cols-4 gap-5 max-w-4xl mx-auto">
          <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div class="text-3xl font-black text-amber-600 font-display">200K+</div>
            <div class="text-xs text-slate-600 mt-1 font-semibold">{{ langStore.t({ ar: 'عميل سعيد ومسافر', en: 'Happy Travelers' }) }}</div>
          </div>
          <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div class="text-3xl font-black text-amber-600 font-display">25+</div>
            <div class="text-xs text-slate-600 mt-1 font-semibold">{{ langStore.t({ ar: 'سنة خبرة وتميز', en: 'Years Experience' }) }}</div>
          </div>
          <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div class="text-3xl font-black text-emerald-600 font-display">24/7</div>
            <div class="text-xs text-slate-600 mt-1 font-semibold">{{ langStore.t({ ar: 'دعم حقيقي أثناء الرحلة', en: 'In-Trip Real Support' }) }}</div>
          </div>
          <div class="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div class="text-3xl font-black text-amber-500 font-display">4.9 ★</div>
            <div class="text-xs text-slate-600 mt-1 font-semibold">{{ langStore.t({ ar: 'تقييم رضا العملاء', en: 'Client Rating' }) }}</div>
          </div>
        </div>
      </div>
    </section>

    <!-- FEATURED PACKAGES SECTION (Light Cards with High Contrast) -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex flex-col md:flex-row md:items-end justify-between mb-10">
        <div>
          <div class="text-xs font-black text-amber-600 tracking-wider uppercase mb-1.5">
            {{ langStore.t({ ar: 'أبرز البرامج السياحية', en: 'Popular Travel Packages' }) }}
          </div>
          <h2 class="text-3xl sm:text-4xl font-extrabold text-slate-900">
            {{ langStore.t({ ar: 'رحلات مختارة بأعلى معايير الرفاهية', en: 'Handcrafted Luxury Itineraries' }) }}
          </h2>
        </div>
        <router-link to="/packages" class="mt-4 md:mt-0 text-sm font-bold text-amber-700 hover:text-amber-800 flex items-center gap-1.5 transition-colors">
          <span>{{ langStore.t({ ar: 'عرض جميع البرامج', en: 'View All Packages' }) }}</span>
          <span>→</span>
        </router-link>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <div
          v-for="pkg in featuredPackages"
          :key="pkg.id"
          class="group bg-white border border-slate-200 rounded-3xl overflow-hidden hover:border-amber-400/80 transition-all duration-300 flex flex-col hover:-translate-y-1.5 shadow-md hover:shadow-2xl"
        >
          <!-- Image & Badges -->
          <div class="relative h-60 overflow-hidden">
            <img
              :src="pkg.coverImage"
              :alt="langStore.t(pkg.title)"
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent"></div>
            
            <div class="absolute top-3 right-3 rtl:right-3 rtl:left-auto flex items-center gap-2">
              <span class="px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black shadow-md">
                {{ langStore.t(pkg.badge) }}
              </span>
            </div>

            <div class="absolute bottom-3 left-3 rtl:left-3 rtl:right-auto text-xs font-bold px-2.5 py-1 rounded-lg bg-white/95 text-slate-900 shadow backdrop-blur-md flex items-center gap-1">
              <span class="text-amber-500">★ {{ pkg.rating }}</span>
              <span class="text-slate-500">({{ pkg.reviewsCount }})</span>
            </div>
          </div>

          <!-- Card Content -->
          <div class="p-6 flex-1 flex flex-col justify-between space-y-4">
            <div>
              <div class="text-xs font-bold text-slate-500 flex items-center gap-2 mb-2">
                <span>📍 {{ langStore.t(pkg.destinationName) }}</span>
                <span>•</span>
                <span>⏳ {{ pkg.durationDays }} {{ langStore.t({ ar: 'أيام', en: 'Days' }) }}</span>
              </div>

              <h3 class="text-lg font-bold text-slate-900 group-hover:text-amber-700 transition-colors line-clamp-2">
                {{ langStore.t(pkg.title) }}
              </h3>

              <p class="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                {{ langStore.t(pkg.overview) }}
              </p>
            </div>

            <!-- Pricing & Action -->
            <div class="pt-4 border-t border-slate-100 flex items-center justify-between">
              <div>
                <div class="text-[11px] text-slate-500">{{ langStore.t({ ar: 'يبدأ السعر من', en: 'Starting from' }) }}</div>
                <div class="text-2xl font-black text-amber-600 font-display">
                  {{ pkg.priceKWD }} <span class="text-xs font-bold text-slate-600">{{ langStore.t({ ar: 'د.ك / للشخص', en: 'KWD / person' }) }}</span>
                </div>
              </div>

              <div class="flex items-center gap-2">
                <router-link
                  :to="'/packages/' + (pkg.slug || pkg.id)"
                  class="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors"
                >
                  {{ langStore.t({ ar: 'التفاصيل', en: 'Details' }) }}
                </router-link>

                <button
                  @click="bookingStore.openBookingModal(pkg)"
                  class="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black transition-all shadow-md shadow-amber-400/20"
                >
                  {{ langStore.t({ ar: 'احجز الآن', en: 'Book' }) }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- B2B AGENT BANNER (Luxury Warm Cream / Amber Style with High-Res Image) -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="relative overflow-hidden rounded-3xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 p-8 sm:p-12 text-slate-950 shadow-xl border border-amber-300">
        <!-- Background Imagery -->
        <div class="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1600&q=80"
            alt="B2B Aviation Travel"
            class="w-full h-full object-cover mix-blend-overlay opacity-30"
          />
          <div class="absolute inset-0 bg-gradient-to-r from-amber-400/90 via-amber-300/80 to-amber-400/90"></div>
        </div>

        <div class="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div class="lg:col-span-8 space-y-4 text-slate-950">
            <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 text-amber-950 border border-amber-300/80 text-xs font-black shadow-sm backdrop-blur-md">
              💼 {{ langStore.t({ ar: 'نظام حجز B2B مخصص للوكلاء والشركات', en: 'B2B Travel Partner Portal' }) }}
            </div>
            <h2 class="text-2xl sm:text-4xl font-black leading-tight text-slate-950">
              {{ langStore.t({ ar: 'هل أنت مكتب أو وكالة سياحية؟ انضم لشبكة وكلاء رسيل', en: 'Are You a Travel Agency? Join Raseel B2B Network' }) }}
            </h2>
            <p class="text-sm font-semibold text-slate-900 leading-relaxed max-w-2xl">
              {{ langStore.t({
                ar: 'بوابة مستقلة داخل المنصة تتيح للوكلاء والشركاء حجز البرامج السياحية مباشرة بأسعار الجملة وعمولات خاصة، مع لوحة متابعة فورية لحالات الحجز والفواتير.',
                en: 'An exclusive portal for tourism companies and travel agencies. Direct bookings with custom discounted rates, instant commission tiers, and 24/7 status tracking.'
              }) }}
            </p>
            <div class="flex flex-wrap gap-4 pt-2">
              <router-link to="/b2b/register" class="px-7 py-3.5 rounded-2xl bg-amber-950 hover:bg-amber-900 text-amber-50 font-black text-sm transition-all shadow-xl active:scale-95">
                {{ langStore.t({ ar: 'تسجيل حساب وكيل معتمد', en: 'Register B2B Account' }) }}
              </router-link>
              <router-link to="/b2b" class="px-7 py-3.5 rounded-2xl bg-white hover:bg-amber-50 text-slate-950 font-black text-sm transition-all shadow-md">
                {{ langStore.t({ ar: 'دخول بوابة الشركاء', en: 'Agent Login' }) }}
              </router-link>
            </div>
          </div>

          <div class="lg:col-span-4 bg-white/95 backdrop-blur-md p-6 rounded-2xl space-y-3.5 text-xs shadow-lg border border-amber-200">
            <div class="font-black text-slate-900 text-sm pb-2 border-b border-slate-100">
              ✨ {{ langStore.t({ ar: 'مزايا بوابة الوكلاء', en: 'Agent Portal Perks' }) }}
            </div>
            <div class="flex items-center gap-2.5 text-slate-800 font-semibold">
              <span class="text-amber-600 font-bold">✓</span>
              <span>{{ langStore.t({ ar: 'عمولات وأسعار خاصة تصل حتى 15%', en: 'Special rates & commissions up to 15%' }) }}</span>
            </div>
            <div class="flex items-center gap-2.5 text-slate-800 font-semibold">
              <span class="text-amber-600 font-bold">✓</span>
              <span>{{ langStore.t({ ar: 'محرك حجز فوري مع إضافة بيانات الركاب', en: 'Instant booking engine with passenger manifests' }) }}</span>
            </div>
            <div class="flex items-center gap-2.5 text-slate-800 font-semibold">
              <span class="text-amber-600 font-bold">✓</span>
              <span>{{ langStore.t({ ar: 'إشعارات لحظية بحالة كل حجز', en: 'Instant status notifications on all bookings' }) }}</span>
            </div>
            <div class="flex items-center gap-2.5 text-slate-800 font-semibold">
              <span class="text-amber-600 font-bold">✓</span>
              <span>{{ langStore.t({ ar: 'سجل وفواتير كاملة وتقارير مالية', en: 'Full booking ledger & financial statements' }) }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- CORE VALUES & WHY RASEEL (Light, Fresh & Uplifting) -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center max-w-3xl mx-auto mb-14 space-y-2">
        <div class="text-xs font-black text-amber-600 tracking-wider uppercase">
          {{ langStore.t({ ar: 'لماذا رسيل للسياحة؟', en: 'Why Choose Us' }) }}
        </div>
        <h2 class="text-3xl sm:text-4xl font-extrabold text-slate-900">
          {{ langStore.t({ ar: 'قيمنا وخدماتنا: راحة، شفافية، وعناية فائقة', en: 'Our Core Values: Comfort, Trust & Genuine Care' }) }}
        </h2>
        <p class="text-sm text-slate-600">
          {{ langStore.t({
            ar: 'في رسيل، لا نكتفي بتنظيم الرحلات؛ بل نعتني بك كفرد من عائلتنا لنوفر لك تجربة استثنائية من البداية وحتى العودة.',
            en: 'We don’t just plan trips — we craft experiences shaped by comfort, trust, and true hospitality.'
          }) }}
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div class="bg-white p-7 rounded-3xl border border-slate-200 space-y-3 hover:border-amber-400 hover:shadow-xl transition-all shadow-sm">
          <div class="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center text-2xl border border-amber-200">
            🤝
          </div>
          <h3 class="text-lg font-bold text-slate-900">{{ langStore.t({ ar: 'نعاملك كفرد من العائلة', en: 'We Care Like Family' }) }}</h3>
          <p class="text-xs text-slate-600 leading-relaxed font-medium">
            {{ langStore.t({
              ar: 'راحتك هي أولويتنا قبل الحجز وأثناء سفرك وحتى بعد عودتك إلى الكويت بسلام.',
              en: 'Your comfort matters before booking, throughout your stay, and even after you return home safely.'
            }) }}
          </p>
        </div>

        <div class="bg-white p-7 rounded-3xl border border-slate-200 space-y-3 hover:border-amber-400 hover:shadow-xl transition-all shadow-sm">
          <div class="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center text-2xl border border-amber-200">
            🔍
          </div>
          <h3 class="text-lg font-bold text-slate-900">{{ langStore.t({ ar: 'شفافية كاملة بالأسعار', en: 'Full Price Transparency' }) }}</h3>
          <p class="text-xs text-slate-600 leading-relaxed font-medium">
            {{ langStore.t({
              ar: 'أسعار واضحة، نصيحة صادقة، وتفاصيل دقيقة لكل ما يشمله وما لا يشمله البرنامج بدون أي تكاليف خفية.',
              en: 'Clear pricing, honest advice, and transparent details with zero hidden fees or unexpected costs.'
            }) }}
          </p>
        </div>

        <div class="bg-white p-7 rounded-3xl border border-slate-200 space-y-3 hover:border-amber-400 hover:shadow-xl transition-all shadow-sm">
          <div class="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center text-2xl border border-amber-200">
            ⏰
          </div>
          <h3 class="text-lg font-bold text-slate-900">{{ langStore.t({ ar: 'دعم حقيقي 24/7', en: '24/7 Real Support' }) }}</h3>
          <p class="text-xs text-slate-600 leading-relaxed font-medium">
            {{ langStore.t({
              ar: 'فريق متابعة حي يتواصل معك لحظة بلحظة أثناء تواجدك في الوجهة لضمان سلامتك وسلاسة جدولك.',
              en: 'Actual 24/7 assistance on call whenever you need anything during any leg of your journey.'
            }) }}
          </p>
        </div>

        <div class="bg-white p-7 rounded-3xl border border-slate-200 space-y-3 hover:border-amber-400 hover:shadow-xl transition-all shadow-sm">
          <div class="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center text-2xl border border-amber-200">
            🌍
          </div>
          <h3 class="text-lg font-bold text-slate-900">{{ langStore.t({ ar: 'خبرة متخصصة بالمسافر الخليجي', en: 'Gulf Travel Expertise' }) }}</h3>
          <p class="text-xs text-slate-600 leading-relaxed font-medium">
            {{ langStore.t({
              ar: 'نعرف الوجهات والفنادق والبرامج التي تناسب متطلبات العائلات الخليجية وتطلعاتها.',
              en: 'We curate hotels and itineraries perfectly aligned with Kuwaiti and GCC families’ preferences.'
            }) }}
          </p>
        </div>

        <div class="bg-white p-7 rounded-3xl border border-slate-200 space-y-3 hover:border-amber-400 hover:shadow-xl transition-all shadow-sm">
          <div class="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center text-2xl border border-amber-200">
            ⚡
          </div>
          <h3 class="text-lg font-bold text-slate-900">{{ langStore.t({ ar: 'سرعة ودقة الإجراءات', en: 'Fast & Precise Service' }) }}</h3>
          <p class="text-xs text-slate-600 leading-relaxed font-medium">
            {{ langStore.t({
              ar: 'حجوزات فورية، تأكيدات سريعة، ومساعدة في التأشيرات والانتقالات الخاصة دون أي تعقيد.',
              en: 'Immediate bookings, prompt confirmations, and seamless visa & VIP transfer arrangements.'
            }) }}
          </p>
        </div>

        <div class="bg-white p-7 rounded-3xl border border-slate-200 space-y-3 hover:border-amber-400 hover:shadow-xl transition-all shadow-sm">
          <div class="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center text-2xl border border-amber-200">
            💎
          </div>
          <h3 class="text-lg font-bold text-slate-900">{{ langStore.t({ ar: 'قيمة استثنائية لكل رحلة', en: 'Real Added Value' }) }}</h3>
          <p class="text-xs text-slate-600 leading-relaxed font-medium">
            {{ langStore.t({
              ar: 'نهتم بأدق التفاصيل والخدمات الإضافية لنجعل رحلتك ذكرى سعيدة محفورة في الوجدان.',
              en: 'We craft the little details that turn trips into unforgettable lifelong memories.'
            }) }}
          </p>
        </div>
      </div>
    </section>

    <!-- DESTINATIONS SECTION -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center max-w-3xl mx-auto mb-10 space-y-2">
        <div class="text-xs font-black text-amber-600 tracking-wider uppercase">
          {{ langStore.t({ ar: 'وجهاتنا السياحية', en: 'Destinations' }) }}
        </div>
        <h2 class="text-3xl sm:text-4xl font-extrabold text-slate-900">
          {{ langStore.t({ ar: 'اكتشف أجمل بقاع العالم مع رسيل', en: 'Discover the World’s Finest Spots' }) }}
        </h2>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <router-link
          v-for="dest in destinationsData"
          :key="dest.id"
          to="/destinations"
          class="group relative h-80 rounded-3xl overflow-hidden border border-slate-200 hover:border-amber-400 transition-all shadow-md hover:shadow-xl"
        >
          <img
            :src="dest.image"
            :alt="langStore.t(dest.name)"
            class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent"></div>
          
          <div class="absolute bottom-5 left-5 right-5 rtl:left-5 rtl:right-5 space-y-1.5 text-white">
            <span class="inline-block px-2.5 py-1 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black shadow">
              {{ dest.count }} {{ langStore.t({ ar: 'باقات متاحة', en: 'Packages Available' }) }}
            </span>
            <h3 class="text-xl font-black text-white group-hover:text-amber-300 transition-colors drop-shadow">
              {{ langStore.t(dest.name) }}
            </h3>
            <p class="text-xs text-slate-100 font-medium line-clamp-2 drop-shadow-sm">
              {{ langStore.t(dest.description) }}
            </p>
          </div>
        </router-link>
      </div>
    </section>

    <!-- TESTIMONIALS SECTION (Light & Clean) -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center max-w-2xl mx-auto mb-10 space-y-2">
        <div class="text-xs font-black text-amber-600 tracking-wider uppercase">
          {{ langStore.t({ ar: 'آراء وتجارب العملاء', en: 'Customer Testimonials' }) }}
        </div>
        <h2 class="text-3xl font-extrabold text-slate-900">
          {{ langStore.t({ ar: 'ماذا يقول عملاؤنا في الكويت والخليج؟', en: 'What Our Travelers Say' }) }}
        </h2>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div
          v-for="rev in reviewsData"
          :key="rev.id"
          class="bg-white p-7 rounded-3xl border border-slate-200 space-y-4 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow"
        >
          <div class="space-y-3">
            <div class="flex items-center text-amber-500 text-sm">
              ★★★★★
            </div>
            <p class="text-xs text-slate-700 leading-relaxed italic font-medium">
              "{{ langStore.t(rev.comment) }}"
            </p>
          </div>

          <div class="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
            <div>
              <div class="font-bold text-slate-900">{{ rev.name }}</div>
              <div class="text-slate-500 text-[11px] font-medium">{{ rev.role }} • {{ rev.country }}</div>
            </div>
            <span class="text-[10px] px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 font-bold">
              {{ rev.trip }}
            </span>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA STRIP (Warm Luxury Gold with High-Res Resort Imagery) -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="relative overflow-hidden rounded-3xl bg-gradient-to-r from-amber-400 via-amber-400 to-amber-500 p-8 sm:p-12 text-slate-950 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl border border-amber-300">
        <!-- Background Imagery -->
        <div class="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1600&q=80"
            alt="Luxury Hotel"
            class="w-full h-full object-cover mix-blend-overlay opacity-30"
          />
          <div class="absolute inset-0 bg-gradient-to-r from-amber-400/85 via-amber-300/80 to-amber-400/85"></div>
        </div>

        <div class="relative z-10 space-y-2 text-center md:text-right rtl:md:text-right ltr:md:text-left">
          <h2 class="text-2xl sm:text-3xl font-black">
            {{ langStore.t({ ar: 'جاهز لبدء مغامرتك القادمة؟', en: 'Ready for Your Next Journey?' }) }}
          </h2>
          <p class="text-sm font-semibold text-slate-900 max-w-xl">
            {{ langStore.t({
              ar: 'تواصل معنا الآن وسيقوم مستشار السفر بتصميم البرنامج المثالي وفق ميزانيتك وموعدك المفضل.',
              en: 'Contact us today and our travel specialists will tailor your itinerary based on your preferences.'
            }) }}
          </p>
        </div>

        <div class="relative z-10 flex flex-wrap items-center gap-3">
          <button
            @click="bookingStore.openBookingModal()"
            class="px-7 py-3.5 rounded-2xl bg-amber-950 hover:bg-amber-900 text-amber-50 font-black text-sm shadow-xl active:scale-95 transition-all"
          >
            {{ langStore.t({ ar: 'طلب استفسار فوري', en: 'Book An Inquiry' }) }}
          </button>
          <a
            :href="'tel:' + companyInfo.phone"
            class="px-7 py-3.5 rounded-2xl bg-white hover:bg-amber-50 text-slate-950 font-black text-sm shadow-md transition-all"
          >
            {{ companyInfo.phone }} 📞
          </a>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useLanguageStore } from '../stores/languageStore'
import { useBookingStore } from '../stores/bookingStore'
import { usePackagesStore } from '../stores/packagesStore'
import { useDestinationsStore } from '../stores/destinationsStore'
import { useReviewsStore } from '../stores/reviewsStore'
import { companyInfo } from '../data/travelData.js'

const langStore = useLanguageStore()
const bookingStore = useBookingStore()
const packagesStore = usePackagesStore()
const destStore = useDestinationsStore()
const reviewsStore = useReviewsStore()

// Catalog data comes from the API
onMounted(() => {
  if (!packagesStore.loaded) packagesStore.fetchPackages()
  if (!destStore.loaded) destStore.fetchDestinations()
  if (!reviewsStore.loaded) reviewsStore.fetchReviews()
})

const destinationsData = computed(() => destStore.destinations)
const reviewsData = computed(() => reviewsStore.reviews.filter(r => r.approved !== false))

const searchFilter = ref({
  destination: 'all',
  duration: 'all',
  type: 'all'
})

const featuredPackages = computed(() => {
  return packagesStore.packages.filter(p => p.featured)
})
</script>
