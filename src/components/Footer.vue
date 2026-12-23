<template>
  <footer class="bg-slate-900 text-slate-300 text-sm">
    <div class="wrap pt-10 md:pt-16 pb-8">
      <div class="grid grid-cols-2 lg:grid-cols-12 gap-x-6 gap-y-9 md:gap-10 pb-10 md:pb-12 border-b border-slate-800">
        <!-- Brand -->
        <div class="col-span-2 md:col-span-1 lg:col-span-5 space-y-5">
          <img src="/logo.webp" alt="Raseel Travels" width="123" height="48" loading="lazy" decoding="async" class="h-12 w-auto object-contain" />
          <p class="text-[15px] leading-relaxed text-slate-400 max-w-md">
            {{ langStore.t({
              ar: 'في شركة رسيل للسياحة والسفر، نؤمن أن السفر ليس مجرد تذكرة، بل تجربة متكاملة تبدأ من أول اتصال وتنتهي بعودة مليئة بأجمل الذكريات. نوفر باقات سياحية راقية وبوابة حجز B2B للشركاء والوكلاء.',
              en: 'At Raseel Travels and Tours, we believe travel is more than just a ticket — it’s an experience that starts from your first call and ends with a memorable return home.'
            }) }}
          </p>
          <ul class="flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-slate-300">
            <li class="flex items-center gap-1.5"><AppIcon name="calendar" :size="16" class="text-gold" /> {{ companyInfo.experienceYears }} {{ langStore.t({ ar: 'خبرة سياحية', en: 'Years Experience' }) }}</li>
            <li class="flex items-center gap-1.5"><AppIcon name="users" :size="16" class="text-gold" /> {{ companyInfo.clientsCount }} {{ langStore.t({ ar: 'عميل سعيد', en: 'Happy Clients' }) }}</li>
            <li class="flex items-center gap-1.5"><AppIcon name="shield" :size="16" class="text-gold" /> {{ langStore.t({ ar: 'وكالة معتمدة ومرخصة', en: 'Certified Agency' }) }}</li>
          </ul>
        </div>

        <!-- Quick links -->
        <div class="lg:col-span-2 space-y-4">
          <h2 class="text-[15px] font-bold text-white">{{ langStore.t({ ar: 'صفحات الموقع', en: 'Quick Links' }) }}</h2>
          <ul class="space-y-2.5">
            <li><router-link to="/" class="footer-link">{{ langStore.t({ ar: 'الصفحة الرئيسية', en: 'Home' }) }}</router-link></li>
            <li><router-link to="/about" class="footer-link">{{ langStore.t({ ar: 'من نحن وقصتنا', en: 'About Us' }) }}</router-link></li>
            <li><router-link to="/packages" class="footer-link">{{ langStore.t({ ar: 'البرامج السياحية', en: 'Tour Packages' }) }}</router-link></li>
            <li><router-link to="/destinations" class="footer-link">{{ langStore.t({ ar: 'الوجهات السياحية', en: 'Destinations' }) }}</router-link></li>
            <li><router-link to="/offers" class="footer-link">{{ langStore.t({ ar: 'العروض الخاصة', en: 'Special Offers' }) }}</router-link></li>
            <li><router-link to="/reviews" class="footer-link">{{ langStore.t({ ar: 'آراء وتقييمات العملاء', en: 'Client Reviews' }) }}</router-link></li>
          </ul>
        </div>

        <!-- Services -->
        <div class="lg:col-span-2 space-y-4">
          <h2 class="text-[15px] font-bold text-white">{{ langStore.t({ ar: 'الخدمات والبوابات', en: 'Services & Portals' }) }}</h2>
          <ul class="space-y-2.5">
            <li><router-link to="/b2b" class="footer-link !text-gold">{{ langStore.t({ ar: 'بوابة حجز الوكلاء B2B', en: 'B2B Partner Portal' }) }}</router-link></li>
            <li><router-link to="/b2b/register" class="footer-link">{{ langStore.t({ ar: 'تسجيل وكالة سياحية جديدة', en: 'Agent Registration' }) }}</router-link></li>
            <li><router-link to="/admin" class="footer-link">{{ langStore.t({ ar: 'لوحة الإدارة والإحصائيات', en: 'Admin Analytics' }) }}</router-link></li>
            <li><router-link to="/blog" class="footer-link">{{ langStore.t({ ar: 'المدونة وأدلة السفر', en: 'Travel Blog' }) }}</router-link></li>
            <li><router-link to="/faq" class="footer-link">{{ langStore.t({ ar: 'الأسئلة الشائعة', en: 'FAQs' }) }}</router-link></li>
            <li><router-link to="/policies?tab=cancellation" class="footer-link">{{ langStore.t({ ar: 'سياسة الإلغاء والاسترداد', en: 'Cancellation Policy' }) }}</router-link></li>
          </ul>
        </div>

        <!-- Contact -->
        <div class="col-span-2 md:col-span-1 lg:col-span-3 space-y-4">
          <h2 class="text-[15px] font-bold text-white">{{ langStore.t({ ar: 'تواصل معنا في الكويت', en: 'Contact in Kuwait' }) }}</h2>
          <a :href="'tel:' + companyInfo.phone" class="flex items-start gap-3 group">
            <AppIcon name="phone" :size="18" class="mt-0.5 text-gold" />
            <span>
              <span class="block text-base font-bold text-white tabular group-hover:text-gold transition-colors" dir="ltr">{{ companyInfo.phone }}</span>
              <span class="block text-[13px] text-slate-400">{{ langStore.t({ ar: 'اتصال وواتساب مباشر', en: 'Call & WhatsApp' }) }}</span>
            </span>
          </a>
          <a :href="'mailto:' + companyInfo.email" class="flex items-center gap-3 hover:text-white transition-colors">
            <AppIcon name="mail" :size="18" class="text-gold" />
            <span dir="ltr">{{ companyInfo.email }}</span>
          </a>
          <a
            :href="companyInfo.mapsUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="flex items-start gap-3 hover:text-white transition-colors"
          >
            <AppIcon name="pin" :size="18" class="mt-0.5 shrink-0 text-gold" />
            <span class="leading-relaxed">{{ langStore.t(companyInfo.address) }}</span>
          </a>
          <div class="flex items-center gap-3 pt-2">
            <a :href="companyInfo.instagramUrl" target="_blank" rel="noopener noreferrer" aria-label="Instagram" class="h-10 w-10 flex items-center justify-center rounded-xl bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white transition-colors">
              <AppIcon name="instagram" :size="19" />
            </a>
            <a :href="'https://wa.me/' + companyInfo.whatsapp.replace('+', '')" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" class="h-10 w-10 flex items-center justify-center rounded-xl bg-emerald-600 text-white hover:bg-emerald-500 transition-colors">
              <AppIcon name="whatsapp" :size="19" />
            </a>
          </div>
        </div>
      </div>

      <div class="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-[13px] text-slate-500">
        <div class="text-center md:text-start">
          {{ langStore.t({
            ar: 'جميع الحقوق محفوظة © 2026 شركة رسيل للسياحة والسفر (Raseel Travels & Tourism) - الكويت.',
            en: 'Copyright © 2026 Raseel Travel & Tourism. All Rights Reserved.'
          }) }}
        </div>
        <div class="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          <router-link to="/policies?tab=terms" class="footer-link">{{ langStore.t({ ar: 'الشروط والأحكام', en: 'Terms & Conditions' }) }}</router-link>
          <router-link to="/policies?tab=privacy" class="footer-link">{{ langStore.t({ ar: 'سياسة الخصوصية', en: 'Privacy Policy' }) }}</router-link>
          <router-link to="/policies?tab=cancellation" class="footer-link">{{ langStore.t({ ar: 'سياسة الاسترداد', en: 'Refund Policy' }) }}</router-link>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { useLanguageStore } from '../stores/languageStore'
import { companyInfo } from '../data/companyInfo'

const langStore = useLanguageStore()
</script>

<style scoped>
.footer-link {
  color: #CBD5E1;
  transition: color 0.15s ease;
}
.footer-link:hover {
  color: #FFFFFF;
}
</style>
