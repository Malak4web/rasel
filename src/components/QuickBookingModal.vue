<template>
  <div v-if="bookingStore.isModalOpen" v-dialog="bookingStore.closeBookingModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 animate-fadeIn phone-sheet-host">
    <div class="phone-sheet relative w-full max-w-xl max-h-[92vh] overflow-y-auto bg-white rounded-2xl shadow-2xl" @click.stop>
      <!-- Modal Header -->
      <div class="flex items-start justify-between gap-4 px-6 sm:px-7 pt-6 pb-5 border-b border-slate-100">
        <div class="flex items-start gap-3 min-w-0">
          <span class="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600" aria-hidden="true">
            <AppIcon name="plane" :size="20" />
          </span>
          <div class="min-w-0">
            <h3 class="text-xl font-extrabold text-slate-900">
              {{ langStore.t({ ar: 'طلب حجز واستفسار مباشر', en: 'Quick Booking & Travel Inquiry' }) }}
            </h3>
            <p class="mt-1 text-[13px] text-slate-500">
              {{ selectedPackageTitle || langStore.t({ ar: 'فريق رسيل للسياحة سيتواصل معك فوراً لتأكيد التفاصيل', en: 'Our travel team will get in touch immediately to confirm details' }) }}
            </p>
          </div>
        </div>
        <!-- Close Button -->
        <button @click="bookingStore.closeBookingModal" class="-me-2 -mt-1 shrink-0 p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors" :aria-label="langStore.t({ ar: 'إغلاق', en: 'Close' })">
          <AppIcon name="close" :size="20" />
        </button>
      </div>

      <!-- Success Notification -->
      <div v-if="isSubmitted" class="px-6 sm:px-7 py-10 text-center">
        <span class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <AppIcon name="check-circle" :size="32" />
        </span>
        <h4 class="mt-4 text-lg font-extrabold text-slate-900">
          {{ langStore.t({ ar: 'تم استلام طلبك بنجاح!', en: 'Inquiry Received Successfully!' }) }}
        </h4>
        <p class="mt-2 text-sm text-slate-600 leading-relaxed">
          {{ langStore.t({
            ar: `رقم طلبك: ${submittedId} - مستشار السفر سيتواصل معك عبر الواتساب أو الهاتف خلال دقائق.`,
            en: 'Reference #' + submittedId + ' - Our travel consultant will reach out via WhatsApp/Phone shortly.'
          }) }}
        </p>
        <button @click="bookingStore.closeBookingModal(); isSubmitted = false" class="btn-primary btn-sm mt-6">
          {{ langStore.t({ ar: 'حسناً، إغلاق', en: 'Done, Close' }) }}
        </button>
      </div>

      <!-- Form Body -->
      <form v-else @submit.prevent="handleSubmit" class="px-6 sm:px-7 pt-5 pb-6 space-y-4">
        <div>
          <label for="quick-booking-modal-field-1" class="field-label">
            {{ langStore.t({ ar: 'الاسم الكامل *', en: 'Full Name *' }) }}
          </label>
          <input id="quick-booking-modal-field-1" v-model="form.customerName" required type="text" class="field" :placeholder="langStore.t({ ar: 'مثال: مشاري الشمري', en: 'e.g. Meshari Al-Shammari' })" />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label for="quick-booking-modal-field-2" class="field-label">
              {{ langStore.t({ ar: 'رقم الهاتف / الواتساب *', en: 'Phone / WhatsApp *' }) }}
            </label>
            <input id="quick-booking-modal-field-2" v-model="form.phone" required type="tel" dir="ltr" class="field" placeholder="+965 22284645" />
          </div>

          <div>
            <label for="quick-booking-modal-field-3" class="field-label">
              {{ langStore.t({ ar: 'البريد الإلكتروني', en: 'Email Address' }) }}
            </label>
            <input id="quick-booking-modal-field-3" v-model="form.email" type="email" class="field" placeholder="email@example.com" />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label for="quick-booking-modal-field-4" class="field-label">
              {{ langStore.t({ ar: 'البرنامج أو الوجهة *', en: 'Package / Destination *' }) }}
            </label>
            <select v-searchable id="quick-booking-modal-field-4" v-model="form.packageId" class="field">
              <option v-for="pkg in packagesStore.packages" :key="pkg.slug" :value="pkg.slug">{{ langStore.t(pkg.title) }}</option>
              <option value="">{{ langStore.t({ ar: 'تصميم برنامج مخصص آخر', en: 'Customized Itinerary' }) }}</option>
            </select>
          </div>

          <div>
            <label for="quick-booking-modal-field-5" class="field-label">
              {{ langStore.t({ ar: 'عدد المسافرين *', en: 'Travelers Count *' }) }}
            </label>
            <input id="quick-booking-modal-field-5" v-model="form.travelersCount" min="1" max="50" required type="number" class="field tabular" />
          </div>
        </div>

        <div>
          <label for="quick-booking-modal-field-6" class="field-label">
            {{ langStore.t({ ar: 'تاريخ السفر التقريبي', en: 'Preferred Travel Date' }) }}
          </label>
          <input id="quick-booking-modal-field-6" v-model="form.travelDate" type="date" class="field" />
        </div>

        <div>
          <label for="quick-booking-modal-field-7" class="field-label">
            {{ langStore.t({ ar: 'ملاحظات أو رغبات إضافية', en: 'Special Requests' }) }}
          </label>
          <textarea id="quick-booking-modal-field-7" v-model="form.notes" rows="2" class="field resize-y" :placeholder="langStore.t({ ar: 'هل تحتاج حجز طيران؟ غرف متصلة؟ متطلبات خاصة؟', en: 'Need flights? Connecting rooms? Specific requirements?' })"></textarea>
        </div>

        <div v-if="submitError" role="alert" class="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-bold flex items-start gap-2">
          <AppIcon name="alert" :size="17" class="mt-0.5" />
          <span>{{ submitError }}</span>
        </div>
        <button type="submit" :disabled="submitting" class="btn-primary w-full">
          <AppIcon v-if="submitting" name="refresh" :size="17" class="animate-spin" />
          {{ langStore.t({ ar: 'إرسال طلب الحجز الفوري', en: 'Send Instant Booking Request' }) }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useLanguageStore } from '../stores/languageStore'
import { tr } from '../i18n'
import { useBookingStore } from '../stores/bookingStore'
import { usePackagesStore } from '../stores/packagesStore'

import { useNotificationStore } from '../stores/notificationStore'

const langStore = useLanguageStore()
const bookingStore = useBookingStore()
const packagesStore = usePackagesStore()
const notifyStore = useNotificationStore()

const isSubmitted = ref(false)
const submittedId = ref('')

const defaultForm = () => ({
  customerName: '',
  phone: '',
  email: '',
  packageId: '',
  destination: '',
  travelersCount: 2,
  travelDate: '',
  notes: ''
})

const form = ref(defaultForm())

const selectedPackageTitle = computed(() => {
  if (bookingStore.selectedPackage) {
    return langStore.t(bookingStore.selectedPackage.title)
  }
  return null
})

watch(() => bookingStore.selectedPackage, (newPkg) => {
  if (newPkg) {
    form.value.packageId = newPkg.slug || ''
    form.value.destination = newPkg.slug ? '' : langStore.t(newPkg.title)
  } else {
    form.value.packageId = ''
    form.value.destination = ''
  }
})

watch(() => bookingStore.isModalOpen, (open) => {
  if (open) {
    if (!packagesStore.loaded) packagesStore.fetchPackages()
    isSubmitted.value = false
    submitError.value = ''
  } else {
    isSubmitted.value = false
    submitError.value = ''
    form.value = defaultForm()
  }
})

const submitting = ref(false)
const submitError = ref('')

const handleSubmit = async () => {
  if (submitting.value) return
  submitError.value = ''
  submitting.value = true
  const payload = {
    ...form.value,
    destination: form.value.packageId ? '' : (form.value.destination || selectedPackageTitle.value || '')
  }
  const result = await bookingStore.submitInquiry(payload)
  submitting.value = false
  if (!result.success) {
    submitError.value = result.message
    return
  }
  submittedId.value = result.reference
  isSubmitted.value = true
  notifyStore.notify(tr(`تم إرسال طلب الحجز بنجاح! رقم المرجع: ${result.reference}`, `Booking request sent successfully! Reference: ${result.reference}`), 'success')
}
</script>
