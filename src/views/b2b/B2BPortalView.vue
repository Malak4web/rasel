<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
    <!-- Header with Agent Profile Bar (Prominent Travel Photography Banner) -->
    <div class="relative overflow-hidden py-8 px-6 sm:px-10 rounded-3xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
      <div class="absolute inset-0 z-0 pointer-events-none">
        <img
          src="https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=2000&q=85"
          alt="B2B Lounge"
          class="w-full h-full object-cover object-center"
        />
        <div class="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-950/85 to-slate-950/70"></div>
      </div>
      <div class="relative z-10 flex items-center gap-4">
        <div class="w-16 h-16 rounded-2xl bg-amber-400 flex items-center justify-center text-slate-950 font-black text-2xl shadow-lg">
          💼
        </div>
        <div>
          <div class="flex items-center gap-2">
            <h1 class="text-xl sm:text-2xl font-black text-white drop-shadow-sm">{{ b2bStore.currentAgent?.companyName || langStore.t({ ar: 'وكيل سياحي معتمد', en: 'Authorized Travel Agent' }) }}</h1>
            <span class="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-400/30">
              {{ agentStatusLabel(b2bStore.currentAgent?.status) }}
            </span>
          </div>
          <div class="text-xs text-slate-300 flex flex-wrap gap-4 mt-1 font-medium">
            <span>{{ langStore.t({ ar: 'رقم الترخيص: ', en: 'License: ' }) }} <strong class="text-white">{{ b2bStore.currentAgent?.licenseNumber || 'TR-KW-44912' }}</strong></span>
            <span>•</span>
            <span>{{ langStore.t({ ar: 'فئة الشريك: ', en: 'Tier: ' }) }} <strong class="text-amber-400">{{ b2bStore.currentAgent?.tier || 'Gold Partner' }}</strong></span>
            <span>•</span>
            <span>{{ langStore.t({ ar: 'نسبة العمولة والخصم: ', en: 'Commission: ' }) }} <strong class="text-emerald-400 font-bold">{{ commissionRate }}%</strong></span>
          </div>
        </div>
      </div>

      <div class="relative z-10 flex items-center gap-4">
        <div class="text-right rtl:text-right ltr:text-left pr-4 rtl:pr-0 rtl:pl-4 border-r rtl:border-r-0 rtl:border-l border-white/10">
          <div class="text-[11px] text-slate-300 font-medium">{{ langStore.t({ ar: 'رصيد المحفظة الائتمانية', en: 'Credit Balance' }) }}</div>
          <div class="text-xl font-black text-amber-400 font-display">{{ b2bStore.currentAgent?.walletBalanceKWD || 0 }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</div>
        </div>

        <router-link
          to="/customer/dashboard"
          class="px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 flex items-center gap-1.5 transition-all"
        >
          <span>💼</span>
          <span>{{ langStore.t({ ar: 'لوحة حساب العميل', en: 'Client Dashboard' }) }}</span>
          <span>←</span>
        </router-link>

        <button @click="showNewBookingModal = true" class="px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-md flex items-center gap-2 transition-all">
          <span>+</span>
          <span>{{ langStore.t({ ar: 'حجز رحلة جديدة للعميل', en: 'New Client Booking' }) }}</span>
        </button>
      </div>
    </div>

    <!-- 5 Steps Workflow Ribbon -->
    <div class="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
      <div class="text-xs font-black text-amber-700 mb-4 flex items-center gap-2">
        <span>🔄</span>
        <span>{{ langStore.t({ ar: 'رحلة الحجز داخل نظام B2B', en: 'B2B Booking Lifecycle Workflow' }) }}</span>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs">
        <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
          <div class="text-amber-700 font-bold">01. {{ langStore.t({ ar: 'تسجيل الوكيل', en: 'Registration' }) }}</div>
          <div class="text-slate-500 text-[11px]">{{ langStore.t({ ar: 'إنشاء حساب بالسجل والترخيص', en: 'Verified via commercial license' }) }}</div>
        </div>
        <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
          <div class="text-amber-700 font-bold">02. {{ langStore.t({ ar: 'اعتماد الحساب', en: 'Account Approval' }) }}</div>
          <div class="text-slate-500 text-[11px]">{{ langStore.t({ ar: 'تفعيل الحساب وتحديد الأسعار', en: 'Pricing tier & rates activated' }) }}</div>
        </div>
        <div class="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 space-y-1 shadow-sm">
          <div class="text-amber-900 font-bold">03. {{ langStore.t({ ar: 'التصفح والاختيار', en: 'Browse & Select' }) }}</div>
          <div class="text-amber-700 text-[11px] font-semibold">{{ langStore.t({ ar: 'عرض أسعار الوكلاء الصافية', en: 'View wholesale net rates' }) }}</div>
        </div>
        <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
          <div class="text-amber-700 font-bold">04. {{ langStore.t({ ar: 'إرسال الحجز', en: 'Submit Booking' }) }}</div>
          <div class="text-slate-500 text-[11px]">{{ langStore.t({ ar: 'إدخال بيانات المسافرين والتواريخ', en: 'Passenger manifests & dates' }) }}</div>
        </div>
        <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
          <div class="text-amber-700 font-bold">05. {{ langStore.t({ ar: 'التأكيد والمتابعة', en: 'Instant Confirmation' }) }}</div>
          <div class="text-slate-500 text-[11px]">{{ langStore.t({ ar: 'إشعار فوري ومتابعة الحالة', en: 'Real-time status tracking' }) }}</div>
        </div>
      </div>
    </div>

    <!-- Main Tabs: 1) B2B Net Rates Catalog, 2) Bookings Ledger -->
    <div class="flex items-center gap-4 border-b border-slate-200 pb-3 text-sm font-bold">
      <button
        @click="activeView = 'catalog'"
        class="pb-2 px-2 transition-colors relative"
        :class="activeView === 'catalog' ? 'text-amber-700 font-black' : 'text-slate-500 hover:text-slate-900'"
      >
        <span>🛍️ {{ langStore.t({ ar: 'كتالوج البرامج بأسعار الوكيل المخفضة', en: 'B2B Net Wholesale Packages' }) }}</span>
        <span v-if="activeView === 'catalog'" class="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-500"></span>
      </button>

      <button
        @click="activeView = 'ledger'"
        class="pb-2 px-2 transition-colors relative"
        :class="activeView === 'ledger' ? 'text-amber-700 font-black' : 'text-slate-500 hover:text-slate-900'"
      >
        <span>📑 {{ langStore.t({ ar: 'سجل حجوزات الوكالة والفواتير', en: 'Agency Bookings Ledger & Invoices' }) }}</span>
        <span class="ml-1.5 rtl:ml-0 rtl:mr-1.5 px-2 py-0.5 rounded-full bg-amber-100 text-[11px] text-amber-800 font-bold">
          {{ myBookings.length }}
        </span>
        <span v-if="activeView === 'ledger'" class="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-500"></span>
      </button>
    </div>

    <!-- VIEW 1: B2B PACKAGES CATALOG WITH NET RATES -->
    <div v-if="activeView === 'catalog'" class="space-y-6">
      <div class="flex items-center justify-between text-xs text-slate-500 font-medium">
        <div>{{ langStore.t({ ar: 'الأسعار المعروضة أدناه خاصة بحسابك التجاري وتشمل خصم العمولة تلقائياً.', en: 'All prices shown below reflect your wholesale discounted partner tier.' }) }}</div>
        <div class="font-bold text-emerald-700">✓ {{ langStore.t({ ar: 'خصم الشريك الذهبي مفعّل: ', en: 'Gold Partner Discount: ' }) }} {{ commissionRate }}%</div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div
          v-for="pkg in packagesData"
          :key="pkg.id"
          class="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-sm hover:border-amber-400 hover:shadow-xl transition-all flex flex-col justify-between"
        >
          <div class="space-y-3">
            <div class="h-44 rounded-2xl overflow-hidden relative shadow-sm">
              <img :src="pkg.coverImage" :alt="langStore.t(pkg.title)" class="w-full h-full object-cover" />
              <div class="absolute top-2.5 right-2.5 rtl:right-2.5 rtl:left-auto px-2.5 py-1 rounded-lg bg-emerald-500 text-white font-black text-[10px] shadow">
                {{ langStore.t({ ar: 'خصم الوكيل ' + commissionRate + '%', en: 'Agent Discount ' + commissionRate + '%' }) }}
              </div>
            </div>

            <div class="text-xs font-bold text-slate-500">📍 {{ langStore.t(pkg.destinationName) }} • ⏳ {{ pkg.durationDays }} {{ langStore.t({ ar: 'أيام', en: 'days' }) }}</div>
            <h3 class="font-bold text-slate-900 text-base line-clamp-1">{{ langStore.t(pkg.title) }}</h3>
          </div>

          <div class="pt-4 border-t border-slate-100 space-y-3">
            <div class="flex items-end justify-between">
              <div>
                <div class="text-[11px] text-slate-400 line-through">{{ pkg.priceKWD }} {{ langStore.t({ ar: 'د.ك (سعر الجمهور)', en: 'KWD (public price)' }) }}</div>
                <div class="text-2xl font-black text-emerald-700 font-display">
                  {{ calculateNetPrice(pkg.priceKWD) }} <span class="text-xs font-bold text-slate-600">{{ langStore.t({ ar: 'د.ك صافي', en: 'KWD net' }) }}</span>
                </div>
              </div>
              <div class="text-right rtl:text-right ltr:text-left text-xs font-black text-amber-700">
                +{{ calculateProfit(pkg.priceKWD) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}
                <div class="text-[10px] text-slate-500 font-medium">{{ langStore.t({ ar: 'ربحك بالراكب', en: 'Your profit per passenger' }) }}</div>
              </div>
            </div>

            <button
              @click="openDirectBooking(pkg)"
              class="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs shadow transition-all"
            >
              {{ langStore.t({ ar: 'إدخال حجز للعميل الآن', en: 'Book for Passenger' }) }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- VIEW 2: BOOKINGS LEDGER & INVOICES -->
    <div v-if="activeView === 'ledger'" class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
      <div class="p-6 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h2 class="font-bold text-slate-900 text-lg">{{ langStore.t({ ar: 'سجل حجوزات الوكالة', en: 'Agency Bookings Ledger' }) }}</h2>
          <p class="text-xs text-slate-500 font-medium">{{ langStore.t({ ar: 'متابعة لحظية لحالة الحجوزات وإصدار الفسوح والفواتير', en: 'Real-time booking manifest and billing status' }) }}</p>
        </div>

        <button @click="showNewBookingModal = true" class="px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs shadow-sm">
          + {{ langStore.t({ ar: 'حجز جديد', en: 'New Booking' }) }}
        </button>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-xs text-right rtl:text-right ltr:text-left text-slate-700">
          <thead class="bg-slate-50 text-slate-600 uppercase tracking-wider text-[11px] border-b border-slate-200">
            <tr>
              <th class="py-4 px-6">{{ langStore.t({ ar: 'رقم الحجز', en: 'Booking ID' }) }}</th>
              <th class="py-4 px-6">{{ langStore.t({ ar: 'البرنامج السياحي', en: 'Tour Package' }) }}</th>
              <th class="py-4 px-6">{{ langStore.t({ ar: 'اسم المسافر الرئيسي', en: 'Lead Passenger' }) }}</th>
              <th class="py-4 px-6">{{ langStore.t({ ar: 'الأعداد والتاريخ', en: 'Pax & Date' }) }}</th>
              <th class="py-4 px-6">{{ langStore.t({ ar: 'صافي الوكيل', en: 'Net Total' }) }}</th>
              <th class="py-4 px-6">{{ langStore.t({ ar: 'ربح الوكالة', en: 'Profit' }) }}</th>
              <th class="py-4 px-6">{{ langStore.t({ ar: 'حالة الحجز', en: 'Status' }) }}</th>
              <th class="py-4 px-6">{{ langStore.t({ ar: 'حالة السداد', en: 'Payment' }) }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 font-medium">
            <tr v-for="booking in myBookings" :key="booking.id" class="hover:bg-slate-50 transition-colors">
              <td class="py-4 px-6 font-mono font-bold text-amber-700">{{ booking.id }}</td>
              <td class="py-4 px-6 font-bold text-slate-900">{{ booking.packageName }}</td>
              <td class="py-4 px-6">{{ booking.leadPassenger }}</td>
              <td class="py-4 px-6">
                <div>{{ booking.passengersCount }} {{ langStore.t({ ar: 'مسافرين', en: 'passengers' }) }}</div>
                <div class="text-[10px] text-slate-400">{{ booking.travelDate }}</div>
              </td>
              <td class="py-4 px-6 font-bold text-emerald-700">{{ booking.agentNetTotalKWD }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</td>
              <td class="py-4 px-6 font-bold text-amber-700">+{{ booking.agentProfitKWD }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</td>
              <td class="py-4 px-6">
                <span
                  class="px-2.5 py-1 rounded-full text-[10px] font-bold"
                  :class="booking.status === 'confirmed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-800 border border-amber-200'"
                >
                  {{ bookingStatusLabel(booking.status) }}
                </span>
              </td>
              <td class="py-4 px-6">
                <span class="text-slate-600 font-semibold">{{ booking.paymentStatus }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- MODAL: SUBMIT NEW B2B BOOKING (Light Theme) -->
    <div v-if="showNewBookingModal" v-dialog="() => (showNewBookingModal = false)" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/30 backdrop-blur-sm animate-fadeIn">
      <div class="relative w-full max-w-2xl bg-white border border-slate-200 rounded-3xl shadow-2xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
        <button @click="showNewBookingModal = false" class="absolute top-4 left-4 rtl:left-auto rtl:right-4 p-2 text-slate-400 hover:text-slate-700" :aria-label="langStore.t({ ar: 'إغلاق', en: 'Close' })">
          <span aria-hidden="true">✕</span>
        </button>

        <div class="pb-6 border-b border-slate-100">
          <div class="text-xs font-bold text-amber-700 uppercase">💼 {{ langStore.t({ ar: 'بوابة وكلاء رسيل B2B', en: 'Raseel B2B Agent Portal' }) }}</div>
          <h3 class="text-xl font-bold text-slate-900 mt-1">{{ langStore.t({ ar: 'إدخال حجز فوري للمسافر', en: 'New B2B Booking Engine' }) }}</h3>
          <p class="text-xs text-slate-500 font-medium">{{ langStore.t({ ar: 'يتم تطبيق نسبة خصم الوكيل الصافية فوراً', en: 'Wholesale net commission applied automatically' }) }}</p>
        </div>

        <form @submit.prevent="submitB2BBooking" class="space-y-4 pt-6 text-sm">
          <div v-if="submitError" role="alert" class="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">{{ submitError }}</div>
          <div>
            <label for="b2bportal-field-1" class="block text-xs font-bold text-slate-700 mb-1.5">{{ langStore.t({ ar: 'اختر البرنامج السياحي *', en: 'Select Tour Package *' }) }}</label>
            <select id="b2bportal-field-1" v-model="bookingForm.selectedPkg" @change="onPackageSelect" required class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs">
              <option v-for="pkg in packagesData" :key="pkg.id" :value="pkg">
                {{ pkg.title.ar }} - ({{ langStore.t({ ar: 'سعر الجمهور:', en: 'Public price:' }) }} {{ pkg.priceKWD }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }} / {{ langStore.t({ ar: 'صافي الوكيل:', en: 'Agent net:' }) }} {{ calculateNetPrice(pkg.priceKWD) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }})
              </option>
            </select>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label for="b2bportal-field-2" class="block text-xs font-bold text-slate-700 mb-1.5">{{ langStore.t({ ar: 'اسم المسافر الرئيسي (Lead Pax) *', en: 'Lead Passenger Name *' }) }}</label>
              <input id="b2bportal-field-2" v-model="bookingForm.leadPassenger" required type="text" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs" :placeholder="langStore.t({ ar: 'مطابق للجواز', en: 'As shown in passport' })" />
            </div>

            <div>
              <label for="b2bportal-field-3" class="block text-xs font-bold text-slate-700 mb-1.5">{{ langStore.t({ ar: 'رقم هاتف المسافر *', en: 'Passenger Phone *' }) }}</label>
              <input id="b2bportal-field-3" v-model="bookingForm.passengerPhone" required type="tel" dir="ltr" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs" placeholder="+965 xxxxxxxx" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label for="b2bportal-field-4" class="block text-xs font-bold text-slate-700 mb-1.5">{{ langStore.t({ ar: 'عدد المسافرين *', en: 'Number of Passengers *' }) }}</label>
              <input id="b2bportal-field-4" v-model.number="bookingForm.passengersCount" required type="number" min="1" max="50" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs" />
            </div>

            <div>
              <label for="b2bportal-field-5" class="block text-xs font-bold text-slate-700 mb-1.5">{{ langStore.t({ ar: 'تاريخ بدء الرحلة *', en: 'Trip Start Date *' }) }}</label>
              <input id="b2bportal-field-5" v-model="bookingForm.travelDate" required type="date" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs" />
            </div>
          </div>

          <!-- Price Calculation Box -->
          <div class="p-4 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-2 text-xs font-medium">
            <div class="flex justify-between text-slate-600">
              <span>{{ langStore.t({ ar: 'إجمالي سعر البيع للجمهور:', en: 'Total public selling price:' }) }}</span>
              <span class="font-bold text-slate-900">{{ formatKwd(calculatedTotalPublic) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
            </div>
            <div class="flex justify-between text-amber-800 font-bold">
              <span>{{ langStore.t({ ar: 'نسبة عمولة الوكالة', en: 'Agency commission' }) }} ({{ commissionRate }}%):</span>
              <span>+{{ formatKwd(calculatedAgencyProfit) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
            </div>
            <div class="pt-2 border-t border-amber-200 flex justify-between text-sm font-black text-emerald-800">
              <span>{{ langStore.t({ ar: 'المبلغ المطلوب سداده لرسيل (الصافي):', en: 'Net amount payable to Raseel:' }) }}</span>
              <span>{{ formatKwd(calculatedNetRequired) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
            </div>
          </div>

          <button type="submit" class="w-full py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs shadow transition-all">
            {{ langStore.t({ ar: 'تأكيد الحجز في نظام B2B وإصدار الفاتورة', en: 'Confirm B2B Booking & Issue Voucher' }) }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useLanguageStore } from '../../stores/languageStore'
import { useB2BStore } from '../../stores/b2bStore'
import { bookingStatusLabel, agentStatusLabel } from '../../utils/statuses'
import { formatKwd } from '../../utils/pricing'
import { useB2BBooking } from '../../composables/useB2BBooking'
import { usePackagesStore } from '../../stores/packagesStore'

const langStore = useLanguageStore()
const b2bStore = useB2BStore()
const packagesStore = usePackagesStore()
const packagesData = computed(() => packagesStore.packages)

// Only this agency's bookings, as returned by GET /customer/bookings for the signed-in account
const myBookings = computed(() => b2bStore.getAgentBookings())

onMounted(async () => {
  if (!packagesStore.loaded) packagesStore.fetchPackages()
  await b2bStore.fetchB2bProfile()
  await b2bStore.fetchCustomerBookings()
})

const activeView = ref('catalog')
const showNewBookingModal = ref(false)

const bookingForm = ref({
  selectedPkg: null,
  leadPassenger: '',
  passengerPhone: '',
  passengersCount: 2,
  travelDate: '2026-11-15'
})

// Quote and payment route shared with the customer dashboard (same rounding as the server)
const { commissionRate, quote, netPriceFor: calculateNetPrice, profitFor: calculateProfit, bookingPayload } = useB2BBooking({
  agent: () => b2bStore.currentAgent,
  pkg: () => bookingForm.value.selectedPkg,
  guests: () => bookingForm.value.passengersCount
})
const calculatedTotalPublic = computed(() => quote.value.total)
const calculatedNetRequired = computed(() => quote.value.net)
const calculatedAgencyProfit = computed(() => quote.value.profit)

const submitError = ref('')

const openDirectBooking = (pkg) => {
  bookingForm.value.selectedPkg = pkg
  showNewBookingModal.value = true
}

const submitB2BBooking = async () => {
  submitError.value = ''
  const result = await b2bStore.createB2BBooking(bookingPayload({ ...bookingForm.value, phone: bookingForm.value.passengerPhone }))

  if (!result.success) {
    submitError.value = result.message
    return
  }
  showNewBookingModal.value = false
  activeView.value = 'ledger'
}
</script>
