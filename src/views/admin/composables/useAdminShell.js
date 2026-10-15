import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { allowedTabsFor } from '../../../utils/adminTabs'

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
    if (route.query.editPkg) {
      const target = packagesStore.packages.find(p => String(p.id) === String(route.query.editPkg) || p.slug === route.query.editPkg)
      // Packages may still be loading; onMounted calls this again once they are
      if (!target) return
      activeTab.value = 'packages'
      ctx.openPackageDrawer(target)
      consumeDeepLink()
    } else if (route.query.addPkg) {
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
      analytics: { icon: '📊', title: 'مؤشرات الأداء والتحليلات', subtitle: 'نظرة شاملة على حركة الزيارات، نمو المبيعات ومصادر الوصول' },
      bookings: { icon: '📋', title: 'إدارة الحجوزات والاستفسارات', subtitle: 'متابعة وتأكيد طلبات المسافرين والتواصل الفوري عبر الواتساب' },
      b2b: { icon: '💼', title: 'بوابة وكلاء وشركاء B2B والعملاء', subtitle: 'التحكم الكامل في نسب الخصم والعمولات، شحن المحافظ وتحديث الحسابات' },
      packages: { icon: '📦', title: 'كتالوج البرامج والرحلات السياحية', subtitle: 'إضافة وتعديل باقات السفر وأسعارها بالدينار الكويتي' },
      destinations: { icon: '🌍', title: 'إدارة الوجهات السياحية', subtitle: 'إضافة الوجهات العالمية وتحديد الوجهات المميزة' },
      offers: { icon: '🏷️', title: 'العروض والخصومات الخاصة', subtitle: 'إدارة عروض المواسم والتخفيضات الحصرية' },
      blog: { icon: '✍️', title: 'المدونة وأدلة السفر', subtitle: 'نشر مقالات السفر والأدلة السياحية المعززة للـ SEO' },
      reviews: { icon: '⭐', title: 'التقييمات وتجارب العملاء', subtitle: 'مراجعة واعتماد تجارب المسافرين في الصفحة الرئيسية' },
      faq: { icon: '❓', title: 'الأسئلة الشائعة (FAQ)', subtitle: 'إدارة إجابات استفسارات المسافرين وسياسات الحجز' },
      seo: { icon: '🌐', title: 'مركز التحكم الشامل في الـ SEO', subtitle: 'ضبط الميتا لكل صفحة، Schema.org ومحاكي نتائج بحث جوجل' },
      users: { icon: '👥', title: 'المستخدمين وفصل الصلاحيات (RBAC)', subtitle: 'إدارة حسابات الفريق والصلاحيات وتأمين المنظومة' }
    }
    return map[activeTab.value] || map.analytics
  })

  const selectTab = (tab) => {
    if (!isTabAllowed(tab)) {
      notifyStore.notify('غير مصرح لحسابك بعرض هذا القسم وفق صلاحياتك الحالية', 'warning', 3000)
      return
    }
    activeTab.value = tab
    sidebarOpen.value = false
    // Drop one-shot deep-link params (editPkg/addPkg); keeping them re-opened the packages tab on every click
    const { editPkg, addPkg, ...rest } = route.query
    router.replace({ query: { ...rest, tab } })
  }

  const handleLogout = () => {
    authStore.logout()
    notifyStore.notify('تم تسجيل الخروج بنجاح', 'info', 3000)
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
        bookingStore.fetchInquiries(),
        b2bStore.fetchAgents(),
        authStore.can('bookings.view') ? b2bStore.fetchAdminB2BBookings() : null,
        seoStore.fetchPagesSeo()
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
    if (tab === 'users' && authStore.can('users.manage')) authStore.fetchUsers()
  }, { immediate: true })

  return { sidebarOpen, allowedTabs, isTabAllowed, activeTab, isTabRestricted, ensureAllowedTab, goToAllowedHome, kuwaitTime, updateClock, handleRouteQuery, consumeDeepLink, currentTabTitle, selectTab, handleLogout }
}
