import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useNotificationStore = defineStore('notification', () => {
  const notifications = ref([])

  const notify = (message, type = 'success', duration = 4200, title = '') => {
    const id = Date.now() + Math.random()
    const defaultTitles = {
      success: 'تمت العملية بنجاح ✨',
      error: 'تنبيه هام ⚠️',
      warning: 'إشعار إداري 🔔',
      info: 'تحديث النظام ℹ️'
    }
    
    notifications.value.push({
      id,
      message,
      type,
      title: title || defaultTitles[type] || 'إشعار المنظومة',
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
