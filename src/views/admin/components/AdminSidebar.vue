<template>
  <aside
    class="fixed inset-y-0 right-0 z-50 w-72 bg-slate-950 text-slate-300 flex flex-col justify-between border-l border-slate-850 shadow-2xl transition-transform duration-300 lg:static lg:translate-x-0"
    :class="sidebarOpen ? 'translate-x-0' : 'translate-x-full'"
  >
    <!-- Brand & Header -->
    <div class="p-5 border-b border-slate-850">
      <div class="flex items-center justify-between">
        <div class="h-11 px-3 py-1 bg-slate-950 rounded-2xl border border-amber-500/40 flex items-center shadow-inner">
          <img src="/logo.png" alt="Raseel Travels" class="h-8 w-auto object-contain" />
        </div>
        <button @click="sidebarOpen = false" class="lg:hidden text-slate-400 hover:text-white p-1" :aria-label="langStore.t({ ar: 'إغلاق', en: 'Close' })">
          <span aria-hidden="true">✕</span>
        </button>
      </div>

      <div class="mt-3 flex items-center justify-between">
        <span class="text-[10px] uppercase tracking-wider text-amber-400 font-black">
          {{ langStore.t({ ar: 'لوحة الإدارة المركزية • ERP', en: 'Central admin dashboard • ERP' }) }}
        </span>
        <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[9px] font-black border border-emerald-500/30">
          ONLINE
        </span>
      </div>

      <!-- Current User Profile Card -->
      <div class="mt-4 p-3 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <img :src="authStore.currentUser?.avatar" alt="Avatar" class="w-10 h-10 rounded-xl object-cover border border-amber-400/50" />
          <div class="overflow-hidden">
            <div class="text-xs font-bold text-white truncate max-w-[120px]">{{ authStore.currentUser?.name }}</div>
            <div class="text-[10px] text-amber-300 truncate font-medium">{{ langStore.t({ ar: authStore.currentRole.nameAr, en: authStore.currentRole.nameEn }) }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Navigation Links -->
    <nav class="flex-1 overflow-y-auto p-4 space-y-6 text-xs font-medium">
      <!-- GROUP 1: OVERVIEW -->
      <div v-if="isTabAllowed('analytics')" class="space-y-1">
        <div class="px-3 text-[10px] font-black uppercase tracking-wider text-slate-500">{{ langStore.t({ ar: 'الرئيسية والتحليلات', en: 'Overview & analytics' }) }}</div>
        <button
          @click="selectTab('analytics')"
          class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all"
          :class="activeTab === 'analytics' ? 'bg-amber-400 text-slate-950 font-black shadow-md' : 'text-slate-300 hover:bg-slate-900 hover:text-white'"
        >
          <div class="flex items-center gap-2.5">
            <span>📊</span>
            <span>{{ langStore.t({ ar: 'مؤشرات الأداء والتحليلات', en: 'KPIs & analytics' }) }}</span>
          </div>
        </button>
      </div>

      <!-- GROUP 2: OPERATIONS & BOOKINGS -->
      <div v-if="isTabAllowed('bookings') || isTabAllowed('b2b')" class="space-y-1">
        <div class="px-3 text-[10px] font-black uppercase tracking-wider text-slate-500">{{ langStore.t({ ar: 'العمليات والحجوزات', en: 'Operations & bookings' }) }}</div>
        
        <button
          v-if="isTabAllowed('bookings')"
          @click="selectTab('bookings')"
          class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all"
          :class="activeTab === 'bookings' ? 'bg-amber-400 text-slate-950 font-black shadow-md' : 'text-slate-300 hover:bg-slate-900 hover:text-white'"
        >
          <div class="flex items-center gap-2.5">
            <span>📋</span>
            <span>{{ langStore.t({ ar: 'الحجوزات والاستفسارات', en: 'Bookings & inquiries' }) }}</span>
          </div>
          <span v-if="bookingStore.pendingCount > 0" class="px-2 py-0.5 rounded-full bg-red-500 text-white text-[10px] font-black animate-pulse">
            {{ bookingStore.pendingCount }}
          </span>
        </button>

        <button
          v-if="isTabAllowed('b2b')"
          @click="selectTab('b2b')"
          class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all"
          :class="activeTab === 'b2b' ? 'bg-amber-400 text-slate-950 font-black shadow-md' : 'text-slate-300 hover:bg-slate-900 hover:text-white'"
        >
          <div class="flex items-center gap-2.5">
            <span>💼</span>
            <span>{{ langStore.t({ ar: 'وكلاء وشركاء B2B', en: 'B2B agents & partners' }) }}</span>
          </div>
          <span v-if="b2bStore.pendingAgentsCount > 0" class="px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black">
            {{ b2bStore.pendingAgentsCount }}
          </span>
        </button>
      </div>

      <!-- GROUP 3: CATALOG & CONTENT CRUD -->
      <div v-if="isTabAllowed('packages') || isTabAllowed('destinations') || isTabAllowed('offers') || isTabAllowed('blog') || isTabAllowed('reviews') || isTabAllowed('faq')" class="space-y-1">
        <div class="px-3 text-[10px] font-black uppercase tracking-wider text-slate-500">{{ langStore.t({ ar: 'إدارة محتوى الموقع (CRUD)', en: 'Site content management (CRUD)' }) }}</div>
        
        <button
          v-if="isTabAllowed('packages')"
          @click="selectTab('packages')"
          class="w-full flex items-center justify-between px-3.5 py-2 rounded-xl transition-all"
          :class="activeTab === 'packages' ? 'bg-amber-400 text-slate-950 font-black shadow-md' : 'text-slate-300 hover:bg-slate-900 hover:text-white'"
        >
          <div class="flex items-center gap-2.5">
            <span>📦</span>
            <span>{{ langStore.t({ ar: 'البرامج والرحلات السياحية', en: 'Tour packages & trips' }) }}</span>
          </div>
          <span class="text-[10px] text-slate-400">({{ packagesStore.packages.length }})</span>
        </button>

        <button
          v-if="isTabAllowed('destinations')"
          @click="selectTab('destinations')"
          class="w-full flex items-center justify-between px-3.5 py-2 rounded-xl transition-all"
          :class="activeTab === 'destinations' ? 'bg-amber-400 text-slate-950 font-black shadow-md' : 'text-slate-300 hover:bg-slate-900 hover:text-white'"
        >
          <div class="flex items-center gap-2.5">
            <span>🌍</span>
            <span>{{ langStore.t({ ar: 'الوجهات السياحية', en: 'Destinations' }) }}</span>
          </div>
          <span class="text-[10px] text-slate-400">({{ destStore.destinations.length }})</span>
        </button>

        <button
          v-if="isTabAllowed('offers')"
          @click="selectTab('offers')"
          class="w-full flex items-center justify-between px-3.5 py-2 rounded-xl transition-all"
          :class="activeTab === 'offers' ? 'bg-amber-400 text-slate-950 font-black shadow-md' : 'text-slate-300 hover:bg-slate-900 hover:text-white'"
        >
          <div class="flex items-center gap-2.5">
            <span>🏷️</span>
            <span>{{ langStore.t({ ar: 'العروض والخصومات', en: 'Offers & discounts' }) }}</span>
          </div>
          <span class="text-[10px] text-slate-400">({{ offersStore.offers.length }})</span>
        </button>

        <button
          v-if="isTabAllowed('blog')"
          @click="selectTab('blog')"
          class="w-full flex items-center justify-between px-3.5 py-2 rounded-xl transition-all"
          :class="activeTab === 'blog' ? 'bg-amber-400 text-slate-950 font-black shadow-md' : 'text-slate-300 hover:bg-slate-900 hover:text-white'"
        >
          <div class="flex items-center gap-2.5">
            <span>✍️</span>
            <span>{{ langStore.t({ ar: 'المدونة وأدلة السفر', en: 'Blog & travel guides' }) }}</span>
          </div>
          <span class="text-[10px] text-slate-400">({{ blogStore.posts.length }})</span>
        </button>

        <button
          v-if="isTabAllowed('reviews')"
          @click="selectTab('reviews')"
          class="w-full flex items-center justify-between px-3.5 py-2 rounded-xl transition-all"
          :class="activeTab === 'reviews' ? 'bg-amber-400 text-slate-950 font-black shadow-md' : 'text-slate-300 hover:bg-slate-900 hover:text-white'"
        >
          <div class="flex items-center gap-2.5">
            <span>⭐</span>
            <span>{{ langStore.t({ ar: 'التقييمات وتجارب العملاء', en: 'Reviews & testimonials' }) }}</span>
          </div>
          <span class="text-[10px] text-slate-400">({{ reviewsStore.reviews.length }})</span>
        </button>

        <button
          v-if="isTabAllowed('faq')"
          @click="selectTab('faq')"
          class="w-full flex items-center justify-between px-3.5 py-2 rounded-xl transition-all"
          :class="activeTab === 'faq' ? 'bg-amber-400 text-slate-950 font-black shadow-md' : 'text-slate-300 hover:bg-slate-900 hover:text-white'"
        >
          <div class="flex items-center gap-2.5">
            <span>❓</span>
            <span>{{ langStore.t({ ar: 'الأسئلة الشائعة', en: 'FAQ' }) }}</span>
          </div>
          <span class="text-[10px] text-slate-400">({{ faqStore.faqs.length }})</span>
        </button>
      </div>

      <!-- GROUP 4: SEO ENGINE -->
      <div v-if="isTabAllowed('seo')" class="space-y-1">
        <div class="px-3 text-[10px] font-black uppercase tracking-wider text-slate-500">{{ langStore.t({ ar: 'الأرشفة والظهور الرقمي', en: 'Indexing & online visibility' }) }}</div>
        
        <button
          @click="selectTab('seo')"
          class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all"
          :class="activeTab === 'seo' ? 'bg-amber-400 text-slate-950 font-black shadow-md' : 'text-slate-300 hover:bg-slate-900 hover:text-white'"
        >
          <div class="flex items-center gap-2.5">
            <span>🌐</span>
            <span>{{ langStore.t({ ar: 'مركز التحكم الشامل في الـ SEO', en: 'SEO control center' }) }}</span>
          </div>
          <span class="px-1.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 text-[9px] font-black">Google</span>
        </button>
      </div>

      <!-- GROUP 5: SECURITY & RBAC -->
      <div v-if="isTabAllowed('users')" class="space-y-1">
        <div class="px-3 text-[10px] font-black uppercase tracking-wider text-slate-500">{{ langStore.t({ ar: 'الأمان وإدارة الصلاحيات', en: 'Security & permissions' }) }}</div>
        
        <button
          @click="selectTab('users')"
          class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all"
          :class="activeTab === 'users' ? 'bg-amber-400 text-slate-950 font-black shadow-md' : 'text-slate-300 hover:bg-slate-900 hover:text-white'"
        >
          <div class="flex items-center gap-2.5">
            <span>👥</span>
            <span>{{ langStore.t({ ar: 'المستخدمين وفصل الصلاحيات', en: 'Users & roles' }) }}</span>
          </div>
          <span class="px-1.5 py-0.5 rounded-md bg-purple-500/20 text-purple-300 text-[9px] font-black">RBAC</span>
        </button>
      </div>
    </nav>

    <!-- Sidebar Footer -->
    <div class="p-4 border-t border-slate-850 space-y-2">
      <router-link
        to="/"
        target="_blank"
        class="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-850 text-slate-200 text-xs font-bold transition-all border border-slate-800"
      >
        <span>{{ langStore.t({ ar: 'زيارة الموقع العام', en: 'Visit public site' }) }}</span>
        <span class="text-amber-400">↗</span>
      </router-link>

    </div>
  </aside>
</template>

<script setup>
// Admin navigation sidebar (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { langStore, b2bStore, bookingStore, packagesStore, destStore, offersStore, blogStore, reviewsStore, faqStore, authStore, sidebarOpen, isTabAllowed, activeTab, selectTab } = useAdmin()
</script>
