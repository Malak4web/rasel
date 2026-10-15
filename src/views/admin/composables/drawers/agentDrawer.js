// Admin dashboard: agent (split out of AdminDashboardView.vue)
export function useAgentDrawer(ctx) {
  const { b2bStore, notifyStore, activeDrawer, drawerMode, drawerTargetId, drawerData } = ctx

  // 0. Agent Drawer
  const openAgentDrawer = (agent = null) => {
    if (agent) {
      drawerMode.value = 'edit'
      drawerTargetId.value = agent.id
      drawerData.value = {
        companyName: agent.companyName || '',
        contactPerson: agent.contactPerson || '',
        phone: agent.phone || '',
        email: agent.email || '',
        country: agent.country || 'الكويت',
        city: agent.city || 'مدينة الكويت',
        licenseNumber: agent.licenseNumber || '',
        crNumber: agent.crNumber || '',
        tier: agent.tier || 'Gold Partner',
        commissionRate: agent.commissionRate || 15,
        walletBalanceKWD: agent.walletBalanceKWD || 0,
        status: agent.status || 'approved'
      }
    } else {
      drawerMode.value = 'add'
      drawerTargetId.value = null
      drawerData.value = {
        companyName: '',
        contactPerson: '',
        phone: '+965 ',
        email: '',
        country: 'الكويت',
        city: 'مدينة الكويت',
        licenseNumber: 'TR-KW-' + Math.floor(10000 + Math.random() * 90000),
        crNumber: 'CR-' + Math.floor(100000 + Math.random() * 900000),
        tier: 'Gold Partner',
        commissionRate: 15,
        walletBalanceKWD: 500,
        status: 'approved'
      }
    }
    activeDrawer.value = 'agent'
  }

  // Saves the agent drawer; returns false to keep the drawer open (validation or server error)
  const saveAgent = async (d) => {
    if (!d.companyName || !d.contactPerson) {
      notifyStore.notify('يرجى إدخال اسم الشركة واسم الشخص المسؤول', 'warning', 3500, 'حقل مطلوب')
      return false
    }
    if (drawerMode.value === 'edit') {
      const updated = await b2bStore.updateAgent(drawerTargetId.value, {
        companyName: d.companyName,
        contactPerson: d.contactPerson,
        phone: d.phone,
        email: d.email,
        country: d.country,
        city: d.city,
        licenseNumber: d.licenseNumber,
        crNumber: d.crNumber,
        tier: d.tier,
        commissionRate: Number(d.commissionRate) || 15,
        status: d.status
      })
      if (!updated.success) {
        notifyStore.notify(updated.message, 'error', 5000, 'إدارة الوكلاء والعملاء')
        return false
      }
      notifyStore.notify(`تم تحديث بيانات الوكيل (${d.companyName}) والنسبة المخصصة له بنجاح`, 'success', 3500, 'إدارة الوكلاء والعملاء')
    } else {
      const created = await b2bStore.addAgent({
        companyName: d.companyName,
        contactPerson: d.contactPerson,
        phone: d.phone,
        email: d.email,
        country: d.country,
        city: d.city,
        licenseNumber: d.licenseNumber,
        crNumber: d.crNumber,
        tier: d.tier,
        commissionRate: Number(d.commissionRate) || 15,
        walletBalanceKWD: Number(d.walletBalanceKWD) || 0,
        status: d.status
      })
      if (!created.success) {
        notifyStore.notify(created.message, 'error', 5000, 'إدارة الوكلاء والعملاء')
        return false
      }
      notifyStore.notify(`تمت إضافة الوكيل/العميل الجديد بنجاح وتفعيل حسابه بالمنظومة مع تحديد النسبة`, 'success', 3500, 'إدارة الوكلاء والعملاء')
    }
    return true
  }

  return { openAgentDrawer, saveAgent }
}
