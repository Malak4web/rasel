import { ref } from 'vue'

// Admin dashboard: submit (split out of AdminDashboardView.vue)
export function useAdminDrawerSubmit(ctx) {
  const { activeDrawer, drawerData, closeDrawer, saveAgent, saveTier, saveDestination, saveOffer, saveBlog, saveReview, saveFaq, savePackage, saveUser, saveRole, savePageSeo } = ctx

  const drawerSubmitting = ref(false)

  // Each drawer type saves through its own saver (see ./drawers); the drawer closes only on success
  const savers = {
    agent: saveAgent,
    tier: saveTier,
    destination: saveDestination,
    offer: saveOffer,
    blog: saveBlog,
    review: saveReview,
    faq: saveFaq,
    package: savePackage,
    user: saveUser,
    role: saveRole,
    pageSeo: savePageSeo
  }

  const submitActiveDrawer = async () => {
    if (drawerSubmitting.value) return
    const save = savers[activeDrawer.value]
    if (!save) return
    drawerSubmitting.value = true
    try {
      if (await save(drawerData.value)) closeDrawer()
    } finally {
      drawerSubmitting.value = false
    }
  }

  return { drawerSubmitting, submitActiveDrawer }
}
