import { defineStore } from 'pinia'
import { ref } from 'vue'
import { destinationsData as initialDestinations } from '../data/travelData.js'
import { getStored, setStored, onSync } from '../utils/syncStorage.js'
import { destinationsApi } from '../services/api.js'

export const useDestinationsStore = defineStore('destinations', () => {
  const destinations = ref(getStored('raseel_destinations', initialDestinations))
  const loading = ref(false)

  onSync('raseel_destinations', (newList) => {
    if (Array.isArray(newList)) {
      destinations.value = newList
    }
  })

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

  // Live API: Fetch destinations from GET /api/v1/destinations
  const fetchDestinations = async () => {
    loading.value = true
    try {
      const res = await destinationsApi.getAll()
      const list = res.data?.data || res.data
      if (Array.isArray(list) && list.length > 0) {
        destinations.value = list
        setStored('raseel_destinations', list)
      }
      return destinations.value
    } catch (err) {
      console.warn('Could not fetch destinations from API, using cached data:', err.message)
      return destinations.value
    } finally {
      loading.value = false
    }
  }

  // Live API: Create destination via POST /api/v1/admin/destinations
  const addDestination = async (newDest) => {
    const payload = prepareDestinationPayload(newDest)
    try {
      const res = await destinationsApi.create(payload)
      const created = res.data?.data || res.data
      if (created) {
        destinations.value.unshift(created)
        setStored('raseel_destinations', destinations.value)
        return created
      }
    } catch (err) {
      console.warn('API destination creation failed, using local fallback:', err.message)
    }

    const item = {
      id: `dest-${Date.now()}`,
      packagesCount: 1,
      count: 1,
      popular: true,
      image: newDest.image || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
      ...newDest
    }
    destinations.value.unshift(item)
    setStored('raseel_destinations', destinations.value)
    return item
  }

  // Live API: Update destination via PUT /api/v1/admin/destinations/{id}
  const updateDestination = async (id, fields) => {
    const idx = destinations.value.findIndex(d => String(d.id) === String(id) || d.slug === id)
    const existing = idx !== -1 ? destinations.value[idx] : {}
    const merged = { ...existing, ...fields }
    const payload = prepareDestinationPayload(merged)

    try {
      const res = await destinationsApi.update(id, payload)
      const updated = res.data?.data || res.data
      if (updated && idx !== -1) {
        destinations.value[idx] = updated
        setStored('raseel_destinations', destinations.value)
        return updated
      }
    } catch (err) {
      console.warn('API destination update failed, updating local state:', err.message)
    }

    if (idx !== -1) {
      destinations.value[idx] = merged
      setStored('raseel_destinations', destinations.value)
      return destinations.value[idx]
    }
    return null
  }

  // Live API: Delete destination via DELETE /api/v1/admin/destinations/{id}
  const deleteDestination = async (id) => {
    try {
      await destinationsApi.delete(id)
    } catch (err) {
      console.warn('API destination deletion failed, updating local state:', err.message)
    }

    const idx = destinations.value.findIndex(d => String(d.id) === String(id) || d.slug === id)
    if (idx !== -1) {
      destinations.value.splice(idx, 1)
      setStored('raseel_destinations', destinations.value)
      return true
    }
    return false
  }

  const togglePopular = async (id) => {
    const item = destinations.value.find(d => String(d.id) === String(id) || d.slug === id)
    if (item) {
      item.popular = !item.popular
      setStored('raseel_destinations', destinations.value)
      try {
        await destinationsApi.update(id, { is_featured: item.popular })
      } catch (e) {}
    }
  }

  return {
    destinations,
    loading,
    fetchDestinations,
    addDestination,
    updateDestination,
    deleteDestination,
    togglePopular
  }
})
