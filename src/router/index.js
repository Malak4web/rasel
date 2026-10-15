import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/authStore'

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
    meta: { title: 'تسجيل الدخول للمنظومة | شركة رسيل للسياحة والسفر' }
  },
  // Dedicated Customer & B2B Partner Dashboard
  {
    path: '/customer/dashboard',
    name: 'CustomerDashboard',
    component: () => import('../views/customer/CustomerDashboardView.vue'),
    meta: { title: 'لوحة تحكم حساب العميل والوكيل | شركة رسيل للسياحة والسفر', requiresAuth: true }
  },
  // B2B Section
  {
    path: '/b2b',
    name: 'B2BPortal',
    component: () => import('../views/b2b/B2BPortalView.vue'),
    meta: { title: 'بوابة حجز الوكلاء والشركاء B2B | شركة رسيل للسياحة والسفر' }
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
    meta: { title: 'لوحة تحكم الإدارة ومراقبة الإحصائيات | شركة رسيل للسياحة', requiresAuth: true, requiresStaff: true }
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

router.beforeEach((to, from, next) => {
  if (to.meta.title) {
    document.title = to.meta.title
  }

  const authStore = useAuthStore()

  // 1. Guard /admin: Only authenticated staff allowed, customers redirected to customer dashboard
  if (to.path.startsWith('/admin')) {
    if (!authStore.isLoggedIn) {
      return next({ path: '/login', query: { redirect: to.fullPath } })
    }
    if (authStore.currentUser?.role === 'customer') {
      return next({ path: '/customer/dashboard' })
    }
  }

  // 2. Guard /customer/dashboard: Authenticated customers (or staff previewing)
  if (to.path.startsWith('/customer/dashboard')) {
    if (!authStore.isLoggedIn) {
      return next({ path: '/login', query: { redirect: to.fullPath } })
    }
  }

  next()
})

export default router
