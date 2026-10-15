<template>
  <div class="space-y-4">
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <label for="admin-dashboard-field-51" class="block font-bold text-slate-700 mb-1">اسم الوكالة أو الشركة *</label>
        <input id="admin-dashboard-field-51" v-model="drawerData.companyName" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" placeholder="مثال: وكالة الأفق للسياحة" />
      </div>

      <div>
        <label for="admin-dashboard-field-52" class="block font-bold text-slate-700 mb-1">اسم الشخص المسؤول *</label>
        <input id="admin-dashboard-field-52" v-model="drawerData.contactPerson" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" placeholder="مثال: خالد المنصور" />
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <label for="admin-dashboard-field-53" class="block font-bold text-slate-700 mb-1">البريد الإلكتروني *</label>
        <input id="admin-dashboard-field-53" v-model="drawerData.email" type="email" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono" placeholder="agent@example.com" />
      </div>

      <div>
        <label for="admin-dashboard-field-54" class="block font-bold text-slate-700 mb-1">رقم الهاتف للتواصل *</label>
        <input id="admin-dashboard-field-54" v-model="drawerData.phone" type="text" dir="ltr" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" placeholder="+965 xxxxxxxx" />
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <label for="admin-dashboard-field-55" class="block font-bold text-slate-700 mb-1">الدولة</label>
        <input id="admin-dashboard-field-55" v-model="drawerData.country" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" placeholder="الكويت" />
      </div>

      <div>
        <label for="admin-dashboard-field-56" class="block font-bold text-slate-700 mb-1">المدينة</label>
        <input id="admin-dashboard-field-56" v-model="drawerData.city" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" placeholder="مدينة الكويت" />
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <label for="admin-dashboard-field-57" class="block font-bold text-slate-700 mb-1">رقم الترخيص السياحي</label>
        <input id="admin-dashboard-field-57" v-model="drawerData.licenseNumber" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono" placeholder="TR-KW-44912" />
      </div>

      <div>
        <label for="admin-dashboard-field-58" class="block font-bold text-slate-700 mb-1">رقم السجل التجاري CR</label>
        <input id="admin-dashboard-field-58" v-model="drawerData.crNumber" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono" placeholder="CR-883019" />
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div>
        <label for="admin-dashboard-field-59" class="block font-bold text-slate-700 mb-1">فئة الشريك</label>
        <select id="admin-dashboard-field-59" v-model="drawerData.tier" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-bold">
          <option value="Gold Partner">Gold Partner</option>
          <option value="Silver Partner">Silver Partner</option>
          <option value="Platinum VIP">Platinum VIP</option>
          <option value="Standard">Standard</option>
        </select>
      </div>

      <div>
        <label for="admin-dashboard-field-60" class="block font-bold text-emerald-800 mb-1">نسبة الخصم / العمولة (%) *</label>
        <input id="admin-dashboard-field-60" v-model.number="drawerData.commissionRate" type="number" min="1" max="50" class="w-full px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-300 font-black text-emerald-800 font-mono" />
      </div>

      <div>
        <label for="agent-drawer-wallet" class="block font-bold text-slate-700 mb-1">
          {{ drawerMode === 'edit' ? 'رصيد المحفظة (د.ك) — يُعدّل من زر المحفظة' : 'رصيد افتتاحي (د.ك)' }}
        </label>
        <input id="agent-drawer-wallet" v-model.number="drawerData.walletBalanceKWD" :disabled="drawerMode === 'edit'" type="number" min="0" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono font-bold disabled:opacity-60" />
      </div>
    </div>

    <div>
      <label for="admin-dashboard-field-61" class="block font-bold text-slate-700 mb-1">حالة الحساب</label>
      <select id="admin-dashboard-field-61" v-model="drawerData.status" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-bold">
        <option value="معتمد">معتمد (مفعل بالكامل)</option>
        <option value="قيد المراجعة">قيد المراجعة (معلق)</option>
        <option value="موقوف">موقوف مؤقتاً</option>
        <option value="مرفوض">مرفوض</option>
      </select>
    </div>
  </div>
</template>

<script setup>
// Drawer editor "agent" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { drawerMode, drawerData } = useAdmin()
</script>
