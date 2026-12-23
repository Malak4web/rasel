import { tr } from '../../../../i18n'

// Admin dashboard: B2B commission tier drawer
export function useTierDrawer(ctx) {
  const { b2bStore, notifyStore, activeDrawer, drawerMode, drawerTargetId, drawerData } = ctx

  const openTierDrawer = (tier = null) => {
    if (tier) {
      drawerMode.value = 'edit'
      drawerTargetId.value = tier.id
      drawerData.value = {
        name: tier.name || '',
        labelAr: tier.labelAr || '',
        labelEn: tier.labelEn || '',
        commissionRate: tier.commissionRate ?? 10,
        badgeColor: tier.badgeColor || 'amber',
        descriptionAr: tier.descriptionAr || '',
        descriptionEn: tier.descriptionEn || '',
        sortOrder: tier.sortOrder ?? 0,
        active: tier.active !== undefined ? Boolean(tier.active) : true
      }
    } else {
      drawerMode.value = 'add'
      drawerTargetId.value = null
      drawerData.value = {
        name: '',
        labelAr: '',
        labelEn: '',
        commissionRate: 15,
        badgeColor: 'amber',
        descriptionAr: '',
        descriptionEn: '',
        sortOrder: (b2bStore.tiers.length || 0) + 1,
        active: true
      }
    }
    activeDrawer.value = 'tier'
  }

  const saveTier = async (d) => {
    if (!d.labelAr?.trim() || !d.labelEn?.trim()) {
      notifyStore.notify(
        tr('يرجى إدخال اسم البرنامج بالعربية والإنجليزية', 'Please enter the tier name in both Arabic and English'),
        'warning',
        3500,
        tr('حقل مطلوب', 'Required Field')
      )
      return false
    }
    const rate = Number(d.commissionRate)
    if (Number.isNaN(rate) || rate < 0 || rate > 60) {
      notifyStore.notify(
        tr('يرجى إدخال نسبة عمولة صحيحة بين 0% و 60%', 'Please enter a valid commission rate between 0% and 60%'),
        'warning',
        3500,
        tr('برامج الاعتمادات والنسب', 'Commission Tiers')
      )
      return false
    }

    const payload = {
      name: (d.name || d.labelEn).trim(),
      labelAr: d.labelAr.trim(),
      labelEn: d.labelEn.trim(),
      commissionRate: rate,
      badgeColor: d.badgeColor || 'amber',
      descriptionAr: d.descriptionAr?.trim() || '',
      descriptionEn: d.descriptionEn?.trim() || '',
      sortOrder: Number(d.sortOrder ?? 0),
      active: Boolean(d.active)
    }

    const result = drawerMode.value === 'edit'
      ? await b2bStore.updateTier(drawerTargetId.value, payload)
      : await b2bStore.createTier(payload)

    if (!result.success) {
      notifyStore.notify(result.message, 'error', 5000, tr('برامج الاعتمادات والنسب', 'Commission Tiers'))
      return false
    }

    notifyStore.notify(
      drawerMode.value === 'edit'
        ? tr(`تم تحديث برنامج الاعتماد (${payload.labelAr}) بنجاح`, `Commission tier (${payload.labelEn}) updated successfully`)
        : tr(`تم إنشاء برنامج الاعتماد (${payload.labelAr}) بنسبة ${rate}% بنجاح`, `Commission tier (${payload.labelEn}) created at ${rate}%`),
      'success',
      3500,
      tr('برامج الاعتمادات والنسب', 'Commission Tiers')
    )
    return true
  }

  return { openTierDrawer, saveTier }
}
