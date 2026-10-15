<template>
  <div class="space-y-4">
    <div>
      <label for="admin-dashboard-field-27" class="block font-bold text-slate-700 mb-1">اسم العميل *</label>
      <input id="admin-dashboard-field-27" v-model="drawerData.name" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" placeholder="مثال: يوسف الكندري" />
    </div>

    <div class="grid grid-cols-2 gap-3">
      <div>
        <label for="admin-dashboard-field-28" class="block font-bold text-slate-700 mb-1">المدينة / الدولة</label>
        <input id="admin-dashboard-field-28" v-model="drawerData.location" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" placeholder="الكويت" />
      </div>
      <div>
        <label for="admin-dashboard-field-29" class="block font-bold text-slate-700 mb-1">الرحلة أو البرنامج</label>
        <input id="admin-dashboard-field-29" v-model="drawerData.trip" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" placeholder="شرم الشيخ VIP" />
      </div>
    </div>

    <div>
      <p id="review-rating-label" class="block font-bold text-slate-700 mb-1">التقييم بالنجوم: {{ drawerData.rating }} من 5</p>
      <div class="flex items-center gap-2" role="radiogroup" aria-labelledby="review-rating-label">
        <button
          v-for="star in [1, 2, 3, 4, 5]"
          :key="star"
          type="button"
          @click="drawerData.rating = star"
          role="radio"
          :aria-checked="star === drawerData.rating"
          :aria-label="`${star} من 5`"
          class="text-2xl transition-transform hover:scale-125"
        >
          {{ star <= drawerData.rating ? '⭐' : '☆' }}
        </button>
      </div>
    </div>

    <div>
      <label for="admin-dashboard-field-30" class="block font-bold text-slate-700 mb-1">رأي وتعليق العميل *</label>
      <textarea id="admin-dashboard-field-30" v-model="drawerData.comment" rows="3" class="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300" placeholder="تجربة ممتازة وخدمة راقية جداً من فريق رسيل للسياحة..."></textarea>
    </div>
    <details class="rounded-2xl border border-slate-200 bg-slate-50/60 p-3" :open="drawerMode === 'add'">
      <summary class="cursor-pointer font-bold text-slate-700 text-xs">النسخة الإنجليزية (English)</summary>
      <div class="space-y-3 pt-3" dir="ltr">
        <label class="block text-xs font-bold text-slate-600">Comment<textarea v-model="drawerData.en.comment" rows="3" class="mt-1 w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300"></textarea></label>
      </div>
    </details>
  </div>
</template>

<script setup>
// Drawer editor "review" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { drawerMode, drawerData } = useAdmin()
</script>
