<template>
  <section class="space-y-5 animate-fadeIn">
    <div class="flex items-center gap-1 border-b border-slate-200 overflow-x-auto">
      <button
        v-for="st in [
          { id: 'global', name: { ar: 'الإعدادات العامة للـ SEO', en: 'General SEO settings' } },
          { id: 'pages', name: { ar: 'سيو الصفحات المخصص (Per-Page)', en: 'Per-page SEO' } },
          { id: 'serp', name: { ar: 'محاكي جوجل المباشر (SERP)', en: 'Live Google preview (SERP)' } },
          { id: 'schema', name: { ar: 'بيانات Schema.org المنظمة', en: 'Schema.org structured data' } },
          { id: 'robots', name: { ar: 'ملف Robots & Sitemap', en: 'Robots & Sitemap file' } }
        ]"
        :key="st.id"
        @click="seoSubTab = st.id"
        class="-mb-px whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-bold transition-colors"
        :class="seoSubTab === st.id ? 'border-amber-400 text-amber-700' : 'border-transparent text-slate-500 hover:text-slate-900'"
      >
        {{ langStore.t(st.name) }}
      </button>
    </div>

    <!-- SUB-TAB: GLOBAL SEO -->
    <div v-if="seoSubTab === 'global'" class="surface p-5 sm:p-6 space-y-5">
      <div>
        <h3 class="text-base font-extrabold text-slate-900">{{ langStore.t({ ar: 'إعدادات محركات البحث الافتراضية (Site-Wide SEO)', en: 'Default search engine settings (site-wide SEO)' }) }}</h3>
        <p class="mt-1 text-[13px] text-slate-500">{{ langStore.t({ ar: 'تطبيق الميتا تاج والعناوين الأساسية على مستوى موقع شركة رسيل للسياحة', en: 'Apply the core meta tags and titles across the entire Raseel Tourism website' }) }}</p>
      </div>

      <form @submit.prevent="saveGlobalSeo" class="space-y-4 max-w-5xl">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label for="admin-dashboard-field-1" class="field-label">{{ langStore.t({ ar: 'اسم الموقع العام (Site Brand Name)', en: 'Site brand name' }) }}</label>
            <input id="admin-dashboard-field-1" v-model="seoStore.globalSeo.siteName" type="text" class="field !py-2.5 !text-sm" />
          </div>
          <div>
            <label for="admin-dashboard-field-2" class="field-label">{{ langStore.t({ ar: 'عنوان الميتا الافتراضي (Default Meta Title)', en: 'Default meta title' }) }}</label>
            <input id="admin-dashboard-field-2" v-model="seoStore.globalSeo.defaultTitle" type="text" class="field !py-2.5 !text-sm" />
          </div>
        </div>

        <div>
          <label for="admin-dashboard-field-3" class="field-label">{{ langStore.t({ ar: 'الوصف الافتراضي لمحركات البحث (Meta Description)', en: 'Default meta description' }) }}</label>
          <textarea id="admin-dashboard-field-3" v-model="seoStore.globalSeo.defaultDescription" rows="3" class="field !py-2.5 !text-sm"></textarea>
          <div class="mt-1 text-xs text-slate-400">{{ langStore.t({ ar: 'العدد المثالي للأحرف: 140 - 160 حرف لظهور مثالي في نتائج بحث جوجل.', en: 'Ideal length: 140–160 characters for the best display in Google search results.' }) }}</div>
        </div>

        <div>
          <label for="admin-dashboard-field-4" class="field-label">{{ langStore.t({ ar: 'الكلمات المفتاحية العامة (Meta Keywords)', en: 'Global meta keywords' }) }}</label>
          <input id="admin-dashboard-field-4" v-model="seoStore.globalSeo.defaultKeywords" type="text" class="field !py-2.5 !text-sm" />
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label for="admin-dashboard-field-5" class="field-label">{{ langStore.t({ ar: 'الرابط المعياري الأساسي (Canonical URL)', en: 'Base canonical URL' }) }}</label>
            <input id="admin-dashboard-field-5" v-model="seoStore.globalSeo.canonicalBase" type="url" dir="ltr" class="field !py-2.5 !text-sm font-mono" />
          </div>
          <div>
            <label for="admin-dashboard-field-6" class="field-label">{{ langStore.t({ ar: 'معرف جوجل للتحليلات (GA4 ID)', en: 'Google Analytics ID (GA4)' }) }}</label>
            <input id="admin-dashboard-field-6" v-model="seoStore.globalSeo.googleAnalyticsId" type="text" dir="ltr" class="field !py-2.5 !text-sm font-mono" />
          </div>
          <div>
            <label for="admin-dashboard-field-7" class="field-label">{{ langStore.t({ ar: 'حساب X / Twitter', en: 'X / Twitter handle' }) }}</label>
            <input id="admin-dashboard-field-7" v-model="seoStore.globalSeo.twitterHandle" type="text" dir="ltr" class="field !py-2.5 !text-sm" />
          </div>
        </div>

        <div class="pt-2">
          <button type="submit" class="btn-primary btn-sm">
            <AppIcon name="check" :size="16" />
            {{ langStore.t({ ar: 'حفظ إعدادات الـ SEO العامة', en: 'Save general SEO settings' }) }}
          </button>
        </div>
      </form>
    </div>

    <!-- SUB-TAB: PER-PAGE SEO -->
    <div v-if="seoSubTab === 'pages'" class="surface overflow-hidden">
      <div class="px-4 py-3.5 border-b border-slate-200">
        <h3 class="text-base font-extrabold text-slate-900">{{ langStore.t({ ar: 'تخصيص الميتا تاج لكل صفحة على حدة', en: 'Customize meta tags for each page' }) }}</h3>
        <p class="mt-1 text-[13px] text-slate-500">{{ langStore.t({ ar: 'تحكم كامل في عنوان ووصف وفهرسة كل مسار بالموقع عبر النافذة الجانبية', en: 'Full control over the title, description and indexing of every site route from the side panel' }) }}</p>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-start text-sm">
          <thead class="bg-slate-50 text-[13px] text-slate-500">
            <tr class="border-b border-slate-200">
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'اسم الصفحة', en: 'Page name' }) }}</th>
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'المسار', en: 'Path' }) }}</th>
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'عنوان الميتا (Title)', en: 'Meta title' }) }}</th>
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'فهرسة Google', en: 'Google indexing' }) }}</th>
              <th class="px-4 py-3 text-end font-bold">{{ langStore.t({ ar: 'إجراءات', en: 'Actions' }) }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in seoStore.pagesSeo" :key="p.id" class="border-b border-slate-100 last:border-0 transition-colors hover:bg-slate-50">
              <td class="px-4 py-3 font-bold text-slate-900">{{ p.name }}</td>
              <td class="px-4 py-3 font-mono text-[13px] font-bold text-amber-700" dir="ltr">{{ p.path }}</td>
              <td class="px-4 py-3 text-slate-600 max-w-xs truncate">{{ p.title }}</td>
              <td class="px-4 py-3">
                <span
                  class="rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap"
                  :class="p.index !== false ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'"
                >
                  {{ p.index !== false ? 'Index, Follow' : 'Noindex, Nofollow' }}
                </span>
              </td>
              <td class="px-4 py-3 text-end">
                <button
                  @click="openPageSeoDrawer(p)"
                  class="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-slate-700 whitespace-nowrap transition-colors hover:bg-slate-100 hover:text-slate-900"
                >
                  <AppIcon name="edit" :size="14" />
                  {{ langStore.t({ ar: 'تعديل السيو', en: 'Edit SEO' }) }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- SUB-TAB: LIVE GOOGLE SERP SIMULATOR -->
    <div v-if="seoSubTab === 'serp'" class="surface p-5 sm:p-6 space-y-5">
      <div>
        <h3 class="text-base font-extrabold text-slate-900">{{ langStore.t({ ar: 'محاكي نتائج بحث جوجل المباشر (Google Kuwait SERP Simulator)', en: 'Live Google search results simulator (Google Kuwait SERP)' }) }}</h3>
        <p class="mt-1 text-[13px] text-slate-500">{{ langStore.t({ ar: 'شكل ظهور الموقع عند بحث العملاء داخل الكويت على الهاتف والكمبيوتر', en: 'How the site appears when customers in Kuwait search on mobile and desktop' }) }}</p>
      </div>

      <div class="max-w-2xl space-y-2 rounded-xl border border-slate-200 bg-white p-5 font-sans">
        <div class="flex items-center gap-2 text-xs text-slate-600">
          <span class="flex h-5 w-5 items-center justify-center rounded-full bg-amber-400 text-[10px] font-extrabold text-slate-900">R</span>
          <span class="font-medium">raseeltravels.com.kw</span>
          <span class="text-slate-400">› kuwait › luxury-tours</span>
        </div>

        <h4 class="text-blue-800 text-lg sm:text-xl font-medium hover:underline cursor-pointer leading-snug">
          {{ seoStore.globalSeo.defaultTitle }}
        </h4>

        <div class="flex items-center gap-2 text-xs">
          <span class="flex items-center gap-0.5" aria-hidden="true">
            <AppIcon v-for="i in 5" :key="i" name="star" :size="13" class="fill-current text-gold" />
          </span>
          <span class="text-slate-600">{{ langStore.t({ ar: 'تقييم: 4.9 · 312 تقييم عميل موثق · حجز فوري', en: 'Rating: 4.9 · 312 verified customer reviews · Instant booking' }) }}</span>
        </div>

        <p class="text-sm text-slate-600 leading-relaxed">
          {{ seoStore.globalSeo.defaultDescription }}
        </p>

        <div class="pt-3 border-t border-slate-100 grid grid-cols-2 gap-3 text-sm text-blue-700">
          <span class="hover:underline cursor-pointer font-medium">{{ langStore.t({ ar: 'البرامج والعروض السياحية', en: 'Tour packages & offers' }) }}</span>
          <span class="hover:underline cursor-pointer font-medium">{{ langStore.t({ ar: 'بوابة وكلاء السفر B2B', en: 'B2B travel agent portal' }) }}</span>
          <span class="hover:underline cursor-pointer font-medium">{{ langStore.t({ ar: 'رحلات شرم الشيخ وإسطنبول', en: 'Sharm El Sheikh & Istanbul trips' }) }}</span>
          <span class="hover:underline cursor-pointer font-medium">{{ langStore.t({ ar: 'تواصل مع خدمة العملاء 24/7', en: 'Contact customer service 24/7' }) }}</span>
        </div>
      </div>
    </div>

    <!-- SUB-TAB: SCHEMA.ORG JSON-LD -->
    <div v-if="seoSubTab === 'schema'" class="surface p-5 sm:p-6 space-y-4">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 class="text-base font-extrabold text-slate-900">{{ langStore.t({ ar: 'البيانات المنظمة Schema.org (JSON-LD TravelAgency)', en: 'Schema.org structured data (JSON-LD TravelAgency)' }) }}</h3>
          <p class="mt-1 text-[13px] text-slate-500">{{ langStore.t({ ar: 'كود الأرشفة المتقدم المولد تلقائياً لتعريف محركات البحث بشركة رسيل', en: 'Auto-generated advanced indexing code that introduces Raseel to search engines' }) }}</p>
        </div>

        <button
          @click="copySchemaCode"
          class="btn-secondary btn-sm shrink-0"
        >
          <AppIcon name="copy" :size="16" />
          <span>{{ langStore.t({ ar: 'نسخ كود JSON-LD', en: 'Copy JSON-LD code' }) }}</span>
        </button>
      </div>

      <pre dir="ltr" class="max-h-96 overflow-x-auto rounded-xl bg-slate-900 p-5 text-left font-mono text-xs leading-relaxed text-slate-100">{{ seoStore.schemaJsonLd }}</pre>
    </div>

    <!-- SUB-TAB: ROBOTS & SITEMAP -->
    <div v-if="seoSubTab === 'robots'" class="surface p-5 sm:p-6 space-y-5">
      <div>
        <h3 class="text-base font-extrabold text-slate-900">{{ langStore.t({ ar: 'ملف Robots.txt وخريطة الموقع Sitemap.xml', en: 'Robots.txt file & Sitemap.xml' }) }}</h3>
        <p class="mt-1 text-[13px] text-slate-500">{{ langStore.t({ ar: 'توجيه عناكب الفهرسة ومنع وصولها للمسارات الإدارية الخاصة', en: 'Guide search crawlers and block them from private admin routes' }) }}</p>
      </div>

      <div class="max-w-4xl">
        <label for="robots-txt-editor" class="field-label">{{ langStore.t({ ar: 'محتوى ملف Robots.txt', en: 'Robots.txt content' }) }}</label>
        <textarea id="robots-txt-editor" v-model="seoStore.robotsTxt" :placeholder="seoStore.defaultRobotsTxt" rows="9" dir="ltr" class="field !py-3 font-mono !text-xs leading-relaxed !bg-slate-50"></textarea>
        <p class="mt-1.5 text-xs text-slate-500">{{ langStore.t({ ar: 'اتركه فارغاً لاستخدام الملف الافتراضي المعروض. يُنشر على', en: 'Leave empty to use the default file shown. Published at' }) }} <span class="font-mono">/robots.txt</span>{{ langStore.t({ ar: '، وخريطة الموقع على', en: ', and the sitemap at' }) }} <span class="font-mono">/sitemap.xml</span>.</p>
      </div>

      <div>
        <button @click="saveRobotsTxt" class="btn-primary btn-sm">
          {{ langStore.t({ ar: 'تحديث ملف Robots.txt', en: 'Update Robots.txt' }) }}
        </button>
      </div>
    </div>
  </section>
</template>

<script setup>
// Admin tab "seo" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { langStore, seoStore, seoSubTab, saveRobotsTxt, saveGlobalSeo, copySchemaCode, openPageSeoDrawer } = useAdmin()
</script>
