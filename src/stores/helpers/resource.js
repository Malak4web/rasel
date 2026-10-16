import { ref } from 'vue'
import { tr } from '../../i18n'
import { useLanguageStore } from '../languageStore'

// Shared result shape for every store mutation: { success: true, item? } or { success: false, message, errors }.
export const apiFailure = (err, fallback) => ({
  success: false,
  message: err?.response?.status === 429
    ? tr('طلبات كثيرة خلال وقت قصير. انتظر دقيقة ثم حاول مرة أخرى.', 'Too many requests in a short time. Wait a minute and try again.')
    : err?.response
    ? (err.response.data?.message || fallback)
    : tr('تعذر الاتصال بالخادم. تحقق من الاتصال وحاول مرة أخرى.', 'Could not reach the server. Check your connection and try again.'),
  errors: err?.response?.data?.errors || {},
  status: err?.response?.status ?? null
})

const unwrap = (res) => res?.data?.data ?? res?.data

// Labels may be plain strings, { ar, en } objects or functions; they are resolved when the message is
// produced, so it follows the language chosen at that moment.
const resolveLabel = (label) => {
  if (typeof label === 'function') return label()
  if (label && typeof label === 'object') return useLanguageStore().t(label)
  return label
}

/**
 * Server-backed collection for a catalog resource (packages, offers, posts, ...).
 *
 * - Starts empty: nothing is shown until the API answers (no bundled sample data, no stale localStorage copy).
 * - Mutations change local state only after the server accepted them, and return its answer,
 *   so the UI can show the real error instead of a fake "saved successfully".
 */
export function useResource ({ api, normalize = (x) => x, prepare = (x) => x, labels = {} }) {
  const items = ref([])
  const loading = ref(false)
  const loaded = ref(false)
  const error = ref('')

  const indexOf = (id) => items.value.findIndex(i => String(i.id) === String(id) || (i.slug && i.slug === id))

  const fetchAll = async ({ admin = false } = {}) => {
    loading.value = true
    error.value = ''
    try {
      const list = unwrap(admin && api.getAdminAll ? await api.getAdminAll() : await api.getAll())
      items.value = Array.isArray(list) ? list.map(normalize) : []
      loaded.value = true
      return { success: true, items: items.value }
    } catch (err) {
      const failure = apiFailure(err, resolveLabel(labels.fetch) || tr('تعذر تحميل البيانات.', 'Could not load data.'))
      error.value = failure.message
      return failure
    } finally {
      loading.value = false
    }
  }

  // Detail pages: use the loaded list when possible, otherwise ask the API. Resolves to null when not found.
  const fetchOne = async (slugOrId) => {
    const idx = indexOf(slugOrId)
    if (idx !== -1) return items.value[idx]
    if (!api.getBySlug) return null
    try {
      const item = normalize(unwrap(await api.getBySlug(slugOrId)))
      if (item && indexOf(item.id) === -1) items.value.push(item)
      return item
    } catch (err) {
      if (err?.response?.status !== 404) error.value = apiFailure(err, resolveLabel(labels.fetch) || tr('تعذر تحميل البيانات.', 'Could not load data.')).message
      return null
    }
  }

  const create = async (data) => {
    try {
      const item = normalize(unwrap(await api.create(prepare(data))))
      items.value.unshift(item)
      return { success: true, item }
    } catch (err) {
      return apiFailure(err, resolveLabel(labels.create) || tr('تعذر الحفظ.', 'Could not save.'))
    }
  }

  const update = async (id, fields) => {
    const idx = indexOf(id)
    const merged = { ...(idx !== -1 ? items.value[idx] : {}), ...fields }
    try {
      const item = normalize(unwrap(await api.update(id, prepare(merged))))
      const at = indexOf(id)
      if (at !== -1) items.value[at] = item
      return { success: true, item }
    } catch (err) {
      return apiFailure(err, resolveLabel(labels.update) || tr('تعذر حفظ التعديلات.', 'Could not save changes.'))
    }
  }

  const remove = async (id) => {
    try {
      await api.delete(id)
      items.value = items.value.filter(i => !(String(i.id) === String(id) || (i.slug && i.slug === id)))
      return { success: true }
    } catch (err) {
      return apiFailure(err, resolveLabel(labels.remove) || tr('تعذر الحذف.', 'Could not delete.'))
    }
  }

  const find = (slugOrId) => {
    const idx = indexOf(slugOrId)
    return idx === -1 ? undefined : items.value[idx]
  }

  return { items, loading, loaded, error, fetchAll, fetchOne, create, update, remove, find }
}
