import { tr } from '../../../../i18n'

// Admin dashboard: user (split out of AdminDashboardView.vue)
export function useUserDrawer(ctx) {
  const { authStore, notifyStore, activeDrawer, drawerMode, drawerTargetId, drawerData } = ctx

  // 7. User Drawer
  const openUserDrawer = (user = null) => {
    if (user) {
      drawerMode.value = 'edit'
      drawerTargetId.value = user.id
      drawerData.value = {
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        role: user.role || 'booking_agent',
        agentNumericId: user.agentNumericId || '',
        password: ''
      }
    } else {
      drawerMode.value = 'add'
      drawerTargetId.value = null
      drawerData.value = {
        name: '',
        email: '',
        phone: '+965 ',
        role: 'booking_agent',
        agentNumericId: '',
        password: ''
      }
    }
    activeDrawer.value = 'user'
  }

  // Saves the user drawer; returns false to keep the drawer open (validation or server error)
  const saveUser = async (d) => {
    if (!d.name || !d.email) {
      notifyStore.notify(tr('يرجى إدخال اسم المستخدم والبريد الإلكتروني', 'Please enter the user name and email address'), 'warning', 3500, tr('حقل مطلوب', 'Required Field'))
      return false
    }
    if (drawerMode.value !== 'edit' && !d.password) {
      notifyStore.notify(tr('يرجى إدخال كلمة مرور للحساب الجديد', 'Please enter a password for the new account'), 'warning', 3500, tr('حقل مطلوب', 'Required Field'))
      return false
    }
    const fields = {
      name: d.name,
      email: d.email,
      phone: d.phone,
      role: d.role,
      password: d.password,
      agent_id: d.role === 'customer' ? (d.agentNumericId || null) : null
    }
    const result = drawerMode.value === 'edit'
      ? await authStore.updateUser(drawerTargetId.value, fields)
      : await authStore.addUser(fields)
    if (!result.success) {
      notifyStore.notify(result.message, 'error', 5000, tr('نظام المستخدمين RBAC', 'RBAC User System'))
      return false
    }
    notifyStore.notify(drawerMode.value === 'edit' ? tr(`تم تحديث الحساب (${d.name})`, `Account (${d.name}) updated`) : tr(`تم إنشاء الحساب الإداري (${d.name}) بنجاح`, `Admin account (${d.name}) created successfully`), 'success', 3500, tr('نظام المستخدمين RBAC', 'RBAC User System'))
    return true
  }

  return { openUserDrawer, saveUser }
}
