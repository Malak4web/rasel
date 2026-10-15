<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 text-slate-100 flex flex-col justify-between" dir="rtl">
    <!-- TOP BRAND BAR -->
    <header class="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex items-center justify-between">
      <router-link to="/" class="flex items-center gap-3 group">
        <div class="h-12 px-3 py-1 bg-slate-950 rounded-2xl border border-amber-500/40 flex items-center shadow-lg group-hover:border-amber-400 transition-colors">
          <img src="/logo.png" alt="Raseel Travels" class="h-9 w-auto object-contain" />
        </div>
      </router-link>

      <div class="flex items-center gap-3">
        <router-link
          to="/"
          class="text-xs font-bold text-slate-300 hover:text-amber-400 transition-colors flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-850/80 border border-slate-700/60"
        >
          <span>الموقع العام</span>
          <span class="text-amber-400">↗</span>
        </router-link>

        <button
          @click="langStore.toggleLanguage"
          class="text-xs font-bold text-slate-300 hover:text-amber-400 px-3 py-2 rounded-xl bg-slate-850/80 border border-slate-700/60 transition-colors"
        >
          {{ langStore.currentLang === 'ar' ? 'English' : 'عربي' }}
        </button>
      </div>
    </header>

    <!-- MAIN LOGIN CONTAINER -->
    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col justify-center">
      <!-- Active session banner if already logged in -->
      <div
        v-if="authStore.isLoggedIn && authStore.currentUser"
        class="mb-6 p-4 rounded-2xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-lg"
      >
        <div class="flex items-center gap-3">
          <span class="text-2xl">✨</span>
          <div>
            <div class="text-xs font-black text-emerald-300">أنت مسجل الدخول حالياً بحساب: {{ authStore.currentUser.name }}</div>
            <div class="text-[11px] text-slate-300 font-medium">الصلاحية الحالية: {{ authStore.currentRole.nameAr }} ({{ authStore.currentUser.email }})</div>
          </div>
        </div>
        <div class="flex items-center gap-2 w-full sm:w-auto">
          <button
            @click="performRedirect(authStore.currentUser)"
            type="button"
            class="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-emerald-400 text-slate-950 font-black text-xs hover:bg-emerald-300 shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>الدخول فوراً لمساحة العمل</span>
            <span>⚡</span>
          </button>
          <button
            @click="authStore.logout()"
            type="button"
            class="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-colors cursor-pointer"
          >
            تسجيل الخروج
          </button>
        </div>
      </div>

      <div class="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <!-- LEFT: DEMO ROLES QUICK SELECTOR & SYSTEM INFO -->
        <div class="lg:col-span-6 space-y-6">
          <div class="space-y-3">
            <div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 text-xs font-bold">
              <span>🛡️</span>
              <span>نظام الدخول الموحد وفق الصلاحيات (RBAC)</span>
            </div>
            <h1 class="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight">
              بوابة تسجيل الدخول <br class="hidden sm:inline" />
              <span class="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500">
                لشركة رسيل للسياحة والسفر
              </span>
            </h1>
            <p class="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-lg">
              اختر أي من الصلاحيات أدناه للتجربة الفورية، أو استخدم بيانات الحساب الخاص بك للدخول إلى لوحة التحكم المخصصة لك.
            </p>
          </div>

          <!-- ROLE SWITCH PILLS GRID -->
          <div class="space-y-3">
            <div class="text-xs font-black text-amber-400/90 flex items-center justify-between">
              <span>✨ اختر دوراً للمعاينة والتجربة المباشرة (6 صلاحيات):</span>
              <span class="text-[11px] text-emerald-400 font-bold">⚡ اضغط على أي دور للدخول فوراً بنقرة واحدة</span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                v-for="roleItem in demoRoles"
                :key="roleItem.id"
                @click="directLoginAsRole(roleItem)"
                :disabled="isLoading"
                type="button"
                class="p-3.5 rounded-2xl border text-right transition-all flex flex-col justify-between group relative overflow-hidden cursor-pointer active:scale-98"
                :class="selectedRoleKey === roleItem.id 
                  ? 'bg-amber-400/15 border-amber-400 ring-2 ring-amber-400/30 shadow-lg' 
                  : 'bg-slate-900/80 hover:bg-slate-850/90 border-slate-800 text-slate-300 hover:border-slate-700'"
              >
                <div class="flex items-center justify-between gap-2 w-full">
                  <div class="flex items-center gap-2">
                    <span class="text-lg">{{ roleItem.icon }}</span>
                    <span class="text-xs font-bold text-white group-hover:text-amber-300 transition-colors">
                      {{ roleItem.title }}
                    </span>
                  </div>
                  <span
                    class="text-[9px] px-2 py-0.5 rounded-full font-black uppercase tracking-wider"
                    :class="roleItem.badge"
                  >
                    {{ roleItem.tag }}
                  </span>
                </div>

                <div class="mt-2 text-[10px] text-slate-400 line-clamp-1 w-full">
                  {{ roleItem.desc }}
                </div>

                <div class="mt-2 pt-2 border-t border-slate-800/80 flex items-center justify-between w-full">
                  <span class="text-[10px] font-mono text-amber-400/80 truncate">
                    {{ roleItem.email }}
                  </span>
                  <span class="text-[10px] px-2.5 py-0.5 rounded-lg bg-amber-400 text-slate-950 font-black group-hover:bg-amber-300 shadow-xs flex items-center gap-1">
                    <span v-if="isLoading && selectedRoleKey === roleItem.id" class="animate-spin text-[10px]">⌛</span>
                    <span>دخول مباشر ⚡</span>
                  </span>
                </div>
              </button>
            </div>
          </div>
        </div>

        <!-- RIGHT: LUXURY CREDENTIALS LOGIN CARD -->
        <div class="lg:col-span-6 flex justify-center">
          <div class="w-full max-w-md bg-white text-slate-900 rounded-3xl p-7 sm:p-9 shadow-2xl border border-slate-100 space-y-6">
            <div class="text-center space-y-1">
              <div class="w-14 h-14 mx-auto rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-2xl shadow-inner">
                🔐
              </div>
              <h2 class="text-xl font-black text-slate-900">تسجيل الدخول للمنظومة</h2>
              <p class="text-xs text-slate-500 font-medium">أدخل بياناتك للانتقال إلى مساحة العمل الخاصة بك</p>
            </div>

            <!-- Error Banner -->
            <div
              v-if="errorMessage"
              class="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold flex items-center gap-2.5 animate-fadeIn"
            >
              <span class="text-base">⚠️</span>
              <span>{{ errorMessage }}</span>
            </div>

            <!-- Success / Redirecting Banner -->
            <div
              v-if="successMessage"
              class="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2.5 animate-fadeIn"
            >
              <span class="text-base">✅</span>
              <span>{{ successMessage }}</span>
            </div>

            <form @submit.prevent="handleFormLogin" class="space-y-4">
              <!-- Email Input -->
              <div class="space-y-1.5">
                <label class="block text-xs font-bold text-slate-700">البريد الإلكتروني</label>
                <div class="relative">
                  <input
                    v-model="email"
                    type="email"
                    required
                    dir="ltr"
                    placeholder="example@raseeltravels.com.kw"
                    class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 focus:border-amber-500 focus:bg-white focus:outline-hidden text-slate-900 text-xs font-medium transition-all"
                  />
                  <span class="absolute left-3 top-3 text-slate-400 text-sm">✉️</span>
                </div>
              </div>

              <!-- Password Input -->
              <div class="space-y-1.5">
                <div class="flex items-center justify-between">
                  <label class="block text-xs font-bold text-slate-700">كلمة المرور</label>
                  <span class="text-[10px] text-amber-700 font-bold">كلمة المرور: password123 (أو 123456)</span>
                </div>
                <div class="relative">
                  <input
                    v-model="password"
                    :type="showPassword ? 'text' : 'password'"
                    required
                    dir="ltr"
                    placeholder="••••••••"
                    class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 focus:border-amber-500 focus:bg-white focus:outline-hidden text-slate-900 text-xs font-medium transition-all"
                  />
                  <button
                    type="button"
                    @click="showPassword = !showPassword"
                    class="absolute left-3 top-3 text-slate-400 hover:text-slate-600 text-xs font-bold"
                  >
                    {{ showPassword ? 'إخفاء' : 'عرض' }}
                  </button>
                </div>
              </div>

              <!-- Remember me & Recover -->
              <div class="flex items-center justify-between text-xs pt-1">
                <label class="flex items-center gap-2 text-slate-600 cursor-pointer">
                  <input
                    v-model="rememberMe"
                    type="checkbox"
                    class="rounded-md border-slate-300 text-amber-500 focus:ring-amber-400"
                  />
                  <span class="font-medium">تذكر بياناتي</span>
                </label>
                <button
                  type="button"
                  @click="notifyStore.notify('لإعادة ضبط كلمة المرور، يرجى التواصل مع الإدارة الفنية (+965 22284645)', 'info', 4000, 'استعادة الحساب')"
                  class="text-amber-700 hover:text-amber-800 font-bold text-[11px]"
                >
                  نسيت كلمة المرور؟
                </button>
              </div>

              <!-- Submit Button -->
              <button
                type="submit"
                :disabled="isLoading"
                class="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-400 via-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-xs shadow-md transition-all flex items-center justify-center gap-2"
              >
                <span v-if="isLoading" class="animate-spin text-sm">⌛</span>
                <span>{{ isLoading ? 'جاري التحقق والدخول...' : 'تسجيل الدخول' }}</span>
                <span v-if="!isLoading">←</span>
              </button>
            </form>

            <div class="pt-4 border-t border-slate-100 space-y-3 text-center">
              <div class="text-xs text-slate-600">
                وكالة سياحية جديدة وترغب بالانضمام؟
              </div>
              <router-link
                to="/b2b/register"
                class="inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors"
              >
                <span>💼</span>
                <span>تقديم طلب تسجيل وكيل سياحي B2B جديد</span>
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- FOOTER -->
    <footer class="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-xs text-slate-500 border-t border-slate-800/80">
      جميع الحقوق محفوظة © {{ new Date().getFullYear() }} شركة رسيل للسياحة والسفر ذ.م.م - دولة الكويت
    </footer>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../stores/authStore'
import { useB2BStore } from '../stores/b2bStore'
import { useLanguageStore } from '../stores/languageStore'
import { useNotificationStore } from '../stores/notificationStore'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const b2bStore = useB2BStore()
const langStore = useLanguageStore()
const notifyStore = useNotificationStore()

const email = ref('admin@raseeltravels.com.kw')
const password = ref('password123')
const rememberMe = ref(true)
const showPassword = ref(false)
const isLoading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')
const selectedRoleKey = ref('super_admin')

const demoRoles = [
  {
    id: 'super_admin',
    title: 'المدير العام التنفيذي',
    icon: '👑',
    tag: 'SUPER ADMIN',
    badge: 'bg-purple-500/20 text-purple-300 border border-purple-400/30',
    desc: 'صلاحيات مطلقة لإدارة المنظومة والمستخدمين والمالية',
    email: 'admin@raseeltravels.com.kw',
    targetArea: 'لوحة الإدارة الكاملة ERP (/admin)'
  },
  {
    id: 'operations_manager',
    title: 'مدير العمليات والشؤون التشغيلية',
    icon: '⚡',
    tag: 'OPERATIONS',
    badge: 'bg-blue-500/20 text-blue-300 border border-blue-400/30',
    desc: 'متابعة العمليات والحجوزات واعتماد وكلاء B2B والتقييمات',
    email: 'operations@raseeltravels.com.kw',
    targetArea: 'لوحة العمليات والشركاء (/admin)'
  },
  {
    id: 'booking_agent',
    title: 'مسؤول حجوزات وخدمة عملاء',
    icon: '🎫',
    tag: 'BOOKINGS',
    badge: 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30',
    desc: 'متابعة طلبات الحجز واستفسارات المسافرين والتواصل',
    email: 'reservations@raseeltravels.com.kw',
    targetArea: 'قسم الحجوزات المباشر فقط (/admin)'
  },
  {
    id: 'content_editor',
    title: 'محرر ومسؤول المحتوى السياحي',
    icon: '✍️',
    tag: 'CONTENT',
    badge: 'bg-amber-500/20 text-amber-300 border border-amber-400/30',
    desc: 'البرامج السياحية، الوجهات، العروض، المدونة، والأسئلة الشائعة',
    email: 'content@raseeltravels.com.kw',
    targetArea: 'إدارة كتالوج المحتوى والمدونة (/admin)'
  },
  {
    id: 'seo_specialist',
    title: 'خبير محركات البحث (SEO)',
    icon: '🔍',
    tag: 'SEO ENGINE',
    badge: 'bg-teal-500/20 text-teal-300 border border-teal-400/30',
    desc: 'التحكم بالكلمات المفتاحية والميتا لكل صفحة وSchema.org',
    email: 'seo@raseeltravels.com.kw',
    targetArea: 'مركز تحكم محركات البحث فقط (/admin)'
  },
  {
    id: 'customer',
    title: 'وكيل سياحي / عميل B2B',
    icon: '💼',
    tag: 'CLIENT PORTAL',
    badge: 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30',
    desc: 'لوحة العميل الخاصة، نسبة الخصم المعتمدة، الرصيد، وفواتير الحجز',
    email: 'client@alofoktravel.com',
    targetArea: 'لوحة تحكم حساب العميل (/customer/dashboard)'
  }
]

const selectedRole = computed(() => {
  return demoRoles.find(r => r.id === selectedRoleKey.value) || demoRoles[0]
})

const selectDemoRole = (roleItem) => {
  selectedRoleKey.value = roleItem.id
  email.value = roleItem.email
  password.value = 'password123'
  errorMessage.value = ''
}

const directLoginAsRole = async (roleItem) => {
  if (isLoading.value) return
  selectedRoleKey.value = roleItem.id
  email.value = roleItem.email
  password.value = 'password123'
  errorMessage.value = ''
  successMessage.value = `جاري الدخول بنقرة واحدة بصلاحية: ${roleItem.title}...`
  isLoading.value = true

  try {
    const res = await authStore.login(roleItem.email, 'password123')
    isLoading.value = false

    if (!res || !res.success) {
      errorMessage.value = res?.message || 'فشل تسجيل الدخول. يرجى التأكد من تشغيل الخادم والبيانات.'
      successMessage.value = ''
      return
    }

    successMessage.value = `تم الدخول بنجاح! جاري تحويلك إلى لوحة التحكم...`
    performRedirect(res.user)
  } catch (err) {
    isLoading.value = false
    successMessage.value = ''
    errorMessage.value = err.message || 'حدث خطأ غير متوقع أثناء تسجيل الدخول.'
  }
}

const ROLE_ALLOWED_TABS = {
  super_admin: ['analytics', 'bookings', 'b2b', 'packages', 'destinations', 'offers', 'blog', 'reviews', 'faq', 'seo', 'users'],
  operations_manager: ['analytics', 'bookings', 'b2b', 'reviews'],
  booking_agent: ['bookings'],
  content_editor: ['packages', 'destinations', 'offers', 'blog', 'reviews', 'faq'],
  seo_specialist: ['seo']
}

const performRedirect = (user) => {
  const redirectTarget = route.query.redirect

  let targetUrl = '/admin?tab=analytics'

  if (user && user.role === 'customer') {
    // If user is a customer, bind their agent data
    if (user.agentId) {
      b2bStore.setCurrentAgent(user.agentId)
    }
    notifyStore.notify(`مرحباً بك في لوحة تحكم حسابك الخاصة! تم تفعيل نسبة خصم الوكيل.`, 'success', 3500, user.name)
    targetUrl = '/customer/dashboard'
  } else if (user) {
    // Staff / Admin roles: verify allowed landing tab
    const allowed = ROLE_ALLOWED_TABS[user.role] || ['analytics']
    const defaultTab = allowed[0] || 'analytics'

    if (redirectTarget && redirectTarget.startsWith('/admin')) {
      try {
        const parsed = new URL(redirectTarget, 'http://localhost')
        const targetTab = parsed.searchParams.get('tab')
        if (targetTab && !allowed.includes(targetTab)) {
          targetUrl = `/admin?tab=${defaultTab}`
        } else {
          targetUrl = redirectTarget
        }
      } catch (e) {
        targetUrl = redirectTarget
      }
    } else {
      targetUrl = `/admin?tab=${defaultTab}`
    }
    notifyStore.notify(`مرحباً بك، ${user.name}!`, 'success', 3000)
  }

  // Instant replacement with fallback
  router.replace(targetUrl).catch(() => {
    window.location.href = targetUrl
  })

  // Failsafe guarantee to never stall or require a second click
  setTimeout(() => {
    if (window.location.pathname === '/login' || window.location.pathname.endsWith('/login')) {
      window.location.href = targetUrl
    }
  }, 200)
}

const handleFormLogin = async () => {
  if (isLoading.value) return
  errorMessage.value = ''
  isLoading.value = true

  try {
    const res = await authStore.login(email.value, password.value)
    isLoading.value = false

    if (!res || !res.success) {
      errorMessage.value = res?.message || 'فشل تسجيل الدخول. يرجى التأكد من البريد وكلمة المرور.'
      return
    }

    successMessage.value = `تم تسجيل الدخول بنجاح! جاري التوجيه...`
    performRedirect(res.user)
  } catch (err) {
    isLoading.value = false
    errorMessage.value = err.message || 'حدث خطأ غير متوقع أثناء تسجيل الدخول.'
  }
}

const oneClickLogin = async () => {
  if (isLoading.value) return
  errorMessage.value = ''
  isLoading.value = true

  try {
    const pass = password.value || 'password123'
    const res = await authStore.login(selectedRole.value.email, pass)
    isLoading.value = false

    if (!res || !res.success) {
      errorMessage.value = res?.message || 'فشل تسجيل الدخول. يرجى التأكد من البريد وكلمة المرور.'
      return
    }

    successMessage.value = `تم الدخول بصلاحية: ${selectedRole.value.title}`
    performRedirect(res.user)
  } catch (err) {
    isLoading.value = false
    errorMessage.value = err.message || 'حدث خطأ غير متوقع أثناء تسجيل الدخول.'
  }
}

onMounted(() => {
  // If user is already logged in and there is a redirect target, bounce immediately
  if (authStore.isLoggedIn && authStore.currentUser && route.query.redirect) {
    performRedirect(authStore.currentUser)
  }
})
</script>

<style scoped>
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}
.animate-fadeIn {
  animation: fadeIn 0.2s ease-out forwards;
}
</style>
