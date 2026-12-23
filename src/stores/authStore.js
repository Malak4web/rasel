import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getStored, setStored, onSync } from '../utils/syncStorage.js'
import { authApi, usersApi, rolesApi } from '../services/api.js'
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

const ROLE_BADGE_CLASSES = {
  slate: 'bg-slate-900 text-white border-slate-900',
  amber: 'bg-amber-100 text-amber-800 border-amber-200',
  emerald: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  blue: 'bg-blue-100 text-blue-800 border-blue-200',
  purple: 'bg-purple-100 text-purple-800 border-purple-200',
  rose: 'bg-rose-100 text-rose-800 border-rose-200'
}

export const badgeClassForColor = (color) => ROLE_BADGE_CLASSES[color] || 'bg-slate-100 text-slate-700 border-slate-200'

// Map an API user (+ optional agent / roleMeta) to the shape the views use.
export const mapApiUser = (apiUser, apiAgent = null, apiRoleMeta = null) => {
  if (!apiUser) return null
  const agent = apiAgent || apiUser.agent || null
  const roleMeta = apiRoleMeta || apiUser.role_meta || null
  return {
    id: apiUser.id,
    name: apiUser.name,
    email: apiUser.email,
    phone: apiUser.phone,
    role: apiUser.role,
    roleMeta: roleMeta ? {
      slug: roleMeta.slug,
      nameAr: roleMeta.nameAr || roleMeta.name_ar || roleMeta.slug,
      nameEn: roleMeta.nameEn || roleMeta.name_en || roleMeta.slug,
      badgeColor: roleMeta.badgeColor || roleMeta.badge_color || 'slate',
      badgeClass: badgeClassForColor(roleMeta.badgeColor || roleMeta.badge_color || 'slate'),
      description: tr(roleMeta.descriptionAr || roleMeta.description_ar || '', roleMeta.descriptionEn || roleMeta.description_en || '')
    } : null,
    avatar: apiUser.avatar || DEFAULT_AVATAR,
    agentId: agent?.agent_code || agent?.agentCode || agent?.id || apiUser.agent_id || null,
    agentNumericId: apiUser.agent_id || null,
    active: Boolean(apiUser.active),
    // Granted by the server (roles table / backend/config/permissions.php); the ROLES table above is only for fallback labels.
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

  const roles = ref([])
  const availablePermissions = ref([])

  const normalizeRole = (raw) => {
    if (!raw) return null
    const badgeColor = raw.badgeColor || raw.badge_color || 'slate'
    return {
      id: raw.id,
      slug: raw.slug,
      nameAr: raw.nameAr || raw.name_ar || raw.slug,
      nameEn: raw.nameEn || raw.name_en || raw.slug,
      descriptionAr: raw.descriptionAr ?? raw.description_ar ?? '',
      descriptionEn: raw.descriptionEn ?? raw.description_en ?? '',
      get description () { return tr(this.descriptionAr, this.descriptionEn) },
      badgeColor,
      badgeClass: badgeClassForColor(badgeColor),
      permissions: Array.isArray(raw.permissions) ? raw.permissions : [],
      isSystem: Boolean(raw.isSystem ?? raw.is_system),
      usersCount: Number(raw.users_count ?? 0)
    }
  }

  const allRoles = computed(() => {
    if (roles.value.length > 0) return roles.value
    return Object.values(ROLES).map(r => ({
      ...r,
      slug: r.id,
      isSystem: true,
      permissions: [],
      usersCount: 0
    }))
  })

  const getRoleMeta = (roleSlug) => {
    if (!roleSlug) return GUEST_ROLE
    const fromServer = roles.value.find(r => r.slug === roleSlug)
    if (fromServer) return fromServer
    if (user.value?.role === roleSlug && user.value?.roleMeta) return user.value.roleMeta
    if (ROLES[roleSlug]) return ROLES[roleSlug]
    return {
      id: roleSlug,
      slug: roleSlug,
      nameAr: roleSlug,
      nameEn: roleSlug,
      badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
      description: ''
    }
  }

  const isLoggedIn = computed(() => Boolean(token.value && user.value))
  const currentUser = computed(() => user.value)
  const currentUserId = computed(() => user.value?.id ?? null)
  const currentRole = computed(() => (user.value ? getRoleMeta(user.value.role) : GUEST_ROLE))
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
      const mapped = mapApiUser(
        { ...(payload.user || payload.data?.user), permissions: payload.permissions || payload.data?.permissions },
        payload.data?.agent,
        payload.role_meta || payload.data?.role_meta
      )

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
      const mapped = apiUser
        ? mapApiUser(
          { ...apiUser, permissions: res.data?.permissions || res.data?.data?.permissions },
          res.data?.data?.agent,
          res.data?.role_meta || res.data?.data?.role_meta
        )
        : null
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

  // ---------------------------------------------------------------- Custom Roles & Permissions (RBAC)
  const fetchRoles = async () => {
    try {
      const res = await rolesApi.getAll()
      const list = res.data?.data || []
      roles.value = list.map(normalizeRole)
      if (Array.isArray(res.data?.available_permissions)) {
        availablePermissions.value = res.data.available_permissions
      }
      return { success: true, roles: roles.value }
    } catch (err) {
      return apiError(err, tr('تعذر تحميل الأدوار والصلاحيات.', 'Could not load roles and permissions.'))
    }
  }

  const toRolePayload = (fields) => ({
    slug: fields.slug || undefined,
    name_ar: fields.nameAr,
    name_en: fields.nameEn,
    description_ar: fields.descriptionAr || null,
    description_en: fields.descriptionEn || null,
    badge_color: fields.badgeColor || 'slate',
    permissions: Array.isArray(fields.permissions) ? fields.permissions : []
  })

  const createRole = async (fields) => {
    try {
      const res = await rolesApi.create(toRolePayload(fields))
      const created = normalizeRole(res.data?.data)
      roles.value.push(created)
      return { success: true, role: created }
    } catch (err) {
      return apiError(err, tr('تعذر إنشاء الدور والصلاحية.', 'Could not create the role.'))
    }
  }

  const updateRole = async (id, fields) => {
    try {
      const res = await rolesApi.update(id, toRolePayload(fields))
      const updated = normalizeRole(res.data?.data)
      const idx = roles.value.findIndex(r => r.id === id)
      if (idx !== -1) roles.value[idx] = updated
      return { success: true, role: updated }
    } catch (err) {
      return apiError(err, tr('تعذر تحديث الدور والصلاحية.', 'Could not update the role.'))
    }
  }

  const deleteRole = async (id) => {
    try {
      await rolesApi.delete(id)
      roles.value = roles.value.filter(r => r.id !== id)
      return { success: true }
    } catch (err) {
      return apiError(err, tr('تعذر حذف الدور.', 'Could not delete the role.'))
    }
  }

  return {
    ROLES,
    roles,
    allRoles,
    availablePermissions,
    getRoleMeta,
    badgeClassForColor,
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
    deleteUser,
    fetchRoles,
    createRole,
    updateRole,
    deleteRole
  }
})
