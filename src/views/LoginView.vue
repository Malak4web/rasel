<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 text-slate-100 flex flex-col justify-between" :dir="langStore.isRtl ? 'rtl' : 'ltr'">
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
          <span>{{ langStore.t({ ar: 'الموقع العام', en: 'Main Website' }) }}</span>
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
            <div class="text-xs font-black text-emerald-300">{{ langStore.t({ ar: 'أنت مسجل الدخول حالياً بحساب:', en: 'You are currently signed in as:' }) }} {{ authStore.currentUser?.name }}</div>
            <div class="text-[11px] text-slate-300 font-medium">{{ langStore.t({ ar: 'الصلاحية الحالية:', en: 'Current role:' }) }} {{ langStore.t({ ar: authStore.currentRole.nameAr, en: authStore.currentRole.nameEn }) }} ({{ authStore.currentUser?.email }})</div>
          </div>
        </div>
        <div class="flex items-center gap-2 w-full sm:w-auto">
          <button
            @click="performRedirect(authStore.currentUser)"
            type="button"
            class="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-emerald-400 text-slate-950 font-black text-xs hover:bg-emerald-300 shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>{{ langStore.t({ ar: 'الدخول فوراً لمساحة العمل', en: 'Go to My Workspace' }) }}</span>
            <span>⚡</span>
          </button>
          <button
            @click="authStore.logout()"
            type="button"
            class="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-colors cursor-pointer"
          >
            {{ langStore.t({ ar: 'تسجيل الخروج', en: 'Sign Out' }) }}
          </button>
        </div>
      </div>

      <div class="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <!-- LEFT: SYSTEM INFO -->
        <div class="lg:col-span-6 space-y-6">
          <div class="space-y-3">
            <div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 text-xs font-bold">
              <span>🛡️</span>
              <span>{{ langStore.t({ ar: 'نظام الدخول الموحد وفق الصلاحيات (RBAC)', en: 'Unified Role-Based Sign-In (RBAC)' }) }}</span>
            </div>
            <h1 class="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight">
              {{ langStore.t({ ar: 'بوابة تسجيل الدخول', en: 'Sign-In Portal' }) }} <br class="hidden sm:inline" />
              <span class="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500">
                {{ langStore.t({ ar: 'لشركة رسيل للسياحة والسفر', en: 'Raseel Travel & Tourism' }) }}
              </span>
            </h1>
            <p class="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-lg">
              {{ langStore.t({ ar: 'استخدم بيانات حسابك للدخول إلى لوحة التحكم المخصصة لصلاحياتك.', en: 'Use your account credentials to access the dashboard for your role.' }) }}
            </p>
          </div>

        </div>

        <!-- RIGHT: LUXURY CREDENTIALS LOGIN CARD -->
        <div class="lg:col-span-6 flex justify-center">
          <div class="w-full max-w-md bg-white text-slate-900 rounded-3xl p-7 sm:p-9 shadow-2xl border border-slate-100 space-y-6">
            <div class="text-center space-y-1">
              <div class="w-14 h-14 mx-auto rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-2xl shadow-inner">
                🔐
              </div>
              <h2 class="text-xl font-black text-slate-900">{{ langStore.t({ ar: 'تسجيل الدخول للمنظومة', en: 'Sign In to the System' }) }}</h2>
              <p class="text-xs text-slate-500 font-medium">{{ langStore.t({ ar: 'أدخل بياناتك للانتقال إلى مساحة العمل الخاصة بك', en: 'Enter your details to access your workspace' }) }}</p>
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
                <label for="login-field-1" class="block text-xs font-bold text-slate-700">{{ langStore.t({ ar: 'البريد الإلكتروني', en: 'Email' }) }}</label>
                <div class="relative">
                  <input id="login-field-1"
                    v-model="email"
                    type="email"
                    required
                    dir="ltr"
                    placeholder="example@raseeltravels.com.kw"
                    class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 focus:border-amber-500 focus:bg-white focus:outline-none text-slate-900 text-xs font-medium transition-all"
                  />
                  <span class="absolute left-3 top-3 text-slate-400 text-sm">✉️</span>
                </div>
              </div>

              <!-- Password Input -->
              <div class="space-y-1.5">
                <label for="login-field-2" class="block text-xs font-bold text-slate-700">{{ langStore.t({ ar: 'كلمة المرور', en: 'Password' }) }}</label>
                <div class="relative">
                  <input id="login-field-2"
                    v-model="password"
                    :type="showPassword ? 'text' : 'password'"
                    required
                    dir="ltr"
                    placeholder="••••••••"
                    class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 focus:border-amber-500 focus:bg-white focus:outline-none text-slate-900 text-xs font-medium transition-all"
                  />
                  <button
                    type="button"
                    @click="showPassword = !showPassword"
                    class="absolute left-3 top-3 text-slate-400 hover:text-slate-600 text-xs font-bold"
                  >
                    {{ showPassword ? langStore.t({ ar: 'إخفاء', en: 'Hide' }) : langStore.t({ ar: 'عرض', en: 'Show' }) }}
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
                  <span class="font-medium">{{ langStore.t({ ar: 'تذكر بياناتي', en: 'Remember me' }) }}</span>
                </label>
                <button
                  type="button"
                  @click="notifyStore.notify(langStore.t({ ar: 'لإعادة ضبط كلمة المرور، يرجى التواصل مع الإدارة الفنية (+965 22284645)', en: 'To reset your password, please contact technical support (+965 22284645)' }), 'info', 4000, langStore.t({ ar: 'استعادة الحساب', en: 'Account Recovery' }))"
                  class="text-amber-700 hover:text-amber-800 font-bold text-[11px]"
                >
                  {{ langStore.t({ ar: 'نسيت كلمة المرور؟', en: 'Forgot password?' }) }}
                </button>
              </div>

              <!-- Submit Button -->
              <button
                type="submit"
                :disabled="isLoading"
                class="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-400 via-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-xs shadow-md transition-all flex items-center justify-center gap-2"
              >
                <span v-if="isLoading" class="animate-spin text-sm">⌛</span>
                <span>{{ isLoading ? langStore.t({ ar: 'جاري التحقق والدخول...', en: 'Verifying and signing in...' }) : langStore.t({ ar: 'تسجيل الدخول', en: 'Sign In' }) }}</span>
                <span v-if="!isLoading">←</span>
              </button>
            </form>

            <div class="pt-4 border-t border-slate-100 space-y-3 text-center">
              <div class="text-xs text-slate-600">
                {{ langStore.t({ ar: 'وكالة سياحية جديدة وترغب بالانضمام؟', en: 'New travel agency looking to join?' }) }}
              </div>
              <router-link
                to="/b2b/register"
                class="inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors"
              >
                <span>💼</span>
                <span>{{ langStore.t({ ar: 'تقديم طلب تسجيل وكيل سياحي B2B جديد', en: 'Apply as a New B2B Travel Agent' }) }}</span>
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- FOOTER -->
    <footer class="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-xs text-slate-500 border-t border-slate-800/80">
      {{ langStore.t({ ar: 'جميع الحقوق محفوظة', en: 'All rights reserved' }) }} © {{ new Date().getFullYear() }} {{ langStore.t({ ar: 'شركة رسيل للسياحة والسفر ذ.م.م - دولة الكويت', en: 'Raseel Travel & Tourism Co. W.L.L. - State of Kuwait' }) }}
    </footer>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../stores/authStore'
import { useB2BStore } from '../stores/b2bStore'
import { useLanguageStore } from '../stores/languageStore'
import { useNotificationStore } from '../stores/notificationStore'
import { allowedTabsFor } from '../utils/adminTabs'
import { tr } from '../i18n'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const b2bStore = useB2BStore()
const langStore = useLanguageStore()
const notifyStore = useNotificationStore()

const email = ref('')
const password = ref('')
const rememberMe = ref(true)
const showPassword = ref(false)
const isLoading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')


const performRedirect = (user) => {
  const redirectTarget = route.query.redirect

  let targetUrl = '/admin?tab=analytics'

  if (user && user.role === 'customer') {
    // If user is a customer, bind their agent data
    if (user.agentId) {
      b2bStore.setCurrentAgent(user.agentId)
    }
    notifyStore.notify(tr(`مرحباً بك في لوحة تحكم حسابك الخاصة! تم تفعيل نسبة خصم الوكيل.`, `Welcome to your account dashboard! Your agent discount rate is active.`), 'success', 3500, user.name)
    targetUrl = '/customer/dashboard'
  } else if (user) {
    // Staff / Admin roles: verify allowed landing tab
    const allowed = allowedTabsFor(authStore.can)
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
    notifyStore.notify(tr(`مرحباً بك، ${user.name}!`, `Welcome, ${user.name}!`), 'success', 3000)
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
      errorMessage.value = res?.message || tr('فشل تسجيل الدخول. يرجى التأكد من البريد وكلمة المرور.', 'Sign-in failed. Please check your email and password.')
      return
    }

    successMessage.value = tr(`تم تسجيل الدخول بنجاح! جاري التوجيه...`, `Signed in successfully! Redirecting...`)
    performRedirect(res.user)
  } catch (err) {
    isLoading.value = false
    errorMessage.value = err.message || tr('حدث خطأ غير متوقع أثناء تسجيل الدخول.', 'An unexpected error occurred while signing in.')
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
