import { defineStore } from 'pinia'
import { ref } from 'vue'
import { tr } from '../i18n'

export const useNotificationStore = defineStore('notification', () => {
  const notifications = ref([])

  const notify = (message, type = 'success', duration = 4200, title = '') => {
    const id = Date.now() + Math.random()
    const defaultTitles = {
      success: tr('تمت العملية بنجاح ✨', 'Done successfully ✨'),
      error: tr('تنبيه هام ⚠️', 'Important notice ⚠️'),
      warning: tr('إشعار إداري 🔔', 'Admin notice 🔔'),
      info: tr('تحديث النظام ℹ️', 'System update ℹ️')
    }
    
    notifications.value.push({
      id,
      message,
      type,
      title: title || defaultTitles[type] || tr('إشعار المنظومة', 'System notification'),
      duration,
      createdAt: Date.now()
    })

    setTimeout(() => {
      remove(id)
    }, duration)
  }

  const remove = (id) => {
    const idx = notifications.value.findIndex(n => n.id === id)
    if (idx !== -1) {
      notifications.value.splice(idx, 1)
    }
  }

  return {
    notifications,
    notify,
    remove
  }
})
