import { tr } from '../../../../i18n'

// Admin dashboard: blog (split out of AdminDashboardView.vue)
export function useBlogDrawer(ctx) {
  const { blogStore, notifyStore, enOr, activeDrawer, drawerMode, drawerTargetId, drawerData } = ctx

  // 3. Blog Drawer
  const openBlogDrawer = (post = null) => {
    if (post) {
      drawerMode.value = 'edit'
      drawerTargetId.value = post.id
      drawerData.value = {
        // Existing English texts: kept when only the Arabic fields are edited (FE-09)
        en: { title: post.title?.en || '', category: post.category?.en || '', excerpt: post.excerpt?.en || post.summary?.en || '', content: post.content?.en || '' },
        titleAr: post.title?.ar || post.title || '',
        category: post.category?.ar || post.category || 'نصائح سفر',
        readTime: post.readTime || '4 دقائق',
        coverImage: post.coverImage || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
        excerpt: post.excerpt?.ar || post.excerpt || '',
        content: post.content?.ar || post.content || ''
      }
    } else {
      drawerMode.value = 'add'
      drawerTargetId.value = null
      drawerData.value = {
        en: {},
        titleAr: '',
        category: 'نصائح سفر',
        readTime: '4 دقائق',
        coverImage: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
        excerpt: 'دليل شامل ومميز للمسافر الكويتي.',
        content: 'اكتشف أفضل النصائح والتجارب الاستثنائية مع شركة رسيل للسياحة...'
      }
    }
    activeDrawer.value = 'blog'
  }

  // Saves the blog drawer; returns false to keep the drawer open (validation or server error)
  const saveBlog = async (d) => {
    if (!d.titleAr) {
      notifyStore.notify(tr('يرجى كتابة عنوان المقال السياحي للمتابعة', 'Please enter the article title to continue'), 'warning', 3500, tr('حقل مطلوب', 'Required Field'))
      return false
    }
    if (drawerMode.value === 'edit') {
      const saved = await blogStore.updatePost(drawerTargetId.value, {
        title: { ar: d.titleAr, en: enOr(d, 'title', d.titleAr) },
        category: { ar: d.category, en: enOr(d, 'category', d.category) },
        readTime: d.readTime,
        coverImage: d.coverImage,
        image: d.coverImage,
        excerpt: { ar: d.excerpt, en: enOr(d, 'excerpt', d.excerpt) },
        summary: { ar: d.excerpt, en: enOr(d, 'excerpt', d.excerpt) },
        content: { ar: d.content, en: enOr(d, 'content', d.content) }
      })
      if (!saved.success) {
        notifyStore.notify(saved.message, 'error', 5000, tr('المدونة السياحية', 'Travel Blog'))
        return false
      }
      notifyStore.notify(tr(`تم تحديث المقال بالمدونة بنجاح`, `Blog article updated successfully`), 'success', 3500, tr('المدونة السياحية', 'Travel Blog'))
    } else {
      const saved = await blogStore.addPost({
        title: { ar: d.titleAr, en: enOr(d, 'title', d.titleAr) },
        category: { ar: d.category, en: enOr(d, 'category', d.category) },
        readTime: d.readTime,
        coverImage: d.coverImage,
        image: d.coverImage,
        excerpt: { ar: d.excerpt, en: enOr(d, 'excerpt', d.excerpt) },
        summary: { ar: d.excerpt, en: enOr(d, 'excerpt', d.excerpt) },
        content: { ar: d.content, en: enOr(d, 'content', d.content) }
      })
      if (!saved.success) {
        notifyStore.notify(saved.message, 'error', 5000, tr('المدونة السياحية', 'Travel Blog'))
        return false
      }
      notifyStore.notify(tr(`تم نشر المقال الجديد بالمدونة بنجاح`, `New blog article published successfully`), 'success', 3500, tr('المدونة السياحية', 'Travel Blog'))
    }
    return true
  }

  return { openBlogDrawer, saveBlog }
}
