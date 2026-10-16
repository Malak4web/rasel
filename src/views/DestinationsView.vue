<template>
  <div class="pb-24">
    <PageHero
      image="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=2000&q=80"
      :title="langStore.t({ ar: 'استكشف أجمل الوجهات السياحية المختارة', en: 'Explore Premier Handpicked Destinations' })"
      :subtitle="langStore.t({ ar: 'وجهاتنا السياحية حول العالم', en: 'Global Destinations' })"
      :description="langStore.t({ ar: 'من شواطئ البحر الأحمر الساحرة إلى عراقة إسطنبول وفخامة دبي وطبيعة القوقاز الخلابة، خطط لرحلتك مع رسيل.', en: 'From the Red Sea coast to timeless Istanbul, luxury Dubai, and the Caucasus peaks, plan your journey with Raseel.' })"
      :crumb="langStore.t({ ar: 'الوجهات', en: 'Destinations' })"
    />

    <!-- Destinations Showcase -->
    <div class="wrap">
      <section
        v-for="(dest, dIdx) in destinationsData"
        :key="dest.id"
        class="pt-10 mt-10 sm:pt-16 sm:mt-16 border-t border-slate-200 first:border-t-0 first:mt-0"
      >
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div
            v-reveal
            class="lg:col-span-6 xl:col-span-5 h-56 sm:h-80 2xl:h-96 rounded-3xl overflow-hidden bg-slate-200 group"
            :class="dIdx % 2 === 1 ? 'lg:order-2' : ''"
          >
            <img :src="dest.image" :alt="langStore.t(dest.name)" loading="lazy" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
          </div>

          <div v-reveal="1" class="lg:col-span-6 xl:col-span-7">
            <h2 class="text-2xl sm:text-[2rem] font-extrabold leading-tight text-slate-900">
              {{ langStore.t(dest.title) }}
            </h2>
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
