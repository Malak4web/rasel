import { defineStore } from 'pinia'
import { faqApi } from '../services/api.js'
import { useResource } from './helpers/resource.js'

// FAQs come from the API only (no bundled sample data, no localStorage copy).
export const useFaqStore = defineStore('faq', () => {
  const normalizeFaq = (raw) => {
    const cat = raw.category && typeof raw.category === 'object' ? raw.category : { ar: raw.category_ar || raw.category || 'عام', en: raw.category_en || raw.category || 'General' }
    const q = raw.question && typeof raw.question === 'object' ? raw.question : { ar: raw.question_ar || raw.question || '', en: raw.question_en || raw.question || '' }
    const a = raw.answer && typeof raw.answer === 'object' ? raw.answer : { ar: raw.answer_ar || raw.answer || '', en: raw.answer_en || raw.answer || '' }

    return {
      id: raw.id,
      category: cat,
      question: q,
      answer: a,
      is_active: raw.is_active !== undefined ? Boolean(raw.is_active) : true,
      sort_order: raw.sort_order
    }
  }

  const prepareFaqPayload = (raw) => {
    const catAr = typeof raw.category === 'string' ? raw.category : (raw.category?.ar || raw.category_ar || 'عام')
    const catEn = raw.category?.en || raw.category_en || catAr
    const qAr = typeof raw.question === 'string' ? raw.question : (raw.question?.ar || raw.question_ar || '')
    const qEn = raw.question?.en || raw.question_en || qAr
    const aAr = typeof raw.answer === 'string' ? raw.answer : (raw.answer?.ar || raw.answer_ar || '')
    const aEn = raw.answer?.en || raw.answer_en || aAr

    return {
      category_ar: catAr,
      category_en: catEn,
      question_ar: qAr,
      question_en: qEn,
      answer_ar: aAr,
      answer_en: aEn,
      // Keep the current visibility; editing a hidden FAQ must not publish it again
      is_active: raw.is_active !== undefined ? Boolean(raw.is_active) : (raw.active !== undefined ? Boolean(raw.active) : true)
    }
  }

  const resource = useResource({
    api: faqApi,
    normalize: normalizeFaq,
    prepare: prepareFaqPayload,
    labels: {
      fetch: { ar: 'تعذر تحميل الأسئلة الشائعة.', en: 'Could not load FAQs.' },
      create: { ar: 'تعذر إضافة السؤال.', en: 'Could not add the question.' },
      update: { ar: 'تعذر تحديث السؤال.', en: 'Could not update the question.' },
      remove: { ar: 'تعذر حذف السؤال.', en: 'Could not delete the question.' }
    }
  })

  return {
    faqs: resource.items,
    loading: resource.loading,
    loaded: resource.loaded,
    error: resource.error,
    fetchFaqs: resource.fetchAll,
    addFaq: resource.create,
    updateFaq: resource.update,
    deleteFaq: resource.remove
  }
})
