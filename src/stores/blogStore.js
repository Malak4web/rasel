import { defineStore } from 'pinia'
import { blogApi } from '../services/api.js'
import { useResource } from './helpers/resource.js'

// Blog posts come from the API only (no bundled sample data, no localStorage copy).
export const useBlogStore = defineStore('blog', () => {
  const normalizePost = (raw) => {
    const slug = raw.slug || (typeof raw.title === 'string'
      ? raw.title.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '')
      : (raw.title?.en ? raw.title.en.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '') : `post-${Date.now()}`))
    const img = raw.image || raw.coverImage || raw.cover_image || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80'
    const summ = raw.summary || raw.excerpt || { ar: raw.summary_ar || 'دليل سياحي شامل ومميز للمسافر الكويتي والخليجي.', en: raw.summary_en || 'Comprehensive luxury travel guide from Raseel.' }
    const cat = typeof raw.category === 'string' ? { ar: raw.category, en: raw.category } : (raw.category || { ar: raw.category_ar || 'نصائح سفر', en: raw.category_en || 'Travel Tips' })
    const titleObj = typeof raw.title === 'string' ? { ar: raw.title, en: raw.title } : (raw.title || { ar: raw.title_ar || 'دليل سفر جديد', en: raw.title_en || 'New Travel Guide' })
    const contentObj = raw.content && typeof raw.content === 'object' ? raw.content : { ar: raw.content_ar || raw.content || '', en: raw.content_en || raw.content || '' }

    return {
      ...raw,
      id: raw.id || `post-${Date.now()}`,
      slug: slug || `post-${Date.now()}`,
      title: titleObj,
      category: cat,
      image: img,
      coverImage: img,
      summary: summ,
      excerpt: summ,
      content: contentObj,
      date: raw.date || raw.published_at || new Date().toISOString().substring(0, 10),
      readTime: raw.readTime || raw.read_time || '4 دقائق',
      author: raw.author || { name: raw.author_name || 'فريق تحرير رسيل', role: 'مستشار سياحي' }
    }
  }

  const preparePostPayload = (raw) => {
    const titleAr = raw.titleAr || (typeof raw.title === 'string' ? raw.title : (raw.title?.ar || raw.title_ar || ''))
    const titleEn = raw.titleEn || (raw.title?.en || raw.title_en || titleAr)
    const catAr = typeof raw.category === 'string' ? raw.category : (raw.category?.ar || raw.category_ar || 'نصائح سفر')
    const catEn = raw.category?.en || raw.category_en || catAr
    const img = raw.coverImage || raw.image || raw.cover_image || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80'
    const summAr = typeof raw.summary === 'string' ? raw.summary : (raw.summary?.ar || raw.excerpt?.ar || raw.excerpt || '')
    const summEn = raw.summary?.en || raw.excerpt?.en || summAr
    const contentAr = typeof raw.content === 'string' ? raw.content : (raw.content?.ar || '')
    const contentEn = raw.content?.en || contentAr

    return {
      title_ar: titleAr,
      title_en: titleEn,
      category_ar: catAr,
      category_en: catEn,
      cover_image: img,
      summary_ar: summAr,
      summary_en: summEn,
      content_ar: contentAr,
      content_en: contentEn,
      read_time: raw.readTime || '4 دقائق',
      author_name: raw.author?.name || 'فريق تحرير رسيل',
      // Keep the current publication state; editing a draft must not publish it
      is_published: raw.is_published !== undefined ? Boolean(raw.is_published) : (raw.published !== undefined ? Boolean(raw.published) : true)
    }
  }

  const resource = useResource({
    api: blogApi,
    normalize: normalizePost,
    prepare: preparePostPayload,
    labels: {
      fetch: { ar: 'تعذر تحميل المقالات.', en: 'Could not load articles.' },
      create: { ar: 'تعذر نشر المقال.', en: 'Could not publish the article.' },
      update: { ar: 'تعذر تحديث المقال.', en: 'Could not update the article.' },
      remove: { ar: 'تعذر حذف المقال.', en: 'Could not delete the article.' }
    }
  })

  return {
    posts: resource.items,
    loading: resource.loading,
    loaded: resource.loaded,
    error: resource.error,
    fetchPosts: resource.fetchAll,
    getPostBySlug: resource.find,
    fetchPostBySlug: resource.fetchOne,
    addPost: resource.create,
    updatePost: resource.update,
    deletePost: resource.remove
  }
})
