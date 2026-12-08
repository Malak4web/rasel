<template>
  <div class="min-h-screen bg-slate-50 text-slate-900 font-sans" :dir="langStore.isRtl ? 'rtl' : 'ltr'">
    <!-- TOP BAR: B2B CLIENT PORTAL -->
    <header class="sticky top-0 z-40 bg-slate-900 text-white">
      <div class="wrap h-16 flex items-center justify-between gap-4">
        <div class="flex items-center gap-4 min-w-0">
          <router-link to="/" class="flex-shrink-0" :title="langStore.t({ ar: 'الموقع العام', en: 'Main Website' })">
            <img src="/logo.png" alt="Raseel Travels" class="h-8 w-auto object-contain" />
          </router-link>

          <div class="hidden sm:block min-w-0 border-s border-slate-700 ps-4">
            <div class="truncate text-sm font-bold text-white">{{ langStore.t({ ar: 'بوابة شركاء السفر والوكلاء • B2B Client Portal', en: 'Travel Partners & Agents • B2B Client Portal' }) }}</div>
            <div class="truncate text-xs text-slate-400">{{ langStore.t({ ar: 'لوحة التحكم وإدارة حجوزات المسافرين ونسب الخصم', en: 'Dashboard for passenger bookings and discount rates' }) }}</div>
          </div>
        </div>

        <div class="flex items-center gap-2 sm:gap-3">
          <!-- Current account -->
          <div class="hidden md:flex items-center gap-2 text-[13px] text-slate-300">
            <AppIcon name="user" :size="16" class="text-slate-400" />
            <span>{{ langStore.t({ ar: 'الحساب:', en: 'Account:' }) }} <strong class="text-white">{{ authStore.currentUser?.name }}</strong></span>
            <span class="rounded-full bg-amber-400 px-2.5 py-0.5 text-xs font-bold text-slate-900">
              {{ langStore.t({ ar: authStore.currentRole.nameAr, en: authStore.currentRole.nameEn }) }}
            </span>
          </div>

          <!-- Back to public site -->
          <router-link
            to="/"
            class="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-bold text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
            :aria-label="langStore.t({ ar: 'الموقع العام', en: 'Main Website' })"
          >
            <span class="max-sm:hidden">{{ langStore.t({ ar: 'الموقع العام', en: 'Main Website' }) }}</span>
            <AppIcon name="external" :size="14" />
          </router-link>

          <LanguageToggle dark />

          <!-- Logout -->
          <button
            @click="handleLogout"
            class="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-slate-300 hover:bg-red-500/15 hover:text-red-300 transition-colors"
          >
            <AppIcon name="logout" :size="15" flip />
            <span>{{ langStore.t({ ar: 'خروج', en: 'Log Out' }) }}</span>
          </button>
        </div>
      </div>
    </header>

    <!-- MAIN CLIENT DASHBOARD CONTENT -->
    <main class="wrap py-6 sm:py-8 space-y-6">
      <!-- 1. AGENCY HEADER & KEY FIGURES -->
      <section class="space-y-5">
        <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <!-- Agency Details -->
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2.5">
              <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900">{{ currentAgent.companyName }}</h1>
              <span
                class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold"
                :class="currentAgent.status === 'approved' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'"
              >
                <AppIcon v-if="currentAgent.status === 'approved'" name="check" :size="13" />
                {{ currentAgent.status === 'approved' ? langStore.t({ ar: 'حساب معتمد ومفعل', en: 'Verified & Active Account' }) : agentStatusLabel(currentAgent.status) }}
              </span>
              <span class="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                {{ currentAgent.tier }}
              </span>
            </div>

            <div class="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-slate-500">
              <span>{{ langStore.t({ ar: 'المسؤول المعتمد:', en: 'Authorized contact:' }) }} <strong class="text-slate-800">{{ currentAgent.contactPerson }}</strong></span>
              <span class="text-slate-300" aria-hidden="true">•</span>
              <span>{{ langStore.t({ ar: 'رقم الترخيص:', en: 'License No.:' }) }} <strong class="font-mono text-slate-800">{{ currentAgent.licenseNumber }}</strong></span>
              <span class="text-slate-300" aria-hidden="true">•</span>
              <span>{{ langStore.t({ ar: 'الدولة:', en: 'Country:' }) }} <strong class="text-slate-800">{{ currentAgent.country }}</strong></span>
              <span class="text-slate-300" aria-hidden="true">•</span>
              <span>{{ langStore.t({ ar: 'كود الوكيل:', en: 'Agent code:' }) }} <strong class="font-mono text-amber-700">{{ currentAgent.id }}</strong></span>
            </div>
          </div>

          <!-- Quick Booking CTA Button -->
          <div class="flex flex-wrap items-center gap-2">
            <button @click="openNewBookingModal()" :disabled="!isAgentApproved" class="btn-primary btn-sm" :class="!isAgentApproved ? 'opacity-50 cursor-not-allowed' : ''">
              <AppIcon name="plus" :size="17" />
              <span>{{ langStore.t({ ar: 'حجز رحلة جديدة للعميل', en: 'New Client Booking' }) }}</span>
            </button>

            <button @click="showTopupModal = true" :disabled="!isAgentApproved" class="btn-secondary btn-sm" :class="!isAgentApproved ? 'opacity-50 cursor-not-allowed' : ''">
              <AppIcon name="wallet" :size="17" />
              {{ langStore.t({ ar: 'شحن المحفظة', en: 'Top Up Wallet' }) }}
            </button>
          </div>
        </div>

        <!-- Non-approved agency status alert -->
        <div
          v-if="currentAgent.status && !isAgentApproved"
          role="alert"
          class="rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          :class="currentAgent.status === 'pending' ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-red-50 border-red-200 text-red-900'"
        >
          <div class="flex items-start gap-3">
            <AppIcon name="alert" :size="22" class="shrink-0 mt-0.5" />
            <div>
              <h2 class="font-extrabold text-base">
                {{ currentAgent.status === 'suspended'
                  ? langStore.t({ ar: 'حسابك موقوف حالياً', en: 'Your Account Is Currently Suspended' })
                  : (currentAgent.status === 'rejected'
                    ? langStore.t({ ar: 'لم يتم اعتماد حساب الوكالة', en: 'Your Agency Account Was Not Approved' })
                    : langStore.t({ ar: 'حساب الوكالة قيد المراجعة والاعتماد', en: 'Your Agency Account Is Pending Approval' })) }}
              </h2>
              <p class="mt-1 text-sm opacity-90">
                {{ currentAgent.status === 'suspended'
                  ? langStore.t({ ar: 'تم إيقاف إمكانية الحجز وشحن المحفظة مؤقتاً. يرجى التواصل مع إدارة رسيل عبر الواتساب لمراجعة حالة الحساب.', en: 'Booking and wallet recharges are temporarily disabled. Please contact Raseel management on WhatsApp to review your account.' })
                  : langStore.t({ ar: 'سيتم تفعيل الحجز وطلبات شحن المحفظة فور اعتماد حسابك. يمكنك التواصل معنا عبر الواتساب لأي استفسار.', en: 'Booking and wallet top-up requests will be enabled once your account is approved. Reach out on WhatsApp for any inquiries.' }) }}
              </p>
            </div>
          </div>
          <a :href="walletReceiptWhatsAppUrl" target="_blank" rel="noopener noreferrer" class="btn-whatsapp btn-sm shrink-0">
            <AppIcon name="whatsapp" :size="16" />
            <span>{{ langStore.t({ ar: 'تواصل معنا الآن', en: 'Contact Us Now' }) }}</span>
          </a>
        </div>

        <!-- KEY FIGURES (COMMISSION, WALLET, BOOKINGS) -->
        <div class="surface grid grid-cols-1 md:grid-cols-3">
          <!-- Commission / discount rate -->
          <div class="p-5">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[13px] font-bold text-slate-500">{{ langStore.t({ ar: 'نسبة الخصم والعمولة المعتمدة', en: 'Approved Discount & Commission Rate' }) }}</span>
              <span class="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700 whitespace-nowrap">{{ langStore.t({ ar: 'حصرية لحسابك', en: 'Exclusive to your account' }) }}</span>
            </div>
            <div class="mt-2 flex items-baseline gap-2">
              <span class="text-3xl font-extrabold text-amber-700 tabular">{{ currentAgent.commissionRate ?? 0 }}%</span>
              <span class="text-sm font-bold text-slate-600">{{ langStore.t({ ar: 'خصم صافي مباشر', en: 'Direct net discount' }) }}</span>
            </div>
            <p class="mt-2 text-[13px] text-slate-500 leading-relaxed">
              {{ langStore.t({ ar: 'تطبق النسبة المحددة لك من إدارة رسيل تلقائياً على كافة أسعار البرامج والرحلات كخصم فوري لصالحك.', en: 'The rate assigned to you by Raseel is applied automatically to all package and trip prices as an instant discount.' }) }}
            </p>
          </div>

          <!-- Wallet balance -->
          <div class="p-5 border-t md:border-t-0 md:border-s border-slate-200">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[13px] font-bold text-slate-500">{{ langStore.t({ ar: 'رصيد المحفظة الائتمانية', en: 'Credit Wallet Balance' }) }}</span>
              <button v-if="isAgentApproved" @click="showTopupModal = true" class="inline-flex items-center gap-1 text-[13px] font-bold text-amber-600 hover:text-amber-700 transition-colors">
                <AppIcon name="plus" :size="14" />
                {{ langStore.t({ ar: 'طلب شحن', en: 'Request top up' }) }}
              </button>
            </div>
            <div class="mt-2 flex items-baseline gap-2">
              <span class="text-3xl font-extrabold text-emerald-700 tabular">{{ formatKwd(currentAgent.walletBalanceKWD ?? 0) }}</span>
              <span class="text-sm font-bold text-slate-600">{{ langStore.t({ ar: 'دينار كويتي (KWD)', en: 'Kuwaiti Dinar (KWD)' }) }}</span>
            </div>
            <p class="mt-2 text-[13px] text-slate-500 leading-relaxed">
              {{ langStore.t({ ar: 'يُخصم منه صافي الحجوزات الصادرة مباشرة وتصدر القسائم فورياً دون الحاجة لانتظار التحويل البنكي.', en: 'Net booking amounts are deducted directly and vouchers are issued instantly, with no need to wait for a bank transfer.' }) }}
            </p>
          </div>

          <!-- Total bookings & earned profits -->
          <div class="p-5 border-t md:border-t-0 md:border-s border-slate-200">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[13px] font-bold text-slate-500">{{ langStore.t({ ar: 'إجمالي الحجوزات الصادرة', en: 'Total Bookings Issued' }) }}</span>
              <span class="text-[13px] font-bold text-slate-500 tabular">{{ agentBookingsList.length }} {{ langStore.t({ ar: 'حجز', en: 'bookings' }) }}</span>
            </div>
            <div class="mt-2 flex items-baseline gap-2">
              <span class="text-3xl font-extrabold text-slate-900 tabular">{{ formatKwd(totalAgentProfits) }}</span>
              <span class="text-sm font-bold text-slate-600">{{ langStore.t({ ar: 'د.ك أرباح محققة', en: 'KWD earned profit' }) }}</span>
            </div>
            <p class="mt-2 text-[13px] text-slate-500 leading-relaxed">
              {{ langStore.t({ ar: 'مجموع هوامش الربح والفارق الصافي المحقق لوكالتك من جميع الحجوزات المعتمدة.', en: 'Total profit margins and net earnings for your agency across all confirmed bookings.' }) }}
            </p>
          </div>
        </div>
      </section>

      <!-- 2. NAVIGATION TABS -->
      <nav class="flex items-center gap-1 border-b border-slate-200 text-sm font-bold overflow-x-auto">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          @click="activeTab = tab.id"
          class="-mb-px inline-flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-3 transition-colors"
          :class="activeTab === tab.id ? 'border-amber-400 text-amber-700' : 'border-transparent text-slate-500 hover:text-slate-800'"
          :aria-current="activeTab === tab.id ? 'page' : undefined"
        >
          <AppIcon :name="tab.icon" :size="17" />
          <span v-if="tab.id === 'bookings'">{{ langStore.t({ ar: 'سجل حجوزاتي والفواتير', en: 'My Bookings & Invoices' }) }} ({{ agentBookingsList.length }})</span>
          <span v-else-if="tab.id === 'catalog'">{{ langStore.t({ ar: 'كتالوج البرامج بأسعار الخصم الخاصة', en: 'Package Catalog at Your Discount Rates' }) }} ({{ currentAgent.commissionRate }}%)</span>
          <span v-else-if="tab.id === 'wallet'">{{ langStore.t({ ar: 'المحفظة الائتمانية والعمليات', en: 'Credit Wallet & Transactions' }) }}</span>
          <span v-else>{{ langStore.t({ ar: 'بيانات الوكالة والترخيص', en: 'Agency & License Details' }) }}</span>
        </button>
      </nav>

      <!-- 3. TAB 1: MY BOOKINGS & INVOICES LEDGER -->
      <section v-if="activeTab === 'bookings'" class="surface overflow-hidden animate-fadeIn">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5">
          <div>
            <h2 class="text-lg font-extrabold text-slate-900">{{ langStore.t({ ar: 'سجل حجوزات الوكالة وقسائم السفر المعتمدة', en: 'Agency Bookings & Confirmed Travel Vouchers' }) }}</h2>
            <p class="mt-1 text-[13px] text-slate-500">{{ langStore.t({ ar: 'متابعة لحظية لحالة الحجوزات وإصدار قسائم السفر والفواتير الضريبية', en: 'Real-time tracking of booking status, travel vouchers and tax invoices' }) }}</p>
          </div>

          <div class="relative w-full sm:w-72">
            <AppIcon name="search" :size="17" class="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              v-model="bookingSearch"
              type="text"
              :placeholder="langStore.t({ ar: 'بحث برقم الحجز أو اسم المسافر...', en: 'Search by booking ID or passenger name...' })"
              :aria-label="langStore.t({ ar: 'بحث برقم الحجز أو اسم المسافر...', en: 'Search by booking ID or passenger name...' })"
              class="field ps-10 py-2.5 text-sm"
            />
          </div>
        </div>

        <!-- Phones: each booking is a card (the full table needs a wide screen) -->
        <ul class="sm:hidden border-t border-slate-200 divide-y divide-slate-100">
          <li v-for="booking in filteredAgentBookings" :key="booking.id" class="p-4 space-y-3">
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
            <dl class="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center">
              <div>
                <dt class="text-[11px] text-slate-500">{{ langStore.t({ ar: 'سعر الجمهور', en: 'Public Price' }) }}</dt>
                <dd class="mt-0.5 text-[13px] text-slate-400 line-through tabular">{{ formatKwd(booking.regularTotalKWD) }}</dd>
              </div>
              <div>
                <dt class="text-[11px] text-slate-500">{{ langStore.t({ ar: 'صافي الوكيل', en: 'Agent Net' }) }}</dt>
                <dd class="mt-0.5 text-[13px] font-bold text-emerald-700 tabular">{{ formatKwd(booking.agentNetTotalKWD) }}</dd>
              </div>
              <div>
                <dt class="text-[11px] text-slate-500">{{ langStore.t({ ar: 'ربحك المباشر', en: 'Your Profit' }) }}</dt>
                <dd class="mt-0.5 text-[13px] font-bold text-amber-700 tabular">+{{ formatKwd(booking.agentProfitKWD) }}</dd>
              </div>
            </dl>
            <button
              @click="viewVoucher(booking)"
              class="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white h-11 text-[13px] font-bold text-slate-700"
            >
              <AppIcon name="ticket" :size="16" />
              <span>{{ langStore.t({ ar: 'عرض القسيمة والفاتورة', en: 'View Voucher & Invoice' }) }}</span>
            </button>
          </li>
          <li v-if="filteredAgentBookings.length === 0" class="py-12 px-4 text-center text-sm text-slate-500">
            {{ langStore.t({ ar: 'لا توجد حجوزات مسجلة تطابق البحث حالياً. يمكنك إدخال حجز جديد عبر الزر أعلاه.', en: 'No bookings match your search. You can add a new booking using the button above.' }) }}
          </li>
        </ul>

        <!-- Bookings Table -->
        <div class="hidden sm:block overflow-x-auto border-t border-slate-200">
          <table class="w-full text-sm text-start text-slate-700">
            <thead class="bg-slate-50 text-[13px] text-slate-500">
              <tr class="border-b border-slate-200">
                <th class="py-3 px-4 text-start font-bold whitespace-nowrap">{{ langStore.t({ ar: 'رقم الحجز', en: 'Booking ID' }) }}</th>
                <th class="py-3 px-4 text-start font-bold whitespace-nowrap">{{ langStore.t({ ar: 'البرنامج السياحي', en: 'Tour Package' }) }}</th>
                <th class="py-3 px-4 text-start font-bold whitespace-nowrap">{{ langStore.t({ ar: 'اسم المسافر الرئيسي', en: 'Lead Passenger' }) }}</th>
                <th class="py-3 px-4 text-start font-bold whitespace-nowrap">{{ langStore.t({ ar: 'الأفراد والتاريخ', en: 'Pax & Date' }) }}</th>
                <th class="py-3 px-4 text-start font-bold whitespace-nowrap">{{ langStore.t({ ar: 'سعر الجمهور', en: 'Public Price' }) }}</th>
                <th class="py-3 px-4 text-start font-bold whitespace-nowrap">{{ langStore.t({ ar: 'صافي الوكيل', en: 'Agent Net' }) }} ({{ currentAgent.commissionRate }}%-)</th>
                <th class="py-3 px-4 text-start font-bold whitespace-nowrap">{{ langStore.t({ ar: 'ربحك المباشر', en: 'Your Profit' }) }}</th>
                <th class="py-3 px-4 text-start font-bold whitespace-nowrap">{{ langStore.t({ ar: 'حالة الحجز', en: 'Status' }) }}</th>
                <th class="py-3 px-4 text-center font-bold whitespace-nowrap">{{ langStore.t({ ar: 'الإجراءات والقسيمة', en: 'Actions & Voucher' }) }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="booking in filteredAgentBookings" :key="booking.id" class="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                <td class="py-3 px-4 font-mono font-bold text-amber-700 whitespace-nowrap">{{ booking.id }}</td>
                <td class="py-3 px-4 font-bold text-slate-900 max-w-[220px] truncate">{{ booking.packageName }}</td>
                <td class="py-3 px-4 text-slate-800">{{ booking.leadPassenger }}</td>
                <td class="py-3 px-4 whitespace-nowrap">
                  <div>{{ booking.passengersCount }} {{ langStore.t({ ar: 'مسافرين', en: 'passengers' }) }}</div>
                  <div class="text-xs text-slate-400">{{ booking.travelDate }}</div>
                </td>
                <td class="py-3 px-4 text-slate-400 line-through whitespace-nowrap tabular">{{ formatKwd(booking.regularTotalKWD) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</td>
                <td class="py-3 px-4 font-bold text-emerald-700 whitespace-nowrap tabular">{{ formatKwd(booking.agentNetTotalKWD) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</td>
                <td class="py-3 px-4 font-bold text-amber-700 whitespace-nowrap tabular">+{{ formatKwd(booking.agentProfitKWD) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</td>
                <td class="py-3 px-4">
                  <span
                    class="rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap"
                    :class="bookingBadgeClass(booking.status)"
                  >
                    {{ bookingStatusLabel(booking.status) }}
                  </span>
                </td>
                <td class="py-3 px-4 text-center">
                  <button
                    @click="viewVoucher(booking)"
                    class="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[13px] font-bold text-slate-700 hover:border-amber-300 hover:text-amber-700 transition-colors"
                  >
                    <AppIcon name="ticket" :size="15" />
                    <span>{{ langStore.t({ ar: 'عرض القسيمة والفاتورة', en: 'View Voucher & Invoice' }) }}</span>
                  </button>
                </td>
              </tr>

              <tr v-if="filteredAgentBookings.length === 0">
                <td colspan="9" class="py-12 px-4 text-center text-sm text-slate-500">
                  {{ langStore.t({ ar: 'لا توجد حجوزات مسجلة تطابق البحث حالياً. يمكنك إدخال حجز جديد عبر الزر أعلاه.', en: 'No bookings match your search. You can add a new booking using the button above.' }) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- 4. TAB 2: PACKAGES CATALOG WITH NET DISCOUNTED RATES -->
      <section v-if="activeTab === 'catalog'" class="space-y-5 animate-fadeIn">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-2 rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <div class="flex items-start gap-2">
            <AppIcon name="info" :size="17" class="mt-0.5 shrink-0" />
            <span>{{ langStore.t({ ar: 'كافة الأسعار المعروضة أدناه محسوبة تلقائياً بنسبة الخصم المعتمدة لحسابك', en: 'All prices below are automatically calculated with your approved discount rate' }) }} (<strong>{{ currentAgent.commissionRate }}%</strong>).</span>
          </div>
          <div class="text-[13px] font-bold text-emerald-700">
            {{ langStore.t({ ar: 'الربح المكتسب يُحسب بالراكب فورياً', en: 'Earned profit is calculated per passenger instantly' }) }}
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5">
          <div
            v-for="pkg in packagesStore.packages"
            :key="pkg.id"
            class="surface overflow-hidden flex flex-col transition-colors hover:border-amber-300"
          >
            <div class="relative aspect-[16/9] bg-slate-100">
              <img :src="pkg.coverImage" :alt="langStore.t(pkg.title)" loading="lazy" class="absolute inset-0 w-full h-full object-cover" />
              <span class="absolute top-3 start-3 rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-emerald-700 shadow-card">
                {{ langStore.t({ ar: 'خصم الشريك', en: 'Partner discount' }) }} {{ currentAgent.commissionRate }}%
              </span>
            </div>

            <div class="flex flex-1 flex-col p-5">
              <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-slate-500">
                <span class="inline-flex items-center gap-1"><AppIcon name="pin" :size="14" /> {{ langStore.t(pkg.destinationName) }}</span>
                <span class="inline-flex items-center gap-1"><AppIcon name="clock" :size="14" /> {{ pkg.durationDays }} {{ langStore.t({ ar: 'أيام', en: 'days' }) }}</span>
              </div>

              <h3 class="mt-2 text-base font-bold text-slate-900 line-clamp-1">
                {{ langStore.t(pkg.title) }}
              </h3>

              <p class="mt-1.5 text-[13px] text-slate-500 line-clamp-2 leading-relaxed">
                {{ langStore.t(pkg.overview) }}
              </p>

              <div class="mt-auto pt-4">
                <div class="flex items-end justify-between gap-3 border-t border-slate-100 pt-4">
                  <div>
                    <div class="text-xs text-slate-400 line-through">{{ pkg.priceKWD }} {{ langStore.t({ ar: 'د.ك (سعر الجمهور)', en: 'KWD (public price)' }) }}</div>
                    <div class="text-xl font-extrabold text-emerald-700 tabular">
                      {{ calculateNetPrice(pkg.priceKWD) }} <span class="text-xs font-bold text-slate-500">{{ langStore.t({ ar: 'د.ك صافي', en: 'KWD net' }) }}</span>
                    </div>
                  </div>
                  <div class="text-end text-sm font-bold text-amber-700 tabular">
                    +{{ calculateProfit(pkg.priceKWD) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}
                    <div class="text-xs font-medium text-slate-500">{{ langStore.t({ ar: 'ربحك بالراكب', en: 'Your profit per passenger' }) }}</div>
                  </div>
                </div>

                <button @click="openNewBookingModal(pkg)" class="btn-primary btn-sm w-full mt-4">
                  <AppIcon name="plus" :size="16" />
                  {{ langStore.t({ ar: 'إدخال حجز للمسافر الآن', en: 'Book for Passenger Now' }) }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 5. TAB 3: WALLET & BILLING LEDGER -->
      <section v-if="activeTab === 'wallet'" class="surface p-5 sm:p-6 space-y-5 animate-fadeIn">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <h2 class="text-lg font-extrabold text-slate-900">{{ langStore.t({ ar: 'المحفظة الائتمانية والعمليات المالية', en: 'Credit Wallet & Financial Transactions' }) }}</h2>
            <p class="mt-1 text-[13px] text-slate-500">{{ langStore.t({ ar: 'إدارة الرصيد المتاح وسداد فواتير الحجوزات والشحن عبر كي نت أو التحويل', en: 'Manage your available balance, pay booking invoices and top up via KNET or bank transfer' }) }}</p>
          </div>

          <button @click="showTopupModal = true" class="btn-primary btn-sm">
            <AppIcon name="plus" :size="16" />
            {{ langStore.t({ ar: 'شحن رصيد إضافي في المحفظة', en: 'Add Wallet Balance' }) }}
          </button>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div class="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-4">
            <h3 class="text-sm font-bold text-slate-900">{{ langStore.t({ ar: 'تفاصيل الحساب البنكي للإيداع والتحويل (دولة الكويت)', en: 'Bank Account Details for Deposits & Transfers (Kuwait)' }) }}</h3>
            <div class="space-y-2 text-sm text-slate-600">
              <div>{{ langStore.t({ ar: 'البنك:', en: 'Bank:' }) }} <strong class="text-slate-900">{{ langStore.t({ ar: 'بنك الكويت الوطني (NBK)', en: 'National Bank of Kuwait (NBK)' }) }}</strong></div>
              <div>{{ langStore.t({ ar: 'اسم المستفيد:', en: 'Beneficiary:' }) }} <strong class="text-slate-900">{{ langStore.t({ ar: 'شركة رسيل للسياحة والسفر ذ.م.م', en: 'Raseel Travel & Tourism Co. W.L.L.' }) }}</strong></div>
              <div>{{ langStore.t({ ar: 'رقم الحساب:', en: 'Account No.:' }) }} <strong class="font-mono text-slate-900">00129948201</strong></div>
              <div>{{ langStore.t({ ar: 'الآيبان IBAN:', en: 'IBAN:' }) }} <strong class="font-mono text-slate-900 break-all">KW88NBOK000000000129948201</strong></div>
            </div>
            <div class="flex items-start gap-2 rounded-lg border border-amber-100 bg-amber-50 p-3 text-[13px] text-amber-800">
              <AppIcon name="info" :size="16" class="mt-0.5 shrink-0" />
              <span>{{ langStore.t({ ar: 'بعد التحويل، يرجى إرسال الإشعار لخدمة عملاء الوكلاء لاعتماده فوراً في رصيد المحفظة.', en: 'After transferring, please send the receipt to agent support so it can be credited to your wallet right away.' }) }}</span>
            </div>
          </div>

          <div class="rounded-xl border border-slate-200 bg-slate-50 p-5 flex flex-col justify-between gap-4">
            <div class="space-y-2">
              <h3 class="text-sm font-bold text-slate-900">{{ langStore.t({ ar: 'إرسال إشعار التحويل البنكي والدعم السريع', en: 'Send Bank Transfer Receipt & Support' }) }}</h3>
              <p class="text-sm text-slate-600 leading-relaxed">
                {{ langStore.t({ ar: 'أرسل طلب الشحن هنا أو شارك صورة إيصال التحويل البنكي مباشرة مع فريق المالية عبر الواتساب لتسريع الاعتماد.', en: 'Submit your top-up request here or share the bank transfer receipt directly with our finance team via WhatsApp for faster verification.' }) }}
              </p>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button @click="showTopupModal = true" class="btn-secondary btn-sm w-full">
                <AppIcon name="wallet" :size="16" />
                <span>{{ langStore.t({ ar: 'تقديم طلب شحن', en: 'Submit Top-Up Request' }) }}</span>
              </button>
              <a :href="walletReceiptWhatsAppUrl" target="_blank" rel="noopener noreferrer" class="btn-whatsapp btn-sm w-full">
                <AppIcon name="whatsapp" :size="16" />
                <span>{{ langStore.t({ ar: 'إرسال إيصال واتساب', en: 'Send Receipt via WA' }) }}</span>
              </a>
            </div>
          </div>
        </div>

        <!-- Top-Up Requests History -->
        <div v-if="b2bStore.topupRequests.length" class="space-y-3 pt-2">
          <h3 class="text-sm font-extrabold text-slate-900">{{ langStore.t({ ar: 'طلبات شحن المحفظة', en: 'Wallet Top-Up Requests' }) }}</h3>
          <div class="overflow-x-auto rounded-xl border border-slate-200">
            <table class="w-full text-sm text-start">
              <thead class="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                <tr>
                  <th class="py-2.5 px-4 text-start font-bold">{{ langStore.t({ ar: 'المرجع البنكي', en: 'Transfer Ref' }) }}</th>
                  <th class="py-2.5 px-4 text-start font-bold">{{ langStore.t({ ar: 'المبلغ', en: 'Amount' }) }}</th>
                  <th class="py-2.5 px-4 text-start font-bold">{{ langStore.t({ ar: 'الحالة', en: 'Status' }) }}</th>
                  <th class="py-2.5 px-4 text-start font-bold">{{ langStore.t({ ar: 'التاريخ', en: 'Date' }) }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="r in b2bStore.topupRequests" :key="r.id" class="border-b border-slate-100 last:border-0">
                  <td class="py-2.5 px-4 font-mono font-bold text-slate-800">{{ r.transfer_reference }}</td>
                  <td class="py-2.5 px-4 font-bold text-slate-900 tabular">{{ r.amount_kwd }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</td>
                  <td class="py-2.5 px-4">
                    <span class="rounded-full px-2.5 py-0.5 text-xs font-bold" :class="{ 'bg-amber-50 text-amber-700': r.status === 'pending', 'bg-emerald-50 text-emerald-700': r.status === 'approved', 'bg-red-50 text-red-700': r.status === 'rejected' }">
                      {{ { pending: langStore.t({ ar: 'قيد المراجعة', en: 'Under review' }), approved: langStore.t({ ar: 'تمت الإضافة', en: 'Credited' }), rejected: langStore.t({ ar: 'مرفوض', en: 'Rejected' }) }[r.status] }}
                    </span>
                  </td>
                  <td class="py-2.5 px-4 text-xs text-slate-500 tabular" dir="ltr">{{ (r.created_at || '').slice(0, 10) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Wallet Ledger Transactions -->
        <div class="space-y-3 pt-2">
          <h3 class="text-sm font-extrabold text-slate-900">{{ langStore.t({ ar: 'سجل حركات المحفظة (كشف الحساب)', en: 'Wallet Transactions Ledger' }) }}</h3>
          <div v-if="b2bStore.walletTransactions.length" class="overflow-x-auto rounded-xl border border-slate-200">
            <table class="w-full text-sm text-start">
              <thead class="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
                <tr>
                  <th class="py-2.5 px-4 text-start font-bold">{{ langStore.t({ ar: 'النوع', en: 'Type' }) }}</th>
                  <th class="py-2.5 px-4 text-start font-bold">{{ langStore.t({ ar: 'البيان', en: 'Description' }) }}</th>
                  <th class="py-2.5 px-4 text-start font-bold">{{ langStore.t({ ar: 'المبلغ', en: 'Amount' }) }}</th>
                  <th class="py-2.5 px-4 text-start font-bold">{{ langStore.t({ ar: 'الرصيد بعد الحركة', en: 'Balance After' }) }}</th>
                  <th class="py-2.5 px-4 text-start font-bold">{{ langStore.t({ ar: 'التاريخ', en: 'Date' }) }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="tx in b2bStore.walletTransactions" :key="tx.id" class="border-b border-slate-100 last:border-0">
                  <td class="py-2.5 px-4">
                    <span class="rounded-full px-2.5 py-0.5 text-xs font-bold" :class="tx.type === 'credit' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'">
                      {{ tx.type === 'credit' ? langStore.t({ ar: 'إيداع / استرداد', en: 'Credit' }) : langStore.t({ ar: 'خصم حجز', en: 'Debit' }) }}
                    </span>
                  </td>
                  <td class="py-2.5 px-4 text-slate-700">{{ tx.description || '—' }}</td>
                  <td class="py-2.5 px-4 font-bold tabular" :class="tx.type === 'credit' ? 'text-emerald-700' : 'text-red-700'">
                    {{ tx.type === 'credit' ? '+' : '-' }}{{ tx.amount_kwd }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}
                  </td>
                  <td class="py-2.5 px-4 font-bold text-slate-900 tabular">{{ tx.balance_after_kwd }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</td>
                  <td class="py-2.5 px-4 text-xs text-slate-500 tabular" dir="ltr">{{ (tx.created_at || '').slice(0, 16).replace('T', ' ') }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-else class="rounded-xl border border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
            {{ langStore.t({ ar: 'لا توجد حركات مالية مسجلة في المحفظة حتى الآن.', en: 'No wallet ledger transactions recorded yet.' }) }}
          </div>
        </div>
      </section>

      <!-- 6. TAB 4: AGENCY PROFILE & SETTINGS -->
      <section v-if="activeTab === 'profile'" class="surface p-5 sm:p-6 space-y-5 animate-fadeIn">
        <div>
          <h2 class="text-lg font-extrabold text-slate-900">{{ langStore.t({ ar: 'الملف التعريفي للوكيل السياحي', en: 'Travel Agent Profile' }) }}</h2>
          <p class="mt-1 text-[13px] text-slate-500">{{ langStore.t({ ar: 'البيانات الرسمية المسجلة لدى شركة رسيل للسياحة والسفر', en: 'Official details registered with Raseel Travel & Tourism' }) }}</p>
        </div>

        <dl class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          <div class="rounded-xl bg-slate-50 p-4">
            <dt class="text-[13px] text-slate-500">{{ langStore.t({ ar: 'اسم الوكالة أو الشركة التجارية:', en: 'Agency / company name:' }) }}</dt>
            <dd class="mt-1 font-bold text-slate-900">{{ currentAgent.companyName }}</dd>
          </div>

          <div class="rounded-xl bg-slate-50 p-4">
            <dt class="text-[13px] text-slate-500">{{ langStore.t({ ar: 'رقم الترخيص السياحي الرسمي:', en: 'Official tourism license no.:' }) }}</dt>
            <dd class="mt-1 font-mono font-bold text-slate-900">{{ currentAgent.licenseNumber }}</dd>
          </div>

          <div class="rounded-xl bg-slate-50 p-4">
            <dt class="text-[13px] text-slate-500">{{ langStore.t({ ar: 'رقم السجل التجاري CR:', en: 'Commercial registration (CR) no.:' }) }}</dt>
            <dd class="mt-1 font-mono font-bold text-slate-900">{{ currentAgent.crNumber }}</dd>
          </div>

          <div class="rounded-xl bg-slate-50 p-4">
            <dt class="text-[13px] text-slate-500">{{ langStore.t({ ar: 'المسؤول المعتمد للتواصل:', en: 'Authorized contact person:' }) }}</dt>
            <dd class="mt-1 font-bold text-slate-900">{{ currentAgent.contactPerson }}</dd>
          </div>

          <div class="rounded-xl bg-slate-50 p-4">
            <dt class="text-[13px] text-slate-500">{{ langStore.t({ ar: 'رقم الهاتف المسجل:', en: 'Registered phone number:' }) }}</dt>
            <dd class="mt-1 font-mono font-bold text-slate-900 text-start" dir="ltr">{{ currentAgent.phone }}</dd>
          </div>

          <div class="rounded-xl bg-slate-50 p-4">
            <dt class="text-[13px] text-slate-500">{{ langStore.t({ ar: 'البريد الإلكتروني للوكالة:', en: 'Agency email:' }) }}</dt>
            <dd class="mt-1 font-mono font-bold text-slate-900 break-all" dir="ltr">{{ currentAgent.email }}</dd>
          </div>
        </dl>
      </section>
    </main>

    <!-- ==================== MODAL 1: NEW BOOKING ENGINE ==================== -->
    <div v-if="showNewBookingModal" v-dialog="() => (showNewBookingModal = false)" @click.self="showNewBookingModal = false" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 animate-fadeIn phone-sheet-host">
      <div class="phone-sheet relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div class="flex items-start justify-between gap-4 px-6 pt-6 pb-5 border-b border-slate-100">
          <div>
            <h3 class="text-lg font-extrabold text-slate-900">{{ langStore.t({ ar: 'إدخال حجز فوري للمسافر', en: 'Instant Passenger Booking' }) }}</h3>
            <p class="mt-1 flex items-center gap-1.5 text-[13px] text-slate-500">
              <AppIcon name="briefcase" :size="14" />
              {{ langStore.t({ ar: 'بوابة وكلاء رسيل B2B', en: 'Raseel B2B Agent Portal' }) }}
            </p>
          </div>
          <button @click="showNewBookingModal = false" class="-me-2 -mt-1 p-2 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors" :aria-label="langStore.t({ ar: 'إغلاق', en: 'Close' })"><AppIcon name="close" :size="20" /></button>
        </div>

        <form @submit.prevent="submitBooking" class="p-6 space-y-4">
          <!-- Package Selector -->
          <div>
            <label for="customer-dashboard-field-1" class="field-label">{{ langStore.t({ ar: 'اختر البرنامج السياحي *', en: 'Select Tour Package *' }) }}</label>
            <select v-searchable id="customer-dashboard-field-1" v-model="selectedPkg" required class="field text-sm">
              <option v-for="pkg in packagesStore.packages" :key="pkg.id" :value="pkg">
                {{ langStore.t(pkg.title) }} — ({{ langStore.t({ ar: 'سعر الجمهور:', en: 'Public price:' }) }} {{ pkg.priceKWD }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }} | {{ langStore.t({ ar: 'صافيك:', en: 'Your net:' }) }} {{ calculateNetPrice(pkg.priceKWD) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }})
              </option>
            </select>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label for="customer-dashboard-field-2" class="field-label">{{ langStore.t({ ar: 'اسم المسافر الرئيسي (Lead Pax) *', en: 'Lead Passenger Name *' }) }}</label>
              <input id="customer-dashboard-field-2" v-model="bookingForm.leadPassenger" required type="text" :placeholder="langStore.t({ ar: 'الاسم المطابق لجواز السفر', en: 'Name as shown in passport' })" class="field" />
            </div>

            <div>
              <label for="customer-dashboard-field-3" class="field-label">{{ langStore.t({ ar: 'رقم هاتف المسافر *', en: 'Passenger Phone *' }) }}</label>
              <input id="customer-dashboard-field-3" v-model="bookingForm.phone" required type="tel" dir="ltr" placeholder="+965 xxxxxxxx" class="field" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label for="customer-dashboard-field-4" class="field-label">{{ langStore.t({ ar: 'عدد المسافرين *', en: 'Number of Passengers *' }) }}</label>
              <input id="customer-dashboard-field-4" v-model.number="bookingForm.passengersCount" min="1" max="50" required type="number" class="field tabular" />
            </div>

            <div>
              <label for="customer-dashboard-field-5" class="field-label">{{ langStore.t({ ar: 'تاريخ بدء الرحلة *', en: 'Trip Start Date *' }) }}</label>
              <input id="customer-dashboard-field-5" v-model="bookingForm.travelDate" :min="todayDate" required type="date" class="field" />
            </div>
          </div>

          <!-- Price Calculation Box -->
          <div class="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-sm">
            <div class="flex justify-between gap-3 text-slate-600">
              <span>{{ langStore.t({ ar: 'سعر البيع الإجمالي للجمهور:', en: 'Total public selling price:' }) }}</span>
              <span class="font-bold text-slate-900 tabular whitespace-nowrap">{{ formatKwd(calculatedTotalPublic) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
            </div>
            <div class="flex justify-between gap-3 font-bold text-amber-700">
              <span>{{ langStore.t({ ar: 'نسبة عمولة الوكالة المعتمدة', en: 'Approved agency commission' }) }} ({{ currentAgent.commissionRate ?? 0 }}%):</span>
              <span class="tabular whitespace-nowrap">+{{ formatKwd(calculatedAgencyProfit) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
            </div>
            <div class="flex justify-between gap-3 border-t border-slate-200 pt-2 text-base font-extrabold text-emerald-700">
              <span>{{ langStore.t({ ar: 'المبلغ المطلوب سداده (الصافي لك):', en: 'Amount payable (your net):' }) }}</span>
              <span class="tabular whitespace-nowrap">{{ formatKwd(calculatedNetRequired) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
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

          <button type="submit" :disabled="submittingBooking || !selectedPkg || !isAgentApproved" class="btn-primary w-full" :class="(submittingBooking || !selectedPkg || !isAgentApproved) ? 'opacity-60 cursor-not-allowed' : ''">
            <AppIcon v-if="submittingBooking" name="refresh" :size="17" class="animate-spin" />
            <AppIcon v-else name="check" :size="17" />
            {{ hasEnoughBalance
              ? langStore.t({ ar: 'تأكيد الحجز وإصدار قسيمة السفر الفورية', en: 'Confirm Booking & Issue Instant Voucher' })
              : langStore.t({ ar: 'إرسال الحجز (قيد انتظار التحويل البنكي)', en: 'Submit Booking (Pending Bank Transfer)' }) }}
          </button>
        </form>
      </div>
    </div>

    <!-- ==================== MODAL 2: OFFICIAL VOUCHER & INVOICE ==================== -->
    <div v-if="showVoucherModal && activeVoucher" v-dialog="() => (showVoucherModal = false)" @click.self="showVoucherModal = false" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 animate-fadeIn phone-sheet-host">
      <div class="phone-sheet relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white shadow-2xl text-slate-900 printable-voucher">
        <div class="flex items-center justify-between gap-4 px-6 pt-6 pb-5 border-b border-slate-100">
          <div class="flex items-center gap-3 min-w-0">
            <img src="/logo-on-light.png" alt="Raseel Travels" class="h-9 w-auto object-contain" />
            <div class="min-w-0 border-s border-slate-200 ps-3">
              <h3 class="text-sm font-extrabold text-slate-900">{{ langStore.t({ ar: 'شركة رسيل للسياحة والسفر', en: 'Raseel Travel & Tourism' }) }} • {{ langStore.t({ ar: 'الكويت', en: 'Kuwait' }) }}</h3>
              <div class="text-xs text-slate-500">{{ langStore.t({ ar: 'قسيمة حجز سياحي وفاتورة رسمية معتمدة', en: 'Official Travel Booking Voucher & Invoice' }) }}</div>
            </div>
          </div>

          <div class="flex items-center gap-1">
            <button @click="printVoucher" class="btn-secondary btn-sm no-print">
              <AppIcon name="print" :size="16" />
              {{ langStore.t({ ar: 'طباعة القسيمة', en: 'Print Voucher' }) }}
            </button>
            <button @click="showVoucherModal = false" class="p-2 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors no-print" :aria-label="langStore.t({ ar: 'إغلاق', en: 'Close' })"><AppIcon name="close" :size="20" /></button>
          </div>
        </div>

        <div class="p-6 space-y-5">
          <!-- Voucher Details -->
          <div class="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <div class="text-[13px] text-slate-500">{{ langStore.t({ ar: 'رقم القسيمة / المرجع', en: 'Voucher No. / Reference' }) }}</div>
              <div class="text-lg font-extrabold font-mono text-amber-700">{{ activeVoucher.id }}</div>
            </div>
            <div class="text-end">
              <div class="text-[13px] text-slate-500">{{ langStore.t({ ar: 'تاريخ الإصدار', en: 'Issue Date' }) }}</div>
              <div class="font-bold text-slate-800">{{ activeVoucher.createdAt }}</div>
            </div>
          </div>

          <dl class="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-sm">
            <div>
              <dt class="text-[13px] text-slate-500">{{ langStore.t({ ar: 'البرنامج السياحي', en: 'Tour Package' }) }}</dt>
              <dd class="mt-0.5 font-bold text-slate-900">{{ activeVoucher.packageName }}</dd>
            </div>
            <div>
              <dt class="text-[13px] text-slate-500">{{ langStore.t({ ar: 'المسافر الرئيسي (Lead Passenger)', en: 'Lead Passenger' }) }}</dt>
              <dd class="mt-0.5 font-bold text-slate-900">{{ activeVoucher.leadPassenger }}</dd>
            </div>
            <div>
              <dt class="text-[13px] text-slate-500">{{ langStore.t({ ar: 'عدد المسافرين', en: 'Number of Passengers' }) }}</dt>
              <dd class="mt-0.5 font-bold text-slate-800">{{ activeVoucher.passengersCount }} {{ langStore.t({ ar: 'أفراد', en: 'persons' }) }}</dd>
            </div>
            <div>
              <dt class="text-[13px] text-slate-500">{{ langStore.t({ ar: 'تاريخ بدء الرحلة', en: 'Trip Start Date' }) }}</dt>
              <dd class="mt-0.5 font-bold text-slate-800">{{ activeVoucher.travelDate }}</dd>
            </div>
          </dl>

          <div class="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-sm">
            <div class="flex justify-between gap-3 text-slate-600">
              <span>{{ langStore.t({ ar: 'سعر البيع الرسمي للجمهور:', en: 'Official public selling price:' }) }}</span>
              <span class="font-bold tabular whitespace-nowrap">{{ formatKwd(activeVoucher.regularTotalKWD) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
            </div>
            <div class="flex justify-between gap-3 font-bold text-emerald-700">
              <span>{{ langStore.t({ ar: 'سعر الوكيل الصافي بعد الخصم:', en: 'Agent net price after discount:' }) }}</span>
              <span class="tabular whitespace-nowrap">{{ formatKwd(activeVoucher.agentNetTotalKWD) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
            </div>
            <div class="flex justify-between gap-3 font-bold text-amber-700">
              <span>{{ langStore.t({ ar: 'ربح الوكالة:', en: 'Agency profit:' }) }}</span>
              <span class="tabular whitespace-nowrap">+{{ formatKwd(activeVoucher.agentProfitKWD) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
            </div>
            <div class="flex justify-between gap-3 border-t border-slate-200 pt-2 font-extrabold text-slate-900">
              <span>{{ langStore.t({ ar: 'حالة السداد:', en: 'Payment status:' }) }}</span>
              <span class="text-emerald-700">{{ activeVoucher.paymentStatus || langStore.t({ ar: 'مدفوع ومسدد', en: 'Paid in full' }) }}</span>
            </div>
          </div>

          <div class="flex items-start gap-2 rounded-xl border border-amber-100 bg-amber-50 p-3.5 text-[13px] leading-relaxed text-amber-800">
            <AppIcon name="check-circle" :size="16" class="mt-0.5 shrink-0" />
            <span>{{ langStore.t({ ar: 'هذه القسيمة معتمدة رسمياً من شركة رسيل للسياحة والسفر بدولة الكويت. يرجى إبرازها عند تسجيل الوصول في الفندق أو المطار.', en: 'This voucher is officially certified by Raseel Travel & Tourism, State of Kuwait. Please present it at hotel or airport check-in.' }) }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- ==================== MODAL 3: TOPUP WALLET REQUEST ==================== -->
    <div v-if="showTopupModal" v-dialog="() => (showTopupModal = false)" @click.self="showTopupModal = false" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 animate-fadeIn phone-sheet-host">
      <div class="phone-sheet relative w-full max-w-md max-h-[92vh] overflow-y-auto rounded-2xl bg-white shadow-2xl text-slate-900">
        <div class="flex items-center justify-between gap-4 px-6 pt-6 pb-5 border-b border-slate-100">
          <h3 class="text-lg font-extrabold text-slate-900">{{ langStore.t({ ar: 'شحن رصيد المحفظة الائتمانية', en: 'Top Up Credit Wallet' }) }}</h3>
          <button @click="showTopupModal = false" class="-me-2 p-2 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors" :aria-label="langStore.t({ ar: 'إغلاق', en: 'Close' })"><AppIcon name="close" :size="20" /></button>
        </div>

        <div class="p-6 space-y-4 text-sm">
          <div>
            <label for="customer-dashboard-field-6" class="field-label">{{ langStore.t({ ar: 'المبلغ المراد شحنه (د.ك) *', en: 'Amount to add (KWD) *' }) }}</label>
            <input id="customer-dashboard-field-6" v-model.number="topupAmount" min="50" step="10" type="number" class="field font-bold tabular" />
          </div>

          <div class="grid grid-cols-3 gap-2">
            <button
              v-for="amount in [250, 500, 1000]"
              :key="amount"
              @click="topupAmount = amount"
              class="rounded-xl border py-2 text-sm font-bold transition-colors"
              :class="topupAmount === amount ? 'border-amber-400 bg-amber-50 text-amber-700' : 'border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'"
            >{{ amount.toLocaleString('en-US') }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</button>
          </div>

          <div class="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-[13px] text-slate-600 space-y-1">
            <div class="font-bold text-slate-800">{{ langStore.t({ ar: 'طريقة الدفع: تحويل بنكي', en: 'Payment method: Bank transfer' }) }}</div>
            <div>{{ langStore.t({ ar: 'حوّل المبلغ على حساب شركة رسيل، ثم أدخل رقم مرجع التحويل. يُضاف الرصيد بعد تحقق الإدارة من التحويل.', en: 'Transfer the amount to the Raseel account, then enter the transfer reference number. The balance is added once our team verifies the transfer.' }) }}</div>
          </div>

          <div>
            <label for="topup-reference" class="field-label">{{ langStore.t({ ar: 'رقم مرجع التحويل البنكي *', en: 'Bank transfer reference no. *' }) }}</label>
            <input id="topup-reference" v-model="topupReference" type="text" dir="ltr" class="field font-mono" placeholder="TRX-123456" />
          </div>

          <div v-if="topupError" role="alert" class="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 font-bold text-red-700">
            <AppIcon name="alert" :size="17" class="mt-0.5 shrink-0" />
            <span>{{ topupError }}</span>
          </div>

          <button
            @click="handleTopupSubmit"
            :disabled="topupSubmitting"
            class="btn-primary w-full"
          >
            {{ langStore.t({ ar: 'إرسال طلب شحن', en: 'Submit request to add' }) }} {{ topupAmount }} {{ langStore.t({ ar: 'د.ك للمراجعة', en: 'KWD for review' }) }}
          </button>

          <div v-if="b2bStore.topupRequests.length" class="pt-2 space-y-2">
            <div class="text-[13px] font-bold text-slate-700">{{ langStore.t({ ar: 'طلبات الشحن السابقة', en: 'Previous wallet requests' }) }}</div>
            <div v-for="r in b2bStore.topupRequests" :key="r.id" class="flex items-center justify-between gap-3 border-b border-slate-100 py-2 last:border-b-0">
              <span class="font-mono text-[13px] text-slate-700">{{ r.amount_kwd }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }} · {{ r.transfer_reference }}</span>
              <span class="rounded-full px-2.5 py-0.5 text-xs font-bold" :class="{ 'bg-amber-50 text-amber-700': r.status === 'pending', 'bg-emerald-50 text-emerald-700': r.status === 'approved', 'bg-red-50 text-red-700': r.status === 'rejected' }">
                {{ { pending: langStore.t({ ar: 'قيد المراجعة', en: 'Under review' }), approved: langStore.t({ ar: 'تمت الإضافة', en: 'Credited' }), rejected: langStore.t({ ar: 'مرفوض', en: 'Rejected' }) }[r.status] }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/authStore'
import { useLanguageStore } from '../../stores/languageStore'
import LanguageToggle from '../../components/LanguageToggle.vue'
import { useB2BStore } from '../../stores/b2bStore'
import { usePackagesStore } from '../../stores/packagesStore'
import { useNotificationStore } from '../../stores/notificationStore'
import { formatKwd } from '../../utils/pricing'
import { useB2BBooking } from '../../composables/useB2BBooking'
import { bookingStatusLabel, agentStatusLabel } from '../../utils/statuses'
import { companyInfo } from '../../data/travelData'
import { tr } from '../../i18n'

const router = useRouter()
const authStore = useAuthStore()
const langStore = useLanguageStore()
const b2bStore = useB2BStore()
const packagesStore = usePackagesStore()
const notifyStore = useNotificationStore()

const activeTab = ref('bookings')
const tabs = [
  { id: 'bookings', icon: 'ticket' },
  { id: 'catalog', icon: 'tag' },
  { id: 'wallet', icon: 'wallet' },
  { id: 'profile', icon: 'briefcase' }
]
const bookingSearch = ref('')
const showNewBookingModal = ref(false)
const showVoucherModal = ref(false)
const showTopupModal = ref(false)
const activeVoucher = ref(null)
const topupAmount = ref(500)

// Active agent (reactively synced with registeredAgents in store)
const currentAgent = computed(() => {
  if (authStore.currentUser?.agentId) {
    const aid = String(authStore.currentUser.agentId)
    const found = b2bStore.registeredAgents.find(a => 
      String(a.id) === aid || 
      String(a.agentCode) === aid || 
      String(a.numericId) === aid
    )
    if (found) return found
  }
  return b2bStore.currentAgent || {}
})

onMounted(async () => {
  if (authStore.currentUser?.agentId) {
    b2bStore.setCurrentAgent(authStore.currentUser.agentId)
  }
  try {
    await Promise.all([
      b2bStore.fetchB2bProfile(),
      b2bStore.fetchCustomerBookings(),
      b2bStore.fetchTopupRequests(),
      b2bStore.fetchCustomerWallet(),
      packagesStore.fetchPackages()
    ])
  } catch (err) {
    console.warn('Live API sync error on CustomerDashboard:', err.message)
  }
})

// Agent bookings list: GET /customer/bookings is already scoped to the signed-in agency by the server
const agentBookingsList = computed(() => b2bStore.b2bBookings)

const bookingBadgeClass = (status) => ({
  pending: 'bg-amber-50 text-amber-700',
  confirmed: 'bg-emerald-50 text-emerald-700',
  completed: 'bg-slate-100 text-slate-700',
  cancelled: 'bg-red-50 text-red-700'
}[status] || 'bg-amber-50 text-amber-700')

const walletReceiptWhatsAppUrl = computed(() => {
  const company = currentAgent.value?.companyName || ''
  const code = currentAgent.value?.id || ''
  const text = langStore.t({
    ar: `مرحباً فريق رسيل، أود إرسال إشعار تحويل بنكي لشحن محفظة الوكيل ${company} (${code}).`,
    en: `Hello Raseel team, I would like to share a bank transfer receipt to top up wallet for ${company} (${code}).`
  })
  return `https://wa.me/${companyInfo.whatsapp.replace('+', '')}?text=${encodeURIComponent(text)}`
})

const filteredAgentBookings = computed(() => {
  if (!bookingSearch.value) return agentBookingsList.value
  const q = bookingSearch.value.toLowerCase()
  return agentBookingsList.value.filter(b => {
    return b.id.toLowerCase().includes(q) ||
      b.leadPassenger?.toLowerCase().includes(q) ||
      b.packageName?.toLowerCase().includes(q)
  })
})

const totalAgentProfits = computed(() => {
  return agentBookingsList.value
    .filter(b => b.status !== 'cancelled')
    .reduce((acc, curr) => acc + (curr.agentProfitKWD || 0), 0)
})

const defaultTravelDate = () => new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)

// Booking form
const selectedPkg = ref(packagesStore.packages[0] || null)
const bookingForm = ref({
  leadPassenger: '',
  phone: '',
  passengersCount: 2,
  travelDate: defaultTravelDate()
})

// Quote and payment route shared with the B2B portal (same rounding as the server)
const { quote, hasEnoughBalance, walletBalance, netPriceFor: calculateNetPrice, profitFor: calculateProfit, bookingPayload } = useB2BBooking({
  agent: currentAgent,
  pkg: selectedPkg,
  guests: () => bookingForm.value.passengersCount
})
const calculatedTotalPublic = computed(() => quote.value.total)
const calculatedNetRequired = computed(() => quote.value.net)
const calculatedAgencyProfit = computed(() => quote.value.profit)

const todayDate = new Date().toISOString().slice(0, 10)
const isAgentApproved = computed(() => currentAgent.value?.status === 'approved')
const submittingBooking = ref(false)

const openNewBookingModal = (pkg = null) => {
  if (!isAgentApproved.value) return
  if (pkg) selectedPkg.value = pkg
  else if (!selectedPkg.value && packagesStore.packages.length > 0) {
    selectedPkg.value = packagesStore.packages[0]
  }
  showNewBookingModal.value = true
}

const submitBooking = async () => {
  if (submittingBooking.value || !selectedPkg.value || !isAgentApproved.value) return
  submittingBooking.value = true
  const enoughBeforeSubmit = hasEnoughBalance.value
  const walletBeforeSubmit = walletBalance.value
  const netBeforeSubmit = quote.value.net

  const result = await b2bStore.createB2BBooking(bookingPayload(bookingForm.value))
  submittingBooking.value = false

  if (!result.success) {
    notifyStore.notify(result.message, 'error', 5000, tr('حجز جديد', 'New Booking'))
    return
  }
  const newBooking = result.booking
  if (!enoughBeforeSubmit) {
    notifyStore.notify(tr(`رصيد المحفظة المتاح (${formatKwd(walletBeforeSubmit)} د.ك) أقل من المطلوب (${formatKwd(netBeforeSubmit)} د.ك). تم تسجيل الحجز (${newBooking.id}) بانتظار السداد أو شحن المحفظة.`, `Your available wallet balance (${formatKwd(walletBeforeSubmit)} KWD) is below the required amount (${formatKwd(netBeforeSubmit)} KWD). Booking (${newBooking.id}) was recorded pending payment or wallet recharge.`), 'warning', 5500, tr('تنبيه الرصيد', 'Balance Alert'))
  } else {
    notifyStore.notify(tr(`تم تسجيل الحجز برقم (${newBooking.id}) — الحالة: ${bookingStatusLabel(newBooking.status)}`, `Booking recorded with ID (${newBooking.id}) — Status: ${bookingStatusLabel(newBooking.status)}`), 'success', 4000, tr('حجز جديد', 'New Booking'))
  }
  bookingForm.value.leadPassenger = ''
  bookingForm.value.phone = ''
  bookingForm.value.passengersCount = 2
  bookingForm.value.travelDate = defaultTravelDate()
  showNewBookingModal.value = false
  viewVoucher(newBooking)
}

const viewVoucher = (booking) => {
  activeVoucher.value = booking
  showVoucherModal.value = true
}

const printVoucher = () => {
  window.print()
}

const topupReference = ref('')
const topupError = ref('')
const topupSubmitting = ref(false)

// Files a bank-transfer top-up request; the balance changes only after staff approve it.
const handleTopupSubmit = async () => {
  topupError.value = ''
  if (!(Number(topupAmount.value) >= 1)) {
    topupError.value = tr('أدخل مبلغاً صحيحاً.', 'Please enter a valid amount.')
    return
  }
  if (!topupReference.value.trim()) {
    topupError.value = tr('رقم مرجع التحويل مطلوب.', 'The transfer reference number is required.')
    return
  }
  topupSubmitting.value = true
  const result = await b2bStore.requestTopup({ amount: topupAmount.value, transferReference: topupReference.value.trim() })
  topupSubmitting.value = false
  if (!result.success) {
    topupError.value = result.message
    return
  }
  notifyStore.notify(tr(`تم إرسال طلب شحن ${topupAmount.value} د.ك. سيُضاف الرصيد بعد تحقق الإدارة من التحويل.`, `Request to add ${topupAmount.value} KWD submitted. The balance will be added once our team verifies the transfer.`), 'success', 5000, tr('شحن المحفظة', 'Wallet Recharge'))
  topupReference.value = ''
  showTopupModal.value = false
}

const handleLogout = () => {
  authStore.logout()
  notifyStore.notify(tr('تم تسجيل الخروج بنجاح', 'Logged out successfully'), 'info', 3000)
  router.push('/login')
}
</script>

<style scoped>
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}
.animate-fadeIn {
  animation: fadeIn 0.2s ease-out forwards;
}

@media print {
  body * {
    visibility: hidden;
  }
  .printable-voucher, .printable-voucher * {
    visibility: visible;
  }
  .printable-voucher {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    max-height: none;
    overflow: visible;
    border: none;
    box-shadow: none;
  }
  .no-print {
    display: none !important;
  }
}
</style>
