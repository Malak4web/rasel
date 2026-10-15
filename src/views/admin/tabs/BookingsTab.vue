<template>
  <section class="space-y-6 animate-fadeIn">
    <!-- Sub-tab Switcher: Travelers Inquiries vs B2B Partner Bookings -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-3xl border border-slate-200 shadow-sm">
      <div class="flex items-center gap-2 p-1 bg-slate-100 rounded-2xl">
        <button
          @click="bookingSection = 'inquiries'"
          class="px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2"
          :class="bookingSection === 'inquiries' ? 'bg-white text-slate-900 font-black shadow-sm' : 'text-slate-600 hover:text-slate-900'"
        >
          <span>👤</span>
          <span>{{ langStore.t({ ar: 'حجوزات واستفسارات الأفراد', en: 'Individual bookings & inquiries' }) }} ({{ bookingStore.recentInquiries.length }})</span>
        </button>
        <button
          @click="bookingSection = 'b2b'"
          class="px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2"
          :class="bookingSection === 'b2b' ? 'bg-amber-400 text-slate-950 font-black shadow-sm' : 'text-slate-600 hover:text-slate-900'"
        >
          <span>💼</span>
          <span>{{ langStore.t({ ar: 'حجوزات وكلاء B2B والشركاء', en: 'B2B agent & partner bookings' }) }} ({{ b2bStore.b2bBookings.length }})</span>
        </button>
      </div>

      <!-- Status Filter Pills -->
      <div class="flex items-center gap-1.5 flex-wrap">
        <button
          v-for="st in ['الكل', 'pending', 'confirmed', 'completed', 'cancelled']"
          :key="st"
          @click="bookingStatusFilter = st"
          class="px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all"
          :class="bookingStatusFilter === st ? 'bg-slate-900 text-white font-black shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
        >
          {{ st === 'الكل' ? langStore.t({ ar: 'الكل', en: 'All' }) : bookingStatusLabel(st) }}
        </button>
      </div>

      <!-- Search Input -->
      <div class="w-full sm:w-64 relative">
        <input
          v-model="bookingSearch"
          type="text"
          class="w-full pl-8 pr-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-amber-500"
          :placeholder="bookingSection === 'inquiries' ? langStore.t({ ar: 'بحث باسم المسافر أو المرجع...', en: 'Search by traveler name or reference...' }) : langStore.t({ ar: 'بحث بالوكيل، المسافر، أو المرجع...', en: 'Search by agent, traveler or reference...' })"
        />
        <span class="absolute left-2.5 top-2.5 text-slate-400 text-xs">🔍</span>
      </div>
    </div>

    <!-- Table 1: Passenger Inquiries Table -->
    <div v-if="bookingSection === 'inquiries'" class="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden animate-fadeIn">
      <div class="overflow-x-auto">
        <table class="w-full text-right text-xs">
          <thead class="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
            <tr>
              <th class="p-4">{{ langStore.t({ ar: 'المرجع', en: 'Reference' }) }}</th>
              <th class="p-4">{{ langStore.t({ ar: 'العميل', en: 'Customer' }) }}</th>
              <th class="p-4">{{ langStore.t({ ar: 'الهاتف / واتساب', en: 'Phone / WhatsApp' }) }}</th>
              <th class="p-4">{{ langStore.t({ ar: 'البرنامج / الوجهة', en: 'Package / destination' }) }}</th>
              <th class="p-4">{{ langStore.t({ ar: 'الأفراد', en: 'Travelers' }) }}</th>
              <th class="p-4">{{ langStore.t({ ar: 'المبلغ التقريبي', en: 'Estimated amount' }) }}</th>
              <th class="p-4">{{ langStore.t({ ar: 'الحالة', en: 'Status' }) }}</th>
              <th class="p-4 text-center">{{ langStore.t({ ar: 'إجراءات', en: 'Actions' }) }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="b in filteredInquiries" :key="b.id" class="hover:bg-slate-50/80 transition-colors">
              <td class="p-4 font-mono font-bold text-amber-700">{{ b.id }}</td>
              <td class="p-4 font-bold text-slate-900">{{ b.customerName }}</td>
              <td class="p-4">
                <div class="flex items-center gap-2">
                  <span dir="ltr" class="font-semibold text-slate-700">{{ b.phone }}</span>
                  <a
                    :href="`https://wa.me/${b.phone ? b.phone.replace(/[^0-9]/g, '') : ''}?text=${encodeURIComponent(langStore.t({ ar: `مرحباً ${b.customerName}، معك فريق شركة رسيل للسياحة بخصوص حجزك (${b.id}) لوجهة ${b.destination}`, en: `Hello ${b.customerName}, this is the Raseel Tourism team regarding your booking (${b.id}) to ${b.destination}` }))}`"
                    target="_blank"
                    class="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 hover:bg-emerald-200 text-[10px] font-bold"
                    :title="langStore.t({ ar: 'محادثة واتساب فورية', en: 'Instant WhatsApp chat' })"
                  >
                    {{ langStore.t({ ar: 'واتساب 💬', en: 'WhatsApp 💬' }) }}
                  </a>
                </div>
              </td>
              <td class="p-4 text-slate-700 font-medium">{{ b.destination }}</td>
              <td class="p-4 text-slate-600 font-semibold">{{ b.travelersCount || 1 }} {{ langStore.t({ ar: 'أفراد', en: 'travelers' }) }}</td>
              <td class="p-4 font-bold text-slate-900 font-display">{{ b.totalPriceKWD || 150 }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</td>
              <td class="p-4">
                <span
                  class="px-2.5 py-1 rounded-full text-[11px] font-bold inline-block"
                  :class="{
                    'bg-amber-100 text-amber-800 border border-amber-200': b.status === 'pending',
                    'bg-emerald-100 text-emerald-800 border border-emerald-200': b.status === 'confirmed',
                    'bg-blue-100 text-blue-800 border border-blue-200': b.status === 'completed',
                    'bg-red-100 text-red-800 border border-red-200': b.status === 'cancelled'
                  }"
                >
                  {{ bookingStatusLabel(b.status) }}
                </span>
              </td>
              <td class="p-4 text-center">
                <div class="flex items-center justify-center gap-1.5">
                  <button
                    v-if="b.status !== 'confirmed'"
                    @click="changeInquiryStatus(b.id, 'confirmed')"
                    class="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-[10px] font-bold border border-emerald-200"
                  >
                    {{ langStore.t({ ar: 'تأكيد ✓', en: 'Confirm ✓' }) }}
                  </button>
                  <button
                    v-if="b.status === 'confirmed'"
                    @click="changeInquiryStatus(b.id, 'completed')"
                    class="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-[10px] font-bold border border-blue-200"
                  >
                    {{ langStore.t({ ar: 'إكمال', en: 'Complete' }) }}
                  </button>
                  <button
                    v-if="b.status !== 'cancelled'"
                    @click="changeInquiryStatus(b.id, 'cancelled')"
                    class="px-2.5 py-1 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 text-[10px] font-bold border border-red-200"
                  >
                    {{ langStore.t({ ar: 'إلغاء ✕', en: 'Cancel ✕' }) }}
                  </button>
                  <button
                    @click="triggerDeleteConfirm(langStore.t({ ar: 'حذف الحجز', en: 'Delete booking' }), langStore.t({ ar: `هل أنت متأكد من حذف الحجز (${b.id}) الخاص بالعميل ${b.customerName}؟`, en: `Are you sure you want to delete booking (${b.id}) for customer ${b.customerName}?` }), () => bookingStore.deleteInquiry(b.id))"
                    class="p-1 rounded-lg text-slate-400 hover:text-red-600 transition-colors"
                    :title="langStore.t({ ar: 'حذف السجل', en: 'Delete record' })"
                  >
                    🗑️
                  </button>
                </div>
              </td>
            </tr>

            <tr v-if="filteredInquiries.length === 0">
              <td colspan="8" class="p-8 text-center text-slate-400 text-xs">
                {{ langStore.t({ ar: 'لا توجد حجوزات أفراد مسجلة تطابق التصفية.', en: 'No individual bookings match the filter.' }) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Table 2: B2B Partner Bookings Table -->
    <div v-else class="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden animate-fadeIn">
      <div class="overflow-x-auto">
        <table class="w-full text-right text-xs">
          <thead class="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
            <tr>
              <th class="p-4">{{ langStore.t({ ar: 'رقم الحجز', en: 'Booking no.' }) }}</th>
              <th class="p-4">{{ langStore.t({ ar: 'الوكالة / الشريك B2B', en: 'Agency / B2B partner' }) }}</th>
              <th class="p-4">{{ langStore.t({ ar: 'البرنامج السياحي', en: 'Tour package' }) }}</th>
              <th class="p-4">{{ langStore.t({ ar: 'المسافر والتاريخ', en: 'Traveler & date' }) }}</th>
              <th class="p-4">{{ langStore.t({ ar: 'سعر الجمهور', en: 'Public price' }) }}</th>
              <th class="p-4 text-emerald-700 font-bold">{{ langStore.t({ ar: 'صافي الوكيل', en: 'Agent net' }) }}</th>
              <th class="p-4 text-amber-700 font-bold">{{ langStore.t({ ar: 'ربح الوكيل', en: 'Agent profit' }) }}</th>
              <th class="p-4">{{ langStore.t({ ar: 'حالة الحجز والسداد', en: 'Booking & payment status' }) }}</th>
              <th class="p-4 text-center">{{ langStore.t({ ar: 'الإجراءات والقسيمة', en: 'Actions & voucher' }) }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 font-medium">
            <tr v-for="b in filteredB2BBookings" :key="b.id" class="hover:bg-slate-50/80 transition-colors">
              <td class="p-4 font-mono font-bold text-amber-700">{{ b.id }}</td>
              <td class="p-4 font-bold text-slate-900">
                <div>{{ b.agentCompany }}</div>
                <div class="text-[10px] font-mono text-slate-400 font-normal">{{ b.agentId }}</div>
              </td>
              <td class="p-4 font-bold text-slate-800">{{ b.packageName }}</td>
              <td class="p-4">
                <div class="text-slate-900 font-semibold">{{ b.leadPassenger }} ({{ b.passengersCount }} {{ langStore.t({ ar: 'أفراد', en: 'travelers' }) }})</div>
                <div class="text-[10px] text-slate-400">{{ b.travelDate }}</div>
              </td>
              <td class="p-4 text-slate-400 line-through">{{ b.regularTotalKWD }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</td>
              <td class="p-4 font-bold text-emerald-700">{{ b.agentNetTotalKWD }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</td>
              <td class="p-4 font-bold text-amber-700">+{{ b.agentProfitKWD }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</td>
              <td class="p-4">
                <div class="space-y-1">
                  <span
                    class="px-2 py-0.5 rounded-full text-[10px] font-bold inline-block"
                    :class="b.status === 'confirmed' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-amber-100 text-amber-800 border border-amber-200'"
                  >
                    {{ bookingStatusLabel(b.status) }}
                  </span>
                  <div class="text-[10px] text-slate-500 font-medium">{{ b.paymentStatus }}</div>
                </div>
              </td>
              <td class="p-4 text-center">
                <div class="flex items-center justify-center gap-1.5">
                  <button
                    v-if="b.status !== 'confirmed'"
                    @click="changeB2BBookingStatus(b.id, 'confirmed')"
                    class="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-[10px] font-bold border border-emerald-200"
                  >
                    {{ langStore.t({ ar: 'تأكيد ✓', en: 'Confirm ✓' }) }}
                  </button>
                  <button
                    v-if="b.status === 'confirmed'"
                    @click="changeB2BBookingStatus(b.id, 'completed')"
                    class="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-[10px] font-bold border border-blue-200"
                  >
                    {{ langStore.t({ ar: 'إكمال', en: 'Complete' }) }}
                  </button>
                  <button
                    @click="viewB2BVoucher(b)"
                    class="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold text-[10px] border border-amber-200 flex items-center gap-1"
                  >
                    <span>🧾</span>
                    <span>{{ langStore.t({ ar: 'القسيمة', en: 'Voucher' }) }}</span>
                  </button>
                </div>
              </td>
            </tr>

            <tr v-if="filteredB2BBookings.length === 0">
              <td colspan="9" class="p-8 text-center text-slate-400 text-xs">
                {{ langStore.t({ ar: 'لا توجد حجوزات وكلاء B2B مسجلة تطابق التصفية.', en: 'No B2B agent bookings match the filter.' }) }}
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

const { langStore, b2bStore, bookingStore, triggerDeleteConfirm, bookingSection, bookingStatusFilter, bookingSearch, filteredInquiries, filteredB2BBookings, changeB2BBookingStatus, viewB2BVoucher, changeInquiryStatus, bookingStatusLabel } = useAdmin()
</script>
