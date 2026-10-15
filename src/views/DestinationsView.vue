<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
    <!-- Page Header Banner with High-Res Travel Photography -->
    <div class="relative rounded-3xl overflow-hidden py-16 px-6 sm:px-12 text-center shadow-xl border border-slate-800">
      <div class="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=2000&q=85"
          alt="World Destinations"
          class="w-full h-full object-cover object-center"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/65 to-slate-950/40"></div>
      </div>

      <div class="relative z-10 max-w-3xl mx-auto space-y-4">
        <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400 text-slate-950 text-xs font-black shadow-lg">
          🌍 {{ langStore.t({ ar: 'وجهاتنا السياحية حول العالم', en: 'Global Destinations' }) }}
        </div>
        <h1 class="text-3xl sm:text-5xl font-black text-white tracking-tight drop-shadow-md">
          {{ langStore.t({ ar: 'استكشف أجمل الوجهات السياحية المختارة', en: 'Explore Premier Handpicked Destinations' }) }}
        </h1>
        <p class="text-sm sm:text-base text-slate-200 font-medium max-w-2xl mx-auto leading-relaxed drop-shadow-sm">
          {{ langStore.t({
            ar: 'من شواطئ البحر الأحمر الساحرة إلى عراقة إسطنبول وفخامة دبي وطبيعة القوقاز الخلابة، خطط لرحلتك مع رسيل.',
            en: 'From the Red Sea coast to timeless Istanbul, luxury Dubai, and the Caucasus peaks, plan your journey with Raseel.'
          }) }}
        </p>
      </div>
    </div>

    <!-- Destinations Showcase -->
    <div class="space-y-12">
      <div
        v-for="dest in destinationsData"
        :key="dest.id"
        class="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 space-y-8 shadow-sm hover:shadow-md transition-shadow"
      >
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div class="lg:col-span-5 h-72 sm:h-80 rounded-2xl overflow-hidden shadow-sm">
            <img :src="dest.image" :alt="langStore.t(dest.name)" class="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
          </div>

          <div class="lg:col-span-7 space-y-4">
            <div class="text-xs font-black text-amber-600 uppercase tracking-wider">
              📍 {{ langStore.t(dest.name) }}
            </div>
            <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {{ langStore.t(dest.title) }}
            </h2>
            <p class="text-sm text-slate-600 leading-relaxed font-medium">
              {{ langStore.t(dest.description) }}
            </p>

            <div class="pt-2">
              <div class="text-xs font-bold text-slate-700 mb-2">
                {{ langStore.t({ ar: 'أبرز المدن والمناطق:', en: 'Popular Cities & Spots:' }) }}
              </div>
              <div class="flex flex-wrap gap-2">
                <span
                  v-for="(city, cIdx) in dest.popularCities"
                  :key="cIdx"
                  class="px-3 py-1 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs font-bold"
                >
                  🏙️ {{ city }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Linked Packages to this destination -->
        <div class="pt-6 border-t border-slate-100">
          <h3 class="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
            <span>✨</span>
            <span>{{ langStore.t({ ar: 'البرامج السياحية المتاحة في ' + (dest.name?.ar || dest.name), en: 'Available Packages in ' + (dest.name?.en || dest.name) }) }}</span>
          </h3>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div
              v-for="pkg in getPackagesForDestination(dest.id)"
              :key="pkg.id"
              class="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-center justify-between hover:border-amber-400 hover:bg-white transition-all shadow-sm"
            >
              <div class="space-y-1">
                <div class="font-bold text-slate-900 text-xs line-clamp-1">{{ langStore.t(pkg.title) }}</div>
                <div class="text-[11px] text-slate-500 font-medium">⏳ {{ pkg.durationDays }} {{ langStore.t({ ar: 'أيام', en: 'Days' }) }} • ⭐ {{ pkg.rating }}</div>
                <div class="text-xs font-black text-amber-600">{{ pkg.priceKWD }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</div>
              </div>

              <router-link
                :to="'/packages/' + pkg.slug"
                class="px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black transition-all shadow-sm"
              >
                {{ langStore.t({ ar: 'عرض', en: 'View' }) }}
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useLanguageStore } from '../stores/languageStore'
import { useDestinationsStore } from '../stores/destinationsStore'
import { usePackagesStore } from '../stores/packagesStore'

const langStore = useLanguageStore()
const destStore = useDestinationsStore()
const packagesStore = usePackagesStore()

// Catalog data comes from the API
onMounted(() => {
  if (!destStore.loaded) destStore.fetchDestinations()
  if (!packagesStore.loaded) packagesStore.fetchPackages()
})

const destinationsData = computed(() => destStore.destinations)

const getPackagesForDestination = (destId) => {
  return packagesStore.packages.filter(p => p.destinationId === destId)
}
</script>
