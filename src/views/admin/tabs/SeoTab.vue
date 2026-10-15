<template>
  <section class="space-y-8 animate-fadeIn">
    <div class="flex items-center gap-2 border-b border-slate-200 pb-3 flex-wrap">
      <button
        v-for="st in [
          { id: 'global', name: { ar: 'الإعدادات العامة للـ SEO ⚙️', en: 'General SEO settings ⚙️' } },
          { id: 'pages', name: { ar: 'سيو الصفحات المخصص (Per-Page) 📑', en: 'Per-page SEO 📑' } },
          { id: 'serp', name: { ar: 'محاكي جوجل المباشر (SERP) 🔍', en: 'Live Google preview (SERP) 🔍' } },
          { id: 'schema', name: { ar: 'بيانات Schema.org المنظمة 🧩', en: 'Schema.org structured data 🧩' } },
          { id: 'robots', name: { ar: 'ملف Robots & Sitemap 🤖', en: 'Robots & Sitemap file 🤖' } }
        ]"
        :key="st.id"
        @click="seoSubTab = st.id"
        class="px-4 py-2 rounded-xl text-xs font-bold transition-all"
        :class="seoSubTab === st.id ? 'bg-amber-400 text-slate-950 font-black shadow-sm' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'"
      >
        {{ langStore.t(st.name) }}
      </button>
    </div>

    <!-- SUB-TAB: GLOBAL SEO -->
    <div v-if="seoSubTab === 'global'" class="bg-white p-7 rounded-3xl border border-slate-200 space-y-6 shadow-sm">
      <div>
        <h3 class="text-base font-bold text-slate-900">{{ langStore.t({ ar: 'إعدادات محركات البحث الافتراضية (Site-Wide SEO)', en: 'Default search engine settings (site-wide SEO)' }) }}</h3>
        <p class="text-xs text-slate-500">{{ langStore.t({ ar: 'تطبيق الميتا تاج والعناوين الأساسية على مستوى موقع شركة رسيل للسياحة', en: 'Apply the core meta tags and titles across the entire Raseel Tourism website' }) }}</p>
      </div>

      <form @submit.prevent="saveGlobalSeo" class="space-y-5 text-xs">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label for="admin-dashboard-field-1" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'اسم الموقع العام (Site Brand Name)', en: 'Site brand name' }) }}</label>
            <input id="admin-dashboard-field-1" v-model="seoStore.globalSeo.siteName" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" />
          </div>
          <div>
            <label for="admin-dashboard-field-2" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'عنوان الميتا الافتراضي (Default Meta Title)', en: 'Default meta title' }) }}</label>
            <input id="admin-dashboard-field-2" v-model="seoStore.globalSeo.defaultTitle" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" />
          </div>
        </div>

        <div>
          <label for="admin-dashboard-field-3" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'الوصف الافتراضي لمحركات البحث (Meta Description)', en: 'Default meta description' }) }}</label>
          <textarea id="admin-dashboard-field-3" v-model="seoStore.globalSeo.defaultDescription" rows="3" class="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300"></textarea>
          <div class="text-[10px] text-slate-400 mt-1">{{ langStore.t({ ar: 'العدد المثالي للأحرف: 140 - 160 حرف لظهور مثالي في نتائج بحث جوجل.', en: 'Ideal length: 140–160 characters for the best display in Google search results.' }) }}</div>
        </div>

        <div>
          <label for="admin-dashboard-field-4" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'الكلمات المفتاحية العامة (Meta Keywords)', en: 'Global meta keywords' }) }}</label>
          <input id="admin-dashboard-field-4" v-model="seoStore.globalSeo.defaultKeywords" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" />
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label for="admin-dashboard-field-5" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'الرابط المعياري الأساسي (Canonical URL)', en: 'Base canonical URL' }) }}</label>
            <input id="admin-dashboard-field-5" v-model="seoStore.globalSeo.canonicalBase" type="url" class="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 font-mono" />
          </div>
          <div>
            <label for="admin-dashboard-field-6" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'معرف جوجل للتحليلات (GA4 ID)', en: 'Google Analytics ID (GA4)' }) }}</label>
            <input id="admin-dashboard-field-6" v-model="seoStore.globalSeo.googleAnalyticsId" type="text" class="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 font-mono" />
          </div>
          <div>
            <label for="admin-dashboard-field-7" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'حساب X / Twitter', en: 'X / Twitter handle' }) }}</label>
            <input id="admin-dashboard-field-7" v-model="seoStore.globalSeo.twitterHandle" type="text" class="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300" />
          </div>
        </div>

        <div class="pt-3">
          <button type="submit" class="px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-md">
            {{ langStore.t({ ar: 'حفظ إعدادات الـ SEO العامة ✨', en: 'Save general SEO settings ✨' }) }}
          </button>
        </div>
      </form>
    </div>

    <!-- SUB-TAB: PER-PAGE SEO -->
    <div v-if="seoSubTab === 'pages'" class="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden p-6 space-y-4">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="font-bold text-slate-900 text-base">{{ langStore.t({ ar: 'تخصيص الميتا تاج لكل صفحة على حدة', en: 'Customize meta tags for each page' }) }}</h3>
          <p class="text-xs text-slate-500">{{ langStore.t({ ar: 'تحكم كامل في عنوان ووصف وفهرسة كل مسار بالموقع عبر النافذة الجانبية', en: 'Full control over the title, description and indexing of every site route from the side panel' }) }}</p>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-right text-xs">
          <thead class="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
            <tr>
              <th class="p-4">{{ langStore.t({ ar: 'اسم الصفحة', en: 'Page name' }) }}</th>
              <th class="p-4">{{ langStore.t({ ar: 'المسار', en: 'Path' }) }}</th>
              <th class="p-4">{{ langStore.t({ ar: 'عنوان الميتا (Title)', en: 'Meta title' }) }}</th>
              <th class="p-4">{{ langStore.t({ ar: 'فهرسة Google', en: 'Google indexing' }) }}</th>
              <th class="p-4 text-center">{{ langStore.t({ ar: 'إجراءات', en: 'Actions' }) }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="p in seoStore.pagesSeo" :key="p.id" class="hover:bg-slate-50/80">
              <td class="p-4 font-bold text-slate-900">{{ p.name }}</td>
              <td class="p-4 font-mono text-amber-700 font-bold">{{ p.path }}</td>
              <td class="p-4 text-slate-600 max-w-xs truncate">{{ p.title }}</td>
              <td class="p-4">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                  Index, Follow
                </span>
              </td>
              <td class="p-4 text-center">
                <button
                  @click="openPageSeoDrawer(p)"
                  class="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold text-xs border border-amber-200"
                >
                  {{ langStore.t({ ar: 'تعديل السيو ⚙️', en: 'Edit SEO ⚙️' }) }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- SUB-TAB: LIVE GOOGLE SERP SIMULATOR -->
    <div v-if="seoSubTab === 'serp'" class="bg-white p-7 rounded-3xl border border-slate-200 space-y-6 shadow-sm">
      <div>
        <h3 class="text-base font-bold text-slate-900">{{ langStore.t({ ar: 'محاكي نتائج بحث جوجل المباشر (Google Kuwait SERP Simulator)', en: 'Live Google search results simulator (Google Kuwait SERP)' }) }}</h3>
        <p class="text-xs text-slate-500">{{ langStore.t({ ar: 'شكل ظهور الموقع عند بحث العملاء داخل الكويت على الهاتف والكمبيوتر', en: 'How the site appears when customers in Kuwait search on mobile and desktop' }) }}</p>
      </div>

      <div class="p-6 rounded-2xl bg-white border border-slate-300 shadow-sm max-w-2xl space-y-2 font-sans text-right">
        <div class="flex items-center gap-2 text-xs text-slate-600">
          <span class="w-5 h-5 rounded-full bg-amber-400 flex items-center justify-center text-[10px] font-black text-slate-950">R</span>
          <span class="font-medium">raseeltravels.com.kw</span>
          <span class="text-slate-400">› kuwait › luxury-tours</span>
        </div>

        <h4 class="text-blue-800 text-lg sm:text-xl font-medium hover:underline cursor-pointer leading-snug">
          {{ seoStore.globalSeo.defaultTitle }}
        </h4>

        <div class="flex items-center gap-2 text-xs text-amber-500 font-bold">
          <span>★★★★★</span>
          <span class="text-slate-600 font-normal">{{ langStore.t({ ar: 'تقييم: 4.9 · 312 تقييم عميل موثق · حجز فوري', en: 'Rating: 4.9 · 312 verified customer reviews · Instant booking' }) }}</span>
        </div>

        <p class="text-xs text-slate-600 leading-relaxed">
          {{ seoStore.globalSeo.defaultDescription }}
        </p>

        <div class="pt-3 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs text-blue-700">
          <span class="hover:underline cursor-pointer font-medium">{{ langStore.t({ ar: 'البرامج والعروض السياحية', en: 'Tour packages & offers' }) }}</span>
          <span class="hover:underline cursor-pointer font-medium">{{ langStore.t({ ar: 'بوابة وكلاء السفر B2B', en: 'B2B travel agent portal' }) }}</span>
          <span class="hover:underline cursor-pointer font-medium">{{ langStore.t({ ar: 'رحلات شرم الشيخ وإسطنبول', en: 'Sharm El Sheikh & Istanbul trips' }) }}</span>
          <span class="hover:underline cursor-pointer font-medium">{{ langStore.t({ ar: 'تواصل مع خدمة العملاء 24/7', en: 'Contact customer service 24/7' }) }}</span>
        </div>
      </div>
    </div>

    <!-- SUB-TAB: SCHEMA.ORG JSON-LD -->
    <div v-if="seoSubTab === 'schema'" class="bg-white p-7 rounded-3xl border border-slate-200 space-y-4 shadow-sm">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-base font-bold text-slate-900">{{ langStore.t({ ar: 'البيانات المنظمة Schema.org (JSON-LD TravelAgency)', en: 'Schema.org structured data (JSON-LD TravelAgency)' }) }}</h3>
          <p class="text-xs text-slate-500">{{ langStore.t({ ar: 'كود الأرشفة المتقدم المولد تلقائياً لتعريف محركات البحث بشركة رسيل', en: 'Auto-generated advanced indexing code that introduces Raseel to search engines' }) }}</p>
        </div>

        <button
          @click="copySchemaCode"
          class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-2"
        >
          <span>{{ langStore.t({ ar: 'نسخ كود JSON-LD', en: 'Copy JSON-LD code' }) }}</span>
          <span>📋</span>
        </button>
      </div>

      <pre class="p-5 rounded-2xl bg-slate-950 text-amber-300 font-mono text-xs overflow-x-auto text-left leading-relaxed max-h-96">{{ seoStore.schemaJsonLd }}</pre>
    </div>

    <!-- SUB-TAB: ROBOTS & SITEMAP -->
    <div v-if="seoSubTab === 'robots'" class="bg-white p-7 rounded-3xl border border-slate-200 space-y-6 shadow-sm">
      <div>
        <h3 class="text-base font-bold text-slate-900">{{ langStore.t({ ar: 'ملف Robots.txt وخريطة الموقع Sitemap.xml', en: 'Robots.txt file & Sitemap.xml' }) }}</h3>
        <p class="text-xs text-slate-500">{{ langStore.t({ ar: 'توجيه عناكب الفهرسة ومنع وصولها للمسارات الإدارية الخاصة', en: 'Guide search crawlers and block them from private admin routes' }) }}</p>
      </div>

      <div>
        <label for="robots-txt-editor" class="block font-bold text-slate-700 mb-2 text-xs">{{ langStore.t({ ar: 'محتوى ملف Robots.txt', en: 'Robots.txt content' }) }}</label>
        <textarea id="robots-txt-editor" v-model="seoStore.robotsTxt" :placeholder="seoStore.defaultRobotsTxt" rows="9" dir="ltr" class="w-full p-4 rounded-2xl bg-slate-950 text-emerald-300 font-mono text-xs leading-relaxed"></textarea>
        <p class="mt-1 text-[11px] text-slate-500">{{ langStore.t({ ar: 'اتركه فارغاً لاستخدام الملف الافتراضي المعروض. يُنشر على', en: 'Leave empty to use the default file shown. Published at' }) }} <span class="font-mono">/robots.txt</span>{{ langStore.t({ ar: '، وخريطة الموقع على', en: ', and the sitemap at' }) }} <span class="font-mono">/sitemap.xml</span>.</p>
      </div>

      <div>
        <button @click="saveRobotsTxt" class="px-5 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-black text-xs shadow-md">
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
