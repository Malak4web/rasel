import { ref } from 'vue'
import { tr } from '../../../../i18n'

// Admin dashboard: package (split out of AdminDashboardView.vue)
export function usePackageDrawer(ctx) {
  const { packagesStore, destStore, notifyStore, activeDrawer, drawerMode, drawerTargetId, drawerData } = ctx

  // 6. Package Drawer & Comprehensive Package Controls
  const packageSubTab = ref('basic')

  const autoCalculateCurrencies = () => {
    const kwd = Number(drawerData.value.priceKWD) || 0
    drawerData.value.priceUSD = Math.round(kwd * 3.3)
    drawerData.value.priceEGP = Math.round(kwd * 155)
  }

  const addGalleryPhoto = () => {
    if (!drawerData.value.newGalleryUrl || !drawerData.value.newGalleryUrl.trim()) return
    if (!Array.isArray(drawerData.value.gallery)) drawerData.value.gallery = []
    drawerData.value.gallery.push(drawerData.value.newGalleryUrl.trim())
    drawerData.value.newGalleryUrl = ''
  }

  const removeGalleryPhoto = (idx) => {
    if (Array.isArray(drawerData.value.gallery)) {
      drawerData.value.gallery.splice(idx, 1)
    }
  }

  const addIncludedItem = () => {
    if (!drawerData.value.newIncludedItem || !drawerData.value.newIncludedItem.trim()) return
    if (!Array.isArray(drawerData.value.includedAr)) drawerData.value.includedAr = []
    if (!Array.isArray(drawerData.value.includedEn)) drawerData.value.includedEn = []
    const text = drawerData.value.newIncludedItem.trim()
    drawerData.value.includedAr.push(text)
    drawerData.value.includedEn.push(drawerData.value.newIncludedItemEn?.trim() || text)
    drawerData.value.newIncludedItem = ''
    drawerData.value.newIncludedItemEn = ''
  }

  const removeIncludedItem = (idx) => {
    if (Array.isArray(drawerData.value.includedAr)) {
      drawerData.value.includedAr.splice(idx, 1)
    }
    if (Array.isArray(drawerData.value.includedEn)) {
      drawerData.value.includedEn.splice(idx, 1)
    }
  }

  const addExcludedItem = () => {
    if (!drawerData.value.newExcludedItem || !drawerData.value.newExcludedItem.trim()) return
    if (!Array.isArray(drawerData.value.excludedAr)) drawerData.value.excludedAr = []
    if (!Array.isArray(drawerData.value.excludedEn)) drawerData.value.excludedEn = []
    const text = drawerData.value.newExcludedItem.trim()
    drawerData.value.excludedAr.push(text)
    drawerData.value.excludedEn.push(drawerData.value.newExcludedItemEn?.trim() || text)
    drawerData.value.newExcludedItem = ''
    drawerData.value.newExcludedItemEn = ''
  }

  const removeExcludedItem = (idx) => {
    if (Array.isArray(drawerData.value.excludedAr)) {
      drawerData.value.excludedAr.splice(idx, 1)
    }
    if (Array.isArray(drawerData.value.excludedEn)) {
      drawerData.value.excludedEn.splice(idx, 1)
    }
  }

  const addItineraryDay = () => {
    if (!Array.isArray(drawerData.value.itinerary)) drawerData.value.itinerary = []
    const nextDay = drawerData.value.itinerary.length + 1
    drawerData.value.itinerary.push({
      day: nextDay,
      titleAr: `اليوم ${nextDay}: جولة وأنشطة سياحية`,
      titleEn: `Day ${nextDay}: Tours & Activities`,
      descAr: 'برنامج سياحي مميز وزيارة لأبرز المعالم وقضاء وقت حر ممتع.',
      descEn: 'Full guided excursion to popular sights with leisure time.'
    })
  }

  const removeItineraryDay = (idx) => {
    if (Array.isArray(drawerData.value.itinerary)) {
      drawerData.value.itinerary.splice(idx, 1)
      drawerData.value.itinerary.forEach((item, i) => {
        item.day = i + 1
      })
    }
  }

  const openPackageDrawer = (pkg = null) => {
    packageSubTab.value = 'basic'
    if (pkg) {
      drawerMode.value = 'edit'
      drawerTargetId.value = pkg.id

      // Extract included (never fabricate sample items when editing an existing package)
      let incList = []
      if (Array.isArray(pkg.included?.ar)) incList = [...pkg.included.ar]
      else if (Array.isArray(pkg.included)) incList = [...pkg.included]
      else if (pkg.included && typeof pkg.included === 'object') {
        incList = Array.isArray(pkg.included['ar']) ? [...pkg.included['ar']] : []
      }

      // Extract excluded
      let excList = []
      if (Array.isArray(pkg.excluded?.ar)) excList = [...pkg.excluded.ar]
      else if (Array.isArray(pkg.excluded)) excList = [...pkg.excluded]
      else if (pkg.excluded && typeof pkg.excluded === 'object') {
        excList = Array.isArray(pkg.excluded['ar']) ? [...pkg.excluded['ar']] : []
      }

      // Extract itinerary
      let itinList = []
      if (Array.isArray(pkg.itinerary) && pkg.itinerary.length > 0) {
        itinList = pkg.itinerary.map(item => ({
          day: item.day,
          titleAr: item.title?.ar || (typeof item.title === 'string' ? item.title : `اليوم ${item.day}`),
          titleEn: item.title?.en || `Day ${item.day}`,
          descAr: item.description?.ar || item.desc?.ar || (typeof item.description === 'string' ? item.description : (typeof item.desc === 'string' ? item.desc : '')),
          descEn: item.description?.en || item.desc?.en || ''
        }))
      }

      // Extract gallery
      let galList = []
      if (Array.isArray(pkg.gallery)) galList = [...pkg.gallery]
      else if (pkg.coverImage) galList = [pkg.coverImage]

      drawerData.value = {
        // Existing English texts: kept when only the Arabic fields are edited (FE-09)
        en: { included: Array.isArray(pkg.included?.en) ? [...pkg.included.en] : null, excluded: Array.isArray(pkg.excluded?.en) ? [...pkg.excluded.en] : null },
        titleAr: pkg.title?.ar || (typeof pkg.title === 'string' ? pkg.title : ''),
        titleEn: pkg.title?.en || '',
        destination: pkg.destinationName?.ar || (typeof pkg.destinationName === 'string' ? pkg.destinationName : ''),
        destinationEn: pkg.destinationName?.en || '',
        destinationId: pkg.destinationId || '',
        durationDays: pkg.durationDays ?? 5,
        durationNights: pkg.durationNights ?? Math.max(0, (pkg.durationDays ?? 5) - 1),
        priceKWD: pkg.priceKWD ?? 145,
        priceUSD: pkg.priceUSD ?? Math.round((pkg.priceKWD ?? 145) * 3.3),
        priceEGP: pkg.priceEGP ?? Math.round((pkg.priceKWD ?? 145) * 155),
        b2bDiscountPercent: pkg.b2bDiscountPercent ?? 15,
        rating: pkg.rating ?? 5.0,
        reviewsCount: pkg.reviewsCount ?? 0,
        badgeAr: pkg.badge?.ar || (typeof pkg.badge === 'string' ? pkg.badge : 'الأكثر طلباً'),
        badgeEn: pkg.badge?.en || 'Popular',
        featured: pkg.featured !== undefined ? pkg.featured : true,
        coverImage: pkg.coverImage || 'https://images.unsplash.com/photo-1544885935-98dd03b09034?auto=format&fit=crop&w=1200&q=80',
        gallery: galList,
        newGalleryUrl: '',
        overviewAr: pkg.overview?.ar || (typeof pkg.overview === 'string' ? pkg.overview : ''),
        overviewEn: pkg.overview?.en || '',
        includedAr: incList,
        includedEn: Array.isArray(pkg.included?.en) ? [...pkg.included.en] : [...incList],
        newIncludedItem: '',
        newIncludedItemEn: '',
        excludedAr: excList,
        excludedEn: Array.isArray(pkg.excluded?.en) ? [...pkg.excluded.en] : [...excList],
        newExcludedItem: '',
        newExcludedItemEn: '',
        itinerary: itinList
      }
    } else {
      drawerMode.value = 'add'
      drawerTargetId.value = null
      drawerData.value = {
        en: {},
        titleAr: '',
        titleEn: '',
        destination: 'مصر - شرم الشيخ',
        destinationEn: 'Egypt - Sharm El Sheikh',
        destinationId: destStore.destinations[0]?.id ?? '',
        durationDays: 5,
        durationNights: 4,
        priceKWD: 150,
        priceUSD: 495,
        priceEGP: 23250,
        b2bDiscountPercent: 15,
        rating: 5.0,
        reviewsCount: 1,
        badgeAr: 'عرض حصري',
        badgeEn: 'Exclusive',
        featured: true,
        coverImage: 'https://images.unsplash.com/photo-1544885935-98dd03b09034?auto=format&fit=crop&w=1200&q=80',
        gallery: [
          'https://images.unsplash.com/photo-1544885935-98dd03b09034?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=800&q=80'
        ],
        newGalleryUrl: '',
        overviewAr: 'برنامج سياحي فاخر مصمم خصيصاً للمسافر الكويتي والخليجي مع أرقى المنتجعات والخدمات.',
        overviewEn: 'A luxury travel itinerary tailored for Gulf travelers with premium resorts and services.',
        includedAr: [
          'إقامة 4 ليالي في منتجع 5 نجوم شامل الوجبات والمشروبات',
          'استقبال وتوديع خاص VIP من وإلى المطار بسيارات فارهة',
          'جولات وأنشطة سياحية ممتعة مع مرشد محلي خاص',
          'دعم ومتابعة على مدار الساعة 24/7 طوال الرحلة'
        ],
        includedEn: [
          '4 nights at a 5-star resort with meals and drinks',
          'Private VIP airport pickup and drop-off',
          'Guided sightseeing tours with a local guide',
          '24/7 traveler support throughout the trip'
        ],
        newIncludedItem: '',
        newIncludedItemEn: '',
        excludedAr: [
          'تذاكر الطيران الدولي (يمكن إضافتها عند الحجز حسب الرغبة)',
          'المصاريف الشخصية والأنشطة الاختيارية غير المذكورة'
        ],
        excludedEn: [
          'International flights (available upon request)',
          'Personal expenses and optional activities not listed'
        ],
        newExcludedItem: '',
        newExcludedItemEn: '',
        itinerary: [
          {
            day: 1,
            titleAr: 'الوصول والاستقبال في الفندق',
            titleEn: 'Arrival & Hotel Check-in',
            descAr: 'الوصول للمطار واستقبال VIP بسيارة خاصة، الانتقال للمنتجع واستلام الغرف وقضاء وقت حر.',
            descEn: 'Airport arrival, VIP private transfer, hotel check-in and free evening.'
          },
          {
            day: 2,
            titleAr: 'جولة المعالم والأنشطة الرئيسية',
            titleEn: 'City Highlights & Sightseeing',
            descAr: 'جولة سياحية ممتعة لزيارة أهم المعالم والاستمتاع بوجبة غداء مميزة في أرقى المطاعم.',
            descEn: 'Full guided tour of prominent attractions with luxury dining.'
          }
        ]
      }
    }
    activeDrawer.value = 'package'
  }

  // Saves the package drawer; returns false to keep the drawer open (validation or server error)
  const savePackage = async (d) => {
    if (!d.titleAr) {
      notifyStore.notify(tr('يرجى كتابة عنوان البرنامج السياحي للمتابعة', 'Please enter the tour package title to continue'), 'warning', 3500, tr('حقل مطلوب', 'Required Field'))
      return false
    }
    // The package must point at an existing destination (picked from the list, never guessed from text)
    const matchedDest = destStore.destinations.find(dst => String(dst.id) === String(d.destinationId))
    if (!matchedDest) {
      notifyStore.notify(tr('اختر الوجهة السياحية من القائمة للمتابعة', 'Choose the destination from the list to continue'), 'warning', 3500, tr('حقل مطلوب', 'Required Field'))
      return false
    }
    const targetDestId = matchedDest.id

    const daysCount = Number(d.durationDays ?? 5)
    const nightsCount = Number(d.durationNights ?? Math.max(0, daysCount - 1))
    const priceKWD = Number(d.priceKWD ?? 150)
    const priceUSD = Number(d.priceUSD ?? Math.round(priceKWD * 3.3))
    const priceEGP = Number(d.priceEGP ?? Math.round(priceKWD * 155))

    const payload = {
      title: { ar: d.titleAr, en: d.titleEn || d.titleAr },
      destinationName: matchedDest.name,
      destinationId: targetDestId,
      durationDays: daysCount,
      durationNights: nightsCount,
      priceKWD,
      priceUSD,
      priceEGP,
      b2bDiscountPercent: Number(d.b2bDiscountPercent ?? 15),
      rating: Number(d.rating ?? 5.0),
      reviewsCount: Number(d.reviewsCount ?? 0),
      badge: { ar: d.badgeAr || 'مميز', en: d.badgeEn || d.badgeAr || 'Featured' },
      featured: d.featured !== undefined ? d.featured : true,
      coverImage: d.coverImage || 'https://images.unsplash.com/photo-1544885935-98dd03b09034?auto=format&fit=crop&w=1200&q=80',
      gallery: Array.isArray(d.gallery) && d.gallery.length > 0 ? d.gallery : [d.coverImage],
      overview: { ar: d.overviewAr, en: d.overviewEn || d.overviewAr },
      included: {
        ar: Array.isArray(d.includedAr) ? d.includedAr : [],
        en: Array.isArray(d.includedEn) && d.includedEn.length > 0 ? d.includedEn : (Array.isArray(d.includedAr) ? d.includedAr : [])
      },
      excluded: {
        ar: Array.isArray(d.excludedAr) ? d.excludedAr : [],
        en: Array.isArray(d.excludedEn) && d.excludedEn.length > 0 ? d.excludedEn : (Array.isArray(d.excludedAr) ? d.excludedAr : [])
      },
      itinerary: Array.isArray(d.itinerary) ? d.itinerary.map((item, idx) => ({
        day: item.day || idx + 1,
        title: { ar: item.titleAr, en: item.titleEn || item.titleAr },
        description: { ar: item.descAr, en: item.descEn || item.descAr },
        desc: { ar: item.descAr, en: item.descEn || item.descAr }
      })) : []
    }

    if (drawerMode.value === 'edit') {
      const saved = await packagesStore.updatePackage(drawerTargetId.value, payload)
      if (!saved.success) {
        notifyStore.notify(saved.message, 'error', 5000, tr('البرامج السياحية', 'Tour Packages'))
        return false
      }
      notifyStore.notify(tr(`تم تحديث البرنامج السياحي بكافة تفاصيله بنجاح`, `Tour package and all its details updated successfully`), 'success', 3500, tr('البرامج السياحية', 'Tour Packages'))
    } else {
      const saved = await packagesStore.addPackage(payload)
      if (!saved.success) {
        notifyStore.notify(saved.message, 'error', 5000, tr('البرامج السياحية', 'Tour Packages'))
        return false
      }
      notifyStore.notify(tr(`تم نشر البرنامج السياحي الجديد مع كامل خط السير والمميزات`, `New tour package published with its full itinerary and highlights`), 'success', 3500, tr('البرامج السياحية', 'Tour Packages'))
    }
    return true
  }

  return { packageSubTab, autoCalculateCurrencies, addGalleryPhoto, removeGalleryPhoto, addIncludedItem, removeIncludedItem, addExcludedItem, removeExcludedItem, addItineraryDay, removeItineraryDay, openPackageDrawer, savePackage }
}
