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
        📌 {{ langStore.t({ ar: 'البيانات والأسعار', en: 'Details & pricing' }) }}
      </button>
      <button
        type="button"
        @click="packageSubTab = 'media'"
        class="flex-1 py-2 px-3 rounded-xl transition-all whitespace-nowrap text-center"
        :class="packageSubTab === 'media' ? 'bg-amber-400 text-slate-950 font-black shadow-sm' : 'text-slate-600 hover:text-slate-950'"
      >
        🖼️ {{ langStore.t({ ar: 'الصور والمعرض', en: 'Images & gallery' }) }}
      </button>
      <button
        type="button"
        @click="packageSubTab = 'features'"
        class="flex-1 py-2 px-3 rounded-xl transition-all whitespace-nowrap text-center"
        :class="packageSubTab === 'features' ? 'bg-amber-400 text-slate-950 font-black shadow-sm' : 'text-slate-600 hover:text-slate-950'"
      >
        ✨ {{ langStore.t({ ar: 'المشمولات والمستثنيات', en: 'Inclusions & exclusions' }) }}
      </button>
      <button
        type="button"
        @click="packageSubTab = 'itinerary'"
        class="flex-1 py-2 px-3 rounded-xl transition-all whitespace-nowrap text-center"
        :class="packageSubTab === 'itinerary' ? 'bg-amber-400 text-slate-950 font-black shadow-sm' : 'text-slate-600 hover:text-slate-950'"
      >
        📅 {{ langStore.t({ ar: 'خط السير اليومي', en: 'Daily itinerary' }) }}
      </button>
    </div>

    <!-- SUB-TAB 1: BASIC & PRICING -->
    <div v-if="packageSubTab === 'basic'" class="space-y-4">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label for="admin-dashboard-field-34" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'عنوان البرنامج بالعربية *', en: 'Package title (Arabic) *' }) }}</label>
          <input id="admin-dashboard-field-34" v-model="drawerData.titleAr" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs" :placeholder="langStore.t({ ar: 'مثال: رحلة شرم الشيخ الفاخرة - 5 أيام', en: 'e.g. Luxury Sharm El Sheikh trip - 5 days' })" />
        </div>
        <div>
          <label for="admin-dashboard-field-35" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'عنوان البرنامج بالإنجليزية', en: 'Package title (English)' }) }}</label>
          <input id="admin-dashboard-field-35" v-model="drawerData.titleEn" type="text" dir="ltr" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs" placeholder="Luxury Sharm El Sheikh - 5 Days" />
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label for="admin-dashboard-field-36" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'الوجهة السياحية بالعربية *', en: 'Destination (Arabic) *' }) }}</label>
          <input id="admin-dashboard-field-36" list="packageDestList" v-model="drawerData.destination" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs" :placeholder="langStore.t({ ar: 'مثال: مصر - شرم الشيخ', en: 'e.g. Egypt - Sharm El Sheikh' })" />
          <datalist id="packageDestList">
            <option v-for="dst in destStore.destinations" :key="dst.id" :value="langStore.t(dst.name)" />
          </datalist>
        </div>
        <div>
          <label for="admin-dashboard-field-37" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'الوجهة بالإنجليزية', en: 'Destination (English)' }) }}</label>
          <input id="admin-dashboard-field-37" v-model="drawerData.destinationEn" type="text" dir="ltr" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs" placeholder="Egypt - Sharm El Sheikh" />
        </div>
      </div>

      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div>
          <label for="admin-dashboard-field-38" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'عدد الأيام', en: 'Days' }) }}</label>
          <input id="admin-dashboard-field-38" v-model.number="drawerData.durationDays" @input="drawerData.durationNights = Math.max(1, drawerData.durationDays - 1)" type="number" min="1" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono text-xs" />
        </div>
        <div>
          <label for="admin-dashboard-field-39" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'عدد الليالي', en: 'Nights' }) }}</label>
          <input id="admin-dashboard-field-39" v-model.number="drawerData.durationNights" type="number" min="0" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono text-xs" />
        </div>
        <div>
          <label for="admin-dashboard-field-40" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'الشارة بالعربية', en: 'Badge (Arabic)' }) }}</label>
          <input id="admin-dashboard-field-40" v-model="drawerData.badgeAr" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs" :placeholder="langStore.t({ ar: 'الأكثر طلباً', en: 'Best seller' })" />
        </div>
        <div>
          <label for="admin-dashboard-field-41" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'الشارة بالإنجليزية', en: 'Badge (English)' }) }}</label>
          <input id="admin-dashboard-field-41" v-model="drawerData.badgeEn" type="text" dir="ltr" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs" placeholder="Best Seller" />
        </div>
      </div>

      <!-- Pricing Strip -->
      <div class="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3">
        <div class="font-bold text-amber-900 text-xs flex items-center justify-between">
          <span>{{ langStore.t({ ar: '💰 ضبط الأسعار والعملات وعمولة B2B', en: '💰 Pricing, currencies & B2B commission' }) }}</span>
          <button type="button" @click="autoCalculateCurrencies" class="text-[11px] text-amber-700 hover:underline font-bold">
            {{ langStore.t({ ar: 'حساب تقريبي تلقائي من د.ك 🔄', en: 'Auto-estimate from KWD 🔄' }) }}
          </button>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label for="admin-dashboard-field-42" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'السعر (د.ك) *', en: 'Price (KWD) *' }) }}</label>
            <input id="admin-dashboard-field-42" v-model.number="drawerData.priceKWD" @input="autoCalculateCurrencies" type="number" class="w-full px-3 py-2 rounded-xl bg-white border border-amber-300 font-mono font-bold text-amber-800 text-xs" />
          </div>
          <div>
            <label for="admin-dashboard-field-43" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'السعر بالدولار ($)', en: 'Price in USD ($)' }) }}</label>
            <input id="admin-dashboard-field-43" v-model.number="drawerData.priceUSD" type="number" class="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 font-mono text-xs" />
          </div>
          <div>
            <label for="admin-dashboard-field-44" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'السعر بالجنيه (ج.م)', en: 'Price in EGP' }) }}</label>
            <input id="admin-dashboard-field-44" v-model.number="drawerData.priceEGP" type="number" class="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 font-mono text-xs" />
          </div>
          <div>
            <label for="admin-dashboard-field-45" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'خصم B2B للوكلاء %', en: 'B2B agent discount %' }) }}</label>
            <input id="admin-dashboard-field-45" v-model.number="drawerData.b2bDiscountPercent" type="number" min="0" max="50" class="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 font-mono text-xs" />
          </div>
        </div>
      </div>

      <!-- Rating & Trust -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label for="admin-dashboard-field-46" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'تقييم النجوم ⭐', en: 'Star rating ⭐' }) }}</label>
          <input id="admin-dashboard-field-46" v-model.number="drawerData.rating" type="number" step="0.1" min="1" max="5" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono text-xs" />
        </div>
        <div>
          <label for="admin-dashboard-field-47" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'عدد التقييمات المعتمدة', en: 'Verified reviews count' }) }}</label>
          <input id="admin-dashboard-field-47" v-model.number="drawerData.reviewsCount" type="number" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono text-xs" />
        </div>
        <div class="flex items-center gap-2 pt-6">
          <input id="pkgFeaturedCheck" v-model="drawerData.featured" type="checkbox" class="w-4 h-4 rounded text-amber-600 focus:ring-amber-500" />
          <label for="pkgFeaturedCheck" class="font-bold text-slate-800 cursor-pointer text-xs">{{ langStore.t({ ar: 'عرض في الباقات المميزة', en: 'Show in featured packages' }) }}</label>
        </div>
      </div>

      <!-- Overview Text -->
      <div class="space-y-3">
        <div>
          <label for="admin-dashboard-field-48" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'نبذة عن البرنامج والرحلة (بالعربية) *', en: 'Package & trip overview (Arabic) *' }) }}</label>
          <textarea id="admin-dashboard-field-48" v-model="drawerData.overviewAr" rows="2" class="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs" :placeholder="langStore.t({ ar: 'برنامج سياحي متكامل لقضاء عطلة استثنائية...', en: 'A complete travel package for an exceptional holiday...' })"></textarea>
        </div>
        <div>
          <label for="admin-dashboard-field-49" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'نبذة عن البرنامج (بالإنجليزية)', en: 'Package overview (English)' }) }}</label>
          <textarea id="admin-dashboard-field-49" v-model="drawerData.overviewEn" dir="ltr" rows="2" class="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs" placeholder="A comprehensive travel package for an unforgettable stay..."></textarea>
        </div>
      </div>
    </div>

    <!-- SUB-TAB 2: MEDIA & GALLERY -->
    <div v-if="packageSubTab === 'media'" class="space-y-5">
      <!-- Cover Image -->
      <div class="space-y-2">
        <label for="admin-dashboard-field-50" class="block font-bold text-slate-700">{{ langStore.t({ ar: 'رابط صورة الغلاف الرئيسية (Cover URL) *', en: 'Main cover image URL *' }) }}</label>
        <input id="admin-dashboard-field-50" v-model="drawerData.coverImage" type="url" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono text-[11px]" />
        <div v-if="drawerData.coverImage" class="rounded-2xl overflow-hidden border border-slate-200 h-44 relative shadow-inner">
          <img :src="drawerData.coverImage" alt="Cover Preview" class="w-full h-full object-cover" />
          <span class="absolute bottom-2 right-2 px-2.5 py-1 rounded-lg bg-black/60 text-white text-[10px] backdrop-blur-sm">{{ langStore.t({ ar: 'معاينة الغلاف الرئيسي', en: 'Main cover preview' }) }}</span>
        </div>
      </div>

      <!-- Additional Gallery Photos -->
      <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
        <div class="flex items-center justify-between">
          <span class="font-bold text-slate-800">📸 {{ langStore.t({ ar: `صور المعرض الإضافية (${drawerData.gallery?.length || 0} صور)`, en: `Additional gallery photos (${drawerData.gallery?.length || 0} photos)` }) }}</span>
        </div>

        <!-- Add Gallery Item Input -->
        <div class="flex gap-2">
          <input
            v-model="drawerData.newGalleryUrl"
            type="url"
            class="flex-1 px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs font-mono"
            :placeholder="langStore.t({ ar: 'ضع رابط صورة إضافية (https://images.unsplash.com/...)', en: 'Paste an additional image URL (https://images.unsplash.com/...)' })"
            @keyup.enter="addGalleryPhoto"
          />
          <button
            type="button"
            @click="addGalleryPhoto"
            class="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs whitespace-nowrap shadow-sm"
          >
            {{ langStore.t({ ar: 'إضافة للصورة ➕', en: 'Add photo ➕' }) }}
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
              :title="langStore.t({ ar: 'حذف الصورة', en: 'Delete photo' })"
             :aria-label="langStore.t({ ar: 'حذف', en: 'Remove' })">
              <span aria-hidden="true">✕</span>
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
      <div class="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-3">
        <div class="font-bold text-emerald-900 text-xs flex items-center gap-2">
          <span>✓</span>
          <span>{{ langStore.t({ ar: 'ما يشمله البرنامج (المميزات والخدمات المجانية)', en: 'Included (features & complimentary services)' }) }}</span>
        </div>

        <div class="flex gap-2">
          <input
            v-model="drawerData.newIncludedItem"
            type="text"
            class="flex-1 px-3.5 py-2 rounded-xl bg-white border border-emerald-300 text-xs"
            :placeholder="langStore.t({ ar: 'مثال: إقامة 4 ليالي بفندق 5 نجوم مع وجبات الإفطار...', en: 'e.g. 4 nights at a 5-star hotel with breakfast...' })"
            @keyup.enter="addIncludedItem"
          />
          <button
            type="button"
            @click="addIncludedItem"
            class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs whitespace-nowrap shadow-sm"
          >
            {{ langStore.t({ ar: 'إضافة ميزة ➕', en: 'Add feature ➕' }) }}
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
              :title="langStore.t({ ar: 'حذف البند', en: 'Delete item' })"
             :aria-label="langStore.t({ ar: 'حذف', en: 'Remove' })">
              <span aria-hidden="true">✕</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Excluded Section -->
      <div class="p-4 rounded-2xl bg-rose-50/70 border border-rose-200 space-y-3">
        <div class="font-bold text-rose-900 text-xs flex items-center gap-2">
          <span>✕</span>
          <span>{{ langStore.t({ ar: 'ما لا يشمله البرنامج (المستثنيات والرسوم الإضافية)', en: 'Not included (exclusions & extra fees)' }) }}</span>
        </div>

        <div class="flex gap-2">
          <input
            v-model="drawerData.newExcludedItem"
            type="text"
            class="flex-1 px-3.5 py-2 rounded-xl bg-white border border-rose-300 text-xs"
            :placeholder="langStore.t({ ar: 'مثال: تذاكر الطيران الدولي والمصاريف الشخصية...', en: 'e.g. International flights and personal expenses...' })"
            @keyup.enter="addExcludedItem"
          />
          <button
            type="button"
            @click="addExcludedItem"
            class="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs whitespace-nowrap shadow-sm"
          >
            {{ langStore.t({ ar: 'إضافة بند ➕', en: 'Add item ➕' }) }}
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
              :title="langStore.t({ ar: 'حذف البند', en: 'Delete item' })"
             :aria-label="langStore.t({ ar: 'حذف', en: 'Remove' })">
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
          <h4 class="font-bold text-slate-900 text-sm">📅 {{ langStore.t({ ar: 'جدول الرحلة اليومي التفصيلي', en: 'Detailed daily itinerary' }) }}</h4>
          <p class="text-[11px] text-slate-500">{{ langStore.t({ ar: 'قم بإضافة وتعديل جدول الأيام والأنشطة كما تظهر للعميل في الموقع.', en: 'Add and edit the days and activities as customers see them on the site.' }) }}</p>
        </div>

        <button
          type="button"
          @click="addItineraryDay"
          class="px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-sm"
        >
          ➕ {{ langStore.t({ ar: 'إضافة يوم جديد', en: 'Add new day' }) }}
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
                {{ langStore.t({ ar: `اليوم ${dayItem.day || idx + 1}`, en: `Day ${dayItem.day || idx + 1}` }) }}
              </span>
            </div>

            <button
              type="button"
              @click="removeItineraryDay(idx)"
              class="px-2 py-0.5 rounded-lg bg-red-100 text-red-700 hover:bg-red-200 text-[11px] font-bold"
            >
              {{ langStore.t({ ar: 'حذف هذا اليوم 🗑️', en: 'Delete this day 🗑️' }) }}
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label :for="`itinerary-${idx}-title-ar`" class="block text-[11px] font-bold text-slate-600 mb-1">{{ langStore.t({ ar: 'عنوان اليوم بالعربية *', en: 'Day title (Arabic) *' }) }}</label>
              <input :id="`itinerary-${idx}-title-ar`" v-model="dayItem.titleAr" type="text" class="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs" :placeholder="langStore.t({ ar: 'الاستقبال والوصول الفاخر', en: 'VIP arrival & reception' })" />
            </div>
            <div>
              <label :for="`itinerary-${idx}-title-en`" class="block text-[11px] font-bold text-slate-600 mb-1">{{ langStore.t({ ar: 'عنوان اليوم بالإنجليزية', en: 'Day title (English)' }) }}</label>
              <input :id="`itinerary-${idx}-title-en`" v-model="dayItem.titleEn" type="text" dir="ltr" class="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs" placeholder="Arrival & VIP Reception" />
            </div>
          </div>

          <div>
            <label :for="`itinerary-${idx}-desc-ar`" class="block text-[11px] font-bold text-slate-600 mb-1">{{ langStore.t({ ar: 'تفاصيل وجدول أنشطة اليوم بالعربية *', en: 'Day details & activities (Arabic) *' }) }}</label>
            <textarea :id="`itinerary-${idx}-desc-ar`" v-model="dayItem.descAr" rows="2" class="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs" :placeholder="langStore.t({ ar: 'الاستقبال في المطار والانتقال للفندق واستلام الغرف والراحة...', en: 'Airport pickup, hotel transfer, check-in and rest...' })"></textarea>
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
