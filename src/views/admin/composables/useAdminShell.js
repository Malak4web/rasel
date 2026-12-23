import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { allowedTabsFor } from '../../../utils/adminTabs'
import { tr } from '../../../i18n'

// Admin dashboard: shell (split out of AdminDashboardView.vue)
export function useAdminShell(ctx) {
  const { analyticsStore, b2bStore, bookingStore, packagesStore, destStore, offersStore, blogStore, reviewsStore, faqStore, seoStore, authStore, notifyStore, route, router } = ctx

  const sidebarOpen = ref(false)

  // Tabs follow the permissions the server granted (see src/utils/adminTabs.js)
  const allowedTabs = computed(() => allowedTabsFor(authStore.can))

  const isTabAllowed = (tab) => {
    return allowedTabs.value.includes(tab)
  }

  const getInitialTab = () => {
    const allowed = allowedTabsFor(authStore.can)
    const queryTab = route.query.tab
    if (queryTab && allowed.includes(queryTab)) return queryTab
    return allowed[0] || 'analytics'
  }

  const activeTab = ref(getInitialTab())

  const isTabRestricted = computed(() => {
    return !isTabAllowed(activeTab.value)
  })

  const ensureAllowedTab = () => {
    // If user is a customer, redirect directly to their dedicated customer portal
    if (authStore.currentUser?.role === 'customer') {
      router.push('/customer/dashboard')
      return
    }
    if (!isTabAllowed(activeTab.value)) {
      const fallbackTab = allowedTabs.value[0] || 'analytics'
      activeTab.value = fallbackTab
      router.replace({ query: { ...route.query, tab: fallbackTab } })
    }
  }

  const goToAllowedHome = () => {
    const fallback = allowedTabs.value[0] || 'analytics'
    selectTab(fallback)
  }

  // Clock for Kuwait Time
  const kuwaitTime = ref('')

  let timer = null

  const updateClock = () => {
    const d = new Date()
    kuwaitTime.value = d.toLocaleTimeString('ar-KW', { timeZone: 'Asia/Kuwait', hour: '2-digit', minute: '2-digit', second: '2-digit' })
  }

  const handleRouteQuery = () => {
    if (route.query.tab && isTabAllowed(route.query.tab)) {
      activeTab.value = route.query.tab
    } else {
      ensureAllowedTab()
    }
    if (route.query.editPkg && authStore.can('packages.manage')) {
      const target = packagesStore.packages.find(p => String(p.id) === String(route.query.editPkg) || p.slug === route.query.editPkg)
      // Packages may still be loading; onMounted calls this again once they are
      if (!target) return
      activeTab.value = 'packages'
      ctx.openPackageDrawer(target)
      consumeDeepLink()
    } else if (route.query.addPkg && authStore.can('packages.manage')) {
      activeTab.value = 'packages'
      ctx.openPackageDrawer(null)
      consumeDeepLink()
    }
  }

  // The link has done its job: remove it from the URL so later navigation is not hijacked
  const consumeDeepLink = () => {
    const { editPkg, addPkg, ...rest } = route.query
    router.replace({ query: { ...rest, tab: 'packages' } })
  }

  // Tab Headers Dictionary
  const currentTabTitle = computed(() => {
    const map = {
      analytics: { icon: '📊', title: tr('مؤشرات الأداء والتحليلات', 'Performance & Analytics'), subtitle: tr('نظرة شاملة على حركة الزيارات، نمو المبيعات ومصادر الوصول', 'A complete overview of traffic, sales growth and acquisition channels') },
      bookings: { icon: '📋', title: tr('إدارة الحجوزات والاستفسارات', 'Bookings & Inquiries'), subtitle: tr('متابعة وتأكيد طلبات المسافرين والتواصل الفوري عبر الواتساب', 'Track and confirm traveler requests and reach out instantly on WhatsApp') },
      b2b: { icon: '💼', title: tr('بوابة وكلاء وشركاء B2B والعملاء', 'B2B Agents, Partners & Clients Portal'), subtitle: tr('التحكم الكامل في نسب الخصم والعمولات، شحن المحافظ وتحديث الحسابات', 'Full control over discounts, commissions, wallet funding and account updates') },
      packages: { icon: '📦', title: tr('كتالوج البرامج والرحلات السياحية', 'Tour Packages & Trips Catalog'), subtitle: tr('إضافة وتعديل باقات السفر وأسعارها بالدينار الكويتي', 'Add and edit travel packages and their prices in KWD') },
      destinations: { icon: '🌍', title: tr('إدارة الوجهات السياحية', 'Destinations'), subtitle: tr('إضافة الوجهات العالمية وتحديد الوجهات المميزة', 'Add worldwide destinations and choose featured ones') },
      offers: { icon: '🏷️', title: tr('العروض والخصومات الخاصة', 'Special Offers & Discounts'), subtitle: tr('إدارة عروض المواسم والتخفيضات الحصرية', 'Manage seasonal offers and exclusive deals') },
      blog: { icon: '✍️', title: tr('المدونة وأدلة السفر', 'Blog & Travel Guides'), subtitle: tr('نشر مقالات السفر والأدلة السياحية المعززة للـ SEO', 'Publish SEO-optimized travel articles and guides') },
      reviews: { icon: '⭐', title: tr('التقييمات وتجارب العملاء', 'Reviews & Customer Experiences'), subtitle: tr('مراجعة واعتماد تجارب المسافرين في الصفحة الرئيسية', 'Review and approve traveler experiences shown on the homepage') },
      faq: { icon: '❓', title: tr('الأسئلة الشائعة (FAQ)', 'Frequently Asked Questions (FAQ)'), subtitle: tr('إدارة إجابات استفسارات المسافرين وسياسات الحجز', 'Manage answers to traveler questions and booking policies') },
      seo: { icon: '🌐', title: tr('مركز التحكم الشامل في الـ SEO', 'SEO Control Center'), subtitle: tr('ضبط الميتا لكل صفحة، Schema.org ومحاكي نتائج بحث جوجل', 'Per-page meta tags, Schema.org and a Google search results preview') },
      users: { icon: '👥', title: tr('المستخدمين وفصل الصلاحيات (RBAC)', 'Users & Role-Based Access (RBAC)'), subtitle: tr('إدارة حسابات الفريق والصلاحيات وتأمين المنظومة', 'Manage team accounts and permissions and keep the system secure') }
    }
    return map[activeTab.value] || map.analytics
  })

  const selectTab = (tab) => {
    if (!isTabAllowed(tab)) {
      notifyStore.notify(tr('غير مصرح لحسابك بعرض هذا القسم وفق صلاحياتك الحالية', 'Your account is not allowed to view this section with its current permissions'), 'warning', 3000)
      return
    }
    activeTab.value = tab
    sidebarOpen.value = false
    // Drop one-shot deep-link params (editPkg/addPkg); keeping them re-opened the packages tab on every click
    const { editPkg, addPkg, ...rest } = route.query
    router.replace({ query: { ...rest, tab } })
  }

  const handleLogout = async () => {
    await authStore.logout()
    notifyStore.notify(tr('تم تسجيل الخروج بنجاح', 'Signed out successfully'), 'info', 3000)
    router.push('/login')
  }

  onMounted(async () => {
    updateClock()
    timer = setInterval(updateClock, 1000)
    ensureAllowedTab()
    handleRouteQuery()
    try {
      await Promise.allSettled([
        packagesStore.fetchPackages(),
        destStore.fetchDestinations(),
        offersStore.fetchOffers({ admin: authStore.can('offers.manage') }),
        blogStore.fetchPosts({ admin: authStore.can('blog.manage') }),
        reviewsStore.fetchReviews({ admin: authStore.can('reviews.manage') }),
        faqStore.fetchFaqs({ admin: authStore.can('faq.manage') }),
        authStore.can('bookings.view') ? bookingStore.fetchInquiries() : null,
        authStore.can('bookings.view') ? bookingStore.fetchContactMessages() : null,
        (authStore.can('b2b.manage') || authStore.can('users.manage')) ? b2bStore.fetchAgents() : null,
        authStore.can('b2b.manage') ? b2bStore.fetchTiers() : null,
        authStore.can('b2b.manage') ? b2bStore.fetchTopupRequests({ admin: true, status: 'pending' }) : null,
        authStore.can('users.manage') ? authStore.fetchRoles() : null,
        authStore.can('bookings.view') ? b2bStore.fetchAdminB2BBookings() : null,
        authStore.can('seo.manage') ? seoStore.fetchPagesSeo() : null
      ])
      if (route.query.editPkg) handleRouteQuery()
    } catch (err) {
      console.warn('Live API sync error in AdminDashboard:', err)
    }
  })

  watch(() => authStore.currentUser?.id, () => {
    ensureAllowedTab()
  })

  watch(() => route.query, () => {
    handleRouteQuery()
  })

  onUnmounted(() => {
    if (timer) clearInterval(timer)
  })

  watch(activeTab, (tab) => {
    if (tab === 'analytics' && authStore.can('analytics.view')) analyticsStore.fetchAnalytics()
    if (tab === 'users' && authStore.can('users.manage')) {
      authStore.fetchUsers()
      authStore.fetchRoles()
    }
  }, { immediate: true })

  return { sidebarOpen, allowedTabs, isTabAllowed, activeTab, isTabRestricted, ensureAllowedTab, goToAllowedHome, kuwaitTime, updateClock, handleRouteQuery, consumeDeepLink, currentTabTitle, selectTab, handleLogout }
}
