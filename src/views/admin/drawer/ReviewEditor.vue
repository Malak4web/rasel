<template>
  <div class="space-y-4">
    <div>
      <label for="admin-dashboard-field-27" class="field-label">{{ langStore.t({ ar: 'اسم العميل *', en: 'Customer name *' }) }}</label>
      <input id="admin-dashboard-field-27" v-model="drawerData.name" type="text" class="field" :placeholder="langStore.t({ ar: 'مثال: يوسف الكندري', en: 'e.g. Yousef Al-Kandari' })" />
    </div>

    <div class="grid grid-cols-2 gap-3">
      <div>
        <label for="admin-dashboard-field-28" class="field-label">{{ langStore.t({ ar: 'المدينة / الدولة', en: 'City / country' }) }}</label>
        <input id="admin-dashboard-field-28" v-model="drawerData.location" type="text" class="field" :placeholder="langStore.t({ ar: 'الكويت', en: 'Kuwait' })" />
      </div>
      <div>
        <label for="admin-dashboard-field-29" class="field-label">{{ langStore.t({ ar: 'الرحلة أو البرنامج', en: 'Trip or package' }) }}</label>
        <input id="admin-dashboard-field-29" v-model="drawerData.trip" type="text" class="field" :placeholder="langStore.t({ ar: 'شرم الشيخ VIP', en: 'Sharm El Sheikh VIP' })" />
      </div>
    </div>

    <div>
      <p id="review-rating-label" class="field-label">{{ langStore.t({ ar: `التقييم بالنجوم: ${drawerData.rating} من 5`, en: `Star rating: ${drawerData.rating} of 5` }) }}</p>
      <div class="flex items-center gap-2" role="radiogroup" aria-labelledby="review-rating-label">
        <button
          v-for="star in [1, 2, 3, 4, 5]"
          :key="star"
          type="button"
          @click="drawerData.rating = star"
          role="radio"
          :aria-checked="star === drawerData.rating"
          :aria-label="langStore.t({ ar: `${star} من 5`, en: `${star} of 5` })"
          class="h-9 w-9 flex items-center justify-center rounded-lg hover:bg-slate-50 transition-colors"
        >
          <AppIcon name="star" :size="24" :class="star <= drawerData.rating ? 'fill-current text-gold' : 'text-slate-300'" />
        </button>
      </div>
    </div>

    <div>
      <label for="admin-dashboard-field-30" class="field-label">{{ langStore.t({ ar: 'رأي وتعليق العميل *', en: 'Customer review *' }) }}</label>
      <textarea id="admin-dashboard-field-30" v-model="drawerData.comment" rows="3" class="field" :placeholder="langStore.t({ ar: 'تجربة ممتازة وخدمة راقية جداً من فريق رسيل للسياحة...', en: 'An excellent experience and truly first-class service from the Raseel team...' })"></textarea>
    </div>
    <details class="rounded-xl border border-slate-200 bg-slate-50 p-4" :open="drawerMode === 'add'">
      <summary class="cursor-pointer text-[13px] font-bold text-slate-800">{{ langStore.t({ ar: 'النسخة الإنجليزية (English)', en: 'English version' }) }}</summary>
      <div class="space-y-3 pt-3" dir="ltr">
        <label class="block text-[13px] font-bold text-slate-700">Comment<textarea v-model="drawerData.en.comment" rows="3" class="field mt-1.5"></textarea></label>
      </div>
    </details>
  </div>
</template>

<script setup>
// Drawer editor "review" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { langStore, drawerMode, drawerData } = useAdmin()
</script>
