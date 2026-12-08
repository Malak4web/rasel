<template>
  <div class="pb-24">
    <PageHero
      image="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=2000&q=80"
      :title="langStore.t({ ar: 'استكشف أجمل الوجهات السياحية المختارة', en: 'Explore Premier Handpicked Destinations' })"
      :subtitle="langStore.t({ ar: 'وجهاتنا السياحية حول العالم', en: 'Global Destinations' })"
      :description="langStore.t({ ar: 'من شواطئ البحر الأحمر الساحرة إلى عراقة إسطنبول وفخامة دبي وطبيعة القوقاز الخلابة، خطط لرحلتك مع رسيل.', en: 'From the Red Sea coast to timeless Istanbul, luxury Dubai, and the Caucasus peaks, plan your journey with Raseel.' })"
      :crumb="langStore.t({ ar: 'الوجهات', en: 'Destinations' })"
    />

    <!-- Filter & Price Sort Bar -->
    <section class="wrap relative -mt-10 sm:-mt-12">
      <div class="bg-white rounded-2xl border border-slate-200 shadow-lift p-4 sm:p-5 max-w-5xl mx-auto">
        <div class="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-4 items-end">
          <div>
            <label for="destinations-sort" class="field-label flex items-center gap-1.5">
              <AppIcon name="filter" :size="15" class="text-amber-600" />
              {{ langStore.t({ ar: 'ترتيب الوجهات حسب السعر', en: 'Sort Destinations by Price' }) }}
            </label>
            <select v-searchable id="destinations-sort" v-model="sortBy" data-testid="dest-sort" class="field">
              <option v-for="opt in DESTINATION_SORT_OPTIONS" :key="opt.value" :value="opt.value">
                {{ langStore.t(opt.label) }}
              </option>
            </select>
          </div>

          <div>
            <label for="destinations-max-price" class="field-label flex flex-wrap items-center gap-1.5">
              <AppIcon name="wallet" :size="15" class="text-amber-600" />
              {{ langStore.t({ ar: 'الحد الأقصى للسعر (د.ك):', en: 'Max Starting Price (KWD):' }) }}
              <span class="text-amber-600 font-extrabold tabular">{{ maxPrice }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
            </label>
            <div class="h-[50px] flex items-center rounded-xl border border-slate-300 bg-white px-4">
              <input
                id="destinations-max-price"
                v-model.number="maxPrice"
                data-testid="dest-max-price"
                type="range"
                min="50"
                :max="MAX_PRICE"
                step="25"
                class="w-full accent-amber-400"
              />
            </div>
          </div>

          <button
            type="button"
            @click="resetFilters"
            class="btn-secondary h-[50px]"
          >
            <AppIcon name="refresh" :size="16" />
            <span>{{ langStore.t({ ar: 'إعادة ضبط', en: 'Reset' }) }}</span>
          </button>
        </div>
      </div>
    </section>

    <!-- Destinations Showcase -->
    <div class="wrap pt-8 sm:pt-12">
      <div v-if="(destStore.loading && !destStore.loaded) || (packagesStore.loading && !packagesStore.loaded)" class="surface text-center py-16 px-6 text-sm text-slate-500">
        {{ langStore.t({ ar: 'جاري تحميل الوجهات السياحية...', en: 'Loading destinations...' }) }}
      </div>
      <div v-else-if="destStore.error" role="alert" class="surface text-center py-12 px-6 flex flex-col items-center">
        <p class="text-sm font-bold text-red-700">{{ destStore.error }}</p>
        <button type="button" @click="destStore.fetchDestinations()" class="btn-primary btn-sm mt-4">
          {{ langStore.t({ ar: 'إعادة المحاولة', en: 'Retry' }) }}
        </button>
      </div>
      <div v-else-if="destinationsData.length === 0" class="surface text-center py-16 px-6 flex flex-col items-center">
        <span class="h-14 w-14 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center">
          <AppIcon name="search" :size="24" />
        </span>
        <h3 class="mt-4 text-lg font-bold text-slate-900">
          {{ langStore.t({ ar: 'لا توجد وجهات ضمن هذا النطاق السعري', en: 'No destinations found within this price range' }) }}
        </h3>
        <p class="mt-1.5 text-sm text-slate-500">
          {{ langStore.t({ ar: 'جرب رفع الحد الأقصى للسعر لعرض جميع الوجهات المتاحة.', en: 'Try increasing the maximum price slider to view more destinations.' }) }}
        </p>
        <button type="button" @click="resetFilters" class="btn-primary btn-sm mt-6">
          {{ langStore.t({ ar: 'عرض جميع الوجهات', en: 'Show All Destinations' }) }}
        </button>
      </div>

      <section
        v-for="(dest, dIdx) in destinationsData"
        :key="dest.id"
        class="pt-10 mt-10 sm:pt-16 sm:mt-16 border-t border-slate-200 first:border-t-0 first:mt-0 first:pt-4"
      >
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div
            v-reveal
            class="lg:col-span-6 xl:col-span-5 h-56 sm:h-80 2xl:h-96 rounded-3xl overflow-hidden bg-slate-200 group relative"
            :class="dIdx % 2 === 1 ? 'lg:order-2' : ''"
          >
            <img :src="dest.image" :alt="langStore.t(dest.name)" loading="lazy" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
            <span
              v-if="Number.isFinite(dest.minPriceKWD)"
              class="absolute top-4 start-4 px-3 py-1.5 rounded-xl bg-white/95 text-slate-900 text-xs font-extrabold shadow-card tabular"
            >
              {{ langStore.t({ ar: 'تبدأ من', en: 'Starts from' }) }} {{ dest.minPriceKWD }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}
            </span>
          </div>

          <div v-reveal="1" class="lg:col-span-6 xl:col-span-7">
            <div class="flex flex-wrap items-center gap-3">
              <h2 class="text-2xl sm:text-[2rem] font-extrabold leading-tight text-slate-900">
                {{ langStore.t(dest.title) }}
              </h2>
              <span
                v-if="Number.isFinite(dest.minPriceKWD)"
                class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-extrabold tabular"
              >
                {{ langStore.t({ ar: 'من', en: 'From' }) }} {{ dest.minPriceKWD }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}
              </span>
            </div>
            <p class="mt-1.5 text-slate-500 flex items-center gap-1.5">
              <AppIcon name="pin" :size="16" class="text-amber-600" />
              {{ langStore.t(dest.name) }}
            </p>
            <p class="mt-4 text-[15px] text-slate-600 leading-relaxed max-w-2xl">
              {{ langStore.t(dest.description) }}
            </p>

            <div v-if="dest.popularCities?.length" class="mt-6">
              <div class="text-sm font-bold text-slate-900 mb-2.5">
                {{ langStore.t({ ar: 'أبرز المدن والمناطق:', en: 'Popular Cities & Spots:' }) }}
              </div>
              <ul class="flex flex-wrap gap-2">
                <li
                  v-for="(city, cIdx) in dest.popularCities"
                  :key="cIdx"
                  class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 text-[13px] font-bold"
                >
                  <AppIcon name="pin" :size="13" class="text-slate-400" />
                  {{ city }}
                </li>
              </ul>
            </div>
          </div>
        </div>

        <!-- Linked Packages to this destination -->
        <div class="mt-10">
          <h3 class="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
            <AppIcon name="sparkle" :size="17" class="text-amber-600" />
            <span>{{ langStore.t({ ar: 'البرامج السياحية المتاحة في ' + (dest.name?.ar || dest.name), en: 'Available Packages in ' + (dest.name?.en || dest.name) }) }}</span>
          </h3>

          <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
            <router-link
              v-for="(pkg, i) in getPackagesForDestination(dest.id)"
              :key="pkg.id"
              v-reveal="i % 3"
              :to="'/packages/' + pkg.slug"
              class="group lift flex items-center gap-4 rounded-2xl bg-white border border-slate-200 p-3"
            >
              <span class="h-16 w-20 shrink-0 rounded-xl overflow-hidden bg-slate-100">
                <img :src="pkg.coverImage" alt="" loading="lazy" class="w-full h-full object-cover" />
              </span>
              <span class="flex-1 min-w-0">
                <span class="block font-bold text-slate-900 text-sm line-clamp-1 group-hover:text-amber-600 transition-colors">{{ langStore.t(pkg.title) }}</span>
                <span class="mt-1 flex items-center gap-3 text-[13px] text-slate-500">
                  <span class="flex items-center gap-1"><AppIcon name="clock" :size="14" class="text-slate-400" /> {{ pkg.durationDays }} {{ langStore.t({ ar: 'أيام', en: 'Days' }) }}</span>
                  <span class="flex items-center gap-1" dir="ltr"><AppIcon name="star" :size="14" class="fill-current text-gold" /> {{ pkg.rating }}</span>
                </span>
                <span class="mt-1 block text-sm font-extrabold text-slate-900 tabular">{{ pkg.priceKWD }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
              </span>
              <span class="shrink-0 inline-flex items-center gap-1 text-sm font-bold text-amber-600">
                {{ langStore.t({ ar: 'عرض', en: 'View' }) }}
                <AppIcon name="arrow" :size="15" flip />
              </span>
            </router-link>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import PageHero from '../components/ui/PageHero.vue'
import { ref, computed, onMounted } from 'vue'
import { useLanguageStore } from '../stores/languageStore'
import { useDestinationsStore } from '../stores/destinationsStore'
import { usePackagesStore } from '../stores/packagesStore'
import { MAX_PRICE } from '../utils/packageFilters'
import { DESTINATION_SORT_OPTIONS, filterAndSortDestinations, sortDestinationPackages } from '../utils/destinationFilters'

const langStore = useLanguageStore()
const destStore = useDestinationsStore()
const packagesStore = usePackagesStore()

const sortBy = ref('price-asc')
const maxPrice = ref(MAX_PRICE)

const resetFilters = () => {
  sortBy.value = 'price-asc'
  maxPrice.value = MAX_PRICE
}

// Catalog data comes from the API
onMounted(() => {
  if (!destStore.loaded) destStore.fetchDestinations()
  if (!packagesStore.loaded) packagesStore.fetchPackages()
})

const destinationsData = computed(() => {
  const effectiveMax = maxPrice.value < MAX_PRICE ? maxPrice.value : null
  return filterAndSortDestinations(destStore.destinations, packagesStore.packages, {
    sort: sortBy.value,
    maxPrice: effectiveMax
  })
})

const getPackagesForDestination = (destId) => {
  const effectiveMax = maxPrice.value < MAX_PRICE ? maxPrice.value : null
  const matching = packagesStore.packages.filter((p) => {
    if (String(p.destinationId) !== String(destId)) return false
    if (effectiveMax !== null && Number(p.priceKWD) > Number(effectiveMax)) return false
    return true
  })
  return sortDestinationPackages(matching, sortBy.value)
}
</script>
