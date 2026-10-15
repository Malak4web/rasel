import { defineStore } from 'pinia'
import { destinationsApi } from '../services/api.js'
import { useResource } from './helpers/resource.js'
import { tr } from '../i18n'

// Destinations come from the API only (no bundled sample data, no localStorage copy).
export const useDestinationsStore = defineStore('destinations', () => {
  const prepareDestinationPayload = (newDest) => {
    const nameAr = newDest.nameAr || newDest.name?.ar || (typeof newDest.name === 'string' ? newDest.name : '')
    const nameEn = newDest.nameEn || newDest.name?.en || nameAr
    const countryAr = newDest.countryAr || newDest.country?.ar || (typeof newDest.country === 'string' ? newDest.country : 'الكويت')
    const countryEn = newDest.countryEn || newDest.country?.en || countryAr
    const descAr = newDest.descriptionAr || newDest.description?.ar || (typeof newDest.description === 'string' ? newDest.description : '')
    const descEn = newDest.descriptionEn || newDest.description?.en || descAr

    return {
      name_ar: nameAr,
      name_en: nameEn,
      country_ar: countryAr,
      country_en: countryEn,
      title_ar: newDest.title?.ar || `استكشف ${nameAr}`,
      title_en: newDest.title?.en || `Discover ${nameEn}`,
      cover_image: newDest.image || newDest.cover_image || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
      description_ar: descAr,
      description_en: descEn,
      is_featured: newDest.popular !== undefined ? Boolean(newDest.popular) : true,
      packages_count: Number(newDest.count || newDest.packagesCount) || 1
    }
  }

  const resource = useResource({
    api: destinationsApi,
    prepare: prepareDestinationPayload,
    labels: {
      fetch: { ar: 'تعذر تحميل الوجهات.', en: 'Could not load destinations.' },
      create: { ar: 'تعذر إضافة الوجهة.', en: 'Could not add the destination.' },
      update: { ar: 'تعذر تحديث الوجهة.', en: 'Could not update the destination.' },
      remove: { ar: 'تعذر حذف الوجهة.', en: 'Could not delete the destination.' }
    }
  })

  const togglePopular = async (id) => {
    const item = resource.find(id)
    if (!item) return { success: false, message: tr('الوجهة غير موجودة.', 'Destination not found.') }
    return resource.update(id, { popular: !item.popular })
  }

  return {
    destinations: resource.items,
    loading: resource.loading,
    loaded: resource.loaded,
    error: resource.error,
    fetchDestinations: resource.fetchAll,
    addDestination: resource.create,
    updateDestination: resource.update,
    deleteDestination: resource.remove,
    togglePopular
  }
})
