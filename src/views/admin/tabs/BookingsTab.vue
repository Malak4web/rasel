<template>
  <section class="space-y-5 animate-fadeIn">
    <div v-if="bookingStore.error" role="alert" class="rounded-2xl bg-red-50 border border-red-200 p-4 flex items-center justify-between gap-3 text-sm font-bold text-red-700">
      <span>{{ bookingStore.error }}</span>
      <button type="button" @click="bookingStore.fetchInquiries()" class="btn-secondary btn-sm shrink-0">{{ langStore.t({ ar: 'إعادة المحاولة', en: 'Retry' }) }}</button>
    </div>
    <!-- Sub-tab Switcher: Travelers Inquiries vs B2B Partner Bookings vs Contact Messages -->
    <div class="flex flex-wrap items-center gap-1 border-b border-slate-200">
      <button
        @click="bookingSection = 'inquiries'"
        class="-mb-px flex items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-bold transition-colors"
        :class="bookingSection === 'inquiries' ? 'border-amber-400 text-amber-700' : 'border-transparent text-slate-500 hover:text-slate-900'"
      >
        <AppIcon name="user" :size="16" />
        <span>{{ langStore.t({ ar: 'حجوزات واستفسارات الأفراد', en: 'Individual bookings & inquiries' }) }} ({{ bookingStore.recentInquiries.length }})</span>
      </button>
      <button
        @click="bookingSection = 'b2b'"
        class="-mb-px flex items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-bold transition-colors"
        :class="bookingSection === 'b2b' ? 'border-amber-400 text-amber-700' : 'border-transparent text-slate-500 hover:text-slate-900'"
      >
        <AppIcon name="briefcase" :size="16" />
        <span>{{ langStore.t({ ar: 'حجوزات وكلاء B2B والشركاء', en: 'B2B agent & partner bookings' }) }} ({{ b2bStore.b2bBookings.length }})</span>
      </button>
      <button
        @click="bookingSection = 'contact'"
        class="-mb-px flex items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-bold transition-colors"
        :class="bookingSection === 'contact' ? 'border-amber-400 text-amber-700' : 'border-transparent text-slate-500 hover:text-slate-900'"
      >
        <AppIcon name="mail" :size="16" />
        <span>{{ langStore.t({ ar: 'رسائل التواصل', en: 'Contact messages' }) }} ({{ bookingStore.contactMessages.length }})</span>
      </button>
    </div>

    <!-- Toolbar: search + status filter -->
    <div v-if="bookingSection !== 'contact'" class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div class="relative w-full lg:max-w-sm">
        <AppIcon name="search" :size="16" class="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          v-model="bookingSearch"
          type="text"
          :aria-label="bookingSection === 'inquiries' ? langStore.t({ ar: 'بحث باسم المسافر أو المرجع...', en: 'Search by traveler name or reference...' }) : langStore.t({ ar: 'بحث بالوكيل، المسافر، أو المرجع...', en: 'Search by agent, traveler or reference...' })"
          class="field !py-2 !text-sm ps-10"
          :placeholder="bookingSection === 'inquiries' ? langStore.t({ ar: 'بحث باسم المسافر أو المرجع...', en: 'Search by traveler name or reference...' }) : langStore.t({ ar: 'بحث بالوكيل، المسافر، أو المرجع...', en: 'Search by agent, traveler or reference...' })"
        />
      </div>

      <!-- Status Filter Pills -->
      <div class="flex items-center gap-1.5 flex-wrap">
        <button
          v-for="st in ['الكل', 'pending', 'confirmed', 'completed', 'cancelled']"
          :key="st"
          @click="bookingStatusFilter = st"
          :aria-pressed="bookingStatusFilter === st"
          class="rounded-full border px-3 py-1 text-xs font-bold transition-colors"
          :class="bookingStatusFilter === st ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'"
        >
          {{ st === 'الكل' ? langStore.t({ ar: 'الكل', en: 'All' }) : bookingStatusLabel(st) }}
        </button>
      </div>
    </div>

    <!-- Table 1: Passenger Inquiries Table -->
    <div v-if="bookingSection === 'inquiries'" class="surface overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-start text-sm">
          <thead class="bg-slate-50 text-[13px] text-slate-500">
            <tr class="border-b border-slate-200">
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'المرجع', en: 'Reference' }) }}</th>
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'العميل', en: 'Customer' }) }}</th>
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'الهاتف / واتساب', en: 'Phone / WhatsApp' }) }}</th>
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'البرنامج / الوجهة', en: 'Package / destination' }) }}</th>
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'الأفراد', en: 'Travelers' }) }}</th>
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'المبلغ التقريبي', en: 'Estimated amount' }) }}</th>
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'الحالة', en: 'Status' }) }}</th>
              <th class="px-4 py-3 text-end font-bold">{{ langStore.t({ ar: 'إجراءات', en: 'Actions' }) }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="b in filteredInquiries" :key="b.id" class="border-b border-slate-100 last:border-0 transition-colors hover:bg-slate-50">
              <td class="px-4 py-3 font-mono text-[13px] font-bold text-amber-700 whitespace-nowrap">{{ b.id }}</td>
              <td class="px-4 py-3 font-bold text-slate-900">{{ b.customerName }}</td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-2 whitespace-nowrap">
                  <span dir="ltr" class="text-slate-700">{{ b.phone }}</span>
                  <a
                    :href="`https://wa.me/${b.phone ? b.phone.replace(/[^0-9]/g, '') : ''}?text=${encodeURIComponent(langStore.t({ ar: `مرحباً ${b.customerName}، معك فريق شركة رسيل للسياحة بخصوص حجزك (${b.id}) لوجهة ${b.destination}`, en: `Hello ${b.customerName}, this is the Raseel Tourism team regarding your booking (${b.id}) to ${b.destination}` }))}`"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold bg-emerald-50 text-emerald-700 transition-colors hover:bg-emerald-100"
                    :title="langStore.t({ ar: 'محادثة واتساب فورية', en: 'Instant WhatsApp chat' })"
                  >
                    <AppIcon name="whatsapp" :size="13" />
                    {{ langStore.t({ ar: 'واتساب', en: 'WhatsApp' }) }}
                  </a>
                </div>
              </td>
              <td class="px-4 py-3 text-slate-700">{{ b.destination }}</td>
              <td class="px-4 py-3 text-slate-600 whitespace-nowrap">{{ b.travelersCount || 1 }} {{ langStore.t({ ar: 'أفراد', en: 'travelers' }) }}</td>
              <td class="px-4 py-3 font-bold text-slate-900 whitespace-nowrap">
                <span v-if="b.totalPriceKWD > 0" class="tabular">{{ formatKwd(b.totalPriceKWD) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
                <span v-else class="text-xs font-medium text-slate-500">{{ langStore.t({ ar: 'حسب العرض', en: 'On quote' }) }}</span>
              </td>
              <td class="px-4 py-3">
                <span
                  class="inline-block rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap"
                  :class="{
                    'bg-amber-50 text-amber-700': b.status === 'pending',
                    'bg-emerald-50 text-emerald-700': b.status === 'confirmed',
                    'bg-slate-100 text-slate-600': b.status === 'completed',
                    'bg-red-50 text-red-700': b.status === 'cancelled'
                  }"
                >
                  {{ bookingStatusLabel(b.status) }}
                </span>
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center justify-end gap-1">
                  <template v-if="authStore.can('bookings.manage')">
                    <button
                      v-if="b.status !== 'confirmed' && b.status !== 'completed'"
                      @click="changeInquiryStatus(b.id, 'confirmed')"
                      class="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-emerald-700 transition-colors hover:bg-emerald-50"
                    >
                      <AppIcon name="check" :size="14" />
                      {{ langStore.t({ ar: 'تأكيد', en: 'Confirm' }) }}
                    </button>
                    <button
                      v-if="b.status === 'confirmed'"
                      @click="changeInquiryStatus(b.id, 'completed')"
                      class="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100"
                    >
                      <AppIcon name="check-circle" :size="14" />
                      {{ langStore.t({ ar: 'إكمال', en: 'Complete' }) }}
                    </button>
                    <button
                      v-if="b.status !== 'cancelled'"
                      @click="changeInquiryStatus(b.id, 'cancelled')"
                      class="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-red-700 transition-colors hover:bg-red-50"
                    >
                      <AppIcon name="close" :size="14" />
                      {{ langStore.t({ ar: 'إلغاء', en: 'Cancel' }) }}
                    </button>
                  </template>
                  <button
                    v-if="authStore.can('bookings.delete')"
                    :aria-label="langStore.t({ ar: 'حذف السجل', en: 'Delete record' })"
                    :title="langStore.t({ ar: 'حذف السجل', en: 'Delete record' })"
                    @click="triggerDeleteConfirm(langStore.t({ ar: 'حذف الحجز', en: 'Delete booking' }), langStore.t({ ar: `هل أنت متأكد من حذف الحجز (${b.id}) الخاص بالعميل ${b.customerName}؟`, en: `Are you sure you want to delete booking (${b.id}) for customer ${b.customerName}?` }), () => bookingStore.deleteInquiry(b.id))"
                    class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                  >
                    <AppIcon name="trash" :size="16" />
                  </button>
                </div>
              </td>
            </tr>

            <tr v-if="filteredInquiries.length === 0">
              <td colspan="8" class="px-4 py-10 text-center text-sm text-slate-400">
                {{ langStore.t({ ar: 'لا توجد حجوزات أفراد مسجلة تطابق التصفية.', en: 'No individual bookings match the filter.' }) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Table 2: B2B Partner Bookings Table -->
    <div v-else-if="bookingSection === 'b2b'" class="surface overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-start text-sm">
          <thead class="bg-slate-50 text-[13px] text-slate-500">
            <tr class="border-b border-slate-200">
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'رقم الحجز', en: 'Booking no.' }) }}</th>
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'الوكالة / الشريك B2B', en: 'Agency / B2B partner' }) }}</th>
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'البرنامج السياحي', en: 'Tour package' }) }}</th>
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'المسافر والتاريخ', en: 'Traveler & date' }) }}</th>
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'سعر الجمهور', en: 'Public price' }) }}</th>
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'صافي الوكيل', en: 'Agent net' }) }}</th>
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'ربح الوكيل', en: 'Agent profit' }) }}</th>
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'حالة الحجز والسداد', en: 'Booking & payment status' }) }}</th>
              <th class="px-4 py-3 text-end font-bold">{{ langStore.t({ ar: 'الإجراءات والقسيمة', en: 'Actions & voucher' }) }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="b in filteredB2BBookings" :key="b.id" class="border-b border-slate-100 last:border-0 transition-colors hover:bg-slate-50">
              <td class="px-4 py-3 font-mono text-[13px] font-bold text-amber-700 whitespace-nowrap">{{ b.id }}</td>
              <td class="px-4 py-3">
                <div class="font-bold text-slate-900">{{ b.agentCompany }}</div>
                <div class="font-mono text-xs text-slate-400">{{ b.agentId }}</div>
              </td>
              <td class="px-4 py-3 text-slate-800">{{ b.packageName }}</td>
              <td class="px-4 py-3">
                <div class="text-slate-900">{{ b.leadPassenger }} ({{ b.passengersCount }} {{ langStore.t({ ar: 'أفراد', en: 'travelers' }) }})</div>
                <div class="text-xs text-slate-400">{{ b.travelDate }}</div>
              </td>
              <td class="px-4 py-3 text-slate-400 line-through whitespace-nowrap tabular">{{ formatKwd(b.regularTotalKWD) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</td>
              <td class="px-4 py-3 font-bold text-slate-900 whitespace-nowrap tabular">{{ formatKwd(b.agentNetTotalKWD) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</td>
              <td class="px-4 py-3 font-bold text-emerald-700 whitespace-nowrap tabular">+{{ formatKwd(b.agentProfitKWD) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</td>
              <td class="px-4 py-3">
                <div class="space-y-1">
                  <span
                    class="inline-block rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap"
                    :class="{
                      'bg-amber-50 text-amber-700': b.status === 'pending',
                      'bg-emerald-50 text-emerald-700': b.status === 'confirmed',
                      'bg-slate-100 text-slate-600': b.status === 'completed',
                      'bg-red-50 text-red-700': b.status === 'cancelled'
                    }"
                  >
                    {{ bookingStatusLabel(b.status) }}
                  </span>
                  <div class="text-xs text-slate-500">{{ b.paymentStatus }}</div>
                </div>
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center justify-end gap-1">
                  <template v-if="authStore.can('bookings.manage')">
                    <button
                      v-if="b.status !== 'confirmed' && b.status !== 'completed'"
                      @click="changeB2BBookingStatus(b.id, 'confirmed')"
                      class="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-emerald-700 transition-colors hover:bg-emerald-50"
                    >
                      <AppIcon name="check" :size="14" />
                      {{ langStore.t({ ar: 'تأكيد', en: 'Confirm' }) }}
                    </button>
                    <button
                      v-if="b.status === 'confirmed'"
                      @click="changeB2BBookingStatus(b.id, 'completed')"
                      class="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100"
                    >
                      <AppIcon name="check-circle" :size="14" />
                      {{ langStore.t({ ar: 'إكمال', en: 'Complete' }) }}
                    </button>
                    <button
                      v-if="b.status !== 'cancelled'"
                      @click="changeB2BBookingStatus(b.id, 'cancelled')"
                      class="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-red-700 transition-colors hover:bg-red-50"
                    >
                      <AppIcon name="close" :size="14" />
                      {{ langStore.t({ ar: 'إلغاء', en: 'Cancel' }) }}
                    </button>
                  </template>
                  <button
                    @click="viewB2BVoucher(b)"
                    class="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold text-slate-700 transition-colors hover:border-amber-300 hover:text-amber-700"
                  >
                    <AppIcon name="ticket" :size="14" />
                    <span>{{ langStore.t({ ar: 'القسيمة', en: 'Voucher' }) }}</span>
                  </button>
                  <button
                    v-if="authStore.can('bookings.delete')"
                    :aria-label="langStore.t({ ar: 'حذف حجز الوكيل', en: 'Delete agent booking' })"
                    :title="langStore.t({ ar: 'حذف حجز الوكيل (مع استرداد المحفظة)', en: 'Delete agent booking (refunds wallet)' })"
                    @click="triggerDeleteConfirm(langStore.t({ ar: 'حذف حجز وكيل B2B', en: 'Delete B2B booking' }), langStore.t({ ar: `هل أنت متأكد من حذف الحجز (${b.id})؟ سيتم استرداد المبلغ للمحفظة تلقائياً إن كان مدفوعاً منها.`, en: `Are you sure you want to delete booking (${b.id})? Any wallet payment will be refunded automatically.` }), () => b2bStore.deleteB2BBooking(b.id))"
                    class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                  >
                    <AppIcon name="trash" :size="15" />
                  </button>
                </div>
              </td>
            </tr>

            <tr v-if="filteredB2BBookings.length === 0">
              <td colspan="9" class="px-4 py-10 text-center text-sm text-slate-400">
                {{ langStore.t({ ar: 'لا توجد حجوزات وكلاء B2B مسجلة تطابق التصفية.', en: 'No B2B agent bookings match the filter.' }) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Table 3: Public Contact Messages -->
    <div v-else class="surface overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-start text-sm">
          <thead class="bg-slate-50 text-[13px] text-slate-500">
            <tr class="border-b border-slate-200">
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'المرجع', en: 'Reference' }) }}</th>
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'الاسم', en: 'Name' }) }}</th>
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'الهاتف / واتساب', en: 'Phone / WhatsApp' }) }}</th>
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'الموضوع والرسالة', en: 'Subject & message' }) }}</th>
              <th class="px-4 py-3 text-start font-bold">{{ langStore.t({ ar: 'الحالة', en: 'Status' }) }}</th>
              <th class="px-4 py-3 text-end font-bold">{{ langStore.t({ ar: 'إجراءات', en: 'Actions' }) }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="msg in bookingStore.contactMessages" :key="msg.id" class="border-b border-slate-100 last:border-0 transition-colors hover:bg-slate-50">
              <td class="px-4 py-3 font-mono text-[13px] font-bold text-amber-700 whitespace-nowrap">{{ msg.reference }}</td>
              <td class="px-4 py-3 font-bold text-slate-900">
                <div>{{ msg.name }}</div>
                <div v-if="msg.email" class="text-xs font-normal text-slate-500" dir="ltr">{{ msg.email }}</div>
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-2 whitespace-nowrap">
                  <span dir="ltr" class="text-slate-700">{{ msg.phone }}</span>
                  <a
                    v-if="msg.phone"
                    :href="`https://wa.me/${msg.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(langStore.t({ ar: `مرحباً ${msg.name}، شكراً لتواصلك مع شركة رسيل للسياحة بخصوص (${msg.reference})`, en: `Hello ${msg.name}, thank you for contacting Raseel Travels regarding (${msg.reference})` }))}`"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold bg-emerald-50 text-emerald-700 transition-colors hover:bg-emerald-100"
                    :title="langStore.t({ ar: 'الرد عبر واتساب', en: 'Reply on WhatsApp' })"
                  >
                    <AppIcon name="whatsapp" :size="13" />
                    {{ langStore.t({ ar: 'واتساب', en: 'WhatsApp' }) }}
                  </a>
                </div>
              </td>
              <td class="px-4 py-3 max-w-md">
                <div v-if="msg.subject" class="font-bold text-slate-900 text-xs">{{ msg.subject }}</div>
                <p class="text-slate-600 text-[13px] line-clamp-2">{{ msg.message }}</p>
              </td>
              <td class="px-4 py-3">
                <span
                  class="inline-block rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap"
                  :class="msg.handled_at ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'"
                >
                  {{ msg.handled_at ? langStore.t({ ar: 'تمت المعالجة', en: 'Handled' }) : langStore.t({ ar: 'جديد', en: 'New' }) }}
                </span>
              </td>
              <td class="px-4 py-3 text-end">
                <button
                  v-if="!msg.handled_at && authStore.can('bookings.manage')"
                  @click="markContactMessageHandled(msg)"
                  class="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold text-emerald-700 transition-colors hover:bg-emerald-50"
                >
                  <AppIcon name="check" :size="14" />
                  {{ langStore.t({ ar: 'تحديد كمقروء', en: 'Mark handled' }) }}
                </button>
              </td>
            </tr>
            <tr v-if="bookingStore.contactMessages.length === 0">
              <td colspan="6" class="px-4 py-10 text-center text-sm text-slate-400">
                {{ langStore.t({ ar: 'لا توجد رسائل تواصل حالياً.', en: 'No contact messages yet.' }) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>

<script setup>
// Admin tab "bookings" (split out of AdminDashboardView.vue)
import { useAdmin } from '../adminContext'
import { formatKwd } from '../../../utils/pricing'

const { langStore, authStore, b2bStore, bookingStore, triggerDeleteConfirm, bookingSection, bookingStatusFilter, bookingSearch, filteredInquiries, filteredB2BBookings, changeB2BBookingStatus, viewB2BVoucher, changeInquiryStatus, markContactMessageHandled, bookingStatusLabel } = useAdmin()
</script>
