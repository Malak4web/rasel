import { tr } from '../../../../i18n'

// Admin dashboard: destination (split out of AdminDashboardView.vue)
export function useDestinationDrawer(ctx) {
  const { destStore, notifyStore, enOr, activeDrawer, drawerMode, drawerTargetId, drawerData } = ctx

  // 1. Destination Drawer
  const openDestinationDrawer = (dest = null) => {
    if (dest) {
      drawerMode.value = 'edit'
      drawerTargetId.value = dest.id
      drawerData.value = {
        // Existing English texts: kept when only the Arabic fields are edited (FE-09)
        en: { description: dest.description?.en || '' },
        nameAr: dest.name?.ar || dest.name || '',
        nameEn: dest.name?.en || '',
        countryAr: dest.country?.ar || dest.country || '',
        countryEn: dest.country?.en || '',
        image: dest.image || '',
        descriptionAr: dest.description?.ar || dest.description || '',
        popular: dest.popular || false
      }
    } else {
      drawerMode.value = 'add'
      drawerTargetId.value = null
      drawerData.value = {
        en: {},
        nameAr: '',
        nameEn: '',
        countryAr: 'مصر',
        countryEn: 'Egypt',
        image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
        descriptionAr: 'برامج سياحية متكاملة بأفضل الأسعار بالدينار الكويتي.',
        popular: true
      }
    }
    activeDrawer.value = 'destination'
  }

  // Saves the destination drawer; returns false to keep the drawer open (validation or server error)
  const saveDestination = async (d) => {
    if (!d.nameAr) {
      notifyStore.notify(tr('يرجى كتابة اسم الوجهة السياحية للمتابعة', 'Please enter the destination name to continue'), 'warning', 3500, tr('حقل مطلوب', 'Required Field'))
      return false
    }
    if (drawerMode.value === 'edit') {
      const saved = await destStore.updateDestination(drawerTargetId.value, {
        name: { ar: d.nameAr, en: d.nameEn || d.nameAr },
        title: { ar: `استكشف سحر ${d.nameAr}`, en: `Discover ${d.nameEn || d.nameAr}` },
        country: { ar: d.countryAr, en: d.countryEn || d.countryAr },
        image: d.image,
        description: { ar: d.descriptionAr, en: enOr(d, 'description', d.descriptionAr) },
        popular: d.popular
      })
      if (!saved.success) {
        notifyStore.notify(saved.message, 'error', 5000, tr('الوجهات السياحية', 'Destinations'))
        return false
      }
      notifyStore.notify(tr(`تم تحديث الوجهة (${d.nameAr}) بنجاح`, `Destination (${d.nameAr}) updated successfully`), 'success', 3500, tr('الوجهات السياحية', 'Destinations'))
    } else {
      const saved = await destStore.addDestination({
        name: { ar: d.nameAr, en: d.nameEn || d.nameAr },
        title: { ar: `استكشف سحر ${d.nameAr}`, en: `Discover ${d.nameEn || d.nameAr}` },
        country: { ar: d.countryAr, en: d.countryEn || d.countryAr },
        image: d.image,
        description: { ar: d.descriptionAr, en: enOr(d, 'description', d.descriptionAr) },
        popular: d.popular
      })
      if (!saved.success) {
        notifyStore.notify(saved.message, 'error', 5000, tr('الوجهات السياحية', 'Destinations'))
        return false
      }
      notifyStore.notify(tr(`تمت إضافة الوجهة الجديدة (${d.nameAr}) بنجاح`, `New destination (${d.nameAr}) added successfully`), 'success', 3500, tr('الوجهات السياحية', 'Destinations'))
    }
    return true
  }

  return { openDestinationDrawer, saveDestination }
}
