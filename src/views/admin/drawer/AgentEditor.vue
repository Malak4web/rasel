<template>
  <div class="space-y-4">
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <label for="admin-dashboard-field-51" class="field-label">{{ langStore.t({ ar: 'اسم الوكالة أو الشركة *', en: 'Agency / company name *' }) }}</label>
        <input id="admin-dashboard-field-51" v-model="drawerData.companyName" type="text" class="field" :placeholder="langStore.t({ ar: 'مثال: وكالة الأفق للسياحة', en: 'e.g. Horizon Travel Agency' })" />
      </div>

      <div>
        <label for="admin-dashboard-field-52" class="field-label">{{ langStore.t({ ar: 'اسم الشخص المسؤول *', en: 'Contact person *' }) }}</label>
        <input id="admin-dashboard-field-52" v-model="drawerData.contactPerson" type="text" class="field" :placeholder="langStore.t({ ar: 'مثال: خالد المنصور', en: 'e.g. Khaled Al-Mansour' })" />
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <label for="admin-dashboard-field-53" class="field-label">{{ langStore.t({ ar: 'البريد الإلكتروني *', en: 'Email *' }) }}</label>
        <input id="admin-dashboard-field-53" v-model="drawerData.email" type="email" class="field font-mono" placeholder="agent@example.com" />
      </div>

      <div>
        <label for="admin-dashboard-field-54" class="field-label">{{ langStore.t({ ar: 'رقم الهاتف للتواصل *', en: 'Contact phone *' }) }}</label>
        <input id="admin-dashboard-field-54" v-model="drawerData.phone" type="text" dir="ltr" class="field" placeholder="+965 xxxxxxxx" />
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <label for="admin-dashboard-field-55" class="field-label">{{ langStore.t({ ar: 'الدولة', en: 'Country' }) }}</label>
        <input id="admin-dashboard-field-55" v-model="drawerData.country" type="text" class="field" :placeholder="langStore.t({ ar: 'الكويت', en: 'Kuwait' })" />
      </div>

      <div>
        <label for="admin-dashboard-field-56" class="field-label">{{ langStore.t({ ar: 'المدينة', en: 'City' }) }}</label>
        <input id="admin-dashboard-field-56" v-model="drawerData.city" type="text" class="field" :placeholder="langStore.t({ ar: 'مدينة الكويت', en: 'Kuwait City' })" />
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <label for="admin-dashboard-field-57" class="field-label">{{ langStore.t({ ar: 'رقم الترخيص السياحي', en: 'Tourism license number' }) }}</label>
        <input id="admin-dashboard-field-57" v-model="drawerData.licenseNumber" type="text" class="field font-mono" placeholder="TR-KW-44912" />
      </div>

      <div>
        <label for="admin-dashboard-field-58" class="field-label">{{ langStore.t({ ar: 'رقم السجل التجاري CR', en: 'Commercial registration (CR) number' }) }}</label>
        <input id="admin-dashboard-field-58" v-model="drawerData.crNumber" type="text" class="field font-mono" placeholder="CR-883019" />
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div>
        <label for="admin-dashboard-field-59" class="field-label">{{ langStore.t({ ar: 'فئة الشريك', en: 'Partner tier' }) }}</label>
        <select v-searchable id="admin-dashboard-field-59" v-model="drawerData.tier" @change="onTierChange" class="field font-bold">
          <option v-for="t in tierOptions" :key="t.name" :value="t.name">
            {{ langStore.t({ ar: t.labelAr, en: t.labelEn }) }} ({{ t.commissionRate }}%)
          </option>
          <option v-if="drawerData.tier && !tierOptions.some(t => t.name === drawerData.tier)" :value="drawerData.tier">
            {{ drawerData.tier }}
          </option>
        </select>
      </div>

      <div>
        <label for="admin-dashboard-field-60" class="field-label !text-emerald-800">{{ langStore.t({ ar: 'نسبة الخصم / العمولة (%) *', en: 'Discount / commission rate (%) *' }) }}</label>
        <input id="admin-dashboard-field-60" v-model.number="drawerData.commissionRate" type="number" min="0" max="60" class="field !bg-emerald-50 !border-emerald-300 font-extrabold text-emerald-800 font-mono" />
      </div>

      <div>
        <label for="agent-drawer-wallet" class="field-label">
          {{ drawerMode === 'edit' ? langStore.t({ ar: 'رصيد المحفظة (د.ك) — يُعدّل من زر المحفظة', en: 'Wallet balance (KWD) — edit via the Wallet button' }) : langStore.t({ ar: 'رصيد افتتاحي (د.ك)', en: 'Opening balance (KWD)' }) }}
        </label>
        <input id="agent-drawer-wallet" v-model.number="drawerData.walletBalanceKWD" :disabled="drawerMode === 'edit'" type="number" min="0" class="field font-mono font-bold disabled:opacity-60" />
      </div>
    </div>

    <div>
      <label for="admin-dashboard-field-61" class="field-label">{{ langStore.t({ ar: 'حالة الحساب', en: 'Account status' }) }}</label>
      <select v-searchable id="admin-dashboard-field-61" v-model="drawerData.status" class="field font-bold">
        <option value="approved">{{ langStore.t({ ar: 'معتمد (مفعل بالكامل)', en: 'Approved (fully active)' }) }}</option>
        <option value="pending">{{ langStore.t({ ar: 'قيد المراجعة (معلق)', en: 'Under review (pending)' }) }}</option>
        <option value="suspended">{{ langStore.t({ ar: 'موقوف مؤقتاً', en: 'Temporarily suspended' }) }}</option>
        <option value="rejected">{{ langStore.t({ ar: 'مرفوض', en: 'Rejected' }) }}</option>
      </select>
    </div>

    <div v-if="drawerMode !== 'edit'">
      <label for="agent-drawer-login-password" class="field-label">
        {{ langStore.t({ ar: 'كلمة مرور حساب الدخول للبوابة (اختياري — 8 أحرف وأرقام على الأقل)', en: 'Portal login password (optional — min 8 chars with letters & numbers)' }) }}
      </label>
      <input
        id="agent-drawer-login-password"
        v-model="drawerData.loginPassword"
        type="password"
        autocomplete="new-password"
        dir="ltr"
        class="field font-mono"
        :placeholder="langStore.t({ ar: 'اتركه فارغاً لإنشاء الوكالة بدون حساب دخول حالياً', en: 'Leave blank to create agency without a login account' })"
      />
    </div>
  </div>
</template>

<script setup>
// Drawer editor "agent" (split out of AdminDashboardView.vue)
import { computed } from 'vue'
import { useAdmin } from '../adminContext'

const { langStore, b2bStore, drawerMode, drawerData } = useAdmin()

const fallbackTiers = [
  { name: 'Platinum VIP', labelAr: 'شريك بلاتيني VIP', labelEn: 'Platinum VIP', commissionRate: 18 },
  { name: 'Gold Partner', labelAr: 'شريك ذهبي', labelEn: 'Gold Partner', commissionRate: 15 },
  { name: 'Silver Partner', labelAr: 'شريك فضي', labelEn: 'Silver Partner', commissionRate: 12 },
  { name: 'Standard', labelAr: 'قياسي', labelEn: 'Standard', commissionRate: 10 }
]

const tierOptions = computed(() => (b2bStore.tiers.length > 0 ? b2bStore.tiers : fallbackTiers))

const onTierChange = () => {
  const matched = tierOptions.value.find(t => t.name === drawerData.value.tier)
  if (matched && drawerMode.value === 'add') {
    drawerData.value.commissionRate = matched.commissionRate
  }
}
</script>
