import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getStored, setStored, onSync } from '../utils/syncStorage.js'
import { authApi, usersApi } from '../services/api.js'
import { tr } from '../i18n'

// Display labels per role. What each role may do comes from the server (user.permissions).
export const ROLES = {
  super_admin: {
    id: 'super_admin',
    nameAr: 'المدير العام التنفيذي (Super Admin)',
    nameEn: 'Super Administrator',
    badgeClass: 'bg-slate-900 text-white border-slate-900',
    get description () { return tr('صلاحيات مطلقة لإدارة جميع أقسام المنظومة، المستخدمين، المالية، والسيو.', 'Full authority over every section of the system: users, finance and SEO.') }
  },
  operations_manager: {
    id: 'operations_manager',
    nameAr: 'مدير العمليات والشؤون التشغيلية',
    nameEn: 'Operations Manager',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
    get description () { return tr('إدارة وتأكيد الحجوزات، اعتماد وكلاء B2B، ومتابعة الأداء التشغيلي.', 'Manage and confirm bookings, approve B2B agents and monitor operational performance.') }
  },
  booking_agent: {
    id: 'booking_agent',
    nameAr: 'مسؤول حجوزات وخدمة عملاء',
    nameEn: 'Reservations Specialist',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    get description () { return tr('متابعة استفسارات العملاء، تأكيد الحجوزات، والتواصل الفوري عبر الواتساب.', 'Follow up on customer inquiries, confirm bookings and reply instantly on WhatsApp.') }
  },
  content_editor: {
    id: 'content_editor',
    nameAr: 'محرر ومسؤول المحتوى السياحي',
    nameEn: 'Content Editor',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
    get description () { return tr('إضافة وتعديل البرامج السياحية، الوجهات، العروض، المدونة، والأسئلة الشائعة.', 'Add and edit travel packages, destinations, offers, blog posts and FAQs.') }
  },
  seo_specialist: {
    id: 'seo_specialist',
    nameAr: 'خبير محركات البحث والأرشفة (SEO)',
    nameEn: 'SEO Specialist',
    badgeClass: 'bg-gold-soft text-gold-dark border-gold/40',
    get description () { return tr('التحكم بالكلمات المفتاحية، الميتا تاج لكل صفحة، Schema.org وخريطة الموقع.', 'Manage keywords, per-page meta tags, Schema.org and the sitemap.') }
  },
  customer: {
    id: 'customer',
    nameAr: 'وكيل سياحي / عميل معتمد (B2B Client)',
    nameEn: 'Customer / B2B Partner Agent',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    get description () { return tr('لوحة تحكم خاصة بالعميل والوكيل، متابعة الحجوزات ونسب الخصم الخاصة والمحفظة.', 'A dedicated dashboard for customers and agents to track bookings, special discounts and the wallet.') }
  }
}

const DEFAULT_AVATAR = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'

// Shown while nobody is signed in; it grants nothing.
const GUEST_ROLE = { id: 'guest', nameAr: 'زائر', nameEn: 'Guest', badgeClass: 'bg-slate-100 text-slate-600 border-slate-200', description: '', permissions: [] }

const TOKEN_KEY = 'raseel_token'
const USER_KEY = 'raseel_auth_user'

// Map an API user (+ optional agent) to the shape the views use.
export const mapApiUser = (apiUser, apiAgent = null) => {
  if (!apiUser) return null
  const agent = apiAgent || apiUser.agent || null
  return {
    id: apiUser.id,
    name: apiUser.name,
    email: apiUser.email,
    phone: apiUser.phone,
    role: apiUser.role,
    avatar: apiUser.avatar || DEFAULT_AVATAR,
    agentId: agent?.agent_code || agent?.agentCode || agent?.id || apiUser.agent_id || null,
    agentNumericId: apiUser.agent_id || null,
    active: Boolean(apiUser.active),
    // Granted by the server (backend/config/permissions.php); the ROLES table above is only for labels.
    permissions: Array.isArray(apiUser.permissions) ? apiUser.permissions : [],
    lastLogin: apiUser.last_login_at ? apiUser.last_login_at.replace('T', ' ').substring(0, 16) : tr('لم يسجل دخول بعد', 'Never signed in'),
    createdAt: apiUser.created_at ? apiUser.created_at.substring(0, 10) : ''
  }
}

const apiError = (err, fallback) => ({
  success: false,
  message: err?.response?.data?.message || fallback,
  errors: err?.response?.data?.errors || {}
})

const readSessionUser = () => {
  try {
    const raw = sessionStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export const useAuthStore = defineStore('auth', () => {
  // Session: the token is the credential; the cached user is only for rendering until /auth/me confirms it.
  const token = ref(localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY) || '')
  const user = ref(token.value ? (getStored(USER_KEY, null) || readSessionUser()) : null)
  const sessionVerified = ref(false)

  onSync(USER_KEY, (val) => {
    user.value = val
    if (!val) {
      token.value = ''
      sessionVerified.value = false
    } else if (!token.value) {
      token.value = localStorage.getItem(TOKEN_KEY) || ''
    }
  })

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (e) => {
      if (e.key === TOKEN_KEY) {
        token.value = e.newValue || ''
        if (!e.newValue) {
          user.value = null
          sessionVerified.value = false
        }
      }
    })
  }

  const clearSession = () => {
    token.value = ''
    user.value = null
    sessionVerified.value = false
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    sessionStorage.removeItem(TOKEN_KEY)
    sessionStorage.removeItem(USER_KEY)
    // Legacy keys from the pre-API demo session
    localStorage.removeItem('raseel_auth_logged_in')
    localStorage.removeItem('raseel_admin_user_id')
    localStorage.removeItem('raseel_admin_users')
    localStorage.removeItem('raseel_current_agent')
    localStorage.removeItem('raseel_b2b_bookings')
    localStorage.removeItem('raseel_b2b_agents')
    if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('raseel_session_cleared'))
  }

  const setSession = (newToken, mappedUser, remember = true) => {
    token.value = newToken
    user.value = mappedUser
    sessionVerified.value = true
    if (remember) {
      sessionStorage.removeItem(TOKEN_KEY)
      sessionStorage.removeItem(USER_KEY)
      localStorage.setItem(TOKEN_KEY, newToken)
      setStored(USER_KEY, mappedUser)
    } else {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
      sessionStorage.setItem(TOKEN_KEY, newToken)
      sessionStorage.setItem(USER_KEY, JSON.stringify(mappedUser))
    }
  }

  if (typeof window !== 'undefined') {
    // Dispatched by the API client on any 401 (expired/revoked token, deactivated account)
    window.addEventListener('raseel_unauthorized', clearSession)
  }

  const isLoggedIn = computed(() => Boolean(token.value && user.value))
  const currentUser = computed(() => user.value)
  const currentUserId = computed(() => user.value?.id ?? null)
  const currentRole = computed(() => (user.value && ROLES[user.value.role]) || GUEST_ROLE)
  const isCustomer = computed(() => user.value?.role === 'customer')
  const isStaff = computed(() => Boolean(user.value) && user.value.role !== 'customer')

  const can = (permission) => {
    if (!isLoggedIn.value || !user.value.active) return false
    return (user.value.permissions || []).includes(permission)
  }

  // POST /auth/login. Only the server decides; there is no offline or demo fallback.
  const login = async (emailOrObj, passwordArg = '', rememberArg = true) => {
    const isObj = typeof emailOrObj === 'object' && emailOrObj !== null
    const email = (isObj ? emailOrObj.email : emailOrObj) || ''
    const password = (isObj ? emailOrObj.password : passwordArg) || ''
    const remember = isObj && emailOrObj.remember !== undefined ? Boolean(emailOrObj.remember) : Boolean(rememberArg)

    try {
      const res = await authApi.login({ email: email.trim().toLowerCase(), password })
      const payload = res.data || {}
      const issuedToken = payload.token || payload.data?.token
      const mapped = mapApiUser({ ...(payload.user || payload.data?.user), permissions: payload.permissions || payload.data?.permissions }, payload.data?.agent)

      if (!issuedToken || !mapped) {
        return { success: false, message: tr('استجابة غير متوقعة من الخادم.', 'Unexpected response from the server.') }
      }

      setSession(issuedToken, mapped, remember)
      return { success: true, user: mapped, token: issuedToken }
    } catch (err) {
      if (!err.response) {
        return { success: false, message: tr('تعذر الاتصال بالخادم. تحقق من الاتصال وحاول مرة أخرى.', 'Could not reach the server. Check your connection and try again.') }
      }
      return apiError(err, tr('فشل تسجيل الدخول. يرجى التأكد من البريد وكلمة المرور.', 'Sign-in failed. Please check your email and password.'))
    }
  }

  const logout = async () => {
    try {
      if (token.value) await authApi.logout()
    } catch (e) {
      // The local session is cleared regardless
    } finally {
      clearSession()
    }
  }

  // GET /auth/me: refreshes the cached user from the server.
  const fetchUser = async () => {
    if (!token.value) return null
    try {
      const res = await authApi.me()
      const apiUser = res.data?.user || res.data?.data?.user
      const mapped = apiUser ? mapApiUser({ ...apiUser, permissions: res.data?.permissions || res.data?.data?.permissions }, res.data?.data?.agent) : null
      if (!mapped) {
        clearSession()
        return null
      }
      user.value = mapped
      sessionVerified.value = true
      setStored(USER_KEY, mapped)
      return mapped
    } catch (err) {
      // Only an explicit rejection ends the session; a network blip keeps it for a retry.
      if (err.response && [401, 403].includes(err.response.status)) clearSession()
      return null
    }
  }

  // Used by the router guard: a cached user is trusted only after the server confirmed the token once.
  const ensureSession = async () => {
    if (!token.value) return false
    if (sessionVerified.value && user.value) return true
    return Boolean(await fetchUser())
  }

  // ---------------------------------------------------------------- Staff user management (super_admin, via API)
  const users = ref([])

  const fetchUsers = async () => {
    try {
      const res = await usersApi.getAll()
      users.value = (res.data?.data || []).map(u => mapApiUser(u))
      return { success: true }
    } catch (err) {
      return apiError(err, tr('تعذر تحميل المستخدمين.', 'Could not load users.'))
    }
  }

  const toPayload = (fields) => {
    const payload = {}
    for (const key of ['name', 'email', 'phone', 'role', 'avatar', 'password', 'active']) {
      if (fields[key] !== undefined && fields[key] !== '') payload[key] = fields[key]
    }
    if (fields.agent_id !== undefined) {
      payload.agent_id = fields.agent_id === '' ? null : fields.agent_id
    } else if (fields.agentNumericId !== undefined) {
      payload.agent_id = fields.agentNumericId === '' ? null : fields.agentNumericId
    }
    return payload
  }

  const addUser = async (userData) => {
    try {
      const res = await usersApi.create(toPayload(userData))
      const created = mapApiUser(res.data?.data)
      users.value.unshift(created)
      return { success: true, user: created }
    } catch (err) {
      return apiError(err, tr('تعذر إنشاء المستخدم.', 'Could not create the user.'))
    }
  }

  const updateUser = async (id, fields) => {
    try {
      const res = await usersApi.update(id, toPayload(fields))
      const updated = mapApiUser(res.data?.data)
      const idx = users.value.findIndex(u => u.id === id)
      if (idx !== -1) users.value[idx] = updated
      return { success: true, user: updated }
    } catch (err) {
      return apiError(err, tr('تعذر تحديث المستخدم.', 'Could not update the user.'))
    }
  }

  const toggleUserActive = async (id) => {
    const target = users.value.find(u => u.id === id)
    if (!target) return { success: false, message: tr('المستخدم غير موجود.', 'User not found.') }
    return updateUser(id, { active: !target.active })
  }

  const deleteUser = async (id) => {
    if (id === currentUserId.value) return { success: false, message: tr('لا يمكنك حذف حسابك.', 'You cannot delete your own account.') }
    try {
      await usersApi.delete(id)
      users.value = users.value.filter(u => u.id !== id)
      return { success: true }
    } catch (err) {
      return apiError(err, tr('تعذر حذف المستخدم.', 'Could not delete the user.'))
    }
  }

  return {
    ROLES,
    token,
    users,
    isLoggedIn,
    sessionVerified,
    currentUserId,
    currentUser,
    currentRole,
    isCustomer,
    isStaff,
    can,
    login,
    logout,
    fetchUser,
    ensureSession,
    clearSession,
    fetchUsers,
    addUser,
    updateUser,
    toggleUserActive,
    deleteUser
  }
})
