import { tr } from '../../../../i18n'

// Admin dashboard: review (split out of AdminDashboardView.vue)
export function useReviewDrawer(ctx) {
  const { reviewsStore, notifyStore, enOr, activeDrawer, drawerMode, drawerTargetId, drawerData } = ctx

  // 4. Review Drawer
  const openReviewDrawer = (rev = null) => {
    if (rev) {
      drawerMode.value = 'edit'
      drawerTargetId.value = rev.id
      drawerData.value = {
        // Existing English texts: kept when only the Arabic fields are edited (FE-09)
        en: { comment: rev.comment?.en || rev.comment_en || '' },
        name: rev.name || '',
        location: rev.country || rev.location || 'الكويت',
        trip: rev.trip || 'عطلة عائلية',
        rating: rev.rating || 5,
        comment: typeof rev.comment === 'object' && rev.comment !== null ? (rev.comment.ar || rev.comment.en || '') : (rev.comment || ''),
        avatar: rev.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'
      }
    } else {
      drawerMode.value = 'add'
      drawerTargetId.value = null
      drawerData.value = {
        en: {},
        name: '',
        location: 'الكويت',
        trip: 'رحلة شرم الشيخ',
        rating: 5,
        comment: 'خدمة راقية وتنظيم استثنائي من رسيل للسياحة.',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'
      }
    }
    activeDrawer.value = 'review'
  }

  // Saves the review drawer; returns false to keep the drawer open (validation or server error)
  const saveReview = async (d) => {
    if (!d.name) {
      notifyStore.notify(tr('يرجى كتابة اسم العميل للمتابعة', 'Please enter the customer name to continue'), 'warning', 3500, tr('حقل مطلوب', 'Required Field'))
      return false
    }
    if (drawerMode.value === 'edit') {
      const saved = await reviewsStore.updateReview(drawerTargetId.value, {
        name: d.name,
        country: d.location,
        trip: d.trip,
        rating: d.rating,
        comment: { ar: d.comment, en: enOr(d, 'comment', d.comment) }
      })
      if (!saved.success) {
        notifyStore.notify(saved.message, 'error', 5000, tr('تقييمات العملاء', 'Customer Reviews'))
        return false
      }
      notifyStore.notify(tr(`تم تحديث تقييم العميل بنجاح`, `Customer review updated successfully`), 'success', 3500, tr('تقييمات العملاء', 'Customer Reviews'))
    } else {
      const saved = await reviewsStore.addReview({
        name: d.name,
        country: d.location,
        trip: d.trip,
        rating: d.rating,
        comment: { ar: d.comment, en: enOr(d, 'comment', d.comment) },
        avatar: d.avatar
      })
      if (!saved.success) {
        notifyStore.notify(saved.message, 'error', 5000, tr('تقييمات العملاء', 'Customer Reviews'))
        return false
      }
      notifyStore.notify(tr(`تمت إضافة تقييم العميل الجديد بنجاح`, `New customer review added successfully`), 'success', 3500, tr('تقييمات العملاء', 'Customer Reviews'))
    }
    return true
  }

  return { openReviewDrawer, saveReview }
}
