<template>
  <div class="min-h-screen bg-white text-slate-900 grid grid-cols-1 lg:grid-cols-[1fr_1.1fr]" :dir="langStore.isRtl ? 'rtl' : 'ltr'">
    <!-- FORM SIDE -->
    <div class="flex min-h-screen flex-col">
      <!-- TOP BRAND BAR -->
      <header class="px-4 sm:px-8 xl:px-14 py-5 flex items-center justify-between gap-4 border-b border-slate-100">
        <router-link to="/" class="flex-shrink-0">
          <img src="/logo-on-light.png" alt="Raseel Travels" class="h-10 w-auto object-contain" />
        </router-link>

        <div class="flex items-center gap-2">
          <router-link
            to="/"
            class="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-[13px] font-bold text-slate-700 hover:bg-slate-50 hover:text-amber-600 transition-colors"
          >
            <span>{{ langStore.t({ ar: 'الموقع العام', en: 'Main Website' }) }}</span>
            <AppIcon name="external" :size="15" class="text-slate-400" />
          </router-link>

          <button
            @click="langStore.toggleLanguage"
            class="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-[13px] font-bold text-slate-700 hover:border-slate-300 hover:text-amber-600 transition-colors"
          >
            <AppIcon name="globe" :size="15" />
            <span>{{ langStore.currentLang === 'ar' ? 'English' : 'عربي' }}</span>
          </button>
        </div>
      </header>

      <!-- MAIN LOGIN CONTAINER -->
      <main class="flex-1 flex flex-col justify-center px-4 sm:px-8 xl:px-14 py-10">
        <div class="w-full max-w-md mx-auto">
          <!-- Active session banner if already logged in -->
          <div
            v-if="authStore.isLoggedIn && authStore.currentUser"
            class="mb-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 space-y-3"
          >
            <div class="flex items-start gap-3">
              <AppIcon name="check-circle" :size="20" class="mt-0.5 text-emerald-600" />
              <div class="min-w-0">
                <div class="text-sm font-bold text-emerald-900">{{ langStore.t({ ar: 'أنت مسجل الدخول حالياً بحساب:', en: 'You are currently signed in as:' }) }} {{ authStore.currentUser?.name }}</div>
                <div class="mt-0.5 text-[13px] text-emerald-800 break-words">{{ langStore.t({ ar: 'الصلاحية الحالية:', en: 'Current role:' }) }} {{ langStore.t({ ar: authStore.currentRole.nameAr, en: authStore.currentRole.nameEn }) }} ({{ authStore.currentUser?.email }})</div>
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <button
                @click="performRedirect(authStore.currentUser)"
                type="button"
                class="btn-primary btn-sm flex-1 sm:flex-initial"
              >
                <span>{{ langStore.t({ ar: 'الدخول فوراً لمساحة العمل', en: 'Go to My Workspace' }) }}</span>
                <AppIcon name="arrow" :size="16" flip />
              </button>
              <button
                @click="authStore.logout()"
                type="button"
                class="btn-secondary btn-sm"
              >
                {{ langStore.t({ ar: 'تسجيل الخروج', en: 'Sign Out' }) }}
              </button>
            </div>
          </div>

          <!-- Title -->
          <h1 class="text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
            {{ langStore.t({ ar: 'بوابة تسجيل الدخول', en: 'Sign-In Portal' }) }}
            <span class="block mt-1 text-2xl sm:text-[1.75rem] text-amber-600">
              {{ langStore.t({ ar: 'لشركة رسيل للسياحة والسفر', en: 'Raseel Travel & Tourism' }) }}
            </span>
          </h1>
          <p class="mt-3 text-slate-600 leading-relaxed">
            {{ langStore.t({ ar: 'استخدم بيانات حسابك للدخول إلى لوحة التحكم المخصصة لصلاحياتك.', en: 'Use your account credentials to access the dashboard for your role.' }) }}
          </p>
          <p class="mt-1.5 flex items-center gap-1.5 text-[13px] text-slate-500">
            <AppIcon name="shield" :size="15" class="text-amber-600" />
            <span>{{ langStore.t({ ar: 'نظام الدخول الموحد وفق الصلاحيات (RBAC)', en: 'Unified Role-Based Sign-In (RBAC)' }) }}</span>
          </p>

          <div class="mt-8 pt-8 border-t border-slate-100">
            <h2 class="text-lg font-extrabold text-slate-900">{{ langStore.t({ ar: 'تسجيل الدخول للمنظومة', en: 'Sign In to the System' }) }}</h2>
            <p class="mt-1 text-[13px] text-slate-500">{{ langStore.t({ ar: 'أدخل بياناتك للانتقال إلى مساحة العمل الخاصة بك', en: 'Enter your details to access your workspace' }) }}</p>

            <!-- Error Banner -->
            <div
              v-if="errorMessage"
              class="mt-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-bold flex items-start gap-2.5 animate-fadeIn"
            >
              <AppIcon name="alert" :size="18" class="mt-0.5" />
              <span>{{ errorMessage }}</span>
            </div>

            <!-- Success / Redirecting Banner -->
            <div
              v-if="successMessage"
              class="mt-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-bold flex items-start gap-2.5 animate-fadeIn"
            >
              <AppIcon name="check-circle" :size="18" class="mt-0.5" />
              <span>{{ successMessage }}</span>
            </div>

            <form @submit.prevent="handleFormLogin" class="mt-6 space-y-4">
              <!-- Email Input -->
              <div>
                <label for="login-field-1" class="field-label">{{ langStore.t({ ar: 'البريد الإلكتروني', en: 'Email' }) }}</label>
                <div class="relative">
                  <input id="login-field-1"
                    v-model="email"
                    type="email"
                    required
                    dir="ltr"
                    placeholder="example@raseeltravels.com.kw"
                    class="field pr-11"
                  />
                  <AppIcon name="mail" :size="18" class="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                </div>
              </div>

              <!-- Password Input -->
              <div>
                <label for="login-field-2" class="field-label">{{ langStore.t({ ar: 'كلمة المرور', en: 'Password' }) }}</label>
                <div class="relative">
                  <input id="login-field-2"
                    v-model="password"
                    :type="showPassword ? 'text' : 'password'"
                    required
                    dir="ltr"
                    placeholder="••••••••"
                    class="field pr-20"
                  />
                  <button
                    type="button"
                    @click="showPassword = !showPassword"
                    class="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2.5 py-1.5 text-[13px] font-bold text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
                  >
                    {{ showPassword ? langStore.t({ ar: 'إخفاء', en: 'Hide' }) : langStore.t({ ar: 'عرض', en: 'Show' }) }}
                  </button>
                </div>
              </div>

              <!-- Remember me & Recover -->
              <div class="flex items-center justify-between gap-3 text-sm">
                <label class="flex items-center gap-2 text-slate-600 cursor-pointer">
                  <input
                    v-model="rememberMe"
                    type="checkbox"
                    class="h-4 w-4 rounded border-slate-300 accent-amber-500"
                  />
                  <span>{{ langStore.t({ ar: 'تذكر بياناتي', en: 'Remember me' }) }}</span>
                </label>
                <button
                  type="button"
                  @click="notifyStore.notify(langStore.t({ ar: 'لإعادة ضبط كلمة المرور، يرجى التواصل مع الإدارة الفنية (+965 22284645)', en: 'To reset your password, please contact technical support (+965 22284645)' }), 'info', 4000, langStore.t({ ar: 'استعادة الحساب', en: 'Account Recovery' }))"
                  class="text-[13px] font-bold text-amber-600 hover:text-amber-700 transition-colors"
                >
                  {{ langStore.t({ ar: 'نسيت كلمة المرور؟', en: 'Forgot password?' }) }}
                </button>
              </div>

              <!-- Submit Button -->
              <button
                type="submit"
                :disabled="isLoading"
                class="btn-primary w-full"
              >
                <AppIcon v-if="isLoading" name="refresh" :size="17" class="animate-spin" />
                <span>{{ isLoading ? langStore.t({ ar: 'جاري التحقق والدخول...', en: 'Verifying and signing in...' }) : langStore.t({ ar: 'تسجيل الدخول', en: 'Sign In' }) }}</span>
                <AppIcon v-if="!isLoading" name="arrow" :size="17" flip />
              </button>
            </form>

            <div class="mt-8 pt-6 border-t border-slate-100 space-y-3">
              <div class="text-sm text-slate-600">
                {{ langStore.t({ ar: 'وكالة سياحية جديدة وترغب بالانضمام؟', en: 'New travel agency looking to join?' }) }}
              </div>
              <router-link
                to="/b2b/register"
                class="btn-secondary btn-sm w-full"
              >
                <AppIcon name="briefcase" :size="17" class="text-amber-600" />
                <span>{{ langStore.t({ ar: 'تقديم طلب تسجيل وكيل سياحي B2B جديد', en: 'Apply as a New B2B Travel Agent' }) }}</span>
              </router-link>
            </div>
          </div>
        </div>
      </main>

      <!-- FOOTER -->
      <footer class="px-4 sm:px-8 xl:px-14 py-5 text-center text-[13px] text-slate-500 border-t border-slate-100">
        {{ langStore.t({ ar: 'جميع الحقوق محفوظة', en: 'All rights reserved' }) }} © {{ new Date().getFullYear() }} {{ langStore.t({ ar: 'شركة رسيل للسياحة والسفر ذ.م.م - دولة الكويت', en: 'Raseel Travel & Tourism Co. W.L.L. - State of Kuwait' }) }}
      </footer>
    </div>

    <!-- PHOTO SIDE (decorative) -->
    <aside class="relative hidden lg:block lg:sticky lg:top-0 lg:h-screen overflow-hidden bg-slate-900" aria-hidden="true">
      <img
        src="https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=2000&q=80"
        alt=""
        class="absolute inset-0 h-full w-full object-cover ken-burns"
      />
      <div class="absolute inset-0 photo-shade"></div>
    </aside>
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
    notifyStore.notify(tr(`مرحباً بك في لوحة تحكم حسابك الخاصة!`, `Welcome to your account dashboard!`), 'success', 3500, user.name)
    if (redirectTarget && (redirectTarget.startsWith('/b2b') || redirectTarget.startsWith('/customer'))) {
      targetUrl = redirectTarget
    } else {
      targetUrl = '/customer/dashboard'
    }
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
    const res = await authStore.login(email.value, password.value, rememberMe.value)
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

onMounted(async () => {
  // Only auto-redirect if the server confirms the session is still valid
  if (authStore.isLoggedIn && route.query.redirect) {
    if (await authStore.ensureSession() && authStore.currentUser) {
      performRedirect(authStore.currentUser)
    }
  }
})
</script>

<style scoped>
/* Light legibility shade at the foot of the photo only */
.photo-shade {
  background: linear-gradient(to top, rgba(15, 23, 42, 0.4) 0%, rgba(15, 23, 42, 0) 45%);
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}
.animate-fadeIn {
  animation: fadeIn 0.2s ease-out forwards;
}
</style>
