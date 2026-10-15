<template>
  <div class="min-h-screen bg-slate-50 text-slate-900 font-sans" :dir="langStore.isRtl ? 'rtl' : 'ltr'">
    <!-- TOP BAR: B2B CLIENT PORTAL -->
    <header class="bg-slate-950 text-white border-b border-slate-800 sticky top-0 z-40 shadow-md">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        <div class="flex items-center gap-4">
          <router-link to="/" class="h-10 px-2.5 py-1 bg-slate-900 rounded-xl border border-amber-500/30 flex items-center">
            <img src="/logo.png" alt="Raseel Travels" class="h-7 w-auto object-contain" />
          </router-link>

          <div class="hidden sm:block border-r border-slate-800 pr-4">
            <div class="text-xs font-black text-amber-400">{{ langStore.t({ ar: 'بوابة شركاء السفر والوكلاء • B2B Client Portal', en: 'Travel Partners & Agents • B2B Client Portal' }) }}</div>
            <div class="text-[10px] text-slate-400">{{ langStore.t({ ar: 'لوحة التحكم وإدارة حجوزات المسافرين ونسب الخصم', en: 'Dashboard for passenger bookings and discount rates' }) }}</div>
          </div>
        </div>

        <div class="flex items-center gap-3">
          <!-- Current account -->
          <div class="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-amber-400/30 text-amber-300 text-xs font-bold">
            <span>{{ langStore.t({ ar: 'الحساب:', en: 'Account:' }) }} <strong>{{ authStore.currentUser?.name }}</strong></span>
            <span class="text-[10px] px-2 py-0.5 rounded-md bg-amber-400 text-slate-950 font-black">
              {{ langStore.t({ ar: authStore.currentRole.nameAr, en: authStore.currentRole.nameEn }) }}
            </span>
          </div>

          <!-- Back to public site -->
          <router-link
            to="/"
            class="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-850 text-slate-300 hover:text-white text-xs font-bold transition-colors border border-slate-800 flex items-center gap-1.5"
          >
            <span>{{ langStore.t({ ar: 'الموقع العام', en: 'Main Website' }) }}</span>
            <span class="text-amber-400">↗</span>
          </router-link>

          <LanguageToggle dark />

          <!-- Logout -->
          <button
            @click="handleLogout"
            class="px-3 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-300 text-xs font-bold transition-colors border border-red-500/30"
          >
            {{ langStore.t({ ar: 'خروج', en: 'Log Out' }) }}
          </button>
        </div>
      </div>
    </header>

    <!-- MAIN CLIENT DASHBOARD CONTENT -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <!-- 1. LUXURY AGENT HERO & COMMISSION HIGHLIGHT CARD -->
      <section class="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-100">
          <!-- Agency Details -->
          <div class="flex items-start sm:items-center gap-4">
            <div class="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-3xl shadow-inner text-amber-700 flex-shrink-0">
              💼
            </div>

            <div class="space-y-1">
              <div class="flex flex-wrap items-center gap-2.5">
                <h1 class="text-xl sm:text-2xl font-black text-slate-900">{{ currentAgent.companyName }}</h1>
                <span
                  class="px-2.5 py-0.5 rounded-full text-xs font-black"
                  :class="currentAgent.status === 'approved' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-amber-100 text-amber-800 border border-amber-200'"
                >
                  {{ currentAgent.status === 'approved' ? langStore.t({ ar: 'حساب معتمد ومفعل ✓', en: 'Verified & Active Account ✓' }) : agentStatusLabel(currentAgent.status) }}
                </span>
                <span class="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 text-xs font-bold border border-purple-200">
                  {{ currentAgent.tier }}
                </span>
              </div>

              <div class="text-xs text-slate-500 flex flex-wrap items-center gap-4 pt-1 font-medium">
                <span>{{ langStore.t({ ar: 'المسؤول المعتمد:', en: 'Authorized contact:' }) }} <strong class="text-slate-800">{{ currentAgent.contactPerson }}</strong></span>
                <span>•</span>
                <span>{{ langStore.t({ ar: 'رقم الترخيص:', en: 'License No.:' }) }} <strong class="font-mono text-slate-800">{{ currentAgent.licenseNumber }}</strong></span>
                <span>•</span>
                <span>{{ langStore.t({ ar: 'الدولة:', en: 'Country:' }) }} <strong class="text-slate-800">{{ currentAgent.country }}</strong></span>
                <span>•</span>
                <span>{{ langStore.t({ ar: 'كود الوكيل:', en: 'Agent code:' }) }} <strong class="font-mono text-amber-700">{{ currentAgent.id }}</strong></span>
              </div>
            </div>
          </div>

          <!-- Quick Booking CTA Button -->
          <div class="flex flex-wrap items-center gap-3">
            <button
              @click="openNewBookingModal()"
              class="px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-xs shadow-md transition-all flex items-center gap-2 active:scale-95"
            >
              <span>+</span>
              <span>{{ langStore.t({ ar: 'حجز رحلة جديدة للعميل', en: 'New Client Booking' }) }}</span>
              <span>✨</span>
            </button>

            <button
              @click="showTopupModal = true"
              class="px-4 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors"
            >
              {{ langStore.t({ ar: 'شحن المحفظة', en: 'Top Up Wallet' }) }}
            </button>
          </div>
        </div>

        <!-- HIGHLIGHT METRIC CARDS (COMMISSION & WALLET) -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
          <!-- Card 1: Custom Assigned Discount / Commission Percentage -->
          <div class="p-6 rounded-2xl bg-gradient-to-br from-amber-50 to-amber-100/60 border border-amber-300/80 space-y-3 relative overflow-hidden shadow-sm">
            <div class="flex items-center justify-between">
              <span class="text-xs font-black uppercase text-amber-900 tracking-wide">{{ langStore.t({ ar: 'نسبة الخصم والعمولة المعتمدة', en: 'Approved Discount & Commission Rate' }) }}</span>
              <span class="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black">{{ langStore.t({ ar: 'حصرية لحسابك', en: 'Exclusive to your account' }) }}</span>
            </div>

            <div class="flex items-baseline gap-2">
              <span class="text-4xl font-black text-amber-700 font-display">{{ currentAgent.commissionRate }}%</span>
              <span class="text-xs font-bold text-amber-900">{{ langStore.t({ ar: 'خصم صافي مباشر', en: 'Direct net discount' }) }}</span>
            </div>

            <p class="text-[11px] text-amber-800/90 leading-relaxed font-medium">
              {{ langStore.t({ ar: 'تطبق النسبة المحددة لك من إدارة رسيل تلقائياً على كافة أسعار البرامج والرحلات كخصم فوري لصالحك.', en: 'The rate assigned to you by Raseel is applied automatically to all package and trip prices as an instant discount.' }) }}
            </p>
          </div>

          <!-- Card 2: Wallet Balance -->
          <div class="p-6 rounded-2xl bg-gradient-to-br from-emerald-50 to-emerald-100/50 border border-emerald-300/80 space-y-3 shadow-sm">
            <div class="flex items-center justify-between">
              <span class="text-xs font-black uppercase text-emerald-900 tracking-wide">{{ langStore.t({ ar: 'رصيد المحفظة الائتمانية', en: 'Credit Wallet Balance' }) }}</span>
              <button @click="showTopupModal = true" class="text-[10px] text-emerald-700 hover:text-emerald-900 font-black underline">
                + {{ langStore.t({ ar: 'طلب شحن', en: 'Request top up' }) }}
              </button>
            </div>

            <div class="flex items-baseline gap-2">
              <span class="text-4xl font-black text-emerald-700 font-display">{{ currentAgent.walletBalanceKWD }}</span>
              <span class="text-xs font-bold text-emerald-900">{{ langStore.t({ ar: 'دينار كويتي (KWD)', en: 'Kuwaiti Dinar (KWD)' }) }}</span>
            </div>

            <p class="text-[11px] text-emerald-800/90 leading-relaxed font-medium">
              {{ langStore.t({ ar: 'يُخصم منه صافي الحجوزات الصادرة مباشرة وتصدر القسائم فورياً دون الحاجة لانتظار التحويل البنكي.', en: 'Net booking amounts are deducted directly and vouchers are issued instantly, with no need to wait for a bank transfer.' }) }}
            </p>
          </div>

          <!-- Card 3: Total Bookings & Earned Profits -->
          <div class="p-6 rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-300/80 space-y-3 shadow-sm">
            <div class="flex items-center justify-between">
              <span class="text-xs font-black uppercase text-slate-700 tracking-wide">{{ langStore.t({ ar: 'إجمالي الحجوزات الصادرة', en: 'Total Bookings Issued' }) }}</span>
              <span class="text-xs font-mono font-bold text-slate-500">{{ agentBookingsList.length }} {{ langStore.t({ ar: 'حجز', en: 'bookings' }) }}</span>
            </div>

            <div class="flex items-baseline gap-2">
              <span class="text-4xl font-black text-slate-900 font-display">{{ totalAgentProfits }}</span>
              <span class="text-xs font-bold text-slate-600">{{ langStore.t({ ar: 'د.ك أرباح محققة', en: 'KWD earned profit' }) }}</span>
            </div>

            <p class="text-[11px] text-slate-500 leading-relaxed font-medium">
              {{ langStore.t({ ar: 'مجموع هوامش الربح والفارق الصافي المحقق لوكالتك من جميع الحجوزات المعتمدة.', en: 'Total profit margins and net earnings for your agency across all confirmed bookings.' }) }}
            </p>
          </div>
        </div>
      </section>

      <!-- 2. NAVIGATION TABS -->
      <div class="flex items-center gap-2 border-b border-slate-200 pb-2 text-xs sm:text-sm font-bold overflow-x-auto">
        <button
          @click="activeTab = 'bookings'"
          class="px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap"
          :class="activeTab === 'bookings' ? 'bg-amber-400 text-slate-950 font-black shadow-sm' : 'text-slate-600 hover:bg-slate-200'"
        >
          <span>📋</span>
          <span>{{ langStore.t({ ar: 'سجل حجوزاتي والفواتير', en: 'My Bookings & Invoices' }) }} ({{ agentBookingsList.length }})</span>
        </button>

        <button
          @click="activeTab = 'catalog'"
          class="px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap"
          :class="activeTab === 'catalog' ? 'bg-amber-400 text-slate-950 font-black shadow-sm' : 'text-slate-600 hover:bg-slate-200'"
        >
          <span>🏷️</span>
          <span>{{ langStore.t({ ar: 'كتالوج البرامج بأسعار الخصم الخاصة', en: 'Package Catalog at Your Discount Rates' }) }} ({{ currentAgent.commissionRate }}%)</span>
        </button>

        <button
          @click="activeTab = 'wallet'"
          class="px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap"
          :class="activeTab === 'wallet' ? 'bg-amber-400 text-slate-950 font-black shadow-sm' : 'text-slate-600 hover:bg-slate-200'"
        >
          <span>💳</span>
          <span>{{ langStore.t({ ar: 'المحفظة الائتمانية والعمليات', en: 'Credit Wallet & Transactions' }) }}</span>
        </button>

        <button
          @click="activeTab = 'profile'"
          class="px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap"
          :class="activeTab === 'profile' ? 'bg-amber-400 text-slate-950 font-black shadow-sm' : 'text-slate-600 hover:bg-slate-200'"
        >
          <span>🏢</span>
          <span>{{ langStore.t({ ar: 'بيانات الوكالة والترخيص', en: 'Agency & License Details' }) }}</span>
        </button>
      </div>

      <!-- 3. TAB 1: MY BOOKINGS & INVOICES LEDGER -->
      <section v-if="activeTab === 'bookings'" class="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-6 animate-fadeIn">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 class="text-base font-black text-slate-900">{{ langStore.t({ ar: 'سجل حجوزات الوكالة وقسائم السفر المعتمدة', en: 'Agency Bookings & Confirmed Travel Vouchers' }) }}</h2>
            <p class="text-xs text-slate-500 font-medium">{{ langStore.t({ ar: 'متابعة لحظية لحالة الحجوزات وإصدار قسائم السفر والفواتير الضريبية', en: 'Real-time tracking of booking status, travel vouchers and tax invoices' }) }}</p>
          </div>

          <div class="flex items-center gap-2">
            <input
              v-model="bookingSearch"
              type="text"
              :placeholder="langStore.t({ ar: 'بحث برقم الحجز أو اسم المسافر...', en: 'Search by booking ID or passenger name...' })"
              class="px-4 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 w-64 focus:outline-none focus:border-amber-400"
            />
          </div>
        </div>

        <!-- Bookings Table -->
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-right text-slate-700">
            <thead class="bg-slate-50 text-slate-600 uppercase tracking-wider text-[11px] border-b border-slate-200 font-bold">
              <tr>
                <th class="py-4 px-4">{{ langStore.t({ ar: 'رقم الحجز', en: 'Booking ID' }) }}</th>
                <th class="py-4 px-4">{{ langStore.t({ ar: 'البرنامج السياحي', en: 'Tour Package' }) }}</th>
                <th class="py-4 px-4">{{ langStore.t({ ar: 'اسم المسافر الرئيسي', en: 'Lead Passenger' }) }}</th>
                <th class="py-4 px-4">{{ langStore.t({ ar: 'الأفراد والتاريخ', en: 'Pax & Date' }) }}</th>
                <th class="py-4 px-4">{{ langStore.t({ ar: 'سعر الجمهور', en: 'Public Price' }) }}</th>
                <th class="py-4 px-4 text-emerald-800">{{ langStore.t({ ar: 'صافي الوكيل', en: 'Agent Net' }) }} ({{ currentAgent.commissionRate }}%-)</th>
                <th class="py-4 px-4 text-amber-800">{{ langStore.t({ ar: 'ربحك المباشر', en: 'Your Profit' }) }}</th>
                <th class="py-4 px-4">{{ langStore.t({ ar: 'حالة الحجز', en: 'Status' }) }}</th>
                <th class="py-4 px-4 text-center">{{ langStore.t({ ar: 'الإجراءات والقسيمة', en: 'Actions & Voucher' }) }}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 font-medium">
              <tr v-for="booking in filteredAgentBookings" :key="booking.id" class="hover:bg-slate-50/80 transition-colors">
                <td class="py-4 px-4 font-mono font-bold text-amber-700">{{ booking.id }}</td>
                <td class="py-4 px-4 font-bold text-slate-900 max-w-[200px] truncate">{{ booking.packageName }}</td>
                <td class="py-4 px-4 font-bold text-slate-800">{{ booking.leadPassenger }}</td>
                <td class="py-4 px-4">
                  <div>{{ booking.passengersCount }} {{ langStore.t({ ar: 'مسافرين', en: 'passengers' }) }}</div>
                  <div class="text-[10px] text-slate-400">{{ booking.travelDate }}</div>
                </td>
                <td class="py-4 px-4 text-slate-500 line-through">{{ booking.regularTotalKWD }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</td>
                <td class="py-4 px-4 font-bold text-emerald-700">{{ booking.agentNetTotalKWD }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</td>
                <td class="py-4 px-4 font-bold text-amber-700">+{{ booking.agentProfitKWD }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</td>
                <td class="py-4 px-4">
                  <span
                    class="px-2.5 py-1 rounded-full text-[10px] font-bold"
                    :class="booking.status === 'confirmed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-800 border border-amber-200'"
                  >
                    {{ bookingStatusLabel(booking.status) }}
                  </span>
                </td>
                <td class="py-4 px-4 text-center">
                  <button
                    @click="viewVoucher(booking)"
                    class="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold transition-colors inline-flex items-center gap-1 shadow-sm"
                  >
                    <span>🧾</span>
                    <span>{{ langStore.t({ ar: 'عرض القسيمة والفاتورة', en: 'View Voucher & Invoice' }) }}</span>
                  </button>
                </td>
              </tr>

              <tr v-if="filteredAgentBookings.length === 0">
                <td colspan="9" class="py-12 text-center text-slate-400 text-xs font-medium">
                  {{ langStore.t({ ar: 'لا توجد حجوزات مسجلة تطابق البحث حالياً. يمكنك إدخال حجز جديد عبر الزر أعلاه.', en: 'No bookings match your search. You can add a new booking using the button above.' }) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- 4. TAB 2: PACKAGES CATALOG WITH NET DISCOUNTED RATES -->
      <section v-if="activeTab === 'catalog'" class="space-y-6 animate-fadeIn">
        <div class="bg-amber-50 border border-amber-200 p-5 rounded-2xl flex items-center justify-between text-xs font-medium text-amber-900">
          <div>
            💡 {{ langStore.t({ ar: 'كافة الأسعار المعروضة أدناه محسوبة تلقائياً بنسبة الخصم المعتمدة لحسابك', en: 'All prices below are automatically calculated with your approved discount rate' }) }} (<strong>{{ currentAgent.commissionRate }}%</strong>).
          </div>
          <div class="font-bold text-emerald-800 font-mono">
            {{ langStore.t({ ar: 'الربح المكتسب يُحسب بالراكب فورياً', en: 'Earned profit is calculated per passenger instantly' }) }}
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div
            v-for="pkg in packagesStore.packages"
            :key="pkg.id"
            class="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-sm hover:border-amber-400 hover:shadow-lg transition-all flex flex-col justify-between"
          >
            <div class="space-y-3">
              <div class="h-44 rounded-2xl overflow-hidden relative shadow-sm">
                <img :src="pkg.coverImage" :alt="pkg.title?.ar || pkg.title" class="w-full h-full object-cover" />
                <div class="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-black text-[10px] shadow">
                  {{ langStore.t({ ar: 'خصم الشريك', en: 'Partner discount' }) }} {{ currentAgent.commissionRate }}%
                </div>
              </div>

              <div class="text-xs font-bold text-slate-500">
                📍 {{ pkg.destinationName?.ar || pkg.destinationName }} • ⏳ {{ pkg.durationDays }} {{ langStore.t({ ar: 'أيام', en: 'days' }) }}
              </div>

              <h3 class="font-bold text-slate-900 text-base line-clamp-1">
                {{ pkg.title?.ar || pkg.title }}
              </h3>

              <p class="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                {{ pkg.overview?.ar || pkg.overview }}
              </p>
            </div>

            <div class="pt-4 border-t border-slate-100 space-y-3">
              <div class="flex items-end justify-between">
                <div>
                  <div class="text-[11px] text-slate-400 line-through">{{ pkg.priceKWD }} {{ langStore.t({ ar: 'د.ك (سعر الجمهور)', en: 'KWD (public price)' }) }}</div>
                  <div class="text-2xl font-black text-emerald-700 font-display">
                    {{ calculateNetPrice(pkg.priceKWD) }} <span class="text-xs font-bold text-slate-600">{{ langStore.t({ ar: 'د.ك صافي', en: 'KWD net' }) }}</span>
                  </div>
                </div>
                <div class="text-right text-xs font-black text-amber-700">
                  +{{ calculateProfit(pkg.priceKWD) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}
                  <div class="text-[10px] text-slate-500 font-medium">{{ langStore.t({ ar: 'ربحك بالراكب', en: 'Your profit per passenger' }) }}</div>
                </div>
              </div>

              <button
                @click="openNewBookingModal(pkg)"
                class="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs shadow-sm transition-all"
              >
                {{ langStore.t({ ar: 'إدخال حجز للمسافر الآن', en: 'Book for Passenger Now' }) }} ⚡
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- 5. TAB 3: WALLET & BILLING LEDGER -->
      <section v-if="activeTab === 'wallet'" class="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6 animate-fadeIn">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <h2 class="text-base font-black text-slate-900">{{ langStore.t({ ar: 'المحفظة الائتمانية والعمليات المالية', en: 'Credit Wallet & Financial Transactions' }) }}</h2>
            <p class="text-xs text-slate-500 font-medium">{{ langStore.t({ ar: 'إدارة الرصيد المتاح وسداد فواتير الحجوزات والشحن عبر كي نت أو التحويل', en: 'Manage your available balance, pay booking invoices and top up via KNET or bank transfer' }) }}</p>
          </div>

          <button
            @click="showTopupModal = true"
            class="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs shadow-sm transition-all"
          >
            + {{ langStore.t({ ar: 'شحن رصيد إضافي في المحفظة', en: 'Add Wallet Balance' }) }}
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
            <h3 class="text-xs font-black text-slate-700 uppercase tracking-wider">{{ langStore.t({ ar: 'تفاصيل الحساب البنكي للإيداع والتحويل (دولة الكويت)', en: 'Bank Account Details for Deposits & Transfers (Kuwait)' }) }}</h3>
            <div class="space-y-2 text-xs text-slate-600 font-mono">
              <div>{{ langStore.t({ ar: 'البنك:', en: 'Bank:' }) }} <strong>{{ langStore.t({ ar: 'بنك الكويت الوطني (NBK)', en: 'National Bank of Kuwait (NBK)' }) }}</strong></div>
              <div>{{ langStore.t({ ar: 'اسم المستفيد:', en: 'Beneficiary:' }) }} <strong>{{ langStore.t({ ar: 'شركة رسيل للسياحة والسفر ذ.م.م', en: 'Raseel Travel & Tourism Co. W.L.L.' }) }}</strong></div>
              <div>{{ langStore.t({ ar: 'رقم الحساب:', en: 'Account No.:' }) }} <strong>00129948201</strong></div>
              <div>{{ langStore.t({ ar: 'الآيبان IBAN:', en: 'IBAN:' }) }} <strong>KW88NBOK000000000129948201</strong></div>
            </div>
            <div class="p-3 rounded-xl bg-amber-50 text-amber-900 text-xs font-medium border border-amber-200">
              📌 {{ langStore.t({ ar: 'بعد التحويل، يرجى إرسال الإشعار لخدمة عملاء الوكلاء لاعتماده فوراً في رصيد المحفظة.', en: 'After transferring, please send the receipt to agent support so it can be credited to your wallet right away.' }) }}
            </div>
          </div>

          <div class="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-4 flex flex-col justify-between">
            <div class="space-y-2">
              <h3 class="text-xs font-black text-slate-700 uppercase tracking-wider">{{ langStore.t({ ar: 'الدفع السريع عبر بوابة KNET', en: 'Quick Payment via KNET' }) }}</h3>
              <p class="text-xs text-slate-600 leading-relaxed font-medium">
                {{ langStore.t({ ar: 'يمكنك شحن المحفظة بأي مبلغ مباشرة عن طريق بطاقة السحب الآلي الكويتية (K-Net) وتفعيل الرصيد بلحظات.', en: 'Top up your wallet with any amount directly using a Kuwaiti debit card (K-Net) and have the balance activated in moments.' }) }}
              </p>
            </div>
            <button
              @click="showTopupModal = true"
              class="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-2"
            >
              <span>💳</span>
              <span>{{ langStore.t({ ar: 'شحن عبر KNET الآن', en: 'Top Up via KNET Now' }) }}</span>
            </button>
          </div>
        </div>
      </section>

      <!-- 6. TAB 4: AGENCY PROFILE & SETTINGS -->
      <section v-if="activeTab === 'profile'" class="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6 animate-fadeIn">
        <div>
          <h2 class="text-base font-black text-slate-900">{{ langStore.t({ ar: 'الملف التعريفي للوكيل السياحي', en: 'Travel Agent Profile' }) }}</h2>
          <p class="text-xs text-slate-500 font-medium">{{ langStore.t({ ar: 'البيانات الرسمية المسجلة لدى شركة رسيل للسياحة والسفر', en: 'Official details registered with Raseel Travel & Tourism' }) }}</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <div class="text-slate-400 font-medium">{{ langStore.t({ ar: 'اسم الوكالة أو الشركة التجارية:', en: 'Agency / company name:' }) }}</div>
            <div class="text-slate-900 font-bold text-sm">{{ currentAgent.companyName }}</div>
          </div>

          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <div class="text-slate-400 font-medium">{{ langStore.t({ ar: 'رقم الترخيص السياحي الرسمي:', en: 'Official tourism license no.:' }) }}</div>
            <div class="text-slate-900 font-mono font-bold text-sm">{{ currentAgent.licenseNumber }}</div>
          </div>

          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <div class="text-slate-400 font-medium">{{ langStore.t({ ar: 'رقم السجل التجاري CR:', en: 'Commercial registration (CR) no.:' }) }}</div>
            <div class="text-slate-900 font-mono font-bold text-sm">{{ currentAgent.crNumber }}</div>
          </div>

          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <div class="text-slate-400 font-medium">{{ langStore.t({ ar: 'المسؤول المعتمد للتواصل:', en: 'Authorized contact person:' }) }}</div>
            <div class="text-slate-900 font-bold text-sm">{{ currentAgent.contactPerson }}</div>
          </div>

          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <div class="text-slate-400 font-medium">{{ langStore.t({ ar: 'رقم الهاتف المسجل:', en: 'Registered phone number:' }) }}</div>
            <div class="text-slate-900 font-mono font-bold text-sm" dir="ltr">{{ currentAgent.phone }}</div>
          </div>

          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <div class="text-slate-400 font-medium">{{ langStore.t({ ar: 'البريد الإلكتروني للوكالة:', en: 'Agency email:' }) }}</div>
            <div class="text-slate-900 font-mono font-bold text-sm" dir="ltr">{{ currentAgent.email }}</div>
          </div>
        </div>
      </section>
    </main>

    <!-- ==================== MODAL 1: NEW BOOKING ENGINE ==================== -->
    <div v-if="showNewBookingModal" v-dialog="() => (showNewBookingModal = false)" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div class="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl p-6 sm:p-8 max-h-[92vh] overflow-y-auto space-y-6 border border-slate-200">
        <div class="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <span class="text-xs font-bold text-amber-700 uppercase">💼 {{ langStore.t({ ar: 'بوابة وكلاء رسيل B2B', en: 'Raseel B2B Agent Portal' }) }}</span>
            <h3 class="text-lg font-black text-slate-900 mt-0.5">{{ langStore.t({ ar: 'إدخال حجز فوري للمسافر', en: 'Instant Passenger Booking' }) }}</h3>
          </div>
          <button @click="showNewBookingModal = false" class="text-slate-400 hover:text-slate-700 font-bold text-sm" :aria-label="langStore.t({ ar: 'إغلاق', en: 'Close' })"><span aria-hidden="true">✕</span></button>
        </div>

        <form @submit.prevent="submitBooking" class="space-y-4 text-xs">
          <!-- Package Selector -->
          <div class="space-y-1.5">
            <label for="customer-dashboard-field-1" class="block font-bold text-slate-700">{{ langStore.t({ ar: 'اختر البرنامج السياحي *', en: 'Select Tour Package *' }) }}</label>
            <select id="customer-dashboard-field-1" v-model="selectedPkg" required class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs">
              <option v-for="pkg in packagesStore.packages" :key="pkg.id" :value="pkg">
                {{ pkg.title?.ar || pkg.title }} — ({{ langStore.t({ ar: 'سعر الجمهور:', en: 'Public price:' }) }} {{ pkg.priceKWD }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }} | {{ langStore.t({ ar: 'صافيك:', en: 'Your net:' }) }} {{ calculateNetPrice(pkg.priceKWD) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }})
              </option>
            </select>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="space-y-1.5">
              <label for="customer-dashboard-field-2" class="block font-bold text-slate-700">{{ langStore.t({ ar: 'اسم المسافر الرئيسي (Lead Pax) *', en: 'Lead Passenger Name *' }) }}</label>
              <input id="customer-dashboard-field-2" v-model="bookingForm.leadPassenger" required type="text" :placeholder="langStore.t({ ar: 'الاسم المطابق لجواز السفر', en: 'Name as shown in passport' })" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs" />
            </div>

            <div class="space-y-1.5">
              <label for="customer-dashboard-field-3" class="block font-bold text-slate-700">{{ langStore.t({ ar: 'رقم هاتف المسافر *', en: 'Passenger Phone *' }) }}</label>
              <input id="customer-dashboard-field-3" v-model="bookingForm.phone" required type="tel" dir="ltr" placeholder="+965 xxxxxxxx" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="space-y-1.5">
              <label for="customer-dashboard-field-4" class="block font-bold text-slate-700">{{ langStore.t({ ar: 'عدد المسافرين *', en: 'Number of Passengers *' }) }}</label>
              <input id="customer-dashboard-field-4" v-model.number="bookingForm.passengersCount" min="1" max="50" required type="number" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs" />
            </div>

            <div class="space-y-1.5">
              <label for="customer-dashboard-field-5" class="block font-bold text-slate-700">{{ langStore.t({ ar: 'تاريخ بدء الرحلة *', en: 'Trip Start Date *' }) }}</label>
              <input id="customer-dashboard-field-5" v-model="bookingForm.travelDate" required type="date" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs" />
            </div>
          </div>

          <!-- Price Calculation Box -->
          <div class="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2 text-xs font-medium">
            <div class="flex justify-between text-slate-600">
              <span>{{ langStore.t({ ar: 'سعر البيع الإجمالي للجمهور:', en: 'Total public selling price:' }) }}</span>
              <span class="font-bold text-slate-900">{{ formatKwd(calculatedTotalPublic) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
            </div>
            <div class="flex justify-between text-amber-800 font-bold">
              <span>{{ langStore.t({ ar: 'نسبة عمولة الوكالة المعتمدة', en: 'Approved agency commission' }) }} ({{ currentAgent.commissionRate }}%):</span>
              <span>+{{ formatKwd(calculatedAgencyProfit) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
            </div>
            <div class="pt-2 border-t border-amber-200 flex justify-between text-sm font-black text-emerald-800">
              <span>{{ langStore.t({ ar: 'المبلغ المطلوب سداده (الصافي لك):', en: 'Amount payable (your net):' }) }}</span>
              <span>{{ formatKwd(calculatedNetRequired) }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
            </div>
          </div>

          <button
            type="submit"
            class="w-full py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-md transition-all"
          >
            {{ langStore.t({ ar: 'تأكيد الحجز وإصدار قسيمة السفر الفورية', en: 'Confirm Booking & Issue Instant Voucher' }) }} ✓
          </button>
        </form>
      </div>
    </div>

    <!-- ==================== MODAL 2: OFFICIAL VOUCHER & INVOICE ==================== -->
    <div v-if="showVoucherModal && activeVoucher" v-dialog="() => (showVoucherModal = false)" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div class="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl p-6 sm:p-8 max-h-[92vh] overflow-y-auto space-y-6 border border-slate-200 text-slate-900 printable-voucher">
        <div class="flex items-center justify-between pb-4 border-b border-slate-100">
          <div class="flex items-center gap-3">
            <div class="h-10 px-2 py-0.5 bg-slate-950 rounded-xl border border-amber-400 flex items-center">
              <img src="/logo.png" alt="Raseel Travels" class="h-6 w-auto object-contain" />
            </div>
            <div>
              <div class="text-xs font-black text-amber-700">{{ langStore.t({ ar: 'شركة رسيل للسياحة والسفر', en: 'Raseel Travel & Tourism' }) }} • {{ langStore.t({ ar: 'الكويت', en: 'Kuwait' }) }}</div>
              <div class="text-[10px] text-slate-500">{{ langStore.t({ ar: 'قسيمة حجز سياحي وفاتورة رسمية معتمدة', en: 'Official Travel Booking Voucher & Invoice' }) }}</div>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <button
              @click="printVoucher"
              class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors no-print"
            >
              {{ langStore.t({ ar: 'طباعة القسيمة', en: 'Print Voucher' }) }} 🖨️
            </button>
            <button @click="showVoucherModal = false" class="text-slate-400 hover:text-slate-700 font-bold text-sm no-print" :aria-label="langStore.t({ ar: 'إغلاق', en: 'Close' })"><span aria-hidden="true">✕</span></button>
          </div>
        </div>

        <!-- Voucher Details Card -->
        <div class="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-5 text-xs">
          <div class="flex items-center justify-between pb-3 border-b border-slate-200">
            <div>
              <div class="text-slate-400 text-[10px]">{{ langStore.t({ ar: 'رقم القسيمة / المرجع', en: 'Voucher No. / Reference' }) }}</div>
              <div class="text-base font-black text-amber-700 font-mono">{{ activeVoucher.id }}</div>
            </div>
            <div class="text-left">
              <div class="text-slate-400 text-[10px]">{{ langStore.t({ ar: 'تاريخ الإصدار', en: 'Issue Date' }) }}</div>
              <div class="font-bold text-slate-800">{{ activeVoucher.createdAt }}</div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <div class="text-slate-400 text-[10px]">{{ langStore.t({ ar: 'البرنامج السياحي', en: 'Tour Package' }) }}</div>
              <div class="font-bold text-slate-900 text-sm">{{ activeVoucher.packageName }}</div>
            </div>
            <div>
              <div class="text-slate-400 text-[10px]">{{ langStore.t({ ar: 'المسافر الرئيسي (Lead Passenger)', en: 'Lead Passenger' }) }}</div>
              <div class="font-bold text-slate-900 text-sm">{{ activeVoucher.leadPassenger }}</div>
            </div>
            <div>
              <div class="text-slate-400 text-[10px]">{{ langStore.t({ ar: 'عدد المسافرين', en: 'Number of Passengers' }) }}</div>
              <div class="font-bold text-slate-800">{{ activeVoucher.passengersCount }} {{ langStore.t({ ar: 'أفراد', en: 'persons' }) }}</div>
            </div>
            <div>
              <div class="text-slate-400 text-[10px]">{{ langStore.t({ ar: 'تاريخ بدء الرحلة', en: 'Trip Start Date' }) }}</div>
              <div class="font-bold text-slate-800">{{ activeVoucher.travelDate }}</div>
            </div>
          </div>

          <div class="p-4 rounded-xl bg-white border border-slate-200 space-y-2">
            <div class="flex justify-between text-slate-600">
              <span>{{ langStore.t({ ar: 'سعر البيع الرسمي للجمهور:', en: 'Official public selling price:' }) }}</span>
              <span class="font-bold">{{ activeVoucher.regularTotalKWD }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
            </div>
            <div class="flex justify-between text-emerald-700 font-bold">
              <span>{{ langStore.t({ ar: 'سعر الوكيل الصافي بعد الخصم:', en: 'Agent net price after discount:' }) }}</span>
              <span>{{ activeVoucher.agentNetTotalKWD }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
            </div>
            <div class="flex justify-between text-amber-800 font-bold">
              <span>{{ langStore.t({ ar: 'ربح الوكالة:', en: 'Agency profit:' }) }}</span>
              <span>+{{ activeVoucher.agentProfitKWD }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</span>
            </div>
            <div class="pt-2 border-t border-slate-100 flex justify-between text-xs font-black text-slate-900">
              <span>{{ langStore.t({ ar: 'حالة السداد:', en: 'Payment status:' }) }}</span>
              <span class="text-emerald-700">{{ activeVoucher.paymentStatus || langStore.t({ ar: 'مدفوع ومسدد', en: 'Paid in full' }) }}</span>
            </div>
          </div>
        </div>

        <div class="p-3.5 rounded-xl bg-amber-50 text-amber-900 text-[11px] leading-relaxed border border-amber-200">
          ✓ {{ langStore.t({ ar: 'هذه القسيمة معتمدة رسمياً من شركة رسيل للسياحة والسفر بدولة الكويت. يرجى إبرازها عند تسجيل الوصول في الفندق أو المطار.', en: 'This voucher is officially certified by Raseel Travel & Tourism, State of Kuwait. Please present it at hotel or airport check-in.' }) }}
        </div>
      </div>
    </div>

    <!-- ==================== MODAL 3: TOPUP WALLET REQUEST ==================== -->
    <div v-if="showTopupModal" v-dialog="() => (showTopupModal = false)" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div class="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6 border border-slate-200 text-slate-900">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 class="text-base font-black text-slate-900">{{ langStore.t({ ar: 'شحن رصيد المحفظة الائتمانية', en: 'Top Up Credit Wallet' }) }}</h3>
          <button @click="showTopupModal = false" class="text-slate-400 hover:text-slate-700 font-bold text-sm" :aria-label="langStore.t({ ar: 'إغلاق', en: 'Close' })"><span aria-hidden="true">✕</span></button>
        </div>

        <div class="space-y-4 text-xs">
          <div class="space-y-1.5">
            <label for="customer-dashboard-field-6" class="block font-bold text-slate-700">{{ langStore.t({ ar: 'المبلغ المراد شحنه (د.ك) *', en: 'Amount to add (KWD) *' }) }}</label>
            <input id="customer-dashboard-field-6" v-model.number="topupAmount" min="50" step="10" type="number" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 font-bold font-mono text-sm" />
          </div>

          <div class="grid grid-cols-3 gap-2">
            <button @click="topupAmount = 250" class="py-2 rounded-xl bg-slate-100 hover:bg-amber-100 text-slate-800 font-bold text-xs">250 {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</button>
            <button @click="topupAmount = 500" class="py-2 rounded-xl bg-slate-100 hover:bg-amber-100 text-slate-800 font-bold text-xs">500 {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</button>
            <button @click="topupAmount = 1000" class="py-2 rounded-xl bg-slate-100 hover:bg-amber-100 text-slate-800 font-bold text-xs">1,000 {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }}</button>
          </div>

          <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 space-y-1">
            <div class="font-bold text-slate-800">{{ langStore.t({ ar: 'طريقة الدفع: تحويل بنكي', en: 'Payment method: Bank transfer' }) }}</div>
            <div>{{ langStore.t({ ar: 'حوّل المبلغ على حساب شركة رسيل، ثم أدخل رقم مرجع التحويل. يُضاف الرصيد بعد تحقق الإدارة من التحويل.', en: 'Transfer the amount to the Raseel account, then enter the transfer reference number. The balance is added once our team verifies the transfer.' }) }}</div>
          </div>

          <div class="space-y-1.5">
            <label for="topup-reference" class="block font-bold text-slate-700">{{ langStore.t({ ar: 'رقم مرجع التحويل البنكي *', en: 'Bank transfer reference no. *' }) }}</label>
            <input id="topup-reference" v-model="topupReference" type="text" dir="ltr" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 font-mono text-sm" placeholder="TRX-123456" />
          </div>

          <div v-if="topupError" role="alert" class="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 font-bold">{{ topupError }}</div>

          <button
            @click="handleTopupSubmit"
            :disabled="topupSubmitting"
            class="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-bold text-xs shadow-md transition-all"
          >
            {{ langStore.t({ ar: 'إرسال طلب شحن', en: 'Submit request to add' }) }} {{ topupAmount }} {{ langStore.t({ ar: 'د.ك للمراجعة', en: 'KWD for review' }) }}
          </button>

          <div v-if="b2bStore.topupRequests.length" class="pt-2 space-y-1.5">
            <div class="font-bold text-slate-800">{{ langStore.t({ ar: 'طلبات الشحن السابقة', en: 'Previous wallet requests' }) }}</div>
            <div v-for="r in b2bStore.topupRequests" :key="r.id" class="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200">
              <span class="font-mono">{{ r.amount_kwd }} {{ langStore.t({ ar: 'د.ك', en: 'KWD' }) }} · {{ r.transfer_reference }}</span>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold" :class="{ 'bg-amber-100 text-amber-800': r.status === 'pending', 'bg-emerald-100 text-emerald-800': r.status === 'approved', 'bg-red-100 text-red-800': r.status === 'rejected' }">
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
import { tr } from '../../i18n'

const router = useRouter()
const authStore = useAuthStore()
const langStore = useLanguageStore()
const b2bStore = useB2BStore()
const packagesStore = usePackagesStore()
const notifyStore = useNotificationStore()

const activeTab = ref('bookings')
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
      packagesStore.fetchPackages()
    ])
  } catch (err) {
    console.warn('Live API sync error on CustomerDashboard:', err.message)
  }
})

// Agent bookings list: GET /customer/bookings is already scoped to the signed-in agency by the server
const agentBookingsList = computed(() => b2bStore.b2bBookings)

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
  return agentBookingsList.value.reduce((acc, curr) => acc + (curr.agentProfitKWD || 0), 0)
})

// Booking form
const selectedPkg = ref(packagesStore.packages[0] || null)
const bookingForm = ref({
  leadPassenger: '',
  phone: '',
  passengersCount: 2,
  travelDate: '2026-11-20'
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

const openNewBookingModal = (pkg = null) => {
  if (pkg) selectedPkg.value = pkg
  else if (!selectedPkg.value && packagesStore.packages.length > 0) {
    selectedPkg.value = packagesStore.packages[0]
  }
  showNewBookingModal.value = true
}

const submitBooking = async () => {
  if (!hasEnoughBalance.value) {
    notifyStore.notify(tr(`رصيد المحفظة المتاح (${formatKwd(walletBalance.value)} د.ك) أقل من المطلوب (${formatKwd(quote.value.net)} د.ك). تم تسجيل الحجز بانتظار السداد أو شحن المحفظة.`, `Your available wallet balance (${formatKwd(walletBalance.value)} KWD) is below the required amount (${formatKwd(quote.value.net)} KWD). The booking has been recorded pending payment or a wallet recharge.`), 'warning', 5000, tr('تنبيه الرصيد', 'Balance Alert'))
  }

  const result = await b2bStore.createB2BBooking(bookingPayload(bookingForm.value))

  if (!result.success) {
    notifyStore.notify(result.message, 'error', 5000, tr('حجز جديد', 'New Booking'))
    return
  }
  const newBooking = result.booking
  notifyStore.notify(tr(`تم تسجيل الحجز برقم (${newBooking.id}) — الحالة: ${bookingStatusLabel(newBooking.status)}`, `Booking recorded with ID (${newBooking.id}) — Status: ${bookingStatusLabel(newBooking.status)}`), 'success', 4000, tr('حجز جديد', 'New Booking'))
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
    border: none;
    box-shadow: none;
  }
  .no-print {
    display: none !important;
  }
}
</style>
