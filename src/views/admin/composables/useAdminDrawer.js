import { ref, computed } from 'vue'

// Admin dashboard: drawer (split out of AdminDashboardView.vue)
export function useAdminDrawer(ctx) {
  // ==========================================
  // LUXURY SLIDE-OVER DRAWER ARCHITECTURE
  // ==========================================
  const activeDrawer = ref(null) // 'destination' | 'offer' | 'blog' | 'review' | 'faq' | 'package' | 'user' | 'pageSeo'

  const drawerMode = ref('add') // 'add' | 'edit'

  const drawerTargetId = ref(null)

  const drawerData = ref({})

  const drawerMeta = computed(() => {
    const isEdit = drawerMode.value === 'edit'
    const map = {
      destination: {
        icon: '🌍',
        title: isEdit ? 'تعديل بيانات الوجهة السياحية' : 'إضافة وجهة سياحية جديدة',
        subtitle: 'التحكم في الوجهة المعروضة في الكتالوج والصورة والوصف'
      },
      offer: {
        icon: '🏷️',
        title: isEdit ? 'تعديل بيانات العرض الترويجي' : 'إضافة عرض ترويجي جديد',
        subtitle: 'تحديد الأسعار المخفضة ونسب الخصم والشارات الترويجية'
      },
      blog: {
        icon: '✍️',
        title: isEdit ? 'تعديل المقال السياحي' : 'كتابة ونشر مقال سياحي جديد',
        subtitle: 'مقالات وأدلة سفر محسنة للظهور في محركات البحث'
      },
      review: {
        icon: '⭐',
        title: isEdit ? 'تعديل تقييم العميل' : 'إضافة تقييم عميل جديد',
        subtitle: 'توثيق آراء وتجارب المسافرين في الصفحة الرئيسية'
      },
      faq: {
        icon: '❓',
        title: isEdit ? 'تعديل السؤال الشائع' : 'إضافة سؤال وجواب جديد',
        subtitle: 'إجابات واضحة لاستفسارات المسافرين حول الخدمات'
      },
      package: {
        icon: '📦',
        title: isEdit ? 'تعديل البرنامج السياحي' : 'إضافة برنامج سياحي جديد',
        subtitle: 'تحديد تفاصيل الرحلة، الليالي، والأسعار بالدينار الكويتي'
      },
      user: {
        icon: '👥',
        title: isEdit ? 'تعديل بيانات المستخدم الإداري' : 'إضافة مستخدم إداري جديد',
        subtitle: 'تحديد البريد والدور والصلاحيات ضمن نظام RBAC'
      },
      agent: {
        icon: '💼',
        title: isEdit ? 'تعديل بيانات الوكيل / العميل' : 'إضافة وكيل / عميل سياحي جديد',
        subtitle: 'التحكم في بيانات الشريك، الترخيص، نسبة الخصم المعتمدة ورصيد المحفظة'
      },
      pageSeo: {
        icon: '🌐',
        title: 'تعديل سيو الصفحة المخصص',
        subtitle: 'ضبط عنوان الميتا والوصف والكلمات المفتاحية للفهرسة'
      }
    }
    return map[activeDrawer.value] || { icon: '✨', title: 'إدارة البيانات', subtitle: '' }
  })

  const closeDrawer = () => {
    activeDrawer.value = null
    drawerTargetId.value = null
    drawerData.value = {}
  }

  return { activeDrawer, drawerMode, drawerTargetId, drawerData, drawerMeta, closeDrawer }
}
