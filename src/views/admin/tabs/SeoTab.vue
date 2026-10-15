<template>
  <section class="space-y-8 animate-fadeIn">
    <div class="flex items-center gap-2 border-b border-slate-200 pb-3 flex-wrap">
      <button
        v-for="st in [
          { id: 'global', name: 'الإعدادات العامة للـ SEO ⚙️' },
          { id: 'pages', name: 'سيو الصفحات المخصص (Per-Page) 📑' },
          { id: 'serp', name: 'محاكي جوجل المباشر (SERP) 🔍' },
          { id: 'schema', name: 'بيانات Schema.org المنظمة 🧩' },
          { id: 'robots', name: 'ملف Robots & Sitemap 🤖' }
        ]"
        :key="st.id"
        @click="seoSubTab = st.id"
        class="px-4 py-2 rounded-xl text-xs font-bold transition-all"
        :class="seoSubTab === st.id ? 'bg-amber-400 text-slate-950 font-black shadow-sm' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'"
      >
        {{ st.name }}
      </button>
    </div>

    <!-- SUB-TAB: GLOBAL SEO -->
    <div v-if="seoSubTab === 'global'" class="bg-white p-7 rounded-3xl border border-slate-200 space-y-6 shadow-sm">
      <div>
        <h3 class="text-base font-bold text-slate-900">إعدادات محركات البحث الافتراضية (Site-Wide SEO)</h3>
        <p class="text-xs text-slate-500">تطبيق الميتا تاج والعناوين الأساسية على مستوى موقع شركة رسيل للسياحة</p>
      </div>

      <form @submit.prevent="saveGlobalSeo" class="space-y-5 text-xs">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label for="admin-dashboard-field-1" class="block font-bold text-slate-700 mb-1">اسم الموقع العام (Site Brand Name)</label>
            <input id="admin-dashboard-field-1" v-model="seoStore.globalSeo.siteName" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" />
          </div>
          <div>
            <label for="admin-dashboard-field-2" class="block font-bold text-slate-700 mb-1">عنوان الميتا الافتراضي (Default Meta Title)</label>
            <input id="admin-dashboard-field-2" v-model="seoStore.globalSeo.defaultTitle" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" />
          </div>
        </div>

        <div>
          <label for="admin-dashboard-field-3" class="block font-bold text-slate-700 mb-1">الوصف الافتراضي لمحركات البحث (Meta Description)</label>
          <textarea id="admin-dashboard-field-3" v-model="seoStore.globalSeo.defaultDescription" rows="3" class="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300"></textarea>
          <div class="text-[10px] text-slate-400 mt-1">العدد المثالي للأحرف: 140 - 160 حرف لظهور مثالي في نتائج بحث جوجل.</div>
        </div>

        <div>
          <label for="admin-dashboard-field-4" class="block font-bold text-slate-700 mb-1">الكلمات المفتاحية العامة (Meta Keywords)</label>
          <input id="admin-dashboard-field-4" v-model="seoStore.globalSeo.defaultKeywords" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" />
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label for="admin-dashboard-field-5" class="block font-bold text-slate-700 mb-1">الرابط المعياري الأساسي (Canonical URL)</label>
            <input id="admin-dashboard-field-5" v-model="seoStore.globalSeo.canonicalBase" type="url" class="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 font-mono" />
          </div>
          <div>
            <label for="admin-dashboard-field-6" class="block font-bold text-slate-700 mb-1">معرف جوجل للتحليلات (GA4 ID)</label>
            <input id="admin-dashboard-field-6" v-model="seoStore.globalSeo.googleAnalyticsId" type="text" class="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 font-mono" />
          </div>
          <div>
            <label for="admin-dashboard-field-7" class="block font-bold text-slate-700 mb-1">حساب X / Twitter</label>
            <input id="admin-dashboard-field-7" v-model="seoStore.globalSeo.twitterHandle" type="text" class="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300" />
          </div>
        </div>

        <div class="pt-3">
          <button type="submit" class="px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-md">
            حفظ إعدادات الـ SEO العامة ✨
          </button>
        </div>
      </form>
    </div>

    <!-- SUB-TAB: PER-PAGE SEO -->
    <div v-if="seoSubTab === 'pages'" class="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden p-6 space-y-4">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="font-bold text-slate-900 text-base">تخصيص الميتا تاج لكل صفحة على حدة</h3>
          <p class="text-xs text-slate-500">تحكم كامل في عنوان ووصف وفهرسة كل مسار بالموقع عبر النافذة الجانبية</p>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-right text-xs">
          <thead class="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
            <tr>
              <th class="p-4">اسم الصفحة</th>
              <th class="p-4">المسار</th>
              <th class="p-4">عنوان الميتا (Title)</th>
              <th class="p-4">فهرسة Google</th>
              <th class="p-4 text-center">إجراءات</th>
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
                  تعديل السيو ⚙️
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
        <h3 class="text-base font-bold text-slate-900">محاكي نتائج بحث جوجل المباشر (Google Kuwait SERP Simulator)</h3>
        <p class="text-xs text-slate-500">شكل ظهور الموقع عند بحث العملاء داخل الكويت على الهاتف والكمبيوتر</p>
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
          <span class="text-slate-600 font-normal">تقييم: 4.9 · 312 تقييم عميل موثق · حجز فوري</span>
        </div>

        <p class="text-xs text-slate-600 leading-relaxed">
          {{ seoStore.globalSeo.defaultDescription }}
        </p>

        <div class="pt-3 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs text-blue-700">
          <span class="hover:underline cursor-pointer font-medium">البرامج والعروض السياحية</span>
          <span class="hover:underline cursor-pointer font-medium">بوابة وكلاء السفر B2B</span>
          <span class="hover:underline cursor-pointer font-medium">رحلات شرم الشيخ وإسطنبول</span>
          <span class="hover:underline cursor-pointer font-medium">تواصل مع خدمة العملاء 24/7</span>
        </div>
      </div>
    </div>

    <!-- SUB-TAB: SCHEMA.ORG JSON-LD -->
    <div v-if="seoSubTab === 'schema'" class="bg-white p-7 rounded-3xl border border-slate-200 space-y-4 shadow-sm">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-base font-bold text-slate-900">البيانات المنظمة Schema.org (JSON-LD TravelAgency)</h3>
          <p class="text-xs text-slate-500">كود الأرشفة المتقدم المولد تلقائياً لتعريف محركات البحث بشركة رسيل</p>
        </div>

        <button
          @click="copySchemaCode"
          class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-2"
        >
          <span>نسخ كود JSON-LD</span>
          <span>📋</span>
        </button>
      </div>

      <pre class="p-5 rounded-2xl bg-slate-950 text-amber-300 font-mono text-xs overflow-x-auto text-left leading-relaxed max-h-96">{{ seoStore.schemaJsonLd }}</pre>
    </div>

    <!-- SUB-TAB: ROBOTS & SITEMAP -->
    <div v-if="seoSubTab === 'robots'" class="bg-white p-7 rounded-3xl border border-slate-200 space-y-6 shadow-sm">
      <div>
        <h3 class="text-base font-bold text-slate-900">ملف Robots.txt وخريطة الموقع Sitemap.xml</h3>
        <p class="text-xs text-slate-500">توجيه عناكب الفهرسة ومنع وصولها للمسارات الإدارية الخاصة</p>
      </div>

      <div>
        <label for="robots-txt-editor" class="block font-bold text-slate-700 mb-2 text-xs">محتوى ملف Robots.txt</label>
        <textarea id="robots-txt-editor" v-model="seoStore.robotsTxt" :placeholder="seoStore.defaultRobotsTxt" rows="9" dir="ltr" class="w-full p-4 rounded-2xl bg-slate-950 text-emerald-300 font-mono text-xs leading-relaxed"></textarea>
        <p class="mt-1 text-[11px] text-slate-500">اتركه فارغاً لاستخدام الملف الافتراضي المعروض. يُنشر على <span class="font-mono">/robots.txt</span>، وخريطة الموقع على <span class="font-mono">/sitemap.xml</span>.</p>
      </div>

      <div>
        <button @click="saveRobotsTxt" class="px-5 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-black text-xs shadow-md">
          تحديث ملف Robots.txt
        </button>
      </div>
    </div>
  </section>
</template>

<script setup>
// Admin tab "seo" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { seoStore, seoSubTab, saveRobotsTxt, saveGlobalSeo, copySchemaCode, openPageSeoDrawer } = useAdmin()
</script>
