import { defineStore } from 'pinia'
import { ref } from 'vue'
import { packagesData as initialPackages } from '../data/travelData.js'
import { getStored, setStored, onSync } from '../utils/syncStorage.js'
import { packagesApi } from '../services/api.js'

export const usePackagesStore = defineStore('packages', () => {
  // Load packages, initialized from syncStorage or travelData
  const packages = ref(getStored('raseel_packages', initialPackages))
  const loading = ref(false)

  // Cross-tab synchronization
  onSync('raseel_packages', (newList) => {
    if (Array.isArray(newList)) {
      packages.value = newList
    }
  })

  // Normalize / Prepare payload for Laravel API validation
  const preparePackagePayload = (data) => {
    const titleAr = data.titleAr || data.title?.ar || (typeof data.title === 'string' ? data.title : '')
    const titleEn = data.titleEn || data.title?.en || titleAr
    const durationDays = Number(data.durationDays || data.duration?.days) || 5
    const durationNights = Number(data.durationNights || data.duration?.nights) || Math.max(1, durationDays - 1)
    const priceKWD = Number(data.priceKWD || data.price?.kwd) || 150
    const priceUSD = Number(data.priceUSD || data.price?.usd) || Math.round(priceKWD * 3.3)
    const priceEGP = Number(data.priceEGP || data.price?.egp) || Math.round(priceKWD * 155)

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
      b2b_discount_percent: Number(data.b2bDiscountPercent || data.b2b_discount_percent) || 15,
      rating: Number(data.rating) || 5.0,
      reviews_count: Number(data.reviewsCount || data.reviews_count) || 1,
      badge_ar: data.badgeAr || data.badge?.ar || 'مميز',
      badge_en: data.badgeEn || data.badge?.en || 'Featured',
      featured: data.featured !== undefined ? Boolean(data.featured) : true,
      cover_image: data.coverImage || data.cover_image || 'https://images.unsplash.com/photo-1544885935-98dd03b09034?auto=format&fit=crop&w=1200&q=80',
      gallery: Array.isArray(data.gallery) && data.gallery.length > 0 ? data.gallery : [data.coverImage || 'https://images.unsplash.com/photo-1544885935-98dd03b09034?auto=format&fit=crop&w=1200&q=80'],
      overview_ar: data.overviewAr || data.overview?.ar || '',
      overview_en: data.overviewEn || data.overview?.en || '',
      included: data.included || { ar: data.includedAr || [], en: data.includedAr || [] },
      excluded: data.excluded || { ar: data.excludedAr || [], en: data.excludedAr || [] },
      itinerary
    }
  }

  // Live API: Fetch packages from GET /api/v1/packages
  const fetchPackages = async () => {
    loading.value = true
    try {
      const res = await packagesApi.getAll()
      const list = res.data?.data || res.data
      if (Array.isArray(list) && list.length > 0) {
        packages.value = list
        setStored('raseel_packages', list)
      }
      return packages.value
    } catch (err) {
      console.warn('Could not fetch packages from API, using cached data:', err.message)
      return packages.value
    } finally {
      loading.value = false
    }
  }

  const getPackageBySlug = (slug) => {
    return packages.value.find(p => p.slug === slug || String(p.id) === String(slug))
  }

  // Live API: Create package via POST /api/v1/admin/packages
  const createPackage = async (newPkg) => {
    const payload = preparePackagePayload(newPkg)
    try {
      const res = await packagesApi.create(payload)
      const created = res.data?.data || res.data
      if (created) {
        packages.value.unshift(created)
        setStored('raseel_packages', packages.value)
        return created
      }
    } catch (err) {
      console.warn('API package creation failed, applying local optimistic state:', err.message)
    }

    // Local fallback creation
    const localPkg = {
      id: `pkg-${Date.now()}`,
      slug: newPkg.slug || `pkg-${Date.now()}`,
      ...newPkg
    }
    packages.value.unshift(localPkg)
    setStored('raseel_packages', packages.value)
    return localPkg
  }

  // Alias addPackage -> createPackage for existing callers
  const addPackage = createPackage

  // Live API: Update package via PUT /api/v1/admin/packages/{id}
  const updatePackage = async (id, updatedFields) => {
    const idx = packages.value.findIndex(p => String(p.id) === String(id) || p.slug === id)
    const existing = idx !== -1 ? packages.value[idx] : {}
    const merged = { ...existing, ...updatedFields }
    const payload = preparePackagePayload(merged)

    try {
      const res = await packagesApi.update(id, payload)
      const updated = res.data?.data || res.data
      if (updated && idx !== -1) {
        packages.value[idx] = updated
        setStored('raseel_packages', packages.value)
        return updated
      }
    } catch (err) {
      console.warn('API package update failed, updating local state:', err.message)
    }

    if (idx !== -1) {
      packages.value[idx] = merged
      setStored('raseel_packages', packages.value)
      return packages.value[idx]
    }
    return null
  }

  // Live API: Delete package via DELETE /api/v1/admin/packages/{id}
  const deletePackage = async (id) => {
    try {
      await packagesApi.delete(id)
    } catch (err) {
      console.warn('API package deletion failed, updating local state:', err.message)
    }

    const idx = packages.value.findIndex(p => String(p.id) === String(id) || p.slug === id)
    if (idx !== -1) {
      packages.value.splice(idx, 1)
      setStored('raseel_packages', packages.value)
      return true
    }
    return false
  }

  const toggleFeatured = async (id) => {
    const pkg = packages.value.find(p => String(p.id) === String(id) || p.slug === id)
    if (pkg) {
      const newFeatured = !pkg.featured
      pkg.featured = newFeatured
      setStored('raseel_packages', packages.value)
      try {
        await packagesApi.update(id, { featured: newFeatured })
      } catch (e) {}
    }
  }

  return {
    packages,
    loading,
    fetchPackages,
    getPackageBySlug,
    createPackage,
    addPackage,
    updatePackage,
    deletePackage,
    toggleFeatured
  }
})
