<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
    <!-- Page Header Banner with High-Res Travel Photography -->
    <div class="relative rounded-3xl overflow-hidden py-16 px-6 sm:px-12 text-center shadow-xl border border-slate-800">
      <div class="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1509299349698-dd22323b5963?auto=format&fit=crop&w=2000&q=85"
          alt="Tour Packages"
          class="w-full h-full object-cover object-center"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/65 to-slate-950/40"></div>
      </div>

      <div class="relative z-10 max-w-3xl mx-auto space-y-4">
        <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400 text-slate-950 text-xs font-black shadow-lg">
          ✈️ {{ langStore.t({ ar: 'البرامج والباقات السياحية الفاخرة', en: 'All Tour Packages' }) }}
        </div>
        <h1 class="text-3xl sm:text-5xl font-black text-white tracking-tight drop-shadow-md">
          {{ langStore.t({ ar: 'استكشف عطلتك القادمة بأفضل الأسعار', en: 'Discover Your Dream Vacation' }) }}
        </h1>
        <p class="text-sm sm:text-base text-slate-200 font-medium max-w-2xl mx-auto leading-relaxed drop-shadow-sm">
          {{ langStore.t({
            ar: 'باقات متكاملة تشمل الإقامة الفاخرة، الانتقالات الخاصة VIP، الرحلات والأنشطة، مع إمكانية إضافة الطيران حسب رغبتك.',
            en: 'Comprehensive itineraries including luxury hotels, VIP private transfers, guided excursions, and optional airfare.'
          }) }}
        </p>
      </div>
    </div>

    <!-- FILTER BAR (Crisp White Card) -->
    <div class="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200 shadow-sm space-y-4">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <!-- Destination Filter -->
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1.5">
            📍 {{ langStore.t({ ar: 'تصفية حسب الوجهة', en: 'Destination' }) }}
          </label>
          <select v-model="selectedDestination" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-amber-500 focus:bg-white transition-colors">
            <option value="all">{{ langStore.t({ ar: 'جميع الوجهات', en: 'All Destinations' }) }}</option>
            <option v-for="dest in destinationsData" :key="dest.id" :value="dest.id">
              {{ langStore.t(dest.name) }}
            </option>
          </select>
        </div>

        <!-- Duration Filter -->
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1.5">
            ⏳ {{ langStore.t({ ar: 'المدة بالأيام', en: 'Duration' }) }}
          </label>
          <select v-model="selectedDuration" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-amber-500 focus:bg-white transition-colors">
            <option value="all">{{ langStore.t({ ar: 'الكل (أي مدة)', en: 'All Durations' }) }}</option>
            <option value="4">{{ langStore.t({ ar: '4 أيام (عطلات سريعة)', en: '4 Days' }) }}</option>
            <option value="5">{{ langStore.t({ ar: '5 أيام (متوسطة)', en: '5 Days' }) }}</option>
            <option value="6">{{ langStore.t({ ar: '6 - 7 أيام (أسبوع كامل)', en: '6 - 7 Days' }) }}</option>
          </select>
        </div>

        <!-- Max Price Filter -->
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1.5">
            💰 {{ langStore.t({ ar: 'الحد الأقصى للسعر (د.ك)', en: 'Max Price (KWD)' }) }}: <span class="text-amber-600 font-extrabold">{{ maxPrice }} د.ك</span>
          </label>
          <input type="range" min="50" max="1500" step="25" v-model.number="maxPrice" class="w-full accent-amber-500 mt-2" />
        </div>

        <!-- Sort By -->
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1.5">
            ⚡ {{ langStore.t({ ar: 'ترتيب حسب', en: 'Sort By' }) }}
          </label>
          <select v-model="sortBy" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-amber-500 focus:bg-white transition-colors">
            <option value="featured">{{ langStore.t({ ar: 'الأكثر شعبية وتميزاً', en: 'Popularity' }) }}</option>
            <option value="price-asc">{{ langStore.t({ ar: 'السعر: من الأقل للأعلى', en: 'Price: Low to High' }) }}</option>
            <option value="price-desc">{{ langStore.t({ ar: 'السعر: من الأعلى للأقل', en: 'Price: High to Low' }) }}</option>
            <option value="rating">{{ langStore.t({ ar: 'الأعلى تقييماً', en: 'Highest Rated' }) }}</option>
          </select>
        </div>
      </div>

      <div class="pt-3 flex items-center justify-between text-xs text-slate-500 border-t border-slate-100">
        <div>
          {{ langStore.t({ ar: 'عدد البرامج المطابقة:', en: 'Matching Packages:' }) }}
          <span class="font-bold text-slate-900">{{ filteredPackages.length }}</span>
        </div>
        <button @click="resetFilters" class="text-amber-700 font-bold hover:underline">
          {{ langStore.t({ ar: 'إعادة ضبط الفلاتر', en: 'Reset Filters' }) }}
        </button>
      </div>
    </div>

    <!-- PACKAGES GRID -->
    <div v-if="filteredPackages.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      <div
        v-for="pkg in filteredPackages"
        :key="pkg.id"
        class="group bg-white border border-slate-200 rounded-3xl overflow-hidden hover:border-amber-400 transition-all duration-300 flex flex-col hover:-translate-y-1.5 shadow-sm hover:shadow-xl"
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

        <!-- Content -->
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

          <!-- Price & Buttons -->
          <div class="pt-4 border-t border-slate-100 flex items-center justify-between">
            <div>
              <div class="text-[11px] text-slate-500">{{ langStore.t({ ar: 'يبدأ من', en: 'Starts from' }) }}</div>
              <div class="text-2xl font-black text-amber-600 font-display">
                {{ pkg.priceKWD }} <span class="text-xs font-bold text-slate-600">د.ك</span>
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

    <!-- Empty State -->
    <div v-else class="text-center py-20 bg-white rounded-3xl border border-slate-200 space-y-4 shadow-sm">
      <div class="text-4xl">🔍</div>
      <h3 class="text-lg font-bold text-slate-900">{{ langStore.t({ ar: 'لم يتم العثور على برامج تطابق خياراتك', en: 'No packages found matching criteria' }) }}</h3>
      <p class="text-xs text-slate-500">{{ langStore.t({ ar: 'جرب تعديل الميزانية أو اختيار وجهة أخرى.', en: 'Try adjusting your budget or selecting all destinations.' }) }}</p>
      <button @click="resetFilters" class="px-5 py-2.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-bold">
        {{ langStore.t({ ar: 'إعادة ضبط الفلاتر', en: 'Reset Filters' }) }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useLanguageStore } from '../stores/languageStore'
import { useBookingStore } from '../stores/bookingStore'
import { usePackagesStore } from '../stores/packagesStore'
import { useDestinationsStore } from '../stores/destinationsStore'

const langStore = useLanguageStore()
const bookingStore = useBookingStore()
const packagesStore = usePackagesStore()
const destStore = useDestinationsStore()

// Catalog data comes from the API
onMounted(() => {
  if (!packagesStore.loaded) packagesStore.fetchPackages()
  if (!destStore.loaded) destStore.fetchDestinations()
})

const destinationsData = computed(() => destStore.destinations)

const selectedDestination = ref('all')
const selectedDuration = ref('all')
const maxPrice = ref(1500)
const sortBy = ref('featured')

const resetFilters = () => {
  selectedDestination.value = 'all'
  selectedDuration.value = 'all'
  maxPrice.value = 1500
  sortBy.value = 'featured'
}

const filteredPackages = computed(() => {
  let list = packagesStore.packages.filter(pkg => {
    if (selectedDestination.value !== 'all' && pkg.destinationId !== selectedDestination.value) return false
    if (selectedDuration.value === '4' && pkg.durationDays !== 4) return false
    if (selectedDuration.value === '5' && pkg.durationDays !== 5) return false
    if (selectedDuration.value === '6' && pkg.durationDays < 6) return false
    if (pkg.priceKWD > maxPrice.value) return false
    return true
  })

  if (sortBy.value === 'price-asc') {
    list.sort((a, b) => a.priceKWD - b.priceKWD)
  } else if (sortBy.value === 'price-desc') {
    list.sort((a, b) => b.priceKWD - a.priceKWD)
  } else if (sortBy.value === 'rating') {
    list.sort((a, b) => b.rating - a.rating)
  }

  return list
})
</script>
