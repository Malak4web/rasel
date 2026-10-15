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
          <span>حجوزات واستفسارات الأفراد ({{ bookingStore.recentInquiries.length }})</span>
        </button>
        <button
          @click="bookingSection = 'b2b'"
          class="px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2"
          :class="bookingSection === 'b2b' ? 'bg-amber-400 text-slate-950 font-black shadow-sm' : 'text-slate-600 hover:text-slate-900'"
        >
          <span>💼</span>
          <span>حجوزات وكلاء B2B والشركاء ({{ b2bStore.b2bBookings.length }})</span>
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
          {{ st === 'الكل' ? st : bookingStatusLabel(st) }}
        </button>
      </div>

      <!-- Search Input -->
      <div class="w-full sm:w-64 relative">
        <input
          v-model="bookingSearch"
          type="text"
          class="w-full pl-8 pr-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-amber-500"
          :placeholder="bookingSection === 'inquiries' ? 'بحث باسم المسافر أو المرجع...' : 'بحث بالوكيل، المسافر، أو المرجع...'"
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
              <th class="p-4">المرجع</th>
              <th class="p-4">العميل</th>
              <th class="p-4">الهاتف / واتساب</th>
              <th class="p-4">البرنامج / الوجهة</th>
              <th class="p-4">الأفراد</th>
              <th class="p-4">المبلغ التقريبي</th>
              <th class="p-4">الحالة</th>
              <th class="p-4 text-center">إجراءات</th>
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
                    :href="`https://wa.me/${b.phone ? b.phone.replace(/[^0-9]/g, '') : ''}?text=${encodeURIComponent(`مرحباً ${b.customerName}، معك فريق شركة رسيل للسياحة بخصوص حجزك (${b.id}) لوجهة ${b.destination}`)}`"
                    target="_blank"
                    class="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 hover:bg-emerald-200 text-[10px] font-bold"
                    title="محادثة واتساب فورية"
                  >
                    واتساب 💬
                  </a>
                </div>
              </td>
              <td class="p-4 text-slate-700 font-medium">{{ b.destination }}</td>
              <td class="p-4 text-slate-600 font-semibold">{{ b.travelersCount || 1 }} أفراد</td>
              <td class="p-4 font-bold text-slate-900 font-display">{{ b.totalPriceKWD || 150 }} د.ك</td>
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
                    تأكيد ✓
                  </button>
                  <button
                    v-if="b.status === 'confirmed'"
                    @click="changeInquiryStatus(b.id, 'completed')"
                    class="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-[10px] font-bold border border-blue-200"
                  >
                    إكمال
                  </button>
                  <button
                    v-if="b.status !== 'cancelled'"
                    @click="changeInquiryStatus(b.id, 'cancelled')"
                    class="px-2.5 py-1 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 text-[10px] font-bold border border-red-200"
                  >
                    إلغاء ✕
                  </button>
                  <button
                    @click="triggerDeleteConfirm('حذف الحجز', `هل أنت متأكد من حذف الحجز (${b.id}) الخاص بالعميل ${b.customerName}؟`, () => bookingStore.deleteInquiry(b.id))"
                    class="p-1 rounded-lg text-slate-400 hover:text-red-600 transition-colors"
                    title="حذف السجل"
                  >
                    🗑️
                  </button>
                </div>
              </td>
            </tr>

            <tr v-if="filteredInquiries.length === 0">
              <td colspan="8" class="p-8 text-center text-slate-400 text-xs">
                لا توجد حجوزات أفراد مسجلة تطابق التصفية.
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
              <th class="p-4">رقم الحجز</th>
              <th class="p-4">الوكالة / الشريك B2B</th>
              <th class="p-4">البرنامج السياحي</th>
              <th class="p-4">المسافر والتاريخ</th>
              <th class="p-4">سعر الجمهور</th>
              <th class="p-4 text-emerald-700 font-bold">صافي الوكيل</th>
              <th class="p-4 text-amber-700 font-bold">ربح الوكيل</th>
              <th class="p-4">حالة الحجز والسداد</th>
              <th class="p-4 text-center">الإجراءات والقسيمة</th>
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
                <div class="text-slate-900 font-semibold">{{ b.leadPassenger }} ({{ b.passengersCount }} أفراد)</div>
                <div class="text-[10px] text-slate-400">{{ b.travelDate }}</div>
              </td>
              <td class="p-4 text-slate-400 line-through">{{ b.regularTotalKWD }} د.ك</td>
              <td class="p-4 font-bold text-emerald-700">{{ b.agentNetTotalKWD }} د.ك</td>
              <td class="p-4 font-bold text-amber-700">+{{ b.agentProfitKWD }} د.ك</td>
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
                    تأكيد ✓
                  </button>
                  <button
                    v-if="b.status === 'confirmed'"
                    @click="changeB2BBookingStatus(b.id, 'completed')"
                    class="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-[10px] font-bold border border-blue-200"
                  >
                    إكمال
                  </button>
                  <button
                    @click="viewB2BVoucher(b)"
                    class="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold text-[10px] border border-amber-200 flex items-center gap-1"
                  >
                    <span>🧾</span>
                    <span>القسيمة</span>
                  </button>
                </div>
              </td>
            </tr>

            <tr v-if="filteredB2BBookings.length === 0">
              <td colspan="9" class="p-8 text-center text-slate-400 text-xs">
                لا توجد حجوزات وكلاء B2B مسجلة تطابق التصفية.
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

const { b2bStore, bookingStore, triggerDeleteConfirm, bookingSection, bookingStatusFilter, bookingSearch, filteredInquiries, filteredB2BBookings, changeB2BBookingStatus, viewB2BVoucher, changeInquiryStatus, bookingStatusLabel } = useAdmin()
</script>
