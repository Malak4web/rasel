<template>
  <div v-if="pkg" class="pb-12 md:pb-24">
    <!-- Quick Admin Action Bar (staff who can edit packages only) -->
    <div v-if="canManage" class="bg-slate-50 border-b border-slate-200">
      <div class="wrap py-3 flex flex-wrap items-center justify-between gap-3 text-[13px]">
        <div class="flex flex-wrap items-center gap-2.5 text-slate-900 font-bold">
          <span class="h-7 w-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center"><AppIcon name="edit" :size="15" /></span>
          <span>{{ langStore.t({ ar: 'لوحة إدارة هذا البرنامج السياحي:', en: 'Package Quick Management:' }) }}</span>
          <span class="font-mono text-xs bg-white border border-slate-200 text-slate-700 px-2.5 py-0.5 rounded-full">ID: {{ pkg.id }}</span>
          <span class="text-slate-500 font-normal hidden sm:inline">• {{ langStore.t({ ar: 'يمكنك تعديل الأسعار، المشمولات، الصور، وخط السير اليومي', en: 'Edit pricing, inclusions, gallery, and daily itinerary' }) }}</span>
        </div>
        <router-link :to="'/admin?tab=packages&editPkg=' + pkg.id" class="btn-secondary btn-sm">
          <AppIcon name="edit" :size="15" />
          <span>{{ langStore.t({ ar: 'تعديل كامل البرنامج في لوحة الإدارة', en: 'Edit Full Package in Admin' }) }}</span>
        </router-link>
      </div>
    </div>

    <!-- Full-bleed photo header -->
    <section class="relative h-[400px] sm:h-[520px] 2xl:h-[580px] overflow-hidden bg-slate-900">
      <img
        :src="pkg.coverImage"
        :alt="packageTitleString"
        class="absolute inset-0 w-full h-full object-cover object-center ken-burns"
        fetchpriority="high"
      />
      <div class="absolute inset-0 detail-shade" aria-hidden="true"></div>

      <div class="wrap relative h-full flex flex-col pt-6 pb-10">
        <!-- Breadcrumb & Return -->
        <div class="flex flex-wrap items-center justify-between gap-3 text-[13px] text-white/80">
          <nav class="flex items-center gap-2 min-w-0">
            <router-link to="/" class="hover:text-white transition-colors">{{ langStore.t({ ar: 'الرئيسية', en: 'Home' }) }}</router-link>
            <span>/</span>
            <router-link to="/packages" class="hover:text-white transition-colors">{{ langStore.t({ ar: 'البرامج السياحية', en: 'Packages' }) }}</router-link>
            <span>/</span>
            <span class="text-white font-bold truncate">{{ packageTitleString }}</span>
          </nav>
          <router-link to="/packages" class="inline-flex items-center gap-1.5 font-bold text-white hover:underline">
            <AppIcon name="arrow" :size="15" flip class="rotate-180" />
            {{ langStore.t({ ar: 'العودة لجميع البرامج', en: 'Back to Packages' }) }}
          </router-link>
        </div>

        <div class="mt-auto max-w-4xl">
          <span v-if="pkg.badge" class="inline-block px-2.5 py-1 rounded-lg bg-white text-slate-900 text-xs font-bold shadow-card">
            {{ langStore.t(pkg.badge) }}
          </span>
          <h1 class="mt-3 text-[1.75rem] sm:text-4xl lg:text-5xl font-extrabold leading-tight text-white">
            {{ packageTitleString }}
          </h1>
          <p class="mt-3 text-[15px] sm:text-base text-white/85 leading-relaxed max-w-2xl line-clamp-3">
            {{ packageOverviewString }}
          </p>

          <!-- Key facts -->
          <ul class="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-white/90">
            <li class="flex items-center gap-2">
              <AppIcon name="tag" :size="17" class="text-white/70" />
              <b class="text-white text-lg font-extrabold tabular">{{ pkg.priceKWD }}</b> {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}
            </li>
            <li class="flex items-center gap-2">
              <AppIcon name="clock" :size="17" class="text-white/70" />
              {{ pkg.durationDays }} {{ langStore.t({ ar: 'أيام', en: 'Days' }) }} / {{ pkg.durationNights }} {{ langStore.t({ ar: 'ليالي', en: 'Nights' }) }}
            </li>
            <li class="flex items-center gap-2">
              <AppIcon name="pin" :size="17" class="text-white/70" />
              {{ langStore.t(pkg.destinationName) }}
            </li>
            <li class="flex items-center gap-2">
              <AppIcon name="star" :size="17" class="fill-current text-gold" />
              <b class="text-white">{{ pkg.rating || 5.0 }}</b> ({{ pkg.reviewsCount || 1 }} {{ langStore.t({ ar: 'تقييم معتمد', en: 'Verified Reviews' }) }})
            </li>
          </ul>
        </div>
      </div>
    </section>

    <!-- Main Content & Booking Sticky Sidebar -->
    <div class="wrap pt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-14 items-start">
      <div class="lg:col-span-8 space-y-14">
        <!-- Photo Gallery Grid -->
        <section v-reveal>
          <div class="flex flex-wrap items-end justify-between gap-2 mb-4">
            <div>
              <h2 class="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                {{ langStore.t({ ar: 'معرض صور البرنامج والمنتجع', en: 'Program & Resort Photo Gallery' }) }}
                <span v-if="allGalleryPhotos.length > 1" class="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 text-xs font-bold tabular">{{ allGalleryPhotos.length }} {{ langStore.t({ ar: 'صور', en: 'photos' }) }}</span>
              </h2>
              <p v-if="allGalleryPhotos.length > 1" class="mt-1.5 text-[13px] text-slate-500">{{ langStore.t({ ar: 'انقر على أي صورة لتكبيرها', en: 'Click any photo to enlarge' }) }}</p>
            </div>
          </div>

          <div class="grid grid-cols-2 md:grid-cols-4 auto-rows-[140px] sm:auto-rows-[180px] 2xl:auto-rows-[220px] gap-3">
            <button
              v-for="(photo, pIdx) in allGalleryPhotos"
              :key="pIdx"
              type="button"
              class="group relative rounded-2xl overflow-hidden bg-slate-100"
              :class="pIdx === 0 ? 'col-span-2 row-span-2' : ''"
              :aria-label="langStore.t({ ar: 'تكبير الصورة', en: 'Enlarge Photo' })"
              @click="openLightbox(photo)"
            >
              <img :src="photo" :alt="packageTitleString" loading="lazy" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
              <span v-if="pIdx === 0" class="absolute bottom-3 start-3 px-2.5 py-1 rounded-lg bg-white text-slate-900 text-xs font-bold shadow-card flex items-center gap-1.5">
                <AppIcon name="camera" :size="14" />
                {{ langStore.t({ ar: 'الصورة الرئيسية للوجهة', en: 'Cover Photo' }) }}
              </span>
              <span class="absolute inset-0 bg-slate-900/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <span class="h-10 w-10 rounded-full bg-white text-slate-900 flex items-center justify-center shadow-card">
                  <AppIcon name="search" :size="18" />
                </span>
              </span>
            </button>
          </div>
        </section>

        <!-- Overview -->
        <section v-reveal>
          <div class="flex items-center justify-between gap-3">
            <h2 class="text-xl sm:text-2xl font-extrabold text-slate-900">
              {{ langStore.t({ ar: 'نبذة عن البرنامج والرحلة', en: 'Trip Overview' }) }}
            </h2>
            <router-link
              v-if="canManage"
              :to="'/admin?tab=packages&editPkg=' + pkg.id"
              class="link-arrow"
            >
              <AppIcon name="edit" :size="15" />
              <span>{{ langStore.t({ ar: 'تعديل النبذة', en: 'Edit' }) }}</span>
            </router-link>
          </div>
          <p class="mt-4 max-w-3xl text-[15px] text-slate-600 leading-relaxed whitespace-pre-line">{{ packageOverviewString }}</p>
        </section>

        <!-- Inclusions & Exclusions -->
        <section v-reveal class="surface grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x md:rtl:divide-x-reverse divide-slate-200">
          <!-- Included -->
          <div class="p-6 sm:p-7">
            <div class="flex items-center justify-between gap-3">
              <h3 class="text-base font-bold text-slate-900 flex items-center gap-2">
                <span>{{ langStore.t({ ar: 'ما يشمله البرنامج', en: 'What’s Included' }) }}</span>
                <span class="text-xs font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full tabular">{{ includedItems.length }}</span>
              </h3>
              <router-link
                v-if="canManage"
                :to="'/admin?tab=packages&editPkg=' + pkg.id"
                class="text-[13px] text-emerald-700 hover:underline font-bold inline-flex items-center gap-1"
              >
                <AppIcon name="plus" :size="14" /> {{ langStore.t({ ar: 'إضافة/تعديل', en: 'Manage' }) }}
              </router-link>
            </div>
            <ul class="mt-4 space-y-3 text-sm text-slate-700">
              <li v-for="(item, idx) in includedItems" :key="idx" class="flex items-start gap-2.5">
                <AppIcon name="check" :size="18" class="shrink-0 text-emerald-600 mt-px" />
                <span class="leading-relaxed">{{ item }}</span>
              </li>
              <li v-if="includedItems.length === 0" class="text-slate-400">
                {{ langStore.t({ ar: 'لا توجد مشمولات مسجلة حالياً', en: 'No inclusions listed' }) }}
              </li>
            </ul>
          </div>

          <!-- Excluded -->
          <div class="p-6 sm:p-7">
            <div class="flex items-center justify-between gap-3">
              <h3 class="text-base font-bold text-slate-900 flex items-center gap-2">
                <span>{{ langStore.t({ ar: 'ما لا يشمله البرنامج', en: 'What’s Not Included' }) }}</span>
                <span class="text-xs font-bold bg-red-50 text-red-700 px-2 py-0.5 rounded-full tabular">{{ excludedItems.length }}</span>
              </h3>
              <router-link
                v-if="canManage"
                :to="'/admin?tab=packages&editPkg=' + pkg.id"
                class="text-[13px] text-red-700 hover:underline font-bold inline-flex items-center gap-1"
              >
                <AppIcon name="plus" :size="14" /> {{ langStore.t({ ar: 'إضافة/تعديل', en: 'Manage' }) }}
              </router-link>
            </div>
            <ul class="mt-4 space-y-3 text-sm text-slate-600">
              <li v-for="(item, idx) in excludedItems" :key="idx" class="flex items-start gap-2.5">
                <AppIcon name="close" :size="18" class="shrink-0 text-red-500 mt-px" />
                <span class="leading-relaxed">{{ item }}</span>
              </li>
              <li v-if="excludedItems.length === 0" class="text-slate-400">
                {{ langStore.t({ ar: 'لا توجد مستثنيات مسجلة حالياً', en: 'No exclusions listed' }) }}
              </li>
            </ul>
          </div>
        </section>

        <!-- Daily Itinerary -->
        <section>
          <div v-reveal class="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <h2 class="text-xl sm:text-2xl font-extrabold text-slate-900">
                {{ langStore.t({ ar: 'جدول الرحلة اليومي التفصيلي', en: 'Detailed Daily Itinerary' }) }}
              </h2>
              <p class="mt-1.5 text-slate-500 text-sm">
                {{ itineraryItems.length }} {{ langStore.t({ ar: 'أيام مجدولة', en: 'Days Planned' }) }}
              </p>
            </div>
            <router-link
              v-if="canManage"
              :to="'/admin?tab=packages&editPkg=' + pkg.id"
              class="link-arrow"
            >
              <AppIcon name="edit" :size="15" />
              <span>{{ langStore.t({ ar: 'تعديل جدول الأيام', en: 'Edit Days' }) }}</span>
            </router-link>
          </div>

          <ol v-if="itineraryItems.length" class="relative">
            <li
              v-for="(day, dIdx) in itineraryItems"
              :key="day.day || dIdx"
              v-reveal="dIdx % 3"
              class="relative flex gap-4 sm:gap-5 pb-8 last:pb-0"
            >
              <!-- Timeline rail -->
              <span v-if="dIdx < itineraryItems.length - 1" class="absolute top-11 bottom-0 start-[21px] w-px bg-slate-200" aria-hidden="true"></span>
              <span class="relative z-10 h-11 w-11 shrink-0 rounded-full bg-white border-2 border-amber-400 text-amber-600 font-extrabold text-sm flex items-center justify-center tabular">
                {{ day.day || (dIdx + 1) }}
              </span>
              <div class="pt-1.5 min-w-0">
                <div class="text-[13px] font-bold text-amber-600">
                  {{ langStore.t({ ar: 'اليوم ' + (day.day || (dIdx + 1)), en: 'Day ' + (day.day || (dIdx + 1)) }) }}
                </div>
                <h4 class="mt-0.5 text-base sm:text-[17px] font-bold text-slate-900">
                  {{ langStore.t(day.title) }}
                </h4>
                <p class="mt-2 text-sm text-slate-600 leading-relaxed whitespace-pre-line max-w-3xl">
                  {{ langStore.t(day.description || day.desc || '') }}
                </p>
              </div>
            </li>
          </ol>

          <div v-if="itineraryItems.length === 0" class="text-center py-8 bg-slate-50 rounded-2xl border border-dashed border-slate-300 text-slate-500 text-sm">
            {{ langStore.t({ ar: 'لم يتم إضافة جدول زمني بعد. يمكنك إضافته من لوحة التحكم.', en: 'No itinerary items added yet. You can add them from Admin.' }) }}
          </div>
        </section>
      </div>

      <!-- Sticky Booking Box (4 Cols) -->
      <aside class="lg:col-span-4 lg:sticky lg:top-32">
        <div class="bg-white rounded-2xl border border-slate-200 shadow-lift p-6 sm:p-7 space-y-6">
          <div class="pb-5 border-b border-slate-100">
            <div class="text-[13px] text-slate-500">{{ langStore.t({ ar: 'السعر للشخص في غرفة مزدوجة', en: 'Price per person in double room' }) }}</div>
            <div class="mt-1 flex flex-wrap items-baseline gap-2">
              <span class="text-[1.75rem] sm:text-3xl font-extrabold text-slate-900 tabular">{{ pkg.priceKWD }}</span>
              <span class="text-sm font-bold text-slate-700">{{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
              <span class="text-xs text-slate-400 tabular">({{ pkg.priceUSD }} $ / {{ pkg.priceEGP }} {{ langStore.t({ ar: 'ج.م', en: 'EGP' }) }})</span>
            </div>
            <div class="mt-2 text-[13px] text-emerald-700 font-bold flex items-center gap-1.5">
              <AppIcon name="check" :size="15" />
              {{ langStore.t({ ar: 'شامل كافة الرسوم والضرائب والانتقالات', en: 'Taxes, transfers & service included' }) }}
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="space-y-3">
            <button @click="bookingStore.openBookingModal(pkg)" class="btn-primary w-full">
              {{ langStore.t({ ar: 'حجز هذا البرنامج الآن', en: 'Book This Package' }) }}
            </button>

            <a
              :href="whatsAppUrl"
              target="_blank"
              class="btn-secondary w-full"
            >
              <AppIcon name="whatsapp" :size="18" class="text-emerald-600" />
              <span>{{ langStore.t({ ar: 'استفسار عبر واتساب الكويت', en: 'Inquire via Kuwait WhatsApp' }) }}</span>
            </a>
          </div>

          <!-- Trust points -->
          <ul class="space-y-2.5 text-sm text-slate-600">
            <li class="flex items-center gap-2">
              <AppIcon name="check-circle" :size="17" class="shrink-0 text-emerald-600" />
              <span>{{ langStore.t({ ar: 'تأكيد حجز سريع ومباشر', en: 'Instant direct booking confirmation' }) }}</span>
            </li>
            <li class="flex items-center gap-2">
              <AppIcon name="check-circle" :size="17" class="shrink-0 text-emerald-600" />
              <span>{{ langStore.t({ ar: 'إمكانية تعديل المواعيد بمرونة', en: 'Flexible date rescheduling' }) }}</span>
            </li>
            <li class="flex items-center gap-2">
              <AppIcon name="check-circle" :size="17" class="shrink-0 text-emerald-600" />
              <span>{{ langStore.t({ ar: 'مرافقة ودعم سياحي على مدار 24 ساعة', en: '24/7 dedicated in-trip support' }) }}</span>
            </li>
          </ul>

          <!-- B2B Partner Note -->
          <div class="p-4 rounded-xl bg-amber-50 border border-amber-100 text-sm space-y-1">
            <div class="font-bold text-slate-900 flex items-center gap-1.5">
              <AppIcon name="briefcase" :size="16" class="text-amber-600" />
              <span>{{ langStore.t({ ar: 'هل أنت وكيل سياحي؟', en: 'Are you a travel agent?' }) }}</span>
            </div>
            <p class="text-[13px] text-slate-600">
              {{ langStore.t({
                ar: `احصل على خصم فوري ${pkg.b2bDiscountPercent || 15}% وعمولة نقدية عند الحجز عبر بوابة B2B.`,
                en: 'Get an instant ' + (pkg.b2bDiscountPercent || 15) + '% B2B discount when booking via Partner Portal.'
              }) }}
            </p>
            <router-link to="/b2b" class="inline-block text-amber-700 font-bold hover:underline text-[13px] pt-1">
              {{ langStore.t({ ar: 'دخول بوابة الوكلاء ←', en: 'Agent Portal Login →' }) }}
            </router-link>
          </div>

          <!-- Admin Quick Edit Link inside Box -->
          <div v-if="canManage" class="pt-4 border-t border-slate-100">
            <router-link :to="'/admin?tab=packages&editPkg=' + pkg.id" class="btn-secondary btn-sm w-full">
              <AppIcon name="edit" :size="15" />
              <span>{{ langStore.t({ ar: 'تعديل أسعار وبيانات البرنامج في الإدارة', en: 'Edit Package Details in Admin' }) }}</span>
            </router-link>
          </div>
        </div>
      </aside>
    </div>

    <!-- Phones: the price and the booking actions stay at hand in a bar at the bottom (it takes the
         place of the tab bar on this page) -->
    <div class="actionbar md:hidden fixed inset-x-0 bottom-0 z-40 bg-white border-t border-slate-200">
      <div class="h-[76px] px-4 flex items-center gap-3">
        <div class="min-w-0 flex-1">
          <div class="text-[11px] text-slate-500 leading-none">{{ langStore.t({ ar: 'يبدأ السعر من', en: 'Starting from' }) }}</div>
          <div class="mt-1 text-xl font-extrabold text-slate-900 tabular leading-none whitespace-nowrap">
            {{ pkg.priceKWD }} <span class="text-xs font-bold text-slate-500">{{ langStore.t({ ar: 'د.ك / للشخص', en: 'KWD / person' }) }}</span>
          </div>
        </div>
        <a
          :href="whatsAppUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="h-12 w-12 shrink-0 flex items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"
          :aria-label="langStore.t({ ar: 'استفسار عبر واتساب الكويت', en: 'Inquire via Kuwait WhatsApp' })"
        >
          <AppIcon name="whatsapp" :size="22" />
        </a>
        <button @click="bookingStore.openBookingModal(pkg)" class="btn-primary shrink-0 h-12 px-5">
          {{ langStore.t({ ar: 'احجز الآن', en: 'Book Now' }) }}
        </button>
      </div>
    </div>

    <!-- Lightbox Modal for Gallery Images -->
    <div
      v-if="lightboxOpen"
      v-dialog="() => (lightboxOpen = false)"
      :aria-label="packageTitleString"
      class="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-4"
      @click.self="lightboxOpen = false"
    >
      <div class="relative max-w-5xl max-h-[90vh] flex flex-col items-center">
        <button
          @click="lightboxOpen = false"
          class="absolute -top-12 end-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-sm transition-colors"
        >
          <AppIcon name="close" :size="16" /> {{ langStore.t({ ar: 'إغلاق', en: 'Close' }) }}
        </button>
        <img
          :src="activeLightboxImg"
          :alt="packageTitleString"
          class="max-w-full max-h-[80vh] object-contain rounded-2xl"
        />
        <div class="mt-4 flex items-center gap-3 overflow-x-auto max-w-full p-2">
          <button
            v-for="(img, idx) in allGalleryPhotos"
            :key="idx"
            @click="activeLightboxImg = img"
            :aria-label="langStore.t({ ar: `صورة ${idx + 1} من ${allGalleryPhotos.length}`, en: `Photo ${idx + 1} of ${allGalleryPhotos.length}` })"
            :aria-current="activeLightboxImg === img ? 'true' : undefined"
            class="shrink-0 w-16 h-12 rounded-lg overflow-hidden border-2 transition-all"
            :class="activeLightboxImg === img ? 'border-amber-300' : 'border-white/30 opacity-60 hover:opacity-100'"
          >
            <img :src="img" alt="" class="w-full h-full object-cover" />
          </button>
        </div>
      </div>
    </div>
  </div>

  <div v-else-if="pkgLoading" class="text-center py-32 text-sm text-slate-500" role="status">{{ langStore.t({ ar: 'جاري تحميل البرنامج…', en: 'Loading package…' }) }}</div>
  <div v-else class="wrap text-center py-32 flex flex-col items-center">
    <span class="h-14 w-14 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center">
      <AppIcon name="pin" :size="24" />
    </span>
    <h2 class="mt-4 text-xl font-extrabold text-slate-900">{{ langStore.t({ ar: 'البرنامج غير موجود', en: 'Package not found' }) }}</h2>
    <router-link to="/packages" class="btn-primary btn-sm mt-6">
      {{ langStore.t({ ar: 'تصفح كافة البرامج', en: 'Browse All Packages' }) }}
    </router-link>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useLanguageStore } from '../stores/languageStore'
import { useBookingStore } from '../stores/bookingStore'
import { usePackagesStore } from '../stores/packagesStore'
import { useAuthStore } from '../stores/authStore'
import { companyInfo } from '../data/travelData'
import { applyDetailSeo } from '../utils/seoHead'

const route = useRoute()
const langStore = useLanguageStore()
const bookingStore = useBookingStore()
const packagesStore = usePackagesStore()
const authStore = useAuthStore()
const canManage = computed(() => authStore.can('packages.manage'))

const lightboxOpen = ref(false)
const activeLightboxImg = ref('')

const openLightbox = (url) => {
  if (!url) return
  activeLightboxImg.value = url
  lightboxOpen.value = true
}

const pkgLoading = ref(true)
const pkg = computed(() => packagesStore.getPackageBySlug(route.params.slug) || null)
let loadSeq = 0

const loadPackage = async () => {
  const seq = ++loadSeq
  pkgLoading.value = true
  await packagesStore.fetchPackageBySlug(route.params.slug)
  if (seq === loadSeq) pkgLoading.value = false
}

onMounted(() => {
  loadPackage()
  if (!packagesStore.loaded) packagesStore.fetchPackages()
})
watch(() => route.params.slug, loadPackage)

const packageTitleString = computed(() => {
  if (!pkg.value?.title) return ''
  if (typeof pkg.value.title === 'string') return pkg.value.title
  return pkg.value.title[langStore.currentLang] || pkg.value.title.ar || pkg.value.title.en || ''
})

watch([pkg, packageTitleString, () => langStore.currentLang], ([current, title]) => {
  if (!current || !title) return
  const fullTitle = `${title} | ${langStore.t({ ar: 'شركة رسيل للسياحة والسفر', en: 'Raseel Travel & Tourism' })}`
  const overview = typeof current.overview === 'object' ? langStore.t(current.overview) : (current.overview || '')
  const pageUrl = `${companyInfo.website}/packages/${current.slug || current.id}`
  applyDetailSeo({
    title: fullTitle,
    description: overview,
    image: current.coverImage,
    path: `/packages/${current.slug || current.id}`,
    schema: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'TouristTrip',
          name: title,
          description: overview,
          image: current.coverImage,
          url: pageUrl,
          provider: {
            '@type': 'TravelAgency',
            name: 'شركة رسيل للسياحة والسفر | Raseel Travels & Tourism',
            url: companyInfo.website
          },
          offers: {
            '@type': 'Offer',
            price: Number(current.priceKWD || 0),
            priceCurrency: 'KWD',
            availability: 'https://schema.org/InStock',
            url: pageUrl
          }
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: langStore.t({ ar: 'الرئيسية', en: 'Home' }), item: `${companyInfo.website}/` },
            { '@type': 'ListItem', position: 2, name: langStore.t({ ar: 'البرامج السياحية', en: 'Packages' }), item: `${companyInfo.website}/packages` },
            { '@type': 'ListItem', position: 3, name: title, item: pageUrl }
          ]
        }
      ]
    }
  })
}, { immediate: true })

const whatsAppUrl = computed(() => 'https://wa.me/' + companyInfo.whatsapp.replace('+', '') + '?text=' + encodeURIComponent(langStore.t({
  ar: 'مرحباً، أود الاستفسار وحجز برنامج: ' + packageTitleString.value,
  en: 'Hello, I would like to inquire about and book the package: ' + packageTitleString.value
})))

const packageOverviewString = computed(() => {
  if (!pkg.value?.overview) return ''
  if (typeof pkg.value.overview === 'string') return pkg.value.overview
  return pkg.value.overview[langStore.currentLang] || pkg.value.overview.ar || pkg.value.overview.en || ''
})

const allGalleryPhotos = computed(() => {
  if (!pkg.value) return []
  const list = []
  if (pkg.value.coverImage) list.push(pkg.value.coverImage)
  if (Array.isArray(pkg.value.gallery)) {
    pkg.value.gallery.forEach(img => {
      if (img && !list.includes(img)) list.push(img)
    })
  }
  return list
})

const includedItems = computed(() => {
  if (!pkg.value?.included) return []
  if (Array.isArray(pkg.value.included)) return pkg.value.included
  const lang = langStore.currentLang
  const res = pkg.value.included[lang] || pkg.value.included.ar || pkg.value.included.en || []
  return Array.isArray(res) ? res : [res]
})

const excludedItems = computed(() => {
  if (!pkg.value?.excluded) return []
  if (Array.isArray(pkg.value.excluded)) return pkg.value.excluded
  const lang = langStore.currentLang
  const res = pkg.value.excluded[lang] || pkg.value.excluded.ar || pkg.value.excluded.en || []
  return Array.isArray(res) ? res : [res]
})

const itineraryItems = computed(() => {
  if (!pkg.value?.itinerary || !Array.isArray(pkg.value.itinerary)) return []
  return pkg.value.itinerary
})
</script>

<style scoped>
.actionbar {
  padding-bottom: env(safe-area-inset-bottom);
  box-shadow: 0 -6px 20px -14px rgba(15, 23, 42, 0.35);
}
/* Legibility shade: top for the breadcrumb, bottom for the title and facts */
.detail-shade {
  background: linear-gradient(to top, rgba(15, 23, 42, 0.85) 0%, rgba(15, 23, 42, 0.45) 45%, rgba(15, 23, 42, 0.15) 70%, rgba(15, 23, 42, 0.45) 100%);
}
</style>
