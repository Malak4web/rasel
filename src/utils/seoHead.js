import { seoApi } from '../services/api.js'

// First path segment -> page_identifier in page_seo_settings ("/" is "home").
const PAGE_IDS = ['packages', 'destinations', 'offers', 'b2b', 'about', 'blog', 'contact', 'faq']

export const pageIdentifierFor = (path) => {
  const segments = String(path || '/').split('/').filter(Boolean)
  if (segments.length === 0) return 'home'
  // Detail pages (/packages/:slug, /blog/:slug) set their own title; only list pages use the stored settings.
  if (segments.length > 1) return null
  return PAGE_IDS.includes(segments[0]) ? segments[0] : null
}

const cache = new Map()

const fetchSettings = async (identifier) => {
  if (!cache.has(identifier)) {
    // Only cache successful responses so transient network failures recover on the next navigation.
    const promise = Promise.resolve()
      .then(() => seoApi.getByRoute(identifier))
      .then(res => res.data?.data || null)
      .catch(() => {
        cache.delete(identifier)
        return null
      })
    cache.set(identifier, promise)
  }
  return cache.get(identifier)
}

export const clearSeoCache = () => cache.clear()

const setMeta = (attr, key, content) => {
  if (content === undefined || content === null) return
  let el = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

const setCanonical = (href) => {
  if (!href) return
  let link = document.head.querySelector('link[rel="canonical"]')
  if (!link) {
    link = document.createElement('link')
    link.setAttribute('rel', 'canonical')
    document.head.appendChild(link)
  }
  link.setAttribute('href', href)
}

export const setJsonLd = (id, schema) => {
  if (typeof document === 'undefined') return
  const selector = `script[type="application/ld+json"][data-seo-id="${id}"]`
  let el = document.head.querySelector(selector)
  if (!schema) {
    el?.remove()
    return
  }
  if (!el) {
    el = document.createElement('script')
    el.setAttribute('type', 'application/ld+json')
    el.setAttribute('data-seo-id', id)
    document.head.appendChild(el)
  }
  el.textContent = JSON.stringify(schema)
}

export const applyDetailSeo = ({ title, description, image, path, schema, schemaId = 'page-schema' } = {}) => {
  if (typeof document === 'undefined') return
  const base = window.location.origin.replace(/\/$/, '')
  const url = path ? `${base}${path}` : window.location.href

  if (title) document.title = title
  if (description) setMeta('name', 'description', description)
  setMeta('property', 'og:title', title)
  setMeta('property', 'og:description', description)
  setMeta('property', 'og:image', image)
  setMeta('property', 'og:url', url)
  setMeta('name', 'twitter:title', title)
  setMeta('name', 'twitter:description', description)
  setMeta('name', 'twitter:image', image)
  setCanonical(url)
  setJsonLd(schemaId, schema || null)
}

/**
 * Applies the SEO settings edited in the admin panel (meta title/description/keywords, robots, canonical, Open Graph)
 * to the page being shown. Falls back to the global settings for anything a page leaves empty.
 */
export const applyPageSeo = async (route) => {
  // Clear any detail-page JSON-LD left from the previous route
  setJsonLd('page-schema', null)

  const identifier = pageIdentifierFor(route.path)
  if (!identifier) return null

  const [page, global] = await Promise.all([fetchSettings(identifier), fetchSettings('global')])
  if (!page && !global) return null

  const title = page?.meta_title || global?.meta_title
  const description = page?.meta_description || global?.meta_description
  const keywords = page?.meta_keywords || global?.meta_keywords
  const indexable = (global?.robots_index ?? true) && (page?.robots_index ?? true)
  const base = (global?.canonical_url || window.location.origin).replace(/\/$/, '')
  const image = page?.og_image || global?.og_image

  if (title) document.title = title
  setMeta('name', 'description', description)
  setMeta('name', 'keywords', keywords)
  setMeta('name', 'robots', indexable ? 'index, follow' : 'noindex, nofollow')
  setMeta('property', 'og:title', title)
  setMeta('property', 'og:description', description)
  setMeta('property', 'og:image', image)
  setMeta('property', 'og:url', base + route.path)
  setMeta('name', 'twitter:title', title)
  setMeta('name', 'twitter:description', description)
  setMeta('name', 'twitter:image', image)
  setCanonical(page?.canonical_url || base + route.path)

  return { title, description, keywords, indexable }
}
