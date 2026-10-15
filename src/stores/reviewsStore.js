import { defineStore } from 'pinia'
import { reviewsApi } from '../services/api.js'
import { useResource, apiFailure } from './helpers/resource.js'
import { tr } from '../i18n'

// Reviews come from the API only. Staff create them through /admin/reviews (moderators may publish directly);
// the public endpoint always queues a review for moderation.
export const useReviewsStore = defineStore('reviews', () => {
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

  const resource = useResource({
    api: { getAll: reviewsApi.getAll, getAdminAll: reviewsApi.getAdminAll, create: reviewsApi.createAsStaff, update: reviewsApi.update, delete: reviewsApi.delete },
    normalize: normalizeReview,
    prepare: prepareReviewPayload,
    labels: {
      fetch: { ar: 'تعذر تحميل التقييمات.', en: 'Could not load reviews.' },
      create: { ar: 'تعذر إضافة التقييم.', en: 'Could not add the review.' },
      update: { ar: 'تعذر تحديث التقييم.', en: 'Could not update the review.' },
      remove: { ar: 'تعذر حذف التقييم.', en: 'Could not delete the review.' }
    }
  })

  const toggleApproval = async (id) => {
    try {
      const res = await reviewsApi.toggleApproval(id)
      const item = normalizeReview(res.data?.data ?? res.data)
      const idx = resource.items.value.findIndex(r => String(r.id) === String(id))
      if (idx !== -1) resource.items.value[idx] = item
      return { success: true, item }
    } catch (err) {
      return apiFailure(err, tr('تعذر تغيير حالة التقييم.', 'Could not change the review status.'))
    }
  }

  return {
    reviews: resource.items,
    loading: resource.loading,
    loaded: resource.loaded,
    error: resource.error,
    fetchReviews: resource.fetchAll,
    addReview: resource.create,
    updateReview: resource.update,
    toggleApproval,
    deleteReview: resource.remove
  }
})
