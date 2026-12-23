import { tr } from '../../../i18n'

// Admin dashboard: users (split out of AdminDashboardView.vue)
export function useAdminUsers(ctx) {
  const { authStore, notifyStore } = ctx

  const toggleUserActiveWithFeedback = async (u) => {
    const result = await authStore.toggleUserActive(u.id)
    if (!result.success) {
      notifyStore.notify(result.message, 'error', 5000, tr('نظام المستخدمين RBAC', 'RBAC User System'))
      return
    }
    notifyStore.notify(result.user.active ? tr(`تم تفعيل حساب ${u.name}`, `Account ${u.name} activated`) : tr(`تم إيقاف حساب ${u.name} وإنهاء جلساته`, `Account ${u.name} suspended and its sessions ended`), 'success', 3500, tr('نظام المستخدمين RBAC', 'RBAC User System'))
  }

  const deleteUserWithFeedback = async (u) => {
    const result = await authStore.deleteUser(u.id)
    notifyStore.notify(result.success ? tr(`تم حذف حساب ${u.name}`, `Account ${u.name} deleted`) : result.message, result.success ? 'success' : 'error', 4000, tr('نظام المستخدمين RBAC', 'RBAC User System'))
  }

  const deleteRoleWithFeedback = async (role) => {
    const result = await authStore.deleteRole(role.id)
    notifyStore.notify(
      result.success
        ? tr(`تم حذف الدور (${role.nameAr}) بنجاح`, `Role (${role.nameEn}) deleted successfully`)
        : result.message,
      result.success ? 'info' : 'error',
      4000,
      tr('إدارة الصلاحيات RBAC', 'RBAC Permissions')
    )
  }

  return { toggleUserActiveWithFeedback, deleteUserWithFeedback, deleteRoleWithFeedback }
}
