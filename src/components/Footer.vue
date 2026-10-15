<template>
  <footer class="bg-slate-100/90 border-t border-slate-200 pt-16 pb-10 text-slate-600 text-sm">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-200">
        <!-- Col 1: Brand & Slogan -->
        <div class="lg:col-span-2 space-y-4">
          <div>
            <div class="inline-flex h-16 px-4 py-2 rounded-2xl bg-slate-950 border border-slate-800 shadow-md items-center justify-center">
              <img src="/logo.png" alt="Raseel Travels" class="h-12 w-auto object-contain filter drop-shadow" />
            </div>
          </div>

          <p class="text-sm leading-relaxed text-slate-600 max-w-md">
            {{ langStore.t({
              ar: 'في شركة رسيل للسياحة والسفر، نؤمن أن السفر ليس مجرد تذكرة، بل تجربة متكاملة تبدأ من أول اتصال وتنتهي بعودة مليئة بأجمل الذكريات. نوفر باقات سياحية راقية وبوابة حجز B2B للشركاء والوكلاء.',
              en: 'At Raseel Travels and Tours, we believe travel is more than just a ticket — it’s an experience that starts from your first call and ends with a memorable return home.'
            }) }}
          </p>

          <div class="pt-2 flex flex-wrap gap-2 text-xs">
            <span class="px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-700 font-semibold shadow-sm">✨ {{ companyInfo.experienceYears }} {{ langStore.t({ ar: 'خبرة سياحية', en: 'Years Experience' }) }}</span>
            <span class="px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-700 font-semibold shadow-sm">👥 {{ companyInfo.clientsCount }} {{ langStore.t({ ar: 'عميل سعيد', en: 'Happy Clients' }) }}</span>
            <span class="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold shadow-sm">🛡️ {{ langStore.t({ ar: 'وكالة معتمدة ومرخصة', en: 'Certified Agency' }) }}</span>
          </div>
        </div>

        <!-- Col 2: Quick Links -->
        <div class="space-y-3">
          <div class="font-bold text-slate-900 text-base tracking-wide">{{ langStore.t({ ar: 'صفحات الموقع', en: 'Quick Links' }) }}</div>
          <ul class="space-y-2.5 text-xs font-medium">
            <li><router-link to="/" class="hover:text-amber-700 transition-colors">{{ langStore.t({ ar: 'الصفحة الرئيسية', en: 'Home' }) }}</router-link></li>
            <li><router-link to="/about" class="hover:text-amber-700 transition-colors">{{ langStore.t({ ar: 'من نحن وقصتنا', en: 'About Us' }) }}</router-link></li>
            <li><router-link to="/packages" class="hover:text-amber-700 transition-colors">{{ langStore.t({ ar: 'البرامج السياحية', en: 'Tour Packages' }) }}</router-link></li>
            <li><router-link to="/destinations" class="hover:text-amber-700 transition-colors">{{ langStore.t({ ar: 'الوجهات السياحية', en: 'Destinations' }) }}</router-link></li>
            <li><router-link to="/offers" class="hover:text-amber-700 transition-colors">{{ langStore.t({ ar: 'العروض الخاصة', en: 'Special Offers' }) }}</router-link></li>
            <li><router-link to="/reviews" class="hover:text-amber-700 transition-colors">{{ langStore.t({ ar: 'آراء وتقييمات العملاء', en: 'Client Reviews' }) }}</router-link></li>
          </ul>
        </div>

        <!-- Col 3: Information & Portals -->
        <div class="space-y-3">
          <div class="font-bold text-slate-900 text-base tracking-wide">{{ langStore.t({ ar: 'الخدمات والبوابات', en: 'Services & Portals' }) }}</div>
          <ul class="space-y-2.5 text-xs font-medium">
            <li><router-link to="/b2b" class="text-amber-700 hover:text-amber-800 font-bold transition-colors">💼 {{ langStore.t({ ar: 'بوابة حجز الوكلاء B2B', en: 'B2B Partner Portal' }) }}</router-link></li>
            <li><router-link to="/b2b/register" class="hover:text-amber-700 transition-colors">{{ langStore.t({ ar: 'تسجيل وكالة سياحية جديدة', en: 'Agent Registration' }) }}</router-link></li>
            <li><router-link to="/admin" class="text-indigo-700 hover:text-indigo-800 font-bold transition-colors">📊 {{ langStore.t({ ar: 'لوحة الإدارة والإحصائيات', en: 'Admin Analytics' }) }}</router-link></li>
            <li><router-link to="/blog" class="hover:text-amber-700 transition-colors">{{ langStore.t({ ar: 'المدونة وأدلة السفر', en: 'Travel Blog' }) }}</router-link></li>
            <li><router-link to="/faq" class="hover:text-amber-700 transition-colors">{{ langStore.t({ ar: 'الأسئلة الشائعة', en: 'FAQs' }) }}</router-link></li>
            <li><router-link to="/policies" class="hover:text-amber-700 transition-colors">{{ langStore.t({ ar: 'سياسة الإلغاء والاسترداد', en: 'Cancellation Policy' }) }}</router-link></li>
          </ul>
        </div>

        <!-- Col 4: Contact & Social -->
        <div class="space-y-3">
          <div class="font-bold text-slate-900 text-base tracking-wide">{{ langStore.t({ ar: 'تواصل معنا في الكويت', en: 'Contact in Kuwait' }) }}</div>
          <div class="space-y-2 text-xs">
            <div class="flex items-start gap-2">
              <span class="text-amber-600 mt-0.5">📞</span>
              <div>
                <div class="text-slate-900 font-bold text-sm" dir="ltr">{{ companyInfo.phone }}</div>
                <div class="text-[11px] text-slate-500">{{ langStore.t({ ar: 'اتصال وواتساب مباشر', en: 'Call & WhatsApp' }) }}</div>
              </div>
            </div>

            <div class="flex items-start gap-2">
              <span class="text-amber-600 mt-0.5">✉️</span>
              <div class="text-slate-800 font-medium">{{ companyInfo.email }}</div>
            </div>

            <div class="flex items-start gap-2">
              <span class="text-amber-600 mt-0.5">📍</span>
              <div class="text-slate-800 font-medium">{{ langStore.t({ ar: 'دولة الكويت - خدمة جميع العملاء والوكلاء', en: 'State of Kuwait' }) }}</div>
            </div>

            <div class="pt-2 flex items-center gap-3">
              <a :href="companyInfo.instagramUrl" target="_blank" rel="noopener noreferrer" aria-label="Instagram" class="w-9 h-9 rounded-xl bg-white border border-slate-200 shadow-sm flex items-center justify-center text-slate-700 hover:text-amber-600 hover:border-amber-400 transition-all">
                <span aria-hidden="true">📸</span>
              </a>
              <a :href="'https://wa.me/' + companyInfo.whatsapp.replace('+', '')" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" class="w-9 h-9 rounded-xl bg-emerald-500 text-white shadow-sm flex items-center justify-center hover:bg-emerald-600 transition-all">
                <span aria-hidden="true">💬</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      <!-- Bottom Bar -->
      <div class="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <div>
          {{ langStore.t({
            ar: 'جميع الحقوق محفوظة © 2026 شركة رسيل للسياحة والسفر (Raseel Travels & Tourism) - الكويت.',
            en: 'Copyright © 2026 Raseel Travel & Tourism. All Rights Reserved.'
          }) }}
        </div>
        <div class="flex items-center gap-6 font-medium">
          <router-link to="/policies" class="hover:text-amber-700 transition-colors">{{ langStore.t({ ar: 'الشروط والأحكام', en: 'Terms & Conditions' }) }}</router-link>
          <router-link to="/policies" class="hover:text-amber-700 transition-colors">{{ langStore.t({ ar: 'سياسة الخصوصية', en: 'Privacy Policy' }) }}</router-link>
          <router-link to="/policies" class="hover:text-amber-700 transition-colors">{{ langStore.t({ ar: 'سياسة الاسترداد', en: 'Refund Policy' }) }}</router-link>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { useLanguageStore } from '../stores/languageStore'
import { companyInfo } from '../data/travelData'

const langStore = useLanguageStore()
</script>
