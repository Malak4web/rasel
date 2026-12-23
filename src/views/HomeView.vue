<template>
  <div class="pb-24">
    <!-- ============ HERO ============ -->
    <section>
      <div class="relative h-[540px] sm:h-[clamp(560px,78vh,780px)] overflow-hidden bg-slate-900">
        <!-- Real 4K sunset footage of waves on a beach (Mixkit 44496), a seamless 7s loop under the slow
             ken-burns zoom: 2560px wide on tablets and desktops, a sharp portrait crop on phones. The
             poster is its first frame; under reduced motion only the poster shows. The waves always sit
             opposite the copy (mirrored in English). -->
        <div class="absolute inset-0 ken-burns">
          <img
            :src="heroMedia.poster"
            :width="heroMedia.width"
            :height="heroMedia.height"
            alt=""
            class="hero-media"
            fetchpriority="high"
            decoding="sync"
          />
          <video
            v-if="heroVideoReady && !prefersReducedMotion"
            ref="heroVideoRef"
            class="hero-media"
            :poster="heroMedia.poster"
            autoplay
            muted
            loop
            playsinline
            webkit-playsinline
            disableremoteplayback
            preload="none"
            disablepictureinpicture
            aria-hidden="true"
            @loadedmetadata="ensureHeroPlay"
            @canplay="ensureHeroPlay"
          >
            <source :src="heroMedia.video" type="video/mp4" />
          </video>
        </div>
        <!-- Legibility shade on the reading side only -->
        <div class="absolute inset-0 hero-shade" aria-hidden="true"></div>
        <HeroFlight box-class="top-[14%] end-[2%] w-[30%] h-[50%] 2xl:w-[34%]" />

        <div class="wrap relative h-full flex flex-col justify-center pb-20 sm:pb-28">
          <div class="max-w-3xl hero-in">
          <h1 class="text-[2rem] leading-[1.3] sm:text-5xl sm:leading-[1.2] lg:text-[3.6rem] lg:leading-[1.18] font-extrabold text-white">
            {{ langStore.t({ ar: 'السفر ليس مجرد تذكرة..', en: 'Travel is More Than Just a Ticket..' }) }}
            <span class="block text-gold mt-1">{{ langStore.t({ ar: 'بل تجربة حياة استثنائية لا تُنسى', en: 'It’s a Lifetime Experience' }) }}</span>
          </h1>

          <p class="mt-4 sm:mt-5 text-base sm:text-lg text-white/85 leading-relaxed max-w-xl">
            {{ langStore.t({
              ar: 'نصمم لك رحلات سياحية متكاملة بعناية فائقة تجمع بين الراحة، الشفافية، والتخطيط الدقيق. من أول اتصال وحتى عودتك بسلام، نحن معك في كل خطوة.',
              en: 'Crafted travel packages offering comfort, transparent pricing, and meticulous planning. From your first call to your safe return home, we stand by you.'
            }) }}
          </p>

          <div class="mt-8 flex flex-wrap items-center gap-3 max-sm:*:w-full">
            <button @click="bookingStore.openBookingModal()" class="btn-primary">
              {{ langStore.t({ ar: 'استكشف الباقات واحجز الآن', en: 'Explore & Book Now' }) }}
            </button>
            <router-link to="/b2b" class="btn-light">
              <AppIcon name="briefcase" :size="18" class="text-amber-600" />
              {{ langStore.t({ ar: 'بوابة الوكلاء والشركاء B2B', en: 'B2B Partner Portal' }) }}
            </router-link>
          </div>
          </div>
        </div>

        <p class="absolute bottom-24 end-4 sm:end-6 lg:end-10 xl:end-14 2xl:end-20 text-[13px] font-medium text-white/80 hidden md:block">
          {{ langStore.t({ ar: 'شركة رسيل للسياحة والسفر – من الكويت إلى العالم', en: 'Raseel Travels & Tours – From Kuwait to the World' }) }}
        </p>
      </div>

      <!-- Search bar overlapping the photo -->
      <div class="wrap relative -mt-14">
      <div class="bg-white rounded-2xl shadow-lift border border-slate-200 p-3 sm:p-4 max-w-6xl mx-auto search-in">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto] gap-3 lg:gap-0 lg:items-center">
          <div class="lg:px-4">
            <label for="home-field-1" class="field-label flex items-center gap-1.5">
              <AppIcon name="pin" :size="15" class="text-amber-600" /> {{ langStore.t({ ar: 'اختر الوجهة', en: 'Destination' }) }}
            </label>
            <select v-searchable id="home-field-1" v-model="searchFilter.destination" data-testid="home-destination" class="field !border-slate-200 lg:!border-transparent lg:!px-0 lg:!py-1 lg:!text-base lg:font-bold lg:hover:!border-transparent lg:focus:!ring-0">
              <option value="all">{{ langStore.t({ ar: 'جميع الوجهات', en: 'All Destinations' }) }}</option>
              <option v-for="dest in destinationsData" :key="dest.id" :value="dest.id">
                {{ langStore.t(dest.name) }}
              </option>
            </select>
          </div>

          <div class="lg:px-4 lg:border-s lg:border-slate-200">
            <label for="home-field-2" class="field-label flex items-center gap-1.5">
              <AppIcon name="clock" :size="15" class="text-amber-600" /> {{ langStore.t({ ar: 'المدة بالأيام', en: 'Duration' }) }}
            </label>
            <select v-searchable id="home-field-2" v-model="searchFilter.duration" data-testid="home-duration" class="field !border-slate-200 lg:!border-transparent lg:!px-0 lg:!py-1 lg:!text-base lg:font-bold lg:hover:!border-transparent lg:focus:!ring-0">
              <option v-for="opt in DURATION_OPTIONS" :key="opt.value" :value="opt.value">{{ langStore.t(opt.label) }}</option>
            </select>
          </div>

          <div class="sm:col-span-2 lg:col-span-1 lg:ps-2">
            <router-link :to="{ path: '/packages', query: filtersToQuery(searchFilter) }" data-testid="home-search" class="btn-primary w-full lg:w-auto lg:h-[60px] lg:px-8">
              <AppIcon name="search" :size="18" />
              <span>{{ langStore.t({ ar: 'عرض الرحلات المتاحة', en: 'Find Packages' }) }}</span>
            </router-link>
          </div>
        </div>
      </div>
      </div>

      <!-- Trust line -->
      <ul class="wrap mt-8 grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-x-6 sm:gap-x-10 gap-y-4 text-sm text-slate-600">
        <li v-for="(stat, i) in stats" :key="i" class="flex items-start sm:items-center gap-2.5">
          <span class="h-10 w-10 shrink-0 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center">
            <AppIcon :name="stat.icon" :size="19" />
          </span>
          <span class="flex flex-col sm:flex-row sm:items-baseline sm:gap-1.5 leading-tight">
            <b class="text-slate-900 text-base tabular" dir="ltr">{{ stat.value }}</b>
            <span class="text-[13px] sm:text-sm">{{ langStore.t(stat.label) }}</span>
          </span>
        </li>
      </ul>
    </section>

    <!-- ============ FEATURED PACKAGES ============ -->
    <template v-if="showBelowFold">
    <section class="wrap pt-12 md:pt-20 cv-auto">
      <div v-reveal class="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
        <div>
          <h2 class="text-2xl sm:text-[2rem] font-extrabold text-slate-900">
            {{ langStore.t({ ar: 'رحلات مختارة بأعلى معايير الرفاهية', en: 'Handcrafted Luxury Itineraries' }) }}
          </h2>
          <p class="mt-1.5 text-slate-500">{{ langStore.t({ ar: 'أبرز البرامج السياحية', en: 'Popular Travel Packages' }) }}</p>
        </div>
        <router-link to="/packages" class="link-arrow">
          {{ langStore.t({ ar: 'عرض جميع البرامج', en: 'View All Packages' }) }}
          <AppIcon name="arrow" :size="16" flip />
        </router-link>
      </div>

      <!-- Phones: one swipeable row with the next card peeking in -->
      <div class="swipe-rail grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <article
          v-for="(pkg, i) in featuredPackages"
          :key="pkg.id"
          v-reveal="i % 3"
          class="group lift flex flex-col rounded-2xl bg-white border border-slate-200 overflow-hidden"
        >
          <router-link :to="'/packages/' + (pkg.slug || pkg.id)" class="relative block aspect-[4/3] 2xl:aspect-[16/10] overflow-hidden" :aria-label="langStore.t(pkg.title)">
            <img
              :src="optimizeImageUrl(pkg.coverImage, 480, 70)"
              :alt="langStore.t(pkg.title)"
              width="480"
              height="360"
              loading="lazy"
              decoding="async"
              class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            />
            <span v-if="pkg.badge" class="absolute top-3 start-3 px-2.5 py-1 rounded-lg bg-white text-slate-900 text-xs font-bold shadow-card">
              {{ langStore.t(pkg.badge) }}
            </span>
          </router-link>

          <div class="flex-1 flex flex-col p-5">
            <div class="flex items-center justify-between gap-3 text-[13px] text-slate-500">
              <span class="flex items-center gap-1.5 min-w-0"><AppIcon name="pin" :size="15" /> <span class="truncate">{{ langStore.t(pkg.destinationName) }}</span></span>
              <span class="flex items-center gap-1 shrink-0" dir="ltr">
                <AppIcon name="star" :size="15" class="text-gold fill-current" />
                <b class="text-slate-900">{{ pkg.rating }}</b>
                <span>({{ pkg.reviewsCount }})</span>
              </span>
            </div>

            <h3 class="mt-2.5 text-[17px] font-bold leading-snug text-slate-900 line-clamp-2">
              <router-link :to="'/packages/' + (pkg.slug || pkg.id)" class="hover:text-amber-600 transition-colors">{{ langStore.t(pkg.title) }}</router-link>
            </h3>
            <p class="mt-2 text-sm text-slate-500 line-clamp-2 leading-relaxed">{{ langStore.t(pkg.overview) }}</p>

            <div class="mt-3 flex items-center gap-1.5 text-[13px] text-slate-600">
              <AppIcon name="clock" :size="15" class="text-slate-400" />
              {{ pkg.durationDays }} {{ langStore.t({ ar: 'أيام', en: 'Days' }) }}
            </div>

            <div class="mt-auto pt-5 flex flex-wrap items-end justify-between gap-3 border-t border-slate-100 mt-5">
              <div>
                <div class="text-xs text-slate-500">{{ langStore.t({ ar: 'يبدأ السعر من', en: 'Starting from' }) }}</div>
                <div class="text-2xl font-extrabold text-slate-900 tabular leading-tight">
                  {{ pkg.priceKWD }} <span class="text-sm font-medium text-slate-500">{{ langStore.t({ ar: 'د.ك / للشخص', en: 'KWD / person' }) }}</span>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <a
                  :href="whatsAppFor(pkg)"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="h-10 w-10 shrink-0 flex items-center justify-center rounded-xl border border-slate-300 text-emerald-600 hover:border-emerald-400 hover:bg-emerald-50 transition-colors"
                  :aria-label="langStore.t({ ar: 'استفسار عبر واتساب الكويت', en: 'Inquire via Kuwait WhatsApp' })"
                  :title="langStore.t({ ar: 'استفسار عبر واتساب الكويت', en: 'Inquire via Kuwait WhatsApp' })"
                >
                  <AppIcon name="whatsapp" :size="19" />
                </a>
                <router-link :to="'/packages/' + (pkg.slug || pkg.id)" class="btn-secondary btn-sm">
                  {{ langStore.t({ ar: 'التفاصيل', en: 'Details' }) }}
                </router-link>
                <button @click="bookingStore.openBookingModal(pkg)" class="btn-primary btn-sm">
                  {{ langStore.t({ ar: 'احجز الآن', en: 'Book' }) }}
                </button>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>

    <!-- ============ REELS OFFERS ============ -->
    <ReelsOffersSection />

    <!-- ============ DESTINATIONS ============ -->
    <section v-if="destinationsData.length" class="wrap pt-14 md:pt-24 cv-auto">
      <div v-reveal class="mb-8">
        <h2 class="text-2xl sm:text-[2rem] font-extrabold text-slate-900">
          {{ langStore.t({ ar: 'اكتشف أجمل بقاع العالم مع رسيل', en: 'Discover the World’s Finest Spots' }) }}
        </h2>
        <p class="mt-1.5 text-slate-500">{{ langStore.t({ ar: 'وجهاتنا السياحية', en: 'Destinations' }) }}</p>
      </div>

      <div v-reveal class="grid grid-cols-2 lg:grid-cols-4 lg:grid-rows-2 gap-3 sm:gap-4 lg:h-[560px] 2xl:h-[640px]">
        <router-link
          v-for="(dest, i) in destinationsData.slice(0, 5)"
          :key="dest.id"
          :to="{ path: '/packages', query: { destination: dest.id } }"
          class="group relative rounded-2xl overflow-hidden bg-slate-200 min-h-[168px] sm:min-h-[220px]"
          :class="i === 0 ? 'col-span-2 lg:row-span-2 max-sm:min-h-[230px]' : (i === 3 && destinationsData.length === 4 ? 'col-span-2' : '')"
        >
          <img :src="optimizeImageUrl(dest.image, i === 0 ? 640 : 400, 70)" :alt="langStore.t(dest.name)" :width="i === 0 ? 640 : 400" :height="i === 0 ? 448 : 267" loading="lazy" decoding="async" class="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.05]" />
          <div class="absolute inset-0 tile-shade" aria-hidden="true"></div>
          <div class="absolute bottom-0 inset-x-0 p-4 sm:p-5 text-white">
            <h3 class="font-extrabold" :class="i === 0 ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl'">{{ langStore.t(dest.name) }}</h3>
            <p v-if="i === 0" class="mt-1.5 text-sm text-white/85 line-clamp-2 max-w-md">{{ langStore.t(dest.description) }}</p>
            <span class="mt-1.5 sm:mt-2 inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-bold text-white/90">
              {{ dest.count }} {{ langStore.t({ ar: 'باقات متاحة', en: 'Packages Available' }) }}
              <AppIcon name="arrow" :size="15" flip />
            </span>
          </div>
        </router-link>
      </div>
    </section>

    <!-- ============ B2B ============ -->
    <section class="wrap pt-14 md:pt-24 cv-auto">
      <div v-reveal class="aurora grid grid-cols-1 lg:grid-cols-2 rounded-3xl overflow-hidden bg-amber-50 border border-amber-100" style="--aurora-opacity: 0.45">
        <div class="p-6 sm:p-12 space-y-5">
          <div>
            <h2 class="text-2xl sm:text-[2rem] font-extrabold leading-tight text-slate-900">
              {{ langStore.t({ ar: 'هل أنت مكتب أو وكالة سياحية؟ انضم لشبكة وكلاء رسيل', en: 'Are You a Travel Agency? Join Raseel B2B Network' }) }}
            </h2>
            <p class="mt-1.5 flex items-center gap-2 text-slate-500">
              <AppIcon name="briefcase" :size="17" class="text-amber-600" />
              {{ langStore.t({ ar: 'نظام حجز B2B مخصص للوكلاء والشركات', en: 'B2B Travel Partner Portal' }) }}
            </p>
          </div>
          <p class="text-[15px] leading-relaxed text-slate-600 max-w-xl">
            {{ langStore.t({
              ar: 'بوابة مستقلة داخل المنصة تتيح للوكلاء والشركاء حجز البرامج السياحية مباشرة بأسعار الجملة وعمولات خاصة، مع لوحة متابعة فورية لحالات الحجز والفواتير.',
              en: 'An exclusive portal for tourism companies and travel agencies. Direct bookings with custom discounted rates, instant commission tiers, and 24/7 status tracking.'
            }) }}
          </p>

          <div class="pt-1">
            <div class="text-sm font-bold text-slate-900 mb-3">{{ langStore.t({ ar: 'مزايا بوابة الوكلاء', en: 'Agent Portal Perks' }) }}</div>
            <ul class="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
              <li v-for="(perk, i) in perks" :key="i" class="flex items-start gap-2 text-sm text-slate-700">
                <AppIcon name="check-circle" :size="18" class="text-amber-600 mt-px" />
                <span>{{ langStore.t(perk) }}</span>
              </li>
            </ul>
          </div>

          <div class="flex flex-wrap gap-3 pt-2">
            <router-link to="/b2b/register" class="btn-primary">
              {{ langStore.t({ ar: 'تسجيل حساب وكيل معتمد', en: 'Register B2B Account' }) }}
            </router-link>
            <router-link to="/b2b" class="btn-secondary">
              {{ langStore.t({ ar: 'دخول بوابة الشركاء', en: 'Agent Login' }) }}
            </router-link>
          </div>
        </div>
        <div class="relative min-h-[260px] lg:min-h-full">
          <img
            src="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&fm=webp&w=640&q=70"
            width="640"
            height="427"
            alt=""
            loading="lazy"
            decoding="async"
            class="absolute inset-0 w-full h-full object-cover ken-burns"
          />
        </div>
      </div>
    </section>

    <!-- ============ VALUES ============ -->
    <section class="wrap pt-14 md:pt-24 cv-auto">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div v-reveal class="lg:col-span-4">
          <h2 class="text-2xl sm:text-[2rem] font-extrabold leading-tight text-slate-900">
            {{ langStore.t({ ar: 'قيمنا وخدماتنا: راحة، شفافية، وعناية فائقة', en: 'Our Core Values: Comfort, Trust & Genuine Care' }) }}
          </h2>
          <p class="mt-1.5 text-slate-500">{{ langStore.t({ ar: 'لماذا رسيل للسياحة؟', en: 'Why Choose Us' }) }}</p>
          <p class="mt-5 text-[15px] leading-relaxed text-slate-600">
            {{ langStore.t({
              ar: 'في رسيل، لا نكتفي بتنظيم الرحلات؛ بل نعتني بك كفرد من عائلتنا لنوفر لك تجربة استثنائية من البداية وحتى العودة.',
              en: 'We don’t just plan trips — we craft experiences shaped by comfort, trust, and true hospitality.'
            }) }}
          </p>
        </div>

        <div class="lg:col-span-8 space-y-8">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div v-for="(value, i) in leadValues" :key="'lead' + i" v-reveal="i" class="lift rounded-2xl bg-amber-50 border border-amber-100 p-6 sm:p-7">
            <span class="h-12 w-12 rounded-xl bg-amber-400 text-slate-900 flex items-center justify-center">
              <AppIcon :name="value.icon" :size="24" />
            </span>
            <h3 class="mt-5 text-xl font-extrabold text-slate-900">{{ langStore.t(value.title) }}</h3>
            <p class="mt-2 text-[15px] leading-relaxed text-slate-600">{{ langStore.t(value.text) }}</p>
          </div>
        </div>
        <ul class="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-6">
          <li v-for="(value, i) in otherValues" :key="i" v-reveal="i" class="group flex gap-4">
            <span class="h-11 w-11 shrink-0 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center transition-colors duration-300 group-hover:bg-amber-400 group-hover:text-slate-900">
              <AppIcon :name="value.icon" :size="21" />
            </span>
            <div>
              <h3 class="text-base font-bold text-slate-900">{{ langStore.t(value.title) }}</h3>
              <p class="mt-1 text-sm leading-relaxed text-slate-600">{{ langStore.t(value.text) }}</p>
            </div>
          </li>
        </ul>
        </div>
      </div>
    </section>

    <!-- ============ REVIEWS ============ -->
    <section v-if="reviewsData.length" class="wrap pt-14 md:pt-24 cv-auto">
      <div v-reveal class="mb-8">
        <h2 class="text-2xl sm:text-[2rem] font-extrabold text-slate-900">
          {{ langStore.t({ ar: 'ماذا يقول عملاؤنا في الكويت والخليج؟', en: 'What Our Travelers Say' }) }}
        </h2>
        <p class="mt-1.5 text-slate-500">{{ langStore.t({ ar: 'آراء وتجارب العملاء', en: 'Customer Testimonials' }) }}</p>
      </div>

      <div class="swipe-rail grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <figure v-for="(rev, i) in reviewsData" :key="rev.id" v-reveal="i % 3" class="lift flex flex-col rounded-2xl bg-slate-50 border border-transparent p-6">
          <div class="flex gap-0.5" :aria-label="langStore.t({ ar: `${Math.min(5, Math.max(1, Math.round(rev.rating || 5)))} من 5`, en: `${Math.min(5, Math.max(1, Math.round(rev.rating || 5)))} of 5` })">
            <AppIcon v-for="s in 5" :key="s" name="star" :size="17" :class="s <= Math.round(rev.rating || 5) ? 'text-gold fill-current' : 'text-slate-300'" />
          </div>
          <blockquote class="mt-4 flex-1 text-[15px] leading-relaxed text-slate-700">“{{ langStore.t(rev.comment) }}”</blockquote>
          <figcaption class="mt-5 flex items-center justify-between gap-3">
            <div class="flex items-center gap-3 min-w-0">
              <span class="h-10 w-10 shrink-0 rounded-full bg-white border border-slate-200 flex items-center justify-center font-bold text-amber-600">{{ (rev.name || '?').trim().charAt(0) }}</span>
              <div class="min-w-0">
                <div class="font-bold text-slate-900 truncate">{{ rev.name }}</div>
                <div class="text-[13px] text-slate-500 truncate">{{ rev.role }} • {{ rev.country }}</div>
              </div>
            </div>
            <span class="text-xs px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-600 max-w-[45%] truncate">{{ rev.trip }}</span>
          </figcaption>
        </figure>
      </div>
    </section>

    <!-- ============ CLOSING CTA ============ -->
    <section class="wrap pt-14 md:pt-24 cv-auto">
      <div v-reveal class="aurora rounded-3xl bg-slate-900 px-6 py-9 sm:px-12 sm:py-14 flex flex-col md:flex-row items-center justify-between gap-8" style="--aurora-opacity: 0.28">
        <div class="text-center md:text-start">
          <h2 class="text-2xl sm:text-3xl font-extrabold text-white">
            {{ langStore.t({ ar: 'جاهز لبدء مغامرتك القادمة؟', en: 'Ready for Your Next Journey?' }) }}
          </h2>
          <p class="mt-2 text-[15px] text-slate-300 max-w-xl leading-relaxed">
            {{ langStore.t({
              ar: 'تواصل معنا الآن وسيقوم مستشار السفر بتصميم البرنامج المثالي وفق ميزانيتك وموعدك المفضل.',
              en: 'Contact us today and our travel specialists will tailor your itinerary based on your preferences.'
            }) }}
          </p>
        </div>
        <div class="flex flex-wrap items-center justify-center gap-3 shrink-0">
          <button @click="bookingStore.openBookingModal()" class="btn-primary">
            {{ langStore.t({ ar: 'طلب استفسار فوري', en: 'Book An Inquiry' }) }}
          </button>
          <a
            :href="closingWhatsAppUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="btn-whatsapp"
          >
            <AppIcon name="whatsapp" :size="18" />
            <span>{{ langStore.t({ ar: 'تواصل واتساب', en: 'WhatsApp' }) }}</span>
          </a>
          <a :href="'tel:' + companyInfo.phone" class="btn-light">
            <AppIcon name="phone" :size="18" class="text-amber-600" />
            <span class="tabular" dir="ltr">{{ companyInfo.phone }}</span>
          </a>
        </div>
      </div>
    </section>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, defineAsyncComponent } from 'vue'
import { useLanguageStore } from '../stores/languageStore'
import { useBookingStore } from '../stores/bookingStore'
import { usePackagesStore } from '../stores/packagesStore'
import { useDestinationsStore } from '../stores/destinationsStore'
import { useReviewsStore } from '../stores/reviewsStore'
import { useOffersStore } from '../stores/offersStore'
import { companyInfo } from '../data/companyInfo.js'
import { optimizeImageUrl } from '../utils/imageUrl.js'
import { DURATION_OPTIONS, filtersToQuery } from '../utils/packageFilters'

const HeroFlight = defineAsyncComponent(() => import('../components/ui/HeroFlight.vue'))
const ReelsOffersSection = defineAsyncComponent(() => import('../components/ReelsOffersSection.vue'))

// The hero sea video loads lazily after initial paint so the preloaded WebP poster delivers instant LCP.
const isPhone = typeof window !== 'undefined' && !!window.matchMedia?.('(max-width: 639px)').matches
const heroMedia = isPhone
  ? { video: '/media/hero-beach-phone.mp4', poster: '/media/hero-beach-phone-poster.webp', width: 640, height: 886 }
  : { video: '/media/hero-beach-2560.mp4', poster: '/media/hero-beach-poster.webp', width: 1280, height: 720 }
const prefersReducedMotion = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const heroVideoReady = ref(false)
const showBelowFold = ref(false)
let heroVideoTimer = null
let mountTimers = []

const langStore = useLanguageStore()
const bookingStore = useBookingStore()
const packagesStore = usePackagesStore()
const destStore = useDestinationsStore()
const reviewsStore = useReviewsStore()
const offersStore = useOffersStore()

const heroVideoRef = ref(null)

const removeGestureRetry = () => {
  if (typeof window === 'undefined') return
  window.removeEventListener('touchstart', ensureHeroPlay)
  window.removeEventListener('pointerdown', ensureHeroPlay)
  window.removeEventListener('click', ensureHeroPlay)
}

const ensureHeroPlay = () => {
  const el = heroVideoRef.value
  if (!el || prefersReducedMotion) return
  el.muted = true
  el.defaultMuted = true
  el.playsInline = true
  el.setAttribute('muted', '')
  el.setAttribute('playsinline', '')
  el.setAttribute('webkit-playsinline', '')
  const playPromise = el.play?.()
  if (playPromise && typeof playPromise.then === 'function') {
    playPromise.then(() => {
      removeGestureRetry()
    }).catch(() => {
      // Safari / iOS Low Power Mode may require first user gesture; keep gesture listeners active
    })
  } else if (!el.paused) {
    removeGestureRetry()
  }
}

const onVisibilityChange = () => {
  if (document.visibilityState === 'visible' && heroVideoRef.value?.paused) {
    ensureHeroPlay()
  }
}

// Stagger below-the-fold mount & API fetches across frames so no single long task blocks TBT.
onMounted(() => {
  const onIdle = (fn, timeout = 250) => {
    if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(fn, { timeout })
      mountTimers.push(() => window.cancelIdleCallback?.(id))
    } else {
      const id = setTimeout(fn, timeout)
      mountTimers.push(() => clearTimeout(id))
    }
  }
  const defer = (fn, ms) => {
    const id = setTimeout(fn, ms)
    mountTimers.push(() => clearTimeout(id))
  }

  if (!destStore.loaded) destStore.fetchDestinations()
  onIdle(() => { showBelowFold.value = true }, 220)
  defer(() => { if (!packagesStore.loaded) packagesStore.fetchPackages() }, 300)
  defer(() => { if (!reviewsStore.loaded) reviewsStore.fetchReviews() }, 480)
  defer(() => { if (!offersStore.loaded) offersStore.fetchOffers() }, 650)

  if (!prefersReducedMotion && typeof window !== 'undefined') {
    const enableVideo = () => {
      heroVideoTimer = setTimeout(() => {
        heroVideoReady.value = true
      }, 3000)
    }
    if (document.readyState === 'complete') enableVideo()
    else window.addEventListener('load', enableVideo, { once: true })
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onVisibilityChange)
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('touchstart', ensureHeroPlay, { passive: true })
    window.addEventListener('pointerdown', ensureHeroPlay, { passive: true })
    window.addEventListener('click', ensureHeroPlay, { passive: true })
  }
})

onUnmounted(() => {
  if (heroVideoTimer) clearTimeout(heroVideoTimer)
  mountTimers.forEach(cancel => cancel())
  mountTimers = []
  removeGestureRetry()
  if (typeof document !== 'undefined') {
    document.removeEventListener('visibilitychange', onVisibilityChange)
  }
})

const destinationsData = computed(() => destStore.destinations)
const reviewsData = computed(() => reviewsStore.reviews.filter(r => r.approved !== false))

// The search box only builds the /packages URL; the packages page does the filtering
const searchFilter = ref({ destination: 'all', duration: 'all' })

// Pre-filled WhatsApp message for a package (same wording as the package page)
const whatsAppFor = (pkg) => {
  const title = langStore.t(pkg.title)
  const text = langStore.t({ ar: 'مرحباً، أود الاستفسار وحجز برنامج: ' + title, en: 'Hello, I would like to inquire about and book the package: ' + title })
  return 'https://wa.me/' + companyInfo.whatsapp.replace('+', '') + '?text=' + encodeURIComponent(text)
}

const closingWhatsAppUrl = computed(() => {
  const text = langStore.t({
    ar: 'مرحباً شركة رسيل للسياحة، أود الاستفسار وتصميم برنامج سفر خاص.',
    en: 'Hello Raseel Travels, I would like to inquire about a customized travel itinerary.'
  })
  return 'https://wa.me/' + companyInfo.whatsapp.replace('+', '') + '?text=' + encodeURIComponent(text)
})

const featuredPackages = computed(() => {
  // Two full rows at most
  return packagesStore.packages.filter(p => p.featured).slice(0, 6)
})

const stats = [
  { icon: 'users', value: '200K+', label: { ar: 'عميل سعيد ومسافر', en: 'Happy Travelers' } },
  { icon: 'calendar', value: '25+', label: { ar: 'سنة خبرة وتميز', en: 'Years Experience' } },
  { icon: 'phone', value: '24/7', label: { ar: 'دعم حقيقي أثناء الرحلة', en: 'In-Trip Real Support' } },
  { icon: 'star', value: '4.9', label: { ar: 'تقييم رضا العملاء', en: 'Client Rating' } }
]

const perks = [
  { ar: 'عمولات وأسعار خاصة تصل حتى 15%', en: 'Special rates & commissions up to 15%' },
  { ar: 'محرك حجز فوري مع إضافة بيانات الركاب', en: 'Instant booking engine with passenger manifests' },
  { ar: 'إشعارات لحظية بحالة كل حجز', en: 'Instant status notifications on all bookings' },
  { ar: 'سجل وفواتير كاملة وتقارير مالية', en: 'Full booking ledger & financial statements' }
]

// The two items that state Raseel's real differences (people on call, Gulf-family expertise) lead
const LEAD_VALUE_ICONS = ['clock', 'globe']
const leadValues = computed(() => values.filter(v => LEAD_VALUE_ICONS.includes(v.icon)))
const otherValues = computed(() => values.filter(v => !LEAD_VALUE_ICONS.includes(v.icon)))

const values = [
  { icon: 'heart', title: { ar: 'نعاملك كفرد من العائلة', en: 'We Care Like Family' }, text: { ar: 'راحتك هي أولويتنا قبل الحجز وأثناء سفرك وحتى بعد عودتك إلى الكويت بسلام.', en: 'Your comfort matters before booking, throughout your stay, and even after you return home safely.' } },
  { icon: 'eye', title: { ar: 'شفافية كاملة بالأسعار', en: 'Full Price Transparency' }, text: { ar: 'أسعار واضحة، نصيحة صادقة، وتفاصيل دقيقة لكل ما يشمله وما لا يشمله البرنامج بدون أي تكاليف خفية.', en: 'Clear pricing, honest advice, and transparent details with zero hidden fees or unexpected costs.' } },
  { icon: 'clock', title: { ar: 'دعم حقيقي 24/7', en: '24/7 Real Support' }, text: { ar: 'فريق متابعة حي يتواصل معك لحظة بلحظة أثناء تواجدك في الوجهة لضمان سلامتك وسلاسة جدولك.', en: 'Actual 24/7 assistance on call whenever you need anything during any leg of your journey.' } },
  { icon: 'globe', title: { ar: 'خبرة متخصصة بالمسافر الخليجي', en: 'Gulf Travel Expertise' }, text: { ar: 'نعرف الوجهات والفنادق والبرامج التي تناسب متطلبات العائلات الخليجية وتطلعاتها.', en: 'We curate hotels and itineraries perfectly aligned with Kuwaiti and GCC families’ preferences.' } },
  { icon: 'bolt', title: { ar: 'سرعة ودقة الإجراءات', en: 'Fast & Precise Service' }, text: { ar: 'حجوزات فورية، تأكيدات سريعة، ومساعدة في التأشيرات والانتقالات الخاصة دون أي تعقيد.', en: 'Immediate bookings, prompt confirmations, and seamless visa & VIP transfer arrangements.' } },
  { icon: 'gem', title: { ar: 'قيمة استثنائية لكل رحلة', en: 'Real Added Value' }, text: { ar: 'نهتم بأدق التفاصيل والخدمات الإضافية لنجعل رحلتك ذكرى سعيدة محفورة في الوجدان.', en: 'We craft the little details that turn trips into unforgettable lifelong memories.' } }
]
</script>

<style scoped>
.hero-media { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
/* The waves sit opposite the copy: as shot (waves on the left) in Arabic, mirrored in English */
:global([dir="ltr"] .hero-media) { transform: scaleX(-1); }
/* Shade only where the text sits: the start side (right in Arabic, left in English), so the sea
   and the plane on the other side stay bright */
.hero-shade {
  background: linear-gradient(to left, rgba(15, 23, 42, 0.78) 0%, rgba(15, 23, 42, 0.45) 45%, rgba(15, 23, 42, 0.05) 80%);
}
:global([dir="ltr"] .hero-shade) {
  background: linear-gradient(to right, rgba(15, 23, 42, 0.78) 0%, rgba(15, 23, 42, 0.45) 45%, rgba(15, 23, 42, 0.05) 80%);
}
/* Hero text and search render immediately (no opacity: 0 delay on LCP) */
.hero-in, .search-in { opacity: 1; }
@media (max-width: 767px) {
  .hero-shade, :global([dir="ltr"] .hero-shade) {
    background: linear-gradient(to top, rgba(15, 23, 42, 0.72) 0%, rgba(15, 23, 42, 0.48) 45%, rgba(15, 23, 42, 0.22) 100%);
  }
}
.tile-shade {
  background: linear-gradient(to top, rgba(15, 23, 42, 0.78) 0%, rgba(15, 23, 42, 0.2) 55%, rgba(15, 23, 42, 0) 75%);
}
</style>
