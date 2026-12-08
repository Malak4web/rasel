import { ref } from 'vue'
import { tr } from '../../../i18n'

// Admin dashboard: seo (split out of AdminDashboardView.vue)
export function useAdminSeo(ctx) {
  const { seoStore, notifyStore, report } = ctx

  const seoSubTab = ref('global')

  const saveRobotsTxt = async () => {
    report(await seoStore.saveRobotsTxt(seoStore.robotsTxt), tr('تم حفظ ملف Robots.txt على الخادم', 'Robots.txt saved on the server'), tr('ملف الفهرسة', 'Indexing File'))
  }

  const saveGlobalSeo = async () => {
    report(await seoStore.updateGlobalSeo(seoStore.globalSeo), tr('تم حفظ إعدادات محركات البحث العامة للموقع', 'Site-wide search engine settings saved'), tr('إعدادات الـ SEO', 'SEO Settings'))
  }

  const copySchemaCode = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable')
      await navigator.clipboard.writeText(seoStore.schemaJsonLd)
      notifyStore.notify(tr('تم نسخ كود Schema.org JSON-LD إلى الحافظة بنجاح 📋', 'Schema.org JSON-LD code copied to the clipboard 📋'), 'success', 3500, 'Schema.org')
    } catch {
      notifyStore.notify(tr('تعذر النسخ التلقائي. يرجى نسخ الكود يدوياً.', 'Could not copy automatically. Please copy the code manually.'), 'warning', 4000, 'Schema.org')
    }
  }

  return { seoSubTab, saveRobotsTxt, saveGlobalSeo, copySchemaCode }
}
