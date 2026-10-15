<template>
  <div class="pb-24">
    <!-- Page header -->
    <section class="border-b border-slate-100 bg-slate-50">
      <div class="wrap py-10 sm:py-14">
        <div v-reveal class="max-w-3xl">
          <h1 class="text-3xl sm:text-4xl font-extrabold text-slate-900">
            {{ langStore.t({ ar: 'انضم لشبكة وكلاء رسيل للسياحة', en: 'Register as an Authorized Travel Partner' }) }}
          </h1>
          <p class="mt-1.5 flex items-center gap-1.5 text-slate-500">
            <AppIcon name="briefcase" :size="17" class="text-amber-500" />
            <span>{{ langStore.t({ ar: 'بوابة الشركاء والوكلاء B2B', en: 'B2B Partner Network' }) }}</span>
          </p>
          <p class="mt-4 text-slate-600 leading-relaxed max-w-2xl">
            {{ langStore.t({
              ar: 'سجل وكالتك السياحية الآن للاستفادة من أسعار الجملة التفضيلية، عمولات فورية، ونظام حجز رقمي على مدار الساعة.',
              en: 'Join our tourism partner program for preferential net wholesale rates and 24/7 direct booking engine access.'
            }) }}
          </p>
        </div>
      </div>
    </section>

    <div class="wrap pt-10 grid grid-cols-1 lg:grid-cols-[1fr_360px] xl:grid-cols-[1fr_420px] gap-8 xl:gap-12 items-start">
      <!-- Success -->
      <div v-if="success" class="surface p-8 sm:p-12 text-center">
        <span class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <AppIcon name="check-circle" :size="32" />
        </span>
        <h3 class="mt-5 text-2xl font-extrabold text-slate-900">{{ langStore.t({ ar: 'تم استلام طلب تسجيل الوكالة بنجاح!', en: 'Agency Application Submitted!' }) }}</h3>
        <p class="mt-3 text-slate-600 max-w-md mx-auto leading-relaxed">
          {{ langStore.t({
            ar: 'يقوم قسم علاقات الوكلاء بمراجعة بيانات السجل والترخيص واعتماد الحساب وتفعيل فئة الأسعار الخاصة بكم خلال 24 ساعة.',
            en: 'Our B2B partnership team is reviewing your commercial license to activate your wholesale pricing tier within 24 hours.'
          }) }}
        </p>
        <router-link to="/b2b" class="btn-primary mt-7">
          {{ langStore.t({ ar: 'الانتقال لبوابة الوكلاء', en: 'Go to Partner Portal' }) }}
          <AppIcon name="arrow" :size="17" flip />
        </router-link>
      </div>

      <!-- Registration form -->
      <form v-else @submit.prevent="submitRegistration" class="space-y-5">
        <!-- Agency -->
        <section class="surface p-5 sm:p-7">
          <h2 class="flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <AppIcon name="briefcase" :size="19" class="text-amber-500" />
            {{ langStore.t({ ar: 'بيانات الوكالة', en: 'Agency details' }) }}
          </h2>
          <div class="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
            <div>
              <label for="b2bregister-field-1" class="field-label">{{ langStore.t({ ar: 'اسم شركة / مكتب السياحة *', en: 'Agency / Company Name *' }) }}</label>
              <input id="b2bregister-field-1" v-model="form.companyName" required type="text" class="field" :placeholder="langStore.t({ ar: 'مثال: شركة المسار للسفريات', en: 'e.g. Al-Masar Travel Agency' })" />
            </div>

            <div>
              <label for="b2bregister-field-2" class="field-label">{{ langStore.t({ ar: 'الدولة ومقر العمل *', en: 'Country & Location *' }) }}</label>
              <select id="b2bregister-field-2" v-model="form.country" required class="field">
                <option value="الكويت">{{ langStore.t({ ar: 'الكويت', en: 'Kuwait' }) }}</option>
                <option value="السعودية">{{ langStore.t({ ar: 'المملكة العربية السعودية', en: 'Saudi Arabia' }) }}</option>
                <option value="الإمارات">{{ langStore.t({ ar: 'دولة الإمارات العربية المتحدة', en: 'United Arab Emirates' }) }}</option>
                <option value="قطر">{{ langStore.t({ ar: 'قطر', en: 'Qatar' }) }}</option>
                <option value="البحرين">{{ langStore.t({ ar: 'البحرين', en: 'Bahrain' }) }}</option>
                <option value="عمان">{{ langStore.t({ ar: 'سلطنة عمان', en: 'Oman' }) }}</option>
                <option value="أخرى">{{ langStore.t({ ar: 'أخرى', en: 'Other' }) }}</option>
              </select>
            </div>

            <div>
              <label for="b2bregister-field-3" class="field-label">{{ langStore.t({ ar: 'رقم السجل التجاري (CR) *', en: 'Commercial Registration (CR) *' }) }}</label>
              <input id="b2bregister-field-3" v-model="form.crNumber" required type="text" class="field" placeholder="CR-992019" />
            </div>

            <div>
              <label for="b2bregister-field-4" class="field-label">{{ langStore.t({ ar: 'رقم الترخيص السياحي *', en: 'Tourism License Number *' }) }}</label>
              <input id="b2bregister-field-4" v-model="form.licenseNumber" required type="text" class="field" placeholder="TR-KW-10294" />
            </div>
          </div>
        </section>

        <!-- Contact -->
        <section class="surface p-5 sm:p-7">
          <h2 class="flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <AppIcon name="user" :size="19" class="text-amber-500" />
            {{ langStore.t({ ar: 'بيانات التواصل', en: 'Contact details' }) }}
          </h2>
          <div class="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
            <div>
              <label for="b2bregister-field-5" class="field-label">{{ langStore.t({ ar: 'اسم المسؤول / مدير الحسابات *', en: 'Contact Person Name *' }) }}</label>
              <input id="b2bregister-field-5" v-model="form.contactPerson" required type="text" class="field" />
            </div>

            <div>
              <label for="b2bregister-field-6" class="field-label">{{ langStore.t({ ar: 'رقم الهاتف والواتساب التجاري *', en: 'Agency Phone / WhatsApp *' }) }}</label>
              <input id="b2bregister-field-6" v-model="form.phone" required type="tel" dir="ltr" class="field" placeholder="+965 22xxxxxx" />
            </div>

            <div class="sm:col-span-2">
              <label for="b2bregister-field-7" class="field-label">{{ langStore.t({ ar: 'البريد الإلكتروني للوكالة *', en: 'Agency Email *' }) }}</label>
              <input id="b2bregister-field-7" v-model="form.email" required type="email" class="field" placeholder="b2b@youragency.com" />
            </div>
          </div>
        </section>

        <!-- Account -->
        <section class="surface p-5 sm:p-7">
          <h2 class="flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <AppIcon name="lock" :size="19" class="text-amber-500" />
            {{ langStore.t({ ar: 'حساب الدخول', en: 'Sign-in account' }) }}
          </h2>
          <div class="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
            <div>
              <label for="b2b-password" class="field-label">{{ langStore.t({ ar: 'كلمة المرور لحساب الوكالة *', en: 'Account Password *' }) }}</label>
              <input id="b2b-password" v-model="form.password" required minlength="8" type="password" autocomplete="new-password" dir="ltr" class="field" />
              <p class="mt-1.5 text-[13px] text-slate-500">{{ langStore.t({ ar: '8 أحرف على الأقل، وتحتوي على حروف وأرقام', en: 'At least 8 characters with letters and numbers' }) }}</p>
            </div>
            <div>
              <label for="b2b-password-confirm" class="field-label">{{ langStore.t({ ar: 'تأكيد كلمة المرور *', en: 'Confirm Password *' }) }}</label>
              <input id="b2b-password-confirm" v-model="form.passwordConfirmation" required minlength="8" type="password" autocomplete="new-password" dir="ltr" class="field" />
            </div>
          </div>
        </section>

        <!-- Documents -->
        <label for="b2b-documents" class="surface group flex cursor-pointer items-center gap-4 border-dashed border-slate-300 p-5 sm:p-6 transition-colors hover:border-amber-300 hover:bg-amber-50/40">
          <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-500 transition-colors group-hover:bg-white group-hover:text-amber-600" aria-hidden="true">
            <AppIcon name="plus" :size="22" />
          </span>
          <span class="min-w-0 flex-1">
            <span class="block text-sm font-bold text-slate-800">{{ langStore.t({ ar: 'رفع صورة السجل التجاري والترخيص السياحي (اختياري)', en: 'Upload Commercial License (Optional)' }) }}</span>
            <span class="mt-0.5 block text-[13px] text-slate-500">{{ langStore.t({ ar: 'حتى 3 ملفات · PDF, PNG, JPG · 10MB لكل ملف', en: 'Up to 3 files · PDF, PNG, JPG · 10MB each' }) }}</span>
            <input id="b2b-documents" type="file" multiple accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg" class="sr-only" @change="onDocumentsSelected" />
            <ul v-if="form.documents.length" class="mt-2 space-y-0.5 text-[13px] text-slate-700" dir="ltr">
              <li v-for="f in form.documents" :key="f.name" class="flex items-center gap-1.5"><AppIcon name="check" :size="14" class="text-emerald-600" /> {{ f.name }} ({{ Math.ceil(f.size / 1024) }} KB)</li>
            </ul>
          </span>
        </label>

        <div v-if="errorMessage" role="alert" class="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-bold space-y-1">
          <div class="flex items-start gap-2"><AppIcon name="alert" :size="17" class="mt-0.5" /> <span>{{ errorMessage }}</span></div>
          <ul v-if="fieldErrors.length" class="list-disc ps-10 font-medium">
            <li v-for="msg in fieldErrors" :key="msg">{{ msg }}</li>
          </ul>
        </div>

        <button type="submit" :disabled="submitting" class="btn-primary w-full sm:w-auto sm:min-w-[320px]">
          <AppIcon v-if="submitting" name="refresh" :size="17" class="animate-spin" />
          {{ langStore.t({ ar: 'إرسال طلب التسجيل واعتماد الوكالة', en: 'Submit Partner Application' }) }}
        </button>
      </form>

      <!-- Benefits (desktop) -->
      <aside class="hidden lg:block lg:sticky lg:top-32">
        <div class="relative h-56 xl:h-64 overflow-hidden rounded-3xl bg-slate-200">
          <img
            src="https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80"
            alt="B2B Agent Partnership"
            loading="lazy"
            class="absolute inset-0 h-full w-full object-cover"
          />
        </div>
        <h2 class="mt-6 text-lg font-extrabold text-slate-900">{{ langStore.t({ ar: 'لماذا تنضم إلى رسيل؟', en: 'Why partner with Raseel?' }) }}</h2>
        <ul class="mt-4 space-y-4">
          <li v-for="b in benefits" :key="b.icon" class="flex items-start gap-3">
            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600">
              <AppIcon :name="b.icon" :size="17" />
            </span>
            <span class="pt-1.5 text-[15px] font-bold text-slate-800">{{ langStore.t(b.label) }}</span>
          </li>
        </ul>
      </aside>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useLanguageStore } from '../../stores/languageStore'
import { useB2BStore } from '../../stores/b2bStore'

import { useNotificationStore } from '../../stores/notificationStore'
import { tr } from '../../i18n'

const langStore = useLanguageStore()
const b2bStore = useB2BStore()
const notifyStore = useNotificationStore()

const success = ref(false)

// Short benefits column (desktop)
const benefits = [
  { icon: 'tag', label: { ar: 'أسعار جملة تفضيلية', en: 'Preferential wholesale rates' } },
  { icon: 'wallet', label: { ar: 'عمولات فورية', en: 'Instant commissions' } },
  { icon: 'clock', label: { ar: 'نظام حجز رقمي على مدار الساعة', en: '24/7 digital booking' } },
  { icon: 'shield', label: { ar: 'اعتماد الحساب خلال 24 ساعة', en: 'Account approval within 24 hours' } }
]

const form = ref({
  companyName: '',
  country: 'الكويت',
  crNumber: '',
  licenseNumber: '',
  contactPerson: '',
  phone: '',
  email: '',
  password: '',
  passwordConfirmation: '',
  documents: []
})

const MAX_DOCS = 3
const MAX_BYTES = 10 * 1024 * 1024
const ALLOWED_TYPES = ['application/pdf', 'image/png', 'image/jpeg']

// Same limits as the server (B2bRegistrationRequest), checked early so the user sees them before sending
const onDocumentsSelected = (event) => {
  const files = Array.from(event.target.files || [])
  const bad = files.find(f => !ALLOWED_TYPES.includes(f.type) || f.size > MAX_BYTES)
  if (files.length > MAX_DOCS || bad) {
    errorMessage.value = langStore.t({ ar: 'المسموح حتى 3 ملفات PDF أو صور، وكل ملف حتى 10MB.', en: 'Up to 3 PDF/image files, 10MB each.' })
    event.target.value = ''
    form.value.documents = []
    return
  }
  errorMessage.value = ''
  form.value.documents = files
}

const submitting = ref(false)
const errorMessage = ref('')
const errors = ref({})
const fieldErrors = computed(() => Object.values(errors.value).flat())

const submitRegistration = async () => {
  if (submitting.value) return
  errorMessage.value = ''
  errors.value = {}

  if (form.value.password !== form.value.passwordConfirmation) {
    errorMessage.value = langStore.t({ ar: 'كلمتا المرور غير متطابقتين.', en: 'Passwords do not match.' })
    return
  }

  submitting.value = true
  const result = await b2bStore.registerAgent(form.value)
  submitting.value = false

  if (!result.success) {
    errorMessage.value = result.message
    errors.value = result.errors
    return
  }

  success.value = true
  notifyStore.notify(tr(`تم إرسال طلب تسجيل الوكالة بنجاح! كود الوكالة: ${result.agent?.id || ''}`, `Agency registration submitted successfully! Agency code: ${result.agent?.id || ''}`), 'success')
}
</script>
