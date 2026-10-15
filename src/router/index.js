import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/authStore'
import { applyPageSeo } from '../utils/seoHead'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/HomeView.vue'),
    meta: { title: 'الرئيسية | شركة رسيل للسياحة والسفر' }
  },
  {
    path: '/about',
    name: 'About',
    component: () => import('../views/AboutView.vue'),
    meta: { title: 'من نحن | شركة رسيل للسياحة والسفر' }
  },
  {
    path: '/packages',
    name: 'Packages',
    component: () => import('../views/PackagesView.vue'),
    meta: { title: 'البرامج السياحية | شركة رسيل للسياحة والسفر' }
  },
  {
    path: '/packages/:slug',
    name: 'PackageDetail',
    component: () => import('../views/PackageDetailView.vue'),
    meta: { title: 'تفاصيل البرنامج السياحي | شركة رسيل للسياحة والسفر' }
  },
  {
    path: '/destinations',
    name: 'Destinations',
    component: () => import('../views/DestinationsView.vue'),
    meta: { title: 'الوجهات السياحية | شركة رسيل للسياحة والسفر' }
  },
  {
    path: '/offers',
    name: 'Offers',
    component: () => import('../views/OffersView.vue'),
    meta: { title: 'العروض الخاصة والموسمية | شركة رسيل للسياحة والسفر' }
  },
  {
    path: '/booking',
    name: 'BookingInquiry',
    component: () => import('../views/BookingInquiryView.vue'),
    meta: { title: 'طلب حجز واستفسار سريع | شركة رسيل للسياحة والسفر' }
  },
  {
    path: '/blog',
    name: 'Blog',
    component: () => import('../views/BlogView.vue'),
    meta: { title: 'المدونة وأدلة السفر | شركة رسيل للسياحة والسفر' }
  },
  {
    path: '/blog/:slug',
    name: 'BlogPost',
    component: () => import('../views/BlogPostView.vue'),
    meta: { title: 'دليل السفر | شركة رسيل للسياحة والسفر' }
  },
  {
    path: '/reviews',
    name: 'GalleryReviews',
    component: () => import('../views/GalleryReviewsView.vue'),
    meta: { title: 'معرض الصور وتجارب العملاء | شركة رسيل للسياحة والسفر' }
  },
  {
    path: '/faq',
    name: 'Faq',
    component: () => import('../views/FaqView.vue'),
    meta: { title: 'الأسئلة الشائعة | شركة رسيل للسياحة والسفر' }
  },
  {
    path: '/contact',
    name: 'Contact',
    component: () => import('../views/ContactView.vue'),
    meta: { title: 'تواصل معنا | شركة رسيل للسياحة والسفر' }
  },
  {
    path: '/policies',
    name: 'Policies',
    component: () => import('../views/PoliciesView.vue'),
    meta: { title: 'السياسات والشروط والأحكام | شركة رسيل للسياحة والسفر' }
  },
  // Dedicated RBAC Login View
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/LoginView.vue'),
    meta: { title: 'تسجيل الدخول للمنظومة | شركة رسيل للسياحة والسفر', layout: 'app' }
  },
  // Dedicated Customer & B2B Partner Dashboard
  {
    path: '/customer/dashboard',
    name: 'CustomerDashboard',
    component: () => import('../views/customer/CustomerDashboardView.vue'),
    meta: { title: 'لوحة تحكم حساب العميل والوكيل | شركة رسيل للسياحة والسفر', requiresAuth: true, requiresCustomer: true, layout: 'app' }
  },
  // B2B Section
  {
    path: '/b2b',
    name: 'B2BPortal',
    component: () => import('../views/b2b/B2BPortalView.vue'),
    meta: { title: 'بوابة حجز الوكلاء والشركاء B2B | شركة رسيل للسياحة والسفر', requiresAuth: true, requiresCustomer: true }
  },
  {
    path: '/b2b/register',
    name: 'B2BRegister',
    component: () => import('../views/b2b/B2BRegisterView.vue'),
    meta: { title: 'تسجيل وكيل جديد B2B | شركة رسيل للسياحة والسفر' }
  },
  // Admin & Analytics Dashboard
  {
    path: '/admin',
    name: 'AdminDashboard',
    component: () => import('../views/admin/AdminDashboardView.vue'),
    meta: { title: 'لوحة تحكم الإدارة ومراقبة الإحصائيات | شركة رسيل للسياحة', requiresAuth: true, requiresStaff: true, layout: 'app' }
  },
  // Anything else: a real 404 page instead of a blank screen
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('../views/NotFoundView.vue'),
    meta: { title: 'الصفحة غير موجودة | شركة رسيل للسياحة والسفر' }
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
    document.title = to.meta.title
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

// SEO settings from the admin panel override the static route titles on public pages
router.afterEach((to) => {
  if (!to.meta.requiresAuth) applyPageSeo(to)
})

export default router
