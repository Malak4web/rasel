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
            <div class="text-xs font-black text-amber-400">بوابة شركاء السفر والوكلاء • B2B Client Portal</div>
            <div class="text-[10px] text-slate-400">لوحة التحكم وإدارة حجوزات المسافرين ونسب الخصم</div>
          </div>
        </div>

        <div class="flex items-center gap-3">
          <!-- Current account -->
          <div class="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-amber-400/30 text-amber-300 text-xs font-bold">
            <span>الحساب: <strong>{{ authStore.currentUser?.name }}</strong></span>
            <span class="text-[10px] px-2 py-0.5 rounded-md bg-amber-400 text-slate-950 font-black">
              {{ authStore.currentRole.nameAr }}
            </span>
          </div>

          <!-- Back to public site -->
          <router-link
            to="/"
            class="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-850 text-slate-300 hover:text-white text-xs font-bold transition-colors border border-slate-800 flex items-center gap-1.5"
          >
            <span>الموقع العام</span>
            <span class="text-amber-400">↗</span>
          </router-link>

          <LanguageToggle dark />

          <!-- Logout -->
          <button
            @click="handleLogout"
            class="px-3 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-300 text-xs font-bold transition-colors border border-red-500/30"
          >
            خروج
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
                  {{ currentAgent.status === 'approved' ? 'حساب معتمد ومفعل ✓' : agentStatusLabel(currentAgent.status) }}
                </span>
                <span class="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 text-xs font-bold border border-purple-200">
                  {{ currentAgent.tier }}
                </span>
              </div>

              <div class="text-xs text-slate-500 flex flex-wrap items-center gap-4 pt-1 font-medium">
                <span>المسؤول المعتمد: <strong class="text-slate-800">{{ currentAgent.contactPerson }}</strong></span>
                <span>•</span>
                <span>رقم الترخيص: <strong class="font-mono text-slate-800">{{ currentAgent.licenseNumber }}</strong></span>
                <span>•</span>
                <span>الدولة: <strong class="text-slate-800">{{ currentAgent.country }}</strong></span>
                <span>•</span>
                <span>كود الوكيل: <strong class="font-mono text-amber-700">{{ currentAgent.id }}</strong></span>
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
              <span>حجز رحلة جديدة للعميل</span>
              <span>✨</span>
            </button>

            <button
              @click="showTopupModal = true"
              class="px-4 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors"
            >
              شحن المحفظة
            </button>
          </div>
        </div>

        <!-- HIGHLIGHT METRIC CARDS (COMMISSION & WALLET) -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
          <!-- Card 1: Custom Assigned Discount / Commission Percentage -->
          <div class="p-6 rounded-2xl bg-gradient-to-br from-amber-50 to-amber-100/60 border border-amber-300/80 space-y-3 relative overflow-hidden shadow-sm">
            <div class="flex items-center justify-between">
              <span class="text-xs font-black uppercase text-amber-900 tracking-wide">نسبة الخصم والعمولة المعتمدة</span>
              <span class="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black">حصرية لحسابك</span>
            </div>

            <div class="flex items-baseline gap-2">
              <span class="text-4xl font-black text-amber-700 font-display">{{ currentAgent.commissionRate }}%</span>
              <span class="text-xs font-bold text-amber-900">خصم صافي مباشر</span>
            </div>

            <p class="text-[11px] text-amber-800/90 leading-relaxed font-medium">
              تطبق النسبة المحددة لك من إدارة رسيل تلقائياً على كافة أسعار البرامج والرحلات كخصم فوري لصالحك.
            </p>
          </div>

          <!-- Card 2: Wallet Balance -->
          <div class="p-6 rounded-2xl bg-gradient-to-br from-emerald-50 to-emerald-100/50 border border-emerald-300/80 space-y-3 shadow-sm">
            <div class="flex items-center justify-between">
              <span class="text-xs font-black uppercase text-emerald-900 tracking-wide">رصيد المحفظة الائتمانية</span>
              <button @click="showTopupModal = true" class="text-[10px] text-emerald-700 hover:text-emerald-900 font-black underline">
                + طلب شحن
              </button>
            </div>

            <div class="flex items-baseline gap-2">
              <span class="text-4xl font-black text-emerald-700 font-display">{{ currentAgent.walletBalanceKWD }}</span>
              <span class="text-xs font-bold text-emerald-900">دينار كويتي (KWD)</span>
            </div>

            <p class="text-[11px] text-emerald-800/90 leading-relaxed font-medium">
              يُخصم منه صافي الحجوزات الصادرة مباشرة وتصدر القسائم فورياً دون الحاجة لانتظار التحويل البنكي.
            </p>
          </div>

          <!-- Card 3: Total Bookings & Earned Profits -->
          <div class="p-6 rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-300/80 space-y-3 shadow-sm">
            <div class="flex items-center justify-between">
              <span class="text-xs font-black uppercase text-slate-700 tracking-wide">إجمالي الحجوزات الصادرة</span>
              <span class="text-xs font-mono font-bold text-slate-500">{{ agentBookingsList.length }} حجز</span>
            </div>

            <div class="flex items-baseline gap-2">
              <span class="text-4xl font-black text-slate-900 font-display">{{ totalAgentProfits }}</span>
              <span class="text-xs font-bold text-slate-600">د.ك أرباح محققة</span>
            </div>

            <p class="text-[11px] text-slate-500 leading-relaxed font-medium">
              مجموع هوامش الربح والفارق الصافي المحقق لوكالتك من جميع الحجوزات المعتمدة.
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
          <span>سجل حجوزاتي والفواتير ({{ agentBookingsList.length }})</span>
        </button>

        <button
          @click="activeTab = 'catalog'"
          class="px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap"
          :class="activeTab === 'catalog' ? 'bg-amber-400 text-slate-950 font-black shadow-sm' : 'text-slate-600 hover:bg-slate-200'"
        >
          <span>🏷️</span>
          <span>كتالوج البرامج بأسعار الخصم الخاصة ({{ currentAgent.commissionRate }}%)</span>
        </button>

        <button
          @click="activeTab = 'wallet'"
          class="px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap"
          :class="activeTab === 'wallet' ? 'bg-amber-400 text-slate-950 font-black shadow-sm' : 'text-slate-600 hover:bg-slate-200'"
        >
          <span>💳</span>
          <span>المحفظة الائتمانية والعمليات</span>
        </button>

        <button
          @click="activeTab = 'profile'"
          class="px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap"
          :class="activeTab === 'profile' ? 'bg-amber-400 text-slate-950 font-black shadow-sm' : 'text-slate-600 hover:bg-slate-200'"
        >
          <span>🏢</span>
          <span>بيانات الوكالة والترخيص</span>
        </button>
      </div>

      <!-- 3. TAB 1: MY BOOKINGS & INVOICES LEDGER -->
      <section v-if="activeTab === 'bookings'" class="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-6 animate-fadeIn">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 class="text-base font-black text-slate-900">سجل حجوزات الوكالة وقسائم السفر المعتمدة</h2>
            <p class="text-xs text-slate-500 font-medium">متابعة لحظية لحالة الحجوزات وإصدار قسائم السفر والفواتير الضريبية</p>
          </div>

          <div class="flex items-center gap-2">
            <input
              v-model="bookingSearch"
              type="text"
              placeholder="بحث برقم الحجز أو اسم المسافر..."
              class="px-4 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 w-64 focus:outline-none focus:border-amber-400"
            />
          </div>
        </div>

        <!-- Bookings Table -->
        <div class="overflow-x-auto">
          <table class="w-full text-xs text-right text-slate-700">
            <thead class="bg-slate-50 text-slate-600 uppercase tracking-wider text-[11px] border-b border-slate-200 font-bold">
              <tr>
                <th class="py-4 px-4">رقم الحجز</th>
                <th class="py-4 px-4">البرنامج السياحي</th>
                <th class="py-4 px-4">اسم المسافر الرئيسي</th>
                <th class="py-4 px-4">الأفراد والتاريخ</th>
                <th class="py-4 px-4">سعر الجمهور</th>
                <th class="py-4 px-4 text-emerald-800">صافي الوكيل ({{ currentAgent.commissionRate }}%-)</th>
                <th class="py-4 px-4 text-amber-800">ربحك المباشر</th>
                <th class="py-4 px-4">حالة الحجز</th>
                <th class="py-4 px-4 text-center">الإجراءات والقسيمة</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 font-medium">
              <tr v-for="booking in filteredAgentBookings" :key="booking.id" class="hover:bg-slate-50/80 transition-colors">
                <td class="py-4 px-4 font-mono font-bold text-amber-700">{{ booking.id }}</td>
                <td class="py-4 px-4 font-bold text-slate-900 max-w-[200px] truncate">{{ booking.packageName }}</td>
                <td class="py-4 px-4 font-bold text-slate-800">{{ booking.leadPassenger }}</td>
                <td class="py-4 px-4">
                  <div>{{ booking.passengersCount }} مسافرين</div>
                  <div class="text-[10px] text-slate-400">{{ booking.travelDate }}</div>
                </td>
                <td class="py-4 px-4 text-slate-500 line-through">{{ booking.regularTotalKWD }} د.ك</td>
                <td class="py-4 px-4 font-bold text-emerald-700">{{ booking.agentNetTotalKWD }} د.ك</td>
                <td class="py-4 px-4 font-bold text-amber-700">+{{ booking.agentProfitKWD }} د.ك</td>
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
                    <span>عرض القسيمة والفاتورة</span>
                  </button>
                </td>
              </tr>

              <tr v-if="filteredAgentBookings.length === 0">
                <td colspan="9" class="py-12 text-center text-slate-400 text-xs font-medium">
                  لا توجد حجوزات مسجلة تطابق البحث حالياً. يمكنك إدخال حجز جديد عبر الزر أعلاه.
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
            💡 كافة الأسعار المعروضة أدناه محسوبة تلقائياً بنسبة الخصم المعتمدة لحسابك (<strong>{{ currentAgent.commissionRate }}%</strong>).
          </div>
          <div class="font-bold text-emerald-800 font-mono">
            الربح المكتسب يُحسب بالراكب فورياً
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
                  خصم الشريك {{ currentAgent.commissionRate }}%
                </div>
              </div>

              <div class="text-xs font-bold text-slate-500">
                📍 {{ pkg.destinationName?.ar || pkg.destinationName }} • ⏳ {{ pkg.durationDays }} أيام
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
                  <div class="text-[11px] text-slate-400 line-through">{{ pkg.priceKWD }} د.ك (سعر الجمهور)</div>
                  <div class="text-2xl font-black text-emerald-700 font-display">
                    {{ calculateNetPrice(pkg.priceKWD) }} <span class="text-xs font-bold text-slate-600">د.ك صافي</span>
                  </div>
                </div>
                <div class="text-right text-xs font-black text-amber-700">
                  +{{ calculateProfit(pkg.priceKWD) }} د.ك
                  <div class="text-[10px] text-slate-500 font-medium">ربحك بالراكب</div>
                </div>
              </div>

              <button
                @click="openNewBookingModal(pkg)"
                class="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs shadow-sm transition-all"
              >
                إدخال حجز للمسافر الآن ⚡
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- 5. TAB 3: WALLET & BILLING LEDGER -->
      <section v-if="activeTab === 'wallet'" class="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6 animate-fadeIn">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <h2 class="text-base font-black text-slate-900">المحفظة الائتمانية والعمليات المالية</h2>
            <p class="text-xs text-slate-500 font-medium">إدارة الرصيد المتاح وسداد فواتير الحجوزات والشحن عبر كي نت أو التحويل</p>
          </div>

          <button
            @click="showTopupModal = true"
            class="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs shadow-sm transition-all"
          >
            + شحن رصيد إضافي في المحفظة
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
            <h3 class="text-xs font-black text-slate-700 uppercase tracking-wider">تفاصيل الحساب البنكي للإيداع والتحويل (دولة الكويت)</h3>
            <div class="space-y-2 text-xs text-slate-600 font-mono">
              <div>البنك: <strong>بنك الكويت الوطني (NBK)</strong></div>
              <div>اسم المستفيد: <strong>شركة رسيل للسياحة والسفر ذ.م.م</strong></div>
              <div>رقم الحساب: <strong>00129948201</strong></div>
              <div>الآيبان IBAN: <strong>KW88NBOK000000000129948201</strong></div>
            </div>
            <div class="p-3 rounded-xl bg-amber-50 text-amber-900 text-xs font-medium border border-amber-200">
              📌 بعد التحويل، يرجى إرسال الإشعار لخدمة عملاء الوكلاء لاعتماده فوراً في رصيد المحفظة.
            </div>
          </div>

          <div class="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-4 flex flex-col justify-between">
            <div class="space-y-2">
              <h3 class="text-xs font-black text-slate-700 uppercase tracking-wider">الدفع السريع عبر بوابة KNET</h3>
              <p class="text-xs text-slate-600 leading-relaxed font-medium">
                يمكنك شحن المحفظة بأي مبلغ مباشرة عن طريق بطاقة السحب الآلي الكويتية (K-Net) وتفعيل الرصيد بلحظات.
              </p>
            </div>
            <button
              @click="showTopupModal = true"
              class="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-2"
            >
              <span>💳</span>
              <span>شحن عبر KNET الآن</span>
            </button>
          </div>
        </div>
      </section>

      <!-- 6. TAB 4: AGENCY PROFILE & SETTINGS -->
      <section v-if="activeTab === 'profile'" class="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6 animate-fadeIn">
        <div>
          <h2 class="text-base font-black text-slate-900">الملف التعريفي للوكيل السياحي</h2>
          <p class="text-xs text-slate-500 font-medium">البيانات الرسمية المسجلة لدى شركة رسيل للسياحة والسفر</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <div class="text-slate-400 font-medium">اسم الوكالة أو الشركة التجارية:</div>
            <div class="text-slate-900 font-bold text-sm">{{ currentAgent.companyName }}</div>
          </div>

          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <div class="text-slate-400 font-medium">رقم الترخيص السياحي الرسمي:</div>
            <div class="text-slate-900 font-mono font-bold text-sm">{{ currentAgent.licenseNumber }}</div>
          </div>

          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <div class="text-slate-400 font-medium">رقم السجل التجاري CR:</div>
            <div class="text-slate-900 font-mono font-bold text-sm">{{ currentAgent.crNumber }}</div>
          </div>

          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <div class="text-slate-400 font-medium">المسؤول المعتمد للتواصل:</div>
            <div class="text-slate-900 font-bold text-sm">{{ currentAgent.contactPerson }}</div>
          </div>

          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <div class="text-slate-400 font-medium">رقم الهاتف المسجل:</div>
            <div class="text-slate-900 font-mono font-bold text-sm" dir="ltr">{{ currentAgent.phone }}</div>
          </div>

          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <div class="text-slate-400 font-medium">البريد الإلكتروني للوكالة:</div>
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
            <span class="text-xs font-bold text-amber-700 uppercase">💼 بوابة وكلاء رسيل B2B</span>
            <h3 class="text-lg font-black text-slate-900 mt-0.5">إدخال حجز فوري للمسافر</h3>
          </div>
          <button @click="showNewBookingModal = false" class="text-slate-400 hover:text-slate-700 font-bold text-sm" aria-label="إغلاق"><span aria-hidden="true">✕</span></button>
        </div>

        <form @submit.prevent="submitBooking" class="space-y-4 text-xs">
          <!-- Package Selector -->
          <div class="space-y-1.5">
            <label for="customer-dashboard-field-1" class="block font-bold text-slate-700">اختر البرنامج السياحي *</label>
            <select id="customer-dashboard-field-1" v-model="selectedPkg" required class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs">
              <option v-for="pkg in packagesStore.packages" :key="pkg.id" :value="pkg">
                {{ pkg.title?.ar || pkg.title }} — (سعر الجمهور: {{ pkg.priceKWD }} د.ك | صافيك: {{ calculateNetPrice(pkg.priceKWD) }} د.ك)
              </option>
            </select>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="space-y-1.5">
              <label for="customer-dashboard-field-2" class="block font-bold text-slate-700">اسم المسافر الرئيسي (Lead Pax) *</label>
              <input id="customer-dashboard-field-2" v-model="bookingForm.leadPassenger" required type="text" placeholder="الاسم المطابق لجواز السفر" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs" />
            </div>

            <div class="space-y-1.5">
              <label for="customer-dashboard-field-3" class="block font-bold text-slate-700">رقم هاتف المسافر *</label>
              <input id="customer-dashboard-field-3" v-model="bookingForm.phone" required type="tel" dir="ltr" placeholder="+965 xxxxxxxx" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="space-y-1.5">
              <label for="customer-dashboard-field-4" class="block font-bold text-slate-700">عدد المسافرين *</label>
              <input id="customer-dashboard-field-4" v-model.number="bookingForm.passengersCount" min="1" max="50" required type="number" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs" />
            </div>

            <div class="space-y-1.5">
              <label for="customer-dashboard-field-5" class="block font-bold text-slate-700">تاريخ بدء الرحلة *</label>
              <input id="customer-dashboard-field-5" v-model="bookingForm.travelDate" required type="date" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs" />
            </div>
          </div>

          <!-- Price Calculation Box -->
          <div class="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2 text-xs font-medium">
            <div class="flex justify-between text-slate-600">
              <span>سعر البيع الإجمالي للجمهور:</span>
              <span class="font-bold text-slate-900">{{ formatKwd(calculatedTotalPublic) }} د.ك</span>
            </div>
            <div class="flex justify-between text-amber-800 font-bold">
              <span>نسبة عمولة الوكالة المعتمدة ({{ currentAgent.commissionRate }}%):</span>
              <span>+{{ formatKwd(calculatedAgencyProfit) }} د.ك</span>
            </div>
            <div class="pt-2 border-t border-amber-200 flex justify-between text-sm font-black text-emerald-800">
              <span>المبلغ المطلوب سداده (الصافي لك):</span>
              <span>{{ formatKwd(calculatedNetRequired) }} د.ك</span>
            </div>
          </div>

          <button
            type="submit"
            class="w-full py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-md transition-all"
          >
            تأكيد الحجز وإصدار قسيمة السفر الفورية ✓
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
              <div class="text-xs font-black text-amber-700">شركة رسيل للسياحة والسفر • الكويت</div>
              <div class="text-[10px] text-slate-500">قسيمة حجز سياحي وفاتورة رسمية معتمدة</div>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <button
              @click="printVoucher"
              class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors no-print"
            >
              طباعة القسيمة 🖨️
            </button>
            <button @click="showVoucherModal = false" class="text-slate-400 hover:text-slate-700 font-bold text-sm no-print" aria-label="إغلاق"><span aria-hidden="true">✕</span></button>
          </div>
        </div>

        <!-- Voucher Details Card -->
        <div class="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-5 text-xs">
          <div class="flex items-center justify-between pb-3 border-b border-slate-200">
            <div>
              <div class="text-slate-400 text-[10px]">رقم القسيمة / المرجع</div>
              <div class="text-base font-black text-amber-700 font-mono">{{ activeVoucher.id }}</div>
            </div>
            <div class="text-left">
              <div class="text-slate-400 text-[10px]">تاريخ الإصدار</div>
              <div class="font-bold text-slate-800">{{ activeVoucher.createdAt }}</div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <div class="text-slate-400 text-[10px]">البرنامج السياحي</div>
              <div class="font-bold text-slate-900 text-sm">{{ activeVoucher.packageName }}</div>
            </div>
            <div>
              <div class="text-slate-400 text-[10px]">المسافر الرئيسي (Lead Passenger)</div>
              <div class="font-bold text-slate-900 text-sm">{{ activeVoucher.leadPassenger }}</div>
            </div>
            <div>
              <div class="text-slate-400 text-[10px]">عدد المسافرين</div>
              <div class="font-bold text-slate-800">{{ activeVoucher.passengersCount }} أفراد</div>
            </div>
            <div>
              <div class="text-slate-400 text-[10px]">تاريخ بدء الرحلة</div>
              <div class="font-bold text-slate-800">{{ activeVoucher.travelDate }}</div>
            </div>
          </div>

          <div class="p-4 rounded-xl bg-white border border-slate-200 space-y-2">
            <div class="flex justify-between text-slate-600">
              <span>سعر البيع الرسمي للجمهور:</span>
              <span class="font-bold">{{ activeVoucher.regularTotalKWD }} د.ك</span>
            </div>
            <div class="flex justify-between text-emerald-700 font-bold">
              <span>سعر الوكيل الصافي بعد الخصم:</span>
              <span>{{ activeVoucher.agentNetTotalKWD }} د.ك</span>
            </div>
            <div class="flex justify-between text-amber-800 font-bold">
              <span>ربح الوكالة:</span>
              <span>+{{ activeVoucher.agentProfitKWD }} د.ك</span>
            </div>
            <div class="pt-2 border-t border-slate-100 flex justify-between text-xs font-black text-slate-900">
              <span>حالة السداد:</span>
              <span class="text-emerald-700">{{ activeVoucher.paymentStatus || 'مدفوع ومسدد' }}</span>
            </div>
          </div>
        </div>

        <div class="p-3.5 rounded-xl bg-amber-50 text-amber-900 text-[11px] leading-relaxed border border-amber-200">
          ✓ هذه القسيمة معتمدة رسمياً من شركة رسيل للسياحة والسفر بدولة الكويت. يرجى إبرازها عند تسجيل الوصول في الفندق أو المطار.
        </div>
      </div>
    </div>

    <!-- ==================== MODAL 3: TOPUP WALLET REQUEST ==================== -->
    <div v-if="showTopupModal" v-dialog="() => (showTopupModal = false)" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div class="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6 border border-slate-200 text-slate-900">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 class="text-base font-black text-slate-900">شحن رصيد المحفظة الائتمانية</h3>
          <button @click="showTopupModal = false" class="text-slate-400 hover:text-slate-700 font-bold text-sm" aria-label="إغلاق"><span aria-hidden="true">✕</span></button>
        </div>

        <div class="space-y-4 text-xs">
          <div class="space-y-1.5">
            <label for="customer-dashboard-field-6" class="block font-bold text-slate-700">المبلغ المراد شحنه (د.ك) *</label>
            <input id="customer-dashboard-field-6" v-model.number="topupAmount" min="50" step="10" type="number" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 font-bold font-mono text-sm" />
          </div>

          <div class="grid grid-cols-3 gap-2">
            <button @click="topupAmount = 250" class="py-2 rounded-xl bg-slate-100 hover:bg-amber-100 text-slate-800 font-bold text-xs">250 د.ك</button>
            <button @click="topupAmount = 500" class="py-2 rounded-xl bg-slate-100 hover:bg-amber-100 text-slate-800 font-bold text-xs">500 د.ك</button>
            <button @click="topupAmount = 1000" class="py-2 rounded-xl bg-slate-100 hover:bg-amber-100 text-slate-800 font-bold text-xs">1,000 د.ك</button>
          </div>

          <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 space-y-1">
            <div class="font-bold text-slate-800">طريقة الدفع: تحويل بنكي</div>
            <div>حوّل المبلغ على حساب شركة رسيل، ثم أدخل رقم مرجع التحويل. يُضاف الرصيد بعد تحقق الإدارة من التحويل.</div>
          </div>

          <div class="space-y-1.5">
            <label for="topup-reference" class="block font-bold text-slate-700">رقم مرجع التحويل البنكي *</label>
            <input id="topup-reference" v-model="topupReference" type="text" dir="ltr" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 font-mono text-sm" placeholder="TRX-123456" />
          </div>

          <div v-if="topupError" role="alert" class="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 font-bold">{{ topupError }}</div>

          <button
            @click="handleTopupSubmit"
            :disabled="topupSubmitting"
            class="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-bold text-xs shadow-md transition-all"
          >
            إرسال طلب شحن {{ topupAmount }} د.ك للمراجعة
          </button>

          <div v-if="b2bStore.topupRequests.length" class="pt-2 space-y-1.5">
            <div class="font-bold text-slate-800">طلبات الشحن السابقة</div>
            <div v-for="r in b2bStore.topupRequests" :key="r.id" class="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200">
              <span class="font-mono">{{ r.amount_kwd }} د.ك · {{ r.transfer_reference }}</span>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold" :class="{ 'bg-amber-100 text-amber-800': r.status === 'pending', 'bg-emerald-100 text-emerald-800': r.status === 'approved', 'bg-red-100 text-red-800': r.status === 'rejected' }">
                {{ { pending: 'قيد المراجعة', approved: 'تمت الإضافة', rejected: 'مرفوض' }[r.status] }}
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
    notifyStore.notify(`رصيد المحفظة المتاح (${formatKwd(walletBalance.value)} د.ك) أقل من المطلوب (${formatKwd(quote.value.net)} د.ك). تم تسجيل الحجز بانتظار السداد أو شحن المحفظة.`, 'warning', 5000, 'تنبيه الرصيد')
  }

  const result = await b2bStore.createB2BBooking(bookingPayload(bookingForm.value))

  if (!result.success) {
    notifyStore.notify(result.message, 'error', 5000, 'حجز جديد')
    return
  }
  const newBooking = result.booking
  notifyStore.notify(`تم تسجيل الحجز برقم (${newBooking.id}) — الحالة: ${bookingStatusLabel(newBooking.status)}`, 'success', 4000, 'حجز جديد')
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
    topupError.value = 'أدخل مبلغاً صحيحاً.'
    return
  }
  if (!topupReference.value.trim()) {
    topupError.value = 'رقم مرجع التحويل مطلوب.'
    return
  }
  topupSubmitting.value = true
  const result = await b2bStore.requestTopup({ amount: topupAmount.value, transferReference: topupReference.value.trim() })
  topupSubmitting.value = false
  if (!result.success) {
    topupError.value = result.message
    return
  }
  notifyStore.notify(`تم إرسال طلب شحن ${topupAmount.value} د.ك. سيُضاف الرصيد بعد تحقق الإدارة من التحويل.`, 'success', 5000, 'شحن المحفظة')
  topupReference.value = ''
  showTopupModal.value = false
}

const handleLogout = () => {
  authStore.logout()
  notifyStore.notify('تم تسجيل الخروج بنجاح', 'info', 3000)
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
