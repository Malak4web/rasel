<template>
  <div class="min-h-screen bg-slate-100 flex flex-col lg:flex-row text-slate-900 font-sans" :dir="langStore.isRtl ? 'rtl' : 'ltr'">
    <!-- MOBILE TOP BAR -->
    <header class="lg:hidden bg-slate-950 text-white px-4 py-3.5 flex items-center justify-between border-b border-slate-850 shadow-md z-40">
      <div class="flex items-center gap-3">
        <button @click="sidebarOpen = !sidebarOpen" :aria-expanded="sidebarOpen" :aria-label="sidebarOpen ? 'إغلاق القائمة' : 'فتح القائمة'" class="p-2 rounded-xl bg-slate-900 text-amber-400 hover:bg-slate-800 transition-colors">
          <span class="text-xl" aria-hidden="true">☰</span>
        </button>
        <div class="h-9 px-2.5 py-1 bg-slate-950 rounded-xl border border-amber-500/30 flex items-center">
          <img src="/logo.png" alt="Raseel Travels" class="h-6 w-auto object-contain" />
        </div>
      </div>

      <div class="flex items-center gap-2">
        <LanguageToggle dark />
        <span class="text-[10px] px-2 py-0.5 rounded-full font-bold" :class="authStore.currentRole.badgeClass">
          {{ authStore.currentUser?.name.split(' ')[0] }}
        </span>
        <button @click="handleLogout" class="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-100 text-[11px] font-black">
          خروج
        </button>
      </div>
    </header>

    <!-- ADMIN SIDEBAR -->
    <AdminSidebar />

    <!-- BACKDROP FOR MOBILE SIDEBAR -->
    <div
      v-if="sidebarOpen"
      @click="sidebarOpen = false"
      class="fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-sm lg:hidden"
    ></div>

    <!-- MAIN ADMIN CONTENT AREA -->
    <div class="flex-1 flex flex-col min-w-0 min-h-screen">
      <!-- DESKTOP TOP BAR -->
      <header class="hidden lg:flex bg-white border-b border-slate-200 px-8 py-4 items-center justify-between sticky top-0 z-30 shadow-sm">
        <div class="flex items-center gap-4">
          <div>
            <h1 class="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <span>{{ currentTabTitle.icon }}</span>
              <span>{{ currentTabTitle.title }}</span>
            </h1>
            <div class="text-xs text-slate-500 font-medium">{{ currentTabTitle.subtitle }}</div>
          </div>
        </div>

        <div class="flex items-center gap-4">
          <!-- Kuwait Time -->
          <div class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 font-semibold font-mono">
            <span>🇰🇼</span>
            <span>الكويت (GMT+3): <strong>{{ kuwaitTime }}</strong></span>
          </div>

          <!-- Current account (switching accounts requires signing in again) -->
          <div class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">
            <span>الحساب الحالي:</span>
            <span class="px-2 py-0.5 rounded-md bg-amber-200 text-slate-950 font-black text-[10px]">
              {{ authStore.currentUser?.name }} ({{ authStore.currentRole.nameAr }})
            </span>
          </div>

          <!-- Notification indicator -->
          <div class="relative">
            <button
              @click="notifyStore.notify('نظام المزامنة الفوري متصل ومحدث بالكامل', 'success', 3500, 'حالة النظام')"
              class="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center text-sm transition-colors"
              title="مركز التنبيهات"
            >
              🔔
            </button>
            <span
              v-if="bookingStore.pendingCount + b2bStore.pendingAgentsCount > 0"
              class="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] font-black flex items-center justify-center animate-pulse"
            >
              {{ bookingStore.pendingCount + b2bStore.pendingAgentsCount }}
            </span>
          </div>

          <!-- Public site shortcut -->
          <router-link
            to="/"
            target="_blank"
            class="px-3.5 py-2 rounded-xl bg-slate-950 text-white hover:bg-slate-800 text-xs font-bold transition-colors shadow-sm flex items-center gap-1.5"
          >
            <span>الموقع العام</span>
            <span class="text-amber-400">↗</span>
          </router-link>

          <LanguageToggle />

          <!-- Logout Button -->
          <button
            @click="handleLogout"
            class="px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold transition-colors border border-red-200"
            title="تسجيل الخروج"
          >
            خروج
          </button>
        </div>
      </header>

      <!-- ROLE PERMISSION WARNING IF ACCESS RESTRICTED -->
      <div v-if="isTabRestricted" class="p-8 max-w-4xl mx-auto my-12 text-center space-y-6">
        <div class="w-20 h-20 mx-auto rounded-3xl bg-amber-100 border-2 border-amber-300 flex items-center justify-center text-3xl">
          🔒
        </div>
        <div class="space-y-2">
          <h2 class="text-2xl font-black text-slate-900">غير مصرح بالوصول لهذا القسم</h2>
          <p class="text-sm text-slate-600 max-w-lg mx-auto">
            دورك الحالي <strong>({{ authStore.currentRole.nameAr }})</strong> لا يمتلك الصلاحية الكافية لعرض أو تعديل بيانات هذا القسم. الصلاحية مخصصة للـ 
            <span class="font-bold text-amber-700">Super Admin</span> أو المسؤول المعتمد.
          </p>
        </div>
        <div class="pt-4 flex justify-center gap-3">
          <button
            @click="goToAllowedHome"
            class="px-6 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs"
          >
            العودة للقسم المصرح به
          </button>
        </div>
      </div>

      <!-- MAIN TAB CONTENT (WHEN AUTHORIZED) -->
      <main v-else class="flex-1 p-4 sm:p-6 lg:p-8 space-y-8 max-w-7xl w-full mx-auto">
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

    <!-- ==================== LUXURY SLIDE-OVER DRAWER (من الجنب بشكل شيك) ==================== -->
    <AdminDrawer />

    <!-- ==================== LUXURY CONFIRMATION MODAL (بدل confirm المتصفح) ==================== -->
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

// All dashboard state lives in ./composables and is shared with the tab/editor/modal components
const { langStore, b2bStore, bookingStore, authStore, notifyStore, sidebarOpen, activeTab, isTabRestricted, goToAllowedHome, kuwaitTime, currentTabTitle, handleLogout } = createAdminContext()
</script>
