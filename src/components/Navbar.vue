<template>
  <header class="sticky top-0 z-50 bg-white transition-shadow duration-200" :class="isScrolled ? 'shadow-card' : ''">
    <!-- Utility bar: contact and accounts -->
    <div class="hidden lg:block border-b border-slate-100 bg-slate-50 text-[13px] text-slate-600">
      <div class="wrap h-10 flex justify-between items-center">
        <div class="flex items-center gap-6">
          <a :href="'tel:' + companyInfo.phone" class="flex items-center gap-2 hover:text-amber-600 transition-colors">
            <AppIcon name="phone" :size="15" class="text-amber-600" />
            <span>{{ langStore.t({ ar: 'خدمة العملاء على مدار الساعة:', en: '24/7 Hotline:' }) }}</span>
            <span dir="ltr" class="font-bold text-slate-900 tabular">{{ companyInfo.phone }}</span>
          </a>
          <span class="flex items-center gap-1.5">
            <AppIcon name="pin" :size="15" class="text-slate-400" />
            <span>{{ langStore.t({ ar: 'دولة الكويت - بوابتك للعالم', en: 'State of Kuwait - Gateway to the World' }) }}</span>
          </span>
          <a :href="companyInfo.instagramUrl" target="_blank" rel="noopener noreferrer" class="flex items-center gap-1.5 hover:text-amber-600 transition-colors">
            <AppIcon name="instagram" :size="15" class="text-slate-400" />
            <span dir="ltr">{{ companyInfo.instagram }}</span>
          </a>
        </div>

        <div class="flex items-center gap-5">
          <template v-if="authStore.isLoggedIn">
            <router-link
              v-if="authStore.isCustomer"
              to="/customer/dashboard"
              class="whitespace-nowrap flex items-center gap-1.5 hover:text-amber-600 transition-colors"
            >
              <AppIcon name="briefcase" :size="15" />
              <span>{{ langStore.t({ ar: 'لوحة تحكم حسابي', en: 'Client Portal' }) }}</span>
            </router-link>
            <router-link
              v-else
              to="/admin"
              class="whitespace-nowrap flex items-center gap-1.5 hover:text-amber-600 transition-colors"
            >
              <AppIcon name="chart" :size="15" />
              <span>{{ langStore.t({ ar: 'لوحة الإدارة ERP', en: 'Admin ERP' }) }}</span>
            </router-link>

            <router-link
              to="/login"
              class="whitespace-nowrap flex items-center gap-1.5 hover:text-amber-600 transition-colors"
              :title="langStore.t({ ar: 'تبديل الحساب أو فحص الصلاحيات', en: 'Switch account or check permissions' })"
            >
              <AppIcon name="user" :size="15" />
              <span class="font-bold text-slate-900 max-w-[120px] truncate">{{ authStore.currentUser?.name.split(' ')[0] }}</span>
              <span class="text-[11px] px-2 py-0.5 rounded-full" :class="authStore.currentRole.badgeClass">
                {{ langStore.t({ ar: authStore.currentRole.nameAr, en: authStore.currentRole.nameEn }) }}
              </span>
            </router-link>

            <button
              @click="handleLogout"
              class="hover:text-red-600 transition-colors"
              :title="langStore.t({ ar: 'تسجيل الخروج', en: 'Sign out' })"
            >
              {{ langStore.t({ ar: 'خروج', en: 'Sign out' }) }}
            </button>
          </template>

          <router-link to="/b2b" class="whitespace-nowrap flex items-center gap-1.5 font-bold text-slate-800 hover:text-amber-600 transition-colors">
            <AppIcon name="briefcase" :size="15" class="text-amber-600" />
            <span>{{ langStore.t({ ar: 'بوابة الوكلاء B2B', en: 'B2B Partner Portal' }) }}</span>
          </router-link>

          <button @click="langStore.toggleLanguage" class="flex items-center gap-1.5 font-bold text-slate-800 hover:text-amber-600 transition-colors">
            <AppIcon name="globe" :size="15" />
            <span>{{ langStore.currentLang === 'ar' ? 'English' : 'عربي' }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Main bar -->
    <div class="border-b border-slate-200">
      <div class="wrap">
        <div class="flex items-center justify-between h-16 md:h-[76px] gap-6">
          <router-link to="/" class="flex-shrink-0" :title="langStore.t({ ar: 'الرئيسية - شركة رسيل للسياحة', en: 'Home - Raseel Travels' })">
            <img src="/logo-on-light.webp" alt="Raseel Travels Logo" width="113" height="44" decoding="async" class="h-9 md:h-11 w-auto object-contain" />
          </router-link>

          <nav class="hidden xl:flex items-center gap-1 flex-1 justify-center" :aria-label="langStore.t({ ar: 'القائمة الرئيسية', en: 'Main navigation' })">
            <router-link
              v-for="link in links"
              :key="link.to"
              :to="link.to"
              class="nav-link"
              :exact-active-class="link.to === '/' ? 'is-active' : ''"
              :active-class="link.to === '/' ? '' : 'is-active'"
            >
              {{ langStore.t(link.label) }}
            </router-link>
          </nav>

          <div class="hidden sm:flex items-center gap-4 flex-shrink-0">
            <router-link
              v-if="authStore.isLoggedIn && authStore.isCustomer"
              to="/customer/dashboard"
              class="text-sm font-bold text-slate-800 hover:text-amber-600 transition-colors"
            >
              {{ langStore.t({ ar: 'لوحة حسابي', en: 'My Portal' }) }}
            </router-link>
            <router-link
              v-else-if="authStore.isLoggedIn && authStore.isStaff"
              to="/admin"
              class="text-sm font-bold text-slate-800 hover:text-amber-600 transition-colors"
            >
              {{ langStore.t({ ar: 'لوحة الإدارة', en: 'Admin ERP' }) }}
            </router-link>
            <router-link
              v-else
              to="/login"
              class="text-sm font-bold text-slate-800 hover:text-amber-600 transition-colors"
            >
              {{ langStore.t({ ar: 'دخول', en: 'Login' }) }}
            </router-link>

            <button @click="bookingStore.openBookingModal()" class="btn-primary btn-sm">
              {{ langStore.t({ ar: 'احجز الآن', en: 'Book Now' }) }}
            </button>
          </div>

          <div class="flex items-center gap-2 xl:hidden">
            <!-- Phones: the page menu lives in the bottom tab bar, so the header keeps only quick actions -->
            <a
              :href="'https://wa.me/' + companyInfo.whatsapp.replace('+', '')"
              target="_blank"
              rel="noopener noreferrer"
              class="md:hidden h-10 w-10 flex items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"
              :aria-label="langStore.t({ ar: 'واتساب شركة رسيل للسياحة', en: 'WhatsApp Raseel Travels' })"
            >
              <AppIcon name="whatsapp" :size="21" />
            </a>
            <button @click="langStore.toggleLanguage" class="h-10 px-3 rounded-xl border border-slate-300 text-sm font-bold text-slate-800 lg:hidden">
              {{ langStore.currentLang === 'ar' ? 'EN' : 'عربي' }}
            </button>
            <button @click="mobileMenuOpen = !mobileMenuOpen" :aria-expanded="mobileMenuOpen" aria-controls="mobile-menu" :aria-label="mobileMenuOpen ? langStore.t({ ar: 'إغلاق القائمة', en: 'Close menu' }) : langStore.t({ ar: 'فتح القائمة', en: 'Open menu' })" class="hidden md:flex h-10 w-10 items-center justify-center rounded-xl border border-slate-300 text-slate-800 hover:bg-slate-50 transition-colors">
              <AppIcon :name="mobileMenuOpen ? 'close' : 'menu'" :size="22" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Mobile menu -->
    <div v-if="mobileMenuOpen" id="mobile-menu" class="hidden md:block xl:hidden border-b border-slate-200 bg-white px-4 pt-3 pb-5 shadow-xl animate-fadeIn">
      <nav class="flex flex-col" :aria-label="langStore.t({ ar: 'القائمة الرئيسية', en: 'Main navigation' })">
        <router-link
          v-for="link in mobileLinks"
          :key="link.to"
          @click="mobileMenuOpen = false"
          :to="link.to"
          class="flex items-center justify-between px-2 py-3.5 border-b border-slate-100 text-[15px] font-bold text-slate-800"
          :exact-active-class="link.to === '/' ? '!text-amber-600' : ''"
          :active-class="link.to === '/' ? '' : '!text-amber-600'"
        >
          <span>{{ langStore.t(link.label) }}</span>
          <AppIcon name="chevron" :size="18" flip class="text-slate-300" />
        </router-link>
      </nav>

      <div class="grid grid-cols-2 gap-3 pt-4">
        <template v-if="authStore.isLoggedIn">
          <router-link v-if="authStore.isCustomer" @click="mobileMenuOpen = false" to="/customer/dashboard" class="btn-secondary btn-sm">
            {{ langStore.t({ ar: 'لوحة حسابي', en: 'My Portal' }) }}
          </router-link>
          <router-link v-else @click="mobileMenuOpen = false" to="/admin" class="btn-secondary btn-sm">
            {{ langStore.t({ ar: 'لوحة الإدارة', en: 'Admin ERP' }) }}
          </router-link>
        </template>
        <router-link v-else @click="mobileMenuOpen = false" to="/b2b" class="btn-secondary btn-sm">
          {{ langStore.t({ ar: 'بوابة B2B', en: 'B2B Portal' }) }}
        </router-link>
        <router-link @click="mobileMenuOpen = false" to="/login" class="btn-secondary btn-sm">
          {{ authStore.isLoggedIn ? langStore.t({ ar: 'تبديل الدور', en: 'Switch role' }) : langStore.t({ ar: 'تسجيل الدخول', en: 'Sign in' }) }}
        </router-link>
        <button @click="mobileMenuOpen = false; bookingStore.openBookingModal()" class="btn-primary col-span-2">
          {{ langStore.t({ ar: 'احجز رحلتك الآن', en: 'Book Your Trip Now' }) }}
        </button>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useLanguageStore } from '../stores/languageStore'
import { useBookingStore } from '../stores/bookingStore'
import { useAuthStore } from '../stores/authStore'
import { companyInfo } from '../data/companyInfo'

const route = useRoute()
const router = useRouter()
const langStore = useLanguageStore()
const bookingStore = useBookingStore()
const authStore = useAuthStore()

const handleLogout = async () => {
  await authStore.logout()
  if (route.meta.requiresAuth) {
    router.push('/login')
  }
}

const mobileMenuOpen = ref(false)
const isScrolled = ref(false)

const links = [
  { to: '/', label: { ar: 'الرئيسية', en: 'Home' } },
  { to: '/about', label: { ar: 'من نحن', en: 'About' } },
  { to: '/packages', label: { ar: 'البرامج السياحية', en: 'Packages' } },
  { to: '/destinations', label: { ar: 'الوجهات', en: 'Destinations' } },
  { to: '/offers', label: { ar: 'العروض', en: 'Offers' } },
  { to: '/reviews', label: { ar: 'التقييمات', en: 'Reviews' } },
  { to: '/blog', label: { ar: 'المدونة', en: 'Blog' } },
  { to: '/faq', label: { ar: 'الأسئلة الشائعة', en: 'FAQ' } },
  { to: '/contact', label: { ar: 'تواصل معنا', en: 'Contact' } }
]

const mobileLinks = [
  { to: '/', label: { ar: 'الرئيسية', en: 'Home' } },
  { to: '/about', label: { ar: 'من نحن', en: 'About Us' } },
  { to: '/packages', label: { ar: 'البرامج السياحية', en: 'Packages' } },
  { to: '/destinations', label: { ar: 'الوجهات', en: 'Destinations' } },
  { to: '/offers', label: { ar: 'العروض الخاصة', en: 'Offers' } },
  { to: '/reviews', label: { ar: 'تجارب العملاء', en: 'Reviews' } },
  { to: '/blog', label: { ar: 'المدونة وأدلة السفر', en: 'Blog' } },
  { to: '/faq', label: { ar: 'الأسئلة الشائعة', en: 'FAQs' } },
  { to: '/contact', label: { ar: 'تواصل معنا', en: 'Contact' } }
]

const handleScroll = () => {
  isScrolled.value = window.scrollY > 15
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.nav-link {
  position: relative;
  padding: 0.6rem 0.8rem;
  font-size: 15px;
  font-weight: 700;
  white-space: nowrap;
  color: #334155;
  border-radius: 10px;
  transition: color 0.15s ease, background-color 0.15s ease;
}
.nav-link:hover { color: #0F172A; background-color: #F8FAFC; }
.nav-link.is-active { color: #0F172A; }
.nav-link.is-active::after {
  content: "";
  position: absolute;
  inset-inline: 0.8rem;
  bottom: -19px;
  height: 3px;
  border-radius: 3px 3px 0 0;
  background: #FFC048;
}
</style>
