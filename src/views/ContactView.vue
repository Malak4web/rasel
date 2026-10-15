<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
    <!-- Page Header Banner with High-Res Travel Photography -->
    <div class="relative rounded-3xl overflow-hidden py-16 px-6 sm:px-12 text-center shadow-xl border border-slate-800">
      <div class="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=2000&q=85"
          alt="Contact Raseel Travels"
          class="w-full h-full object-cover object-center"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/65 to-slate-950/40"></div>
      </div>

      <div class="relative z-10 max-w-3xl mx-auto space-y-4">
        <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400 text-slate-950 text-xs font-black shadow-lg">
          📍 {{ langStore.t({ ar: 'تواصل مع فريق رسيل على مدار الساعة', en: 'Get in Touch' }) }}
        </div>
        <h1 class="text-3xl sm:text-5xl font-black text-white tracking-tight drop-shadow-md">
          {{ langStore.t({ ar: 'يسعدنا تواصلك وخدمتك على مدار الساعة', en: 'We’re Always Here for You' }) }}
        </h1>
        <p class="text-sm sm:text-base text-slate-200 font-medium max-w-2xl mx-auto leading-relaxed drop-shadow-sm">
          {{ langStore.t({
            ar: 'سواء كنت مسافراً فردياً أو مكتب سياحة شريك، فريقنا جاهز لتقديم كل الدعم والإجابة على استفساراتك.',
            en: 'Whether you are an individual traveler or a B2B travel partner, we are ready to assist you.'
          }) }}
        </p>
      </div>
    </div>

    <!-- Contact Info Cards -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div class="bg-white p-7 rounded-3xl border border-slate-200 text-center space-y-3 shadow-sm hover:shadow-md transition-shadow">
        <div class="w-14 h-14 mx-auto rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center text-2xl border border-amber-200">
          📞
        </div>
        <h3 class="font-bold text-slate-900 text-base">{{ langStore.t({ ar: 'الاتصال المباشر والخط الساخن', en: 'Direct Hotline' }) }}</h3>
        <p class="text-xs text-slate-500 font-medium">{{ langStore.t({ ar: 'خدمة العملاء والحجوزات العاجلة', en: 'Customer care and inquiries' }) }}</p>
        <div class="pt-2">
          <a :href="'tel:' + companyInfo.phone" dir="ltr" class="font-black text-xl text-amber-600 hover:underline">
            {{ companyInfo.phone }}
          </a>
        </div>
      </div>

      <div class="bg-white p-7 rounded-3xl border border-slate-200 text-center space-y-3 shadow-sm hover:shadow-md transition-shadow">
        <div class="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-2xl border border-emerald-200">
          💬
        </div>
        <h3 class="font-bold text-slate-900 text-base">{{ langStore.t({ ar: 'محادثة واتساب فورية', en: 'Instant WhatsApp' }) }}</h3>
        <p class="text-xs text-slate-500 font-medium">{{ langStore.t({ ar: 'تواصل مباشر مع مستشاري السفر', en: 'Chat live with our travel advisors' }) }}</p>
        <div class="pt-2">
          <a
            :href="'https://wa.me/' + companyInfo.whatsapp.replace('+', '')"
            target="_blank"
            class="inline-block px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs shadow transition-all"
          >
            {{ langStore.t({ ar: 'فتح محادثة واتساب', en: 'Open WhatsApp Chat' }) }}
          </a>
        </div>
      </div>

      <div class="bg-white p-7 rounded-3xl border border-slate-200 text-center space-y-3 shadow-sm hover:shadow-md transition-shadow">
        <div class="w-14 h-14 mx-auto rounded-2xl bg-indigo-50 text-indigo-700 flex items-center justify-center text-2xl border border-indigo-200">
          📍
        </div>
        <h3 class="font-bold text-slate-900 text-base">{{ langStore.t({ ar: 'مقر الشركة وفروعنا', en: 'Agency Office & Location' }) }}</h3>
        <p class="text-xs text-slate-500 font-medium">{{ langStore.t({ ar: 'دولة الكويت - خدمة جميع العملاء والوكلاء', en: 'State of Kuwait' }) }}</p>
        <div class="pt-2 text-xs font-bold text-slate-800">
          {{ companyInfo.email }}
        </div>
      </div>
    </div>

    <!-- Contact Form & Kuwait Map Layout -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-10">
      <!-- Contact Form -->
      <div class="lg:col-span-7 bg-white p-8 sm:p-10 rounded-3xl border border-slate-200 shadow-md space-y-6">
        <div>
          <h2 class="text-2xl font-bold text-slate-900">{{ langStore.t({ ar: 'أرسل لنا رسالة أو استفسار', en: 'Send Us a Message' }) }}</h2>
          <p class="text-xs text-slate-500 mt-1 font-medium">{{ langStore.t({ ar: 'سنقوم بالرد عليك خلال أقل من 15 دقيقة في أوقات العمل الرسمية.', en: 'We respond in under 15 minutes during business hours.' }) }}</p>
        </div>

        <div v-if="sentSuccess" class="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
          <div class="text-2xl text-emerald-600">✓</div>
          <div class="font-bold text-slate-900">{{ langStore.t({ ar: 'تم إرسال رسالتك بنجاح!', en: 'Message Sent Successfully!' }) }}</div>
          <p class="text-xs text-slate-600 font-medium">{{ langStore.t({ ar: 'شكراً لتواصلك، سيتصل بك فريق رسيل قريباً.', en: 'Thank you for reaching out, we will contact you shortly.' }) }}</p>
          <p class="text-xs font-mono text-slate-800" data-testid="contact-reference">{{ langStore.t({ ar: 'رقم المرجع: ', en: 'Reference: ' }) }}{{ reference }}</p>
        </div>

        <form v-else @submit.prevent="submitContact" class="space-y-4 text-sm">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label for="contact-field-1" class="block text-xs font-bold text-slate-700 mb-1.5">{{ langStore.t({ ar: 'الاسم *', en: 'Your Name *' }) }}</label>
              <input id="contact-field-1" v-model="contactForm.name" required type="text" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white text-xs" />
            </div>

            <div>
              <label for="contact-field-2" class="block text-xs font-bold text-slate-700 mb-1.5">{{ langStore.t({ ar: 'رقم الهاتف *', en: 'Phone Number *' }) }}</label>
              <input id="contact-field-2" v-model="contactForm.phone" required type="tel" dir="ltr" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white text-xs" placeholder="+965 22284645" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label for="contact-field-3" class="block text-xs font-bold text-slate-700 mb-1.5">{{ langStore.t({ ar: 'البريد الإلكتروني', en: 'Email' }) }}</label>
              <input id="contact-field-3" v-model="contactForm.email" type="email" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white text-xs" />
            </div>

            <div>
              <label for="contact-field-4" class="block text-xs font-bold text-slate-700 mb-1.5">{{ langStore.t({ ar: 'موضوع الرسالة', en: 'Subject' }) }}</label>
              <select id="contact-field-4" v-model="contactForm.subject" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white text-xs">
                <option value="استفسار عن حجز برنامج">{{ langStore.t({ ar: 'استفسار عن حجز برنامج', en: 'Package Booking Inquiry' }) }}</option>
                <option value="انضمام وكيل B2B">{{ langStore.t({ ar: 'انضمام وكيل سياحي B2B', en: 'B2B Partner Join' }) }}</option>
                <option value="طلب رحلة خاصة مخصصة">{{ langStore.t({ ar: 'طلب رحلة خاصة مخصصة', en: 'Custom Itinerary Request' }) }}</option>
                <option value="أخرى">{{ langStore.t({ ar: 'استفسار عام / أخرى', en: 'General Inquiry / Other' }) }}</option>
              </select>
            </div>
          </div>

          <div>
            <label for="contact-field-5" class="block text-xs font-bold text-slate-700 mb-1.5">{{ langStore.t({ ar: 'نص الرسالة *', en: 'Message *' }) }}</label>
            <textarea id="contact-field-5" v-model="contactForm.message" required rows="4" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white text-xs"></textarea>
          </div>

          <div v-if="sendError" role="alert" class="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">{{ sendError }}</div>
          <button type="submit" :disabled="sending" class="w-full disabled:opacity-60 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs transition-all shadow-md">
            {{ langStore.t({ ar: 'إرسال الرسالة فورا', en: 'Send Message' }) }}
          </button>
        </form>
      </div>

      <!-- Map & Kuwait Location Card -->
      <div class="lg:col-span-5 bg-white p-8 sm:p-10 rounded-3xl border border-slate-200 shadow-md space-y-6 flex flex-col justify-between">
        <div class="space-y-4">
          <div class="font-bold text-slate-900 text-lg flex items-center gap-2">
            <span>🇰🇼</span>
            <span>{{ langStore.t({ ar: 'موقعنا بدولة الكويت', en: 'Kuwait Headquarters' }) }}</span>
          </div>

          <p class="text-xs text-slate-600 leading-relaxed font-medium">
            {{ langStore.t({
              ar: 'يسرنا استقبالكم في مقرنا بدولة الكويت لترتيب كافة حجوزاتكم وبرامج السفر العائلية وشهر العسل والرحلات الجماعية.',
              en: 'We welcome you at our Kuwait headquarters to arrange all your family holidays, honeymoon packages, and group tours.'
            }) }}
          </p>

          <!-- Clean Map Embed -->
          <div class="h-60 rounded-2xl overflow-hidden border border-slate-200 shadow-sm relative">
            <iframe
              :title="langStore.t({ ar: 'موقع شركة رسيل على الخريطة', en: 'Raseel Travels location on the map' })"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d111244.64694936353!2d47.90481284897095!3d29.375858999999995!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3fcf9c83ce45d983%3A0x6d9f826071efdb2b!2sKuwait%20City!5e0!3m2!1sen!2skw!4v1700000000000!5m2!1sen!2skw"
              width="100%"
              height="100%"
              style="border:0;"
              allowfullscreen=""
              loading="lazy"
            ></iframe>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-amber-50/60 border border-amber-200 text-xs space-y-1.5 font-medium">
          <div class="text-slate-600">⏱️ {{ langStore.t({ ar: 'ساعات العمل:', en: 'Working Hours:' }) }}</div>
          <div class="text-slate-900 font-bold">{{ langStore.t({ ar: 'السبت - الخميس: 9:00 ص إلى 10:00 م', en: 'Sat - Thu: 9:00 AM to 10:00 PM' }) }}</div>
          <div class="text-amber-700 font-extrabold">{{ langStore.t({ ar: 'خدمة الطوارئ والواتساب: 24/7 طوال الأسبوع', en: 'Emergency & WhatsApp: 24/7 Always Open' }) }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useLanguageStore } from '../stores/languageStore'
import { tr } from '../i18n'
import { useBookingStore } from '../stores/bookingStore'
import { useNotificationStore } from '../stores/notificationStore'
import { companyInfo } from '../data/travelData'

const langStore = useLanguageStore()
const bookingStore = useBookingStore()
const notifyStore = useNotificationStore()
const sentSuccess = ref(false)

const contactForm = ref({
  name: '',
  phone: '',
  email: '',
  subject: 'استفسار عن حجز برنامج',
  message: ''
})

const sending = ref(false)
const sendError = ref('')
const reference = ref('')

// "Contact us" goes to /contact-messages, not into the bookings list.
const submitContact = async () => {
  if (sending.value) return
  sendError.value = ''
  sending.value = true
  const result = await bookingStore.sendContactMessage({
    name: contactForm.value.name,
    phone: contactForm.value.phone,
    email: contactForm.value.email,
    subject: contactForm.value.subject,
    message: contactForm.value.message || contactForm.value.subject
  })
  sending.value = false
  if (!result.success) {
    sendError.value = result.message
    return
  }
  reference.value = result.reference
  notifyStore.notify(tr(`تم إرسال رسالتك بنجاح! رقم المرجع: ${result.reference}`, `Your message was sent successfully! Reference: ${result.reference}`), 'success')
  sentSuccess.value = true
}
</script>
