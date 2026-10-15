// Admin dashboard: users (split out of AdminDashboardView.vue)
export function useAdminUsers(ctx) {
  const { authStore, notifyStore } = ctx

  const toggleUserActiveWithFeedback = async (u) => {
    const result = await authStore.toggleUserActive(u.id)
    if (!result.success) {
      notifyStore.notify(result.message, 'error', 5000, 'نظام المستخدمين RBAC')
      return
    }
    notifyStore.notify(result.user.active ? `تم تفعيل حساب ${u.name}` : `تم إيقاف حساب ${u.name} وإنهاء جلساته`, 'success', 3500, 'نظام المستخدمين RBAC')
  }

  const deleteUserWithFeedback = async (u) => {
    const result = await authStore.deleteUser(u.id)
    notifyStore.notify(result.success ? `تم حذف حساب ${u.name}` : result.message, result.success ? 'success' : 'error', 4000, 'نظام المستخدمين RBAC')
  }

  return { toggleUserActiveWithFeedback, deleteUserWithFeedback }
}
