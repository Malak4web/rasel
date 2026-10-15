import { ref } from 'vue'

// Admin dashboard: seo (split out of AdminDashboardView.vue)
export function useAdminSeo(ctx) {
  const { seoStore, notifyStore, report } = ctx

  const seoSubTab = ref('global')

  const saveRobotsTxt = async () => {
    report(await seoStore.saveRobotsTxt(seoStore.robotsTxt), 'تم حفظ ملف Robots.txt على الخادم', 'ملف الفهرسة')
  }

  const saveGlobalSeo = async () => {
    report(await seoStore.updateGlobalSeo(seoStore.globalSeo), 'تم حفظ إعدادات محركات البحث العامة للموقع', 'إعدادات الـ SEO')
  }

  const copySchemaCode = () => {
    navigator.clipboard?.writeText(seoStore.schemaJsonLd)
    notifyStore.notify('تم نسخ كود Schema.org JSON-LD إلى الحافظة بنجاح 📋', 'success', 3500, 'Schema.org')
  }

  return { seoSubTab, saveRobotsTxt, saveGlobalSeo, copySchemaCode }
}
