<template>
  <div class="space-y-4">
    <!-- Package Sub-Navigation -->
    <div class="flex items-center gap-1.5 p-1 rounded-2xl bg-slate-100 border border-slate-200 text-xs font-bold mb-4 overflow-x-auto">
      <button
        type="button"
        @click="packageSubTab = 'basic'"
        class="flex-1 py-2 px-3 rounded-xl transition-all whitespace-nowrap text-center"
        :class="packageSubTab === 'basic' ? 'bg-amber-400 text-slate-950 font-black shadow-sm' : 'text-slate-600 hover:text-slate-950'"
      >
        📌 البيانات والأسعار
      </button>
      <button
        type="button"
        @click="packageSubTab = 'media'"
        class="flex-1 py-2 px-3 rounded-xl transition-all whitespace-nowrap text-center"
        :class="packageSubTab === 'media' ? 'bg-amber-400 text-slate-950 font-black shadow-sm' : 'text-slate-600 hover:text-slate-950'"
      >
        🖼️ الصور والمعرض
      </button>
      <button
        type="button"
        @click="packageSubTab = 'features'"
        class="flex-1 py-2 px-3 rounded-xl transition-all whitespace-nowrap text-center"
        :class="packageSubTab === 'features' ? 'bg-amber-400 text-slate-950 font-black shadow-sm' : 'text-slate-600 hover:text-slate-950'"
      >
        ✨ المشمولات والمستثنيات
      </button>
      <button
        type="button"
        @click="packageSubTab = 'itinerary'"
        class="flex-1 py-2 px-3 rounded-xl transition-all whitespace-nowrap text-center"
        :class="packageSubTab === 'itinerary' ? 'bg-amber-400 text-slate-950 font-black shadow-sm' : 'text-slate-600 hover:text-slate-950'"
      >
        📅 خط السير اليومي
      </button>
    </div>

    <!-- SUB-TAB 1: BASIC & PRICING -->
    <div v-if="packageSubTab === 'basic'" class="space-y-4">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label for="admin-dashboard-field-34" class="block font-bold text-slate-700 mb-1">عنوان البرنامج بالعربية *</label>
          <input id="admin-dashboard-field-34" v-model="drawerData.titleAr" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs" placeholder="مثال: رحلة شرم الشيخ الفاخرة - 5 أيام" />
        </div>
        <div>
          <label for="admin-dashboard-field-35" class="block font-bold text-slate-700 mb-1">عنوان البرنامج بالإنجليزية</label>
          <input id="admin-dashboard-field-35" v-model="drawerData.titleEn" type="text" dir="ltr" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs" placeholder="Luxury Sharm El Sheikh - 5 Days" />
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label for="admin-dashboard-field-36" class="block font-bold text-slate-700 mb-1">الوجهة السياحية بالعربية *</label>
          <input id="admin-dashboard-field-36" list="packageDestList" v-model="drawerData.destination" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs" placeholder="مثال: مصر - شرم الشيخ" />
          <datalist id="packageDestList">
            <option v-for="dst in destStore.destinations" :key="dst.id" :value="langStore.t(dst.name)" />
          </datalist>
        </div>
        <div>
          <label for="admin-dashboard-field-37" class="block font-bold text-slate-700 mb-1">الوجهة بالإنجليزية</label>
          <input id="admin-dashboard-field-37" v-model="drawerData.destinationEn" type="text" dir="ltr" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs" placeholder="Egypt - Sharm El Sheikh" />
        </div>
      </div>

      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div>
          <label for="admin-dashboard-field-38" class="block font-bold text-slate-700 mb-1">عدد الأيام</label>
          <input id="admin-dashboard-field-38" v-model.number="drawerData.durationDays" @input="drawerData.durationNights = Math.max(1, drawerData.durationDays - 1)" type="number" min="1" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono text-xs" />
        </div>
        <div>
          <label for="admin-dashboard-field-39" class="block font-bold text-slate-700 mb-1">عدد الليالي</label>
          <input id="admin-dashboard-field-39" v-model.number="drawerData.durationNights" type="number" min="0" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono text-xs" />
        </div>
        <div>
          <label for="admin-dashboard-field-40" class="block font-bold text-slate-700 mb-1">الشارة بالعربية</label>
          <input id="admin-dashboard-field-40" v-model="drawerData.badgeAr" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs" placeholder="الأكثر طلباً" />
        </div>
        <div>
          <label for="admin-dashboard-field-41" class="block font-bold text-slate-700 mb-1">الشارة بالإنجليزية</label>
          <input id="admin-dashboard-field-41" v-model="drawerData.badgeEn" type="text" dir="ltr" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs" placeholder="Best Seller" />
        </div>
      </div>

      <!-- Pricing Strip -->
      <div class="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3">
        <div class="font-bold text-amber-900 text-xs flex items-center justify-between">
          <span>💰 ضبط الأسعار والعملات وعمولة B2B</span>
          <button type="button" @click="autoCalculateCurrencies" class="text-[11px] text-amber-700 hover:underline font-bold">
            حساب تقريبي تلقائي من د.ك 🔄
          </button>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label for="admin-dashboard-field-42" class="block font-bold text-slate-700 mb-1">السعر (د.ك) *</label>
            <input id="admin-dashboard-field-42" v-model.number="drawerData.priceKWD" @input="autoCalculateCurrencies" type="number" class="w-full px-3 py-2 rounded-xl bg-white border border-amber-300 font-mono font-bold text-amber-800 text-xs" />
          </div>
          <div>
            <label for="admin-dashboard-field-43" class="block font-bold text-slate-700 mb-1">السعر بالدولار ($)</label>
            <input id="admin-dashboard-field-43" v-model.number="drawerData.priceUSD" type="number" class="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 font-mono text-xs" />
          </div>
          <div>
            <label for="admin-dashboard-field-44" class="block font-bold text-slate-700 mb-1">السعر بالجنيه (ج.م)</label>
            <input id="admin-dashboard-field-44" v-model.number="drawerData.priceEGP" type="number" class="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 font-mono text-xs" />
          </div>
          <div>
            <label for="admin-dashboard-field-45" class="block font-bold text-slate-700 mb-1">خصم B2B للوكلاء %</label>
            <input id="admin-dashboard-field-45" v-model.number="drawerData.b2bDiscountPercent" type="number" min="0" max="50" class="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 font-mono text-xs" />
          </div>
        </div>
      </div>

      <!-- Rating & Trust -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label for="admin-dashboard-field-46" class="block font-bold text-slate-700 mb-1">تقييم النجوم ⭐</label>
          <input id="admin-dashboard-field-46" v-model.number="drawerData.rating" type="number" step="0.1" min="1" max="5" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono text-xs" />
        </div>
        <div>
          <label for="admin-dashboard-field-47" class="block font-bold text-slate-700 mb-1">عدد التقييمات المعتمدة</label>
          <input id="admin-dashboard-field-47" v-model.number="drawerData.reviewsCount" type="number" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono text-xs" />
        </div>
        <div class="flex items-center gap-2 pt-6">
          <input id="pkgFeaturedCheck" v-model="drawerData.featured" type="checkbox" class="w-4 h-4 rounded text-amber-600 focus:ring-amber-500" />
          <label for="pkgFeaturedCheck" class="font-bold text-slate-800 cursor-pointer text-xs">عرض في الباقات المميزة</label>
        </div>
      </div>

      <!-- Overview Text -->
      <div class="space-y-3">
        <div>
          <label for="admin-dashboard-field-48" class="block font-bold text-slate-700 mb-1">نبذة عن البرنامج والرحلة (بالعربية) *</label>
          <textarea id="admin-dashboard-field-48" v-model="drawerData.overviewAr" rows="2" class="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs" placeholder="برنامج سياحي متكامل لقضاء عطلة استثنائية..."></textarea>
        </div>
        <div>
          <label for="admin-dashboard-field-49" class="block font-bold text-slate-700 mb-1">نبذة عن البرنامج (بالإنجليزية)</label>
          <textarea id="admin-dashboard-field-49" v-model="drawerData.overviewEn" dir="ltr" rows="2" class="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs" placeholder="A comprehensive travel package for an unforgettable stay..."></textarea>
        </div>
      </div>
    </div>

    <!-- SUB-TAB 2: MEDIA & GALLERY -->
    <div v-if="packageSubTab === 'media'" class="space-y-5">
      <!-- Cover Image -->
      <div class="space-y-2">
        <label for="admin-dashboard-field-50" class="block font-bold text-slate-700">رابط صورة الغلاف الرئيسية (Cover URL) *</label>
        <input id="admin-dashboard-field-50" v-model="drawerData.coverImage" type="url" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono text-[11px]" />
        <div v-if="drawerData.coverImage" class="rounded-2xl overflow-hidden border border-slate-200 h-44 relative shadow-inner">
          <img :src="drawerData.coverImage" alt="Cover Preview" class="w-full h-full object-cover" />
          <span class="absolute bottom-2 right-2 px-2.5 py-1 rounded-lg bg-black/60 text-white text-[10px] backdrop-blur-sm">معاينة الغلاف الرئيسي</span>
        </div>
      </div>

      <!-- Additional Gallery Photos -->
      <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
        <div class="flex items-center justify-between">
          <span class="font-bold text-slate-800">📸 صور المعرض الإضافية ({{ drawerData.gallery?.length || 0 }} صور)</span>
        </div>

        <!-- Add Gallery Item Input -->
        <div class="flex gap-2">
          <input
            v-model="drawerData.newGalleryUrl"
            type="url"
            class="flex-1 px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs font-mono"
            placeholder="ضع رابط صورة إضافية (https://images.unsplash.com/...)"
            @keyup.enter="addGalleryPhoto"
          />
          <button
            type="button"
            @click="addGalleryPhoto"
            class="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs whitespace-nowrap shadow-sm"
          >
            إضافة للصورة ➕
          </button>
        </div>

        <!-- Gallery Items List -->
        <div v-if="drawerData.gallery && drawerData.gallery.length > 0" class="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
          <div
            v-for="(imgUrl, idx) in drawerData.gallery"
            :key="idx"
            class="relative rounded-xl overflow-hidden border border-slate-200 h-28 group bg-white shadow-sm"
          >
            <img :src="imgUrl" alt="Gallery Photo" class="w-full h-full object-cover" />
            <button
              type="button"
              @click="removeGalleryPhoto(idx)"
              class="absolute top-1.5 left-1.5 w-6 h-6 rounded-lg bg-red-600/90 text-white flex items-center justify-center text-xs opacity-90 hover:opacity-100 hover:scale-110 transition-all shadow-md"
              title="حذف الصورة"
             aria-label="إغلاق">
              <span aria-hidden="true">✕</span>
            </button>
          </div>
        </div>
        <div v-else class="text-center py-4 text-slate-400 text-xs">
          لا توجد صور إضافية في المعرض بعد. يمكنك إضافة روابط صور أعلاه.
        </div>
      </div>
    </div>

    <!-- SUB-TAB 3: INCLUSIONS & EXCLUSIONS -->
    <div v-if="packageSubTab === 'features'" class="space-y-6">
      <!-- Included Section -->
      <div class="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-3">
        <div class="font-bold text-emerald-900 text-xs flex items-center gap-2">
          <span>✓</span>
          <span>ما يشمله البرنامج (المميزات والخدمات المجانية)</span>
        </div>

        <div class="flex gap-2">
          <input
            v-model="drawerData.newIncludedItem"
            type="text"
            class="flex-1 px-3.5 py-2 rounded-xl bg-white border border-emerald-300 text-xs"
            placeholder="مثال: إقامة 4 ليالي بفندق 5 نجوم مع وجبات الإفطار..."
            @keyup.enter="addIncludedItem"
          />
          <button
            type="button"
            @click="addIncludedItem"
            class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs whitespace-nowrap shadow-sm"
          >
            إضافة ميزة ➕
          </button>
        </div>

        <div class="space-y-2 pt-1">
          <div
            v-for="(item, idx) in drawerData.includedAr"
            :key="idx"
            class="flex items-center gap-2 bg-white p-2 rounded-xl border border-emerald-200 shadow-sm"
          >
            <span class="text-emerald-600 font-black">•</span>
            <input
              v-model="drawerData.includedAr[idx]"
              type="text"
              class="flex-1 bg-transparent text-xs text-slate-800 font-medium focus:outline-none"
            />
            <button
              type="button"
              @click="removeIncludedItem(idx)"
              class="p-1 text-slate-400 hover:text-red-600 transition-colors"
              title="حذف البند"
             aria-label="إغلاق">
              <span aria-hidden="true">✕</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Excluded Section -->
      <div class="p-4 rounded-2xl bg-rose-50/70 border border-rose-200 space-y-3">
        <div class="font-bold text-rose-900 text-xs flex items-center gap-2">
          <span>✕</span>
          <span>ما لا يشمله البرنامج (المستثنيات والرسوم الإضافية)</span>
        </div>

        <div class="flex gap-2">
          <input
            v-model="drawerData.newExcludedItem"
            type="text"
            class="flex-1 px-3.5 py-2 rounded-xl bg-white border border-rose-300 text-xs"
            placeholder="مثال: تذاكر الطيران الدولي والمصاريف الشخصية..."
            @keyup.enter="addExcludedItem"
          />
          <button
            type="button"
            @click="addExcludedItem"
            class="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs whitespace-nowrap shadow-sm"
          >
            إضافة بند ➕
          </button>
        </div>

        <div class="space-y-2 pt-1">
          <div
            v-for="(item, idx) in drawerData.excludedAr"
            :key="idx"
            class="flex items-center gap-2 bg-white p-2 rounded-xl border border-rose-200 shadow-sm"
          >
            <span class="text-rose-500 font-black">•</span>
            <input
              v-model="drawerData.excludedAr[idx]"
              type="text"
              class="flex-1 bg-transparent text-xs text-slate-800 font-medium focus:outline-none"
            />
            <button
              type="button"
              @click="removeExcludedItem(idx)"
              class="p-1 text-slate-400 hover:text-red-600 transition-colors"
              title="حذف البند"
             aria-label="إغلاق">
              <span aria-hidden="true">✕</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- SUB-TAB 4: DAILY ITINERARY -->
    <div v-if="packageSubTab === 'itinerary'" class="space-y-4">
      <div class="flex items-center justify-between">
        <div>
          <h4 class="font-bold text-slate-900 text-sm">📅 جدول الرحلة اليومي التفصيلي</h4>
          <p class="text-[11px] text-slate-500">قم بإضافة وتعديل جدول الأيام والأنشطة كما تظهر للعميل في الموقع.</p>
        </div>

        <button
          type="button"
          @click="addItineraryDay"
          class="px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-sm"
        >
          ➕ إضافة يوم جديد
        </button>
      </div>

      <div class="space-y-3 pt-2">
        <div
          v-for="(dayItem, idx) in drawerData.itinerary"
          :key="idx"
          class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 relative group"
        >
          <div class="flex items-center justify-between pb-2 border-b border-slate-200">
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-lg bg-amber-400 text-slate-950 font-black text-xs">
                اليوم {{ dayItem.day || idx + 1 }}
              </span>
            </div>

            <button
              type="button"
              @click="removeItineraryDay(idx)"
              class="px-2 py-0.5 rounded-lg bg-red-100 text-red-700 hover:bg-red-200 text-[11px] font-bold"
            >
              حذف هذا اليوم 🗑️
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label :for="`itinerary-${idx}-title-ar`" class="block text-[11px] font-bold text-slate-600 mb-1">عنوان اليوم بالعربية *</label>
              <input :id="`itinerary-${idx}-title-ar`" v-model="dayItem.titleAr" type="text" class="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs" placeholder="الاستقبال والوصول الفاخر" />
            </div>
            <div>
              <label :for="`itinerary-${idx}-title-en`" class="block text-[11px] font-bold text-slate-600 mb-1">عنوان اليوم بالإنجليزية</label>
              <input :id="`itinerary-${idx}-title-en`" v-model="dayItem.titleEn" type="text" dir="ltr" class="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs" placeholder="Arrival & VIP Reception" />
            </div>
          </div>

          <div>
            <label :for="`itinerary-${idx}-desc-ar`" class="block text-[11px] font-bold text-slate-600 mb-1">تفاصيل وجدول أنشطة اليوم بالعربية *</label>
            <textarea :id="`itinerary-${idx}-desc-ar`" v-model="dayItem.descAr" rows="2" class="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs" placeholder="الاستقبال في المطار والانتقال للفندق واستلام الغرف والراحة..."></textarea>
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
