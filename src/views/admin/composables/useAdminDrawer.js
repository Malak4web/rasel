import { ref, computed } from 'vue'
import { tr } from '../../../i18n'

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
        title: isEdit ? tr('تعديل بيانات الوجهة السياحية', 'Edit Destination') : tr('إضافة وجهة سياحية جديدة', 'Add New Destination'),
        subtitle: tr('التحكم في الوجهة المعروضة في الكتالوج والصورة والوصف', 'Manage the destination shown in the catalog, its image and description')
      },
      offer: {
        icon: '🏷️',
        title: isEdit ? tr('تعديل بيانات العرض الترويجي', 'Edit Promotional Offer') : tr('إضافة عرض ترويجي جديد', 'Add New Promotional Offer'),
        subtitle: tr('تحديد الأسعار المخفضة ونسب الخصم والشارات الترويجية', 'Set discounted prices, discount rates and promo badges')
      },
      blog: {
        icon: '✍️',
        title: isEdit ? tr('تعديل المقال السياحي', 'Edit Travel Article') : tr('كتابة ونشر مقال سياحي جديد', 'Write & Publish a New Travel Article'),
        subtitle: tr('مقالات وأدلة سفر محسنة للظهور في محركات البحث', 'Search-engine optimized travel articles and guides')
      },
      review: {
        icon: '⭐',
        title: isEdit ? tr('تعديل تقييم العميل', 'Edit Customer Review') : tr('إضافة تقييم عميل جديد', 'Add New Customer Review'),
        subtitle: tr('توثيق آراء وتجارب المسافرين في الصفحة الرئيسية', 'Showcase traveler feedback and experiences on the homepage')
      },
      faq: {
        icon: '❓',
        title: isEdit ? tr('تعديل السؤال الشائع', 'Edit FAQ') : tr('إضافة سؤال وجواب جديد', 'Add New Question & Answer'),
        subtitle: tr('إجابات واضحة لاستفسارات المسافرين حول الخدمات', 'Clear answers to traveler questions about our services')
      },
      package: {
        icon: '📦',
        title: isEdit ? tr('تعديل البرنامج السياحي', 'Edit Tour Package') : tr('إضافة برنامج سياحي جديد', 'Add New Tour Package'),
        subtitle: tr('تحديد تفاصيل الرحلة، الليالي، والأسعار بالدينار الكويتي', 'Set trip details, nights and prices in KWD')
      },
      user: {
        icon: '👥',
        title: isEdit ? tr('تعديل بيانات المستخدم الإداري', 'Edit Admin User') : tr('إضافة مستخدم إداري جديد', 'Add New Admin User'),
        subtitle: tr('تحديد البريد والدور والصلاحيات ضمن نظام RBAC', 'Set email, role and permissions within the RBAC system')
      },
      role: {
        icon: '🛡️',
        title: isEdit ? tr('تعديل الدور والصلاحيات', 'Edit Role & Permissions') : tr('إنشاء دور / صلاحية جديدة', 'Create New Role & Permissions'),
        subtitle: tr('تحديد الصلاحيات الدقيقة الممنوحة لهذا الدور داخل لوحة التحكم', 'Choose the exact permissions granted to this role across the dashboard')
      },
      agent: {
        icon: '💼',
        title: isEdit ? tr('تعديل بيانات الوكيل / العميل', 'Edit Agent / Client') : tr('إضافة وكيل / عميل سياحي جديد', 'Add New Agent / Travel Client'),
        subtitle: tr('التحكم في بيانات الشريك، الترخيص، نسبة الخصم المعتمدة ورصيد المحفظة', 'Manage partner details, license, approved discount rate and wallet balance')
      },
      tier: {
        icon: '🏅',
        title: isEdit ? tr('تعديل برنامج الاعتماد والنسبة', 'Edit Commission Tier Program') : tr('إضافة برنامج اعتماد ونسبة جديد', 'Add New Commission Tier Program'),
        subtitle: tr('إعداد فئة الشريك، النسبة الافتراضية، لون الشارة والوصف', 'Configure partner tier name, default commission rate, badge color and description')
      },
      pageSeo: {
        icon: '🌐',
        title: tr('تعديل سيو الصفحة المخصص', 'Edit Custom Page SEO'),
        subtitle: tr('ضبط عنوان الميتا والوصف والكلمات المفتاحية للفهرسة', 'Set the meta title, description and keywords for indexing')
      }
    }
    return map[activeDrawer.value] || { icon: '✨', title: tr('إدارة البيانات', 'Data Management'), subtitle: '' }
  })

  const closeDrawer = () => {
    activeDrawer.value = null
    drawerTargetId.value = null
    drawerData.value = {}
  }

  return { activeDrawer, drawerMode, drawerTargetId, drawerData, drawerMeta, closeDrawer }
}
