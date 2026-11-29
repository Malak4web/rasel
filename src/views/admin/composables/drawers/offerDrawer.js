import { tr } from '../../../../i18n'

const toDateTimeLocal = (isoOrDate) => {
  if (!isoOrDate) return ''
  const d = new Date(isoOrDate)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const defaultExpiryLocal = (days = 7) => {
  const d = new Date(Date.now() + days * 24 * 60 * 60 * 1000)
  d.setHours(23, 59, 0, 0)
  return toDateTimeLocal(d)
}

// Admin dashboard: offer (split out of AdminDashboardView.vue)
export function useOfferDrawer(ctx) {
  const { offersStore, notifyStore, enOr, activeDrawer, drawerMode, drawerTargetId, drawerData } = ctx

  // 2. Offer Drawer
  const openOfferDrawer = (off = null) => {
    if (off) {
      drawerMode.value = 'edit'
      drawerTargetId.value = off.id
      const existingDeadline = off.validUntilAt || (off.validUntil ? `${off.validUntil}T23:59:00` : '')
      drawerData.value = {
        // Existing English texts: kept when only the Arabic fields are edited (FE-09)
        en: { title: off.title?.en || '', badge: off.badge?.en || off.tag?.en || '', description: off.description?.en || '' },
        titleAr: off.title?.ar || off.title || '',
        dealPriceKWD: off.dealPriceKWD || off.offerPriceKWD || 120,
        originalPriceKWD: off.originalPriceKWD || 150,
        discountPercent: off.discountPercent || 20,
        badge: off.badge?.ar || off.badge || off.tag?.ar || off.tag || 'عرض خاص',
        descriptionAr: off.description?.ar || off.description || 'عرض سياحي مميز لفترة محدودة من شركة رسيل للسياحة.',
        image: off.image || 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80',
        validUntilAt: toDateTimeLocal(existingDeadline),
        isReel: Boolean(off.isReel),
        reelVideoUrl: off.reelVideoUrl || ''
      }
    } else {
      drawerMode.value = 'add'
      drawerTargetId.value = null
      drawerData.value = {
        en: {},
        titleAr: '',
        dealPriceKWD: 120,
        originalPriceKWD: 160,
        discountPercent: 25,
        badge: 'عرض حصري',
        descriptionAr: 'عرض سياحي استثنائي شامل كافة الخدمات والتفاصيل من رسيل للسياحة.',
        image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80',
        validUntilAt: defaultExpiryLocal(7),
        isReel: false,
        reelVideoUrl: ''
      }
    }
    activeDrawer.value = 'offer'
  }

  // Saves the offer drawer; returns false to keep the drawer open (validation or server error)
  const saveOffer = async (d) => {
    if (!d.titleAr) {
      notifyStore.notify(tr('يرجى كتابة عنوان العرض الترويجي للمتابعة', 'Please enter the promotional offer title to continue'), 'warning', 3500, tr('حقل مطلوب', 'Required Field'))
      return false
    }
    const validUntilAt = d.validUntilAt ? new Date(d.validUntilAt).toISOString() : null
    const validUntil = d.validUntilAt ? d.validUntilAt.slice(0, 10) : null
    const payload = {
      title: { ar: d.titleAr, en: enOr(d, 'title', d.titleAr) },
      dealPriceKWD: d.dealPriceKWD,
      offerPriceKWD: d.dealPriceKWD,
      originalPriceKWD: d.originalPriceKWD,
      discountPercent: d.discountPercent,
      badge: { ar: d.badge, en: enOr(d, 'badge', d.badge) },
      tag: { ar: d.badge, en: enOr(d, 'badge', d.badge) },
      description: { ar: d.descriptionAr || 'عرض سياحي مميز لفترة محدودة من شركة رسيل للسياحة.', en: enOr(d, 'description', 'Special limited time travel offer from Raseel Travels.') },
      image: d.image,
      validUntil,
      validUntilAt,
      isReel: Boolean(d.isReel),
      reelVideoUrl: d.reelVideoUrl?.trim() || null
    }

    if (drawerMode.value === 'edit') {
      const saved = await offersStore.updateOffer(drawerTargetId.value, payload)
      if (!saved.success) {
        notifyStore.notify(saved.message, 'error', 5000, tr('العروض الترويجية', 'Promotional Offers'))
        return false
      }
      notifyStore.notify(tr(`تم تحديث العرض (${d.titleAr}) بنجاح`, `Offer (${d.titleAr}) updated successfully`), 'success', 3500, tr('العروض الترويجية', 'Promotional Offers'))
    } else {
      const saved = await offersStore.addOffer(payload)
      if (!saved.success) {
        notifyStore.notify(saved.message, 'error', 5000, tr('العروض الترويجية', 'Promotional Offers'))
        return false
      }
      notifyStore.notify(tr(`تمت إضافة العرض الترويجي الجديد بنجاح`, `New promotional offer added successfully`), 'success', 3500, tr('العروض الترويجية', 'Promotional Offers'))
    }
    return true
  }

  return { openOfferDrawer, saveOffer }
}
