import { provide, inject } from 'vue'
import { useAdminStores } from './composables/useAdminStores'
import { useAdminFeedback } from './composables/useAdminFeedback'
import { useAdminShell } from './composables/useAdminShell'
import { useAdminBookings } from './composables/useAdminBookings'
import { useAdminB2B } from './composables/useAdminB2B'
import { useAdminUsers } from './composables/useAdminUsers'
import { useAdminSeo } from './composables/useAdminSeo'
import { useAdminDrawer } from './composables/useAdminDrawer'
import { useAgentDrawer } from './composables/drawers/agentDrawer'
import { useTierDrawer } from './composables/drawers/tierDrawer'
import { useDestinationDrawer } from './composables/drawers/destinationDrawer'
import { useOfferDrawer } from './composables/drawers/offerDrawer'
import { useBlogDrawer } from './composables/drawers/blogDrawer'
import { useReviewDrawer } from './composables/drawers/reviewDrawer'
import { useFaqDrawer } from './composables/drawers/faqDrawer'
import { usePackageDrawer } from './composables/drawers/packageDrawer'
import { useUserDrawer } from './composables/drawers/userDrawer'
import { useRoleDrawer } from './composables/drawers/roleDrawer'
import { usePageSeoDrawer } from './composables/drawers/pageSeoDrawer'
import { useAdminDrawerSubmit } from './composables/useAdminDrawerSubmit'

const ADMIN_CONTEXT = Symbol('admin-dashboard')

// Builds the admin dashboard state once (in AdminDashboardView) and shares it with every tab,
// editor and modal component. Later parts may use earlier ones; the few that need a later
// part read it lazily from ctx.
export function createAdminContext() {
  const ctx = {}
  Object.assign(ctx, useAdminStores())
  Object.assign(ctx, useAdminFeedback(ctx))
  Object.assign(ctx, useAdminShell(ctx))
  Object.assign(ctx, useAdminBookings(ctx))
  Object.assign(ctx, useAdminB2B(ctx))
  Object.assign(ctx, useAdminUsers(ctx))
  Object.assign(ctx, useAdminSeo(ctx))
  Object.assign(ctx, useAdminDrawer(ctx))
  Object.assign(ctx, useAgentDrawer(ctx))
  Object.assign(ctx, useTierDrawer(ctx))
  Object.assign(ctx, useDestinationDrawer(ctx))
  Object.assign(ctx, useOfferDrawer(ctx))
  Object.assign(ctx, useBlogDrawer(ctx))
  Object.assign(ctx, useReviewDrawer(ctx))
  Object.assign(ctx, useFaqDrawer(ctx))
  Object.assign(ctx, usePackageDrawer(ctx))
  Object.assign(ctx, useUserDrawer(ctx))
  Object.assign(ctx, useRoleDrawer(ctx))
  Object.assign(ctx, usePageSeoDrawer(ctx))
  Object.assign(ctx, useAdminDrawerSubmit(ctx))
  provide(ADMIN_CONTEXT, ctx)
  return ctx
}

export function useAdmin() {
  const ctx = inject(ADMIN_CONTEXT, null)
  if (!ctx) throw new Error('useAdmin() must be used inside AdminDashboardView')
  return ctx
}
