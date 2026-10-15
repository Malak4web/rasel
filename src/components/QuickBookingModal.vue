<template>
  <div v-if="bookingStore.isModalOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/30 backdrop-blur-sm animate-fadeIn">
    <div class="relative w-full max-w-lg bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden p-6 sm:p-8" @click.stop>
      <!-- Close Button -->
      <button @click="bookingStore.closeBookingModal" class="absolute top-4 left-4 rtl:left-auto rtl:right-4 p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors">
        ✕
      </button>

      <!-- Modal Header -->
      <div class="text-center pb-6 border-b border-slate-100">
        <div class="inline-flex p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 mb-3 text-2xl shadow-xs">
          ✈️
        </div>
        <h3 class="text-xl font-bold text-slate-900">
          {{ langStore.t({ ar: 'طلب حجز واستفسار مباشر', en: 'Quick Booking & Travel Inquiry' }) }}
        </h3>
        <p class="text-xs text-slate-500 mt-1">
          {{ selectedPackageTitle || langStore.t({ ar: 'فريق رسيل للسياحة سيتواصل معك فوراً لتأكيد التفاصيل', en: 'Our travel team will get in touch immediately to confirm details' }) }}
        </p>
      </div>

      <!-- Success Notification -->
      <div v-if="isSubmitted" class="py-10 text-center space-y-4">
        <div class="w-16 h-16 mx-auto rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-3xl text-emerald-600">
          ✓
        </div>
        <h4 class="text-lg font-bold text-slate-900">
          {{ langStore.t({ ar: 'تم استلام طلبك بنجاح!', en: 'Inquiry Received Successfully!' }) }}
        </h4>
        <p class="text-sm text-slate-600">
          {{ langStore.t({
            ar: 'رقم طلبك: ' + submittedId + ' - مستشار السفر سيتواصل معك عبر الواتساب أو الهاتف خلال دقائق.',
            en: 'Reference #' + submittedId + ' - Our travel consultant will reach out via WhatsApp/Phone shortly.'
          }) }}
        </p>
        <button @click="bookingStore.closeBookingModal(); isSubmitted = false" class="px-6 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-bold text-sm shadow">
          {{ langStore.t({ ar: 'حسناً، إغلاق', en: 'Done, Close' }) }}
        </button>
      </div>

      <!-- Form Body -->
      <form v-else @submit.prevent="handleSubmit" class="space-y-4 pt-6 text-sm">
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1.5">
            {{ langStore.t({ ar: 'الاسم الكامل *', en: 'Full Name *' }) }}
          </label>
          <input v-model="form.customerName" required type="text" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:bg-white transition-colors" :placeholder="langStore.t({ ar: 'مثال: مشاري الشمري', en: 'e.g. Meshari Al-Shammari' })" />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">
              {{ langStore.t({ ar: 'رقم الهاتف / الواتساب *', en: 'Phone / WhatsApp *' }) }}
            </label>
            <input v-model="form.phone" required type="tel" dir="ltr" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:bg-white transition-colors" placeholder="+965 22284645" />
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">
              {{ langStore.t({ ar: 'البريد الإلكتروني', en: 'Email Address' }) }}
            </label>
            <input v-model="form.email" type="email" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:bg-white transition-colors" placeholder="email@example.com" />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">
              {{ langStore.t({ ar: 'البرنامج أو الوجهة *', en: 'Package / Destination *' }) }}
            </label>
            <select v-model="form.destination" required class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white transition-colors">
              <option value="شرم الشيخ - 5 أيام">{{ langStore.t({ ar: 'شرم الشيخ - 5 أيام (الأكثر طلباً)', en: 'Sharm El Sheikh (5 Days)' }) }}</option>
              <option value="إسطنبول والبوسفور - 7 أيام">{{ langStore.t({ ar: 'إسطنبول والبوسفور - 7 أيام', en: 'Istanbul & Bosphorus (7 Days)' }) }}</option>
              <option value="الغردقة - 4 أيام">{{ langStore.t({ ar: 'الغردقة - 4 أيام', en: 'Hurghada Resort (4 Days)' }) }}</option>
              <option value="الأقصر وأسوان كروز">{{ langStore.t({ ar: 'كروز النيل الأقصر وأسوان', en: 'Luxor & Aswan Nile Cruise' }) }}</option>
              <option value="دبي والخليج">{{ langStore.t({ ar: 'دبي - عطلة خليجية', en: 'Dubai - GCC Getaway' }) }}</option>
              <option value="جورجيا وتبليسي">{{ langStore.t({ ar: 'جورجيا - جبال القوقاز', en: 'Georgia - Caucasus Mountains' }) }}</option>
              <option value="طلب رحلة مخصصة">{{ langStore.t({ ar: 'تصميم برنامج مخصص آخر', en: 'Customized Itinerary' }) }}</option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">
              {{ langStore.t({ ar: 'عدد المسافرين *', en: 'Travelers Count *' }) }}
            </label>
            <input v-model="form.travelersCount" min="1" max="50" required type="number" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white transition-colors" />
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1.5">
            {{ langStore.t({ ar: 'تاريخ السفر التقريبي', en: 'Preferred Travel Date' }) }}
          </label>
          <input v-model="form.travelDate" type="date" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white transition-colors" />
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1.5">
            {{ langStore.t({ ar: 'ملاحظات أو رغبات إضافية', en: 'Special Requests' }) }}
          </label>
          <textarea v-model="form.notes" rows="2" class="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:bg-white transition-colors text-xs" :placeholder="langStore.t({ ar: 'هل تحتاج حجز طيران؟ غرف متصلة؟ متطلبات خاصة؟', en: 'Need flights? Connecting rooms? Specific requirements?' })"></textarea>
        </div>

        <button type="submit" class="w-full py-3.5 mt-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-950 font-bold text-sm shadow-md active:scale-[0.99] transition-all">
          {{ langStore.t({ ar: 'إرسال طلب الحجز الفوري', en: 'Send Instant Booking Request' }) }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useLanguageStore } from '../stores/languageStore'
import { useBookingStore } from '../stores/bookingStore'

import { useNotificationStore } from '../stores/notificationStore'

const langStore = useLanguageStore()
const bookingStore = useBookingStore()
const notifyStore = useNotificationStore()

const isSubmitted = ref(false)
const submittedId = ref('')

const form = ref({
  customerName: '',
  phone: '',
  email: '',
  destination: 'شرم الشيخ - 5 أيام',
  travelersCount: 2,
  travelDate: '',
  notes: ''
})

const selectedPackageTitle = computed(() => {
  if (bookingStore.selectedPackage) {
    return langStore.t(bookingStore.selectedPackage.title)
  }
  return null
})

watch(() => bookingStore.selectedPackage, (newPkg) => {
  if (newPkg) {
    form.value.destination = langStore.t(newPkg.title)
  }
})

const handleSubmit = () => {
  const result = bookingStore.submitInquiry(form.value)
  submittedId.value = result.id
  isSubmitted.value = true
  notifyStore.notify(`تم إرسال طلب الحجز بنجاح! رقم المرجع: ${result.id}`, 'success')
}
</script>
