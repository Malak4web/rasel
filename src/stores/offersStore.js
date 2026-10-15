import { defineStore } from 'pinia'
import { ref } from 'vue'
import { specialOffersData as initialOffers } from '../data/travelData.js'
import { getStored, setStored, onSync } from '../utils/syncStorage.js'
import { offersApi } from '../services/api.js'

export const useOffersStore = defineStore('offers', () => {
  const offers = ref(getStored('raseel_offers', initialOffers))
  const loading = ref(false)

  onSync('raseel_offers', (newList) => {
    if (Array.isArray(newList)) {
      offers.value = newList
    }
  })

  const normalizeOffer = (raw) => {
    const price = Number(raw.offerPriceKWD || raw.dealPriceKWD || raw.offer_price_kwd || 120)
    const original = Number(raw.originalPriceKWD || raw.original_price_kwd || Math.round(price * 1.3))
    const discount = Number(raw.discountPercent || raw.discount_percent || (raw.discount ? parseInt(raw.discount) : Math.round((1 - price / original) * 100)) || 20)
    const tagObj = raw.tag || raw.badge || { ar: raw.tag_ar || 'عرض خاص', en: raw.tag_en || 'Special Offer' }
    const descObj = raw.description || { ar: raw.description_ar || 'عرض سياحي استثنائي شامل كافة الخدمات والتفاصيل من رسيل للسياحة.', en: raw.description_en || 'Exclusive travel package deal with full amenities.' }
    const titleObj = raw.title && typeof raw.title === 'object' ? raw.title : { ar: raw.title_ar || raw.title || 'عرض خاص', en: raw.title_en || raw.title || 'Special Offer' }

    return {
      ...raw,
      id: raw.id || `offer-${Date.now()}`,
      title: titleObj,
      offerPriceKWD: price,
      dealPriceKWD: price,
      originalPriceKWD: original,
      discountPercent: discount,
      tag: tagObj,
      badge: tagObj,
      description: descObj,
      image: raw.image || raw.cover_image || 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80',
      active: raw.is_active !== undefined ? Boolean(raw.is_active) : (raw.active !== undefined ? Boolean(raw.active) : true)
    }
  }

  const prepareOfferPayload = (raw) => {
    const titleAr = raw.titleAr || (typeof raw.title === 'string' ? raw.title : (raw.title?.ar || raw.title_ar || ''))
    const titleEn = raw.titleEn || (raw.title?.en || raw.title_en || titleAr)
    const price = Number(raw.offerPriceKWD || raw.dealPriceKWD || raw.offer_price_kwd || 120)
    const original = Number(raw.originalPriceKWD || raw.original_price_kwd || Math.round(price * 1.3))
    const discount = Number(raw.discountPercent || raw.discount_percent || 20)
    const tag = typeof raw.tag === 'string' ? raw.tag : (raw.tag?.ar || raw.badge?.ar || 'عرض خاص')
    const desc = typeof raw.description === 'string' ? raw.description : (raw.description?.ar || '')

    return {
      title_ar: titleAr,
      title_en: titleEn,
      original_price_kwd: original,
      offer_price_kwd: price,
      discount_percent: discount,
      discount_text_ar: `خصم ${discount}%`,
      discount_text_en: `${discount}% OFF`,
      tag_ar: tag,
      tag_en: raw.tag?.en || raw.badge?.en || 'Special Offer',
      cover_image: raw.image || raw.cover_image || 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80',
      description_ar: desc,
      description_en: raw.description?.en || desc,
      is_active: raw.active !== undefined ? Boolean(raw.active) : true
    }
  }

  // Live API: Fetch offers from GET /api/v1/offers
  // admin: true -> the staff endpoint, which also returns hidden/unpublished items so they can be edited again
  const fetchOffers = async ({ admin = false } = {}) => {
    loading.value = true
    try {
      const res = admin ? await offersApi.getAdminAll() : await offersApi.getAll()
      const list = res.data?.data || res.data
      if (Array.isArray(list) && list.length > 0) {
        offers.value = list.map(normalizeOffer)
        setStored('raseel_offers', offers.value)
      }
      return offers.value
    } catch (err) {
      console.warn('Could not fetch offers from API, using cached data:', err.message)
      return offers.value
    } finally {
      loading.value = false
    }
  }

  // Live API: Create offer via POST /api/v1/admin/offers
  const addOffer = async (newOffer) => {
    const payload = prepareOfferPayload(newOffer)
    try {
      const res = await offersApi.create(payload)
      const created = res.data?.data || res.data
      if (created) {
        const item = normalizeOffer(created)
        offers.value.unshift(item)
        setStored('raseel_offers', offers.value)
        return item
      }
    } catch (err) {
      console.warn('API offer creation failed, using local fallback:', err.message)
    }

    const item = normalizeOffer({
      id: `offer-${Date.now()}`,
      active: true,
      ...newOffer
    })
    offers.value.unshift(item)
    setStored('raseel_offers', offers.value)
    return item
  }

  // Live API: Update offer via PUT /api/v1/admin/offers/{id}
  const updateOffer = async (id, fields) => {
    const idx = offers.value.findIndex(o => String(o.id) === String(id) || o.slug === id)
    const existing = idx !== -1 ? offers.value[idx] : {}
    const merged = { ...existing, ...fields }
    const payload = prepareOfferPayload(merged)

    try {
      const res = await offersApi.update(id, payload)
      const updated = res.data?.data || res.data
      if (updated && idx !== -1) {
        offers.value[idx] = normalizeOffer(updated)
        setStored('raseel_offers', offers.value)
        return offers.value[idx]
      }
    } catch (err) {
      console.warn('API offer update failed, updating local state:', err.message)
    }

    if (idx !== -1) {
      offers.value[idx] = normalizeOffer(merged)
      setStored('raseel_offers', offers.value)
      return offers.value[idx]
    }
    return null
  }

  // Live API: Delete offer via DELETE /api/v1/admin/offers/{id}
  const deleteOffer = async (id) => {
    try {
      await offersApi.delete(id)
    } catch (err) {
      console.warn('API offer deletion failed, updating local state:', err.message)
    }

    const idx = offers.value.findIndex(o => String(o.id) === String(id) || o.slug === id)
    if (idx !== -1) {
      offers.value.splice(idx, 1)
      setStored('raseel_offers', offers.value)
      return true
    }
    return false
  }

  return {
    offers,
    loading,
    fetchOffers,
    addOffer,
    updateOffer,
    deleteOffer
  }
})
