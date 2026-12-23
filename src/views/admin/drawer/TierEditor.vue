<template>
  <div class="space-y-4">
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <label for="tier-label-ar" class="field-label">{{ langStore.t({ ar: 'اسم البرنامج (عربي) *', en: 'Program name (Arabic) *' }) }}</label>
        <input
          id="tier-label-ar"
          v-model="drawerData.labelAr"
          type="text"
          class="field"
          :placeholder="langStore.t({ ar: 'مثال: شريك ذهبي', en: 'e.g. شريك ذهبي' })"
        />
      </div>

      <div>
        <label for="tier-label-en" class="field-label">{{ langStore.t({ ar: 'اسم البرنامج (إنجليزي) *', en: 'Program name (English) *' }) }}</label>
        <input
          id="tier-label-en"
          v-model="drawerData.labelEn"
          type="text"
          dir="ltr"
          class="field"
          placeholder="e.g. Gold Partner"
        />
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div>
        <label for="tier-rate" class="field-label !text-emerald-800">{{ langStore.t({ ar: 'نسبة العمولة / الخصم (%) *', en: 'Commission / discount rate (%) *' }) }}</label>
        <input
          id="tier-rate"
          v-model.number="drawerData.commissionRate"
          type="number"
          min="0"
          max="60"
          step="0.5"
          class="field !bg-emerald-50 !border-emerald-300 font-extrabold text-emerald-800 font-mono"
        />
      </div>

      <div>
        <label for="tier-color" class="field-label">{{ langStore.t({ ar: 'لون الشارة', en: 'Badge color' }) }}</label>
        <select id="tier-color" v-model="drawerData.badgeColor" class="field font-bold">
          <option value="amber">{{ langStore.t({ ar: 'ذهبي (Amber)', en: 'Gold (Amber)' }) }}</option>
          <option value="slate">{{ langStore.t({ ar: 'فضي (Slate)', en: 'Silver (Slate)' }) }}</option>
          <option value="purple">{{ langStore.t({ ar: 'بلاتيني (Purple)', en: 'Platinum (Purple)' }) }}</option>
          <option value="emerald">{{ langStore.t({ ar: 'أخضر (Emerald)', en: 'Green (Emerald)' }) }}</option>
          <option value="blue">{{ langStore.t({ ar: 'أزرق (Blue)', en: 'Blue' }) }}</option>
          <option value="rose">{{ langStore.t({ ar: 'وردي (Rose)', en: 'Rose' }) }}</option>
        </select>
      </div>

      <div>
        <label for="tier-sort" class="field-label">{{ langStore.t({ ar: 'ترتيب العرض', en: 'Display order' }) }}</label>
        <input id="tier-sort" v-model.number="drawerData.sortOrder" type="number" min="0" class="field font-mono" />
      </div>
    </div>

    <div>
      <label for="tier-code-name" class="field-label">{{ langStore.t({ ar: 'المعرف البرمجي (اختياري — يُأخذ من الاسم الإنجليزي تلقائياً)', en: 'Tier identifier (optional — defaults to English name)' }) }}</label>
      <input
        id="tier-code-name"
        v-model="drawerData.name"
        type="text"
        dir="ltr"
        class="field font-mono"
        placeholder="Gold Partner"
      />
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <label for="tier-desc-ar" class="field-label">{{ langStore.t({ ar: 'وصف مختصر (عربي)', en: 'Short description (Arabic)' }) }}</label>
        <textarea id="tier-desc-ar" v-model="drawerData.descriptionAr" rows="2" class="field" :placeholder="langStore.t({ ar: 'وصف مزايا هذه الفئة للوكلاء...', en: 'Benefits of this tier...' })"></textarea>
      </div>

      <div>
        <label for="tier-desc-en" class="field-label">{{ langStore.t({ ar: 'وصف مختصر (إنجليزي)', en: 'Short description (English)' }) }}</label>
        <textarea id="tier-desc-en" v-model="drawerData.descriptionEn" rows="2" dir="ltr" class="field" placeholder="Benefits of this partner tier..."></textarea>
      </div>
    </div>

    <label class="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
      <input v-model="drawerData.active" type="checkbox" class="h-4 w-4 rounded border-slate-300 text-amber-600 focus:ring-amber-500" />
      <span class="text-sm font-bold text-slate-800">{{ langStore.t({ ar: 'برنامج مفعل (يظهر في أزرار الاعتماد السريع للوكلاء الجدد)', en: 'Active program (shown in quick-approve buttons for new agents)' }) }}</span>
    </label>
  </div>
</template>

<script setup>
import { useAdmin } from '../adminContext'

const { langStore, drawerData } = useAdmin()
</script>
