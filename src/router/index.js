import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/authStore'
import { useLanguageStore } from '../stores/languageStore'
import HomeView from '../views/HomeView.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: HomeView,
    meta: { title: { ar: 'الرئيسية | شركة رسيل للسياحة والسفر', en: 'Home | Raseel Travel & Tourism' } }
  },
  {
    path: '/about',
    name: 'About',
    component: () => import('../views/AboutView.vue'),
    meta: { title: { ar: 'من نحن | شركة رسيل للسياحة والسفر', en: 'About Us | Raseel Travel & Tourism' } }
  },
  {
    path: '/packages',
    name: 'Packages',
    component: () => import('../views/PackagesView.vue'),
    meta: { title: { ar: 'البرامج السياحية | شركة رسيل للسياحة والسفر', en: 'Travel Packages | Raseel Travel & Tourism' } }
  },
  {
    path: '/packages/:slug',
    name: 'PackageDetail',
    component: () => import('../views/PackageDetailView.vue'),
    meta: { title: { ar: 'تفاصيل البرنامج السياحي | شركة رسيل للسياحة والسفر', en: 'Package Details | Raseel Travel & Tourism' } }
  },
  {
    path: '/destinations',
    name: 'Destinations',
    component: () => import('../views/DestinationsView.vue'),
    meta: { title: { ar: 'الوجهات السياحية | شركة رسيل للسياحة والسفر', en: 'Destinations | Raseel Travel & Tourism' } }
  },
  {
    path: '/offers',
    name: 'Offers',
    component: () => import('../views/OffersView.vue'),
    meta: { title: { ar: 'العروض الخاصة والموسمية | شركة رسيل للسياحة والسفر', en: 'Special & Seasonal Offers | Raseel Travel & Tourism' } }
  },
  {
    path: '/booking',
    name: 'BookingInquiry',
    component: () => import('../views/BookingInquiryView.vue'),
    meta: { title: { ar: 'طلب حجز واستفسار سريع | شركة رسيل للسياحة والسفر', en: 'Quick Booking & Inquiry | Raseel Travel & Tourism' } }
  },
  {
    path: '/blog',
    name: 'Blog',
    component: () => import('../views/BlogView.vue'),
    meta: { title: { ar: 'المدونة وأدلة السفر | شركة رسيل للسياحة والسفر', en: 'Blog & Travel Guides | Raseel Travel & Tourism' } }
  },
  {
    path: '/blog/:slug',
    name: 'BlogPost',
    component: () => import('../views/BlogPostView.vue'),
    meta: { title: { ar: 'دليل السفر | شركة رسيل للسياحة والسفر', en: 'Travel Guide | Raseel Travel & Tourism' } }
  },
  {
    path: '/reviews',
    name: 'GalleryReviews',
    component: () => import('../views/GalleryReviewsView.vue'),
    meta: { title: { ar: 'معرض الصور وتجارب العملاء | شركة رسيل للسياحة والسفر', en: 'Gallery & Customer Stories | Raseel Travel & Tourism' } }
  },
  {
    path: '/faq',
    name: 'Faq',
    component: () => import('../views/FaqView.vue'),
    meta: { title: { ar: 'الأسئلة الشائعة | شركة رسيل للسياحة والسفر', en: 'FAQ | Raseel Travel & Tourism' } }
  },
  {
    path: '/contact',
    name: 'Contact',
    component: () => import('../views/ContactView.vue'),
    meta: { title: { ar: 'تواصل معنا | شركة رسيل للسياحة والسفر', en: 'Contact Us | Raseel Travel & Tourism' } }
  },
  {
    path: '/policies',
    name: 'Policies',
    component: () => import('../views/PoliciesView.vue'),
    meta: { title: { ar: 'السياسات والشروط والأحكام | شركة رسيل للسياحة والسفر', en: 'Policies, Terms & Conditions | Raseel Travel & Tourism' } }
  },
  // Dedicated RBAC Login View
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/LoginView.vue'),
    meta: { title: { ar: 'تسجيل الدخول للمنظومة | شركة رسيل للسياحة والسفر', en: 'Sign In | Raseel Travel & Tourism' }, layout: 'app' }
  },
  // Dedicated Customer & B2B Partner Dashboard
  {
    path: '/customer/dashboard',
    name: 'CustomerDashboard',
    component: () => import('../views/customer/CustomerDashboardView.vue'),
    meta: { title: { ar: 'لوحة تحكم حساب العميل والوكيل | شركة رسيل للسياحة والسفر', en: 'Customer & Agent Dashboard | Raseel Travel & Tourism' }, requiresAuth: true, requiresCustomer: true, layout: 'app' }
  },
  // B2B Section
  {
    path: '/b2b',
    name: 'B2BPortal',
    component: () => import('../views/b2b/B2BPortalView.vue'),
    meta: { title: { ar: 'بوابة حجز الوكلاء والشركاء B2B | شركة رسيل للسياحة والسفر', en: 'B2B Agents & Partners Booking Portal | Raseel Travel & Tourism' }, requiresAuth: true, requiresCustomer: true }
  },
  {
    path: '/b2b/register',
    name: 'B2BRegister',
    component: () => import('../views/b2b/B2BRegisterView.vue'),
    meta: { title: { ar: 'تسجيل وكيل جديد B2B | شركة رسيل للسياحة والسفر', en: 'New B2B Agent Registration | Raseel Travel & Tourism' } }
  },
  // Admin & Analytics Dashboard
  {
    path: '/admin',
    name: 'AdminDashboard',
    component: () => import('../views/admin/AdminDashboardView.vue'),
    meta: { title: { ar: 'لوحة تحكم الإدارة ومراقبة الإحصائيات | شركة رسيل للسياحة', en: 'Admin Dashboard & Analytics | Raseel Tourism' }, requiresAuth: true, requiresStaff: true, layout: 'app' }
  },
  // Anything else: a real 404 page instead of a blank screen
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('../views/NotFoundView.vue'),
    meta: { title: { ar: 'الصفحة غير موجودة | شركة رسيل للسياحة والسفر', en: 'Page Not Found | Raseel Travel & Tourism' } }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0 }
    }
  }
})

router.beforeEach(async (to) => {
  if (to.meta.title) {
    // Titles are { ar, en }; resolved here so they follow the language chosen at navigation time
    document.title = useLanguageStore().t(to.meta.title)
  }

  if (!to.meta.requiresAuth) return true

  const authStore = useAuthStore()
  const toLogin = { path: '/login', query: { redirect: to.fullPath } }

  // A token in localStorage proves nothing on its own: the server must confirm it once per page load.
  if (!(await authStore.ensureSession())) return toLogin

  const role = authStore.currentUser?.role

  if (to.meta.requiresStaff && role === 'customer') {
    return { path: '/customer/dashboard' }
  }

  if (to.meta.requiresCustomer && role !== 'customer') {
    return { path: '/admin' }
  }

  return true
})

// SEO settings from the admin panel override the static route titles on public pages (lazy-loaded off critical path)
router.afterEach((to) => {
  if (!to.meta.requiresAuth) {
    import('../utils/seoHead').then(({ applyPageSeo }) => applyPageSeo(to))
  }
})

// Redirect away from protected routes immediately if the server rejects the session with 401
if (typeof window !== 'undefined') {
  window.addEventListener('raseel_unauthorized', () => {
    const current = router.currentRoute.value
    if (current?.meta?.requiresAuth && current.path !== '/login') {
      router.replace({ path: '/login', query: { redirect: current.fullPath } })
    }
  })
}

export default router
