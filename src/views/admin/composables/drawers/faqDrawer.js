// Admin dashboard: faq (split out of AdminDashboardView.vue)
export function useFaqDrawer(ctx) {
  const { faqStore, notifyStore, enOr, activeDrawer, drawerMode, drawerTargetId, drawerData } = ctx

  // 5. FAQ Drawer
  const openFaqDrawer = (faq = null) => {
    if (faq) {
      drawerMode.value = 'edit'
      drawerTargetId.value = faq.id
      drawerData.value = {
        // Existing English texts: kept when only the Arabic fields are edited (FE-09)
        en: { category: faq.category?.en || '', question: faq.question?.en || '', answer: faq.answer?.en || '' },
        category: faq.category?.ar || faq.category || 'عام',
        question: faq.question?.ar || faq.question || '',
        answer: faq.answer?.ar || faq.answer || ''
      }
    } else {
      drawerMode.value = 'add'
      drawerTargetId.value = null
      drawerData.value = {
        en: {},
        category: 'الحجوزات والدفع',
        question: '',
        answer: ''
      }
    }
    activeDrawer.value = 'faq'
  }

  // Saves the faq drawer; returns false to keep the drawer open (validation or server error)
  const saveFaq = async (d) => {
    if (!d.question) {
      notifyStore.notify('يرجى كتابة نص السؤال للمتابعة', 'warning', 3500, 'حقل مطلوب')
      return false
    }
    if (drawerMode.value === 'edit') {
      const saved = await faqStore.updateFaq(drawerTargetId.value, {
        category: { ar: d.category, en: enOr(d, 'category', d.category) },
        question: { ar: d.question, en: enOr(d, 'question', d.question) },
        answer: { ar: d.answer, en: enOr(d, 'answer', d.answer) }
      })
      if (!saved.success) {
        notifyStore.notify(saved.message, 'error', 5000, 'الأسئلة الشائعة')
        return false
      }
      notifyStore.notify(`تم تحديث السؤال بنجاح`, 'success', 3500, 'الأسئلة الشائعة')
    } else {
      const saved = await faqStore.addFaq({
        category: { ar: d.category, en: enOr(d, 'category', d.category) },
        question: { ar: d.question, en: enOr(d, 'question', d.question) },
        answer: { ar: d.answer, en: enOr(d, 'answer', d.answer) }
      })
      if (!saved.success) {
        notifyStore.notify(saved.message, 'error', 5000, 'الأسئلة الشائعة')
        return false
      }
      notifyStore.notify(`تمت إضافة السؤال الجديد بنجاح`, 'success', 3500, 'الأسئلة الشائعة')
    }
    return true
  }

  return { openFaqDrawer, saveFaq }
}
