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
        location: rev.location || 'الكويت',
        trip: rev.trip || 'عطلة عائلية',
        rating: rev.rating || 5,
        comment: rev.comment || '',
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
      notifyStore.notify('يرجى كتابة اسم العميل للمتابعة', 'warning', 3500, 'حقل مطلوب')
      return false
    }
    if (drawerMode.value === 'edit') {
      const saved = await reviewsStore.updateReview(drawerTargetId.value, {
        name: d.name,
        location: d.location,
        trip: d.trip,
        rating: d.rating,
        comment: { ar: d.comment, en: enOr(d, 'comment', d.comment) }
      })
      if (!saved.success) {
        notifyStore.notify(saved.message, 'error', 5000, 'تقييمات العملاء')
        return false
      }
      notifyStore.notify(`تم تحديث تقييم العميل بنجاح`, 'success', 3500, 'تقييمات العملاء')
    } else {
      const saved = await reviewsStore.addReview({
        name: d.name,
        location: d.location,
        trip: d.trip,
        rating: d.rating,
        comment: { ar: d.comment, en: enOr(d, 'comment', d.comment) },
        avatar: d.avatar
      })
      if (!saved.success) {
        notifyStore.notify(saved.message, 'error', 5000, 'تقييمات العملاء')
        return false
      }
      notifyStore.notify(`تمت إضافة تقييم العميل الجديد بنجاح`, 'success', 3500, 'تقييمات العملاء')
    }
    return true
  }

  return { openReviewDrawer, saveReview }
}
