<template>
  <div class="space-y-4">
    <div>
      <label for="admin-dashboard-field-27" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'اسم العميل *', en: 'Customer name *' }) }}</label>
      <input id="admin-dashboard-field-27" v-model="drawerData.name" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" :placeholder="langStore.t({ ar: 'مثال: يوسف الكندري', en: 'e.g. Yousef Al-Kandari' })" />
    </div>

    <div class="grid grid-cols-2 gap-3">
      <div>
        <label for="admin-dashboard-field-28" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'المدينة / الدولة', en: 'City / country' }) }}</label>
        <input id="admin-dashboard-field-28" v-model="drawerData.location" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" :placeholder="langStore.t({ ar: 'الكويت', en: 'Kuwait' })" />
      </div>
      <div>
        <label for="admin-dashboard-field-29" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'الرحلة أو البرنامج', en: 'Trip or package' }) }}</label>
        <input id="admin-dashboard-field-29" v-model="drawerData.trip" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" :placeholder="langStore.t({ ar: 'شرم الشيخ VIP', en: 'Sharm El Sheikh VIP' })" />
      </div>
    </div>

    <div>
      <p id="review-rating-label" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: `التقييم بالنجوم: ${drawerData.rating} من 5`, en: `Star rating: ${drawerData.rating} of 5` }) }}</p>
      <div class="flex items-center gap-2" role="radiogroup" aria-labelledby="review-rating-label">
        <button
          v-for="star in [1, 2, 3, 4, 5]"
          :key="star"
          type="button"
          @click="drawerData.rating = star"
          role="radio"
          :aria-checked="star === drawerData.rating"
          :aria-label="langStore.t({ ar: `${star} من 5`, en: `${star} of 5` })"
          class="text-2xl transition-transform hover:scale-125"
        >
          {{ star <= drawerData.rating ? '⭐' : '☆' }}
        </button>
      </div>
    </div>

    <div>
      <label for="admin-dashboard-field-30" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'رأي وتعليق العميل *', en: 'Customer review *' }) }}</label>
      <textarea id="admin-dashboard-field-30" v-model="drawerData.comment" rows="3" class="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300" :placeholder="langStore.t({ ar: 'تجربة ممتازة وخدمة راقية جداً من فريق رسيل للسياحة...', en: 'An excellent experience and truly first-class service from the Raseel team...' })"></textarea>
    </div>
    <details class="rounded-2xl border border-slate-200 bg-slate-50/60 p-3" :open="drawerMode === 'add'">
      <summary class="cursor-pointer font-bold text-slate-700 text-xs">{{ langStore.t({ ar: 'النسخة الإنجليزية (English)', en: 'English version' }) }}</summary>
      <div class="space-y-3 pt-3" dir="ltr">
        <label class="block text-xs font-bold text-slate-600">Comment<textarea v-model="drawerData.en.comment" rows="3" class="mt-1 w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300"></textarea></label>
      </div>
    </details>
  </div>
</template>

<script setup>
// Drawer editor "review" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { langStore, drawerMode, drawerData } = useAdmin()
</script>
