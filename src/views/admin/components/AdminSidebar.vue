<template>
  <aside
    class="fixed inset-y-0 start-0 z-50 w-72 bg-slate-900 text-slate-300 flex flex-col transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 lg:shrink-0"
    :class="sidebarOpen ? 'translate-x-0' : (langStore.isRtl ? 'translate-x-full' : '-translate-x-full')"
  >
    <!-- Brand & Header -->
    <div class="px-5 pt-5 pb-4 border-b border-white/10">
      <div class="flex items-center justify-between">
        <img src="/logo.png" alt="Raseel Travels" class="h-9 w-auto object-contain" />
        <button @click="sidebarOpen = false" class="lg:hidden h-9 w-9 flex items-center justify-center rounded-xl text-slate-400 hover:bg-white/5 hover:text-white transition-colors" :aria-label="langStore.t({ ar: 'إغلاق', en: 'Close' })">
          <AppIcon name="close" :size="18" />
        </button>
      </div>

      <div class="mt-3 flex items-center justify-between gap-2">
        <span class="text-[11px] text-slate-400 font-bold">
          {{ langStore.t({ ar: 'لوحة الإدارة المركزية • ERP', en: 'Central admin dashboard • ERP' }) }}
        </span>
        <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[10px] font-bold">
          <span class="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true"></span>
          ONLINE
        </span>
      </div>

      <!-- Current User Profile Card -->
      <div class="mt-4 p-2.5 rounded-xl bg-white/5 flex items-center gap-3">
        <img :src="authStore.currentUser?.avatar" alt="Avatar" class="w-9 h-9 rounded-lg object-cover bg-slate-800" />
        <div class="min-w-0">
          <div class="text-[13px] font-bold text-white truncate">{{ authStore.currentUser?.name }}</div>
          <div class="text-[11px] text-slate-400 truncate">{{ langStore.t({ ar: authStore.currentRole.nameAr, en: authStore.currentRole.nameEn }) }}</div>
        </div>
      </div>
    </div>

    <!-- Navigation Links -->
    <nav class="flex-1 overflow-y-auto px-3 py-4 space-y-5 text-[13px]" :aria-label="langStore.t({ ar: 'لوحة الإدارة المركزية • ERP', en: 'Central admin dashboard • ERP' })">
      <template v-for="group in navGroups" :key="group.key">
        <div v-if="group.items.some(i => isTabAllowed(i.tab))" class="space-y-0.5">
          <div class="px-3 pb-1.5 text-[11px] font-bold text-slate-500">{{ langStore.t(group.label) }}</div>
          <template v-for="item in group.items" :key="item.tab">
            <button
              v-if="isTabAllowed(item.tab)"
              @click="selectTab(item.tab)"
              class="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl transition-colors"
              :class="activeTab === item.tab ? 'bg-amber-400 text-slate-900 font-bold' : 'text-slate-300 hover:bg-white/5 hover:text-white'"
              :aria-current="activeTab === item.tab ? 'page' : undefined"
            >
              <span class="flex items-center gap-2.5 min-w-0">
                <AppIcon :name="item.icon" :size="17" class="shrink-0" :class="activeTab === item.tab ? 'text-white' : 'text-slate-400'" />
                <span class="truncate">{{ langStore.t(item.label) }}</span>
              </span>
              <span v-if="item.badge && item.badge() > 0" class="min-w-[20px] px-1.5 py-0.5 rounded-full text-[11px] font-bold text-center tabular" :class="item.badgeClass">
                {{ item.badge() }}
              </span>
              <span v-else-if="item.count" class="text-[11px] tabular" :class="activeTab === item.tab ? 'text-white/80' : 'text-slate-500'">({{ item.count() }})</span>
              <span v-else-if="item.tag" class="px-1.5 py-0.5 rounded-md text-[10px] font-bold" :class="activeTab === item.tab ? 'bg-white/15 text-white' : 'bg-white/5 text-slate-400'">{{ item.tag }}</span>
            </button>
          </template>
        </div>
      </template>
    </nav>

    <!-- Sidebar Footer -->
    <div class="p-3 border-t border-white/10">
      <router-link
        to="/"
        target="_blank"
        class="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-slate-300 hover:bg-white/5 hover:text-white text-[13px] font-bold transition-colors"
      >
        <span>{{ langStore.t({ ar: 'زيارة الموقع العام', en: 'Visit public site' }) }}</span>
        <AppIcon name="external" :size="15" />
      </router-link>
    </div>
  </aside>
</template>

<script setup>
// Admin navigation sidebar (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { langStore, b2bStore, bookingStore, packagesStore, destStore, offersStore, blogStore, reviewsStore, faqStore, authStore, sidebarOpen, isTabAllowed, activeTab, selectTab } = useAdmin()

// Sidebar groups; a group shows when at least one of its tabs is allowed
const navGroups = [
  {
    key: 'overview',
    label: { ar: 'الرئيسية والتحليلات', en: 'Overview & analytics' },
    items: [
      { tab: 'analytics', icon: 'chart', label: { ar: 'مؤشرات الأداء والتحليلات', en: 'KPIs & analytics' } }
    ]
  },
  {
    key: 'operations',
    label: { ar: 'العمليات والحجوزات', en: 'Operations & bookings' },
    items: [
      { tab: 'bookings', icon: 'ticket', label: { ar: 'الحجوزات والاستفسارات', en: 'Bookings & inquiries' }, badge: () => bookingStore.pendingCount, badgeClass: 'bg-red-600 text-white' },
      { tab: 'b2b', icon: 'briefcase', label: { ar: 'وكلاء وشركاء B2B', en: 'B2B agents & partners' }, badge: () => b2bStore.pendingAgentsCount, badgeClass: 'bg-amber-50 text-amber-700' }
    ]
  },
  {
    key: 'content',
    label: { ar: 'إدارة محتوى الموقع (CRUD)', en: 'Site content management (CRUD)' },
    items: [
      { tab: 'packages', icon: 'box', label: { ar: 'البرامج والرحلات السياحية', en: 'Tour packages & trips' }, count: () => packagesStore.packages.length },
      { tab: 'destinations', icon: 'globe', label: { ar: 'الوجهات السياحية', en: 'Destinations' }, count: () => destStore.destinations.length },
      { tab: 'offers', icon: 'tag', label: { ar: 'العروض والخصومات', en: 'Offers & discounts' }, count: () => offersStore.offers.length },
      { tab: 'blog', icon: 'pen', label: { ar: 'المدونة وأدلة السفر', en: 'Blog & travel guides' }, count: () => blogStore.posts.length },
      { tab: 'reviews', icon: 'star', label: { ar: 'التقييمات وتجارب العملاء', en: 'Reviews & testimonials' }, count: () => reviewsStore.reviews.length },
      { tab: 'faq', icon: 'question', label: { ar: 'الأسئلة الشائعة', en: 'FAQ' }, count: () => faqStore.faqs.length }
    ]
  },
  {
    key: 'seo',
    label: { ar: 'الأرشفة والظهور الرقمي', en: 'Indexing & online visibility' },
    items: [
      { tab: 'seo', icon: 'search', label: { ar: 'مركز التحكم الشامل في الـ SEO', en: 'SEO control center' }, tag: 'Google' }
    ]
  },
  {
    key: 'security',
    label: { ar: 'الأمان وإدارة الصلاحيات', en: 'Security & permissions' },
    items: [
      { tab: 'users', icon: 'shield', label: { ar: 'المستخدمين وفصل الصلاحيات', en: 'Users & roles' }, tag: 'RBAC' }
    ]
  }
]
</script>
