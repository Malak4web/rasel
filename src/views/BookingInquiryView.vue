<template>
  <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
    <!-- Page Header Banner with High-Res Travel Photography -->
    <div class="relative rounded-3xl overflow-hidden py-16 px-6 sm:px-12 text-center shadow-xl border border-slate-800">
      <div class="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=2000&q=85"
          alt="Custom Travel Inquiries"
          class="w-full h-full object-cover object-center"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/65 to-slate-950/40"></div>
      </div>

      <div class="relative z-10 max-w-3xl mx-auto space-y-4">
        <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400 text-slate-950 text-xs font-black shadow-lg">
          ✈️ {{ langStore.t({ ar: 'حجز واستفسار فوري مباشر', en: 'Direct Booking Request' }) }}
        </div>
        <h1 class="text-3xl sm:text-5xl font-black text-white tracking-tight drop-shadow-md">
          {{ langStore.t({ ar: 'صمم رحلتك السياحية الفاخرة معنا', en: 'Plan & Customize Your Trip' }) }}
        </h1>
        <p class="text-sm sm:text-base text-slate-200 font-medium max-w-2xl mx-auto leading-relaxed drop-shadow-sm">
          {{ langStore.t({
            ar: 'املأ النموذج بالأسفل وسيقوم مستشار السفر في رسيل بالتواصل معك هاتفياً أو عبر الواتساب بأفضل الخيارات والأسعار.',
            en: 'Fill in the form below and our travel advisor will contact you via phone or WhatsApp with the best options.'
          }) }}
        </p>
      </div>
    </div>

    <!-- Inquiry Card -->
    <div class="bg-white p-8 sm:p-12 rounded-3xl border border-slate-200 shadow-xl">
      <!-- Success message -->
      <div v-if="submitted" class="py-12 text-center space-y-4">
        <div class="w-20 h-20 mx-auto rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-4xl text-emerald-600">
          ✓
        </div>
        <h3 class="text-2xl font-bold text-slate-900">{{ langStore.t({ ar: 'تم إرسال طلبك للإدارة بنجاح!', en: 'Booking Request Submitted!' }) }}</h3>
        <p class="text-sm text-slate-600 max-w-md mx-auto">
          {{ langStore.t({
            ar: `رقم المرجع: ${refId} - سنقوم بالتواصل معك في غضون دقائق قليلة لمراجعة تفاصيل الرحلة.`,
            en: 'Reference #' + refId + ' - We will be in touch shortly to review your journey details.'
          }) }}
        </p>
        <button @click="resetForm" class="px-6 py-3 rounded-xl bg-amber-400 text-slate-950 font-bold text-sm shadow">
          {{ langStore.t({ ar: 'إرسال استفسار آخر', en: 'Send Another Request' }) }}
        </button>
      </div>

      <!-- Form -->
      <form v-else @submit.prevent="submitForm" class="space-y-6 text-sm">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label for="booking-inquiry-field-1" class="block text-xs font-bold text-slate-700 mb-2">
              {{ langStore.t({ ar: 'الاسم الكامل *', en: 'Full Name *' }) }}
            </label>
            <input id="booking-inquiry-field-1" v-model="form.customerName" required type="text" class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white transition-colors" :placeholder="langStore.t({ ar: 'مثال: ناصر الصباح', en: 'e.g. Nasser Al-Sabah' })" />
          </div>

          <div>
            <label for="booking-inquiry-field-2" class="block text-xs font-bold text-slate-700 mb-2">
              {{ langStore.t({ ar: 'رقم الهاتف / الواتساب *', en: 'Phone / WhatsApp *' }) }}
            </label>
            <input id="booking-inquiry-field-2" v-model="form.phone" required type="tel" dir="ltr" class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white transition-colors" placeholder="+965 22284645" />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label for="booking-inquiry-field-3" class="block text-xs font-bold text-slate-700 mb-2">
              {{ langStore.t({ ar: 'البريد الإلكتروني', en: 'Email' }) }}
            </label>
            <input id="booking-inquiry-field-3" v-model="form.email" type="email" class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white transition-colors" placeholder="user@example.com" />
          </div>

          <div>
            <label for="booking-inquiry-field-4" class="block text-xs font-bold text-slate-700 mb-2">
              {{ langStore.t({ ar: 'الوجهة أو البرنامج المطلوب *', en: 'Package / Destination *' }) }}
            </label>
            <select id="booking-inquiry-field-4" v-model="form.packageId" class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white transition-colors">
              <option v-for="pkg in packagesStore.packages" :key="pkg.slug" :value="pkg.slug">{{ langStore.t(pkg.title) }}</option>
              <option value="">{{ langStore.t({ ar: 'رحلة مخصصة خاصة', en: 'Custom trip' }) }}</option>
            </select>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label for="booking-inquiry-field-5" class="block text-xs font-bold text-slate-700 mb-2">
              {{ langStore.t({ ar: 'عدد المسافرين *', en: 'Travelers Count *' }) }}
            </label>
            <input id="booking-inquiry-field-5" v-model="form.travelersCount" required type="number" min="1" max="50" class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white transition-colors" />
          </div>

          <div>
            <label for="booking-inquiry-field-6" class="block text-xs font-bold text-slate-700 mb-2">
              {{ langStore.t({ ar: 'تاريخ السفر المفضل', en: 'Travel Date' }) }}
            </label>
            <input id="booking-inquiry-field-6" v-model="form.travelDate" type="date" class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white transition-colors" />
          </div>
        </div>

        <div>
          <label for="booking-inquiry-field-7" class="block text-xs font-bold text-slate-700 mb-2">
            {{ langStore.t({ ar: 'تفاصيل أو طلبات خاصة (تذاكر طيران، فنادق معينة، إلخ)', en: 'Special Requests & Notes' }) }}
          </label>
          <textarea id="booking-inquiry-field-7" v-model="form.notes" rows="4" class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white transition-colors" :placeholder="langStore.t({ ar: 'اكتب لنا أي رغبات تود إضافتها للبرنامج...', en: 'Add any specific requirements...' })"></textarea>
        </div>

        <div v-if="submitError" role="alert" class="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">{{ submitError }}</div>
        <button type="submit" :disabled="submitting" class="w-full disabled:opacity-60 py-4 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-950 font-bold text-base shadow-md transition-all">
          {{ langStore.t({ ar: 'تأكيد وإرسال طلب الحجز', en: 'Submit Booking Request' }) }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useLanguageStore } from '../stores/languageStore'
import { tr } from '../i18n'
import { useBookingStore } from '../stores/bookingStore'
import { usePackagesStore } from '../stores/packagesStore'

import { useNotificationStore } from '../stores/notificationStore'

const langStore = useLanguageStore()
const bookingStore = useBookingStore()
const packagesStore = usePackagesStore()
const notifyStore = useNotificationStore()

const submitted = ref(false)
const refId = ref('')

const form = ref({
  customerName: '',
  phone: '',
  email: '',
  packageId: '',
  travelersCount: 2,
  travelDate: '',
  notes: ''
})

const submitting = ref(false)
const submitError = ref('')

onMounted(() => {
  if (!packagesStore.loaded) packagesStore.fetchPackages()
})

const submitForm = async () => {
  if (submitting.value) return
  submitError.value = ''
  submitting.value = true
  // The reference comes from the server; nothing is shown as sent unless it was.
  const result = await bookingStore.submitInquiry(form.value)
  submitting.value = false
  if (!result.success) {
    submitError.value = result.message
    return
  }
  refId.value = result.reference
  submitted.value = true
  notifyStore.notify(tr(`تم إرسال طلب الحجز بنجاح! رقم المرجع: ${result.reference}`, `Booking request sent successfully! Reference: ${result.reference}`), 'success')
}

const resetForm = () => {
  submitted.value = false
  form.value = {
    customerName: '',
    phone: '',
    email: '',
    packageId: '',
    travelersCount: 2,
    travelDate: '',
    notes: ''
  }
}
</script>
