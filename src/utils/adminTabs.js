// Admin dashboard tab -> permission it needs. Permissions come from the server
// (GET /auth/me "permissions", defined in backend/config/permissions.php), so the
// dashboard shows exactly what the API will allow.
export const TAB_PERMISSIONS = {
  analytics: 'analytics.view',
  bookings: 'bookings.view',
  b2b: 'b2b.manage',
  packages: 'packages.view',
  destinations: 'destinations.manage',
  offers: 'offers.manage',
  blog: 'blog.manage',
  reviews: 'reviews.manage',
  faq: 'faq.manage',
  seo: 'seo.manage',
  users: 'users.manage'
}

export const TAB_ORDER = Object.keys(TAB_PERMISSIONS)

// `can` is authStore.can; an unknown role gets no tabs (never a super_admin fallback).
export const allowedTabsFor = (can) => TAB_ORDER.filter(tab => can(TAB_PERMISSIONS[tab]))
