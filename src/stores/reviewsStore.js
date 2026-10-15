import { defineStore } from 'pinia'
import { ref } from 'vue'
import { reviewsData as initialReviews } from '../data/travelData.js'
import { getStored, setStored, onSync } from '../utils/syncStorage.js'
import { reviewsApi } from '../services/api.js'

export const useReviewsStore = defineStore('reviews', () => {
  const reviews = ref(getStored('raseel_reviews', initialReviews))
  const loading = ref(false)

  onSync('raseel_reviews', (newList) => {
    if (Array.isArray(newList)) {
      reviews.value = newList
    }
  })

  const normalizeReview = (raw) => {
    const commentObj = raw.comment && typeof raw.comment === 'object' ? raw.comment : { ar: raw.comment_ar || raw.comment || '', en: raw.comment_en || raw.comment || '' }
    return {
      id: raw.id,
      name: raw.name || raw.customer_name || 'مسافر متميز',
      country: raw.country || 'الكويت',
      role: raw.role || raw.role_title || 'مسافر متميز',
      rating: Number(raw.rating) || 5,
      comment: commentObj,
      trip: raw.trip || raw.trip_title || 'رحلة سياحية فاخرة',
      avatar: raw.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
      verified: true,
      approved: raw.approved !== undefined ? Boolean(raw.approved) : (raw.is_approved !== undefined ? Boolean(raw.is_approved) : true),
      date: raw.date || raw.created_at?.substring(0, 10) || new Date().toISOString().substring(0, 10)
    }
  }

  const prepareReviewPayload = (raw) => {
    const commentAr = typeof raw.comment === 'string' ? raw.comment : (raw.comment?.ar || raw.comment_ar || '')
    const commentEn = raw.comment?.en || raw.comment_en || commentAr

    return {
      customer_name: raw.name || raw.customer_name || 'مسافر متميز',
      country: raw.country || 'الكويت',
      role_title: raw.role || raw.role_title || 'مسافر متميز',
      rating: Number(raw.rating) || 5,
      comment_ar: commentAr,
      comment_en: commentEn,
      trip_title: raw.trip || raw.trip_title || 'رحلة سياحية فاخرة',
      avatar: raw.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
      // Only sent to the staff endpoint; the server ignores both flags on public submissions
      ...(raw.approved !== undefined ? { is_approved: Boolean(raw.approved) } : {}),
      ...(raw.featured !== undefined ? { is_featured: Boolean(raw.featured) } : {})
    }
  }

  // Live API: Fetch reviews from GET /api/v1/reviews or /api/v1/admin/reviews
  const fetchReviews = async () => {
    loading.value = true
    try {
      let res
      try {
        res = await reviewsApi.getAdminAll()
      } catch (e) {
        res = await reviewsApi.getAll()
      }
      const list = res.data?.data || res.data
      if (Array.isArray(list) && list.length > 0) {
        reviews.value = list.map(normalizeReview)
        setStored('raseel_reviews', reviews.value)
      }
      return reviews.value
    } catch (err) {
      console.warn('Could not fetch reviews from API, using cached data:', err.message)
      return reviews.value
    } finally {
      loading.value = false
    }
  }

  // Live API: Create review via POST /api/v1/reviews
  const addReview = async (newReview) => {
    const payload = prepareReviewPayload(newReview)
    try {
      const res = await reviewsApi.createAsStaff(payload)
      const created = res.data?.data || res.data
      if (created) {
        const item = normalizeReview(created)
        reviews.value.unshift(item)
        setStored('raseel_reviews', reviews.value)
        return item
      }
    } catch (err) {
      console.warn('API review creation failed, using local fallback:', err.message)
    }

    const item = {
      id: `rev-${Date.now()}`,
      verified: true,
      approved: true,
      date: new Date().toISOString().substring(0, 10),
      avatar: newReview.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
      rating: newReview.rating || 5,
      ...newReview
    }
    reviews.value.unshift(item)
    setStored('raseel_reviews', reviews.value)
    return item
  }

  const updateReview = async (id, fields) => {
    const idx = reviews.value.findIndex(r => String(r.id) === String(id))
    if (idx !== -1) {
      reviews.value[idx] = { ...reviews.value[idx], ...fields }
      setStored('raseel_reviews', reviews.value)
      return reviews.value[idx]
    }
    return null
  }

  // Live API: Toggle Approval via PATCH /api/v1/admin/reviews/{id}/toggle-approval
  const toggleApproval = async (id) => {
    const item = reviews.value.find(r => String(r.id) === String(id))
    if (item) {
      item.approved = item.approved === false ? true : false
      setStored('raseel_reviews', reviews.value)
    }

    try {
      await reviewsApi.toggleApproval(id)
    } catch (err) {
      console.warn('API review toggle-approval failed:', err.message)
    }
  }

  // Live API: Delete review via DELETE /api/v1/admin/reviews/{id}
  const deleteReview = async (id) => {
    try {
      await reviewsApi.delete(id)
    } catch (err) {
      console.warn('API review delete failed:', err.message)
    }

    const idx = reviews.value.findIndex(r => String(r.id) === String(id))
    if (idx !== -1) {
      reviews.value.splice(idx, 1)
      setStored('raseel_reviews', reviews.value)
      return true
    }
    return false
  }

  return {
    reviews,
    loading,
    fetchReviews,
    addReview,
    updateReview,
    toggleApproval,
    deleteReview
  }
})
