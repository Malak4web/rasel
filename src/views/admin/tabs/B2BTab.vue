<template>
  <section class="space-y-5 animate-fadeIn">
    <!-- Bank-transfer top-up requests waiting for verification -->
    <div v-if="pendingTopups.length > 0" class="surface overflow-hidden border-emerald-200">
      <h3 class="flex items-center gap-2 px-4 py-3 text-sm font-extrabold text-slate-900 bg-emerald-50 border-b border-emerald-200">
        <AppIcon name="wallet" :size="16" class="text-emerald-700" />
        <span>{{ langStore.t({ ar: 'طلبات شحن محافظ بانتظار التحقق من التحويل', en: 'Wallet recharge requests awaiting transfer verification' }) }} ({{ pendingTopups.length }})</span>
      </h3>
      <ul class="divide-y divide-slate-100">
        <li v-for="r in pendingTopups" :key="r.id" class="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
          <div class="space-y-0.5">
            <div class="font-bold text-slate-900">{{ r.company_name }} <span class="font-mono text-xs text-slate-500">({{ r.agent_code }})</span></div>
            <div class="text-[13px] text-slate-600">{{ langStore.t({ ar: 'المبلغ:', en: 'Amount:' }) }} <strong class="text-slate-900 tabular">{{ r.amount_kwd }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</strong> · {{ langStore.t({ ar: 'مرجع التحويل:', en: 'Transfer reference:' }) }} <span class="font-mono">{{ r.transfer_reference }}</span></div>
          </div>
          <div class="flex items-center gap-2">
            <button @click="reviewTopupHandler(r, true)" :disabled="topupReviewingId !== null" class="btn-primary btn-sm !py-2 disabled:opacity-60 disabled:cursor-not-allowed">
              <AppIcon v-if="topupReviewingId === r.id" name="refresh" :size="15" class="animate-spin" />
              <AppIcon v-else name="check" :size="15" />
              {{ langStore.t({ ar: 'اعتماد وإضافة الرصيد', en: 'Approve & add balance' }) }}
            </button>
            <button @click="reviewTopupHandler(r, false)" :disabled="topupReviewingId !== null" class="btn-secondary btn-sm !py-2 disabled:opacity-60 disabled:cursor-not-allowed">{{ langStore.t({ ar: 'رفض', en: 'Reject' }) }}</button>
          </div>
        </li>
      </ul>
    </div>

    <!-- Agent registrations waiting for approval -->
    <div v-if="pendingAgents.length > 0" class="surface overflow-hidden border-amber-200">
      <div class="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-amber-50 border-b border-amber-200">
        <h3 class="flex items-center gap-2 text-sm font-extrabold text-slate-900">
          <AppIcon name="alert" :size="16" class="text-amber-700" />
          <span>{{ langStore.t({ ar: 'طلبات تسجيل وكلاء سياحة معلقة بحاجة لاعتماد فوري', en: 'Pending travel agent registrations awaiting approval' }) }} ({{ pendingAgents.length }})</span>
        </h3>
        <span class="text-[13px] font-bold text-amber-700">{{ langStore.t({ ar: 'مراجعة وتحديد النسب', en: 'Review & set rates' }) }}</span>
      </div>

      <ul class="divide-y divide-slate-100">
        <li v-for="ag in pendingAgents" :key="ag.id" class="flex flex-col gap-3 px-4 py-4 xl:flex-row xl:items-start xl:justify-between">
          <div class="min-w-0 space-y-2">
            <div class="flex flex-wrap items-center gap-2">
              <h4 class="font-extrabold text-slate-900">{{ ag.companyName }}</h4>
              <span class="rounded-full px-2.5 py-0.5 text-xs font-bold bg-amber-50 text-amber-700">{{ langStore.t({ ar: 'جديد قيد المراجعة', en: 'New – under review' }) }}</span>
            </div>

            <div class="flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-slate-600">
              <span class="inline-flex items-center gap-1.5"><AppIcon name="pin" :size="14" class="text-slate-400" /> {{ langStore.t({ ar: 'الدولة:', en: 'Country:' }) }} <strong class="text-slate-900">{{ ag.country }}</strong></span>
              <span class="inline-flex items-center gap-1.5"><AppIcon name="user" :size="14" class="text-slate-400" /> {{ langStore.t({ ar: 'مسؤول:', en: 'Contact:' }) }} <strong class="text-slate-900">{{ ag.contactPerson }}</strong></span>
              <span class="inline-flex items-center gap-1.5"><AppIcon name="phone" :size="14" class="text-slate-400" /> {{ langStore.t({ ar: 'هاتف:', en: 'Phone:' }) }} <strong class="text-slate-900" dir="ltr">{{ ag.phone }}</strong></span>
              <span class="inline-flex items-center gap-1.5"><AppIcon name="mail" :size="14" class="text-slate-400" /> {{ langStore.t({ ar: 'بريد:', en: 'Email:' }) }} <strong class="text-slate-900" dir="ltr">{{ ag.email }}</strong></span>
              <span class="inline-flex items-center gap-1.5"><AppIcon name="shield" :size="14" class="text-slate-400" /> {{ langStore.t({ ar: 'رقم الترخيص:', en: 'License no.:' }) }} <strong class="font-mono text-slate-900">{{ ag.licenseNumber }}</strong> • CR: <strong class="font-mono text-slate-900">{{ ag.crNumber || langStore.t({ ar: 'قيد التدقيق', en: 'Under verification' }) }}</strong></span>
            </div>

            <div class="text-[13px]">
              <button @click="loadAgentDocuments(ag)" class="inline-flex items-center gap-1.5 font-bold text-amber-700 transition-colors hover:text-amber-800 hover:underline">
                <AppIcon name="download" :size="14" />
                {{ langStore.t({ ar: 'مستندات الطلب', en: 'Application documents' }) }}
              </button>
              <ul v-if="agentDocuments[ag.id]" class="mt-1 space-y-1">
                <li v-if="!agentDocuments[ag.id].length" class="text-slate-400">{{ langStore.t({ ar: 'لم يرفق مستندات', en: 'No documents attached' }) }}</li>
                <li v-for="doc in agentDocuments[ag.id]" :key="doc.id">
                  <button @click="downloadDocument(doc)" class="font-mono text-slate-700 underline transition-colors hover:text-amber-700">{{ doc.original_name }}</button>
                  <span class="text-slate-400"> ({{ Math.ceil(doc.size_bytes / 1024) }} KB)</span>
                </li>
              </ul>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2 xl:shrink-0">
            <button
              v-for="(tier, idx) in activeTiers"
              :key="tier.id"
              @click="approveAgentHandler(ag.id, tier.name, tier.commissionRate)"
              :class="idx === 0 ? 'btn-primary btn-sm !py-2' : 'btn-secondary btn-sm !py-2'"
            >
              <AppIcon v-if="idx === 0" name="check" :size="15" />
              {{ langStore.t({ ar: tier.labelAr, en: tier.labelEn }) }} ({{ tier.commissionRate }}%)
            </button>
            <button
              @click="openCommissionModal(ag, { approve: true })"
              class="btn-secondary btn-sm !py-2"
              :title="langStore.t({ ar: 'اعتماد وتخصيص نسبة محددة', en: 'Approve with a custom rate' })"
            >
              <AppIcon name="pen" :size="15" />
              {{ langStore.t({ ar: 'تخصيص النسبة', en: 'Custom rate' }) }}
            </button>
          </div>
        </li>
      </ul>
    </div>

    <!-- Commission / Credit Tier Programs CRUD -->
    <div class="surface overflow-hidden">
      <div class="flex flex-col gap-3 px-4 py-3.5 border-b border-slate-200 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 class="text-base font-extrabold text-slate-900">
            {{ langStore.t({ ar: 'برامج الاعتمادات والنسب (فئات الشركاء)', en: 'Commission & accreditation tier programs' }) }}
          </h3>
          <p class="mt-0.5 text-xs text-slate-500">
            {{ langStore.t({ ar: 'إنشاء وتعديل وحذف برامج الاعتماد (الذهبي، الفضي، البلاتيني...) وتحديد النسبة الافتراضية لكل برنامج', en: 'Create, edit and delete partner tiers (Gold, Silver, Platinum...) and configure each tier\'s default rate' }) }}
          </p>
        </div>
        <button @click="openTierDrawer(null)" class="btn-secondary btn-sm shrink-0">
          <AppIcon name="plus" :size="15" />
          <span>{{ langStore.t({ ar: 'إضافة برنامج اعتماد جديد', en: 'Add new tier program' }) }}</span>
        </button>
      </div>

      <div v-if="b2bStore.tiers.length === 0" class="px-4 py-6 text-center text-sm text-slate-400">
        {{ langStore.t({ ar: 'لا توجد برامج اعتماد مضافة بعد.', en: 'No tier programs added yet.' }) }}
      </div>

      <div v-else class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-px bg-slate-200">
        <div
          v-for="tier in b2bStore.tiers"
          :key="tier.id"
          class="bg-white p-4 flex flex-col justify-between gap-3"
          :class="!tier.active ? 'opacity-65' : ''"
        >
          <div class="space-y-1.5">
            <div class="flex items-start justify-between gap-2">
              <div class="flex flex-wrap items-center gap-1.5 min-w-0">
                <span class="rounded-full px-2.5 py-0.5 text-xs font-bold border" :class="tierBadgeClass(tier.badgeColor)">
                  {{ langStore.t({ ar: tier.labelAr, en: tier.labelEn }) }}
                </span>
                <span v-if="!tier.active" class="rounded-full px-2 py-0.5 text-[11px] font-bold bg-slate-100 text-slate-500">
                  {{ langStore.t({ ar: 'معطل', en: 'Inactive' }) }}
                </span>
              </div>
              <span class="text-lg font-extrabold text-amber-700 tabular shrink-0">{{ tier.commissionRate }}%</span>
            </div>
            <p v-if="tier.descriptionAr || tier.descriptionEn" class="text-xs text-slate-500 leading-relaxed line-clamp-2">
              {{ langStore.t({ ar: tier.descriptionAr || tier.descriptionEn, en: tier.descriptionEn || tier.descriptionAr }) }}
            </p>
          </div>

          <div class="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
            <span class="text-slate-500 font-bold tabular">
              {{ langStore.t({ ar: `${tier.agentsCount} وكيل`, en: `${tier.agentsCount} agent(s)` }) }}
            </span>
            <div class="flex items-center gap-1">
              <button
                @click="openTierDrawer(tier)"
                :title="langStore.t({ ar: 'تعديل البرنامج', en: 'Edit tier' })"
                :aria-label="langStore.t({ ar: `تعديل ${tier.labelAr}`, en: `Edit ${tier.labelEn}` })"
                class="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <AppIcon name="edit" :size="15" />
              </button>
              <button
                @click="deleteTierHandler(tier)"
                :title="langStore.t({ ar: 'حذف البرنامج', en: 'Delete tier' })"
                :aria-label="langStore.t({ ar: `حذف ${tier.labelAr}`, en: `Delete ${tier.labelEn}` })"
                class="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
              >
                <AppIcon name="trash" :size="15" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Customers & Agents Control Panel -->
    <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h3 class="text-xl font-extrabold text-slate-900">
          {{ langStore.t({ ar: 'إدارة وكلاء وشركاء B2B والعملاء المعتمدين', en: 'Manage B2B agents, partners & approved clients' }) }}
        </h3>
        <p class="mt-1 text-sm text-slate-500">
          {{ langStore.t({ ar: 'التحكم الكامل في حسابات الوكلاء، ضبط نسب الخصم والعمولة الخاصة بكل حساب، شحن المحافظ وتحديث الحالات', en: 'Full control over agent accounts: set per-account discount and commission rates, top up wallets and update statuses' }) }}
        </p>
      </div>

      <!-- Top Action: Add New Agent / Customer -->
      <button
        @click="openAgentDrawer(null)"
        class="btn-primary btn-sm shrink-0"
      >
        <AppIcon name="plus" :size="16" />
        <span>{{ langStore.t({ ar: 'إضافة وكيل / عميل سياحي جديد', en: 'Add new agent / travel client' }) }}</span>
      </button>
    </div>

    <!-- Search & Filters Toolbar -->
    <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div class="relative w-full lg:max-w-sm">
        <AppIcon name="search" :size="16" class="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          v-model="b2bSearchQuery"
          type="text"
          :aria-label="langStore.t({ ar: 'بحث باسم الوكيل، المسؤول، الهاتف، أو الترخيص...', en: 'Search by agent name, contact, phone or license...' })"
          :placeholder="langStore.t({ ar: 'بحث باسم الوكيل، المسؤول، الهاتف، أو الترخيص...', en: 'Search by agent name, contact, phone or license...' })"
          class="field !py-2 !text-sm ps-10"
        />
      </div>

      <!-- Filter Tabs -->
      <div class="flex items-center gap-1.5 overflow-x-auto">
        <button
          @click="b2bStatusFilter = 'الكل'"
          class="rounded-full border px-3 py-1 text-xs font-bold whitespace-nowrap transition-colors"
          :class="b2bStatusFilter === 'الكل' ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'"
        >
          {{ langStore.t({ ar: 'الكل', en: 'All' }) }} ({{ b2bStore.registeredAgents.length }})
        </button>
        <button
          @click="b2bStatusFilter = 'approved'"
          class="rounded-full border px-3 py-1 text-xs font-bold whitespace-nowrap transition-colors"
          :class="b2bStatusFilter === 'approved' ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'"
        >
          {{ langStore.t({ ar: 'معتمد ومفعل', en: 'Approved & active' }) }} ({{ b2bStore.registeredAgents.filter(a => a.status === 'approved').length }})
        </button>
        <button
          @click="b2bStatusFilter = 'pending'"
          class="rounded-full border px-3 py-1 text-xs font-bold whitespace-nowrap transition-colors"
          :class="b2bStatusFilter === 'pending' ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'"
        >
          {{ langStore.t({ ar: 'معلق', en: 'Pending' }) }} ({{ b2bStore.registeredAgents.filter(a => a.status === 'pending').length }})
        </button>
        <button
          @click="b2bStatusFilter = 'suspended'"
          class="rounded-full border px-3 py-1 text-xs font-bold whitespace-nowrap transition-colors"
          :class="b2bStatusFilter === 'suspended' ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'"
        >
          {{ langStore.t({ ar: 'موقوف / مرفوض', en: 'Suspended / rejected' }) }} ({{ b2bStore.registeredAgents.filter(a => a.status === 'suspended' || a.status === 'rejected').length }})
        </button>
      </div>
    </div>

    <!-- Agents & Customers Table -->
    <div class="surface overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-start text-sm text-slate-700">
          <thead class="bg-slate-50 text-[13px] text-slate-500">
            <tr class="border-b border-slate-200">
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'كود الوكيل', en: 'Agent code' }) }}</th>
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'الشركة والمسؤول', en: 'Company & contact' }) }}</th>
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'بيانات الاتصال', en: 'Contact details' }) }}</th>
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'فئة الشريك', en: 'Partner tier' }) }}</th>
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'النسبة الخاصة (التحكم بالنسبة)', en: 'Custom rate (rate control)' }) }}</th>
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'رصيد المحفظة', en: 'Wallet balance' }) }}</th>
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'الحالة', en: 'Status' }) }}</th>
              <th class="px-4 py-3 text-end font-bold">{{ langStore.t({ ar: 'الإجراءات والتحكم', en: 'Actions & controls' }) }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="a in filteredAgents" :key="a.id" class="border-b border-slate-100 last:border-0 transition-colors hover:bg-slate-50">
              <!-- Agent ID -->
              <td class="px-4 py-3 font-mono text-[13px] font-bold text-amber-700 whitespace-nowrap">{{ a.id }}</td>

              <!-- Company & Contact -->
              <td class="px-4 py-3">
                <div class="font-bold text-slate-900">{{ a.companyName }}</div>
                <div class="text-xs text-slate-400">{{ langStore.t({ ar: 'ترخيص:', en: 'License:' }) }} <span class="font-mono text-slate-600">{{ a.licenseNumber }}</span></div>
              </td>

              <!-- Contact Details -->
              <td class="px-4 py-3">
                <div class="text-slate-800">{{ a.contactPerson }} ({{ a.country }})</div>
                <div class="font-mono text-xs text-slate-500" dir="ltr">{{ a.phone }}</div>
              </td>

              <!-- Tier -->
              <td class="px-4 py-3">
                <span class="rounded-full px-2.5 py-0.5 text-xs font-bold bg-slate-100 text-slate-700 whitespace-nowrap">
                  {{ a.tier }}
                </span>
              </td>

              <!-- Commission Rate with Quick Adjust Button -->
              <td class="px-4 py-3">
                <div class="inline-flex items-center gap-2 whitespace-nowrap">
                  <span class="font-extrabold text-slate-900 tabular">{{ a.commissionRate }}%</span>
                  <button
                    @click="openCommissionModal(a)"
                    class="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-amber-700 transition-colors hover:bg-amber-50"
                    :title="langStore.t({ ar: 'تعديل النسبة الخاصة بهذا الوكيل', en: 'Edit this agent\'s custom rate' })"
                  >
                    <AppIcon name="pen" :size="13" />
                    {{ langStore.t({ ar: 'تعديل', en: 'Edit' }) }}
                  </button>
                </div>
              </td>

              <!-- Wallet with Quick Top-Up Button -->
              <td class="px-4 py-3">
                <div class="inline-flex items-center gap-2 whitespace-nowrap">
                  <span class="font-extrabold text-slate-900 tabular">{{ formatKwd(a.walletBalanceKWD) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
                  <button
                    @click="openWalletModal(a)"
                    class="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-emerald-700 transition-colors hover:bg-emerald-50"
                    :title="langStore.t({ ar: 'شحن أو تعديل رصيد المحفظة', en: 'Top up or adjust wallet balance' })"
                  >
                    <AppIcon name="wallet" :size="13" />
                    {{ langStore.t({ ar: 'شحن', en: 'Top up' }) }}
                  </button>
                </div>
              </td>

              <!-- Status with Toggle -->
              <td class="px-4 py-3">
                <div class="flex flex-col items-start gap-1">
                  <span
                    class="rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap"
                    :class="a.status === 'approved'
                      ? 'bg-emerald-50 text-emerald-700'
                      : (a.status === 'pending' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700')"
                  >
                    {{ agentStatusLabel(a.status) }}
                  </span>

                  <div class="flex items-center gap-2 text-[11px]">
                    <button
                      v-if="a.status !== 'approved'"
                      @click="changeAgentStatus(a.id, 'approved')"
                      class="font-bold text-emerald-700 transition-colors hover:underline"
                    >
                      {{ langStore.t({ ar: '[تفعيل]', en: '[Activate]' }) }}
                    </button>
                    <button
                      v-if="a.status !== 'suspended'"
                      @click="changeAgentStatus(a.id, 'suspended')"
                      class="font-bold text-red-600 transition-colors hover:underline"
                    >
                      {{ langStore.t({ ar: '[إيقاف]', en: '[Suspend]' }) }}
                    </button>
                    <button
                      v-if="a.status !== 'pending'"
                      @click="changeAgentStatus(a.id, 'pending')"
                      class="font-bold text-amber-700 transition-colors hover:underline"
                    >
                      {{ langStore.t({ ar: '[تعليق]', en: '[Hold]' }) }}
                    </button>
                  </div>
                </div>
              </td>

              <!-- Actions -->
              <td class="px-4 py-3">
                <div class="flex items-center justify-end gap-1">
                  <button
                    :aria-label="langStore.t({ ar: 'تعديل بيانات الحساب', en: 'Edit account details' })"
                    :title="langStore.t({ ar: 'تعديل بيانات الحساب', en: 'Edit account details' })"
                    @click="openAgentDrawer(a)"
                    class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                  >
                    <AppIcon name="edit" :size="16" />
                  </button>

                  <button
                    :aria-label="langStore.t({ ar: 'التحكم في النسبة', en: 'Rate control' })"
                    :title="langStore.t({ ar: 'التحكم في النسبة', en: 'Rate control' })"
                    @click="openCommissionModal(a)"
                    class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-sm font-extrabold text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                  >
                    %
                  </button>

                  <button
                    :aria-label="langStore.t({ ar: 'شحن المحفظة', en: 'Top up wallet' })"
                    :title="langStore.t({ ar: 'شحن المحفظة', en: 'Top up wallet' })"
                    @click="openWalletModal(a)"
                    class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                  >
                    <AppIcon name="wallet" :size="16" />
                  </button>

                  <button
                    :aria-label="langStore.t({ ar: 'حذف الحساب', en: 'Delete account' })"
                    :title="langStore.t({ ar: 'حذف الحساب', en: 'Delete account' })"
                    @click="deleteAgentHandler(a)"
                    class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                  >
                    <AppIcon name="trash" :size="16" />
                  </button>
                </div>
              </td>
            </tr>

            <tr v-if="filteredAgents.length === 0">
              <td colspan="8" class="px-4 py-10 text-center text-sm text-slate-400">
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
import { formatKwd } from '../../../utils/pricing'

const { langStore, b2bStore, b2bSearchQuery, b2bStatusFilter, activeTiers, pendingAgents, approveAgentHandler, filteredAgents, openCommissionModal, openWalletModal, agentDocuments, loadAgentDocuments, downloadDocument, pendingTopups, topupReviewingId, reviewTopupHandler, changeAgentStatus, deleteAgentHandler, openAgentDrawer, openTierDrawer, deleteTierHandler, agentStatusLabel } = useAdmin()

const tierBadgeClass = (color) => {
  const map = {
    amber: 'bg-amber-50 text-amber-800 border-amber-200',
    slate: 'bg-slate-100 text-slate-700 border-slate-200',
    emerald: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    purple: 'bg-purple-50 text-purple-800 border-purple-200',
    blue: 'bg-blue-50 text-blue-800 border-blue-200',
    rose: 'bg-rose-50 text-rose-800 border-rose-200'
  }
  return map[color] || map.amber
}
</script>
