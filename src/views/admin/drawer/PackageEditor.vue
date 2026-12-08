<template>
  <div class="space-y-4">
    <!-- Package Sub-Navigation -->
    <div class="flex items-center gap-1 border-b border-slate-200 text-[13px] font-bold mb-5 overflow-x-auto">
      <button
        type="button"
        @click="packageSubTab = 'basic'"
        class="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 -mb-px border-b-2 transition-colors whitespace-nowrap"
        :class="packageSubTab === 'basic' ? 'border-amber-400 text-amber-700' : 'border-transparent text-slate-500 hover:text-slate-900'"
      >
        <AppIcon name="tag" :size="16" /> {{ langStore.t({ ar: 'البيانات والأسعار', en: 'Details & pricing' }) }}
      </button>
      <button
        type="button"
        @click="packageSubTab = 'media'"
        class="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 -mb-px border-b-2 transition-colors whitespace-nowrap"
        :class="packageSubTab === 'media' ? 'border-amber-400 text-amber-700' : 'border-transparent text-slate-500 hover:text-slate-900'"
      >
        <AppIcon name="camera" :size="16" /> {{ langStore.t({ ar: 'الصور والمعرض', en: 'Images & gallery' }) }}
      </button>
      <button
        type="button"
        @click="packageSubTab = 'features'"
        class="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 -mb-px border-b-2 transition-colors whitespace-nowrap"
        :class="packageSubTab === 'features' ? 'border-amber-400 text-amber-700' : 'border-transparent text-slate-500 hover:text-slate-900'"
      >
        <AppIcon name="check-circle" :size="16" /> {{ langStore.t({ ar: 'المشمولات والمستثنيات', en: 'Inclusions & exclusions' }) }}
      </button>
      <button
        type="button"
        @click="packageSubTab = 'itinerary'"
        class="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 -mb-px border-b-2 transition-colors whitespace-nowrap"
        :class="packageSubTab === 'itinerary' ? 'border-amber-400 text-amber-700' : 'border-transparent text-slate-500 hover:text-slate-900'"
      >
        <AppIcon name="calendar" :size="16" /> {{ langStore.t({ ar: 'خط السير اليومي', en: 'Daily itinerary' }) }}
      </button>
    </div>

    <!-- SUB-TAB 1: BASIC & PRICING -->
    <div v-if="packageSubTab === 'basic'" class="space-y-4">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label for="admin-dashboard-field-34" class="field-label">{{ langStore.t({ ar: 'عنوان البرنامج بالعربية *', en: 'Package title (Arabic) *' }) }}</label>
          <input id="admin-dashboard-field-34" v-model="drawerData.titleAr" type="text" class="field" :placeholder="langStore.t({ ar: 'مثال: رحلة شرم الشيخ الفاخرة - 5 أيام', en: 'e.g. Luxury Sharm El Sheikh trip - 5 days' })" />
        </div>
        <div>
          <label for="admin-dashboard-field-35" class="field-label">{{ langStore.t({ ar: 'عنوان البرنامج بالإنجليزية', en: 'Package title (English)' }) }}</label>
          <input id="admin-dashboard-field-35" v-model="drawerData.titleEn" type="text" dir="ltr" class="field" placeholder="Luxury Sharm El Sheikh - 5 Days" />
        </div>
      </div>

      <div>
        <label for="admin-dashboard-field-36" class="field-label">{{ langStore.t({ ar: 'الوجهة السياحية *', en: 'Destination *' }) }}</label>
        <!-- Packages belong to a destination record; the list is the destinations managed in the Destinations tab -->
        <select v-searchable id="admin-dashboard-field-36" v-model="drawerData.destinationId" data-testid="package-destination" class="field">
          <option value="" disabled>{{ langStore.t({ ar: 'اختر الوجهة', en: 'Destination' }) }}</option>
          <option v-for="dst in destStore.destinations" :key="dst.id" :value="dst.id">{{ langStore.t(dst.name) }}</option>
        </select>
        <p v-if="!destStore.destinations.length" class="mt-1.5 text-[13px] text-red-600">
          {{ langStore.t({ ar: 'أضف وجهة أولاً من تبويب الوجهات السياحية.', en: 'Add a destination first in the Destinations tab.' }) }}
        </p>
      </div>

      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div>
          <label for="admin-dashboard-field-38" class="field-label">{{ langStore.t({ ar: 'عدد الأيام', en: 'Days' }) }}</label>
          <input id="admin-dashboard-field-38" v-model.number="drawerData.durationDays" @input="drawerData.durationNights = Math.max(1, drawerData.durationDays - 1)" type="number" min="1" class="field font-mono" />
        </div>
        <div>
          <label for="admin-dashboard-field-39" class="field-label">{{ langStore.t({ ar: 'عدد الليالي', en: 'Nights' }) }}</label>
          <input id="admin-dashboard-field-39" v-model.number="drawerData.durationNights" type="number" min="0" class="field font-mono" />
        </div>
        <div>
          <label for="admin-dashboard-field-40" class="field-label">{{ langStore.t({ ar: 'الشارة بالعربية', en: 'Badge (Arabic)' }) }}</label>
          <input id="admin-dashboard-field-40" v-model="drawerData.badgeAr" type="text" class="field" :placeholder="langStore.t({ ar: 'الأكثر طلباً', en: 'Best seller' })" />
        </div>
        <div>
          <label for="admin-dashboard-field-41" class="field-label">{{ langStore.t({ ar: 'الشارة بالإنجليزية', en: 'Badge (English)' }) }}</label>
          <input id="admin-dashboard-field-41" v-model="drawerData.badgeEn" type="text" dir="ltr" class="field" placeholder="Best Seller" />
        </div>
      </div>

      <!-- Pricing Strip -->
      <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
        <div class="font-bold text-slate-900 text-[13px] flex items-center justify-between gap-3">
          <span>{{ langStore.t({ ar: 'ضبط الأسعار والعملات وعمولة B2B', en: 'Pricing, currencies & B2B commission' }) }}</span>
          <button type="button" @click="autoCalculateCurrencies" class="inline-flex items-center gap-1 text-xs text-amber-600 hover:text-amber-700 font-bold transition-colors">
            <AppIcon name="refresh" :size="14" /> {{ langStore.t({ ar: 'حساب تقريبي تلقائي من د.ك', en: 'Auto-estimate from KWD' }) }}
          </button>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label for="admin-dashboard-field-42" class="field-label">{{ langStore.t({ ar: 'السعر (د.ك) *', en: 'Price (KWD) *' }) }}</label>
            <input id="admin-dashboard-field-42" v-model.number="drawerData.priceKWD" @input="autoCalculateCurrencies" type="number" class="field font-mono font-bold text-amber-700 !border-amber-300" />
          </div>
          <div>
            <label for="admin-dashboard-field-43" class="field-label">{{ langStore.t({ ar: 'السعر بالدولار ($)', en: 'Price in USD ($)' }) }}</label>
            <input id="admin-dashboard-field-43" v-model.number="drawerData.priceUSD" type="number" class="field font-mono" />
          </div>
          <div>
            <label for="admin-dashboard-field-44" class="field-label">{{ langStore.t({ ar: 'السعر بالجنيه (ج.م)', en: 'Price in EGP' }) }}</label>
            <input id="admin-dashboard-field-44" v-model.number="drawerData.priceEGP" type="number" class="field font-mono" />
          </div>
          <div>
            <label for="admin-dashboard-field-45" class="field-label">{{ langStore.t({ ar: 'خصم B2B للوكلاء %', en: 'B2B agent discount %' }) }}</label>
            <input id="admin-dashboard-field-45" v-model.number="drawerData.b2bDiscountPercent" type="number" min="0" max="50" class="field font-mono" />
          </div>
        </div>
      </div>

      <!-- Rating & Trust -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label for="admin-dashboard-field-46" class="field-label">{{ langStore.t({ ar: 'تقييم النجوم', en: 'Star rating' }) }}</label>
          <input id="admin-dashboard-field-46" v-model.number="drawerData.rating" type="number" step="0.1" min="1" max="5" class="field font-mono" />
        </div>
        <div>
          <label for="admin-dashboard-field-47" class="field-label">{{ langStore.t({ ar: 'عدد التقييمات المعتمدة', en: 'Verified reviews count' }) }}</label>
          <input id="admin-dashboard-field-47" v-model.number="drawerData.reviewsCount" type="number" class="field font-mono" />
        </div>
        <div class="flex items-center gap-2 sm:pt-7">
          <input id="pkgFeaturedCheck" v-model="drawerData.featured" type="checkbox" class="w-4 h-4 rounded accent-amber-500 cursor-pointer" />
          <label for="pkgFeaturedCheck" class="text-[13px] font-bold text-slate-800 cursor-pointer">{{ langStore.t({ ar: 'عرض في الباقات المميزة', en: 'Show in featured packages' }) }}</label>
        </div>
      </div>

      <!-- Overview Text -->
      <div class="space-y-3">
        <div>
          <label for="admin-dashboard-field-48" class="field-label">{{ langStore.t({ ar: 'نبذة عن البرنامج والرحلة (بالعربية) *', en: 'Package & trip overview (Arabic) *' }) }}</label>
          <textarea id="admin-dashboard-field-48" v-model="drawerData.overviewAr" rows="2" class="field" :placeholder="langStore.t({ ar: 'برنامج سياحي متكامل لقضاء عطلة استثنائية...', en: 'A complete travel package for an exceptional holiday...' })"></textarea>
        </div>
        <div>
          <label for="admin-dashboard-field-49" class="field-label">{{ langStore.t({ ar: 'نبذة عن البرنامج (بالإنجليزية)', en: 'Package overview (English)' }) }}</label>
          <textarea id="admin-dashboard-field-49" v-model="drawerData.overviewEn" dir="ltr" rows="2" class="field" placeholder="A comprehensive travel package for an unforgettable stay..."></textarea>
        </div>
      </div>
    </div>

    <!-- SUB-TAB 2: MEDIA & GALLERY -->
    <div v-if="packageSubTab === 'media'" class="space-y-5">
      <!-- Cover Image -->
      <div class="space-y-2">
        <label for="admin-dashboard-field-50" class="field-label">{{ langStore.t({ ar: 'رابط صورة الغلاف الرئيسية (Cover URL) *', en: 'Main cover image URL *' }) }}</label>
        <input id="admin-dashboard-field-50" v-model="drawerData.coverImage" type="url" class="field font-mono text-[13px]" />
        <div v-if="drawerData.coverImage" class="rounded-2xl overflow-hidden border border-slate-200 h-44 relative bg-slate-50">
          <img :src="drawerData.coverImage" alt="Cover Preview" class="w-full h-full object-cover" />
          <span class="absolute bottom-2 right-2 px-2.5 py-1 rounded-lg bg-white/95 text-slate-700 text-[11px] font-bold shadow-card">{{ langStore.t({ ar: 'معاينة الغلاف الرئيسي', en: 'Main cover preview' }) }}</span>
        </div>
      </div>

      <!-- Additional Gallery Photos -->
      <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
        <div class="flex items-center justify-between">
          <span class="flex items-center gap-2 text-[13px] font-bold text-slate-900"><AppIcon name="camera" :size="16" class="text-slate-400" /> {{ langStore.t({ ar: `صور المعرض الإضافية (${drawerData.gallery?.length || 0} صور)`, en: `Additional gallery photos (${drawerData.gallery?.length || 0} photos)` }) }}</span>
        </div>

        <!-- Add Gallery Item Input -->
        <div class="flex gap-2">
          <input
            v-model="drawerData.newGalleryUrl"
            type="url"
            class="field flex-1 font-mono text-[13px]"
            :placeholder="langStore.t({ ar: 'ضع رابط صورة إضافية (https://images.unsplash.com/...)', en: 'Paste an additional image URL (https://images.unsplash.com/...)' })"
            @keyup.enter="addGalleryPhoto"
          />
          <button
            type="button"
            @click="addGalleryPhoto"
            class="btn-primary btn-sm whitespace-nowrap"
          >
            <AppIcon name="plus" :size="16" /> {{ langStore.t({ ar: 'إضافة للصورة', en: 'Add photo' }) }}
          </button>
        </div>

        <!-- Gallery Items List -->
        <div v-if="drawerData.gallery && drawerData.gallery.length > 0" class="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
          <div
            v-for="(imgUrl, idx) in drawerData.gallery"
            :key="idx"
            class="relative rounded-xl overflow-hidden border border-slate-200 h-28 group bg-white"
          >
            <img :src="imgUrl" alt="Gallery Photo" class="w-full h-full object-cover" />
            <button
              type="button"
              @click="removeGalleryPhoto(idx)"
              class="absolute top-1.5 start-1.5 w-7 h-7 rounded-lg bg-white/95 text-red-600 hover:bg-red-600 hover:text-white flex items-center justify-center shadow-card transition-colors"
              :title="langStore.t({ ar: 'حذف الصورة', en: 'Delete photo' })"
             :aria-label="langStore.t({ ar: 'حذف', en: 'Remove' })">
              <AppIcon name="close" :size="15" />
            </button>
          </div>
        </div>
        <div v-else class="text-center py-4 text-slate-400 text-xs">
          {{ langStore.t({ ar: 'لا توجد صور إضافية في المعرض بعد. يمكنك إضافة روابط صور أعلاه.', en: 'No additional gallery photos yet. You can add image URLs above.' }) }}
        </div>
      </div>
    </div>

    <!-- SUB-TAB 3: INCLUSIONS & EXCLUSIONS -->
    <div v-if="packageSubTab === 'features'" class="space-y-6">
      <!-- Included Section -->
      <div class="p-4 rounded-xl bg-white border border-slate-200 space-y-3">
        <div class="font-bold text-slate-900 text-[13px] flex items-center gap-2">
          <AppIcon name="check-circle" :size="17" class="text-emerald-600" />
          <span>{{ langStore.t({ ar: 'ما يشمله البرنامج (المميزات والخدمات المجانية)', en: 'Included (features & complimentary services)' }) }}</span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2">
          <input
            v-model="drawerData.newIncludedItem"
            type="text"
            class="field"
            :placeholder="langStore.t({ ar: 'الميزة بالعربية...', en: 'Feature (Arabic)...' })"
            @keyup.enter="addIncludedItem"
          />
          <input
            v-model="drawerData.newIncludedItemEn"
            type="text"
            dir="ltr"
            class="field"
            :placeholder="langStore.t({ ar: 'الميزة بالإنجليزية (اختياري)...', en: 'Feature (English, optional)...' })"
            @keyup.enter="addIncludedItem"
          />
          <button
            type="button"
            @click="addIncludedItem"
            class="btn-secondary btn-sm whitespace-nowrap"
          >
            <AppIcon name="plus" :size="16" /> {{ langStore.t({ ar: 'إضافة ميزة', en: 'Add feature' }) }}
          </button>
        </div>

        <div class="space-y-2 pt-1">
          <div
            v-for="(item, idx) in drawerData.includedAr"
            :key="idx"
            class="flex flex-col sm:flex-row sm:items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200"
          >
            <span class="hidden sm:inline text-emerald-600 font-extrabold">•</span>
            <input
              v-model="drawerData.includedAr[idx]"
              type="text"
              class="flex-1 bg-transparent text-sm text-slate-800 focus:outline-none"
              :placeholder="langStore.t({ ar: 'بالعربية', en: 'Arabic' })"
            />
            <input
              v-model="drawerData.includedEn[idx]"
              type="text"
              dir="ltr"
              class="flex-1 bg-white/80 px-2 py-1 rounded-lg border border-slate-200 text-sm text-slate-700 focus:outline-none"
              placeholder="English translation"
            />
            <button
              type="button"
              @click="removeIncludedItem(idx)"
              class="p-1.5 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors self-end sm:self-center"
              :title="langStore.t({ ar: 'حذف البند', en: 'Delete item' })"
             :aria-label="langStore.t({ ar: 'حذف', en: 'Remove' })">
              <AppIcon name="close" :size="15" />
            </button>
          </div>
        </div>
      </div>

      <!-- Excluded Section -->
      <div class="p-4 rounded-xl bg-white border border-slate-200 space-y-3">
        <div class="font-bold text-slate-900 text-[13px] flex items-center gap-2">
          <AppIcon name="alert" :size="17" class="text-red-600" />
          <span>{{ langStore.t({ ar: 'ما لا يشمله البرنامج (المستثنيات والرسوم الإضافية)', en: 'Not included (exclusions & extra fees)' }) }}</span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2">
          <input
            v-model="drawerData.newExcludedItem"
            type="text"
            class="field"
            :placeholder="langStore.t({ ar: 'البند بالعربية...', en: 'Exclusion (Arabic)...' })"
            @keyup.enter="addExcludedItem"
          />
          <input
            v-model="drawerData.newExcludedItemEn"
            type="text"
            dir="ltr"
            class="field"
            :placeholder="langStore.t({ ar: 'البند بالإنجليزية (اختياري)...', en: 'Exclusion (English, optional)...' })"
            @keyup.enter="addExcludedItem"
          />
          <button
            type="button"
            @click="addExcludedItem"
            class="btn-secondary btn-sm whitespace-nowrap"
          >
            <AppIcon name="plus" :size="16" /> {{ langStore.t({ ar: 'إضافة بند', en: 'Add item' }) }}
          </button>
        </div>

        <div class="space-y-2 pt-1">
          <div
            v-for="(item, idx) in drawerData.excludedAr"
            :key="idx"
            class="flex flex-col sm:flex-row sm:items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200"
          >
            <span class="hidden sm:inline text-red-500 font-extrabold">•</span>
            <input
              v-model="drawerData.excludedAr[idx]"
              type="text"
              class="flex-1 bg-transparent text-sm text-slate-800 focus:outline-none"
              :placeholder="langStore.t({ ar: 'بالعربية', en: 'Arabic' })"
            />
            <input
              v-model="drawerData.excludedEn[idx]"
              type="text"
              dir="ltr"
              class="flex-1 bg-white/80 px-2 py-1 rounded-lg border border-slate-200 text-sm text-slate-700 focus:outline-none"
              placeholder="English translation"
            />
            <button
              type="button"
              @click="removeExcludedItem(idx)"
              class="p-1.5 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors self-end sm:self-center"
              :title="langStore.t({ ar: 'حذف البند', en: 'Delete item' })"
             :aria-label="langStore.t({ ar: 'حذف', en: 'Remove' })">
              <AppIcon name="close" :size="15" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- SUB-TAB 4: DAILY ITINERARY -->
    <div v-if="packageSubTab === 'itinerary'" class="space-y-4">
      <div class="flex items-center justify-between">
        <div>
          <h4 class="flex items-center gap-2 font-bold text-slate-900 text-sm"><AppIcon name="calendar" :size="16" class="text-slate-400" /> {{ langStore.t({ ar: 'جدول الرحلة اليومي التفصيلي', en: 'Detailed daily itinerary' }) }}</h4>
          <p class="mt-0.5 text-xs text-slate-500">{{ langStore.t({ ar: 'قم بإضافة وتعديل جدول الأيام والأنشطة كما تظهر للعميل في الموقع.', en: 'Add and edit the days and activities as customers see them on the site.' }) }}</p>
        </div>

        <button
          type="button"
          @click="addItineraryDay"
          class="btn-primary btn-sm whitespace-nowrap"
        >
          <AppIcon name="plus" :size="16" /> {{ langStore.t({ ar: 'إضافة يوم جديد', en: 'Add new day' }) }}
        </button>
      </div>

      <div class="space-y-3 pt-2">
        <div
          v-for="(dayItem, idx) in drawerData.itinerary"
          :key="idx"
          class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 relative group"
        >
          <div class="flex items-center justify-between pb-2 border-b border-slate-200">
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 font-bold text-xs">
                {{ langStore.t({ ar: `اليوم ${dayItem.day || idx + 1}`, en: `Day ${dayItem.day || idx + 1}` }) }}
              </span>
            </div>

            <button
              type="button"
              @click="removeItineraryDay(idx)"
              class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-red-600 hover:bg-red-50 text-xs font-bold transition-colors"
            >
              <AppIcon name="trash" :size="14" /> {{ langStore.t({ ar: 'حذف هذا اليوم', en: 'Delete this day' }) }}
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label :for="`itinerary-${idx}-title-ar`" class="field-label">{{ langStore.t({ ar: 'عنوان اليوم بالعربية *', en: 'Day title (Arabic) *' }) }}</label>
              <input :id="`itinerary-${idx}-title-ar`" v-model="dayItem.titleAr" type="text" class="field" :placeholder="langStore.t({ ar: 'الاستقبال والوصول الفاخر', en: 'VIP arrival & reception' })" />
            </div>
            <div>
              <label :for="`itinerary-${idx}-title-en`" class="field-label">{{ langStore.t({ ar: 'عنوان اليوم بالإنجليزية', en: 'Day title (English)' }) }}</label>
              <input :id="`itinerary-${idx}-title-en`" v-model="dayItem.titleEn" type="text" dir="ltr" class="field" placeholder="Arrival & VIP Reception" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label :for="`itinerary-${idx}-desc-ar`" class="field-label">{{ langStore.t({ ar: 'تفاصيل وجدول أنشطة اليوم بالعربية *', en: 'Day details & activities (Arabic) *' }) }}</label>
              <textarea :id="`itinerary-${idx}-desc-ar`" v-model="dayItem.descAr" rows="2" class="field" :placeholder="langStore.t({ ar: 'الاستقبال في المطار والانتقال للفندق واستلام الغرف والراحة...', en: 'Airport pickup, hotel transfer, check-in and rest...' })"></textarea>
            </div>
            <div>
              <label :for="`itinerary-${idx}-desc-en`" class="field-label">{{ langStore.t({ ar: 'تفاصيل أنشطة اليوم بالإنجليزية', en: 'Day details & activities (English)' }) }}</label>
              <textarea :id="`itinerary-${idx}-desc-en`" v-model="dayItem.descEn" rows="2" dir="ltr" class="field" placeholder="Airport pickup, hotel transfer, check-in and leisure evening."></textarea>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
// Drawer editor "package" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { langStore, destStore, drawerData, packageSubTab, autoCalculateCurrencies, addGalleryPhoto, removeGalleryPhoto, addIncludedItem, removeIncludedItem, addExcludedItem, removeExcludedItem, addItineraryDay, removeItineraryDay } = useAdmin()
</script>
