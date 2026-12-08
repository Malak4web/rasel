import { defineStore } from 'pinia'
import { offersApi } from '../services/api.js'
import { useResource } from './helpers/resource.js'

// Offers come from the API only (no bundled sample data, no localStorage copy).
export const useOffersStore = defineStore('offers', () => {
  const normalizeOffer = (raw) => {
    const price = Number(raw.offerPriceKWD ?? raw.dealPriceKWD ?? raw.offer_price_kwd ?? 120)
    const original = Number(raw.originalPriceKWD ?? raw.original_price_kwd ?? Math.round(price * 1.3))
    const computedDiscount = original > 0 ? Math.round((1 - price / original) * 100) : 0
    const discount = Number(raw.discountPercent ?? raw.discount_percent ?? (raw.discount ? parseInt(raw.discount) : computedDiscount))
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
      validUntil: raw.validUntil || raw.valid_until || null,
      validUntilAt: raw.validUntilAt || raw.valid_until_at || null,
      isReel: raw.isReel !== undefined ? Boolean(raw.isReel) : Boolean(raw.is_reel),
      reelVideoUrl: raw.reelVideoUrl || raw.reel_video_url || '',
      active: raw.is_active !== undefined ? Boolean(raw.is_active) : (raw.active !== undefined ? Boolean(raw.active) : true)
    }
  }

  const prepareOfferPayload = (raw) => {
    const titleAr = raw.titleAr || (typeof raw.title === 'string' ? raw.title : (raw.title?.ar || raw.title_ar || ''))
    const titleEn = raw.titleEn || (raw.title?.en || raw.title_en || titleAr)
    const price = Number(raw.offerPriceKWD ?? raw.dealPriceKWD ?? raw.offer_price_kwd ?? 120)
    const original = Number(raw.originalPriceKWD ?? raw.original_price_kwd ?? Math.round(price * 1.3))
    const discount = Number(raw.discountPercent ?? raw.discount_percent ?? 0)
    const tag = typeof raw.tag === 'string' ? raw.tag : (raw.tag?.ar || raw.badge?.ar || 'عرض خاص')
    const desc = typeof raw.description === 'string' ? raw.description : (raw.description?.ar || '')
    const validUntilAt = raw.validUntilAt || raw.valid_until_at || null
    const validUntil = raw.validUntil || raw.valid_until || (validUntilAt ? String(validUntilAt).slice(0, 10) : null)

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
      reel_video_url: raw.reelVideoUrl ?? raw.reel_video_url ?? null,
      valid_until: validUntil || null,
      valid_until_at: validUntilAt || null,
      is_reel: raw.isReel !== undefined ? Boolean(raw.isReel) : Boolean(raw.is_reel),
      description_ar: desc,
      description_en: raw.description?.en || desc,
      is_active: raw.active !== undefined ? Boolean(raw.active) : true
    }
  }

  const resource = useResource({
    api: offersApi,
    normalize: normalizeOffer,
    prepare: prepareOfferPayload,
    labels: {
      fetch: { ar: 'تعذر تحميل العروض.', en: 'Could not load offers.' },
      create: { ar: 'تعذر إضافة العرض.', en: 'Could not add the offer.' },
      update: { ar: 'تعذر تحديث العرض.', en: 'Could not update the offer.' },
      remove: { ar: 'تعذر حذف العرض.', en: 'Could not delete the offer.' }
    }
  })

  return {
    offers: resource.items,
    loading: resource.loading,
    loaded: resource.loaded,
    error: resource.error,
    fetchOffers: resource.fetchAll,
    addOffer: resource.create,
    updateOffer: resource.update,
    deleteOffer: resource.remove
  }
})
