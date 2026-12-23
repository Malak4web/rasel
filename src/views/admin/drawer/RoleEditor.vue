<template>
  <div class="space-y-4">
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <label for="role-name-ar" class="field-label">{{ langStore.t({ ar: 'اسم الدور / الصلاحية (عربي) *', en: 'Role name (Arabic) *' }) }}</label>
        <input
          id="role-name-ar"
          v-model="drawerData.nameAr"
          type="text"
          class="field"
          :placeholder="langStore.t({ ar: 'مثال: محاسب مالي', en: 'e.g. محاسب مالي' })"
        />
      </div>

      <div>
        <label for="role-name-en" class="field-label">{{ langStore.t({ ar: 'اسم الدور / الصلاحية (إنجليزي) *', en: 'Role name (English) *' }) }}</label>
        <input
          id="role-name-en"
          v-model="drawerData.nameEn"
          type="text"
          dir="ltr"
          class="field"
          placeholder="e.g. Finance Officer"
        />
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <label for="role-slug" class="field-label">{{ langStore.t({ ar: 'المعرف البرمجي (Slug)', en: 'Role slug (auto-generated if empty)' }) }}</label>
        <input
          id="role-slug"
          v-model="drawerData.slug"
          :disabled="drawerData.isSystem"
          type="text"
          dir="ltr"
          class="field font-mono disabled:opacity-60"
          placeholder="finance_officer"
        />
      </div>

      <div>
        <label for="role-color" class="field-label">{{ langStore.t({ ar: 'لون الشارة', en: 'Badge color' }) }}</label>
        <select id="role-color" v-model="drawerData.badgeColor" class="field font-bold">
          <option value="slate">{{ langStore.t({ ar: 'أسود / داكن (Slate)', en: 'Dark (Slate)' }) }}</option>
          <option value="amber">{{ langStore.t({ ar: 'ذهبي (Amber)', en: 'Amber' }) }}</option>
          <option value="emerald">{{ langStore.t({ ar: 'أخضر (Emerald)', en: 'Emerald' }) }}</option>
          <option value="blue">{{ langStore.t({ ar: 'أزرق (Blue)', en: 'Blue' }) }}</option>
          <option value="purple">{{ langStore.t({ ar: 'بنفسجي (Purple)', en: 'Purple' }) }}</option>
          <option value="rose">{{ langStore.t({ ar: 'وردي (Rose)', en: 'Rose' }) }}</option>
        </select>
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <label for="role-desc-ar" class="field-label">{{ langStore.t({ ar: 'وصف الدور (عربي)', en: 'Description (Arabic)' }) }}</label>
        <textarea id="role-desc-ar" v-model="drawerData.descriptionAr" rows="2" class="field" :placeholder="langStore.t({ ar: 'وصف مهام هذا الدور...', en: 'Describe this role\'s scope...' })"></textarea>
      </div>

      <div>
        <label for="role-desc-en" class="field-label">{{ langStore.t({ ar: 'وصف الدور (إنجليزي)', en: 'Description (English)' }) }}</label>
        <textarea id="role-desc-en" v-model="drawerData.descriptionEn" rows="2" dir="ltr" class="field" placeholder="Describe this role's scope..."></textarea>
      </div>
    </div>

    <!-- Granular Permissions Matrix -->
    <div class="rounded-2xl border border-slate-200 overflow-hidden">
      <div class="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-slate-50 border-b border-slate-200">
        <div>
          <h4 class="text-sm font-extrabold text-slate-900">
            {{ langStore.t({ ar: 'الصلاحيات الممنوحة لهذا الدور', en: 'Granted permissions for this role' }) }}
            <span class="text-amber-700 font-mono">({{ (drawerData.permissions || []).length }})</span>
          </h4>
          <p v-if="isSuperAdminRole" class="text-xs text-amber-700 font-bold mt-0.5">
            {{ langStore.t({ ar: 'المدير العام يمتلك كافة الصلاحيات تلقائياً لحماية النظام من الإغلاق.', en: 'Super Admin automatically retains all permissions to prevent lockout.' }) }}
          </p>
        </div>

        <div v-if="!isSuperAdminRole" class="flex items-center gap-2 text-xs">
          <button type="button" @click="selectAllPermissions" class="font-bold text-amber-700 hover:underline">
            {{ langStore.t({ ar: 'تحديد الكل', en: 'Select all' }) }}
          </button>
          <span class="text-slate-300">|</span>
          <button type="button" @click="clearAllPermissions" class="font-bold text-slate-500 hover:underline">
            {{ langStore.t({ ar: 'إلغاء الكل', en: 'Clear all' }) }}
          </button>
        </div>
      </div>

      <div class="divide-y divide-slate-100 bg-white">
        <div v-for="group in groupedPermissions" :key="group.key" class="p-4 space-y-2.5">
          <div class="text-xs font-extrabold text-slate-500 uppercase tracking-wide">
            {{ langStore.t({ ar: group.labelAr, en: group.labelEn }) }}
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <label
              v-for="perm in group.items"
              :key="perm.key"
              class="flex items-start gap-2.5 p-2.5 rounded-xl border transition-colors"
              :class="[
                isChecked(perm.key) ? 'border-amber-300 bg-amber-50/50' : 'border-slate-200 bg-white hover:bg-slate-50',
                isSuperAdminRole ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'
              ]"
            >
              <input
                type="checkbox"
                :checked="isChecked(perm.key)"
                :disabled="isSuperAdminRole"
                @change="togglePermission(perm.key)"
                class="mt-0.5 h-4 w-4 rounded border-slate-300 text-amber-600 focus:ring-amber-500"
              />
              <div class="min-w-0">
                <div class="text-[13px] font-bold text-slate-800 leading-snug">
                  {{ langStore.t({ ar: perm.label_ar, en: perm.label_en }) }}
                </div>
                <div class="font-mono text-[11px] text-slate-400">{{ perm.key }}</div>
              </div>
            </label>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAdmin } from '../adminContext'

const { langStore, authStore, drawerData } = useAdmin()

const isSuperAdminRole = computed(() => drawerData.value.slug === 'super_admin')

const groupedPermissions = computed(() => {
  const list = authStore.availablePermissions || []
  const map = new Map()
  for (const item of list) {
    if (!map.has(item.group)) {
      map.set(item.group, { key: item.group, labelAr: item.group_ar, labelEn: item.group_en, items: [] })
    }
    map.get(item.group).items.push(item)
  }
  return Array.from(map.values())
})

const isChecked = (key) => (drawerData.value.permissions || []).includes(key)

const togglePermission = (key) => {
  if (isSuperAdminRole.value) return
  const current = Array.isArray(drawerData.value.permissions) ? [...drawerData.value.permissions] : []
  const idx = current.indexOf(key)
  if (idx === -1) current.push(key)
  else current.splice(idx, 1)
  drawerData.value.permissions = current
}

const selectAllPermissions = () => {
  drawerData.value.permissions = (authStore.availablePermissions || []).map(p => p.key)
}

const clearAllPermissions = () => {
  drawerData.value.permissions = []
}
</script>
