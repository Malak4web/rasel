<template>
  <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
    <!-- Page Header Banner with High-Res Travel Photography -->
    <div class="relative rounded-3xl overflow-hidden py-16 px-6 sm:px-12 text-center shadow-xl border border-slate-800">
      <div class="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=2000&q=85"
          alt="B2B Agent Partnership"
          class="w-full h-full object-cover object-center"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/65 to-slate-950/40"></div>
      </div>

      <div class="relative z-10 max-w-3xl mx-auto space-y-4">
        <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400 text-slate-950 text-xs font-black shadow-lg">
          💼 {{ langStore.t({ ar: 'بوابة الشركاء والوكلاء B2B', en: 'B2B Partner Network' }) }}
        </div>
        <h1 class="text-3xl sm:text-5xl font-black text-white tracking-tight drop-shadow-md">
          {{ langStore.t({ ar: 'انضم لشبكة وكلاء رسيل للسياحة', en: 'Register as an Authorized Travel Partner' }) }}
        </h1>
        <p class="text-sm sm:text-base text-slate-200 font-medium max-w-2xl mx-auto leading-relaxed drop-shadow-sm">
          {{ langStore.t({
            ar: 'سجل وكالتك السياحية الآن للاستفادة من أسعار الجملة التفضيلية، عمولات فورية، ونظام حجز رقمي على مدار الساعة.',
            en: 'Join our tourism partner program for preferential net wholesale rates and 24/7 direct booking engine access.'
          }) }}
        </p>
      </div>
    </div>

    <div class="bg-white p-8 sm:p-12 rounded-3xl border border-slate-200 shadow-xl">
      <div v-if="success" class="text-center py-12 space-y-4">
        <div class="w-20 h-20 mx-auto rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-4xl text-emerald-600">
          ✓
        </div>
        <h3 class="text-2xl font-bold text-slate-900">{{ langStore.t({ ar: 'تم استلام طلب تسجيل الوكالة بنجاح!', en: 'Agency Application Submitted!' }) }}</h3>
        <p class="text-sm text-slate-600 max-w-md mx-auto font-medium">
          {{ langStore.t({
            ar: 'يقوم قسم علاقات الوكلاء بمراجعة بيانات السجل والترخيص واعتماد الحساب وتفعيل فئة الأسعار الخاصة بكم خلال 24 ساعة.',
            en: 'Our B2B partnership team is reviewing your commercial license to activate your wholesale pricing tier within 24 hours.'
          }) }}
        </p>
        <router-link to="/b2b" class="inline-block px-6 py-3 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs shadow">
          {{ langStore.t({ ar: 'الانتقال لبوابة الوكلاء', en: 'Go to Partner Portal' }) }}
        </router-link>
      </div>

      <form v-else @submit.prevent="submitRegistration" class="space-y-6 text-sm">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">{{ langStore.t({ ar: 'اسم شركة / مكتب السياحة *', en: 'Agency / Company Name *' }) }}</label>
            <input v-model="form.companyName" required type="text" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white text-xs" :placeholder="langStore.t({ ar: 'مثال: شركة المسار للسفريات', en: 'e.g. Al-Masar Travel Agency' })" />
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">{{ langStore.t({ ar: 'الدولة ومقر العمل *', en: 'Country & Location *' }) }}</label>
            <select v-model="form.country" required class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white text-xs">
              <option value="الكويت">الكويت</option>
              <option value="السعودية">المملكة العربية السعودية</option>
              <option value="الإمارات">دولة الإمارات العربية المتحدة</option>
              <option value="قطر">قطر</option>
              <option value="البحرين">البحرين</option>
              <option value="عمان">سلطنة عمان</option>
              <option value="أخرى">أخرى</option>
            </select>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">{{ langStore.t({ ar: 'رقم السجل التجاري (CR) *', en: 'Commercial Registration (CR) *' }) }}</label>
            <input v-model="form.crNumber" required type="text" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white text-xs" placeholder="CR-992019" />
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">{{ langStore.t({ ar: 'رقم الترخيص السياحي *', en: 'Tourism License Number *' }) }}</label>
            <input v-model="form.licenseNumber" required type="text" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white text-xs" placeholder="TR-KW-10294" />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">{{ langStore.t({ ar: 'اسم المسؤول / مدير الحسابات *', en: 'Contact Person Name *' }) }}</label>
            <input v-model="form.contactPerson" required type="text" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white text-xs" />
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">{{ langStore.t({ ar: 'رقم الهاتف والواتساب التجاري *', en: 'Agency Phone / WhatsApp *' }) }}</label>
            <input v-model="form.phone" required type="tel" dir="ltr" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white text-xs" placeholder="+965 22xxxxxx" />
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1.5">{{ langStore.t({ ar: 'البريد الإلكتروني للوكالة *', en: 'Agency Email *' }) }}</label>
          <input v-model="form.email" required type="email" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white text-xs" placeholder="b2b@youragency.com" />
        </div>

        <div class="p-4 rounded-2xl bg-slate-50 border border-dashed border-slate-300 text-center space-y-1">
          <div class="text-xl">📁</div>
          <div class="text-xs font-bold text-slate-700">{{ langStore.t({ ar: 'رفع صورة السجل التجاري والترخيص السياحي (اختياري)', en: 'Upload Commercial License (Optional)' }) }}</div>
          <div class="text-[10px] text-slate-500">PDF, PNG, JPG (Max 10MB)</div>
        </div>

        <button type="submit" class="w-full py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs shadow-md transition-all">
          {{ langStore.t({ ar: 'إرسال طلب التسجيل واعتماد الوكالة', en: 'Submit Partner Application' }) }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useLanguageStore } from '../../stores/languageStore'
import { useB2BStore } from '../../stores/b2bStore'

import { useNotificationStore } from '../../stores/notificationStore'

const langStore = useLanguageStore()
const b2bStore = useB2BStore()
const notifyStore = useNotificationStore()

const success = ref(false)

const form = ref({
  companyName: '',
  country: 'الكويت',
  crNumber: '',
  licenseNumber: '',
  contactPerson: '',
  phone: '',
  email: ''
})

const submitRegistration = () => {
  const result = b2bStore.registerAgent(form.value)
  success.value = true
  notifyStore.notify(`تم إرسال طلب تسجيل الوكالة بنجاح! رقم الطلب: ${result.id}`, 'success')
}
</script>
