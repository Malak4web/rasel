<template>
  <div class="bg-slate-50 min-h-screen pb-16">
    <!-- Header with Agent Profile Bar -->
    <div class="bg-white border-b border-slate-200">
      <div class="wrap py-6 sm:py-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div class="flex items-center gap-4 min-w-0">
          <div class="w-14 h-14 shrink-0 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center" aria-hidden="true">
            <AppIcon name="briefcase" :size="26" />
          </div>
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2.5">
              <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900">{{ b2bStore.currentAgent?.companyName || langStore.t({ ar: 'وكيل سياحي معتمد', en: 'Authorized Travel Agent' }) }}</h1>
              <span
                class="rounded-full px-2.5 py-0.5 text-xs font-bold"
                :class="b2bStore.currentAgent?.status === 'approved' ? 'bg-emerald-50 text-emerald-700' : (b2bStore.currentAgent?.status === 'pending' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700')"
              >
                {{ agentStatusLabel(b2bStore.currentAgent?.status) }}
              </span>
            </div>
            <div class="mt-1.5 text-[13px] text-slate-500 flex flex-wrap gap-x-3 gap-y-1">
              <span v-if="b2bStore.currentAgent?.licenseNumber">{{ langStore.t({ ar: 'رقم الترخيص: ', en: 'License: ' }) }} <strong class="text-slate-900 font-mono">{{ b2bStore.currentAgent.licenseNumber }}</strong></span>
              <span v-if="b2bStore.currentAgent?.licenseNumber" class="text-slate-300" aria-hidden="true">•</span>
              <span v-if="b2bStore.currentAgent?.tier">{{ langStore.t({ ar: 'فئة الشريك: ', en: 'Tier: ' }) }} <strong class="text-slate-900">{{ b2bStore.currentAgent.tier }}</strong></span>
              <span v-if="b2bStore.currentAgent?.tier" class="text-slate-300" aria-hidden="true">•</span>
              <span>{{ langStore.t({ ar: 'نسبة العمولة والخصم: ', en: 'Commission: ' }) }} <strong class="text-emerald-700 tabular">{{ commissionRate }}%</strong></span>
            </div>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <div class="pe-4 me-1 border-e border-slate-200">
            <div class="text-[13px] text-slate-500">{{ langStore.t({ ar: 'رصيد المحفظة الائتمانية', en: 'Credit Balance' }) }}</div>
            <div class="text-xl font-extrabold text-slate-900 tabular">{{ formatKwd(b2bStore.currentAgent?.walletBalanceKWD || 0) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</div>
          </div>

          <router-link
            to="/customer/dashboard"
            class="btn-secondary btn-sm"
          >
            <AppIcon name="user" :size="16" />
            <span>{{ langStore.t({ ar: 'لوحة حساب العميل', en: 'Client Dashboard' }) }}</span>
            <AppIcon name="arrow" :size="15" flip />
          </router-link>

          <a
            :href="partnerWhatsAppUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="btn-whatsapp btn-sm"
          >
            <AppIcon name="whatsapp" :size="16" />
            <span>{{ langStore.t({ ar: 'دعم الوكلاء واتساب', en: 'Partner WhatsApp' }) }}</span>
          </a>

          <button @click="openDirectBooking()" :disabled="!isAgentApproved" class="btn-primary btn-sm" :class="!isAgentApproved ? 'opacity-50 cursor-not-allowed' : ''">
            <AppIcon name="plus" :size="17" />
            <span>{{ langStore.t({ ar: 'حجز رحلة جديدة للعميل', en: 'New Client Booking' }) }}</span>
          </button>
        </div>
      </div>
    </div>

    <div class="wrap pt-6 space-y-6">
      <!-- Non-approved agency status alert -->
      <div
        v-if="b2bStore.currentAgent && !isAgentApproved"
        role="alert"
        class="rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        :class="b2bStore.currentAgent.status === 'pending' ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-red-50 border-red-200 text-red-900'"
      >
        <div class="flex items-start gap-3">
          <AppIcon name="alert" :size="22" class="shrink-0 mt-0.5" />
          <div>
            <h2 class="font-extrabold text-base">
              {{ b2bStore.currentAgent.status === 'suspended'
                ? langStore.t({ ar: 'حساب الوكالة موقوف حالياً', en: 'Your Agency Account Is Currently Suspended' })
                : (b2bStore.currentAgent.status === 'rejected'
                  ? langStore.t({ ar: 'لم يتم اعتماد طلب الوكالة', en: 'Your Agency Application Was Not Approved' })
                  : langStore.t({ ar: 'حساب الوكالة قيد المراجعة والاعتماد', en: 'Your Agency Account Is Pending Approval' })) }}
            </h2>
            <p class="mt-1 text-sm opacity-90">
              {{ b2bStore.currentAgent.status === 'suspended'
                ? langStore.t({ ar: 'لا يمكنك إجراء حجوزات جديدة أو طلبات شحن حالياً. يرجى التواصل مع إدارة رسيل عبر الواتساب لإعادة تفعيل الحساب.', en: 'You cannot place new bookings or top-up requests right now. Please contact Raseel support on WhatsApp to reactivate your account.' })
                : langStore.t({ ar: 'يمكنك تصفح المنصة حالياً، وسيتم تفعيل الحجز الفوري وشحن المحفظة فور اعتماد حسابك. للاستفسار تواصل معنا عبر الواتساب.', en: 'You can browse the portal now; instant booking and wallet recharges will be enabled once your account is approved. Contact us on WhatsApp for assistance.' }) }}
            </p>
          </div>
        </div>
        <a :href="partnerWhatsAppUrl" target="_blank" rel="noopener noreferrer" class="btn-whatsapp btn-sm shrink-0">
          <AppIcon name="whatsapp" :size="16" />
          <span>{{ langStore.t({ ar: 'تواصل معنا الآن', en: 'Contact Us Now' }) }}</span>
        </a>
      </div>
      <!-- 5 Steps Workflow Ribbon -->
      <section class="surface px-5 py-4">
        <h2 class="text-[13px] font-bold text-slate-900 mb-3 flex items-center gap-2">
          <AppIcon name="refresh" :size="16" class="text-slate-400" />
          <span>{{ langStore.t({ ar: 'رحلة الحجز داخل نظام B2B', en: 'B2B Booking Lifecycle Workflow' }) }}</span>
        </h2>

        <ol class="grid grid-cols-1 sm:grid-cols-5 gap-2 text-[13px]">
          <li class="flex items-start gap-2.5 p-2.5 rounded-xl">
            <span class="h-6 w-6 shrink-0 rounded-full bg-slate-100 text-slate-600 text-xs font-bold flex items-center justify-center tabular">01</span>
            <span class="min-w-0">
              <span class="block font-bold text-slate-800"><span class="sr-only">01. </span>{{ langStore.t({ ar: 'تسجيل الوكيل', en: 'Registration' }) }}</span>
              <span class="block text-xs text-slate-500">{{ langStore.t({ ar: 'إنشاء حساب بالسجل والترخيص', en: 'Verified via commercial license' }) }}</span>
            </span>
          </li>
          <li class="flex items-start gap-2.5 p-2.5 rounded-xl">
            <span class="h-6 w-6 shrink-0 rounded-full bg-slate-100 text-slate-600 text-xs font-bold flex items-center justify-center tabular">02</span>
            <span class="min-w-0">
              <span class="block font-bold text-slate-800"><span class="sr-only">02. </span>{{ langStore.t({ ar: 'اعتماد الحساب', en: 'Account Approval' }) }}</span>
              <span class="block text-xs text-slate-500">{{ langStore.t({ ar: 'تفعيل الحساب وتحديد الأسعار', en: 'Pricing tier & rates activated' }) }}</span>
            </span>
          </li>
          <li class="flex items-start gap-2.5 p-2.5 rounded-xl bg-amber-50" aria-current="step">
            <span class="h-6 w-6 shrink-0 rounded-full bg-amber-400 text-slate-900 text-xs font-bold flex items-center justify-center tabular">03</span>
            <span class="min-w-0">
              <span class="block font-bold text-amber-800"><span class="sr-only">03. </span>{{ langStore.t({ ar: 'التصفح والاختيار', en: 'Browse & Select' }) }}</span>
              <span class="block text-xs text-amber-700">{{ langStore.t({ ar: 'عرض أسعار الوكلاء الصافية', en: 'View wholesale net rates' }) }}</span>
            </span>
          </li>
          <li class="flex items-start gap-2.5 p-2.5 rounded-xl">
            <span class="h-6 w-6 shrink-0 rounded-full bg-slate-100 text-slate-600 text-xs font-bold flex items-center justify-center tabular">04</span>
            <span class="min-w-0">
              <span class="block font-bold text-slate-800"><span class="sr-only">04. </span>{{ langStore.t({ ar: 'إرسال الحجز', en: 'Submit Booking' }) }}</span>
              <span class="block text-xs text-slate-500">{{ langStore.t({ ar: 'إدخال بيانات المسافرين والتواريخ', en: 'Passenger manifests & dates' }) }}</span>
            </span>
          </li>
          <li class="flex items-start gap-2.5 p-2.5 rounded-xl">
            <span class="h-6 w-6 shrink-0 rounded-full bg-slate-100 text-slate-600 text-xs font-bold flex items-center justify-center tabular">05</span>
            <span class="min-w-0">
              <span class="block font-bold text-slate-800"><span class="sr-only">05. </span>{{ langStore.t({ ar: 'التأكيد والمتابعة', en: 'Instant Confirmation' }) }}</span>
              <span class="block text-xs text-slate-500">{{ langStore.t({ ar: 'إشعار فوري ومتابعة الحالة', en: 'Real-time status tracking' }) }}</span>
            </span>
          </li>
        </ol>
      </section>

      <!-- Main Tabs: 1) B2B Net Rates Catalog, 2) Bookings Ledger -->
      <div class="flex items-center gap-2 border-b border-slate-200 text-sm font-bold overflow-x-auto">
        <button
          @click="activeView = 'catalog'"
          class="inline-flex items-center gap-2 px-3 py-3 -mb-px border-b-2 transition-colors whitespace-nowrap"
          :class="activeView === 'catalog' ? 'border-amber-400 text-amber-700' : 'border-transparent text-slate-500 hover:text-slate-900'"
        >
          <AppIcon name="box" :size="17" />
          <span>{{ langStore.t({ ar: 'كتالوج البرامج بأسعار الوكيل المخفضة', en: 'B2B Net Wholesale Packages' }) }}</span>
        </button>

        <button
          @click="activeView = 'ledger'"
          class="inline-flex items-center gap-2 px-3 py-3 -mb-px border-b-2 transition-colors whitespace-nowrap"
          :class="activeView === 'ledger' ? 'border-amber-400 text-amber-700' : 'border-transparent text-slate-500 hover:text-slate-900'"
        >
          <AppIcon name="ticket" :size="17" />
          <span>{{ langStore.t({ ar: 'سجل حجوزات الوكالة والفواتير', en: 'Agency Bookings Ledger & Invoices' }) }}</span>
          <span class="rounded-full px-2 py-0.5 bg-slate-100 text-[11px] text-slate-700 font-bold tabular">
            {{ myBookings.length }}
          </span>
        </button>
      </div>

      <!-- VIEW 1: B2B PACKAGES CATALOG WITH NET RATES -->
      <div v-if="activeView === 'catalog'" class="space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[13px] text-slate-500">
          <div>{{ langStore.t({ ar: 'الأسعار المعروضة أدناه خاصة بحسابك التجاري وتشمل خصم العمولة تلقائياً.', en: 'All prices shown below reflect your wholesale discounted partner tier.' }) }}</div>
          <div v-if="isAgentApproved" class="inline-flex items-center gap-1.5 font-bold text-emerald-700">
            <AppIcon name="check-circle" :size="16" />
            <span>{{ langStore.t({ ar: 'خصم الشريك مفعّل', en: 'Partner Discount Active' }) }} ({{ b2bStore.currentAgent?.tier || langStore.t({ ar: 'معتمد', en: 'Approved' }) }}): {{ commissionRate }}%</span>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
          <article
            v-for="pkg in packagesData"
            :key="pkg.id"
            class="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col hover:border-amber-200 transition-colors"
          >
            <div class="relative aspect-[16/9] bg-slate-100">
              <img :src="pkg.coverImage" :alt="langStore.t(pkg.title)" loading="lazy" class="w-full h-full object-cover" />
              <span class="absolute top-3 start-3 rounded-full px-2.5 py-0.5 bg-white text-emerald-700 text-xs font-bold shadow-card">
                {{ langStore.t({ ar: 'خصم الوكيل ' + commissionRate + '%', en: 'Agent Discount ' + commissionRate + '%' }) }}
              </span>
            </div>

            <div class="p-4 flex-1 flex flex-col">
              <div class="text-[13px] text-slate-500 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span class="inline-flex items-center gap-1"><AppIcon name="pin" :size="14" class="text-slate-400" /> {{ langStore.t(pkg.destinationName) }}</span>
                <span class="inline-flex items-center gap-1"><AppIcon name="clock" :size="14" class="text-slate-400" /> {{ pkg.durationDays }} {{ langStore.t({ ar: 'أيام', en: 'days' }) }}</span>
              </div>
              <h3 class="mt-1.5 font-bold text-slate-900 text-base line-clamp-1">{{ langStore.t(pkg.title) }}</h3>

              <div class="mt-4 pt-4 border-t border-slate-100 flex items-end justify-between gap-3">
                <div>
                  <div class="text-xs text-slate-400 line-through tabular">{{ pkg.priceKWD }} {{ langStore.t({ ar: 'د.ك (سعر الجمهور)', en: 'KWD (public price)' }) }}</div>
                  <div class="mt-0.5 text-2xl font-extrabold text-slate-900 tabular">
                    {{ calculateNetPrice(pkg.priceKWD) }} <span class="text-[13px] font-bold text-amber-700">{{ langStore.t({ ar: 'د.ك صافي', en: 'KWD net' }) }}</span>
                  </div>
                </div>
                <div class="text-end">
                  <div class="rounded-full px-2.5 py-0.5 text-xs font-bold bg-emerald-50 text-emerald-700 tabular">+{{ calculateProfit(pkg.priceKWD) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</div>
                  <div class="mt-1 text-[11px] text-slate-500">{{ langStore.t({ ar: 'ربحك بالراكب', en: 'Your profit per passenger' }) }}</div>
                </div>
              </div>

              <button
                @click="openDirectBooking(pkg)"
                :disabled="!isAgentApproved"
                class="btn-primary btn-sm w-full mt-4"
                :class="!isAgentApproved ? 'opacity-50 cursor-not-allowed' : ''"
              >
                {{ langStore.t({ ar: 'إدخال حجز للعميل الآن', en: 'Book for Passenger' }) }}
              </button>
            </div>
          </article>
        </div>
      </div>

      <!-- VIEW 2: BOOKINGS LEDGER & INVOICES -->
      <div v-if="activeView === 'ledger'" class="surface overflow-hidden">
        <div class="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="font-extrabold text-slate-900 text-lg">{{ langStore.t({ ar: 'سجل حجوزات الوكالة', en: 'Agency Bookings Ledger' }) }}</h2>
            <p class="mt-0.5 text-[13px] text-slate-500">{{ langStore.t({ ar: 'متابعة لحظية لحالة الحجوزات وإصدار الفسوح والفواتير', en: 'Real-time booking manifest and billing status' }) }}</p>
          </div>

          <button @click="openDirectBooking()" :disabled="!isAgentApproved" class="btn-primary btn-sm" :class="!isAgentApproved ? 'opacity-50 cursor-not-allowed' : ''">
            <AppIcon name="plus" :size="16" />
            {{ langStore.t({ ar: 'حجز جديد', en: 'New Booking' }) }}
          </button>
        </div>

        <!-- Phones: each booking is a card -->
        <ul class="sm:hidden divide-y divide-slate-100">
          <li v-for="booking in myBookings" :key="booking.id" class="p-4 space-y-2.5">
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <div class="font-mono text-[13px] font-bold text-amber-700">{{ booking.id }}</div>
                <div class="mt-0.5 font-bold text-slate-900 leading-snug">{{ booking.packageName }}</div>
              </div>
              <span
                class="shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap"
                :class="bookingBadgeClass(booking.status)"
              >
                {{ bookingStatusLabel(booking.status) }}
              </span>
            </div>
            <div class="text-[13px] text-slate-600">
              {{ booking.leadPassenger }} · {{ booking.passengersCount }} {{ langStore.t({ ar: 'مسافرين', en: 'passengers' }) }} · {{ booking.travelDate }}
            </div>
            <div class="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2.5 text-[13px]">
              <span><span class="text-slate-500">{{ langStore.t({ ar: 'صافي الوكيل', en: 'Net Total' }) }}:</span> <b class="text-slate-900 tabular">{{ formatKwd(booking.agentNetTotalKWD) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</b></span>
              <span class="font-bold text-emerald-700 tabular">+{{ formatKwd(booking.agentProfitKWD) }}</span>
            </div>
            <div class="text-xs text-slate-500">{{ langStore.t({ ar: 'حالة السداد', en: 'Payment' }) }}: {{ booking.paymentStatus }}</div>
          </li>
        </ul>

        <div class="hidden sm:block overflow-x-auto">
          <table class="w-full text-sm text-start text-slate-700">
            <thead class="bg-slate-50 text-[13px] text-slate-500 border-b border-slate-200">
              <tr>
                <th class="py-3 px-5 text-start font-bold whitespace-nowrap">{{ langStore.t({ ar: 'رقم الحجز', en: 'Booking ID' }) }}</th>
                <th class="py-3 px-5 text-start font-bold whitespace-nowrap">{{ langStore.t({ ar: 'البرنامج السياحي', en: 'Tour Package' }) }}</th>
                <th class="py-3 px-5 text-start font-bold whitespace-nowrap">{{ langStore.t({ ar: 'اسم المسافر الرئيسي', en: 'Lead Passenger' }) }}</th>
                <th class="py-3 px-5 text-start font-bold whitespace-nowrap">{{ langStore.t({ ar: 'الأعداد والتاريخ', en: 'Pax & Date' }) }}</th>
                <th class="py-3 px-5 text-start font-bold whitespace-nowrap">{{ langStore.t({ ar: 'صافي الوكيل', en: 'Net Total' }) }}</th>
                <th class="py-3 px-5 text-start font-bold whitespace-nowrap">{{ langStore.t({ ar: 'ربح الوكالة', en: 'Profit' }) }}</th>
                <th class="py-3 px-5 text-start font-bold whitespace-nowrap">{{ langStore.t({ ar: 'حالة الحجز', en: 'Status' }) }}</th>
                <th class="py-3 px-5 text-start font-bold whitespace-nowrap">{{ langStore.t({ ar: 'حالة السداد', en: 'Payment' }) }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="booking in myBookings" :key="booking.id" class="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                <td class="py-3 px-5 font-mono font-bold text-amber-700 whitespace-nowrap">{{ booking.id }}</td>
                <td class="py-3 px-5 font-bold text-slate-900">{{ booking.packageName }}</td>
                <td class="py-3 px-5">{{ booking.leadPassenger }}</td>
                <td class="py-3 px-5 whitespace-nowrap">
                  <div>{{ booking.passengersCount }} {{ langStore.t({ ar: 'مسافرين', en: 'passengers' }) }}</div>
                  <div class="text-xs text-slate-500">{{ booking.travelDate }}</div>
                </td>
                <td class="py-3 px-5 font-extrabold text-slate-900 whitespace-nowrap tabular">{{ formatKwd(booking.agentNetTotalKWD) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</td>
                <td class="py-3 px-5 font-bold text-emerald-700 whitespace-nowrap tabular">+{{ formatKwd(booking.agentProfitKWD) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</td>
                <td class="py-3 px-5">
                  <span
                    class="rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap"
                    :class="bookingBadgeClass(booking.status)"
                  >
                    {{ bookingStatusLabel(booking.status) }}
                  </span>
                </td>
                <td class="py-3 px-5">
                  <span class="text-slate-600">{{ booking.paymentStatus }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- MODAL: SUBMIT NEW B2B BOOKING (Light Theme) -->
    <div v-if="showNewBookingModal" v-dialog="() => (showNewBookingModal = false)" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 animate-fadeIn phone-sheet-host">
      <div class="phone-sheet relative w-full max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
        <div class="flex items-start justify-between gap-4 px-6 sm:px-8 pt-6 pb-5 border-b border-slate-100">
          <div class="min-w-0">
            <h3 class="text-xl font-extrabold text-slate-900">{{ langStore.t({ ar: 'إدخال حجز فوري للمسافر', en: 'New B2B Booking Engine' }) }}</h3>
            <p class="mt-1.5 text-[13px] text-slate-500 flex items-center gap-1.5">
              <AppIcon name="briefcase" :size="14" class="text-slate-400" />
              {{ langStore.t({ ar: 'بوابة وكلاء رسيل B2B', en: 'Raseel B2B Agent Portal' }) }}
            </p>
            <p class="mt-0.5 text-[13px] text-slate-500">{{ langStore.t({ ar: 'يتم تطبيق نسبة خصم الوكيل الصافية فوراً', en: 'Wholesale net commission applied automatically' }) }}</p>
          </div>
          <button @click="showNewBookingModal = false" class="w-9 h-9 shrink-0 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-900 flex items-center justify-center transition-colors" :aria-label="langStore.t({ ar: 'إغلاق', en: 'Close' })">
            <AppIcon name="close" :size="18" />
          </button>
        </div>

        <form @submit.prevent="submitB2BBooking" class="space-y-4 px-6 sm:px-8 py-6 text-sm">
          <div v-if="submitError" role="alert" class="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[13px] font-bold">
            <AppIcon name="alert" :size="16" class="mt-px" />
            <span>{{ submitError }}</span>
          </div>
          <div>
            <label for="b2bportal-field-1" class="field-label">{{ langStore.t({ ar: 'اختر البرنامج السياحي *', en: 'Select Tour Package *' }) }}</label>
            <select v-searchable id="b2bportal-field-1" v-model="bookingForm.selectedPkg" required class="field">
              <option v-for="pkg in packagesData" :key="pkg.id" :value="pkg">
                {{ langStore.t(pkg.title) }} - ({{ langStore.t({ ar: 'سعر الجمهور:', en: 'Public price:' }) }} {{ pkg.priceKWD }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }} / {{ langStore.t({ ar: 'صافي الوكيل:', en: 'Agent net:' }) }} {{ calculateNetPrice(pkg.priceKWD) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }})
              </option>
            </select>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label for="b2bportal-field-2" class="field-label">{{ langStore.t({ ar: 'اسم المسافر الرئيسي (Lead Pax) *', en: 'Lead Passenger Name *' }) }}</label>
              <input id="b2bportal-field-2" v-model="bookingForm.leadPassenger" required type="text" class="field" :placeholder="langStore.t({ ar: 'مطابق للجواز', en: 'As shown in passport' })" />
            </div>

            <div>
              <label for="b2bportal-field-3" class="field-label">{{ langStore.t({ ar: 'رقم هاتف المسافر *', en: 'Passenger Phone *' }) }}</label>
              <input id="b2bportal-field-3" v-model="bookingForm.passengerPhone" required type="tel" dir="ltr" class="field" placeholder="+965 xxxxxxxx" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label for="b2bportal-field-4" class="field-label">{{ langStore.t({ ar: 'عدد المسافرين *', en: 'Number of Passengers *' }) }}</label>
              <input id="b2bportal-field-4" v-model.number="bookingForm.passengersCount" required type="number" min="1" max="50" class="field" />
            </div>

            <div>
              <label for="b2bportal-field-5" class="field-label">{{ langStore.t({ ar: 'تاريخ بدء الرحلة *', en: 'Trip Start Date *' }) }}</label>
              <input id="b2bportal-field-5" v-model="bookingForm.travelDate" :min="todayDate" required type="date" class="field" />
            </div>
          </div>

          <!-- Price Calculation Box -->
          <div class="rounded-xl border border-slate-200 divide-y divide-slate-100 text-[13px]">
            <div class="flex justify-between gap-3 px-4 py-2.5 text-slate-600">
              <span>{{ langStore.t({ ar: 'إجمالي سعر البيع للجمهور:', en: 'Total public selling price:' }) }}</span>
              <span class="font-bold text-slate-900 tabular">{{ formatKwd(calculatedTotalPublic) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
            </div>
            <div class="flex justify-between gap-3 px-4 py-2.5 text-emerald-700 font-bold">
              <span>{{ langStore.t({ ar: 'نسبة عمولة الوكالة', en: 'Agency commission' }) }} ({{ commissionRate }}%):</span>
              <span class="tabular">+{{ formatKwd(calculatedAgencyProfit) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
            </div>
            <div class="flex items-center justify-between gap-3 px-4 py-3 bg-slate-50 font-bold text-slate-900">
              <span>{{ langStore.t({ ar: 'المبلغ المطلوب سداده لرسيل (الصافي):', en: 'Net amount payable to Raseel:' }) }}</span>
              <span class="text-lg font-extrabold text-amber-700 tabular">{{ formatKwd(calculatedNetRequired) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
            </div>
          </div>

          <div
            v-if="!hasEnoughBalance"
            role="alert"
            class="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs font-bold text-amber-900 flex items-start gap-2"
          >
            <AppIcon name="alert" :size="16" class="shrink-0 mt-0.5 text-amber-600" />
            <span>
              {{ langStore.t({
                ar: `تنبيه: رصيد محفظتك الحالي (${formatKwd(walletBalance)} د.ك) أقل من الصافي المطلوب (${formatKwd(calculatedNetRequired)} د.ك). سيتم تسجيل الحجز بحالة «قيد الانتظار» للتحويل البنكي أو لحين شحن المحفظة.`,
                en: `Notice: Your current wallet balance (${formatKwd(walletBalance)} KWD) is below the required net amount (${formatKwd(calculatedNetRequired)} KWD). This booking will be created as Pending for bank transfer or wallet recharge.`
              }) }}
            </span>
          </div>

          <button type="submit" :disabled="submittingBooking || !isAgentApproved || !bookingForm.selectedPkg" class="btn-primary w-full" :class="(submittingBooking || !isAgentApproved) ? 'opacity-60 cursor-not-allowed' : ''">
            <AppIcon v-if="submittingBooking" name="refresh" :size="17" class="animate-spin" />
            <AppIcon v-else name="check" :size="17" />
            {{ hasEnoughBalance
              ? langStore.t({ ar: 'تأكيد الحجز والخصم الفوري من المحفظة', en: 'Confirm Booking & Pay from Wallet' })
              : langStore.t({ ar: 'إرسال الحجز (قيد انتظار التحويل البنكي)', en: 'Submit Booking (Pending Bank Transfer)' }) }}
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
import { useNotificationStore } from '../../stores/notificationStore'
import { bookingStatusLabel, agentStatusLabel } from '../../utils/statuses'
import { formatKwd } from '../../utils/pricing'
import { useB2BBooking } from '../../composables/useB2BBooking'
import { usePackagesStore } from '../../stores/packagesStore'
import { companyInfo } from '../../data/travelData'
import { tr } from '../../i18n'

const langStore = useLanguageStore()
const b2bStore = useB2BStore()
const notifyStore = useNotificationStore()
const packagesStore = usePackagesStore()
const packagesData = computed(() => packagesStore.packages)

// Only this agency's bookings, as returned by GET /customer/bookings for the signed-in account
const myBookings = computed(() => b2bStore.getAgentBookings())

onMounted(async () => {
  if (!packagesStore.loaded) packagesStore.fetchPackages()
  await b2bStore.fetchB2bProfile()
  await b2bStore.fetchCustomerBookings()
})

const defaultTravelDate = () => new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)

const activeView = ref('catalog')
const showNewBookingModal = ref(false)

const bookingForm = ref({
  selectedPkg: null,
  leadPassenger: '',
  passengerPhone: '',
  passengersCount: 2,
  travelDate: defaultTravelDate()
})

const bookingBadgeClass = (status) => ({
  pending: 'bg-amber-50 text-amber-700',
  confirmed: 'bg-emerald-50 text-emerald-700',
  completed: 'bg-slate-100 text-slate-700',
  cancelled: 'bg-red-50 text-red-700'
}[status] || 'bg-amber-50 text-amber-700')

const partnerWhatsAppUrl = computed(() => {
  const company = b2bStore.currentAgent?.companyName || ''
  const text = langStore.t({
    ar: `مرحباً فريق دعم الوكلاء B2B في رسيل، معكم ${company}.`,
    en: `Hello Raseel B2B Partner Support, reaching out from ${company}.`
  })
  return `https://wa.me/${companyInfo.whatsapp.replace('+', '')}?text=${encodeURIComponent(text)}`
})

const todayDate = new Date().toISOString().slice(0, 10)
const isAgentApproved = computed(() => b2bStore.currentAgent?.status === 'approved')

// Quote and payment route shared with the customer dashboard (same rounding as the server)
const { commissionRate, quote, hasEnoughBalance, walletBalance, netPriceFor: calculateNetPrice, profitFor: calculateProfit, bookingPayload } = useB2BBooking({
  agent: () => b2bStore.currentAgent,
  pkg: () => bookingForm.value.selectedPkg,
  guests: () => bookingForm.value.passengersCount
})
const calculatedTotalPublic = computed(() => quote.value.total)
const calculatedNetRequired = computed(() => quote.value.net)
const calculatedAgencyProfit = computed(() => quote.value.profit)

const submitError = ref('')
const submittingBooking = ref(false)

const openDirectBooking = (pkg = null) => {
  if (!isAgentApproved.value) return
  submitError.value = ''
  if (pkg) {
    bookingForm.value.selectedPkg = pkg
  } else if (!bookingForm.value.selectedPkg && packagesData.value.length > 0) {
    bookingForm.value.selectedPkg = packagesData.value[0]
  }
  showNewBookingModal.value = true
}

const submitB2BBooking = async () => {
  if (submittingBooking.value || !isAgentApproved.value || !bookingForm.value.selectedPkg) return
  submitError.value = ''
  submittingBooking.value = true
  const enoughBeforeSubmit = hasEnoughBalance.value
  const result = await b2bStore.createB2BBooking(bookingPayload({ ...bookingForm.value, phone: bookingForm.value.passengerPhone }))
  submittingBooking.value = false

  if (!result.success) {
    submitError.value = result.message
    return
  }
  if (!enoughBeforeSubmit) {
    notifyStore.notify(
      tr(`تم تسجيل الحجز (${result.booking.id}) بحالة قيد الانتظار لعدم كفاية رصيد المحفظة. يرجى التحويل البنكي أو شحن المحفظة.`, `Booking (${result.booking.id}) was created as Pending due to insufficient wallet balance. Please complete a bank transfer or top up your wallet.`),
      'warning',
      5500,
      tr('بوابة الوكلاء B2B', 'B2B Partner Portal')
    )
  } else {
    notifyStore.notify(
      tr(`تم تسجيل الحجز (${result.booking.id}) وتأكيده من المحفظة بنجاح`, `Booking (${result.booking.id}) confirmed from wallet successfully`),
      'success',
      4000,
      tr('بوابة الوكلاء B2B', 'B2B Partner Portal')
    )
  }
  bookingForm.value.leadPassenger = ''
  bookingForm.value.passengerPhone = ''
  bookingForm.value.passengersCount = 2
  bookingForm.value.travelDate = defaultTravelDate()
  showNewBookingModal.value = false
  activeView.value = 'ledger'
}
</script>
