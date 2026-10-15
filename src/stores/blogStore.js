import { defineStore } from 'pinia'
import { ref } from 'vue'
import { blogPostsData as initialPosts } from '../data/travelData.js'
import { getStored, setStored, onSync } from '../utils/syncStorage.js'
import { blogApi } from '../services/api.js'

export const useBlogStore = defineStore('blog', () => {
  const posts = ref(getStored('raseel_blog', initialPosts))
  const loading = ref(false)

  onSync('raseel_blog', (newList) => {
    if (Array.isArray(newList)) {
      posts.value = newList
    }
  })

  const getPostBySlug = (slug) => {
    return posts.value.find(p => p.slug === slug || String(p.id) === String(slug))
  }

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
      is_published: true
    }
  }

  // Live API: Fetch blog posts from GET /api/v1/blog-posts
  // admin: true -> the staff endpoint, which also returns hidden/unpublished items so they can be edited again
  const fetchPosts = async ({ admin = false } = {}) => {
    loading.value = true
    try {
      const res = admin ? await blogApi.getAdminAll() : await blogApi.getAll()
      const list = res.data?.data || res.data
      if (Array.isArray(list) && list.length > 0) {
        posts.value = list.map(normalizePost)
        setStored('raseel_blog', posts.value)
      }
      return posts.value
    } catch (err) {
      console.warn('Could not fetch blog posts from API, using cached data:', err.message)
      return posts.value
    } finally {
      loading.value = false
    }
  }

  // Live API: Create post via POST /api/v1/admin/blog-posts
  const addPost = async (newPost) => {
    const payload = preparePostPayload(newPost)
    try {
      const res = await blogApi.create(payload)
      const created = res.data?.data || res.data
      if (created) {
        const item = normalizePost(created)
        posts.value.unshift(item)
        setStored('raseel_blog', posts.value)
        return item
      }
    } catch (err) {
      console.warn('API post creation failed, using local fallback:', err.message)
    }

    const item = normalizePost(newPost)
    posts.value.unshift(item)
    setStored('raseel_blog', posts.value)
    return item
  }

  // Live API: Update post via PUT /api/v1/admin/blog-posts/{id}
  const updatePost = async (id, fields) => {
    const idx = posts.value.findIndex(p => String(p.id) === String(id) || p.slug === id)
    const existing = idx !== -1 ? posts.value[idx] : {}
    const merged = { ...existing, ...fields }
    const payload = preparePostPayload(merged)

    try {
      const res = await blogApi.update(id, payload)
      const updated = res.data?.data || res.data
      if (updated && idx !== -1) {
        posts.value[idx] = normalizePost(updated)
        setStored('raseel_blog', posts.value)
        return posts.value[idx]
      }
    } catch (err) {
      console.warn('API post update failed, updating local state:', err.message)
    }

    if (idx !== -1) {
      posts.value[idx] = normalizePost(merged)
      setStored('raseel_blog', posts.value)
      return posts.value[idx]
    }
    return null
  }

  // Live API: Delete post via DELETE /api/v1/admin/blog-posts/{id}
  const deletePost = async (id) => {
    try {
      await blogApi.delete(id)
    } catch (err) {
      console.warn('API post deletion failed:', err.message)
    }

    const idx = posts.value.findIndex(p => String(p.id) === String(id) || p.slug === id)
    if (idx !== -1) {
      posts.value.splice(idx, 1)
      setStored('raseel_blog', posts.value)
      return true
    }
    return false
  }

  return {
    posts,
    loading,
    fetchPosts,
    getPostBySlug,
    addPost,
    updatePost,
    deletePost
  }
})
