<template>
  <section class="space-y-6 animate-fadeIn">
    <!-- Pending Requests Banner (if any) -->
    <!-- Bank-transfer top-up requests waiting for verification -->
    <div v-if="pendingTopups.length > 0" class="bg-emerald-50 border border-emerald-300 p-6 rounded-3xl space-y-3">
      <h3 class="font-bold text-slate-900 text-base">{{ langStore.t({ ar: 'طلبات شحن محافظ بانتظار التحقق من التحويل', en: 'Wallet recharge requests awaiting transfer verification' }) }} ({{ pendingTopups.length }})</h3>
      <div v-for="r in pendingTopups" :key="r.id" class="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-white border border-emerald-200 text-xs">
        <div class="space-y-0.5">
          <div class="font-bold text-slate-900">{{ r.company_name }} <span class="font-mono text-slate-500">({{ r.agent_code }})</span></div>
          <div class="text-slate-600">{{ langStore.t({ ar: 'المبلغ:', en: 'Amount:' }) }} <strong class="font-mono">{{ r.amount_kwd }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</strong> · {{ langStore.t({ ar: 'مرجع التحويل:', en: 'Transfer reference:' }) }} <span class="font-mono">{{ r.transfer_reference }}</span></div>
        </div>
        <div class="flex items-center gap-2">
          <button @click="reviewTopupHandler(r, true)" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold">{{ langStore.t({ ar: 'اعتماد وإضافة الرصيد', en: 'Approve & add balance' }) }}</button>
          <button @click="reviewTopupHandler(r, false)" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold">{{ langStore.t({ ar: 'رفض', en: 'Reject' }) }}</button>
        </div>
      </div>
    </div>

    <div v-if="pendingAgents.length > 0" class="bg-amber-50 border border-amber-300 p-6 rounded-3xl space-y-4 shadow-sm">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2">
          <span class="text-xl">🔔</span>
          <h3 class="font-bold text-slate-900 text-base">{{ langStore.t({ ar: 'طلبات تسجيل وكلاء سياحة معلقة بحاجة لاعتماد فوري', en: 'Pending travel agent registrations awaiting approval' }) }} ({{ pendingAgents.length }})</h3>
        </div>
        <span class="text-xs text-amber-800 font-bold">{{ langStore.t({ ar: 'مراجعة وتحديد النسب', en: 'Review & set rates' }) }}</span>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div v-for="ag in pendingAgents" :key="ag.id" class="bg-white p-5 rounded-2xl border border-amber-200 space-y-3">
          <div class="flex items-center justify-between">
            <h4 class="font-black text-slate-900 text-sm">{{ ag.companyName }}</h4>
            <span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">{{ langStore.t({ ar: 'جديد قيد المراجعة', en: 'New – under review' }) }}</span>
          </div>

          <div class="text-xs text-slate-600 space-y-1">
            <div>📍 {{ langStore.t({ ar: 'الدولة:', en: 'Country:' }) }} <strong>{{ ag.country }}</strong> • {{ langStore.t({ ar: 'مسؤول:', en: 'Contact:' }) }} <strong>{{ ag.contactPerson }}</strong></div>
            <div>📞 {{ langStore.t({ ar: 'هاتف:', en: 'Phone:' }) }} <strong dir="ltr">{{ ag.phone }}</strong> • {{ langStore.t({ ar: 'بريد:', en: 'Email:' }) }} <strong dir="ltr">{{ ag.email }}</strong></div>
            <div>📜 {{ langStore.t({ ar: 'رقم الترخيص:', en: 'License no.:' }) }} <strong class="font-mono">{{ ag.licenseNumber }}</strong> • CR: <strong class="font-mono">{{ ag.crNumber || langStore.t({ ar: 'قيد التدقيق', en: 'Under verification' }) }}</strong></div>
          </div>

          <div class="text-xs">
            <button @click="loadAgentDocuments(ag)" class="text-amber-700 hover:underline font-bold">📎 {{ langStore.t({ ar: 'مستندات الطلب', en: 'Application documents' }) }}</button>
            <ul v-if="agentDocuments[ag.id]" class="mt-1 space-y-1">
              <li v-if="!agentDocuments[ag.id].length" class="text-slate-400">{{ langStore.t({ ar: 'لم يرفق مستندات', en: 'No documents attached' }) }}</li>
              <li v-for="doc in agentDocuments[ag.id]" :key="doc.id">
                <button @click="downloadDocument(doc)" class="text-slate-700 hover:text-amber-700 underline font-mono">{{ doc.original_name }}</button>
                <span class="text-slate-400"> ({{ Math.ceil(doc.size_bytes / 1024) }} KB)</span>
              </li>
            </ul>
          </div>

          <div class="flex items-center gap-2 pt-2 border-t border-slate-100">
            <button
              @click="approveAgentHandler(ag.id, 'Gold Partner', 15)"
              class="flex-1 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs shadow-sm"
            >
              {{ langStore.t({ ar: 'اعتماد كشريك ذهبي (15%) ✓', en: 'Approve as Gold Partner (15%) ✓' }) }}
            </button>
            <button
              @click="approveAgentHandler(ag.id, 'Silver Partner', 12)"
              class="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs"
            >
              {{ langStore.t({ ar: 'فضي (12%)', en: 'Silver (12%)' }) }}
            </button>
            <button
              @click="openCommissionModal(ag)"
              class="py-2 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs border border-emerald-200"
              :title="langStore.t({ ar: 'تخصيص نسبة محددة', en: 'Set a custom rate' })"
            >
              {{ langStore.t({ ar: 'تخصيص النسبة ⚙️', en: 'Custom rate ⚙️' }) }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Customers & Agents Control Panel -->
    <div class="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-6">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <h3 class="text-base font-black text-slate-900 flex items-center gap-2">
            <span>💼</span>
            <span>{{ langStore.t({ ar: 'إدارة وكلاء وشركاء B2B والعملاء المعتمدين', en: 'Manage B2B agents, partners & approved clients' }) }}</span>
          </h3>
          <p class="text-xs text-slate-500 font-medium mt-0.5">
            {{ langStore.t({ ar: 'التحكم الكامل في حسابات الوكلاء، ضبط نسب الخصم والعمولة الخاصة بكل حساب، شحن المحافظ وتحديث الحالات', en: 'Full control over agent accounts: set per-account discount and commission rates, top up wallets and update statuses' }) }}
          </p>
        </div>

        <!-- Top Action: Add New Agent / Customer -->
        <div class="flex items-center gap-3">
          <button
            @click="openAgentDrawer(null)"
            class="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-xs shadow-sm flex items-center gap-2 transition-all active:scale-95"
          >
            <span>+</span>
            <span>{{ langStore.t({ ar: 'إضافة وكيل / عميل سياحي جديد', en: 'Add new agent / travel client' }) }}</span>
            <span>✨</span>
          </button>
        </div>
      </div>

      <!-- Search & Filters Toolbar -->
      <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <!-- Filter Tabs -->
        <div class="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl text-xs font-bold overflow-x-auto">
          <button
            @click="b2bStatusFilter = 'الكل'"
            class="px-3.5 py-1.5 rounded-xl transition-all whitespace-nowrap"
            :class="b2bStatusFilter === 'الكل' ? 'bg-white shadow text-slate-900 font-black' : 'text-slate-600 hover:text-slate-900'"
          >
            {{ langStore.t({ ar: 'الكل', en: 'All' }) }} ({{ b2bStore.registeredAgents.length }})
          </button>
          <button
            @click="b2bStatusFilter = 'approved'"
            class="px-3.5 py-1.5 rounded-xl transition-all whitespace-nowrap"
            :class="b2bStatusFilter === 'approved' ? 'bg-emerald-500 text-white shadow font-black' : 'text-slate-600 hover:text-slate-900'"
          >
            {{ langStore.t({ ar: 'معتمد ومفعل', en: 'Approved & active' }) }} ({{ b2bStore.registeredAgents.filter(a => a.status === 'approved').length }})
          </button>
          <button
            @click="b2bStatusFilter = 'pending'"
            class="px-3.5 py-1.5 rounded-xl transition-all whitespace-nowrap"
            :class="b2bStatusFilter === 'pending' ? 'bg-amber-400 text-slate-950 shadow font-black' : 'text-slate-600 hover:text-slate-900'"
          >
            {{ langStore.t({ ar: 'معلق', en: 'Pending' }) }} ({{ b2bStore.registeredAgents.filter(a => a.status === 'pending').length }})
          </button>
          <button
            @click="b2bStatusFilter = 'suspended'"
            class="px-3.5 py-1.5 rounded-xl transition-all whitespace-nowrap"
            :class="b2bStatusFilter === 'suspended' ? 'bg-red-500 text-white shadow font-black' : 'text-slate-600 hover:text-slate-900'"
          >
            {{ langStore.t({ ar: 'موقوف / مرفوض', en: 'Suspended / rejected' }) }} ({{ b2bStore.registeredAgents.filter(a => a.status === 'suspended' || a.status === 'rejected').length }})
          </button>
        </div>

        <!-- Search Box -->
        <div class="relative">
          <input
            v-model="b2bSearchQuery"
            type="text"
            :placeholder="langStore.t({ ar: 'بحث باسم الوكيل، المسؤول، الهاتف، أو الترخيص...', en: 'Search by agent name, contact, phone or license...' })"
            class="w-full sm:w-72 px-4 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-amber-400"
          />
        </div>
      </div>

      <!-- Agents & Customers Table -->
      <div class="overflow-x-auto border border-slate-200 rounded-2xl">
        <table class="w-full text-right text-xs text-slate-700">
          <thead class="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
            <tr>
              <th class="p-3.5">{{ langStore.t({ ar: 'كود الوكيل', en: 'Agent code' }) }}</th>
              <th class="p-3.5">{{ langStore.t({ ar: 'الشركة والمسؤول', en: 'Company & contact' }) }}</th>
              <th class="p-3.5">{{ langStore.t({ ar: 'بيانات الاتصال', en: 'Contact details' }) }}</th>
              <th class="p-3.5">{{ langStore.t({ ar: 'فئة الشريك', en: 'Partner tier' }) }}</th>
              <th class="p-3.5 text-center bg-amber-50/50">{{ langStore.t({ ar: 'النسبة الخاصة (التحكم بالنسبة)', en: 'Custom rate (rate control)' }) }}</th>
              <th class="p-3.5 text-center bg-emerald-50/50">{{ langStore.t({ ar: 'رصيد المحفظة', en: 'Wallet balance' }) }}</th>
              <th class="p-3.5 text-center">{{ langStore.t({ ar: 'الحالة', en: 'Status' }) }}</th>
              <th class="p-3.5 text-center">{{ langStore.t({ ar: 'الإجراءات والتحكم', en: 'Actions & controls' }) }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 font-medium">
            <tr v-for="a in filteredAgents" :key="a.id" class="hover:bg-slate-50/80 transition-colors">
              <!-- Agent ID -->
              <td class="p-3.5 font-mono font-bold text-amber-700">{{ a.id }}</td>

              <!-- Company & Contact -->
              <td class="p-3.5">
                <div class="font-bold text-slate-900 text-xs">{{ a.companyName }}</div>
                <div class="text-[10px] text-slate-400">{{ langStore.t({ ar: 'ترخيص:', en: 'License:' }) }} <span class="font-mono text-slate-600">{{ a.licenseNumber }}</span></div>
              </td>

              <!-- Contact Details -->
              <td class="p-3.5">
                <div class="text-slate-800 font-bold">{{ a.contactPerson }} ({{ a.country }})</div>
                <div class="text-[10px] font-mono text-slate-500" dir="ltr">{{ a.phone }}</div>
              </td>

              <!-- Tier -->
              <td class="p-3.5">
                <span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-800 text-[10px] font-bold border border-slate-200">
                  {{ a.tier }}
                </span>
              </td>

              <!-- Commission Rate with Quick Adjust Button -->
              <td class="p-3.5 text-center bg-amber-50/30">
                <div class="inline-flex items-center gap-2">
                  <span class="px-2.5 py-1 rounded-xl bg-amber-100 text-amber-900 font-black font-mono text-xs border border-amber-300">
                    {{ a.commissionRate }}%
                  </span>
                  <button
                    @click="openCommissionModal(a)"
                    class="px-2 py-1 rounded-lg bg-amber-400/20 hover:bg-amber-400 text-slate-950 font-bold text-[10px] transition-colors border border-amber-400/40"
                    :title="langStore.t({ ar: 'تعديل النسبة الخاصة بهذا الوكيل', en: 'Edit this agent\'s custom rate' })"
                  >
                    {{ langStore.t({ ar: 'تعديل ⚙️', en: 'Edit ⚙️' }) }}
                  </button>
                </div>
              </td>

              <!-- Wallet with Quick Top-Up Button -->
              <td class="p-3.5 text-center bg-emerald-50/30">
                <div class="inline-flex items-center gap-2">
                  <span class="px-2.5 py-1 rounded-xl bg-emerald-100 text-emerald-900 font-black font-display text-xs border border-emerald-300">
                    {{ a.walletBalanceKWD }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}
                  </span>
                  <button
                    @click="openWalletModal(a)"
                    class="px-2 py-1 rounded-lg bg-emerald-600/15 hover:bg-emerald-600 hover:text-white text-emerald-800 font-bold text-[10px] transition-colors border border-emerald-400/40"
                    :title="langStore.t({ ar: 'شحن أو تعديل رصيد المحفظة', en: 'Top up or adjust wallet balance' })"
                  >
                    {{ langStore.t({ ar: 'شحن 💳', en: 'Top up 💳' }) }}
                  </button>
                </div>
              </td>

              <!-- Status with Toggle -->
              <td class="p-3.5 text-center">
                <div class="flex flex-col items-center gap-1">
                  <span
                    class="px-2.5 py-0.5 rounded-full text-[10px] font-black"
                    :class="a.status === 'approved' 
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
                      : (a.status === 'pending' ? 'bg-amber-100 text-amber-800 border border-amber-200' : 'bg-red-100 text-red-800 border border-red-200')"
                  >
                    {{ agentStatusLabel(a.status) }}
                  </span>

                  <div class="flex items-center gap-1 text-[9px]">
                    <button
                      v-if="a.status !== 'approved'"
                      @click="changeAgentStatus(a.id, 'approved')"
                      class="text-emerald-700 hover:underline font-bold"
                    >
                      {{ langStore.t({ ar: '[تفعيل]', en: '[Activate]' }) }}
                    </button>
                    <button
                      v-if="a.status !== 'suspended'"
                      @click="changeAgentStatus(a.id, 'suspended')"
                      class="text-red-600 hover:underline font-bold"
                    >
                      {{ langStore.t({ ar: '[إيقاف]', en: '[Suspend]' }) }}
                    </button>
                    <button
                      v-if="a.status !== 'pending'"
                      @click="changeAgentStatus(a.id, 'pending')"
                      class="text-amber-700 hover:underline font-bold"
                    >
                      {{ langStore.t({ ar: '[تعليق]', en: '[Hold]' }) }}
                    </button>
                  </div>
                </div>
              </td>

              <!-- Actions -->
              <td class="p-3.5 text-center">
                <div class="flex items-center justify-center gap-1.5">
                  <!-- Edit Button -->
                  <button
                    @click="openAgentDrawer(a)"
                    class="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
                    :title="langStore.t({ ar: 'تعديل بيانات الحساب', en: 'Edit account details' })"
                  >
                    ✏️
                  </button>

                  <!-- Commission Modal Shortcut -->
                  <button
                    @click="openCommissionModal(a)"
                    class="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-xs transition-colors border border-amber-200"
                    :title="langStore.t({ ar: 'التحكم في النسبة', en: 'Rate control' })"
                  >
                    %
                  </button>

                  <!-- Wallet Top-up Shortcut -->
                  <button
                    @click="openWalletModal(a)"
                    class="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs transition-colors border border-emerald-200"
                    :title="langStore.t({ ar: 'شحن المحفظة', en: 'Top up wallet' })"
                  >
                    💳
                  </button>

                  <!-- Delete Button -->
                  <button
                    @click="deleteAgentHandler(a)"
                    class="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs transition-colors border border-red-200"
                    :title="langStore.t({ ar: 'حذف الحساب', en: 'Delete account' })"
                  >
                    🗑️
                  </button>
                </div>
              </td>
            </tr>

            <tr v-if="filteredAgents.length === 0">
              <td colspan="8" class="p-8 text-center text-slate-400 text-xs">
                {{ langStore.t({ ar: 'لا توجد حسابات مطابقة للبحث أو التصفية الحالية.', en: 'No accounts match the current search or filter.' }) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>

<script setup>
// Admin tab "b2b" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'

const { langStore, b2bStore, b2bSearchQuery, b2bStatusFilter, pendingAgents, approveAgentHandler, filteredAgents, openCommissionModal, openWalletModal, agentDocuments, loadAgentDocuments, downloadDocument, pendingTopups, reviewTopupHandler, changeAgentStatus, deleteAgentHandler, openAgentDrawer, agentStatusLabel } = useAdmin()
</script>
