<template>
  <div class="min-h-screen bg-slate-50 flex flex-col lg:flex-row text-slate-900 font-sans" :dir="langStore.isRtl ? 'rtl' : 'ltr'">
    <!-- MOBILE TOP BAR -->
    <header class="lg:hidden sticky top-0 bg-white px-4 h-14 flex items-center justify-between gap-3 border-b border-slate-200 z-40">
      <div class="flex items-center gap-3 min-w-0">
        <button @click="sidebarOpen = !sidebarOpen" :aria-expanded="sidebarOpen" :aria-label="sidebarOpen ? langStore.t({ ar: 'إغلاق القائمة', en: 'Close menu' }) : langStore.t({ ar: 'فتح القائمة', en: 'Open menu' })" class="h-10 w-10 shrink-0 flex items-center justify-center rounded-xl border border-slate-300 text-slate-800 hover:bg-slate-50 transition-colors">
          <AppIcon name="menu" :size="20" />
        </button>
        <img src="/logo-on-light.png" alt="Raseel Travels" class="h-8 w-auto object-contain" />
      </div>

      <div class="flex items-center gap-2">
        <LanguageToggle />
        <span class="hidden sm:inline-flex text-[11px] px-2.5 py-0.5 rounded-full font-bold" :class="authStore.currentRole.badgeClass">
          {{ authStore.currentUser?.name.split(' ')[0] }}
        </span>
        <button @click="handleLogout" class="h-9 px-3 rounded-xl border border-slate-200 text-slate-700 hover:border-red-200 hover:bg-red-50 hover:text-red-700 text-xs font-bold flex items-center gap-1.5 transition-colors">
          <AppIcon name="logout" :size="15" flip />
          {{ langStore.t({ ar: 'خروج', en: 'Log out' }) }}
        </button>
      </div>
    </header>

    <!-- ADMIN SIDEBAR -->
    <AdminSidebar />

    <!-- BACKDROP FOR MOBILE SIDEBAR -->
    <div
      v-if="sidebarOpen"
      @click="sidebarOpen = false"
      class="fixed inset-0 z-40 bg-slate-900/60 lg:hidden"
    ></div>

    <!-- MAIN ADMIN CONTENT AREA -->
    <div class="flex-1 flex flex-col min-w-0 min-h-screen">
      <!-- DESKTOP TOP BAR -->
      <header class="hidden lg:flex bg-white border-b border-slate-200 px-6 xl:px-8 h-[72px] items-center justify-between gap-6 sticky top-0 z-30">
        <div class="flex items-center gap-3 min-w-0">
          <span class="h-10 w-10 shrink-0 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center" aria-hidden="true">
            <AppIcon :name="tabIcons[activeTab] || 'chart'" :size="20" />
          </span>
          <div class="min-w-0">
            <h1 class="text-lg font-extrabold text-slate-900 truncate">{{ currentTabTitle.title }}</h1>
            <div class="text-[13px] text-slate-500 truncate">{{ currentTabTitle.subtitle }}</div>
          </div>
        </div>

        <div class="flex items-center gap-2.5 shrink-0">
          <!-- Kuwait Time -->
          <div class="hidden xl:flex items-center gap-2 px-3 h-9 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
            <AppIcon name="clock" :size="15" class="text-slate-400" />
            <span>{{ langStore.t({ ar: 'الكويت (GMT+3):', en: 'Kuwait (GMT+3):' }) }} <strong class="text-slate-900 tabular" dir="ltr">{{ kuwaitTime }}</strong></span>
          </div>

          <!-- Current account (switching accounts requires signing in again) -->
          <div class="hidden 2xl:flex items-center gap-2 px-3 h-9 rounded-xl border border-slate-200 text-xs text-slate-500">
            <span>{{ langStore.t({ ar: 'الحساب الحالي:', en: 'Current account:' }) }}</span>
            <span class="font-bold text-slate-900">
              {{ authStore.currentUser?.name }} ({{ langStore.t({ ar: authStore.currentRole.nameAr, en: authStore.currentRole.nameEn }) }})
            </span>
          </div>

          <!-- Notification indicator -->
          <div class="relative">
            <button
              @click="notifyStore.notify(langStore.t({ ar: 'نظام المزامنة الفوري متصل ومحدث بالكامل', en: 'Real-time sync is connected and fully up to date' }), 'success', 3500, langStore.t({ ar: 'حالة النظام', en: 'System status' }))"
              class="w-9 h-9 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-slate-900 flex items-center justify-center transition-colors"
              :title="langStore.t({ ar: 'مركز التنبيهات', en: 'Notification center' })"
              :aria-label="langStore.t({ ar: 'مركز التنبيهات', en: 'Notification center' })"
            >
              <AppIcon name="info" :size="17" />
            </button>
            <span
              v-if="pendingAlertsCount > 0"
              class="absolute -top-1.5 -end-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white tabular"
            >
              {{ pendingAlertsCount }}
            </span>
          </div>

          <!-- Public site shortcut -->
          <router-link
            to="/"
            target="_blank"
            class="h-9 px-3 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-amber-700 text-xs font-bold transition-colors flex items-center gap-1.5"
          >
            <span>{{ langStore.t({ ar: 'الموقع العام', en: 'Public site' }) }}</span>
            <AppIcon name="external" :size="14" />
          </router-link>

          <LanguageToggle />

          <!-- Logout Button -->
          <button
            @click="handleLogout"
            class="h-9 px-3 rounded-xl border border-slate-200 text-slate-700 hover:border-red-200 hover:bg-red-50 hover:text-red-700 text-xs font-bold transition-colors flex items-center gap-1.5"
            :title="langStore.t({ ar: 'تسجيل الخروج', en: 'Log out' })"
          >
            <AppIcon name="logout" :size="15" flip />
            {{ langStore.t({ ar: 'خروج', en: 'Log out' }) }}
          </button>
        </div>
      </header>

      <!-- ROLE PERMISSION WARNING IF ACCESS RESTRICTED -->
      <div v-if="isTabRestricted" class="px-4 py-16 sm:py-24">
        <div class="surface max-w-xl mx-auto p-8 text-center">
          <div class="w-14 h-14 mx-auto rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <AppIcon name="lock" :size="26" />
          </div>
          <h2 class="mt-5 text-xl font-extrabold text-slate-900">{{ langStore.t({ ar: 'غير مصرح بالوصول لهذا القسم', en: 'You are not authorized to access this section' }) }}</h2>
          <p class="mt-2 text-sm text-slate-600 leading-relaxed">
            {{ langStore.t({ ar: 'دورك الحالي', en: 'Your current role' }) }} <strong class="text-slate-900">({{ langStore.t({ ar: authStore.currentRole.nameAr, en: authStore.currentRole.nameEn }) }})</strong> {{ langStore.t({ ar: 'لا يمتلك الصلاحية الكافية لعرض أو تعديل بيانات هذا القسم. الصلاحية مخصصة للـ', en: 'does not have sufficient permission to view or edit this section. Access is reserved for the' }) }}
            <span class="font-bold text-amber-700">Super Admin</span> {{ langStore.t({ ar: 'أو المسؤول المعتمد.', en: 'or an authorized manager.' }) }}
          </p>
          <button @click="goToAllowedHome" class="btn-secondary btn-sm mt-6">
            {{ langStore.t({ ar: 'العودة للقسم المصرح به', en: 'Back to an authorized section' }) }}
          </button>
        </div>
      </div>

      <!-- MAIN TAB CONTENT (WHEN AUTHORIZED) -->
      <main v-else class="flex-1 w-full px-4 py-5 sm:px-6 sm:py-6 xl:px-8 2xl:px-10 space-y-6">
        <!-- ==================== TAB 1: ANALYTICS & KPIS ==================== -->
        <AnalyticsTab v-if="activeTab === 'analytics'" />

        <!-- ==================== TAB 2: BOOKINGS MANAGER ==================== -->
        <BookingsTab v-if="activeTab === 'bookings'" />

        <!-- ==================== TAB 3: B2B PARTNERS & CLIENT MANAGEMENT ==================== -->
        <B2BTab v-if="activeTab === 'b2b'" />

        <!-- ==================== TAB 4: PACKAGES CRUD ==================== -->
        <PackagesTab v-if="activeTab === 'packages'" />

        <!-- ==================== TAB 5: DESTINATIONS CRUD ==================== -->
        <DestinationsTab v-if="activeTab === 'destinations'" />

        <!-- ==================== TAB 6: OFFERS CRUD ==================== -->
        <OffersTab v-if="activeTab === 'offers'" />

        <!-- ==================== TAB 7: BLOG CRUD ==================== -->
        <BlogTab v-if="activeTab === 'blog'" />

        <!-- ==================== TAB 8: REVIEWS CRUD ==================== -->
        <ReviewsTab v-if="activeTab === 'reviews'" />

        <!-- ==================== TAB 9: FAQ CRUD ==================== -->
        <FaqTab v-if="activeTab === 'faq'" />

        <!-- ==================== TAB 10: SEO CONTROL CENTER ==================== -->
        <SeoTab v-if="activeTab === 'seo'" />

        <!-- ==================== TAB 11: USERS & RBAC ==================== -->
        <UsersTab v-if="activeTab === 'users'" />
      </main>
    </div>

    <!-- ==================== SLIDE-OVER DRAWER ==================== -->
    <AdminDrawer />

    <!-- ==================== CONFIRMATION MODAL (instead of the browser confirm) ==================== -->
    <ConfirmModal />

    <!-- ==================== COMMISSION ADJUST MODAL ==================== -->
    <CommissionModal />

    <!-- ==================== WALLET TOP-UP / EDIT MODAL ==================== -->
    <WalletModal />

    <!-- ==================== B2B VOUCHER & INVOICE MODAL ==================== -->
    <B2BVoucherModal />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { createAdminContext } from './adminContext'
import LanguageToggle from '../../components/LanguageToggle.vue'
import AnalyticsTab from './tabs/AnalyticsTab.vue'
import BookingsTab from './tabs/BookingsTab.vue'
import B2BTab from './tabs/B2BTab.vue'
import PackagesTab from './tabs/PackagesTab.vue'
import DestinationsTab from './tabs/DestinationsTab.vue'
import OffersTab from './tabs/OffersTab.vue'
import BlogTab from './tabs/BlogTab.vue'
import ReviewsTab from './tabs/ReviewsTab.vue'
import FaqTab from './tabs/FaqTab.vue'
import SeoTab from './tabs/SeoTab.vue'
import UsersTab from './tabs/UsersTab.vue'
import AdminDrawer from './drawer/AdminDrawer.vue'
import ConfirmModal from './modals/ConfirmModal.vue'
import CommissionModal from './modals/CommissionModal.vue'
import WalletModal from './modals/WalletModal.vue'
import B2BVoucherModal from './modals/B2BVoucherModal.vue'
import AdminSidebar from './components/AdminSidebar.vue'

// Header icon per tab (AppIcon names)
const tabIcons = { analytics: 'chart', bookings: 'ticket', b2b: 'briefcase', packages: 'box', destinations: 'globe', offers: 'tag', blog: 'pen', reviews: 'star', faq: 'question', seo: 'search', users: 'users' }

// All dashboard state lives in ./composables and is shared with the tab/editor/modal components
const { langStore, b2bStore, bookingStore, authStore, notifyStore, sidebarOpen, activeTab, isTabRestricted, goToAllowedHome, kuwaitTime, currentTabTitle, handleLogout } = createAdminContext()

const pendingAlertsCount = computed(() => {
  const pendingB2B = b2bStore.b2bBookings.filter(b => b.status === 'pending').length
  const unhandledContact = bookingStore.contactMessages.filter(m => !m.handled_at).length
  const pendingTopups = b2bStore.topupRequests.filter(r => r.status === 'pending').length
  return bookingStore.pendingCount + pendingB2B + unhandledContact + b2bStore.pendingAgentsCount + pendingTopups
})
</script>
