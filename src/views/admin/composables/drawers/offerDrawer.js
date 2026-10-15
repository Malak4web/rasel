import { tr } from '../../../../i18n'

// Admin dashboard: offer (split out of AdminDashboardView.vue)
export function useOfferDrawer(ctx) {
  const { offersStore, notifyStore, enOr, activeDrawer, drawerMode, drawerTargetId, drawerData } = ctx

  // 2. Offer Drawer
  const openOfferDrawer = (off = null) => {
    if (off) {
      drawerMode.value = 'edit'
      drawerTargetId.value = off.id
      drawerData.value = {
        // Existing English texts: kept when only the Arabic fields are edited (FE-09)
        en: { title: off.title?.en || '', badge: off.badge?.en || off.tag?.en || '', description: off.description?.en || '' },
        titleAr: off.title?.ar || off.title || '',
        dealPriceKWD: off.dealPriceKWD || off.offerPriceKWD || 120,
        originalPriceKWD: off.originalPriceKWD || 150,
        discountPercent: off.discountPercent || 20,
        badge: off.badge?.ar || off.badge || off.tag?.ar || off.tag || 'عرض خاص',
        descriptionAr: off.description?.ar || off.description || 'عرض سياحي مميز لفترة محدودة من شركة رسيل للسياحة.',
        image: off.image || 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80'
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
        image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80'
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
    if (drawerMode.value === 'edit') {
      const saved = await offersStore.updateOffer(drawerTargetId.value, {
        title: { ar: d.titleAr, en: enOr(d, 'title', d.titleAr) },
        dealPriceKWD: d.dealPriceKWD,
        offerPriceKWD: d.dealPriceKWD,
        originalPriceKWD: d.originalPriceKWD,
        discountPercent: d.discountPercent,
        badge: { ar: d.badge, en: enOr(d, 'badge', d.badge) },
        tag: { ar: d.badge, en: enOr(d, 'badge', d.badge) },
        description: { ar: d.descriptionAr || 'عرض سياحي مميز لفترة محدودة من شركة رسيل للسياحة.', en: enOr(d, 'description', 'Special limited time travel offer from Raseel Travels.') },
        image: d.image
      })
      if (!saved.success) {
        notifyStore.notify(saved.message, 'error', 5000, tr('العروض الترويجية', 'Promotional Offers'))
        return false
      }
      notifyStore.notify(tr(`تم تحديث العرض (${d.titleAr}) بنجاح`, `Offer (${d.titleAr}) updated successfully`), 'success', 3500, tr('العروض الترويجية', 'Promotional Offers'))
    } else {
      const saved = await offersStore.addOffer({
        title: { ar: d.titleAr, en: enOr(d, 'title', d.titleAr) },
        dealPriceKWD: d.dealPriceKWD,
        offerPriceKWD: d.dealPriceKWD,
        originalPriceKWD: d.originalPriceKWD,
        discountPercent: d.discountPercent,
        badge: { ar: d.badge, en: enOr(d, 'badge', d.badge) },
        tag: { ar: d.badge, en: enOr(d, 'badge', d.badge) },
        description: { ar: d.descriptionAr || 'عرض سياحي مميز لفترة محدودة من شركة رسيل للسياحة.', en: enOr(d, 'description', 'Special limited time travel offer from Raseel Travels.') },
        image: d.image
      })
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
