// Admin dashboard: submit (split out of AdminDashboardView.vue)
export function useAdminDrawerSubmit(ctx) {
  const { activeDrawer, drawerData, closeDrawer, saveAgent, saveDestination, saveOffer, saveBlog, saveReview, saveFaq, savePackage, saveUser, savePageSeo } = ctx

  // Each drawer type saves through its own saver (see ./drawers); the drawer closes only on success
  const savers = {
    agent: saveAgent,
    destination: saveDestination,
    offer: saveOffer,
    blog: saveBlog,
    review: saveReview,
    faq: saveFaq,
    package: savePackage,
    user: saveUser,
    pageSeo: savePageSeo
  }

  const submitActiveDrawer = async () => {
    const save = savers[activeDrawer.value]
    if (save && await save(drawerData.value)) closeDrawer()
  }

  return { submitActiveDrawer }
}
