import { useRoute, useRouter } from 'vue-router'
import { useLanguageStore } from '../../../stores/languageStore'
import { useAnalyticsStore } from '../../../stores/analyticsStore'
import { useB2BStore } from '../../../stores/b2bStore'
import { useBookingStore } from '../../../stores/bookingStore'
import { usePackagesStore } from '../../../stores/packagesStore'
import { useDestinationsStore } from '../../../stores/destinationsStore'
import { useOffersStore } from '../../../stores/offersStore'
import { useBlogStore } from '../../../stores/blogStore'
import { useReviewsStore } from '../../../stores/reviewsStore'
import { useFaqStore } from '../../../stores/faqStore'
import { useSeoStore } from '../../../stores/seoStore'
import { useAuthStore } from '../../../stores/authStore'
import { useNotificationStore } from '../../../stores/notificationStore'
import { formatKwd } from '../../../utils/pricing'
import { bookingStatusLabel, agentStatusLabel } from '../../../utils/statuses'

// Stores, router and display helpers every admin tab and editor can use
export function useAdminStores() {
  const langStore = useLanguageStore()
  const analyticsStore = useAnalyticsStore()
  const b2bStore = useB2BStore()
  const bookingStore = useBookingStore()
  const packagesStore = usePackagesStore()
  const destStore = useDestinationsStore()
  const offersStore = useOffersStore()
  const blogStore = useBlogStore()
  const reviewsStore = useReviewsStore()
  const faqStore = useFaqStore()
  const seoStore = useSeoStore()
  const authStore = useAuthStore()
  const notifyStore = useNotificationStore()
  const route = useRoute()
  const router = useRouter()

  return { langStore, analyticsStore, b2bStore, bookingStore, packagesStore, destStore, offersStore, blogStore, reviewsStore, faqStore, seoStore, authStore, notifyStore, route, router, formatKwd, bookingStatusLabel, agentStatusLabel }
}
