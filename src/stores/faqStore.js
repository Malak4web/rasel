import { defineStore } from 'pinia'
import { ref } from 'vue'
import { faqsData as initialFaqs } from '../data/travelData.js'
import { getStored, setStored, onSync } from '../utils/syncStorage.js'
import { faqApi } from '../services/api.js'

export const useFaqStore = defineStore('faq', () => {
  const faqs = ref(getStored('raseel_faqs', initialFaqs))
  const loading = ref(false)

  onSync('raseel_faqs', (newList) => {
    if (Array.isArray(newList)) {
      faqs.value = newList
    }
  })

  const normalizeFaq = (raw) => {
    const cat = raw.category && typeof raw.category === 'object' ? raw.category : { ar: raw.category_ar || raw.category || 'عام', en: raw.category_en || raw.category || 'General' }
    const q = raw.question && typeof raw.question === 'object' ? raw.question : { ar: raw.question_ar || raw.question || '', en: raw.question_en || raw.question || '' }
    const a = raw.answer && typeof raw.answer === 'object' ? raw.answer : { ar: raw.answer_ar || raw.answer || '', en: raw.answer_en || raw.answer || '' }

    return {
      id: raw.id,
      category: cat,
      question: q,
      answer: a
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
      is_active: true
    }
  }

  // Live API: Fetch FAQs from GET /api/v1/faqs
  // admin: true -> the staff endpoint, which also returns hidden/unpublished items so they can be edited again
  const fetchFaqs = async ({ admin = false } = {}) => {
    loading.value = true
    try {
      const res = admin ? await faqApi.getAdminAll() : await faqApi.getAll()
      const list = res.data?.data || res.data
      if (Array.isArray(list) && list.length > 0) {
        faqs.value = list.map(normalizeFaq)
        setStored('raseel_faqs', faqs.value)
      }
      return faqs.value
    } catch (err) {
      console.warn('Could not fetch FAQs from API, using cached data:', err.message)
      return faqs.value
    } finally {
      loading.value = false
    }
  }

  // Live API: Create FAQ via POST /api/v1/admin/faqs
  const addFaq = async (newFaq) => {
    const payload = prepareFaqPayload(newFaq)
    try {
      const res = await faqApi.create(payload)
      const created = res.data?.data || res.data
      if (created) {
        const item = normalizeFaq(created)
        faqs.value.push(item)
        setStored('raseel_faqs', faqs.value)
        return item
      }
    } catch (err) {
      console.warn('API FAQ creation failed, using local fallback:', err.message)
    }

    const item = {
      id: `faq-${Date.now()}`,
      category: newFaq.category || { ar: 'عام', en: 'General' },
      ...newFaq
    }
    faqs.value.push(item)
    setStored('raseel_faqs', faqs.value)
    return item
  }

  // Live API: Update FAQ via PUT /api/v1/admin/faqs/{id}
  const updateFaq = async (id, fields) => {
    const idx = faqs.value.findIndex(f => String(f.id) === String(id))
    const existing = idx !== -1 ? faqs.value[idx] : {}
    const merged = { ...existing, ...fields }
    const payload = prepareFaqPayload(merged)

    try {
      const res = await faqApi.update(id, payload)
      const updated = res.data?.data || res.data
      if (updated && idx !== -1) {
        faqs.value[idx] = normalizeFaq(updated)
        setStored('raseel_faqs', faqs.value)
        return faqs.value[idx]
      }
    } catch (err) {
      console.warn('API FAQ update failed, updating local state:', err.message)
    }

    if (idx !== -1) {
      faqs.value[idx] = normalizeFaq(merged)
      setStored('raseel_faqs', faqs.value)
      return faqs.value[idx]
    }
    return null
  }

  // Live API: Delete FAQ via DELETE /api/v1/admin/faqs/{id}
  const deleteFaq = async (id) => {
    try {
      await faqApi.delete(id)
    } catch (err) {
      console.warn('API FAQ delete failed:', err.message)
    }

    const idx = faqs.value.findIndex(f => String(f.id) === String(id))
    if (idx !== -1) {
      faqs.value.splice(idx, 1)
      setStored('raseel_faqs', faqs.value)
      return true
    }
    return false
  }

  return {
    faqs,
    loading,
    fetchFaqs,
    addFaq,
    updateFaq,
    deleteFaq
  }
})
