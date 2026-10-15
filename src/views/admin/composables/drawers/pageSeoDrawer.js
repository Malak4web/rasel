import { tr } from '../../../../i18n'

// Admin dashboard: pageSeo (split out of AdminDashboardView.vue)
export function usePageSeoDrawer(ctx) {
  const { seoStore, notifyStore, activeDrawer, drawerMode, drawerTargetId, drawerData } = ctx

  // 8. Page SEO Drawer
  const openPageSeoDrawer = (page) => {
    drawerMode.value = 'edit'
    drawerTargetId.value = page.id
    drawerData.value = {
      id: page.id,
      name: page.name,
      path: page.path,
      title: page.title,
      description: page.description,
      keywords: page.keywords
    }
    activeDrawer.value = 'pageSeo'
  }

  // Saves the pageSeo drawer; returns false to keep the drawer open (validation or server error)
  const savePageSeo = async (d) => {
    const saved = await seoStore.updatePageSeo(drawerTargetId.value, {
      title: d.title,
      description: d.description,
      keywords: d.keywords
    })
    if (!saved.success) {
      notifyStore.notify(saved.message, 'error', 5000, tr('محرك الـ SEO', 'SEO Engine'))
      return false
    }
    notifyStore.notify(tr(`تم تحديث سيو صفحة ${d.name} بنجاح`, `SEO for page ${d.name} updated successfully`), 'success', 3500, tr('محرك الـ SEO', 'SEO Engine'))
    return true
  }

  return { openPageSeoDrawer, savePageSeo }
}
