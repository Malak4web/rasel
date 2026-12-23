<template>
  <!-- Phone navigation, app style: a bottom tab bar with the four main places and a raised gold
       "book" action in the middle; "More" opens a bottom sheet with every other page, the account,
       the language and direct contact. Shown below md only (tablets and desktops keep the top bar). -->
  <nav
    v-if="!hidden"
    class="tabbar md:hidden fixed inset-x-0 bottom-0 z-40 bg-white/95 border-t border-slate-200"
    :aria-label="langStore.t({ ar: 'التنقل السريع', en: 'Quick navigation' })"
  >
    <ul class="grid grid-cols-5 h-16 px-1">
      <li v-for="tab in startTabs" :key="tab.to">
        <router-link :to="tab.to" class="tab" :class="isActive(tab) ? 'is-active' : ''" :aria-current="isActive(tab) ? 'page' : undefined">
          <span class="tab-icon"><AppIcon :name="tab.icon" :size="22" /></span>
          <span class="tab-label">{{ langStore.t(tab.label) }}</span>
        </router-link>
      </li>
      <li>
        <button type="button" class="tab" @click="bookingStore.openBookingModal()">
          <span class="tab-book"><AppIcon name="plane" :size="24" /></span>
          <span class="tab-label">{{ langStore.t({ ar: 'احجز', en: 'Book' }) }}</span>
        </button>
      </li>
      <li v-for="tab in endTabs" :key="tab.to">
        <router-link :to="tab.to" class="tab" :class="isActive(tab) ? 'is-active' : ''" :aria-current="isActive(tab) ? 'page' : undefined">
          <span class="tab-icon"><AppIcon :name="tab.icon" :size="22" /></span>
          <span class="tab-label">{{ langStore.t(tab.label) }}</span>
        </router-link>
      </li>
      <li>
        <button type="button" class="tab" :class="moreOpen || moreActive ? 'is-active' : ''" :aria-expanded="moreOpen" aria-controls="more-sheet" @click="moreOpen = true">
          <span class="tab-icon"><AppIcon name="grid" :size="22" /></span>
          <span class="tab-label">{{ langStore.t({ ar: 'المزيد', en: 'More' }) }}</span>
        </button>
      </li>
    </ul>
  </nav>

  <!-- "More" bottom sheet -->
  <div v-if="moreOpen" v-dialog="closeMore" class="md:hidden fixed inset-0 z-50 flex items-end bg-slate-900/50 animate-fadeIn" @click="closeMore">
    <div id="more-sheet" class="sheet w-full max-h-[88vh] overflow-y-auto bg-white rounded-t-3xl" @click.stop>
      <div class="sticky top-0 bg-white pt-2.5 pb-3 px-5 flex items-center justify-between border-b border-slate-100">
        <span class="absolute top-2 left-1/2 -translate-x-1/2 h-1 w-10 rounded-full bg-slate-200" aria-hidden="true"></span>
        <h2 class="pt-3 text-lg font-extrabold text-slate-900">{{ langStore.t({ ar: 'المزيد', en: 'More' }) }}</h2>
        <button type="button" class="mt-2 h-10 w-10 -me-2 flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100" :aria-label="langStore.t({ ar: 'إغلاق', en: 'Close' })" @click="closeMore">
          <AppIcon name="close" :size="20" />
        </button>
      </div>

      <div class="px-5 pt-4 pb-6 space-y-5">
        <!-- Pages -->
        <ul class="grid grid-cols-3 gap-2.5">
          <li v-for="link in moreLinks" :key="link.to">
            <router-link :to="link.to" class="more-tile" active-class="is-active" @click="closeMore">
              <span class="more-tile-icon"><AppIcon :name="link.icon" :size="22" /></span>
              <span class="text-[13px] font-bold leading-tight text-center">{{ langStore.t(link.label) }}</span>
            </router-link>
          </li>
        </ul>

        <!-- Account -->
        <div class="rounded-2xl border border-slate-200 divide-y divide-slate-100">
          <template v-if="authStore.isLoggedIn">
            <router-link :to="authStore.isCustomer ? '/customer/dashboard' : '/admin'" class="more-row" @click="closeMore">
              <AppIcon name="user" :size="20" class="text-amber-600" />
              <span class="flex-1 min-w-0">
                <span class="block font-bold text-slate-900 truncate">{{ authStore.currentUser?.name }}</span>
                <span class="block text-[13px] text-slate-500">{{ authStore.isCustomer ? langStore.t({ ar: 'لوحة حسابي', en: 'My Portal' }) : langStore.t({ ar: 'لوحة الإدارة', en: 'Admin ERP' }) }}</span>
              </span>
              <AppIcon name="chevron" :size="18" flip class="text-slate-300" />
            </router-link>
            <button type="button" class="more-row w-full text-red-600" @click="handleLogout">
              <AppIcon name="logout" :size="20" />
              <span class="flex-1 text-start font-bold">{{ langStore.t({ ar: 'تسجيل الخروج', en: 'Sign out' }) }}</span>
            </button>
          </template>
          <router-link v-else to="/login" class="more-row" @click="closeMore">
            <AppIcon name="user" :size="20" class="text-amber-600" />
            <span class="flex-1 font-bold text-slate-900">{{ langStore.t({ ar: 'تسجيل الدخول', en: 'Sign in' }) }}</span>
            <AppIcon name="chevron" :size="18" flip class="text-slate-300" />
          </router-link>
          <router-link to="/b2b" class="more-row" @click="closeMore">
            <AppIcon name="briefcase" :size="20" class="text-amber-600" />
            <span class="flex-1 font-bold text-slate-900">{{ langStore.t({ ar: 'بوابة الوكلاء B2B', en: 'B2B Partner Portal' }) }}</span>
            <AppIcon name="chevron" :size="18" flip class="text-slate-300" />
          </router-link>
          <button type="button" class="more-row w-full" @click="langStore.toggleLanguage()">
            <AppIcon name="globe" :size="20" class="text-amber-600" />
            <span class="flex-1 text-start font-bold text-slate-900">{{ langStore.t({ ar: 'اللغة', en: 'Language' }) }}</span>
            <span class="text-sm font-bold text-slate-500">{{ langStore.currentLang === 'ar' ? 'English' : 'عربي' }}</span>
          </button>
        </div>

        <!-- Direct contact -->
        <div class="grid grid-cols-2 gap-2.5">
          <a :href="'tel:' + companyInfo.phone" class="btn-secondary">
            <AppIcon name="phone" :size="18" />
            {{ langStore.t({ ar: 'اتصال', en: 'Call' }) }}
          </a>
          <a :href="whatsAppUrl" target="_blank" rel="noopener noreferrer" class="btn-whatsapp">
            <AppIcon name="whatsapp" :size="18" />
            {{ langStore.t({ ar: 'واتساب', en: 'WhatsApp' }) }}
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useLanguageStore } from '../stores/languageStore'
import { useBookingStore } from '../stores/bookingStore'
import { useAuthStore } from '../stores/authStore'
import { companyInfo } from '../data/companyInfo'

defineProps({
  // Pages with their own bottom action bar (package details) hide the tabs
  hidden: { type: Boolean, default: false }
})

const route = useRoute()
const router = useRouter()
const langStore = useLanguageStore()
const bookingStore = useBookingStore()
const authStore = useAuthStore()

const moreOpen = ref(false)
const closeMore = () => { moreOpen.value = false }
const handleLogout = async () => {
  closeMore()
  await authStore.logout()
  if (route.meta.requiresAuth) router.push('/login')
}
watch(() => route.fullPath, closeMore)

const startTabs = [
  { to: '/', icon: 'home', label: { ar: 'الرئيسية', en: 'Home' }, exact: true },
  { to: '/packages', icon: 'suitcase', label: { ar: 'البرامج', en: 'Packages' } }
]
const endTabs = [
  { to: '/destinations', icon: 'pin', label: { ar: 'الوجهات', en: 'Places' } }
]
const moreLinks = [
  { to: '/offers', icon: 'tag', label: { ar: 'العروض', en: 'Offers' } },
  { to: '/about', icon: 'info', label: { ar: 'من نحن', en: 'About' } },
  { to: '/reviews', icon: 'star', label: { ar: 'التقييمات', en: 'Reviews' } },
  { to: '/blog', icon: 'pen', label: { ar: 'المدونة', en: 'Blog' } },
  { to: '/faq', icon: 'question', label: { ar: 'الأسئلة الشائعة', en: 'FAQ' } },
  { to: '/contact', icon: 'mail', label: { ar: 'تواصل معنا', en: 'Contact' } },
  { to: '/booking', icon: 'ticket', label: { ar: 'طلب حجز', en: 'Booking' } },
  { to: '/policies', icon: 'shield', label: { ar: 'السياسات', en: 'Policies' } },
  { to: '/b2b/register', icon: 'briefcase', label: { ar: 'تسجيل وكالة', en: 'Agency sign-up' } }
]

const isActive = (tab) => tab.exact ? route.path === tab.to : route.path.startsWith(tab.to)
const moreActive = computed(() => moreLinks.some(l => route.path.startsWith(l.to)))

const whatsAppUrl = computed(() => 'https://wa.me/' + companyInfo.whatsapp.replace('+', '') + '?text=' + encodeURIComponent(langStore.t({
  ar: 'مرحباً شركة رسيل للسياحة، أود الاستفسار عن باقات السفر المتاحة وتفاصيل الحجز.',
  en: 'Hello Raseel Travels, I would like to inquire about available travel packages and booking details.'
})))
</script>

<style scoped>
.tabbar {
  padding-bottom: env(safe-area-inset-bottom);
  box-shadow: 0 -6px 20px -14px rgba(15, 23, 42, 0.35);
  -webkit-backdrop-filter: saturate(1.4) blur(10px);
  backdrop-filter: saturate(1.4) blur(10px);
}
.tab {
  height: 100%;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  color: #64748B;
  -webkit-tap-highlight-color: transparent;
}
.tab-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 28px;
  width: 52px;
  border-radius: 999px;
  transition: background-color 0.2s ease, color 0.2s ease, transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}
.tab-label { font-size: 12px; font-weight: 700; line-height: 1; }
.tab.is-active { color: #0F172A; }
.tab.is-active .tab-icon { background: #FFEFC6; color: #7A5104; }
.tab:active .tab-icon { transform: scale(0.9); }
/* The book action sits raised above the bar */
.tab-book {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 48px;
  width: 48px;
  margin-top: -22px;
  border-radius: 999px;
  background: #FFC048;
  color: #0F172A;
  border: 4px solid #FFFFFF;
  box-shadow: 0 8px 18px -8px rgba(214, 148, 20, 0.75);
  transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}
.tab:active .tab-book { transform: scale(0.92); }

.sheet {
  padding-bottom: env(safe-area-inset-bottom);
  animation: sheetUp 0.32s cubic-bezier(0.16, 1, 0.3, 1) both;
}
@keyframes sheetUp {
  from { transform: translateY(40px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
.more-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 92px;
  padding: 12px 6px;
  border-radius: 16px;
  background: #F8FAFC;
  color: #0F172A;
  transition: background-color 0.15s ease, transform 0.15s ease;
}
.more-tile:active { transform: scale(0.96); }
.more-tile-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  width: 40px;
  border-radius: 12px;
  background: #FFFFFF;
  color: #9A6605;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
}
.more-tile.is-active { background: #FFEFC6; }
.more-row {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 56px;
  padding: 10px 16px;
}
.more-row:active { background: #F8FAFC; }
@media (prefers-reduced-motion: reduce) {
  .sheet { animation: none; }
}
</style>
