<template>
  <div class="pb-24">
    <PageHero
      image="https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=2000&q=80"
      :title="langStore.t({ ar: 'استكشف عطلتك القادمة بأفضل الأسعار', en: 'Discover Your Dream Vacation' })"
      :subtitle="langStore.t({ ar: 'البرامج والباقات السياحية الفاخرة', en: 'All Tour Packages' })"
      :description="langStore.t({ ar: 'باقات متكاملة تشمل الإقامة الفاخرة، الانتقالات الخاصة VIP، الرحلات والأنشطة، مع إمكانية إضافة الطيران حسب رغبتك.', en: 'Comprehensive itineraries including luxury hotels, VIP private transfers, guided excursions, and optional airfare.' })"
      :crumb="langStore.t({ ar: 'البرامج السياحية', en: 'Packages' })"
    />

    <!-- Filter bar -->
    <section class="wrap relative -mt-10 sm:-mt-12">
      <div class="bg-white rounded-2xl border border-slate-200 shadow-lift p-4 sm:p-5 max-w-6xl mx-auto">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5 lg:items-end">
          <div>
            <label for="packages-field-1" class="field-label flex items-center gap-1.5">
              <AppIcon name="pin" :size="15" class="text-amber-600" /> {{ langStore.t({ ar: 'تصفية حسب الوجهة', en: 'Destination' }) }}
            </label>
            <select v-searchable id="packages-field-1" v-model="filters.destination" data-testid="filter-destination" class="field">
              <option value="all">{{ langStore.t({ ar: 'جميع الوجهات', en: 'All Destinations' }) }}</option>
              <option v-for="dest in destinationsData" :key="dest.id" :value="dest.id">
                {{ langStore.t(dest.name) }}
              </option>
            </select>
          </div>

          <!-- Phones: destination stays visible; duration, price and sorting fold behind one button -->
          <button
            type="button"
            class="sm:hidden -mt-1 flex items-center justify-between gap-2 h-11 px-4 rounded-xl bg-slate-50 text-sm font-bold text-slate-800"
            :aria-expanded="moreFilters"
            aria-controls="packages-more-filters"
            @click="moreFilters = !moreFilters"
          >
            <span class="flex items-center gap-2">
              <AppIcon name="filter" :size="16" class="text-amber-600" />
              {{ langStore.t({ ar: 'المدة والسعر والترتيب', en: 'Duration, price & sort' }) }}
              <span v-if="extraFiltersActive" class="h-5 min-w-5 px-1.5 rounded-full bg-amber-400 text-slate-900 text-[11px] flex items-center justify-center tabular">{{ extraFiltersActive }}</span>
            </span>
            <AppIcon name="chevron" :size="18" class="text-slate-400 transition-transform" :class="moreFilters ? '-rotate-90' : 'rotate-90'" />
          </button>

          <div id="packages-more-filters" class="contents" :class="moreFilters ? '' : 'max-sm:!hidden'">
          <div>
            <label for="packages-field-2" class="field-label flex items-center gap-1.5">
              <AppIcon name="clock" :size="15" class="text-amber-600" /> {{ langStore.t({ ar: 'المدة بالأيام', en: 'Duration' }) }}
            </label>
            <select v-searchable id="packages-field-2" v-model="filters.duration" data-testid="filter-duration" class="field">
              <option v-for="opt in DURATION_OPTIONS" :key="opt.value" :value="opt.value">{{ langStore.t(opt.label) }}</option>
            </select>
          </div>

          <div>
            <label for="packages-field-3" class="field-label flex flex-wrap items-center gap-1.5">
              <AppIcon name="wallet" :size="15" class="text-amber-600" /> {{ langStore.t({ ar: 'الحد الأقصى للسعر (د.ك)', en: 'Max Price (KWD)' }) }}: <span class="text-amber-600 font-extrabold tabular">{{ filters.maxPrice }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
            </label>
            <div class="h-[50px] flex items-center rounded-xl border border-slate-300 bg-white px-4">
              <input id="packages-field-3" type="range" min="50" :max="MAX_PRICE" step="25" v-model.number="filters.maxPrice" class="w-full accent-amber-400" />
            </div>
          </div>

          <div>
            <label for="packages-field-4" class="field-label flex items-center gap-1.5">
              <AppIcon name="filter" :size="15" class="text-amber-600" /> {{ langStore.t({ ar: 'ترتيب حسب', en: 'Sort By' }) }}
            </label>
            <select v-searchable id="packages-field-4" v-model="filters.sort" data-testid="filter-sort" class="field">
              <option value="featured">{{ langStore.t({ ar: 'الأكثر شعبية وتميزاً', en: 'Popularity' }) }}</option>
              <option value="price-asc">{{ langStore.t({ ar: 'السعر: من الأقل للأعلى', en: 'Price: Low to High' }) }}</option>
              <option value="price-desc">{{ langStore.t({ ar: 'السعر: من الأعلى للأقل', en: 'Price: High to Low' }) }}</option>
              <option value="rating">{{ langStore.t({ ar: 'الأعلى تقييماً', en: 'Highest Rated' }) }}</option>
            </select>
          </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Results -->
    <section class="wrap pt-6 sm:pt-10">
      <div class="flex items-center justify-between gap-3 mb-6 text-sm text-slate-600">
        <div>
          {{ langStore.t({ ar: 'عدد البرامج المطابقة:', en: 'Matching Packages:' }) }}
          <span class="font-bold text-slate-900 tabular">{{ filteredPackages.length }}</span>
        </div>
        <button @click="resetFilters" class="inline-flex items-center gap-1.5 text-sm font-bold text-amber-600 hover:text-amber-700 transition-colors">
          <AppIcon name="refresh" :size="15" />
          {{ langStore.t({ ar: 'إعادة ضبط الفلاتر', en: 'Reset Filters' }) }}
        </button>
      </div>

      <div v-if="packagesStore.loading && !packagesStore.loaded" class="surface text-center py-16 px-6 text-sm text-slate-500">
        {{ langStore.t({ ar: 'جاري تحميل البرامج السياحية...', en: 'Loading travel packages...' }) }}
      </div>

      <div v-else-if="packagesStore.error" role="alert" class="surface text-center py-12 px-6 flex flex-col items-center">
        <p class="text-sm font-bold text-red-700">{{ packagesStore.error }}</p>
        <button type="button" @click="packagesStore.fetchPackages()" class="btn-primary btn-sm mt-4">
          {{ langStore.t({ ar: 'إعادة المحاولة', en: 'Retry' }) }}
        </button>
      </div>

      <div v-else-if="filteredPackages.length > 0" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
        <article
          v-for="(pkg, i) in filteredPackages"
          :key="pkg.id"
          v-reveal="i % 3"
          class="group lift flex flex-col rounded-2xl bg-white border border-slate-200 overflow-hidden"
        >
          <router-link :to="'/packages/' + (pkg.slug || pkg.id)" class="relative block aspect-[16/10] sm:aspect-[4/3] 2xl:aspect-[16/10] overflow-hidden" :aria-label="langStore.t(pkg.title)">
            <img
              :src="pkg.coverImage"
              :alt="langStore.t(pkg.title)"
              loading="lazy"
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

            <div class="mt-auto pt-5 flex items-end justify-between gap-3 border-t border-slate-100 mt-5">
              <div>
                <div class="text-xs text-slate-500">{{ langStore.t({ ar: 'يبدأ من', en: 'Starts from' }) }}</div>
                <div class="text-2xl font-extrabold text-slate-900 tabular leading-tight">
                  {{ pkg.priceKWD }} <span class="text-sm font-medium text-slate-500">{{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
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

      <!-- Empty state -->
      <div v-else class="surface text-center py-16 px-6 flex flex-col items-center">
        <span class="h-14 w-14 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center">
          <AppIcon name="search" :size="24" />
        </span>
        <h3 class="mt-4 text-lg font-bold text-slate-900">{{ langStore.t({ ar: 'لم يتم العثور على برامج تطابق خياراتك', en: 'No packages found matching criteria' }) }}</h3>
        <p class="mt-1.5 text-sm text-slate-500">{{ langStore.t({ ar: 'جرب تعديل الميزانية أو اختيار وجهة أخرى.', en: 'Try adjusting your budget or selecting all destinations.' }) }}</p>
        <button @click="resetFilters" class="btn-primary btn-sm mt-6">
          {{ langStore.t({ ar: 'إعادة ضبط الفلاتر', en: 'Reset Filters' }) }}
        </button>
      </div>
    </section>
  </div>
</template>

<script setup>
import PageHero from '../components/ui/PageHero.vue'
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useLanguageStore } from '../stores/languageStore'
import { useBookingStore } from '../stores/bookingStore'
import { usePackagesStore } from '../stores/packagesStore'
import { useDestinationsStore } from '../stores/destinationsStore'
import { companyInfo } from '../data/travelData'
import { DURATION_OPTIONS, MAX_PRICE, defaultFilters, filtersFromQuery, filtersToQuery, filterPackages } from '../utils/packageFilters'

const langStore = useLanguageStore()
const bookingStore = useBookingStore()
const packagesStore = usePackagesStore()
const destStore = useDestinationsStore()

const whatsAppFor = (pkg) => {
  const title = langStore.t(pkg.title)
  const text = langStore.t({ ar: 'مرحباً، أود الاستفسار وحجز برنامج: ' + title, en: 'Hello, I would like to inquire about and book the package: ' + title })
  return 'https://wa.me/' + companyInfo.whatsapp.replace('+', '') + '?text=' + encodeURIComponent(text)
}

// Catalog data comes from the API
onMounted(() => {
  if (!packagesStore.loaded) packagesStore.fetchPackages()
  if (!destStore.loaded) destStore.fetchDestinations()
})

const destinationsData = computed(() => destStore.destinations)

const route = useRoute()
const router = useRouter()

// Filters start from the URL (e.g. coming from the home search box) and are written back to it
const filters = reactive(filtersFromQuery(route.query))
watch(filters, () => router.replace({ query: filtersToQuery(filters) }), { deep: true })
watch(() => route.query, (q) => Object.assign(filters, filtersFromQuery(q)))

const resetFilters = () => Object.assign(filters, defaultFilters())

// Phones fold duration, price and sorting behind one button that counts the ones in use
const moreFilters = ref(false)
const extraFiltersActive = computed(() => {
  const d = defaultFilters()
  return ['duration', 'maxPrice', 'sort'].filter(k => filters[k] !== d[k]).length
})

const filteredPackages = computed(() => filterPackages(packagesStore.packages, filters))
</script>
