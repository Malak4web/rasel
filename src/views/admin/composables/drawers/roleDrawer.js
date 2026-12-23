import { tr } from '../../../../i18n'

// Admin dashboard: custom role & permissions drawer
export function useRoleDrawer(ctx) {
  const { authStore, notifyStore, activeDrawer, drawerMode, drawerTargetId, drawerData } = ctx

  const openRoleDrawer = (role = null) => {
    if (role) {
      drawerMode.value = 'edit'
      drawerTargetId.value = role.id
      drawerData.value = {
        slug: role.slug || '',
        nameAr: role.nameAr || '',
        nameEn: role.nameEn || '',
        descriptionAr: role.descriptionAr || '',
        descriptionEn: role.descriptionEn || '',
        badgeColor: role.badgeColor || 'slate',
        permissions: Array.isArray(role.permissions) ? [...role.permissions] : [],
        isSystem: Boolean(role.isSystem)
      }
    } else {
      drawerMode.value = 'add'
      drawerTargetId.value = null
      drawerData.value = {
        slug: '',
        nameAr: '',
        nameEn: '',
        descriptionAr: '',
        descriptionEn: '',
        badgeColor: 'blue',
        permissions: [],
        isSystem: false
      }
    }
    activeDrawer.value = 'role'
  }

  const saveRole = async (d) => {
    if (!d.nameAr?.trim() || !d.nameEn?.trim()) {
      notifyStore.notify(
        tr('يرجى إدخال اسم الدور بالعربية والإنجليزية', 'Please enter the role name in both Arabic and English'),
        'warning',
        3500,
        tr('حقل مطلوب', 'Required Field')
      )
      return false
    }

    const payload = {
      slug: d.isSystem ? undefined : (d.slug?.trim() || undefined),
      nameAr: d.nameAr.trim(),
      nameEn: d.nameEn.trim(),
      descriptionAr: d.descriptionAr?.trim() || '',
      descriptionEn: d.descriptionEn?.trim() || '',
      badgeColor: d.badgeColor || 'slate',
      permissions: Array.isArray(d.permissions) ? d.permissions : []
    }

    const result = drawerMode.value === 'edit'
      ? await authStore.updateRole(drawerTargetId.value, payload)
      : await authStore.createRole(payload)

    if (!result.success) {
      notifyStore.notify(result.message, 'error', 5000, tr('إدارة الصلاحيات RBAC', 'RBAC Permissions'))
      return false
    }

    notifyStore.notify(
      drawerMode.value === 'edit'
        ? tr(`تم تحديث صلاحيات الدور (${payload.nameAr}) بنجاح`, `Permissions for role (${payload.nameEn}) updated successfully`)
        : tr(`تم إنشاء الدور الجديد (${payload.nameAr}) بنجاح`, `New role (${payload.nameEn}) created successfully`),
      'success',
      3500,
      tr('إدارة الصلاحيات RBAC', 'RBAC Permissions')
    )
    return true
  }

  return { openRoleDrawer, saveRole }
}
