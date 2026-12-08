import { defineStore } from 'pinia'
import { packagesApi } from '../services/api.js'
import { useResource } from './helpers/resource.js'
import { tr } from '../i18n'

// Packages come from the API only (no bundled sample data, no localStorage copy).
export const usePackagesStore = defineStore('packages', () => {
  const preparePackagePayload = (data) => {
    const titleAr = data.titleAr || data.title?.ar || (typeof data.title === 'string' ? data.title : '')
    const titleEn = data.titleEn || data.title?.en || titleAr
    const durationDays = Number(data.durationDays ?? data.duration?.days ?? 5)
    const durationNights = Number(data.durationNights ?? data.duration?.nights ?? Math.max(0, durationDays - 1))
    const priceKWD = Number(data.priceKWD ?? data.price?.kwd ?? 150)
    const priceUSD = Number(data.priceUSD ?? data.price?.usd ?? Math.round(priceKWD * 3.3))
    const priceEGP = Number(data.priceEGP ?? data.price?.egp ?? Math.round(priceKWD * 155))

    let destId = data.destination_id || data.destinationId
    if (typeof destId === 'string' && !destId.match(/^\d+$/)) {
      const destMap = { egypt: 1, turkey: 2, uae: 3, georgia: 4, all: 1 }
      destId = destMap[destId.toLowerCase()] || 1
    } else {
      destId = Number(destId) || 1
    }

    const itinerary = (Array.isArray(data.itinerary) ? data.itinerary : []).map((item, idx) => ({
      day: item.day || idx + 1,
      title_ar: item.title_ar || item.titleAr || item.title?.ar || `اليوم ${item.day || idx + 1}`,
      title_en: item.title_en || item.titleEn || item.title?.en || `Day ${item.day || idx + 1}`,
      description_ar: item.description_ar || item.descAr || item.description?.ar || item.desc?.ar || '',
      description_en: item.description_en || item.descEn || item.description?.en || item.desc?.en || ''
    }))

    return {
      title_ar: titleAr,
      title_en: titleEn,
      slug: data.slug || undefined,
      destination_id: destId,
      duration_days: durationDays,
      duration_nights: durationNights,
      price_kwd: priceKWD,
      price_usd: priceUSD,
      price_egp: priceEGP,
      b2b_discount_percent: Number(data.b2bDiscountPercent ?? data.b2b_discount_percent ?? 15),
      rating: Number(data.rating ?? 5.0),
      reviews_count: Number(data.reviewsCount ?? data.reviews_count ?? 0),
      badge_ar: data.badgeAr || data.badge?.ar || 'مميز',
      badge_en: data.badgeEn || data.badge?.en || 'Featured',
      featured: data.featured !== undefined ? Boolean(data.featured) : true,
      cover_image: data.coverImage || data.cover_image || 'https://images.unsplash.com/photo-1544885935-98dd03b09034?auto=format&fit=crop&w=1200&q=80',
      gallery: Array.isArray(data.gallery) && data.gallery.length > 0 ? data.gallery : [data.coverImage || 'https://images.unsplash.com/photo-1544885935-98dd03b09034?auto=format&fit=crop&w=1200&q=80'],
      overview_ar: data.overviewAr || data.overview?.ar || '',
      overview_en: data.overviewEn || data.overview?.en || '',
      included: data.included || { ar: data.includedAr || [], en: data.includedEn || data.includedAr || [] },
      excluded: data.excluded || { ar: data.excludedAr || [], en: data.excludedEn || data.excludedAr || [] },
      itinerary
    }
  }

  const resource = useResource({
    api: packagesApi,
    prepare: preparePackagePayload,
    labels: {
      fetch: { ar: 'تعذر تحميل البرامج السياحية.', en: 'Could not load travel packages.' },
      create: { ar: 'تعذر إضافة البرنامج.', en: 'Could not add the package.' },
      update: { ar: 'تعذر تحديث البرنامج.', en: 'Could not update the package.' },
      remove: { ar: 'تعذر حذف البرنامج.', en: 'Could not delete the package.' }
    }
  })

  const toggleFeatured = async (id) => {
    const pkg = resource.find(id)
    if (!pkg) return { success: false, message: tr('البرنامج غير موجود.', 'Package not found.') }
    return resource.update(id, { featured: !pkg.featured })
  }

  return {
    packages: resource.items,
    loading: resource.loading,
    loaded: resource.loaded,
    error: resource.error,
    fetchPackages: resource.fetchAll,
    getPackageBySlug: resource.find,
    fetchPackageBySlug: resource.fetchOne,
    createPackage: resource.create,
    addPackage: resource.create,
    updatePackage: resource.update,
    deletePackage: resource.remove,
    toggleFeatured
  }
})
