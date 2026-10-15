<template>
  <div class="space-y-4">
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <label for="admin-dashboard-field-51" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'اسم الوكالة أو الشركة *', en: 'Agency / company name *' }) }}</label>
        <input id="admin-dashboard-field-51" v-model="drawerData.companyName" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" :placeholder="langStore.t({ ar: 'مثال: وكالة الأفق للسياحة', en: 'e.g. Horizon Travel Agency' })" />
      </div>

      <div>
        <label for="admin-dashboard-field-52" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'اسم الشخص المسؤول *', en: 'Contact person *' }) }}</label>
        <input id="admin-dashboard-field-52" v-model="drawerData.contactPerson" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" :placeholder="langStore.t({ ar: 'مثال: خالد المنصور', en: 'e.g. Khaled Al-Mansour' })" />
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <label for="admin-dashboard-field-53" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'البريد الإلكتروني *', en: 'Email *' }) }}</label>
        <input id="admin-dashboard-field-53" v-model="drawerData.email" type="email" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono" placeholder="agent@example.com" />
      </div>

      <div>
        <label for="admin-dashboard-field-54" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'رقم الهاتف للتواصل *', en: 'Contact phone *' }) }}</label>
        <input id="admin-dashboard-field-54" v-model="drawerData.phone" type="text" dir="ltr" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" placeholder="+965 xxxxxxxx" />
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <label for="admin-dashboard-field-55" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'الدولة', en: 'Country' }) }}</label>
        <input id="admin-dashboard-field-55" v-model="drawerData.country" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" :placeholder="langStore.t({ ar: 'الكويت', en: 'Kuwait' })" />
      </div>

      <div>
        <label for="admin-dashboard-field-56" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'المدينة', en: 'City' }) }}</label>
        <input id="admin-dashboard-field-56" v-model="drawerData.city" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" :placeholder="langStore.t({ ar: 'مدينة الكويت', en: 'Kuwait City' })" />
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <label for="admin-dashboard-field-57" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'رقم الترخيص السياحي', en: 'Tourism license number' }) }}</label>
        <input id="admin-dashboard-field-57" v-model="drawerData.licenseNumber" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono" placeholder="TR-KW-44912" />
      </div>

      <div>
        <label for="admin-dashboard-field-58" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'رقم السجل التجاري CR', en: 'Commercial registration (CR) number' }) }}</label>
        <input id="admin-dashboard-field-58" v-model="drawerData.crNumber" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono" placeholder="CR-883019" />
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div>
        <label for="admin-dashboard-field-59" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'فئة الشريك', en: 'Partner tier' }) }}</label>
        <select id="admin-dashboard-field-59" v-model="drawerData.tier" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-bold">
          <option value="Gold Partner">Gold Partner</option>
          <option value="Silver Partner">Silver Partner</option>
          <option value="Platinum VIP">Platinum VIP</option>
          <option value="Standard">Standard</option>
        </select>
      </div>

      <div>
        <label for="admin-dashboard-field-60" class="block font-bold text-emerald-800 mb-1">{{ langStore.t({ ar: 'نسبة الخصم / العمولة (%) *', en: 'Discount / commission rate (%) *' }) }}</label>
        <input id="admin-dashboard-field-60" v-model.number="drawerData.commissionRate" type="number" min="1" max="50" class="w-full px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-300 font-black text-emerald-800 font-mono" />
      </div>

      <div>
        <label for="agent-drawer-wallet" class="block font-bold text-slate-700 mb-1">
          {{ drawerMode === 'edit' ? langStore.t({ ar: 'رصيد المحفظة (د.ك) — يُعدّل من زر المحفظة', en: 'Wallet balance (KWD) — edit via the Wallet button' }) : langStore.t({ ar: 'رصيد افتتاحي (د.ك)', en: 'Opening balance (KWD)' }) }}
        </label>
        <input id="agent-drawer-wallet" v-model.number="drawerData.walletBalanceKWD" :disabled="drawerMode === 'edit'" type="number" min="0" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono font-bold disabled:opacity-60" />
      </div>
    </div>

    <div>
      <label for="admin-dashboard-field-61" class="block font-bold text-slate-700 mb-1">{{ langStore.t({ ar: 'حالة الحساب', en: 'Account status' }) }}</label>
      <select id="admin-dashboard-field-61" v-model="drawerData.status" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-bold">
        <option value="معتمد">{{ langStore.t({ ar: 'معتمد (مفعل بالكامل)', en: 'Approved (fully active)' }) }}</option>
        <option value="قيد المراجعة">{{ langStore.t({ ar: 'قيد المراجعة (معلق)', en: 'Under review (pending)' }) }}</option>
        <option value="موقوف">{{ langStore.t({ ar: 'موقوف مؤقتاً', en: 'Temporarily suspended' }) }}</option>
        <option value="مرفوض">{{ langStore.t({ ar: 'مرفوض', en: 'Rejected' }) }}</option>
      </select>
    </div>
  </div>
</template>

<script setup>
// Drawer editor "agent" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { langStore, drawerMode, drawerData } = useAdmin()
</script>
