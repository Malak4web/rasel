<template>
  <div class="pb-24">
    <!-- Page header -->
    <section class="bg-slate-50 border-b border-slate-200">
      <div class="wrap py-10 sm:py-14">
        <div class="max-w-3xl">
          <h1 class="text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
            {{ langStore.t({ ar: 'يسعدنا تواصلك وخدمتك على مدار الساعة', en: 'We’re Always Here for You' }) }}
          </h1>
          <p class="mt-1.5 text-slate-500">{{ langStore.t({ ar: 'تواصل مع فريق رسيل على مدار الساعة', en: 'Get in Touch' }) }}</p>
          <p class="mt-5 text-[15px] sm:text-base text-slate-600 leading-relaxed">
            {{ langStore.t({
              ar: 'سواء كنت مسافراً فردياً أو مكتب سياحة شريك، فريقنا جاهز لتقديم كل الدعم والإجابة على استفساراتك.',
              en: 'Whether you are an individual traveler or a B2B travel partner, we are ready to assist you.'
            }) }}
          </p>
        </div>
      </div>
    </section>

    <!-- Contact form beside the contact details and map -->
    <div class="wrap pt-10 sm:pt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
      <!-- Contact Form -->
      <section class="lg:col-span-7 surface shadow-card p-6 sm:p-10">
        <h2 class="text-2xl font-extrabold text-slate-900">{{ langStore.t({ ar: 'أرسل لنا رسالة أو استفسار', en: 'Send Us a Message' }) }}</h2>
        <p class="mt-1.5 text-sm text-slate-500">{{ langStore.t({ ar: 'سنقوم بالرد عليك خلال أقل من 15 دقيقة في أوقات العمل الرسمية.', en: 'We respond in under 15 minutes during business hours.' }) }}</p>

        <div v-if="sentSuccess" class="mt-8 p-6 sm:p-8 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col items-center text-center">
          <span class="h-12 w-12 rounded-full bg-white border border-emerald-200 text-emerald-600 flex items-center justify-center">
            <AppIcon name="check-circle" :size="26" />
          </span>
          <div class="mt-4 text-lg font-extrabold text-slate-900">{{ langStore.t({ ar: 'تم إرسال رسالتك بنجاح!', en: 'Message Sent Successfully!' }) }}</div>
          <p class="mt-1.5 text-sm text-slate-600">{{ langStore.t({ ar: 'شكراً لتواصلك، سيتصل بك فريق رسيل قريباً.', en: 'Thank you for reaching out, we will contact you shortly.' }) }}</p>
          <p class="mt-4 px-3 py-1.5 rounded-lg bg-white border border-emerald-200 text-sm font-bold text-slate-800 tabular" data-testid="contact-reference">{{ langStore.t({ ar: 'رقم المرجع: ', en: 'Reference: ' }) }}{{ reference }}</p>
        </div>

        <form v-else @submit.prevent="submitContact" class="mt-8 space-y-5">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label for="contact-field-1" class="field-label">{{ langStore.t({ ar: 'الاسم *', en: 'Your Name *' }) }}</label>
              <input id="contact-field-1" v-model="contactForm.name" required type="text" class="field" />
            </div>

            <div>
              <label for="contact-field-2" class="field-label">{{ langStore.t({ ar: 'رقم الهاتف *', en: 'Phone Number *' }) }}</label>
              <input id="contact-field-2" v-model="contactForm.phone" required type="tel" dir="ltr" class="field" placeholder="+965 22284645" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label for="contact-field-3" class="field-label">{{ langStore.t({ ar: 'البريد الإلكتروني', en: 'Email' }) }}</label>
              <input id="contact-field-3" v-model="contactForm.email" type="email" class="field" />
            </div>

            <div>
              <label for="contact-field-4" class="field-label">{{ langStore.t({ ar: 'موضوع الرسالة', en: 'Subject' }) }}</label>
              <select id="contact-field-4" v-model="contactForm.subject" class="field">
                <option value="استفسار عن حجز برنامج">{{ langStore.t({ ar: 'استفسار عن حجز برنامج', en: 'Package Booking Inquiry' }) }}</option>
                <option value="انضمام وكيل B2B">{{ langStore.t({ ar: 'انضمام وكيل سياحي B2B', en: 'B2B Partner Join' }) }}</option>
                <option value="طلب رحلة خاصة مخصصة">{{ langStore.t({ ar: 'طلب رحلة خاصة مخصصة', en: 'Custom Itinerary Request' }) }}</option>
                <option value="أخرى">{{ langStore.t({ ar: 'استفسار عام / أخرى', en: 'General Inquiry / Other' }) }}</option>
              </select>
            </div>
          </div>

          <div>
            <label for="contact-field-5" class="field-label">{{ langStore.t({ ar: 'نص الرسالة *', en: 'Message *' }) }}</label>
            <textarea id="contact-field-5" v-model="contactForm.message" required rows="5" class="field"></textarea>
          </div>

          <div v-if="sendError" role="alert" class="flex items-start gap-2 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-bold">
            <AppIcon name="alert" :size="18" class="mt-px" />
            <span>{{ sendError }}</span>
          </div>
          <button type="submit" :disabled="sending" class="btn-primary w-full">
            {{ langStore.t({ ar: 'إرسال الرسالة فورا', en: 'Send Message' }) }}
          </button>
        </form>
      </section>

      <!-- Contact details, map and hours -->
      <aside class="lg:col-span-5 space-y-8">
        <ul class="divide-y divide-slate-200 border-y border-slate-200">
          <li v-reveal class="py-5 flex items-start gap-4">
            <span class="h-11 w-11 shrink-0 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <AppIcon name="phone" :size="20" />
            </span>
            <div class="min-w-0">
              <h3 class="font-bold text-slate-900">{{ langStore.t({ ar: 'الاتصال المباشر والخط الساخن', en: 'Direct Hotline' }) }}</h3>
              <p class="mt-0.5 text-[13px] text-slate-500">{{ langStore.t({ ar: 'خدمة العملاء والحجوزات العاجلة', en: 'Customer care and inquiries' }) }}</p>
              <a :href="'tel:' + companyInfo.phone" dir="ltr" class="mt-2 inline-block text-xl font-extrabold text-amber-600 hover:text-amber-700 transition-colors tabular">
                {{ companyInfo.phone }}
              </a>
            </div>
          </li>

          <li v-reveal="1" class="py-5 flex items-start gap-4">
            <span class="h-11 w-11 shrink-0 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <AppIcon name="whatsapp" :size="20" />
            </span>
            <div class="min-w-0">
              <h3 class="font-bold text-slate-900">{{ langStore.t({ ar: 'محادثة واتساب فورية', en: 'Instant WhatsApp' }) }}</h3>
              <p class="mt-0.5 text-[13px] text-slate-500">{{ langStore.t({ ar: 'تواصل مباشر مع مستشاري السفر', en: 'Chat live with our travel advisors' }) }}</p>
              <a
                :href="'https://wa.me/' + companyInfo.whatsapp.replace('+', '')"
                target="_blank"
                rel="noopener"
                class="btn-secondary btn-sm mt-3"
              >
                <AppIcon name="whatsapp" :size="17" class="text-emerald-600" />
                {{ langStore.t({ ar: 'فتح محادثة واتساب', en: 'Open WhatsApp Chat' }) }}
              </a>
            </div>
          </li>

          <li v-reveal="2" class="py-5 flex items-start gap-4">
            <span class="h-11 w-11 shrink-0 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <AppIcon name="pin" :size="20" />
            </span>
            <div class="min-w-0">
              <h3 class="font-bold text-slate-900">{{ langStore.t({ ar: 'مقر الشركة وفروعنا', en: 'Agency Office & Location' }) }}</h3>
              <p class="mt-0.5 text-[13px] text-slate-500">{{ langStore.t({ ar: 'دولة الكويت - خدمة جميع العملاء والوكلاء', en: 'State of Kuwait' }) }}</p>
              <a :href="'mailto:' + companyInfo.email" class="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-slate-800 hover:text-amber-700 transition-colors break-all">
                <AppIcon name="mail" :size="16" class="text-slate-400" />
                {{ companyInfo.email }}
              </a>
            </div>
          </li>
        </ul>

        <div v-reveal>
          <h2 class="text-lg font-extrabold text-slate-900">{{ langStore.t({ ar: 'موقعنا بدولة الكويت', en: 'Kuwait Headquarters' }) }}</h2>
          <p class="mt-1.5 text-sm text-slate-600 leading-relaxed">
            {{ langStore.t({
              ar: 'يسرنا استقبالكم في مقرنا بدولة الكويت لترتيب كافة حجوزاتكم وبرامج السفر العائلية وشهر العسل والرحلات الجماعية.',
              en: 'We welcome you at our Kuwait headquarters to arrange all your family holidays, honeymoon packages, and group tours.'
            }) }}
          </p>

          <!-- Clean Map Embed -->
          <div class="relative mt-4 h-64 2xl:h-80 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
            <!-- Fallback under the embed: visible whenever the map is blocked or still loading -->
            <a
              :href="mapsUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="map-fallback absolute inset-0 flex flex-col items-center justify-center gap-3 text-center px-6"
            >
              <span class="h-12 w-12 rounded-full bg-white shadow-card flex items-center justify-center text-amber-600">
                <AppIcon name="pin" :size="24" />
              </span>
              <span class="font-bold text-slate-900">{{ langStore.t({ ar: 'دولة الكويت - خدمة جميع العملاء والوكلاء', en: 'State of Kuwait' }) }}</span>
              <span class="link-arrow">
                {{ langStore.t({ ar: 'فتح الموقع في خرائط جوجل', en: 'Open in Google Maps' }) }}
                <AppIcon name="external" :size="15" />
              </span>
            </a>
            <iframe
              class="relative"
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

        <div class="flex items-start gap-3 p-5 rounded-2xl bg-slate-50 border border-slate-200 text-sm">
          <AppIcon name="clock" :size="20" class="text-amber-600 mt-0.5" />
          <div class="space-y-1">
            <div class="text-slate-500">{{ langStore.t({ ar: 'ساعات العمل:', en: 'Working Hours:' }) }}</div>
            <div class="text-slate-900 font-bold">{{ langStore.t({ ar: 'السبت - الخميس: 9:00 ص إلى 10:00 م', en: 'Sat - Thu: 9:00 AM to 10:00 PM' }) }}</div>
            <div class="text-amber-700 font-bold">{{ langStore.t({ ar: 'خدمة الطوارئ والواتساب: 24/7 طوال الأسبوع', en: 'Emergency & WhatsApp: 24/7 Always Open' }) }}</div>
          </div>
        </div>
      </aside>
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

// Same place as the embedded map (Kuwait City)
const mapsUrl = 'https://www.google.com/maps/search/?api=1&query=Kuwait+City'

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

<style scoped>
/* A drawn map grid behind the fallback pin */
.map-fallback {
  background-image: linear-gradient(rgba(15, 23, 42, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(15, 23, 42, 0.05) 1px, transparent 1px);
  background-size: 28px 28px;
}
</style>
