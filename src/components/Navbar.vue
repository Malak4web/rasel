<template>
  <header class="sticky top-0 z-50 transition-all duration-300" :class="isScrolled ? 'bg-slate-950/98 backdrop-blur-md border-b border-amber-500/20 shadow-xl' : 'bg-slate-950/95 backdrop-blur-sm border-b border-slate-800/80'">
    <!-- Top Bar with Contact & Quick Links (Deep Luxury Slate) -->
    <div class="hidden lg:block bg-slate-900/90 border-b border-slate-800 text-xs text-slate-300 py-2">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
        <div class="flex items-center gap-6">
          <a :href="'tel:' + companyInfo.phone" class="flex items-center gap-2 hover:text-amber-400 transition-colors">
            <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span class="font-bold text-slate-300">{{ langStore.t({ ar: 'خدمة العملاء على مدار الساعة:', en: '24/7 Hotline:' }) }}</span>
            <span dir="ltr" class="font-bold text-amber-400">{{ companyInfo.phone }}</span>
          </a>
          <span class="text-slate-700">|</span>
          <span class="flex items-center gap-1.5 text-slate-300">
            <span>📍</span>
            <span>{{ langStore.t({ ar: 'دولة الكويت - بوابتك للعالم', en: 'State of Kuwait - Gateway to the World' }) }}</span>
          </span>
          <span class="text-slate-700">|</span>
          <a :href="companyInfo.instagramUrl" target="_blank" class="hover:text-amber-400 transition-colors">
            📸 {{ companyInfo.instagram }}
          </a>
        </div>

        <div class="flex items-center gap-3">
          <!-- When Logged In: Dynamic User Pill & Role Portal -->
          <template v-if="authStore.isLoggedIn">
            <!-- Customer Portal Button -->
            <router-link
              v-if="authStore.isCustomer"
              to="/customer/dashboard"
              class="whitespace-nowrap flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-400/10 text-emerald-300 border border-emerald-400/30 hover:bg-emerald-400/20 font-semibold transition-all"
            >
              <span>💼</span>
              <span>{{ langStore.t({ ar: 'لوحة تحكم حسابي', en: 'Client Portal' }) }}</span>
            </router-link>

            <!-- Admin ERP Button -->
            <router-link
              v-else
              to="/admin"
              class="whitespace-nowrap flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-400/10 text-indigo-300 border border-indigo-400/30 hover:bg-indigo-400/20 font-semibold transition-all"
            >
              <span>📊</span>
              <span>{{ langStore.t({ ar: 'لوحة الإدارة ERP', en: 'Admin ERP' }) }}</span>
            </router-link>

            <!-- User Badge -->
            <router-link
              to="/login"
              class="whitespace-nowrap flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800 text-slate-200 border border-slate-700 hover:border-amber-400 text-xs font-bold transition-all"
              :title="langStore.t({ ar: 'تبديل الحساب أو فحص الصلاحيات', en: 'Switch account or check permissions' })"
            >
              <span>👤</span>
              <span class="text-amber-300 font-bold max-w-[120px] truncate">{{ authStore.currentUser?.name.split(' ')[0] }}</span>
              <span class="text-[10px] px-1.5 py-0.5 rounded-full" :class="authStore.currentRole.badgeClass">
                {{ langStore.t({ ar: authStore.currentRole.nameAr, en: authStore.currentRole.nameEn }) }}
              </span>
            </router-link>

            <!-- Quick Logout -->
            <button
              @click="authStore.logout()"
              class="text-slate-400 hover:text-red-300 text-xs px-1.5 py-0.5 transition-colors"
              :title="langStore.t({ ar: 'تسجيل الخروج', en: 'Sign out' })"
            >
              {{ langStore.t({ ar: 'خروج', en: 'Sign out' }) }}
            </button>
          </template>

          <!-- When Logged Out: Dedicated Login Button -->
          <template v-else>
            <router-link
              to="/login"
              class="whitespace-nowrap flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-slate-950 font-bold text-xs hover:bg-amber-300 transition-all shadow-sm"
            >
              <span>🔐</span>
              <span>{{ langStore.t({ ar: 'تسجيل الدخول', en: 'Sign In' }) }}</span>
            </router-link>
          </template>

          <!-- B2B Portal Public Link -->
          <router-link to="/b2b" class="whitespace-nowrap flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/10 text-amber-300 border border-amber-400/30 hover:bg-amber-400/20 font-semibold transition-all">
            <span>💼</span>
            <span>{{ langStore.t({ ar: 'بوابة الوكلاء B2B', en: 'B2B Partner Portal' }) }}</span>
          </router-link>

          <!-- Language Toggle -->
          <button @click="langStore.toggleLanguage" class="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-slate-700 hover:border-amber-400 text-slate-300 hover:text-amber-400 transition-colors text-xs font-bold">
            <span>🌐</span>
            <span>{{ langStore.currentLang === 'ar' ? 'English' : 'عربي' }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Main Navigation Bar -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-20 gap-4">
        <!-- Logo ONLY -->
        <router-link to="/" class="flex-shrink-0 group flex items-center" :title="langStore.t({ ar: 'الرئيسية - شركة رسيل للسياحة', en: 'Home - Raseel Travels' })">
          <div class="h-14 py-1 flex items-center justify-center transition-all">
            <img src="/logo.png" alt="Raseel Travels Logo" class="h-12 sm:h-13 w-auto object-contain filter drop-shadow transition-transform group-hover:scale-105" />
          </div>
        </router-link>

        <!-- Desktop Navigation Links -->
        <nav class="hidden xl:flex items-center gap-0.5 2xl:gap-1 text-xs 2xl:text-sm font-semibold text-slate-200 flex-1 justify-center whitespace-nowrap">
          <router-link to="/" class="whitespace-nowrap px-2.5 2xl:px-3 py-2 rounded-xl hover:text-amber-400 hover:bg-white/5 transition-colors" active-class="text-amber-400 font-bold bg-amber-400/10 border border-amber-400/30">
            {{ langStore.t({ ar: 'الرئيسية', en: 'Home' }) }}
          </router-link>

          <router-link to="/about" class="whitespace-nowrap px-2.5 2xl:px-3 py-2 rounded-xl hover:text-amber-400 hover:bg-white/5 transition-colors" active-class="text-amber-400 font-bold bg-amber-400/10 border border-amber-400/30">
            {{ langStore.t({ ar: 'من نحن', en: 'About' }) }}
          </router-link>

          <router-link to="/packages" class="whitespace-nowrap px-2.5 2xl:px-3 py-2 rounded-xl hover:text-amber-400 hover:bg-white/5 transition-colors" active-class="text-amber-400 font-bold bg-amber-400/10 border border-amber-400/30">
            {{ langStore.t({ ar: 'البرامج السياحية', en: 'Packages' }) }}
          </router-link>

          <router-link to="/destinations" class="whitespace-nowrap px-2.5 2xl:px-3 py-2 rounded-xl hover:text-amber-400 hover:bg-white/5 transition-colors" active-class="text-amber-400 font-bold bg-amber-400/10 border border-amber-400/30">
            {{ langStore.t({ ar: 'الوجهات', en: 'Destinations' }) }}
          </router-link>

          <router-link to="/offers" class="whitespace-nowrap px-2.5 2xl:px-3 py-2 rounded-xl hover:text-amber-400 hover:bg-white/5 transition-colors relative" active-class="text-amber-400 font-bold bg-amber-400/10 border border-amber-400/30">
            <span>{{ langStore.t({ ar: 'العروض', en: 'Offers' }) }}</span>
            <span class="absolute top-1 right-1 rtl:right-1 rtl:left-auto w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
          </router-link>

          <router-link to="/reviews" class="whitespace-nowrap px-2.5 2xl:px-3 py-2 rounded-xl hover:text-amber-400 hover:bg-white/5 transition-colors" active-class="text-amber-400 font-bold bg-amber-400/10 border border-amber-400/30">
            {{ langStore.t({ ar: 'التقييمات', en: 'Reviews' }) }}
          </router-link>

          <router-link to="/blog" class="whitespace-nowrap px-2.5 2xl:px-3 py-2 rounded-xl hover:text-amber-400 hover:bg-white/5 transition-colors" active-class="text-amber-400 font-bold bg-amber-400/10 border border-amber-400/30">
            {{ langStore.t({ ar: 'المدونة', en: 'Blog' }) }}
          </router-link>

          <router-link to="/faq" class="whitespace-nowrap px-2.5 2xl:px-3 py-2 rounded-xl hover:text-amber-400 hover:bg-white/5 transition-colors" active-class="text-amber-400 font-bold bg-amber-400/10 border border-amber-400/30">
            {{ langStore.t({ ar: 'الأسئلة الشائعة', en: 'FAQ' }) }}
          </router-link>

          <router-link to="/contact" class="whitespace-nowrap px-2.5 2xl:px-3 py-2 rounded-xl hover:text-amber-400 hover:bg-white/5 transition-colors" active-class="text-amber-400 font-bold bg-amber-400/10 border border-amber-400/30">
            {{ langStore.t({ ar: 'تواصل معنا', en: 'Contact' }) }}
          </router-link>
        </nav>

        <!-- Right Side CTAs -->
        <div class="hidden sm:flex items-center gap-2.5 flex-shrink-0">
          <!-- Direct Link to Dashboard if logged in -->
          <router-link
            v-if="authStore.isLoggedIn && authStore.isCustomer"
            to="/customer/dashboard"
            class="whitespace-nowrap px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 hover:bg-emerald-500/30 transition-colors"
          >
            💼 {{ langStore.t({ ar: 'لوحة حسابي', en: 'My Portal' }) }}
          </router-link>

          <router-link
            v-else-if="authStore.isLoggedIn && authStore.isStaff"
            to="/admin"
            class="whitespace-nowrap px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-400/40 hover:bg-indigo-500/30 transition-colors"
          >
            📊 {{ langStore.t({ ar: 'لوحة الإدارة', en: 'Admin ERP' }) }}
          </router-link>

          <router-link
            v-else
            to="/login"
            class="whitespace-nowrap px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-800 text-slate-200 border border-slate-700 hover:border-amber-400 hover:text-amber-300 transition-colors"
          >
            🔐 {{ langStore.t({ ar: 'دخول', en: 'Login' }) }}
          </router-link>

          <!-- Book Now CTA Button -->
          <button @click="bookingStore.openBookingModal()" class="whitespace-nowrap inline-flex items-center justify-center px-5 py-2.5 text-sm font-bold text-slate-950 transition-all bg-gradient-to-r from-amber-400 via-amber-400 to-amber-500 rounded-xl hover:from-amber-300 hover:to-amber-400 shadow-md shadow-amber-400/25 active:scale-95">
            <span>{{ langStore.t({ ar: 'احجز الآن', en: 'Book Now' }) }}</span>
            <span class="mr-1.5 rtl:mr-0 rtl:ml-1.5 text-base">✨</span>
          </button>
        </div>

        <!-- Mobile Menu Toggle Button -->
        <div class="flex items-center gap-2 xl:hidden">
          <button @click="langStore.toggleLanguage" class="p-2 rounded-xl bg-slate-900 text-slate-200 text-xs font-bold sm:hidden border border-slate-800">
            {{ langStore.currentLang === 'ar' ? 'EN' : 'عربي' }}
          </button>
          
          <button @click="mobileMenuOpen = !mobileMenuOpen" :aria-expanded="mobileMenuOpen" aria-controls="mobile-menu" :aria-label="mobileMenuOpen ? langStore.t({ ar: 'إغلاق القائمة', en: 'Close menu' }) : langStore.t({ ar: 'فتح القائمة', en: 'Open menu' })" class="p-2 rounded-xl bg-slate-900 text-slate-200 hover:bg-slate-800 transition-colors border border-slate-800">
            <svg v-if="!mobileMenuOpen" aria-hidden="true" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
            </svg>
            <svg v-else aria-hidden="true" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Mobile Drawer Menu (Deep Luxury Slate) -->
    <div v-if="mobileMenuOpen" id="mobile-menu" class="xl:hidden bg-slate-950 border-b border-slate-800 px-4 pt-3 pb-6 space-y-2 shadow-2xl animate-fadeIn text-slate-200">
      <div class="grid grid-cols-2 gap-2 pb-3 mb-3 border-b border-slate-800">
        <template v-if="authStore.isLoggedIn">
          <router-link
            v-if="authStore.isCustomer"
            @click="mobileMenuOpen = false"
            to="/customer/dashboard"
            class="flex items-center justify-center gap-1.5 p-2.5 rounded-xl bg-emerald-400/10 text-emerald-300 text-xs font-bold border border-emerald-400/30"
          >
            💼 {{ langStore.t({ ar: 'لوحة حسابي', en: 'My Portal' }) }}
          </router-link>
          <router-link
            v-else
            @click="mobileMenuOpen = false"
            to="/admin"
            class="flex items-center justify-center gap-1.5 p-2.5 rounded-xl bg-indigo-400/10 text-indigo-300 text-xs font-bold border border-indigo-400/30"
          >
            📊 {{ langStore.t({ ar: 'لوحة الإدارة', en: 'Admin ERP' }) }}
          </router-link>
        </template>
        <template v-else>
          <router-link
            @click="mobileMenuOpen = false"
            to="/b2b"
            class="flex items-center justify-center gap-1.5 p-2.5 rounded-xl bg-amber-400/10 text-amber-300 text-xs font-bold border border-amber-400/30"
          >
            💼 {{ langStore.t({ ar: 'بوابة B2B', en: 'B2B Portal' }) }}
          </router-link>
        </template>

        <router-link
          @click="mobileMenuOpen = false"
          to="/login"
          class="flex items-center justify-center gap-1.5 p-2.5 rounded-xl bg-amber-400/10 text-amber-300 text-xs font-bold border border-amber-400/30"
        >
          🔐 {{ authStore.isLoggedIn ? langStore.t({ ar: 'تبديل الدور', en: 'Switch role' }) : langStore.t({ ar: 'تسجيل الدخول', en: 'Sign in' }) }}
        </router-link>
      </div>

      <router-link @click="mobileMenuOpen = false" to="/" class="block px-3 py-2.5 rounded-xl hover:bg-slate-900 hover:text-amber-400 font-semibold text-sm">
        {{ langStore.t({ ar: 'الرئيسية', en: 'Home' }) }}
      </router-link>
      <router-link @click="mobileMenuOpen = false" to="/about" class="block px-3 py-2.5 rounded-xl hover:bg-slate-900 hover:text-amber-400 font-semibold text-sm">
        {{ langStore.t({ ar: 'من نحن', en: 'About Us' }) }}
      </router-link>
      <router-link @click="mobileMenuOpen = false" to="/packages" class="block px-3 py-2.5 rounded-xl hover:bg-slate-900 hover:text-amber-400 font-semibold text-sm">
        {{ langStore.t({ ar: 'البرامج السياحية', en: 'Packages' }) }}
      </router-link>
      <router-link @click="mobileMenuOpen = false" to="/destinations" class="block px-3 py-2.5 rounded-xl hover:bg-slate-900 hover:text-amber-400 font-semibold text-sm">
        {{ langStore.t({ ar: 'الوجهات', en: 'Destinations' }) }}
      </router-link>
      <router-link @click="mobileMenuOpen = false" to="/offers" class="block px-3 py-2.5 rounded-xl hover:bg-slate-900 hover:text-amber-400 font-semibold text-sm">
        {{ langStore.t({ ar: 'العروض الخاصة', en: 'Offers' }) }}
      </router-link>
      <router-link @click="mobileMenuOpen = false" to="/reviews" class="block px-3 py-2.5 rounded-xl hover:bg-slate-900 hover:text-amber-400 font-semibold text-sm">
        {{ langStore.t({ ar: 'تجارب العملاء', en: 'Reviews' }) }}
      </router-link>
      <router-link @click="mobileMenuOpen = false" to="/blog" class="block px-3 py-2.5 rounded-xl hover:bg-slate-900 hover:text-amber-400 font-semibold text-sm">
        {{ langStore.t({ ar: 'المدونة وأدلة السفر', en: 'Blog' }) }}
      </router-link>
      <router-link @click="mobileMenuOpen = false" to="/faq" class="block px-3 py-2.5 rounded-xl hover:bg-slate-900 hover:text-amber-400 font-semibold text-sm">
        {{ langStore.t({ ar: 'الأسئلة الشائعة', en: 'FAQs' }) }}
      </router-link>
      <router-link @click="mobileMenuOpen = false" to="/contact" class="block px-3 py-2.5 rounded-xl hover:bg-slate-900 hover:text-amber-400 font-semibold text-sm">
        {{ langStore.t({ ar: 'تواصل معنا', en: 'Contact' }) }}
      </router-link>

      <div class="pt-3">
        <button @click="mobileMenuOpen = false; bookingStore.openBookingModal()" class="w-full py-3 text-center text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors shadow">
          {{ langStore.t({ ar: 'احجز رحلتك الآن', en: 'Book Your Trip Now' }) }}
        </button>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useLanguageStore } from '../stores/languageStore'
import { useBookingStore } from '../stores/bookingStore'
import { useAuthStore } from '../stores/authStore'
import { companyInfo } from '../data/travelData'

const langStore = useLanguageStore()
const bookingStore = useBookingStore()
const authStore = useAuthStore()

const mobileMenuOpen = ref(false)
const isScrolled = ref(false)

const handleScroll = () => {
  isScrolled.value = window.scrollY > 15
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>
