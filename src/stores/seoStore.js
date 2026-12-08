import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { seoApi } from '../services/api.js'
import { apiFailure } from './helpers/resource.js'
import { tr } from '../i18n'

const initialGlobalSeo = {
  siteName: 'شركة رسيل للسياحة والسفر | Raseel Travels',
  defaultTitle: 'شركة رسيل للسياحة والسفر | حجز رحلات وفنادق وطيران من الكويت',
  defaultDescription: 'اكتشف أرقى العروض السياحية وحجوزات الطيران والفنادق مع شركة رسيل للسياحة والسفر في الكويت. برامج سياحية متكاملة، وبوابة خاصة للوكلاء B2B بأسعار تنافسية.',
  defaultKeywords: 'سياحة وسفر الكويت, حجز طيران, عروض شرم الشيخ, عروض إسطنبول, رحلات سياحية, وكالة سفريات الكويت, بوابة B2B, رسيل للسياحة',
  canonicalBase: 'https://raseeltravels.com.kw',
  ogImage: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80',
  twitterHandle: '@raseel_travel',
  contactPhone: '+965 22284645',
  contactEmail: 'info@raseeltravels.com.kw',
  addressCountry: 'دولة الكويت',
  addressLocality: 'مجمع السيمفوني / الشركة التجارية العقارية، محافظة حولي، منطقة السالمية، شارع سالم المبارك، قطعة 2، قسيمة 13، رقم الوحدة 35، الدور م1',
  currency: 'KWD',
  googleAnalyticsId: 'G-RASEEL2026',
  googleSearchConsoleVerification: 'googlexyzw_verification_token_123',
  robotsIndex: true
}

const initialPagesSeo = [
  {
    id: 'home',
    path: '/',
    name: 'الصفحة الرئيسية',
    title: 'شركة رسيل للسياحة والسفر | بوابتك لعالم من التجارب الاستثنائية',
    description: 'بوابتك الأولى في الكويت لحجز أرقى العروض السياحية والرحلات الفاخرة حول العالم، مع خدمة عملاء VIP على مدار الساعة وبوابة خاصة لوكلاء السفر B2B.',
    keywords: 'سياحة الكويت, رحلات طيران, عروض سياحية فاخرة, حجز فنادق, رسيل',
    index: true,
    changefreq: 'daily',
    priority: '1.0'
  },
  {
    id: 'packages',
    path: '/packages',
    name: 'البرامج السياحية',
    title: 'أفضل البرامج والرحلات السياحية 2026 | شركة رسيل للسياحة الكويت',
    description: 'تصفح باقات السفر المتكاملة إلى شرم الشيخ، إسطنبول، دبي، جورجيا والمالديف. برامج شاملة الإقامة 5 نجوم وتذاكر الطيران والجولات السياحية.',
    keywords: 'برامج سياحية, بكجات سفر من الكويت, رحلات شرم الشيخ, رحلات البوسفور, بكجات عائلية',
    index: true,
    changefreq: 'weekly',
    priority: '0.9'
  },
  {
    id: 'destinations',
    path: '/destinations',
    name: 'الوجهات السياحية',
    title: 'أشهر الوجهات السياحية العالمية والعربية | شركة رسيل للسياحة',
    description: 'دليلك الشامل لأجمل وجهات السفر في مصر، تركيا، الإمارات، أوروبا، والمالديف مع أفضل أوقات الزيارة ونصائح المسافرين.',
    keywords: 'وجهات سياحية, السفر لمصر, السفر لتركيا, جزر المالديف, سياحة دبي',
    index: true,
    changefreq: 'weekly',
    priority: '0.8'
  },
  {
    id: 'offers',
    path: '/offers',
    name: 'العروض الخاصة والموسمية',
    title: 'أقوى عروض وخصومات السفر الحصرية في الكويت | رسيل ترافيل',
    description: 'خصومات تصل إلى 25% على الرحلات السياحية، عطلات نهاية الأسبوع، وعروض شهر العسل والرحلات العائلية بأفضل الأسعار بالدينار الكويتي.',
    keywords: 'عروض سفر مخفضة, خصومات طيران, عروض سياحية الكويت, بكج رخيص',
    index: true,
    changefreq: 'daily',
    priority: '0.9'
  },
  {
    id: 'b2b',
    path: '/b2b',
    name: 'بوابة وكلاء السفر B2B',
    title: 'بوابة حجز وكلاء السياحة B2B والشركاء | شركة رسيل الكويت',
    description: 'منظومة حجز B2B متطورة لوكلاء ومكاتب السفر مع عمولات فورية تصل إلى 15%، أسعار صافية خاصة، ورصيد محفظة آمن وتأكيد فوري.',
    keywords: 'بوابة وكلاء السفر, B2B Travel Kuwait, عمولات مكاتب السياحة, حجز فنادق وكلاء',
    index: true,
    changefreq: 'monthly',
    priority: '0.8'
  },
  {
    id: 'about',
    path: '/about',
    name: 'من نحن وقصتنا',
    title: 'عن شركة رسيل للسياحة والسفر | رواد صناعة السياحة الفاخرة بالكويت',
    description: 'تعرف على قصة شركة رسيل للسياحة، رؤيتنا في تقديم تجارب سفر استثنائية، فريق خبرائنا، وتراخيصنا المعتمدة في دولة الكويت.',
    keywords: 'من نحن رسيل, وكالة معتمدة الكويت, فريق رسيل للسياحة, تراخيص السفر',
    index: true,
    changefreq: 'monthly',
    priority: '0.7'
  },
  {
    id: 'blog',
    path: '/blog',
    name: 'المدونة وأدلة السفر',
    title: 'مدونة السفر والنصائح السياحية | رسيل ترافيلز الكويت',
    description: 'مقالات وأدلة سفر شيقة، نصائح التوفير، دليلك لاستخراج الفيزا، وأفضل المطاعم والأنشطة في مختلف الوجهات السياحية.',
    keywords: 'مدونة سياحة, نصائح السفر, أدلة سياحية, استخراج التأشيرة, أفضل فنادق',
    index: true,
    changefreq: 'weekly',
    priority: '0.7'
  },
  {
    id: 'contact',
    path: '/contact',
    name: 'اتصل بنا وحجز المواعيد',
    title: 'تواصل مع مستشاري السفر الفوريين | شركة رسيل للسياحة الكويت',
    description: 'فريق خدمة عملاء رسيل بانتظارك على مدار 24 ساعة عبر الواتساب والمكالمات وزيارة مقرنا في مجمع السيمفوني، شارع سالم المبارك، السالمية - الكويت.',
    keywords: 'رقم سفريات رسيل, واتساب سياحة الكويت, عنوان رسيل للسياحة, استشارات السفر',
    index: true,
    changefreq: 'monthly',
    priority: '0.6'
  },
  {
    id: 'faq',
    path: '/faq',
    name: 'الأسئلة الشائعة والمساعدة',
    title: 'الأسئلة الشائعة حول الحجوزات والتأشيرات | شركة رسيل للسياحة',
    description: 'إجابات شاملة لجميع استفسارات السفر، سياسات الإلغاء، شروط الدفع، وخدمات الاستقبال في المطار والتأشيرات السياحية.',
    keywords: 'أسئلة شائعة سياحة, سياسة الاسترجاع, فيزا شنغن الكويت, تأكيد الحجز',
    index: true,
    changefreq: 'monthly',
    priority: '0.6'
  }
]

// Global settings that have no dedicated column are kept in the global row's extra_schema_json.
const EXTRA_KEYS = ['siteName', 'twitterHandle', 'contactPhone', 'contactEmail', 'addressCountry', 'addressLocality', 'currency', 'googleAnalyticsId', 'googleSearchConsoleVerification']

export const useSeoStore = defineStore('seo', () => {
  // Defaults until the server answers; saved values always come back from the API (no localStorage copy).
  const globalSeo = ref({ ...initialGlobalSeo })
  const pagesSeo = ref(initialPagesSeo.map(p => ({ ...p })))
  const loading = ref(false)
  const loaded = ref(false)
  const error = ref('')

  // The robots.txt the server serves (/robots.txt). Empty = the server generates a default.
  const robotsTxt = ref('')

  const defaultRobotsTxt = computed(() => [
    'User-agent: *',
    globalSeo.value.robotsIndex ? 'Allow: /' : 'Disallow: /',
    'Disallow: /admin',
    'Disallow: /customer',
    'Disallow: /login',
    'Disallow: /api/',
    '',
    `Sitemap: ${globalSeo.value.canonicalBase}/sitemap.xml`
  ].join('\n'))

  // Rich Snippet JSON-LD Schema.org Generator
  const schemaJsonLd = computed(() => JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    name: globalSeo.value.siteName,
    description: globalSeo.value.defaultDescription,
    url: globalSeo.value.canonicalBase,
    logo: globalSeo.value.ogImage,
    image: globalSeo.value.ogImage,
    telephone: globalSeo.value.contactPhone,
    email: globalSeo.value.contactEmail,
    priceRange: '$$$',
    address: {
      '@type': 'PostalAddress',
      addressLocality: globalSeo.value.addressLocality,
      addressCountry: 'KW'
    },
    sameAs: [
      'https://instagram.com/raseel_travel',
      'https://twitter.com/raseel_travel'
    ]
  }, null, 2))

  const applyGlobalRow = (row) => {
    const extra = row.extra_schema_json || {}
    globalSeo.value = {
      ...globalSeo.value,
      defaultTitle: row.meta_title ?? globalSeo.value.defaultTitle,
      defaultDescription: row.meta_description ?? globalSeo.value.defaultDescription,
      defaultKeywords: row.meta_keywords ?? globalSeo.value.defaultKeywords,
      canonicalBase: row.canonical_url || globalSeo.value.canonicalBase,
      ogImage: row.og_image || globalSeo.value.ogImage,
      robotsIndex: row.robots_index !== undefined ? Boolean(row.robots_index) : globalSeo.value.robotsIndex,
      ...Object.fromEntries(EXTRA_KEYS.filter(k => extra[k] !== undefined).map(k => [k, extra[k]]))
    }
    robotsTxt.value = extra.robotsTxt || ''
  }

  const applyPageRow = (row) => {
    const idx = pagesSeo.value.findIndex(p => p.id === row.page_identifier)
    const mapped = {
      id: row.page_identifier,
      path: row.path,
      name: row.page_name_ar || row.page_identifier,
      title: row.meta_title,
      description: row.meta_description,
      keywords: row.meta_keywords || '',
      index: Boolean(row.robots_index),
      changefreq: row.changefreq,
      priority: String(row.priority)
    }
    if (idx === -1) pagesSeo.value.push(mapped)
    else pagesSeo.value[idx] = { ...pagesSeo.value[idx], ...mapped }
  }

  // GET /admin/seo/pages (includes the 'global' row)
  const fetchPagesSeo = async () => {
    loading.value = true
    error.value = ''
    try {
      const res = await seoApi.getPages()
      for (const row of res.data?.data || []) {
        if (row.page_identifier === 'global') applyGlobalRow(row)
        else applyPageRow(row)
      }
      loaded.value = true
      return { success: true }
    } catch (err) {
      const failure = apiFailure(err, tr('تعذر تحميل إعدادات السيو.', 'Could not load SEO settings.'))
      error.value = failure.message
      return failure
    } finally {
      loading.value = false
    }
  }

  // PUT /admin/seo/pages/{id}: the page changes only when the server accepted the values
  const updatePageSeo = async (pageId, fields) => {
    const page = pagesSeo.value.find(p => p.id === pageId) || {}
    try {
      const res = await seoApi.updatePage(pageId, {
        meta_title: fields.title ?? page.title ?? '',
        meta_description: fields.description ?? page.description ?? '',
        meta_keywords: fields.keywords ?? page.keywords ?? '',
        robots_index: fields.index ?? page.index ?? true
      })
      applyPageRow(res.data?.data)
      return { success: true }
    } catch (err) {
      return apiFailure(err, tr('تعذر حفظ سيو الصفحة.', 'Could not save page SEO settings.'))
    }
  }

  const globalPayload = (g, robots) => ({
    meta_title: g.defaultTitle,
    meta_description: g.defaultDescription,
    meta_keywords: g.defaultKeywords,
    canonical_url: g.canonicalBase,
    og_image: g.ogImage,
    robots_index: Boolean(g.robotsIndex),
    extra_schema_json: { ...Object.fromEntries(EXTRA_KEYS.map(k => [k, g[k]])), robotsTxt: robots }
  })

  // PUT /admin/seo/global
  const updateGlobalSeo = async (fields = {}) => {
    try {
      const res = await seoApi.updateGlobal(globalPayload({ ...globalSeo.value, ...fields }, robotsTxt.value))
      applyGlobalRow(res.data?.data)
      return { success: true }
    } catch (err) {
      return apiFailure(err, tr('تعذر حفظ إعدادات السيو العامة.', 'Could not save global SEO settings.'))
    }
  }

  // Saves the robots.txt text (empty = let the server generate the default one)
  const saveRobotsTxt = async (text) => {
    try {
      const res = await seoApi.updateGlobal(globalPayload(globalSeo.value, text))
      applyGlobalRow(res.data?.data)
      return { success: true }
    } catch (err) {
      return apiFailure(err, tr('تعذر حفظ ملف robots.txt.', 'Could not save robots.txt.'))
    }
  }

  return {
    globalSeo,
    pagesSeo,
    robotsTxt,
    defaultRobotsTxt,
    schemaJsonLd,
    loading,
    loaded,
    error,
    fetchPagesSeo,
    updatePageSeo,
    updateGlobalSeo,
    saveRobotsTxt
  }
})
