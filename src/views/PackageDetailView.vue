<template>
  <div v-if="pkg" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
    <!-- Quick Admin Action Bar (staff who can edit packages only) -->
    <div v-if="canManage" class="p-3.5 px-5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-amber-400/15 to-amber-500/10 border border-amber-500/30 flex flex-wrap items-center justify-between gap-3 text-xs shadow-sm">
      <div class="flex items-center gap-2.5 text-slate-900 font-bold">
        <span class="p-1 rounded-lg bg-amber-400 text-slate-950 font-black">⚙️</span>
        <span>{{ langStore.t({ ar: 'لوحة إدارة هذا البرنامج السياحي:', en: 'Package Quick Management:' }) }}</span>
        <span class="text-amber-900 font-mono text-[11px] bg-amber-200/80 px-2.5 py-0.5 rounded-full font-bold">ID: {{ pkg.id }}</span>
        <span class="text-slate-600 font-normal hidden sm:inline">• {{ langStore.t({ ar: 'يمكنك تعديل الأسعار، المشمولات، الصور، وخط السير اليومي', en: 'Edit pricing, inclusions, gallery, and daily itinerary' }) }}</span>
      </div>
      <div class="flex items-center gap-2">
        <router-link
          :to="'/admin?tab=packages&editPkg=' + pkg.id"
          class="px-4 py-2 rounded-xl bg-slate-950 hover:bg-slate-900 text-amber-400 hover:text-amber-300 font-black shadow-sm flex items-center gap-1.5 transition-all active:scale-95"
        >
          <span>✏️</span>
          <span>{{ langStore.t({ ar: 'تعديل كامل البرنامج في لوحة الإدارة', en: 'Edit Full Package in Admin' }) }}</span>
        </router-link>
      </div>
    </div>

    <!-- Page Header Banner with Curated Destination Travel Photography -->
    <div class="relative rounded-3xl overflow-hidden py-14 px-6 sm:px-12 shadow-xl border border-slate-800">
      <div class="absolute inset-0 z-0">
        <img
          :src="pkg.coverImage"
          :alt="packageTitleString"
          class="w-full h-full object-cover object-center scale-105"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/65 to-slate-950/40"></div>
      </div>

      <div class="relative z-10 max-w-4xl mx-auto text-center space-y-5">
        <!-- Breadcrumb & Return -->
        <div class="flex items-center justify-between text-xs text-slate-300 font-medium pb-2 border-b border-white/10">
          <div class="flex items-center gap-2">
            <router-link to="/" class="hover:text-amber-400 transition-colors">{{ langStore.t({ ar: 'الرئيسية', en: 'Home' }) }}</router-link>
            <span>/</span>
            <router-link to="/packages" class="hover:text-amber-400 transition-colors">{{ langStore.t({ ar: 'البرامج السياحية', en: 'Packages' }) }}</router-link>
            <span>/</span>
            <span class="text-amber-400 font-bold">{{ packageTitleString }}</span>
          </div>
          <router-link to="/packages" class="text-amber-400 font-bold hover:underline">
            ← {{ langStore.t({ ar: 'العودة لجميع البرامج', en: 'Back to Packages' }) }}
          </router-link>
        </div>

        <!-- Badges -->
        <div class="flex flex-wrap items-center justify-center gap-2.5">
          <span v-if="pkg.badge" class="px-3.5 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black shadow-md">
            {{ langStore.t(pkg.badge) }}
          </span>
          <span class="text-xs text-white font-bold bg-white/15 backdrop-blur-md border border-white/20 px-3.5 py-1 rounded-full shadow-sm">
            ★ {{ pkg.rating || 5.0 }} ({{ pkg.reviewsCount || 1 }} {{ langStore.t({ ar: 'تقييم معتمد', en: 'Verified Reviews' }) }})
          </span>
          <span class="text-xs text-white font-bold bg-white/15 backdrop-blur-md border border-white/20 px-3.5 py-1 rounded-full shadow-sm">
            📍 {{ langStore.t(pkg.destinationName) }}
          </span>
          <span class="text-xs text-white font-bold bg-white/15 backdrop-blur-md border border-white/20 px-3.5 py-1 rounded-full shadow-sm">
            ⏳ {{ pkg.durationDays }} {{ langStore.t({ ar: 'أيام', en: 'Days' }) }} / {{ pkg.durationNights }} {{ langStore.t({ ar: 'ليالي', en: 'Nights' }) }}
          </span>
        </div>

        <h1 class="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight drop-shadow-md">
          {{ packageTitleString }}
        </h1>
        <p class="text-sm sm:text-base text-slate-200 font-medium max-w-2xl mx-auto leading-relaxed drop-shadow-sm">
          {{ packageOverviewString }}
        </p>
      </div>
    </div>

    <!-- Photo Gallery Grid -->
    <div class="space-y-4">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 rounded-3xl overflow-hidden border border-slate-200 shadow-sm bg-white p-2">
        <div
          class="md:col-span-2 h-[420px] rounded-2xl overflow-hidden relative group cursor-pointer"
          @click="openLightbox(pkg.coverImage)"
        >
          <img :src="pkg.coverImage" :alt="packageTitleString" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          <div class="absolute bottom-3 right-3 px-3 py-1 rounded-xl bg-slate-950/70 text-white text-xs font-bold backdrop-blur-sm flex items-center gap-1.5 shadow-md">
            <span>📷</span>
            <span>{{ langStore.t({ ar: 'الصورة الرئيسية للوجهة', en: 'Cover Photo' }) }}</span>
          </div>
          <div class="absolute inset-0 bg-slate-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <span class="px-4 py-2 rounded-xl bg-white/90 text-slate-950 font-bold text-xs shadow-lg flex items-center gap-2">
              <span>🔍</span>
              <span>{{ langStore.t({ ar: 'تكبير الصورة', en: 'Enlarge Photo' }) }}</span>
            </span>
          </div>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-1 gap-4 h-[420px]">
          <div
            v-for="(img, idx) in previewGalleryList.slice(0, 2)"
            :key="idx"
            class="h-[200px] rounded-2xl overflow-hidden relative group cursor-pointer border border-slate-100"
            @click="openLightbox(img)"
          >
            <img :src="img" :alt="packageTitleString" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            <div class="absolute inset-0 bg-slate-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <span class="p-2.5 rounded-full bg-white/90 text-slate-950 text-xs shadow-md">🔍</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Additional Gallery Carousel / Thumbnails Strip if 2+ photos -->
      <div v-if="allGalleryPhotos.length > 1" class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-2">
        <div class="flex items-center justify-between text-xs text-slate-700 font-bold">
          <span class="flex items-center gap-2">
            <span>🖼️</span>
            <span>{{ langStore.t({ ar: 'معرض صور البرنامج والمنتجع', en: 'Program & Resort Photo Gallery' }) }}</span>
            <span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-mono">{{ allGalleryPhotos.length }} {{ langStore.t({ ar: 'صور', en: 'photos' }) }}</span>
          </span>
          <span class="text-slate-400 font-normal text-[11px]">{{ langStore.t({ ar: 'انقر على أي صورة لتكبيرها', en: 'Click any photo to enlarge' }) }}</span>
        </div>
        <div class="flex items-center gap-3 overflow-x-auto pb-1 pt-1 ">
          <div
            v-for="(photo, pIdx) in allGalleryPhotos"
            :key="pIdx"
            class="shrink-0 w-28 h-20 rounded-xl overflow-hidden border-2 transition-all cursor-pointer relative group"
            :class="activeLightboxImg === photo ? 'border-amber-400 shadow-md ring-2 ring-amber-400/40' : 'border-slate-200 hover:border-amber-300'"
            @click="openLightbox(photo)"
          >
            <img :src="photo" :alt="packageTitleString" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content & Booking Sticky Sidebar -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
      <!-- Left: Itinerary & Inclusions (8 Cols) -->
      <div class="lg:col-span-8 space-y-10">
        <!-- Overview -->
        <div class="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-3">
          <div class="flex items-center justify-between">
            <h2 class="text-xl font-bold text-slate-900 flex items-center gap-2">
              <span>🌴</span>
              <span>{{ langStore.t({ ar: 'نبذة عن البرنامج والرحلة', en: 'Trip Overview' }) }}</span>
            </h2>
            <router-link
              v-if="canManage"
              :to="'/admin?tab=packages&editPkg=' + pkg.id"
              class="text-xs text-amber-700 hover:text-amber-800 font-bold hover:underline flex items-center gap-1"
            >
              <span>✏️</span>
              <span>{{ langStore.t({ ar: 'تعديل النبذة', en: 'Edit' }) }}</span>
            </router-link>
          </div>
          <p class="text-sm text-slate-600 leading-relaxed font-medium whitespace-pre-line">{{ packageOverviewString }}</p>
        </div>

        <!-- Inclusions & Exclusions -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Included -->
          <div class="p-6 rounded-3xl bg-emerald-50/70 border border-emerald-200 space-y-4">
            <div class="flex items-center justify-between">
              <h3 class="text-base font-bold text-emerald-800 flex items-center gap-2">
                <span class="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs">✓</span>
                <span>{{ langStore.t({ ar: 'ما يشمله البرنامج', en: 'What’s Included' }) }}</span>
                <span class="text-xs font-mono font-bold bg-emerald-200/80 text-emerald-900 px-2 py-0.5 rounded-full">{{ includedItems.length }}</span>
              </h3>
              <router-link
                v-if="canManage"
                :to="'/admin?tab=packages&editPkg=' + pkg.id"
                class="text-[11px] text-emerald-700 hover:underline font-bold"
              >
                + {{ langStore.t({ ar: 'إضافة/تعديل', en: 'Manage' }) }}
              </router-link>
            </div>
            <ul class="space-y-2.5 text-xs text-slate-700 font-medium">
              <li v-for="(item, idx) in includedItems" :key="idx" class="flex items-start gap-2.5 bg-white/70 p-2 rounded-xl border border-emerald-100">
                <span class="text-emerald-600 font-bold text-sm leading-none mt-0.5">✓</span>
                <span class="leading-relaxed">{{ item }}</span>
              </li>
              <li v-if="includedItems.length === 0" class="text-slate-400 italic text-center py-2">
                {{ langStore.t({ ar: 'لا توجد مشمولات مسجلة حالياً', en: 'No inclusions listed' }) }}
              </li>
            </ul>
          </div>

          <!-- Excluded -->
          <div class="p-6 rounded-3xl bg-rose-50/70 border border-rose-200 space-y-4">
            <div class="flex items-center justify-between">
              <h3 class="text-base font-bold text-rose-800 flex items-center gap-2">
                <span class="w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center text-xs">✕</span>
                <span>{{ langStore.t({ ar: 'ما لا يشمله البرنامج', en: 'What’s Not Included' }) }}</span>
                <span class="text-xs font-mono font-bold bg-rose-200/80 text-rose-900 px-2 py-0.5 rounded-full">{{ excludedItems.length }}</span>
              </h3>
              <router-link
                v-if="canManage"
                :to="'/admin?tab=packages&editPkg=' + pkg.id"
                class="text-[11px] text-rose-700 hover:underline font-bold"
              >
                + {{ langStore.t({ ar: 'إضافة/تعديل', en: 'Manage' }) }}
              </router-link>
            </div>
            <ul class="space-y-2.5 text-xs text-slate-600 font-medium">
              <li v-for="(item, idx) in excludedItems" :key="idx" class="flex items-start gap-2.5 bg-white/70 p-2 rounded-xl border border-rose-100">
                <span class="text-rose-500 font-bold text-sm leading-none mt-0.5">✕</span>
                <span class="leading-relaxed">{{ item }}</span>
              </li>
              <li v-if="excludedItems.length === 0" class="text-slate-400 italic text-center py-2">
                {{ langStore.t({ ar: 'لا توجد مستثنيات مسجلة حالياً', en: 'No exclusions listed' }) }}
              </li>
            </ul>
          </div>
        </div>

        <!-- Daily Itinerary -->
        <div class="space-y-6">
          <div class="flex items-center justify-between">
            <h2 class="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <span>📅</span>
              <span>{{ langStore.t({ ar: 'جدول الرحلة اليومي التفصيلي', en: 'Detailed Daily Itinerary' }) }}</span>
            </h2>
            <div class="flex items-center gap-3">
              <span class="text-xs text-slate-500 font-bold bg-slate-100 px-3 py-1 rounded-full">
                {{ itineraryItems.length }} {{ langStore.t({ ar: 'أيام مجدولة', en: 'Days Planned' }) }}
              </span>
              <router-link
                v-if="canManage"
                :to="'/admin?tab=packages&editPkg=' + pkg.id"
                class="text-xs text-amber-700 hover:text-amber-800 font-bold hover:underline flex items-center gap-1"
              >
                <span>⚙️</span>
                <span>{{ langStore.t({ ar: 'تعديل جدول الأيام', en: 'Edit Days' }) }}</span>
              </router-link>
            </div>
          </div>

          <div class="space-y-4">
            <div
              v-for="(day, dIdx) in itineraryItems"
              :key="day.day || dIdx"
              class="bg-white p-6 rounded-2xl border border-slate-200 space-y-2 shadow-sm hover:border-amber-400 transition-colors"
            >
              <div class="flex items-center gap-3">
                <span class="px-3 py-1 rounded-lg bg-amber-400 text-slate-950 font-black text-xs shadow-sm">
                  {{ langStore.t({ ar: 'اليوم ' + (day.day || (dIdx + 1)), en: 'Day ' + (day.day || (dIdx + 1)) }) }}
                </span>
                <h4 class="text-base font-bold text-slate-900">
                  {{ langStore.t(day.title) }}
                </h4>
              </div>
              <p class="text-xs text-slate-600 leading-relaxed pt-2 font-medium whitespace-pre-line">
                {{ langStore.t(day.description || day.desc || '') }}
              </p>
            </div>

            <div v-if="itineraryItems.length === 0" class="text-center py-8 bg-slate-50 rounded-2xl border border-dashed border-slate-300 text-slate-500 text-xs">
              {{ langStore.t({ ar: 'لم يتم إضافة جدول زمني بعد. يمكنك إضافته من لوحة التحكم.', en: 'No itinerary items added yet. You can add them from Admin.' }) }}
            </div>
          </div>
        </div>
      </div>

      <!-- Right: Sticky Booking Box (4 Cols) -->
      <div class="lg:col-span-4 sticky top-28 space-y-6">
        <div class="bg-white p-6 sm:p-8 rounded-3xl border border-amber-300 shadow-xl space-y-6">
          <div class="pb-4 border-b border-slate-100">
            <div class="text-xs text-slate-500 font-medium">{{ langStore.t({ ar: 'السعر للشخص في غرفة مزدوجة', en: 'Price per person in double room' }) }}</div>
            <div class="text-3xl font-black text-amber-600 font-display mt-1 flex flex-wrap items-baseline gap-2">
              <span>{{ pkg.priceKWD }}</span>
              <span class="text-sm font-bold text-slate-800">{{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
              <span class="text-xs text-slate-400 font-normal">({{ pkg.priceUSD }} $ / {{ pkg.priceEGP }} {{ langStore.t({ ar: 'ج.م', en: 'EGP' }) }})</span>
            </div>
            <div class="text-[11px] text-emerald-700 mt-1 font-bold">
              ✓ {{ langStore.t({ ar: 'شامل كافة الرسوم والضرائب والانتقالات', en: 'Taxes, transfers & service included' }) }}
            </div>
          </div>

          <!-- B2B Partner Note -->
          <div class="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
            <div class="font-bold flex items-center gap-1.5">
              <span>💼</span>
              <span>{{ langStore.t({ ar: 'هل أنت وكيل سياحي؟', en: 'Are you a travel agent?' }) }}</span>
            </div>
            <p class="text-[11px] text-slate-700 font-medium">
              {{ langStore.t({
                ar: `احصل على خصم فوري ${pkg.b2bDiscountPercent || 15}% وعمولة نقدية عند الحجز عبر بوابة B2B.`,
                en: 'Get an instant ' + (pkg.b2bDiscountPercent || 15) + '% B2B discount when booking via Partner Portal.'
              }) }}
            </p>
            <router-link to="/b2b" class="inline-block text-amber-700 font-black hover:underline text-[11px] pt-1">
              {{ langStore.t({ ar: 'دخول بوابة الوكلاء ←', en: 'Agent Portal Login →' }) }}
            </router-link>
          </div>

          <!-- Action Buttons -->
          <div class="space-y-3">
            <button
              @click="bookingStore.openBookingModal(pkg)"
              class="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-950 font-black text-sm shadow-lg shadow-amber-400/25 active:scale-95 transition-all"
            >
              {{ langStore.t({ ar: 'حجز هذا البرنامج الآن', en: 'Book This Package' }) }}
            </button>

            <a
              :href="'https://wa.me/' + companyInfo.whatsapp.replace('+', '') + '?text=' + encodeURIComponent(langStore.t({ ar: 'مرحباً، أود الاستفسار وحجز برنامج: ' + packageTitleString, en: 'Hello, I would like to inquire about and book the package: ' + packageTitleString }))"
              target="_blank"
              class="w-full py-3.5 rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-xs flex items-center justify-center gap-2 transition-all"
            >
              <span>💬</span>
              <span>{{ langStore.t({ ar: 'استفسار عبر واتساب الكويت', en: 'Inquire via Kuwait WhatsApp' }) }}</span>
            </a>
          </div>

          <!-- Admin Quick Edit Link inside Box -->
          <div class="pt-3 border-t border-slate-100">
            <router-link
              v-if="canManage"
              :to="'/admin?tab=packages&editPkg=' + pkg.id"
              class="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-amber-100 text-slate-700 hover:text-amber-900 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors border border-slate-200"
            >
              <span>⚙️</span>
              <span>{{ langStore.t({ ar: 'تعديل أسعار وبيانات البرنامج في الإدارة', en: 'Edit Package Details in Admin' }) }}</span>
            </router-link>
          </div>

          <!-- Trust points -->
          <div class="pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600 font-medium">
            <div class="flex items-center gap-2">
              <span class="text-emerald-600 font-bold">✓</span>
              <span>{{ langStore.t({ ar: 'تأكيد حجز سريع ومباشر', en: 'Instant direct booking confirmation' }) }}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-emerald-600 font-bold">✓</span>
              <span>{{ langStore.t({ ar: 'إمكانية تعديل المواعيد بمرونة', en: 'Flexible date rescheduling' }) }}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-emerald-600 font-bold">✓</span>
              <span>{{ langStore.t({ ar: 'مرافقة ودعم سياحي على مدار 24 ساعة', en: '24/7 dedicated in-trip support' }) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Lightbox Modal for Gallery Images -->
    <div
      v-if="lightboxOpen"
      v-dialog="() => (lightboxOpen = false)"
      :aria-label="packageTitleString"
      class="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4"
      @click.self="lightboxOpen = false"
    >
      <div class="relative max-w-5xl max-h-[90vh] flex flex-col items-center">
        <button
          @click="lightboxOpen = false"
          class="absolute -top-12 left-0 sm:right-0 p-2 rounded-full bg-white/20 hover:bg-white/40 text-white font-bold text-sm transition-colors"
        >
          ✕ {{ langStore.t({ ar: 'إغلاق', en: 'Close' }) }}
        </button>
        <img
          :src="activeLightboxImg"
          :alt="packageTitleString"
          class="max-w-full max-h-[80vh] object-contain rounded-2xl shadow-2xl border border-white/20"
        />
        <div class="mt-4 flex items-center gap-3 overflow-x-auto max-w-full p-2">
          <button
            v-for="(img, idx) in allGalleryPhotos"
            :key="idx"
            @click="activeLightboxImg = img"
            :aria-label="langStore.t({ ar: `صورة ${idx + 1} من ${allGalleryPhotos.length}`, en: `Photo ${idx + 1} of ${allGalleryPhotos.length}` })"
            :aria-current="activeLightboxImg === img ? 'true' : undefined"
            class="shrink-0 w-16 h-12 rounded-lg overflow-hidden border-2 transition-all"
            :class="activeLightboxImg === img ? 'border-amber-400 scale-105' : 'border-white/30 opacity-60 hover:opacity-100'"
          >
            <img :src="img" alt="" class="w-full h-full object-cover" />
          </button>
        </div>
      </div>
    </div>
  </div>

  <div v-else-if="pkgLoading" class="text-center py-32 text-xs text-slate-500" role="status">{{ langStore.t({ ar: 'جاري تحميل البرنامج…', en: 'Loading package…' }) }}</div>
  <div v-else class="text-center py-32 space-y-4">
    <div class="text-5xl">🏝️</div>
    <h2 class="text-xl font-bold text-slate-900">{{ langStore.t({ ar: 'البرنامج غير موجود', en: 'Package not found' }) }}</h2>
    <router-link to="/packages" class="inline-block px-5 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs">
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

const loadPackage = async () => {
  pkgLoading.value = true
  await packagesStore.fetchPackageBySlug(route.params.slug)
  pkgLoading.value = false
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

const previewGalleryList = computed(() => {
  if (!pkg.value) return []
  if (Array.isArray(pkg.value.gallery) && pkg.value.gallery.length > 0) {
    return pkg.value.gallery
  }
  return pkg.value.coverImage ? [pkg.value.coverImage] : []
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
