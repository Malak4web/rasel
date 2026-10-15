import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getStored, setStored, onSync } from '../utils/syncStorage.js'
import { authApi } from '../services/api.js'

export const ROLES = {
  super_admin: {
    id: 'super_admin',
    nameAr: 'المدير العام التنفيذي (Super Admin)',
    nameEn: 'Super Administrator',
    badgeClass: 'bg-purple-100 text-purple-800 border-purple-200',
    description: 'صلاحيات مطلقة لإدارة جميع أقسام المنظومة، المستخدمين، المالية، والسيو.',
    permissions: [
      'analytics.view',
      'bookings.manage',
      'packages.manage',
      'destinations.manage',
      'offers.manage',
      'b2b.manage',
      'blog.manage',
      'reviews.manage',
      'faq.manage',
      'seo.manage',
      'users.manage',
      'settings.manage'
    ]
  },
  operations_manager: {
    id: 'operations_manager',
    nameAr: 'مدير العمليات والشؤون التشغيلية',
    nameEn: 'Operations Manager',
    badgeClass: 'bg-blue-100 text-blue-800 border-blue-200',
    description: 'إدارة وتأكيد الحجوزات، اعتماد وكلاء B2B، ومتابعة الأداء التشغيلي.',
    permissions: [
      'analytics.view',
      'bookings.manage',
      'packages.view',
      'b2b.manage',
      'reviews.manage'
    ]
  },
  booking_agent: {
    id: 'booking_agent',
    nameAr: 'مسؤول حجوزات وخدمة عملاء',
    nameEn: 'Reservations Specialist',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    description: 'متابعة استفسارات العملاء، تأكيد الحجوزات، والتواصل الفوري عبر الواتساب.',
    permissions: [
      'bookings.manage',
      'packages.view'
    ]
  },
  content_editor: {
    id: 'content_editor',
    nameAr: 'محرر ومسؤول المحتوى السياحي',
    nameEn: 'Content Editor',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
    description: 'إضافة وتعديل البرامج السياحية، الوجهات، العروض، المدونة، والأسئلة الشائعة.',
    permissions: [
      'packages.manage',
      'destinations.manage',
      'offers.manage',
      'blog.manage',
      'reviews.manage',
      'faq.manage'
    ]
  },
  seo_specialist: {
    id: 'seo_specialist',
    nameAr: 'خبير محركات البحث والأرشفة (SEO)',
    nameEn: 'SEO Specialist',
    badgeClass: 'bg-teal-100 text-teal-800 border-teal-200',
    description: 'التحكم بالكلمات المفتاحية، الميتا تاج لكل صفحة، Schema.org وخريطة الموقع.',
    permissions: [
      'analytics.view',
      'seo.manage',
      'blog.manage'
    ]
  },
  customer: {
    id: 'customer',
    nameAr: 'وكيل سياحي / عميل معتمد (B2B Client)',
    nameEn: 'Customer / B2B Partner Agent',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    description: 'لوحة تحكم خاصة بالعميل والوكيل، متابعة الحجوزات ونسب الخصم الخاصة والمحفظة.',
    permissions: [
      'customer.dashboard',
      'b2b.portal'
    ]
  }
}

export const initialUsers = [
  {
    id: 'usr-1',
    name: 'م. خالد الرشيدي',
    email: 'admin@raseeltravels.com.kw',
    phone: '+965 22284645',
    role: 'super_admin',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    active: true,
    lastLogin: '2026-10-13 14:10',
    createdAt: '2025-01-15'
  },
  {
    id: 'usr-2',
    name: 'فاطمة العوضي',
    email: 'operations@raseeltravels.com.kw',
    phone: '+965 99881122',
    role: 'operations_manager',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
    active: true,
    lastLogin: '2026-10-13 11:30',
    createdAt: '2025-03-01'
  },
  {
    id: 'usr-3',
    name: 'أحمد الكندري',
    email: 'reservations@raseeltravels.com.kw',
    phone: '+965 66778811',
    role: 'booking_agent',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    active: true,
    lastLogin: '2026-10-13 13:45',
    createdAt: '2025-04-10'
  },
  {
    id: 'usr-4',
    name: 'نورة السالم',
    email: 'content@raseeltravels.com.kw',
    phone: '+965 55443311',
    role: 'content_editor',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80',
    active: true,
    lastLogin: '2026-10-12 16:20',
    createdAt: '2025-05-20'
  },
  {
    id: 'usr-5',
    name: 'طارق المنصور',
    email: 'seo@raseeltravels.com.kw',
    phone: '+965 99002233',
    role: 'seo_specialist',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    active: true,
    lastLogin: '2026-10-13 09:00',
    createdAt: '2025-06-15'
  },
  {
    id: 'usr-6',
    name: 'خالد المنصور (وكالة الأفق)',
    email: 'client@alofoktravel.com',
    phone: '+965 22441188',
    role: 'customer',
    agentId: 'AGT-901',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
    active: true,
    lastLogin: '2026-10-13 14:00',
    createdAt: '2025-06-20'
  }
]

export const useAuthStore = defineStore('auth', () => {
  // Ensure initialUsers contains customer if old storage was loaded
  const rawStoredUsers = getStored('raseel_admin_users', initialUsers)
  const initialMergedUsers = [...rawStoredUsers]
  initialUsers.forEach(u => {
    if (!initialMergedUsers.some(existing => existing.id === u.id || existing.email === u.email)) {
      initialMergedUsers.push(u)
    }
  })

  const users = ref(initialMergedUsers)

  onSync('raseel_admin_users', (list) => {
    if (Array.isArray(list)) users.value = list
  })

  // Token state
  const token = ref(localStorage.getItem('raseel_token') || '')

  // Login status with cross-tab sync
  const isLoggedIn = ref(getStored('raseel_auth_logged_in', true))
  onSync('raseel_auth_logged_in', (val) => {
    if (typeof val === 'boolean') isLoggedIn.value = val
  })

  // Current logged in user ID
  const currentUserId = ref(getStored('raseel_admin_user_id', 'usr-1'))
  onSync('raseel_admin_user_id', (newId) => {
    if (newId && typeof newId === 'string') currentUserId.value = newId
  })

  // Listen for unauthorized events dispatched by API response interceptor
  if (typeof window !== 'undefined') {
    window.addEventListener('raseel_unauthorized', () => {
      isLoggedIn.value = false
      token.value = ''
      setStored('raseel_auth_logged_in', false)
    })
  }

  const currentUser = computed(() => {
    return users.value.find(u => u.id === currentUserId.value || String(u.id) === String(currentUserId.value)) || users.value[0]
  })

  const currentRole = computed(() => {
    return ROLES[currentUser.value?.role] || ROLES.super_admin
  })

  const isCustomer = computed(() => {
    return currentUser.value?.role === 'customer'
  })

  const isStaff = computed(() => {
    return currentUser.value && currentUser.value.role !== 'customer'
  })

  // Permission Checker
  const can = (permission) => {
    if (!isLoggedIn.value || !currentUser.value || !currentUser.value.active) return false
    if (currentUser.value.role === 'super_admin') return true
    const roleInfo = ROLES[currentUser.value.role]
    return roleInfo ? roleInfo.permissions.includes(permission) : false
  }

  // Switch User (for live testing and demo switching)
  const switchUser = (userId) => {
    const user = users.value.find(u => u.id === userId || String(u.id) === String(userId))
    if (user) {
      currentUserId.value = user.id
      isLoggedIn.value = true
      setStored('raseel_admin_user_id', user.id)
      setStored('raseel_auth_logged_in', true)
      return user
    }
    return null
  }

  // Helper to sync B2B Agent into User system
  const syncAgentUser = (agent) => {
    if (!agent) return null
    let existing = users.value.find(u => u.agentId === agent.id || u.agentId === agent.agent_code || (u.email && u.email.toLowerCase() === (agent.email || '').toLowerCase()))
    const isActive = agent.status === 'معتمد'
    if (existing) {
      existing.name = `${agent.contactPerson || agent.contact_person} (${agent.companyName || agent.company_name})`
      existing.email = agent.email
      existing.phone = agent.phone
      existing.agentId = agent.id || agent.agent_code
      existing.active = isActive
      setStored('raseel_admin_users', users.value)
      return existing
    } else {
      const newUser = {
        id: `usr-agent-${agent.id || agent.agent_code}`,
        name: `${agent.contactPerson || agent.contact_person} (${agent.companyName || agent.company_name})`,
        email: agent.email,
        phone: agent.phone,
        role: 'customer',
        agentId: agent.id || agent.agent_code,
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
        active: isActive,
        createdAt: agent.createdAt || new Date().toISOString().substring(0, 10),
        lastLogin: 'لم يسجل دخول بعد'
      }
      users.value.push(newUser)
      setStored('raseel_admin_users', users.value)
      return newUser
    }
  }

  const removeAgentUser = (agentId) => {
    const idx = users.value.findIndex(u => u.agentId === agentId)
    if (idx !== -1) {
      users.value.splice(idx, 1)
      setStored('raseel_admin_users', users.value)
      return true
    }
    return false
  }

  // Standard Login calling live Laravel API: POST /api/v1/auth/login
  // Supports both login({ email, password }) and login(email, password)
  const login = async (emailOrObj, passwordArg = '') => {
    let email = ''
    let password = ''

    if (typeof emailOrObj === 'object' && emailOrObj !== null) {
      email = emailOrObj.email || ''
      password = emailOrObj.password || ''
    } else {
      email = emailOrObj || ''
      password = passwordArg || ''
    }

    const cleanEmail = email.trim().toLowerCase()

    try {
      // 1. Call Live Laravel Sanctum Login API
      const res = await authApi.login({ email: cleanEmail, password })
      const payload = res.data

      const issuedToken = payload.token || payload.data?.token
      const apiUser = payload.user || payload.data?.user

      if (issuedToken) {
        token.value = issuedToken
        localStorage.setItem('raseel_token', issuedToken)
      }

      if (apiUser) {
        // Map backend user to local reactive state
        const mappedUser = {
          id: apiUser.id,
          name: apiUser.name,
          email: apiUser.email,
          phone: apiUser.phone,
          role: apiUser.role,
          avatar: apiUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
          agentId: apiUser.agent_id || apiUser.agentId,
          active: Boolean(apiUser.active),
          lastLogin: new Date().toISOString().replace('T', ' ').substring(0, 16)
        }

        const existingIdx = users.value.findIndex(u => u.id === mappedUser.id || u.email.toLowerCase() === cleanEmail)
        if (existingIdx !== -1) {
          users.value[existingIdx] = { ...users.value[existingIdx], ...mappedUser }
        } else {
          users.value.push(mappedUser)
        }

        currentUserId.value = mappedUser.id
        isLoggedIn.value = true
        setStored('raseel_admin_users', users.value)
        setStored('raseel_admin_user_id', mappedUser.id)
        setStored('raseel_auth_logged_in', true)

        return { success: true, user: mappedUser, token: issuedToken }
      }

      return { success: true, user: currentUser.value, token: issuedToken }
    } catch (err) {
      // If live API returned an error (e.g. invalid credentials or network issue)
      const errorMsg = err.response?.data?.message || err.message || 'فشل تسجيل الدخول. يرجى التأكد من البريد وكلمة المرور.'
      
      // Check offline fallback for seamless local experience if API server is offline
      let localUser = users.value.find(u => u.email.toLowerCase() === cleanEmail)
      if (localUser && (!err.response || err.code === 'ERR_NETWORK')) {
        currentUserId.value = localUser.id
        isLoggedIn.value = true
        setStored('raseel_admin_user_id', localUser.id)
        setStored('raseel_auth_logged_in', true)
        return { success: true, user: localUser }
      }

      return { success: false, message: errorMsg }
    }
  }

  // Instant login by Role ID for demo convenience
  const loginAsRole = async (roleId) => {
    const user = users.value.find(u => u.role === roleId)
    if (user) {
      try {
        const res = await login({ email: user.email, password: 'password123' })
        if (res.success) return res.user
      } catch (e) {
        // fallback
      }
      return switchUser(user.id)
    }
    return null
  }

  // Logout calling POST /api/v1/auth/logout
  const logout = async () => {
    try {
      if (token.value) {
        await authApi.logout()
      }
    } catch (e) {
      // Ignore network errors on logout
    } finally {
      token.value = ''
      localStorage.removeItem('raseel_token')
      isLoggedIn.value = false
      setStored('raseel_auth_logged_in', false)
    }
  }

  // Fetch authenticated user profile: GET /api/v1/auth/me
  const fetchUser = async () => {
    try {
      const res = await authApi.me()
      const apiUser = res.data?.user || res.data?.data?.user
      if (apiUser) {
        const mappedUser = {
          id: apiUser.id,
          name: apiUser.name,
          email: apiUser.email,
          phone: apiUser.phone,
          role: apiUser.role,
          avatar: apiUser.avatar,
          agentId: apiUser.agent_id || apiUser.agentId,
          active: Boolean(apiUser.active)
        }
        const existingIdx = users.value.findIndex(u => u.id === mappedUser.id || u.email === mappedUser.email)
        if (existingIdx !== -1) {
          users.value[existingIdx] = { ...users.value[existingIdx], ...mappedUser }
        } else {
          users.value.push(mappedUser)
        }
        currentUserId.value = mappedUser.id
        return mappedUser
      }
    } catch (e) {
      // Unauthenticated or network error
    }
    return null
  }

  // Users CRUD
  const addUser = (userData) => {
    const newUser = {
      id: `usr-${Date.now()}`,
      active: true,
      createdAt: new Date().toISOString().substring(0, 10),
      lastLogin: 'لم يسجل دخول بعد',
      avatar: userData.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
      ...userData
    }
    users.value.push(newUser)
    setStored('raseel_admin_users', users.value)
    return newUser
  }

  const updateUser = (id, updatedFields) => {
    const idx = users.value.findIndex(u => u.id === id)
    if (idx !== -1) {
      users.value[idx] = { ...users.value[idx], ...updatedFields }
      setStored('raseel_admin_users', users.value)
      return users.value[idx]
    }
    return null
  }

  const toggleUserActive = (id) => {
    const user = users.value.find(u => u.id === id)
    if (user) {
      user.active = !user.active
      setStored('raseel_admin_users', users.value)
      return user.active
    }
    return false
  }

  const deleteUser = (id) => {
    if (id === currentUserId.value) return false // Prevent self deletion
    const idx = users.value.findIndex(u => u.id === id)
    if (idx !== -1) {
      users.value.splice(idx, 1)
      setStored('raseel_admin_users', users.value)
      return true
    }
    return false
  }

  return {
    ROLES,
    users,
    token,
    isLoggedIn,
    currentUserId,
    currentUser,
    currentRole,
    isCustomer,
    isStaff,
    can,
    login,
    loginAsRole,
    logout,
    fetchUser,
    switchUser,
    syncAgentUser,
    removeAgentUser,
    addUser,
    updateUser,
    toggleUserActive,
    deleteUser
  }
})
