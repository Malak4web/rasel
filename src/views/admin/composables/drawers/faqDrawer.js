import { tr } from '../../../../i18n'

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
      notifyStore.notify(tr('يرجى كتابة نص السؤال للمتابعة', 'Please enter the question text to continue'), 'warning', 3500, tr('حقل مطلوب', 'Required Field'))
      return false
    }
    if (drawerMode.value === 'edit') {
      const saved = await faqStore.updateFaq(drawerTargetId.value, {
        category: { ar: d.category, en: enOr(d, 'category', d.category) },
        question: { ar: d.question, en: enOr(d, 'question', d.question) },
        answer: { ar: d.answer, en: enOr(d, 'answer', d.answer) }
      })
      if (!saved.success) {
        notifyStore.notify(saved.message, 'error', 5000, tr('الأسئلة الشائعة', 'FAQ'))
        return false
      }
      notifyStore.notify(tr(`تم تحديث السؤال بنجاح`, `Question updated successfully`), 'success', 3500, tr('الأسئلة الشائعة', 'FAQ'))
    } else {
      const saved = await faqStore.addFaq({
        category: { ar: d.category, en: enOr(d, 'category', d.category) },
        question: { ar: d.question, en: enOr(d, 'question', d.question) },
        answer: { ar: d.answer, en: enOr(d, 'answer', d.answer) }
      })
      if (!saved.success) {
        notifyStore.notify(saved.message, 'error', 5000, tr('الأسئلة الشائعة', 'FAQ'))
        return false
      }
      notifyStore.notify(tr(`تمت إضافة السؤال الجديد بنجاح`, `New question added successfully`), 'success', 3500, tr('الأسئلة الشائعة', 'FAQ'))
    }
    return true
  }

  return { openFaqDrawer, saveFaq }
}
