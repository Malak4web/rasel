<template>
  <div class="pb-24">
    <!-- Page header -->
    <section class="bg-slate-50 border-b border-slate-200">
      <div class="wrap py-10 sm:py-14">
        <div class="max-w-3xl">
          <h1 class="text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
            {{ langStore.t({ ar: 'صمم رحلتك السياحية الفاخرة معنا', en: 'Plan & Customize Your Trip' }) }}
          </h1>
          <p class="mt-1.5 text-slate-500">{{ langStore.t({ ar: 'حجز واستفسار فوري مباشر', en: 'Direct Booking Request' }) }}</p>
          <p class="mt-5 text-[15px] sm:text-base text-slate-600 leading-relaxed">
            {{ langStore.t({
              ar: 'املأ النموذج بالأسفل وسيقوم مستشار السفر في رسيل بالتواصل معك هاتفياً أو عبر الواتساب بأفضل الخيارات والأسعار.',
              en: 'Fill in the form below and our travel advisor will contact you via phone or WhatsApp with the best options.'
            }) }}
          </p>
        </div>
      </div>
    </section>

    <!-- Inquiry form beside a travel photograph -->
    <div class="wrap pt-10 sm:pt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
      <div class="lg:col-span-7 2xl:col-span-8 surface shadow-card p-6 sm:p-10">
        <!-- Success message -->
        <div v-if="submitted" class="py-10 flex flex-col items-center text-center">
          <span class="h-16 w-16 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
            <AppIcon name="check-circle" :size="32" />
          </span>
          <h3 class="mt-5 text-2xl font-extrabold text-slate-900">{{ langStore.t({ ar: 'تم إرسال طلبك للإدارة بنجاح!', en: 'Booking Request Submitted!' }) }}</h3>
          <p class="mt-2 text-[15px] text-slate-600 max-w-md leading-relaxed">
            {{ langStore.t({
              ar: `رقم المرجع: ${refId} - سنقوم بالتواصل معك في غضون دقائق قليلة لمراجعة تفاصيل الرحلة.`,
              en: 'Reference #' + refId + ' - We will be in touch shortly to review your journey details.'
            }) }}
          </p>
          <button type="button" @click="resetForm" class="btn-secondary mt-7">
            {{ langStore.t({ ar: 'إرسال استفسار آخر', en: 'Send Another Request' }) }}
          </button>
        </div>

        <!-- Form -->
        <form v-else @submit.prevent="submitForm" class="space-y-5">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label for="booking-inquiry-field-1" class="field-label">
                {{ langStore.t({ ar: 'الاسم الكامل *', en: 'Full Name *' }) }}
              </label>
              <input id="booking-inquiry-field-1" v-model="form.customerName" required type="text" class="field" :placeholder="langStore.t({ ar: 'مثال: ناصر الصباح', en: 'e.g. Nasser Al-Sabah' })" />
            </div>

            <div>
              <label for="booking-inquiry-field-2" class="field-label">
                {{ langStore.t({ ar: 'رقم الهاتف / الواتساب *', en: 'Phone / WhatsApp *' }) }}
              </label>
              <input id="booking-inquiry-field-2" v-model="form.phone" required type="tel" dir="ltr" class="field" placeholder="+965 22284645" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label for="booking-inquiry-field-3" class="field-label">
                {{ langStore.t({ ar: 'البريد الإلكتروني', en: 'Email' }) }}
              </label>
              <input id="booking-inquiry-field-3" v-model="form.email" type="email" class="field" placeholder="user@example.com" />
            </div>

            <div>
              <label for="booking-inquiry-field-4" class="field-label">
                {{ langStore.t({ ar: 'الوجهة أو البرنامج المطلوب *', en: 'Package / Destination *' }) }}
              </label>
              <select id="booking-inquiry-field-4" v-model="form.packageId" class="field">
                <option v-for="pkg in packagesStore.packages" :key="pkg.slug" :value="pkg.slug">{{ langStore.t(pkg.title) }}</option>
                <option value="">{{ langStore.t({ ar: 'رحلة مخصصة خاصة', en: 'Custom trip' }) }}</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label for="booking-inquiry-field-5" class="field-label">
                {{ langStore.t({ ar: 'عدد المسافرين *', en: 'Travelers Count *' }) }}
              </label>
              <input id="booking-inquiry-field-5" v-model="form.travelersCount" required type="number" min="1" max="50" class="field tabular" />
            </div>

            <div>
              <label for="booking-inquiry-field-6" class="field-label">
                {{ langStore.t({ ar: 'تاريخ السفر المفضل', en: 'Travel Date' }) }}
              </label>
              <input id="booking-inquiry-field-6" v-model="form.travelDate" type="date" class="field" />
            </div>
          </div>

          <div>
            <label for="booking-inquiry-field-7" class="field-label">
              {{ langStore.t({ ar: 'تفاصيل أو طلبات خاصة (تذاكر طيران، فنادق معينة، إلخ)', en: 'Special Requests & Notes' }) }}
            </label>
            <textarea id="booking-inquiry-field-7" v-model="form.notes" rows="4" class="field" :placeholder="langStore.t({ ar: 'اكتب لنا أي رغبات تود إضافتها للبرنامج...', en: 'Add any specific requirements...' })"></textarea>
          </div>

          <div v-if="submitError" role="alert" class="flex items-start gap-2 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-bold">
            <AppIcon name="alert" :size="18" class="mt-px" />
            <span>{{ submitError }}</span>
          </div>
          <button type="submit" :disabled="submitting" class="btn-primary w-full">
            {{ langStore.t({ ar: 'تأكيد وإرسال طلب الحجز', en: 'Submit Booking Request' }) }}
          </button>
        </form>
      </div>

      <div class="hidden lg:block lg:col-span-5 2xl:col-span-4 lg:sticky lg:top-28">
        <div class="relative h-[520px] rounded-3xl overflow-hidden bg-slate-200">
          <img
            src="https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=2000&q=85"
            alt="Custom Travel Inquiries"
            loading="lazy"
            class="absolute inset-0 w-full h-full object-cover ken-burns"
          />
        </div>
      </div>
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
