import axios from 'axios'

// 1. Centralized Axios Client Configuration
// Same-origin by default (the SPA and API are served together in production; Vite proxies /api in dev).
// Override with VITE_API_URL when the API lives on another host.
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api/v1'

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  },
  timeout: 15000
})

// 2. Request Interceptor: Injects Bearer token from localStorage or sessionStorage
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('raseel_token') || sessionStorage.getItem('raseel_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 3. Response Interceptor: Handles 401 Unauthenticated and 403 Forbidden
apiClient.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    const status = error.response ? error.response.status : null

    if (status === 401) {
      // Clear token upon unauthenticated response
      localStorage.removeItem('raseel_token')
      localStorage.removeItem('raseel_auth_user')
      sessionStorage.removeItem('raseel_token')
      sessionStorage.removeItem('raseel_auth_user')
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('raseel_unauthorized', { detail: error.response?.data }))
      }
    } else if (status === 403) {
      // Log / notify forbidden access
      console.warn('API Access Forbidden (403):', error.response?.data?.message || 'Access denied')
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('raseel_forbidden', { detail: error.response?.data }))
      }
    }

    return Promise.reject(error)
  }
)

// 4. API Modules & Service Endpoints
export const authApi = {
  login: (credentials) => apiClient.post('/auth/login', credentials),
  logout: () => apiClient.post('/auth/logout'),
  me: () => apiClient.get('/auth/me')
}

export const usersApi = {
  getAll: () => apiClient.get('/admin/users'),
  create: (data) => apiClient.post('/admin/users', data),
  update: (id, data) => apiClient.put(`/admin/users/${id}`, data),
  delete: (id) => apiClient.delete(`/admin/users/${id}`)
}

export const rolesApi = {
  getAll: () => apiClient.get('/admin/roles'),
  create: (data) => apiClient.post('/admin/roles', data),
  update: (id, data) => apiClient.put(`/admin/roles/${id}`, data),
  delete: (id) => apiClient.delete(`/admin/roles/${id}`)
}

export const packagesApi = {
  getAll: (params) => apiClient.get('/packages', { params }),
  getBySlug: (slug) => apiClient.get(`/packages/${slug}`),
  create: (data) => apiClient.post('/admin/packages', data),
  update: (id, data) => apiClient.put(`/admin/packages/${id}`, data),
  delete: (id) => apiClient.delete(`/admin/packages/${id}`)
}

export const destinationsApi = {
  getAll: () => apiClient.get('/destinations'),
  getBySlug: (slug) => apiClient.get(`/destinations/${slug}`),
  create: (data) => apiClient.post('/admin/destinations', data),
  update: (id, data) => apiClient.put(`/admin/destinations/${id}`, data),
  delete: (id) => apiClient.delete(`/admin/destinations/${id}`)
}

export const b2bApi = {
  // Multipart when documents are attached (the default JSON header would make axios serialize the FormData to JSON)
  getDocuments: (agentId) => apiClient.get(`/admin/b2b-agents/${agentId}/documents`),
  // Authenticated download (a plain link would not carry the bearer token)
  downloadDocument: (docId) => apiClient.get(`/admin/agent-documents/${docId}/download`, { responseType: 'blob' }),
  register: (data) => data instanceof FormData
    ? apiClient.post('/b2b/register', data, { headers: { 'Content-Type': 'multipart/form-data' } })
    : apiClient.post('/b2b/register', data),
  getProfile: () => apiClient.get('/customer/b2b-profile'),
  getWallet: () => apiClient.get('/customer/wallet'),
  // Bank-transfer top-up requests (no payment gateway): customers file them, staff approve them
  getTopupRequests: () => apiClient.get('/customer/wallet/topup-requests'),
  requestTopup: (data) => apiClient.post('/customer/wallet/topup-requests', data),
  getAllTopupRequests: (params) => apiClient.get('/admin/wallet-topup-requests', { params }),
  approveTopup: (id, data = {}) => apiClient.post(`/admin/wallet-topup-requests/${id}/approve`, data),
  rejectTopup: (id, data = {}) => apiClient.post(`/admin/wallet-topup-requests/${id}/reject`, data),
  getAll: (params) => apiClient.get('/admin/b2b-agents', { params }),
  getById: (id) => apiClient.get(`/admin/b2b-agents/${id}`),
  create: (data) => apiClient.post('/admin/b2b-agents', data),
  update: (id, data) => apiClient.put(`/admin/b2b-agents/${id}`, data),
  updateCommission: (id, commissionRate, options = {}) => apiClient.put(`/admin/b2b-agents/${id}/commission`, {
    commission_rate: commissionRate,
    ...(options.approve ? { approve: true } : {}),
    ...(options.tier ? { tier: options.tier } : {})
  }),
  getTiers: (params) => apiClient.get('/admin/b2b-tiers', { params }),
  createTier: (data) => apiClient.post('/admin/b2b-tiers', data),
  updateTier: (id, data) => apiClient.put(`/admin/b2b-tiers/${id}`, data),
  deleteTier: (id) => apiClient.delete(`/admin/b2b-tiers/${id}`),
  topUpWallet: (id, data) => apiClient.post(`/admin/b2b-agents/${id}/wallet`, data),
  delete: (id) => apiClient.delete(`/admin/b2b-agents/${id}`),
  getWalletTransactions: () => apiClient.get('/admin/wallet-transactions')
}

export const bookingsApi = {
  create: (data) => apiClient.post('/bookings', data),
  // Authenticated portal booking: the server resolves the agency from the token and prices it from the catalog
  createAsCustomer: (data) => apiClient.post('/customer/bookings', data),
  customerBookings: () => apiClient.get('/customer/bookings'),
  getAll: (params) => apiClient.get('/admin/bookings', { params }),
  getById: (id) => apiClient.get(`/admin/bookings/${id}`),
  updateStatus: (id, data) => apiClient.patch(`/admin/bookings/${id}/status`, data),
  update: (id, data) => apiClient.put(`/admin/bookings/${id}`, data),
  delete: (id) => apiClient.delete(`/admin/bookings/${id}`)
}

export const contactApi = {
  send: (data) => apiClient.post('/contact-messages', data),
  getAll: () => apiClient.get('/admin/contact-messages'),
  markHandled: (id) => apiClient.patch(`/admin/contact-messages/${id}/handled`)
}

export const offersApi = {
  getAll: () => apiClient.get('/offers'),
  // Includes hidden/unpublished items (staff only)
  getAdminAll: () => apiClient.get('/admin/offers'),
  getBySlug: (slug) => apiClient.get(`/offers/${slug}`),
  create: (data) => apiClient.post('/admin/offers', data),
  update: (id, data) => apiClient.put(`/admin/offers/${id}`, data),
  delete: (id) => apiClient.delete(`/admin/offers/${id}`)
}

export const blogApi = {
  getAll: () => apiClient.get('/blog-posts'),
  // Includes hidden/unpublished items (staff only)
  getAdminAll: () => apiClient.get('/admin/blog-posts'),
  getBySlug: (slug) => apiClient.get(`/blog-posts/${slug}`),
  create: (data) => apiClient.post('/admin/blog-posts', data),
  update: (id, data) => apiClient.put(`/admin/blog-posts/${id}`, data),
  delete: (id) => apiClient.delete(`/admin/blog-posts/${id}`)
}

export const reviewsApi = {
  getAll: () => apiClient.get('/reviews'),
  getAdminAll: () => apiClient.get('/admin/reviews'),
  create: (data) => apiClient.post('/reviews', data),
  // Staff-created reviews may be published directly; the public endpoint always queues for moderation
  createAsStaff: (data) => apiClient.post('/admin/reviews', data),
  update: (id, data) => apiClient.put(`/admin/reviews/${id}`, data),
  toggleApproval: (id) => apiClient.patch(`/admin/reviews/${id}/toggle-approval`),
  delete: (id) => apiClient.delete(`/admin/reviews/${id}`)
}

export const faqApi = {
  getAll: () => apiClient.get('/faqs'),
  // Includes hidden/unpublished items (staff only)
  getAdminAll: () => apiClient.get('/admin/faqs'),
  getById: (id) => apiClient.get(`/faqs/${id}`),
  create: (data) => apiClient.post('/admin/faqs', data),
  update: (id, data) => apiClient.put(`/admin/faqs/${id}`, data),
  delete: (id) => apiClient.delete(`/admin/faqs/${id}`)
}

export const seoApi = {
  getByRoute: (identifier) => apiClient.get(`/seo/${identifier}`),
  getPages: () => apiClient.get('/admin/seo/pages'),
  updatePage: (identifier, data) => apiClient.put(`/admin/seo/pages/${identifier}`, data),
  updateGlobal: (data) => apiClient.put('/admin/seo/global', data)
}

export const analyticsApi = {
  getDashboard: () => apiClient.get('/admin/analytics/dashboard')
}

export default apiClient
