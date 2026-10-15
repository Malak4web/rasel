import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getStored, setStored, onSync } from '../utils/syncStorage.js'
import { seoApi } from '../services/api.js'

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
  addressLocality: 'مدينة الكويت - برج المباركية',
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
    description: 'فريق خدمة عملاء رسيل بانتظارك على مدار 24 ساعة عبر الواتساب والمكالمات وزيارة مقرنا في برج المباركية - مدينة الكويت.',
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

export const useSeoStore = defineStore('seo', () => {
  const globalSeo = ref(getStored('raseel_global_seo', initialGlobalSeo))
  const pagesSeo = ref(getStored('raseel_pages_seo', initialPagesSeo))
  const loading = ref(false)

  onSync('raseel_global_seo', (updated) => {
    if (updated) globalSeo.value = updated
  })

  onSync('raseel_pages_seo', (list) => {
    if (Array.isArray(list)) pagesSeo.value = list
  })

  // Dynamic Robots.txt generator
  const robotsTxt = computed(() => {
    const isIndexed = globalSeo.value.robotsIndex
    return `# Robots.txt for Raseel Travels (شركة رسيل للسياحة والسفر)
User-agent: *
${isIndexed ? 'Allow: /' : 'Disallow: /'}
Disallow: /admin
Disallow: /customer
Disallow: /api/

# Sitemaps
Sitemap: ${globalSeo.value.canonicalBase}/sitemap.xml
Sitemap: ${globalSeo.value.canonicalBase}/sitemap-packages.xml
Sitemap: ${globalSeo.value.canonicalBase}/sitemap-destinations.xml
`
  })

  // Rich Snippet JSON-LD Schema.org Generator
  const schemaJsonLd = computed(() => {
    return JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'TravelAgency',
      'name': globalSeo.value.siteName,
      'description': globalSeo.value.defaultDescription,
      'url': globalSeo.value.canonicalBase,
      'logo': globalSeo.value.ogImage,
      'image': globalSeo.value.ogImage,
      'telephone': globalSeo.value.contactPhone,
      'email': globalSeo.value.contactEmail,
      'priceRange': '$$$',
      'address': {
        '@type': 'PostalAddress',
        'addressLocality': globalSeo.value.addressLocality,
        'addressCountry': 'KW'
      },
      'geo': {
        '@type': 'GeoCoordinates',
        'latitude': '29.3759',
        'longitude': '47.9774'
      },
      'openingHoursSpecification': {
        '@type': 'OpeningHoursSpecification',
        'dayOfWeek': ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
        'opens': '09:00',
        'closes': '22:00'
      },
      'sameAs': [
        'https://instagram.com/raseel_travel',
        'https://twitter.com/raseel_travel'
      ]
    }, null, 2)
  })

  // Live API: Fetch Pages SEO from GET /api/v1/admin/seo/pages
  const fetchPagesSeo = async () => {
    loading.value = true
    try {
      const res = await seoApi.getPages()
      const list = res.data?.data || res.data
      if (Array.isArray(list) && list.length > 0) {
        list.forEach(item => {
          const idx = pagesSeo.value.findIndex(p => p.id === item.page_identifier || p.path === item.path)
          if (idx !== -1) {
            pagesSeo.value[idx] = {
              ...pagesSeo.value[idx],
              title: item.meta_title || pagesSeo.value[idx].title,
              description: item.meta_description || pagesSeo.value[idx].description,
              keywords: item.meta_keywords || pagesSeo.value[idx].keywords,
              index: item.robots_index !== undefined ? Boolean(item.robots_index) : pagesSeo.value[idx].index
            }
          }
        })
        setStored('raseel_pages_seo', pagesSeo.value)
      }
      return pagesSeo.value
    } catch (err) {
      console.warn('Could not fetch pages SEO from API, using cached data:', err.message)
      return pagesSeo.value
    } finally {
      loading.value = false
    }
  }

  // Live API: Update Page SEO via PUT /api/v1/admin/seo/pages/{pageId}
  const updatePageSeo = async (pageId, fields) => {
    const page = pagesSeo.value.find(p => p.id === pageId)
    if (page) {
      Object.assign(page, fields)
      setStored('raseel_pages_seo', pagesSeo.value)
    }

    try {
      await seoApi.updatePage(pageId, {
        meta_title: fields.title || page?.title || '',
        meta_description: fields.description || page?.description || '',
        meta_keywords: fields.keywords || page?.keywords || '',
        robots_index: fields.index !== undefined ? fields.index : (page?.index ?? true)
      })
    } catch (err) {
      console.warn('API page SEO update failed:', err.message)
    }

    return page
  }

  // Live API: Update Global SEO via PUT /api/v1/admin/seo/global
  const updateGlobalSeo = async (fields) => {
    Object.assign(globalSeo.value, fields)
    setStored('raseel_global_seo', globalSeo.value)

    try {
      await seoApi.updateGlobal({
        meta_title: fields.defaultTitle || globalSeo.value.defaultTitle,
        meta_description: fields.defaultDescription || globalSeo.value.defaultDescription,
        meta_keywords: fields.defaultKeywords || globalSeo.value.defaultKeywords,
        canonical_url: fields.canonicalBase || globalSeo.value.canonicalBase,
        og_image: fields.ogImage || globalSeo.value.ogImage,
        robots_index: fields.robotsIndex !== undefined ? fields.robotsIndex : globalSeo.value.robotsIndex
      })
    } catch (err) {
      console.warn('API global SEO update failed:', err.message)
    }
  }

  return {
    globalSeo,
    pagesSeo,
    robotsTxt,
    schemaJsonLd,
    loading,
    fetchPagesSeo,
    updatePageSeo,
    updateGlobalSeo
  }
})
