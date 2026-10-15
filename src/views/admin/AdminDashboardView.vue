<template>
  <div class="min-h-screen bg-slate-100 flex flex-col lg:flex-row text-slate-900 font-sans" dir="rtl">
    <!-- MOBILE TOP BAR -->
    <header class="lg:hidden bg-slate-950 text-white px-4 py-3.5 flex items-center justify-between border-b border-slate-850 shadow-md z-40">
      <div class="flex items-center gap-3">
        <button @click="sidebarOpen = !sidebarOpen" :aria-expanded="sidebarOpen" :aria-label="sidebarOpen ? 'إغلاق القائمة' : 'فتح القائمة'" class="p-2 rounded-xl bg-slate-900 text-amber-400 hover:bg-slate-800 transition-colors">
          <span class="text-xl" aria-hidden="true">☰</span>
        </button>
        <div class="h-9 px-2.5 py-1 bg-slate-950 rounded-xl border border-amber-500/30 flex items-center">
          <img src="/logo.png" alt="Raseel Travels" class="h-6 w-auto object-contain" />
        </div>
      </div>

      <div class="flex items-center gap-2">
        <span class="text-[10px] px-2 py-0.5 rounded-full font-bold" :class="authStore.currentRole.badgeClass">
          {{ authStore.currentUser?.name.split(' ')[0] }}
        </span>
        <button @click="handleLogout" class="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-100 text-[11px] font-black">
          خروج
        </button>
      </div>
    </header>

    <!-- ADMIN SIDEBAR -->
    <aside
      class="fixed inset-y-0 right-0 z-50 w-72 bg-slate-950 text-slate-300 flex flex-col justify-between border-l border-slate-850 shadow-2xl transition-transform duration-300 lg:static lg:translate-x-0"
      :class="sidebarOpen ? 'translate-x-0' : 'translate-x-full'"
    >
      <!-- Brand & Header -->
      <div class="p-5 border-b border-slate-850">
        <div class="flex items-center justify-between">
          <div class="h-11 px-3 py-1 bg-slate-950 rounded-2xl border border-amber-500/40 flex items-center shadow-inner">
            <img src="/logo.png" alt="Raseel Travels" class="h-8 w-auto object-contain" />
          </div>
          <button @click="sidebarOpen = false" class="lg:hidden text-slate-400 hover:text-white p-1" aria-label="إغلاق">
            <span aria-hidden="true">✕</span>
          </button>
        </div>

        <div class="mt-3 flex items-center justify-between">
          <span class="text-[10px] uppercase tracking-wider text-amber-400 font-black">
            لوحة الإدارة المركزية • ERP
          </span>
          <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[9px] font-black border border-emerald-500/30">
            ONLINE
          </span>
        </div>

        <!-- Current User Profile Card -->
        <div class="mt-4 p-3 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <img :src="authStore.currentUser?.avatar" alt="Avatar" class="w-10 h-10 rounded-xl object-cover border border-amber-400/50" />
            <div class="overflow-hidden">
              <div class="text-xs font-bold text-white truncate max-w-[120px]">{{ authStore.currentUser?.name }}</div>
              <div class="text-[10px] text-amber-300 truncate font-medium">{{ authStore.currentRole.nameAr }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Navigation Links -->
      <nav class="flex-1 overflow-y-auto p-4 space-y-6 text-xs font-medium">
        <!-- GROUP 1: OVERVIEW -->
        <div v-if="isTabAllowed('analytics')" class="space-y-1">
          <div class="px-3 text-[10px] font-black uppercase tracking-wider text-slate-500">الرئيسية والتحليلات</div>
          <button
            @click="selectTab('analytics')"
            class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all"
            :class="activeTab === 'analytics' ? 'bg-amber-400 text-slate-950 font-black shadow-md' : 'text-slate-300 hover:bg-slate-900 hover:text-white'"
          >
            <div class="flex items-center gap-2.5">
              <span>📊</span>
              <span>مؤشرات الأداء والتحليلات</span>
            </div>
          </button>
        </div>

        <!-- GROUP 2: OPERATIONS & BOOKINGS -->
        <div v-if="isTabAllowed('bookings') || isTabAllowed('b2b')" class="space-y-1">
          <div class="px-3 text-[10px] font-black uppercase tracking-wider text-slate-500">العمليات والحجوزات</div>
          
          <button
            v-if="isTabAllowed('bookings')"
            @click="selectTab('bookings')"
            class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all"
            :class="activeTab === 'bookings' ? 'bg-amber-400 text-slate-950 font-black shadow-md' : 'text-slate-300 hover:bg-slate-900 hover:text-white'"
          >
            <div class="flex items-center gap-2.5">
              <span>📋</span>
              <span>الحجوزات والاستفسارات</span>
            </div>
            <span v-if="bookingStore.pendingCount > 0" class="px-2 py-0.5 rounded-full bg-red-500 text-white text-[10px] font-black animate-pulse">
              {{ bookingStore.pendingCount }}
            </span>
          </button>

          <button
            v-if="isTabAllowed('b2b')"
            @click="selectTab('b2b')"
            class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all"
            :class="activeTab === 'b2b' ? 'bg-amber-400 text-slate-950 font-black shadow-md' : 'text-slate-300 hover:bg-slate-900 hover:text-white'"
          >
            <div class="flex items-center gap-2.5">
              <span>💼</span>
              <span>وكلاء وشركاء B2B</span>
            </div>
            <span v-if="b2bStore.pendingAgentsCount > 0" class="px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black">
              {{ b2bStore.pendingAgentsCount }}
            </span>
          </button>
        </div>

        <!-- GROUP 3: CATALOG & CONTENT CRUD -->
        <div v-if="isTabAllowed('packages') || isTabAllowed('destinations') || isTabAllowed('offers') || isTabAllowed('blog') || isTabAllowed('reviews') || isTabAllowed('faq')" class="space-y-1">
          <div class="px-3 text-[10px] font-black uppercase tracking-wider text-slate-500">إدارة محتوى الموقع (CRUD)</div>
          
          <button
            v-if="isTabAllowed('packages')"
            @click="selectTab('packages')"
            class="w-full flex items-center justify-between px-3.5 py-2 rounded-xl transition-all"
            :class="activeTab === 'packages' ? 'bg-amber-400 text-slate-950 font-black shadow-md' : 'text-slate-300 hover:bg-slate-900 hover:text-white'"
          >
            <div class="flex items-center gap-2.5">
              <span>📦</span>
              <span>البرامج والرحلات السياحية</span>
            </div>
            <span class="text-[10px] text-slate-400">({{ packagesStore.packages.length }})</span>
          </button>

          <button
            v-if="isTabAllowed('destinations')"
            @click="selectTab('destinations')"
            class="w-full flex items-center justify-between px-3.5 py-2 rounded-xl transition-all"
            :class="activeTab === 'destinations' ? 'bg-amber-400 text-slate-950 font-black shadow-md' : 'text-slate-300 hover:bg-slate-900 hover:text-white'"
          >
            <div class="flex items-center gap-2.5">
              <span>🌍</span>
              <span>الوجهات السياحية</span>
            </div>
            <span class="text-[10px] text-slate-400">({{ destStore.destinations.length }})</span>
          </button>

          <button
            v-if="isTabAllowed('offers')"
            @click="selectTab('offers')"
            class="w-full flex items-center justify-between px-3.5 py-2 rounded-xl transition-all"
            :class="activeTab === 'offers' ? 'bg-amber-400 text-slate-950 font-black shadow-md' : 'text-slate-300 hover:bg-slate-900 hover:text-white'"
          >
            <div class="flex items-center gap-2.5">
              <span>🏷️</span>
              <span>العروض والخصومات</span>
            </div>
            <span class="text-[10px] text-slate-400">({{ offersStore.offers.length }})</span>
          </button>

          <button
            v-if="isTabAllowed('blog')"
            @click="selectTab('blog')"
            class="w-full flex items-center justify-between px-3.5 py-2 rounded-xl transition-all"
            :class="activeTab === 'blog' ? 'bg-amber-400 text-slate-950 font-black shadow-md' : 'text-slate-300 hover:bg-slate-900 hover:text-white'"
          >
            <div class="flex items-center gap-2.5">
              <span>✍️</span>
              <span>المدونة وأدلة السفر</span>
            </div>
            <span class="text-[10px] text-slate-400">({{ blogStore.posts.length }})</span>
          </button>

          <button
            v-if="isTabAllowed('reviews')"
            @click="selectTab('reviews')"
            class="w-full flex items-center justify-between px-3.5 py-2 rounded-xl transition-all"
            :class="activeTab === 'reviews' ? 'bg-amber-400 text-slate-950 font-black shadow-md' : 'text-slate-300 hover:bg-slate-900 hover:text-white'"
          >
            <div class="flex items-center gap-2.5">
              <span>⭐</span>
              <span>التقييمات وتجارب العملاء</span>
            </div>
            <span class="text-[10px] text-slate-400">({{ reviewsStore.reviews.length }})</span>
          </button>

          <button
            v-if="isTabAllowed('faq')"
            @click="selectTab('faq')"
            class="w-full flex items-center justify-between px-3.5 py-2 rounded-xl transition-all"
            :class="activeTab === 'faq' ? 'bg-amber-400 text-slate-950 font-black shadow-md' : 'text-slate-300 hover:bg-slate-900 hover:text-white'"
          >
            <div class="flex items-center gap-2.5">
              <span>❓</span>
              <span>الأسئلة الشائعة</span>
            </div>
            <span class="text-[10px] text-slate-400">({{ faqStore.faqs.length }})</span>
          </button>
        </div>

        <!-- GROUP 4: SEO ENGINE -->
        <div v-if="isTabAllowed('seo')" class="space-y-1">
          <div class="px-3 text-[10px] font-black uppercase tracking-wider text-slate-500">الأرشفة والظهور الرقمي</div>
          
          <button
            @click="selectTab('seo')"
            class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all"
            :class="activeTab === 'seo' ? 'bg-amber-400 text-slate-950 font-black shadow-md' : 'text-slate-300 hover:bg-slate-900 hover:text-white'"
          >
            <div class="flex items-center gap-2.5">
              <span>🌐</span>
              <span>مركز التحكم الشامل في الـ SEO</span>
            </div>
            <span class="px-1.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 text-[9px] font-black">Google</span>
          </button>
        </div>

        <!-- GROUP 5: SECURITY & RBAC -->
        <div v-if="isTabAllowed('users')" class="space-y-1">
          <div class="px-3 text-[10px] font-black uppercase tracking-wider text-slate-500">الأمان وإدارة الصلاحيات</div>
          
          <button
            @click="selectTab('users')"
            class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all"
            :class="activeTab === 'users' ? 'bg-amber-400 text-slate-950 font-black shadow-md' : 'text-slate-300 hover:bg-slate-900 hover:text-white'"
          >
            <div class="flex items-center gap-2.5">
              <span>👥</span>
              <span>المستخدمين وفصل الصلاحيات</span>
            </div>
            <span class="px-1.5 py-0.5 rounded-md bg-purple-500/20 text-purple-300 text-[9px] font-black">RBAC</span>
          </button>
        </div>
      </nav>

      <!-- Sidebar Footer -->
      <div class="p-4 border-t border-slate-850 space-y-2">
        <router-link
          to="/"
          target="_blank"
          class="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-850 text-slate-200 text-xs font-bold transition-all border border-slate-800"
        >
          <span>زيارة الموقع العام</span>
          <span class="text-amber-400">↗</span>
        </router-link>

      </div>
    </aside>

    <!-- BACKDROP FOR MOBILE SIDEBAR -->
    <div
      v-if="sidebarOpen"
      @click="sidebarOpen = false"
      class="fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-sm lg:hidden"
    ></div>

    <!-- MAIN ADMIN CONTENT AREA -->
    <div class="flex-1 flex flex-col min-w-0 min-h-screen">
      <!-- DESKTOP TOP BAR -->
      <header class="hidden lg:flex bg-white border-b border-slate-200 px-8 py-4 items-center justify-between sticky top-0 z-30 shadow-sm">
        <div class="flex items-center gap-4">
          <div>
            <h1 class="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <span>{{ currentTabTitle.icon }}</span>
              <span>{{ currentTabTitle.title }}</span>
            </h1>
            <div class="text-xs text-slate-500 font-medium">{{ currentTabTitle.subtitle }}</div>
          </div>
        </div>

        <div class="flex items-center gap-4">
          <!-- Kuwait Time -->
          <div class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 font-semibold font-mono">
            <span>🇰🇼</span>
            <span>الكويت (GMT+3): <strong>{{ kuwaitTime }}</strong></span>
          </div>

          <!-- Current account (switching accounts requires signing in again) -->
          <div class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">
            <span>الحساب الحالي:</span>
            <span class="px-2 py-0.5 rounded-md bg-amber-200 text-slate-950 font-black text-[10px]">
              {{ authStore.currentUser?.name }} ({{ authStore.currentRole.nameAr }})
            </span>
          </div>

          <!-- Notification indicator -->
          <div class="relative">
            <button
              @click="notifyStore.notify('نظام المزامنة الفوري متصل ومحدث بالكامل', 'success', 3500, 'حالة النظام')"
              class="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center text-sm transition-colors"
              title="مركز التنبيهات"
            >
              🔔
            </button>
            <span
              v-if="bookingStore.pendingCount + b2bStore.pendingAgentsCount > 0"
              class="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] font-black flex items-center justify-center animate-pulse"
            >
              {{ bookingStore.pendingCount + b2bStore.pendingAgentsCount }}
            </span>
          </div>

          <!-- Public site shortcut -->
          <router-link
            to="/"
            target="_blank"
            class="px-3.5 py-2 rounded-xl bg-slate-950 text-white hover:bg-slate-800 text-xs font-bold transition-colors shadow-sm flex items-center gap-1.5"
          >
            <span>الموقع العام</span>
            <span class="text-amber-400">↗</span>
          </router-link>

          <!-- Logout Button -->
          <button
            @click="handleLogout"
            class="px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold transition-colors border border-red-200"
            title="تسجيل الخروج"
          >
            خروج
          </button>
        </div>
      </header>

      <!-- ROLE PERMISSION WARNING IF ACCESS RESTRICTED -->
      <div v-if="isTabRestricted" class="p-8 max-w-4xl mx-auto my-12 text-center space-y-6">
        <div class="w-20 h-20 mx-auto rounded-3xl bg-amber-100 border-2 border-amber-300 flex items-center justify-center text-3xl">
          🔒
        </div>
        <div class="space-y-2">
          <h2 class="text-2xl font-black text-slate-900">غير مصرح بالوصول لهذا القسم</h2>
          <p class="text-sm text-slate-600 max-w-lg mx-auto">
            دورك الحالي <strong>({{ authStore.currentRole.nameAr }})</strong> لا يمتلك الصلاحية الكافية لعرض أو تعديل بيانات هذا القسم. الصلاحية مخصصة للـ 
            <span class="font-bold text-amber-700">Super Admin</span> أو المسؤول المعتمد.
          </p>
        </div>
        <div class="pt-4 flex justify-center gap-3">
          <button
            @click="goToAllowedHome"
            class="px-6 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs"
          >
            العودة للقسم المصرح به
          </button>
        </div>
      </div>

      <!-- MAIN TAB CONTENT (WHEN AUTHORIZED) -->
      <main v-else class="flex-1 p-4 sm:p-6 lg:p-8 space-y-8 max-w-7xl w-full mx-auto">
        <!-- ==================== TAB 1: ANALYTICS & KPIS ==================== -->
        <section v-if="activeTab === 'analytics'" class="space-y-8 animate-fadeIn">
          <div v-if="analyticsStore.error" role="alert" class="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
            {{ analyticsStore.error }}
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div class="bg-white p-6 rounded-3xl border border-slate-200 space-y-2 shadow-sm">
              <div class="text-xs text-slate-500 font-semibold">الإيرادات المؤكدة</div>
              <div class="text-3xl font-black text-slate-900 font-display">
                {{ analyticsStore.kpis.revenueKwd === null ? '—' : formatKwd(analyticsStore.kpis.revenueKwd) }} <span class="text-sm">د.ك</span>
              </div>
              <div class="text-[11px] text-slate-400">الحجوزات المؤكدة والمكتملة فقط (بدون الملغي وقيد المراجعة)</div>
            </div>

            <div class="bg-white p-6 rounded-3xl border border-slate-200 space-y-2 shadow-sm">
              <div class="flex items-center justify-between text-xs text-slate-500 font-semibold">
                <span>إجمالي الحجوزات</span>
                <span v-if="analyticsStore.kpis.pendingBookings !== null" class="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-black font-mono border border-amber-200">{{ analyticsStore.kpis.pendingBookings }} قيد المراجعة</span>
              </div>
              <div class="text-3xl font-black text-amber-600 font-display">{{ analyticsStore.kpis.bookings ?? '—' }}</div>
              <div class="text-[11px] text-slate-400">
                <span v-for="(count, code) in analyticsStore.bookingsByStatus" :key="code" class="ml-2">{{ bookingStatusLabel(code) }}: {{ count }}</span>
              </div>
            </div>

            <div class="bg-white p-6 rounded-3xl border border-slate-200 space-y-2 shadow-sm">
              <div class="text-xs text-slate-500 font-semibold">صافي إيرادات وكلاء B2B</div>
              <div class="text-3xl font-black text-emerald-600 font-display">
                {{ analyticsStore.kpis.b2bNetRevenueKwd === null ? '—' : formatKwd(analyticsStore.kpis.b2bNetRevenueKwd) }} <span class="text-sm">د.ك</span>
              </div>
              <div class="text-[11px] text-slate-400">بعد خصم عمولات الوكلاء</div>
            </div>

            <div class="bg-white p-6 rounded-3xl border border-slate-200 space-y-2 shadow-sm">
              <div class="text-xs text-slate-500 font-semibold">وكلاء B2B المعتمدين</div>
              <div class="text-3xl font-black text-indigo-700 font-display">{{ analyticsStore.kpis.activeAgents ?? '—' }}</div>
              <div class="text-[11px] text-slate-400">وكالات بحالة «معتمد»</div>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div class="lg:col-span-8 bg-white p-7 rounded-3xl border border-slate-200 space-y-4 shadow-sm">
              <div>
                <h3 class="text-base font-bold text-slate-900">الحجوزات الشهرية (آخر 12 شهراً)</h3>
                <p class="text-xs text-slate-500">عدد الحجوزات غير الملغاة حسب شهر الإنشاء</p>
              </div>

              <div v-if="analyticsStore.loading && !analyticsStore.loaded" class="h-64 flex items-center justify-center text-xs text-slate-400">جاري التحميل…</div>
              <div v-else class="h-64 flex items-end justify-between gap-2 pt-8 px-2 border-b border-slate-100" role="img" :aria-label="'الحجوزات الشهرية: ' + analyticsStore.monthlyData.map(m => m.month + ' ' + m.count).join('، ')">
                <div v-for="m in analyticsStore.monthlyData" :key="m.key" class="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <div class="text-[10px] text-slate-600 font-bold">{{ m.count }}</div>
                  <div class="w-full rounded-t-lg bg-amber-400" :style="{ height: (m.count / analyticsStore.monthlyMax) * 85 + '%' }"></div>
                  <div class="text-[10px] text-slate-500 truncate max-w-[40px] font-medium">{{ m.month }}</div>
                </div>
              </div>
            </div>

            <div class="lg:col-span-4 bg-white p-7 rounded-3xl border border-slate-200 space-y-5 shadow-sm">
              <div>
                <h3 class="text-base font-bold text-slate-900">الأكثر حجزاً</h3>
                <p class="text-xs text-slate-500 mt-1 font-medium">البرامج حسب عدد الحجوزات غير الملغاة</p>
              </div>

              <div v-if="analyticsStore.topPackages.length" class="space-y-3">
                <div v-for="p in analyticsStore.topPackages" :key="p.name" class="space-y-1">
                  <div class="flex justify-between text-xs">
                    <span class="text-slate-700 font-medium truncate">{{ p.name }}</span>
                    <span class="font-bold text-slate-900 font-mono">{{ p.bookings }}</span>
                  </div>
                  <div class="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div class="h-full rounded-full bg-amber-400" :style="{ width: (p.bookings / analyticsStore.topPackages[0].bookings) * 100 + '%' }"></div>
                  </div>
                </div>
              </div>
              <div v-else class="text-xs text-slate-400">لا توجد حجوزات بعد.</div>

              <div v-if="!analyticsStore.trafficTrackingConnected" class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
                الزيارات ومعدل التحويل غير متاحين: لا يوجد مصدر لتتبع الزيارات مربوط بالمنظومة بعد (مثل Google Analytics).
              </div>
            </div>
          </div>
        </section>

        <!-- ==================== TAB 2: BOOKINGS MANAGER ==================== -->
        <section v-if="activeTab === 'bookings'" class="space-y-6 animate-fadeIn">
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

        <!-- ==================== TAB 3: B2B PARTNERS & CLIENT MANAGEMENT ==================== -->
        <section v-if="activeTab === 'b2b'" class="space-y-6 animate-fadeIn">
          <!-- Pending Requests Banner (if any) -->
          <!-- Bank-transfer top-up requests waiting for verification -->
          <div v-if="pendingTopups.length > 0" class="bg-emerald-50 border border-emerald-300 p-6 rounded-3xl space-y-3">
            <h3 class="font-bold text-slate-900 text-base">طلبات شحن محافظ بانتظار التحقق من التحويل ({{ pendingTopups.length }})</h3>
            <div v-for="r in pendingTopups" :key="r.id" class="flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-white border border-emerald-200 text-xs">
              <div class="space-y-0.5">
                <div class="font-bold text-slate-900">{{ r.company_name }} <span class="font-mono text-slate-500">({{ r.agent_code }})</span></div>
                <div class="text-slate-600">المبلغ: <strong class="font-mono">{{ r.amount_kwd }} د.ك</strong> · مرجع التحويل: <span class="font-mono">{{ r.transfer_reference }}</span></div>
              </div>
              <div class="flex items-center gap-2">
                <button @click="reviewTopupHandler(r, true)" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold">اعتماد وإضافة الرصيد</button>
                <button @click="reviewTopupHandler(r, false)" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold">رفض</button>
              </div>
            </div>
          </div>

          <div v-if="pendingAgents.length > 0" class="bg-amber-50 border border-amber-300 p-6 rounded-3xl space-y-4 shadow-sm">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <span class="text-xl">🔔</span>
                <h3 class="font-bold text-slate-900 text-base">طلبات تسجيل وكلاء سياحة معلقة بحاجة لاعتماد فوري ({{ pendingAgents.length }})</h3>
              </div>
              <span class="text-xs text-amber-800 font-bold">مراجعة وتحديد النسب</span>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div v-for="ag in pendingAgents" :key="ag.id" class="bg-white p-5 rounded-2xl border border-amber-200 space-y-3">
                <div class="flex items-center justify-between">
                  <h4 class="font-black text-slate-900 text-sm">{{ ag.companyName }}</h4>
                  <span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">جديد قيد المراجعة</span>
                </div>

                <div class="text-xs text-slate-600 space-y-1">
                  <div>📍 الدولة: <strong>{{ ag.country }}</strong> • مسؤول: <strong>{{ ag.contactPerson }}</strong></div>
                  <div>📞 هاتف: <strong dir="ltr">{{ ag.phone }}</strong> • بريد: <strong dir="ltr">{{ ag.email }}</strong></div>
                  <div>📜 رقم الترخيص: <strong class="font-mono">{{ ag.licenseNumber }}</strong> • CR: <strong class="font-mono">{{ ag.crNumber || 'قيد التدقيق' }}</strong></div>
                </div>

                <div class="text-xs">
                  <button @click="loadAgentDocuments(ag)" class="text-amber-700 hover:underline font-bold">📎 مستندات الطلب</button>
                  <ul v-if="agentDocuments[ag.id]" class="mt-1 space-y-1">
                    <li v-if="!agentDocuments[ag.id].length" class="text-slate-400">لم يرفق مستندات</li>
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
                    اعتماد كشريك ذهبي (15%) ✓
                  </button>
                  <button
                    @click="approveAgentHandler(ag.id, 'Silver Partner', 12)"
                    class="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs"
                  >
                    فضي (12%)
                  </button>
                  <button
                    @click="openCommissionModal(ag)"
                    class="py-2 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs border border-emerald-200"
                    title="تخصيص نسبة محددة"
                  >
                    تخصيص النسبة ⚙️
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
                  <span>إدارة وكلاء وشركاء B2B والعملاء المعتمدين</span>
                </h3>
                <p class="text-xs text-slate-500 font-medium mt-0.5">
                  التحكم الكامل في حسابات الوكلاء، ضبط نسب الخصم والعمولة الخاصة بكل حساب، شحن المحافظ وتحديث الحالات
                </p>
              </div>

              <!-- Top Action: Add New Agent / Customer -->
              <div class="flex items-center gap-3">
                <button
                  @click="openAgentDrawer(null)"
                  class="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-xs shadow-sm flex items-center gap-2 transition-all active:scale-95"
                >
                  <span>+</span>
                  <span>إضافة وكيل / عميل سياحي جديد</span>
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
                  الكل ({{ b2bStore.registeredAgents.length }})
                </button>
                <button
                  @click="b2bStatusFilter = 'approved'"
                  class="px-3.5 py-1.5 rounded-xl transition-all whitespace-nowrap"
                  :class="b2bStatusFilter === 'approved' ? 'bg-emerald-500 text-white shadow font-black' : 'text-slate-600 hover:text-slate-900'"
                >
                  معتمد ومفعل ({{ b2bStore.registeredAgents.filter(a => a.status === 'approved').length }})
                </button>
                <button
                  @click="b2bStatusFilter = 'pending'"
                  class="px-3.5 py-1.5 rounded-xl transition-all whitespace-nowrap"
                  :class="b2bStatusFilter === 'pending' ? 'bg-amber-400 text-slate-950 shadow font-black' : 'text-slate-600 hover:text-slate-900'"
                >
                  معلق ({{ b2bStore.registeredAgents.filter(a => a.status === 'pending').length }})
                </button>
                <button
                  @click="b2bStatusFilter = 'suspended'"
                  class="px-3.5 py-1.5 rounded-xl transition-all whitespace-nowrap"
                  :class="b2bStatusFilter === 'suspended' ? 'bg-red-500 text-white shadow font-black' : 'text-slate-600 hover:text-slate-900'"
                >
                  موقوف / مرفوض ({{ b2bStore.registeredAgents.filter(a => a.status === 'suspended' || a.status === 'rejected').length }})
                </button>
              </div>

              <!-- Search Box -->
              <div class="relative">
                <input
                  v-model="b2bSearchQuery"
                  type="text"
                  placeholder="بحث باسم الوكيل، المسؤول، الهاتف، أو الترخيص..."
                  class="w-full sm:w-72 px-4 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <!-- Agents & Customers Table -->
            <div class="overflow-x-auto border border-slate-200 rounded-2xl">
              <table class="w-full text-right text-xs text-slate-700">
                <thead class="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th class="p-3.5">كود الوكيل</th>
                    <th class="p-3.5">الشركة والمسؤول</th>
                    <th class="p-3.5">بيانات الاتصال</th>
                    <th class="p-3.5">فئة الشريك</th>
                    <th class="p-3.5 text-center bg-amber-50/50">النسبة الخاصة (التحكم بالنسبة)</th>
                    <th class="p-3.5 text-center bg-emerald-50/50">رصيد المحفظة</th>
                    <th class="p-3.5 text-center">الحالة</th>
                    <th class="p-3.5 text-center">الإجراءات والتحكم</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 font-medium">
                  <tr v-for="a in filteredAgents" :key="a.id" class="hover:bg-slate-50/80 transition-colors">
                    <!-- Agent ID -->
                    <td class="p-3.5 font-mono font-bold text-amber-700">{{ a.id }}</td>

                    <!-- Company & Contact -->
                    <td class="p-3.5">
                      <div class="font-bold text-slate-900 text-xs">{{ a.companyName }}</div>
                      <div class="text-[10px] text-slate-400">ترخيص: <span class="font-mono text-slate-600">{{ a.licenseNumber }}</span></div>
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
                          title="تعديل النسبة الخاصة بهذا الوكيل"
                        >
                          تعديل ⚙️
                        </button>
                      </div>
                    </td>

                    <!-- Wallet with Quick Top-Up Button -->
                    <td class="p-3.5 text-center bg-emerald-50/30">
                      <div class="inline-flex items-center gap-2">
                        <span class="px-2.5 py-1 rounded-xl bg-emerald-100 text-emerald-900 font-black font-display text-xs border border-emerald-300">
                          {{ a.walletBalanceKWD }} د.ك
                        </span>
                        <button
                          @click="openWalletModal(a)"
                          class="px-2 py-1 rounded-lg bg-emerald-600/15 hover:bg-emerald-600 hover:text-white text-emerald-800 font-bold text-[10px] transition-colors border border-emerald-400/40"
                          title="شحن أو تعديل رصيد المحفظة"
                        >
                          شحن 💳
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
                            [تفعيل]
                          </button>
                          <button
                            v-if="a.status !== 'suspended'"
                            @click="changeAgentStatus(a.id, 'suspended')"
                            class="text-red-600 hover:underline font-bold"
                          >
                            [إيقاف]
                          </button>
                          <button
                            v-if="a.status !== 'pending'"
                            @click="changeAgentStatus(a.id, 'pending')"
                            class="text-amber-700 hover:underline font-bold"
                          >
                            [تعليق]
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
                          title="تعديل بيانات الحساب"
                        >
                          ✏️
                        </button>

                        <!-- Commission Modal Shortcut -->
                        <button
                          @click="openCommissionModal(a)"
                          class="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-xs transition-colors border border-amber-200"
                          title="التحكم في النسبة"
                        >
                          %
                        </button>

                        <!-- Wallet Top-up Shortcut -->
                        <button
                          @click="openWalletModal(a)"
                          class="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs transition-colors border border-emerald-200"
                          title="شحن المحفظة"
                        >
                          💳
                        </button>

                        <!-- Delete Button -->
                        <button
                          @click="deleteAgentHandler(a)"
                          class="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs transition-colors border border-red-200"
                          title="حذف الحساب"
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>

                  <tr v-if="filteredAgents.length === 0">
                    <td colspan="8" class="p-8 text-center text-slate-400 text-xs">
                      لا توجد حسابات مطابقة للبحث أو التصفية الحالية.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <!-- ==================== TAB 4: PACKAGES CRUD ==================== -->
        <section v-if="activeTab === 'packages'" class="space-y-6 animate-fadeIn">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div>
              <h2 class="text-lg font-bold text-slate-900">إدارة كتالوج البرامج والرحلات السياحية</h2>
              <p class="text-xs text-slate-500">إضافة برامج جديدة، تعديل الأسعار، ومزامنة فورية مع الصفحة العامة</p>
            </div>

            <button
              @click="openPackageDrawer()"
              class="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-md flex items-center gap-2"
            >
              <span>➕ إضافة برنامج سياحي جديد</span>
            </button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div
              v-for="pkg in packagesStore.packages"
              :key="pkg.id"
              class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div class="h-44 relative overflow-hidden">
                  <img :src="pkg.coverImage" :alt="langStore.t(pkg.title)" class="w-full h-full object-cover" />
                  <div class="absolute top-3 right-3 flex items-center gap-1.5">
                    <span class="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black text-[10px] shadow">
                      {{ langStore.t(pkg.badge) }}
                    </span>
                    <span v-if="pkg.featured" class="px-2 py-0.5 rounded-full bg-slate-950 text-amber-300 text-[10px] font-bold">
                      مميز ⭐
                    </span>
                  </div>
                </div>

                <div class="p-5 space-y-3">
                  <div class="text-[11px] text-slate-500 font-bold">
                    📍 {{ langStore.t(pkg.destinationName) }} • ⏳ {{ pkg.durationDays }} أيام
                  </div>
                  <h3 class="font-bold text-slate-900 text-sm line-clamp-2">
                    {{ langStore.t(pkg.title) }}
                  </h3>
                  <div class="text-2xl font-black text-amber-600 font-display">
                    {{ pkg.priceKWD }} <span class="text-xs text-slate-500 font-normal">د.ك</span>
                  </div>
                </div>
              </div>

              <div class="p-5 pt-0 border-t border-slate-100 flex items-center justify-between gap-2 mt-4">
                <router-link
                  :to="'/packages/' + pkg.slug"
                  target="_blank"
                  class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                >
                  معاينة ↗
                </router-link>

                <div class="flex items-center gap-1.5">
                  <button
                    @click="openPackageDrawer(pkg)"
                    class="px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold border border-amber-200"
                  >
                    تعديل ✏️
                  </button>
                  <button
                    @click="packagesStore.toggleFeatured(pkg.id).then(r => report(r, 'تم تحديث حالة التمييز', 'البرامج السياحية'))"
                    class="px-2 py-1.5 rounded-xl border border-slate-200 text-xs font-bold hover:bg-amber-50"
                  >
                    {{ pkg.featured ? '⭐' : '☆' }}
                  </button>
                  <button
                    @click="triggerDeleteConfirm('حذف البرنامج السياحي', `هل أنت متأكد من حذف البرنامج (${langStore.t(pkg.title)})؟`, () => packagesStore.deletePackage(pkg.id))"
                    class="px-2.5 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold border border-red-200"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- ==================== TAB 5: DESTINATIONS CRUD ==================== -->
        <section v-if="activeTab === 'destinations'" class="space-y-6 animate-fadeIn">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div>
              <h2 class="text-lg font-bold text-slate-900">إدارة الوجهات السياحية العالمية</h2>
              <p class="text-xs text-slate-500">التحكم في وجهات السفر المعروضة بالموقع وصورها ووصفها عبر نافذة جانبية منبثقة</p>
            </div>

            <button
              @click="openDestinationDrawer()"
              class="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-md flex items-center gap-2"
            >
              <span>➕ إضافة وجهة سياحية جديدة</span>
            </button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div
              v-for="dest in destStore.destinations"
              :key="dest.id"
              class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between"
            >
              <div>
                <div class="h-40 relative">
                  <img :src="dest.image" :alt="langStore.t(dest.name)" class="w-full h-full object-cover" />
                  <span class="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-slate-950/80 backdrop-blur-sm text-amber-300 text-[10px] font-bold">
                    📍 {{ langStore.t(dest.name) }}
                  </span>
                </div>

                <div class="p-5 space-y-2">
                  <h3 class="font-bold text-slate-900 text-sm">{{ langStore.t(dest.title || dest.name) }}</h3>
                  <p class="text-xs text-slate-600 line-clamp-2 leading-relaxed">{{ langStore.t(dest.description) }}</p>
                </div>
              </div>

              <div class="p-5 pt-0 border-t border-slate-100 flex items-center justify-between mt-3">
                <button
                  @click="openDestinationDrawer(dest)"
                  class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
                >
                  تعديل ✏️
                </button>
                <div class="flex items-center gap-1.5">
                  <button
                    @click="destStore.togglePopular(dest.id).then(r => report(r, 'تم تحديث حالة الوجهة', 'الوجهات السياحية'))"
                    class="px-2 py-1.5 rounded-xl border border-slate-200 text-xs font-bold"
                    :class="dest.popular ? 'bg-amber-50 text-amber-900 border-amber-300' : ''"
                  >
                    {{ dest.popular ? 'شائع 🔥' : 'عادي' }}
                  </button>
                  <button
                    @click="triggerDeleteConfirm('حذف الوجهة', `هل أنت متأكد من حذف الوجهة (${langStore.t(dest.name)})؟`, () => destStore.deleteDestination(dest.id))"
                    class="px-2.5 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold border border-red-200"
                  >
                    حذف
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- ==================== TAB 6: OFFERS CRUD ==================== -->
        <section v-if="activeTab === 'offers'" class="space-y-6 animate-fadeIn">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div>
              <h2 class="text-lg font-bold text-slate-900">إدارة العروض الخاصة والخصومات</h2>
              <p class="text-xs text-slate-500">إضافة وتحديث عروض المواسم، نسب الخصومات، والأسعار المخفضة</p>
            </div>

            <button
              @click="openOfferDrawer()"
              class="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-md flex items-center gap-2"
            >
              <span>➕ إضافة عرض ترويجي جديد</span>
            </button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div
              v-for="off in offersStore.offers"
              :key="off.id"
              class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between"
            >
              <div>
                <div class="h-40 relative">
                  <img :src="off.image" :alt="langStore.t(off.title)" class="w-full h-full object-cover" />
                  <span class="absolute top-3 right-3 px-3 py-1 rounded-full bg-red-600 text-white text-xs font-black shadow-md">
                    خصم {{ off.discountPercent || (off.discount ? parseInt(off.discount) : 20) }}%
                  </span>
                </div>

                <div class="p-5 space-y-3">
                  <h3 class="font-bold text-slate-900 text-sm">{{ langStore.t(off.title) }}</h3>
                  <div class="flex items-center gap-2">
                    <span class="text-2xl font-black text-amber-600 font-display">{{ off.dealPriceKWD || off.offerPriceKWD }} د.ك</span>
                    <span class="text-xs text-slate-400 line-through">{{ off.originalPriceKWD }} د.ك</span>
                  </div>
                </div>
              </div>

              <div class="p-5 pt-0 border-t border-slate-100 flex items-center justify-between mt-3">
                <button
                  @click="openOfferDrawer(off)"
                  class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
                >
                  تعديل ✏️
                </button>
                <button
                  @click="triggerDeleteConfirm('حذف العرض', `هل أنت متأكد من حذف العرض (${langStore.t(off.title)})؟`, () => offersStore.deleteOffer(off.id))"
                  class="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold border border-red-200"
                >
                  حذف
                </button>
              </div>
            </div>
          </div>
        </section>

        <!-- ==================== TAB 7: BLOG CRUD ==================== -->
        <section v-if="activeTab === 'blog'" class="space-y-6 animate-fadeIn">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div>
              <h2 class="text-lg font-bold text-slate-900">إدارة المدونة وأدلة السفر</h2>
              <p class="text-xs text-slate-500">نشر المقالات السياحية المحسنة للـ SEO وأدلة المسافرين</p>
            </div>

            <button
              @click="openBlogDrawer()"
              class="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-md flex items-center gap-2"
            >
              <span>➕ كتابة مقال سياحي جديد</span>
            </button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div
              v-for="post in blogStore.posts"
              :key="post.id"
              class="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between"
            >
              <div>
                <div class="h-40 relative">
                  <img :src="post.coverImage" :alt="langStore.t(post.title)" class="w-full h-full object-cover" />
                  <span class="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-slate-950 text-amber-300 text-[10px] font-bold">
                    {{ langStore.t(post.category) }}
                  </span>
                </div>

                <div class="p-5 space-y-2">
                  <div class="text-[10px] text-slate-400 font-mono">{{ post.date }} • {{ post.readTime }}</div>
                  <h3 class="font-bold text-slate-900 text-sm line-clamp-2">{{ langStore.t(post.title) }}</h3>
                </div>
              </div>

              <div class="p-5 pt-0 border-t border-slate-100 flex items-center justify-between mt-3">
                <router-link
                  :to="'/blog/' + post.slug"
                  target="_blank"
                  class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
                >
                  معاينة ↗
                </router-link>

                <div class="flex items-center gap-1.5">
                  <button
                    @click="openBlogDrawer(post)"
                    class="px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold border border-amber-200"
                  >
                    تعديل ✏️
                  </button>
                  <button
                    @click="triggerDeleteConfirm('حذف المقال', `هل أنت متأكد من حذف المقال (${langStore.t(post.title)})؟`, () => blogStore.deletePost(post.id))"
                    class="px-2.5 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold border border-red-200"
                  >
                    حذف
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- ==================== TAB 8: REVIEWS CRUD ==================== -->
        <section v-if="activeTab === 'reviews'" class="space-y-6 animate-fadeIn">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div>
              <h2 class="text-lg font-bold text-slate-900">إدارة التقييمات وتجارب العملاء</h2>
              <p class="text-xs text-slate-500">مراجعة التقييمات، اعتمادها للظهور في الصفحة الرئيسية، أو إضافة تقييمات جديدة</p>
            </div>

            <button
              @click="openReviewDrawer()"
              class="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-md flex items-center gap-2"
            >
              <span>➕ إضافة تقييم عميل جديد</span>
            </button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div
              v-for="rev in reviewsStore.reviews"
              :key="rev.id"
              class="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-4"
            >
              <div class="space-y-3">
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-3">
                    <img :src="rev.avatar" alt="User" class="w-10 h-10 rounded-full object-cover border border-amber-400/50" />
                    <div>
                      <h4 class="font-bold text-slate-900 text-xs">{{ rev.name }}</h4>
                      <div class="text-[10px] text-slate-400">{{ rev.location }} • {{ rev.trip }}</div>
                    </div>
                  </div>
                  <div class="text-amber-500 text-xs font-bold">★ {{ rev.rating }}.0</div>
                </div>

                <p class="text-xs text-slate-600 leading-relaxed italic">"{{ rev.comment }}"</p>
              </div>

              <div class="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span
                  class="px-2.5 py-0.5 rounded-full text-[10px] font-bold"
                  :class="rev.approved !== false ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'"
                >
                  {{ rev.approved !== false ? 'معتمد ومفعل ✓' : 'مخفي' }}
                </span>

                <div class="flex items-center gap-1.5">
                  <button
                    @click="reviewsStore.toggleApproval(rev.id).then(r => report(r, 'تم تحديث حالة نشر التقييم', 'التقييمات'))"
                    class="px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                  >
                    {{ rev.approved !== false ? 'إخفاء' : 'نشر' }}
                  </button>
                  <button
                    @click="openReviewDrawer(rev)"
                    class="px-2.5 py-1 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold border border-amber-200"
                  >
                    تعديل ✏️
                  </button>
                  <button
                    @click="triggerDeleteConfirm('حذف التقييم', `هل أنت متأكد من حذف تقييم العميل (${rev.name})؟`, () => reviewsStore.deleteReview(rev.id))"
                    class="px-2 py-1 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold border border-red-200"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- ==================== TAB 9: FAQ CRUD ==================== -->
        <section v-if="activeTab === 'faq'" class="space-y-6 animate-fadeIn">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div>
              <h2 class="text-lg font-bold text-slate-900">إدارة الأسئلة الشائعة (FAQ)</h2>
              <p class="text-xs text-slate-500">إضافة وتعديل إجابات أسئلة المسافرين الشائعة</p>
            </div>

            <button
              @click="openFaqDrawer()"
              class="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-md flex items-center gap-2"
            >
              <span>➕ إضافة سؤال وجواب جديد</span>
            </button>
          </div>

          <div class="space-y-4">
            <div
              v-for="faq in faqStore.faqs"
              :key="faq.id"
              class="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3"
            >
              <div class="flex items-start justify-between gap-4">
                <div class="space-y-1 flex-1">
                  <span class="px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[10px] font-bold">
                    {{ langStore.t(faq.category) }}
                  </span>
                  <h3 class="font-black text-slate-900 text-sm">{{ langStore.t(faq.question) }}</h3>
                </div>

                <div class="flex items-center gap-2">
                  <button
                    @click="openFaqDrawer(faq)"
                    class="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                  >
                    تعديل ✏️
                  </button>
                  <button
                    @click="triggerDeleteConfirm('حذف السؤال', `هل أنت متأكد من حذف هذا السؤال؟`, () => faqStore.deleteFaq(faq.id))"
                    class="px-2 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold border border-red-200"
                  >
                    🗑️
                  </button>
                </div>
              </div>

              <p class="text-xs text-slate-600 leading-relaxed pt-2 border-t border-slate-100">
                {{ langStore.t(faq.answer) }}
              </p>
            </div>
          </div>
        </section>

        <!-- ==================== TAB 10: SEO CONTROL CENTER ==================== -->
        <section v-if="activeTab === 'seo'" class="space-y-8 animate-fadeIn">
          <div class="flex items-center gap-2 border-b border-slate-200 pb-3 flex-wrap">
            <button
              v-for="st in [
                { id: 'global', name: 'الإعدادات العامة للـ SEO ⚙️' },
                { id: 'pages', name: 'سيو الصفحات المخصص (Per-Page) 📑' },
                { id: 'serp', name: 'محاكي جوجل المباشر (SERP) 🔍' },
                { id: 'schema', name: 'بيانات Schema.org المنظمة 🧩' },
                { id: 'robots', name: 'ملف Robots & Sitemap 🤖' }
              ]"
              :key="st.id"
              @click="seoSubTab = st.id"
              class="px-4 py-2 rounded-xl text-xs font-bold transition-all"
              :class="seoSubTab === st.id ? 'bg-amber-400 text-slate-950 font-black shadow-sm' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'"
            >
              {{ st.name }}
            </button>
          </div>

          <!-- SUB-TAB: GLOBAL SEO -->
          <div v-if="seoSubTab === 'global'" class="bg-white p-7 rounded-3xl border border-slate-200 space-y-6 shadow-sm">
            <div>
              <h3 class="text-base font-bold text-slate-900">إعدادات محركات البحث الافتراضية (Site-Wide SEO)</h3>
              <p class="text-xs text-slate-500">تطبيق الميتا تاج والعناوين الأساسية على مستوى موقع شركة رسيل للسياحة</p>
            </div>

            <form @submit.prevent="saveGlobalSeo" class="space-y-5 text-xs">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label for="admin-dashboard-field-1" class="block font-bold text-slate-700 mb-1">اسم الموقع العام (Site Brand Name)</label>
                  <input id="admin-dashboard-field-1" v-model="seoStore.globalSeo.siteName" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" />
                </div>
                <div>
                  <label for="admin-dashboard-field-2" class="block font-bold text-slate-700 mb-1">عنوان الميتا الافتراضي (Default Meta Title)</label>
                  <input id="admin-dashboard-field-2" v-model="seoStore.globalSeo.defaultTitle" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" />
                </div>
              </div>

              <div>
                <label for="admin-dashboard-field-3" class="block font-bold text-slate-700 mb-1">الوصف الافتراضي لمحركات البحث (Meta Description)</label>
                <textarea id="admin-dashboard-field-3" v-model="seoStore.globalSeo.defaultDescription" rows="3" class="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300"></textarea>
                <div class="text-[10px] text-slate-400 mt-1">العدد المثالي للأحرف: 140 - 160 حرف لظهور مثالي في نتائج بحث جوجل.</div>
              </div>

              <div>
                <label for="admin-dashboard-field-4" class="block font-bold text-slate-700 mb-1">الكلمات المفتاحية العامة (Meta Keywords)</label>
                <input id="admin-dashboard-field-4" v-model="seoStore.globalSeo.defaultKeywords" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" />
              </div>

              <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label for="admin-dashboard-field-5" class="block font-bold text-slate-700 mb-1">الرابط المعياري الأساسي (Canonical URL)</label>
                  <input id="admin-dashboard-field-5" v-model="seoStore.globalSeo.canonicalBase" type="url" class="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 font-mono" />
                </div>
                <div>
                  <label for="admin-dashboard-field-6" class="block font-bold text-slate-700 mb-1">معرف جوجل للتحليلات (GA4 ID)</label>
                  <input id="admin-dashboard-field-6" v-model="seoStore.globalSeo.googleAnalyticsId" type="text" class="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 font-mono" />
                </div>
                <div>
                  <label for="admin-dashboard-field-7" class="block font-bold text-slate-700 mb-1">حساب X / Twitter</label>
                  <input id="admin-dashboard-field-7" v-model="seoStore.globalSeo.twitterHandle" type="text" class="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300" />
                </div>
              </div>

              <div class="pt-3">
                <button type="submit" class="px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-md">
                  حفظ إعدادات الـ SEO العامة ✨
                </button>
              </div>
            </form>
          </div>

          <!-- SUB-TAB: PER-PAGE SEO -->
          <div v-if="seoSubTab === 'pages'" class="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden p-6 space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <h3 class="font-bold text-slate-900 text-base">تخصيص الميتا تاج لكل صفحة على حدة</h3>
                <p class="text-xs text-slate-500">تحكم كامل في عنوان ووصف وفهرسة كل مسار بالموقع عبر النافذة الجانبية</p>
              </div>
            </div>

            <div class="overflow-x-auto">
              <table class="w-full text-right text-xs">
                <thead class="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
                  <tr>
                    <th class="p-4">اسم الصفحة</th>
                    <th class="p-4">المسار</th>
                    <th class="p-4">عنوان الميتا (Title)</th>
                    <th class="p-4">فهرسة Google</th>
                    <th class="p-4 text-center">إجراءات</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  <tr v-for="p in seoStore.pagesSeo" :key="p.id" class="hover:bg-slate-50/80">
                    <td class="p-4 font-bold text-slate-900">{{ p.name }}</td>
                    <td class="p-4 font-mono text-amber-700 font-bold">{{ p.path }}</td>
                    <td class="p-4 text-slate-600 max-w-xs truncate">{{ p.title }}</td>
                    <td class="p-4">
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        Index, Follow
                      </span>
                    </td>
                    <td class="p-4 text-center">
                      <button
                        @click="openPageSeoDrawer(p)"
                        class="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold text-xs border border-amber-200"
                      >
                        تعديل السيو ⚙️
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- SUB-TAB: LIVE GOOGLE SERP SIMULATOR -->
          <div v-if="seoSubTab === 'serp'" class="bg-white p-7 rounded-3xl border border-slate-200 space-y-6 shadow-sm">
            <div>
              <h3 class="text-base font-bold text-slate-900">محاكي نتائج بحث جوجل المباشر (Google Kuwait SERP Simulator)</h3>
              <p class="text-xs text-slate-500">شكل ظهور الموقع عند بحث العملاء داخل الكويت على الهاتف والكمبيوتر</p>
            </div>

            <div class="p-6 rounded-2xl bg-white border border-slate-300 shadow-sm max-w-2xl space-y-2 font-sans text-right">
              <div class="flex items-center gap-2 text-xs text-slate-600">
                <span class="w-5 h-5 rounded-full bg-amber-400 flex items-center justify-center text-[10px] font-black text-slate-950">R</span>
                <span class="font-medium">raseeltravels.com.kw</span>
                <span class="text-slate-400">› kuwait › luxury-tours</span>
              </div>

              <h4 class="text-blue-800 text-lg sm:text-xl font-medium hover:underline cursor-pointer leading-snug">
                {{ seoStore.globalSeo.defaultTitle }}
              </h4>

              <div class="flex items-center gap-2 text-xs text-amber-500 font-bold">
                <span>★★★★★</span>
                <span class="text-slate-600 font-normal">تقييم: 4.9 · 312 تقييم عميل موثق · حجز فوري</span>
              </div>

              <p class="text-xs text-slate-600 leading-relaxed">
                {{ seoStore.globalSeo.defaultDescription }}
              </p>

              <div class="pt-3 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs text-blue-700">
                <span class="hover:underline cursor-pointer font-medium">البرامج والعروض السياحية</span>
                <span class="hover:underline cursor-pointer font-medium">بوابة وكلاء السفر B2B</span>
                <span class="hover:underline cursor-pointer font-medium">رحلات شرم الشيخ وإسطنبول</span>
                <span class="hover:underline cursor-pointer font-medium">تواصل مع خدمة العملاء 24/7</span>
              </div>
            </div>
          </div>

          <!-- SUB-TAB: SCHEMA.ORG JSON-LD -->
          <div v-if="seoSubTab === 'schema'" class="bg-white p-7 rounded-3xl border border-slate-200 space-y-4 shadow-sm">
            <div class="flex items-center justify-between">
              <div>
                <h3 class="text-base font-bold text-slate-900">البيانات المنظمة Schema.org (JSON-LD TravelAgency)</h3>
                <p class="text-xs text-slate-500">كود الأرشفة المتقدم المولد تلقائياً لتعريف محركات البحث بشركة رسيل</p>
              </div>

              <button
                @click="copySchemaCode"
                class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-2"
              >
                <span>نسخ كود JSON-LD</span>
                <span>📋</span>
              </button>
            </div>

            <pre class="p-5 rounded-2xl bg-slate-950 text-amber-300 font-mono text-xs overflow-x-auto text-left leading-relaxed max-h-96">{{ seoStore.schemaJsonLd }}</pre>
          </div>

          <!-- SUB-TAB: ROBOTS & SITEMAP -->
          <div v-if="seoSubTab === 'robots'" class="bg-white p-7 rounded-3xl border border-slate-200 space-y-6 shadow-sm">
            <div>
              <h3 class="text-base font-bold text-slate-900">ملف Robots.txt وخريطة الموقع Sitemap.xml</h3>
              <p class="text-xs text-slate-500">توجيه عناكب الفهرسة ومنع وصولها للمسارات الإدارية الخاصة</p>
            </div>

            <div>
              <label for="robots-txt-editor" class="block font-bold text-slate-700 mb-2 text-xs">محتوى ملف Robots.txt</label>
              <textarea id="robots-txt-editor" v-model="seoStore.robotsTxt" :placeholder="seoStore.defaultRobotsTxt" rows="9" dir="ltr" class="w-full p-4 rounded-2xl bg-slate-950 text-emerald-300 font-mono text-xs leading-relaxed"></textarea>
              <p class="mt-1 text-[11px] text-slate-500">اتركه فارغاً لاستخدام الملف الافتراضي المعروض. يُنشر على <span class="font-mono">/robots.txt</span>، وخريطة الموقع على <span class="font-mono">/sitemap.xml</span>.</p>
            </div>

            <div>
              <button @click="saveRobotsTxt" class="px-5 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-black text-xs shadow-md">
                تحديث ملف Robots.txt
              </button>
            </div>
          </div>
        </section>

        <!-- ==================== TAB 11: USERS & RBAC ==================== -->
        <section v-if="activeTab === 'users'" class="space-y-8 animate-fadeIn">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div>
              <h2 class="text-lg font-bold text-slate-900">إدارة المستخدمين وفصل الصلاحيات (RBAC System)</h2>
              <p class="text-xs text-slate-500">إضافة مدراء وموظفين وتحديد صلاحيات كل دور بدقة متناهية</p>
            </div>

            <button
              @click="openUserDrawer()"
              class="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-md flex items-center gap-2"
            >
              <span>➕ إضافة مستخدم إداري جديد</span>
            </button>
          </div>

          <!-- Roles Info Grid -->
          <div class="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
            <div
              v-for="role in Object.values(authStore.ROLES)"
              :key="role.id"
              class="p-4 rounded-2xl bg-white border border-slate-200 space-y-1.5 shadow-sm"
            >
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold" :class="role.badgeClass">
                {{ role.nameAr.split(' ')[0] }}
              </span>
              <h4 class="text-xs font-black text-slate-900">{{ role.nameAr }}</h4>
              <p class="text-[10px] text-slate-500 line-clamp-2 leading-relaxed">{{ role.description }}</p>
            </div>
          </div>

          <!-- Users Table -->
          <div class="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden p-6 space-y-4">
            <h3 class="font-bold text-slate-900 text-base">سجل المستخدمين والمشرفين</h3>

            <div class="overflow-x-auto">
              <table class="w-full text-right text-xs">
                <thead class="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold">
                  <tr>
                    <th class="p-4">المستخدم</th>
                    <th class="p-4">البريد الإلكتروني</th>
                    <th class="p-4">الهاتف</th>
                    <th class="p-4">الدور / الصلاحية</th>
                    <th class="p-4">الحالة</th>
                    <th class="p-4 text-center">إجراءات</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  <tr v-for="u in authStore.users" :key="u.id" class="hover:bg-slate-50/80">
                    <td class="p-4">
                      <div class="flex items-center gap-3">
                        <img :src="u.avatar" alt="Avatar" class="w-9 h-9 rounded-xl object-cover border border-amber-400/40" />
                        <div>
                          <div class="font-bold text-slate-900">{{ u.name }}</div>
                          <div class="text-[10px] text-slate-400 font-mono">{{ u.id }}</div>
                        </div>
                      </div>
                    </td>
                    <td class="p-4 font-mono text-slate-700">{{ u.email }}</td>
                    <td class="p-4 text-slate-600" dir="ltr">{{ u.phone }}</td>
                    <td class="p-4">
                      <span class="px-2.5 py-1 rounded-full text-[10px] font-bold" :class="authStore.ROLES[u.role]?.badgeClass">
                        {{ authStore.ROLES[u.role]?.nameAr }}
                      </span>
                    </td>
                    <td class="p-4">
                      <span
                        class="px-2 py-0.5 rounded-full text-[10px] font-bold"
                        :class="u.active ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'"
                      >
                        {{ u.active ? 'مفعل' : 'معطل' }}
                      </span>
                    </td>
                    <td class="p-4 text-center">
                      <div class="flex items-center justify-center gap-1.5">
                        <button
                          @click="openUserDrawer(u)"
                          :aria-label="`تعديل ${u.name}`"
                          class="px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 text-[10px] font-bold"
                        >
                          تعديل ✏️
                        </button>
                        <button
                          @click="toggleUserActiveWithFeedback(u)"
                          class="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold"
                        >
                          {{ u.active ? 'تعطيل' : 'تفعيل' }}
                        </button>
                        <button
                          v-if="u.id !== authStore.currentUser?.id"
                          @click="triggerDeleteConfirm('حذف المستخدم الإداري', `هل أنت متأكد من حذف حساب (${u.name})؟`, () => deleteUserWithFeedback(u))"
                          class="p-1 rounded-lg text-slate-400 hover:text-red-600 transition-colors"
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>
    </div>

    <!-- ==================== LUXURY SLIDE-OVER DRAWER (من الجنب بشكل شيك) ==================== -->
    <div
      v-if="activeDrawer"
      v-dialog="closeDrawer"
      class="fixed inset-0 z-50 overflow-hidden"
    >
      <!-- Backdrop -->
      <div
        @click="closeDrawer"
        class="absolute inset-0 bg-slate-950/70 backdrop-blur-sm transition-opacity animate-fadeIn"
      ></div>

      <!-- Slide-Over Panel (From the Left / Side) -->
      <div class="fixed inset-y-0 left-0 max-w-2xl w-full bg-white shadow-2xl flex flex-col justify-between border-r border-slate-200 z-50 transform transition-transform duration-300 ease-out">
        <!-- Drawer Header -->
        <div class="p-6 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-2xl bg-amber-400 flex items-center justify-center text-slate-950 text-xl font-black shadow-sm">
              {{ drawerMeta.icon }}
            </div>
            <div>
              <h3 class="text-base font-black text-slate-900">{{ drawerMeta.title }}</h3>
              <p class="text-xs text-slate-500 font-medium">{{ drawerMeta.subtitle }}</p>
            </div>
          </div>

          <button
            @click="closeDrawer"
            class="w-8 h-8 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 flex items-center justify-center text-sm font-bold transition-colors"
           aria-label="إغلاق">
            <span aria-hidden="true">✕</span>
          </button>
        </div>

        <!-- Drawer Content (Custom Form per activeDrawer) -->
        <div class="flex-1 overflow-y-auto p-6 space-y-5 text-xs font-medium">
          <!-- 1. DESTINATION DRAWER FORM -->
          <div v-if="activeDrawer === 'destination'" class="space-y-4">
            <div>
              <label for="admin-dashboard-field-8" class="block font-bold text-slate-700 mb-1">اسم الوجهة بالعربية *</label>
              <input id="admin-dashboard-field-8" v-model="drawerData.nameAr" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 focus:bg-white focus:border-amber-400" placeholder="مثال: شرم الشيخ" />
            </div>

            <div>
              <label for="admin-dashboard-field-9" class="block font-bold text-slate-700 mb-1">اسم الوجهة بالإنجليزية</label>
              <input id="admin-dashboard-field-9" v-model="drawerData.nameEn" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 focus:bg-white focus:border-amber-400" placeholder="e.g. Sharm El Sheikh" />
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label for="admin-dashboard-field-10" class="block font-bold text-slate-700 mb-1">الدولة بالعربية *</label>
                <input id="admin-dashboard-field-10" v-model="drawerData.countryAr" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 focus:bg-white focus:border-amber-400" placeholder="مصر" />
              </div>
              <div>
                <label for="admin-dashboard-field-11" class="block font-bold text-slate-700 mb-1">الدولة بالإنجليزية</label>
                <input id="admin-dashboard-field-11" v-model="drawerData.countryEn" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 focus:bg-white focus:border-amber-400" placeholder="Egypt" />
              </div>
            </div>

            <div>
              <label for="admin-dashboard-field-12" class="block font-bold text-slate-700 mb-1">رابط صورة الوجهة (URL) عالية الدقة</label>
              <input id="admin-dashboard-field-12" v-model="drawerData.image" type="url" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono text-[11px]" placeholder="https://images.unsplash.com/..." />
            </div>

            <!-- Live Image Preview -->
            <div v-if="drawerData.image" class="rounded-2xl overflow-hidden border border-slate-200 h-40 relative shadow-inner">
              <img :src="drawerData.image" alt="Preview" class="w-full h-full object-cover" />
              <span class="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-slate-950/80 text-amber-300 text-[10px] font-bold">معاينة فورية للصورة ✨</span>
            </div>

            <div>
              <label for="admin-dashboard-field-13" class="block font-bold text-slate-700 mb-1">وصف مختصر للوجهة</label>
              <textarea id="admin-dashboard-field-13" v-model="drawerData.descriptionAr" rows="3" class="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300" placeholder="شواطئ ساحرة، رحلات سفاري، وأفخم المنتجعات..."></textarea>
            </div>

            <div class="flex items-center gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200">
              <input type="checkbox" id="popularDest" v-model="drawerData.popular" class="w-4 h-4 text-amber-500 rounded accent-amber-500 cursor-pointer" />
              <label for="popularDest" class="text-xs font-bold text-amber-900 cursor-pointer">تمييز كـ "وجهة شائعة ومطلوبة 🔥" في الصفحة الرئيسية</label>
            </div>
            <details class="rounded-2xl border border-slate-200 bg-slate-50/60 p-3" :open="drawerMode === 'add'">
              <summary class="cursor-pointer font-bold text-slate-700 text-xs">النسخة الإنجليزية (English)</summary>
              <div class="space-y-3 pt-3" dir="ltr">
                <label class="block text-xs font-bold text-slate-600">Description<textarea v-model="drawerData.en.description" rows="3" class="mt-1 w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300"></textarea></label>
              </div>
            </details>
          </div>

          <!-- 2. OFFER DRAWER FORM -->
          <div v-if="activeDrawer === 'offer'" class="space-y-4">
            <div>
              <label for="admin-dashboard-field-14" class="block font-bold text-slate-700 mb-1">عنوان العرض الترويجي *</label>
              <input id="admin-dashboard-field-14" v-model="drawerData.titleAr" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" placeholder="مثال: عرض عطلة نهاية الأسبوع في إسطنبول" />
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label for="admin-dashboard-field-15" class="block font-bold text-slate-700 mb-1">السعر المخفض (د.ك) *</label>
                <input id="admin-dashboard-field-15" v-model.number="drawerData.dealPriceKWD" type="number" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono" />
              </div>
              <div>
                <label for="admin-dashboard-field-16" class="block font-bold text-slate-700 mb-1">السعر الأصلي (د.ك)</label>
                <input id="admin-dashboard-field-16" v-model.number="drawerData.originalPriceKWD" type="number" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono" />
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label for="admin-dashboard-field-17" class="block font-bold text-slate-700 mb-1">نسبة الخصم %</label>
                <input id="admin-dashboard-field-17" v-model.number="drawerData.discountPercent" type="number" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono" />
              </div>
              <div>
                <label for="admin-dashboard-field-18" class="block font-bold text-slate-700 mb-1">شارة العرض</label>
                <input id="admin-dashboard-field-18" v-model="drawerData.badge" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" placeholder="خصم خاص / موسمي" />
              </div>
            </div>

            <div>
              <label for="admin-dashboard-field-19" class="block font-bold text-slate-700 mb-1">رابط صورة العرض (URL)</label>
              <input id="admin-dashboard-field-19" v-model="drawerData.image" type="url" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono text-[11px]" />
            </div>

            <div v-if="drawerData.image" class="rounded-2xl overflow-hidden border border-slate-200 h-36 relative shadow-inner">
              <img :src="drawerData.image" alt="Preview" class="w-full h-full object-cover" />
            </div>

            <div>
              <label for="admin-dashboard-field-20" class="block font-bold text-slate-700 mb-1">تفاصيل ومميزات العرض</label>
              <textarea id="admin-dashboard-field-20" v-model="drawerData.descriptionAr" rows="2" class="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300" placeholder="يشمل إقامة 5 نجوم، استقبال VIP، رحلة بحرية مجانية..."></textarea>
            </div>
            <details class="rounded-2xl border border-slate-200 bg-slate-50/60 p-3" :open="drawerMode === 'add'">
              <summary class="cursor-pointer font-bold text-slate-700 text-xs">النسخة الإنجليزية (English)</summary>
              <div class="space-y-3 pt-3" dir="ltr">
                <label class="block text-xs font-bold text-slate-600">Title<input v-model="drawerData.en.title" type="text" class="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300" /></label>
                <label class="block text-xs font-bold text-slate-600">Badge<input v-model="drawerData.en.badge" type="text" class="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300" /></label>
                <label class="block text-xs font-bold text-slate-600">Description<textarea v-model="drawerData.en.description" rows="3" class="mt-1 w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300"></textarea></label>
              </div>
            </details>
          </div>

          <!-- 3. BLOG DRAWER FORM -->
          <div v-if="activeDrawer === 'blog'" class="space-y-4">
            <div>
              <label for="admin-dashboard-field-21" class="block font-bold text-slate-700 mb-1">عنوان المقال السياحي *</label>
              <input id="admin-dashboard-field-21" v-model="drawerData.titleAr" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" placeholder="مثال: الدليل الشامل لقضاء عطلة ساحرة في المالديف" />
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label for="admin-dashboard-field-22" class="block font-bold text-slate-700 mb-1">التصنيف</label>
                <input id="admin-dashboard-field-22" v-model="drawerData.category" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" placeholder="نصائح سفر / أدلة وجهات" />
              </div>
              <div>
                <label for="admin-dashboard-field-23" class="block font-bold text-slate-700 mb-1">وقت القراءة</label>
                <input id="admin-dashboard-field-23" v-model="drawerData.readTime" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" placeholder="4 دقائق" />
              </div>
            </div>

            <div>
              <label for="admin-dashboard-field-24" class="block font-bold text-slate-700 mb-1">رابط صورة الغلاف (URL)</label>
              <input id="admin-dashboard-field-24" v-model="drawerData.coverImage" type="url" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono text-[11px]" />
            </div>

            <div>
              <label for="admin-dashboard-field-25" class="block font-bold text-slate-700 mb-1">مقدمة / مقتطف المقال</label>
              <textarea id="admin-dashboard-field-25" v-model="drawerData.excerpt" rows="2" class="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300" placeholder="نبذة تمهيدية للمقال..."></textarea>
            </div>

            <div>
              <label for="admin-dashboard-field-26" class="block font-bold text-slate-700 mb-1">نص المقال الكامل</label>
              <textarea id="admin-dashboard-field-26" v-model="drawerData.content" rows="6" class="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300" placeholder="تفاصيل المقال السياحي والمعلومات القيمة..."></textarea>
            </div>
            <details class="rounded-2xl border border-slate-200 bg-slate-50/60 p-3" :open="drawerMode === 'add'">
              <summary class="cursor-pointer font-bold text-slate-700 text-xs">النسخة الإنجليزية (English)</summary>
              <div class="space-y-3 pt-3" dir="ltr">
                <label class="block text-xs font-bold text-slate-600">Title<input v-model="drawerData.en.title" type="text" class="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300" /></label>
                <label class="block text-xs font-bold text-slate-600">Category<input v-model="drawerData.en.category" type="text" class="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300" /></label>
                <label class="block text-xs font-bold text-slate-600">Summary<textarea v-model="drawerData.en.excerpt" rows="3" class="mt-1 w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300"></textarea></label>
                <label class="block text-xs font-bold text-slate-600">Content (HTML)<textarea v-model="drawerData.en.content" rows="3" class="mt-1 w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300"></textarea></label>
              </div>
            </details>
          </div>

          <!-- 4. REVIEW DRAWER FORM -->
          <div v-if="activeDrawer === 'review'" class="space-y-4">
            <div>
              <label for="admin-dashboard-field-27" class="block font-bold text-slate-700 mb-1">اسم العميل *</label>
              <input id="admin-dashboard-field-27" v-model="drawerData.name" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" placeholder="مثال: يوسف الكندري" />
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label for="admin-dashboard-field-28" class="block font-bold text-slate-700 mb-1">المدينة / الدولة</label>
                <input id="admin-dashboard-field-28" v-model="drawerData.location" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" placeholder="الكويت" />
              </div>
              <div>
                <label for="admin-dashboard-field-29" class="block font-bold text-slate-700 mb-1">الرحلة أو البرنامج</label>
                <input id="admin-dashboard-field-29" v-model="drawerData.trip" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" placeholder="شرم الشيخ VIP" />
              </div>
            </div>

            <div>
              <p id="review-rating-label" class="block font-bold text-slate-700 mb-1">التقييم بالنجوم: {{ drawerData.rating }} من 5</p>
              <div class="flex items-center gap-2" role="radiogroup" aria-labelledby="review-rating-label">
                <button
                  v-for="star in [1, 2, 3, 4, 5]"
                  :key="star"
                  type="button"
                  @click="drawerData.rating = star"
                  role="radio"
                  :aria-checked="star === drawerData.rating"
                  :aria-label="`${star} من 5`"
                  class="text-2xl transition-transform hover:scale-125"
                >
                  {{ star <= drawerData.rating ? '⭐' : '☆' }}
                </button>
              </div>
            </div>

            <div>
              <label for="admin-dashboard-field-30" class="block font-bold text-slate-700 mb-1">رأي وتعليق العميل *</label>
              <textarea id="admin-dashboard-field-30" v-model="drawerData.comment" rows="3" class="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300" placeholder="تجربة ممتازة وخدمة راقية جداً من فريق رسيل للسياحة..."></textarea>
            </div>
            <details class="rounded-2xl border border-slate-200 bg-slate-50/60 p-3" :open="drawerMode === 'add'">
              <summary class="cursor-pointer font-bold text-slate-700 text-xs">النسخة الإنجليزية (English)</summary>
              <div class="space-y-3 pt-3" dir="ltr">
                <label class="block text-xs font-bold text-slate-600">Comment<textarea v-model="drawerData.en.comment" rows="3" class="mt-1 w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300"></textarea></label>
              </div>
            </details>
          </div>

          <!-- 5. FAQ DRAWER FORM -->
          <div v-if="activeDrawer === 'faq'" class="space-y-4">
            <div>
              <label for="admin-dashboard-field-31" class="block font-bold text-slate-700 mb-1">التصنيف</label>
              <input id="admin-dashboard-field-31" v-model="drawerData.category" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" placeholder="الحجوزات والدفع / التأشيرات" />
            </div>

            <div>
              <label for="admin-dashboard-field-32" class="block font-bold text-slate-700 mb-1">نص السؤال *</label>
              <input id="admin-dashboard-field-32" v-model="drawerData.question" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" placeholder="مثال: كيف يمكنني دفع قيمة البرنامج السياحي؟" />
            </div>

            <div>
              <label for="admin-dashboard-field-33" class="block font-bold text-slate-700 mb-1">نص الإجابة التفصيلية *</label>
              <textarea id="admin-dashboard-field-33" v-model="drawerData.answer" rows="4" class="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300" placeholder="نوفر الدفع الفوري الآمن عبر بطاقات K-Net والفيزا والماستركارد..."></textarea>
            </div>
            <details class="rounded-2xl border border-slate-200 bg-slate-50/60 p-3" :open="drawerMode === 'add'">
              <summary class="cursor-pointer font-bold text-slate-700 text-xs">النسخة الإنجليزية (English)</summary>
              <div class="space-y-3 pt-3" dir="ltr">
                <label class="block text-xs font-bold text-slate-600">Category<input v-model="drawerData.en.category" type="text" class="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300" /></label>
                <label class="block text-xs font-bold text-slate-600">Question<input v-model="drawerData.en.question" type="text" class="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300" /></label>
                <label class="block text-xs font-bold text-slate-600">Answer<textarea v-model="drawerData.en.answer" rows="3" class="mt-1 w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300"></textarea></label>
              </div>
            </details>
          </div>

          <!-- 6. PACKAGE DRAWER FORM (COMPLETE CONTROLS FOR ALL PACKAGE DETAILS) -->
          <div v-if="activeDrawer === 'package'" class="space-y-4">
            <!-- Package Sub-Navigation -->
            <div class="flex items-center gap-1.5 p-1 rounded-2xl bg-slate-100 border border-slate-200 text-xs font-bold mb-4 overflow-x-auto">
              <button
                type="button"
                @click="packageSubTab = 'basic'"
                class="flex-1 py-2 px-3 rounded-xl transition-all whitespace-nowrap text-center"
                :class="packageSubTab === 'basic' ? 'bg-amber-400 text-slate-950 font-black shadow-sm' : 'text-slate-600 hover:text-slate-950'"
              >
                📌 البيانات والأسعار
              </button>
              <button
                type="button"
                @click="packageSubTab = 'media'"
                class="flex-1 py-2 px-3 rounded-xl transition-all whitespace-nowrap text-center"
                :class="packageSubTab === 'media' ? 'bg-amber-400 text-slate-950 font-black shadow-sm' : 'text-slate-600 hover:text-slate-950'"
              >
                🖼️ الصور والمعرض
              </button>
              <button
                type="button"
                @click="packageSubTab = 'features'"
                class="flex-1 py-2 px-3 rounded-xl transition-all whitespace-nowrap text-center"
                :class="packageSubTab === 'features' ? 'bg-amber-400 text-slate-950 font-black shadow-sm' : 'text-slate-600 hover:text-slate-950'"
              >
                ✨ المشمولات والمستثنيات
              </button>
              <button
                type="button"
                @click="packageSubTab = 'itinerary'"
                class="flex-1 py-2 px-3 rounded-xl transition-all whitespace-nowrap text-center"
                :class="packageSubTab === 'itinerary' ? 'bg-amber-400 text-slate-950 font-black shadow-sm' : 'text-slate-600 hover:text-slate-950'"
              >
                📅 خط السير اليومي
              </button>
            </div>

            <!-- SUB-TAB 1: BASIC & PRICING -->
            <div v-if="packageSubTab === 'basic'" class="space-y-4">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label for="admin-dashboard-field-34" class="block font-bold text-slate-700 mb-1">عنوان البرنامج بالعربية *</label>
                  <input id="admin-dashboard-field-34" v-model="drawerData.titleAr" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs" placeholder="مثال: رحلة شرم الشيخ الفاخرة - 5 أيام" />
                </div>
                <div>
                  <label for="admin-dashboard-field-35" class="block font-bold text-slate-700 mb-1">عنوان البرنامج بالإنجليزية</label>
                  <input id="admin-dashboard-field-35" v-model="drawerData.titleEn" type="text" dir="ltr" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs" placeholder="Luxury Sharm El Sheikh - 5 Days" />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label for="admin-dashboard-field-36" class="block font-bold text-slate-700 mb-1">الوجهة السياحية بالعربية *</label>
                  <input id="admin-dashboard-field-36" list="packageDestList" v-model="drawerData.destination" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs" placeholder="مثال: مصر - شرم الشيخ" />
                  <datalist id="packageDestList">
                    <option v-for="dst in destStore.destinations" :key="dst.id" :value="langStore.t(dst.name)" />
                  </datalist>
                </div>
                <div>
                  <label for="admin-dashboard-field-37" class="block font-bold text-slate-700 mb-1">الوجهة بالإنجليزية</label>
                  <input id="admin-dashboard-field-37" v-model="drawerData.destinationEn" type="text" dir="ltr" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs" placeholder="Egypt - Sharm El Sheikh" />
                </div>
              </div>

              <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label for="admin-dashboard-field-38" class="block font-bold text-slate-700 mb-1">عدد الأيام</label>
                  <input id="admin-dashboard-field-38" v-model.number="drawerData.durationDays" @input="drawerData.durationNights = Math.max(1, drawerData.durationDays - 1)" type="number" min="1" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono text-xs" />
                </div>
                <div>
                  <label for="admin-dashboard-field-39" class="block font-bold text-slate-700 mb-1">عدد الليالي</label>
                  <input id="admin-dashboard-field-39" v-model.number="drawerData.durationNights" type="number" min="0" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono text-xs" />
                </div>
                <div>
                  <label for="admin-dashboard-field-40" class="block font-bold text-slate-700 mb-1">الشارة بالعربية</label>
                  <input id="admin-dashboard-field-40" v-model="drawerData.badgeAr" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs" placeholder="الأكثر طلباً" />
                </div>
                <div>
                  <label for="admin-dashboard-field-41" class="block font-bold text-slate-700 mb-1">الشارة بالإنجليزية</label>
                  <input id="admin-dashboard-field-41" v-model="drawerData.badgeEn" type="text" dir="ltr" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs" placeholder="Best Seller" />
                </div>
              </div>

              <!-- Pricing Strip -->
              <div class="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3">
                <div class="font-bold text-amber-900 text-xs flex items-center justify-between">
                  <span>💰 ضبط الأسعار والعملات وعمولة B2B</span>
                  <button type="button" @click="autoCalculateCurrencies" class="text-[11px] text-amber-700 hover:underline font-bold">
                    حساب تقريبي تلقائي من د.ك 🔄
                  </button>
                </div>

                <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label for="admin-dashboard-field-42" class="block font-bold text-slate-700 mb-1">السعر (د.ك) *</label>
                    <input id="admin-dashboard-field-42" v-model.number="drawerData.priceKWD" @input="autoCalculateCurrencies" type="number" class="w-full px-3 py-2 rounded-xl bg-white border border-amber-300 font-mono font-bold text-amber-800 text-xs" />
                  </div>
                  <div>
                    <label for="admin-dashboard-field-43" class="block font-bold text-slate-700 mb-1">السعر بالدولار ($)</label>
                    <input id="admin-dashboard-field-43" v-model.number="drawerData.priceUSD" type="number" class="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 font-mono text-xs" />
                  </div>
                  <div>
                    <label for="admin-dashboard-field-44" class="block font-bold text-slate-700 mb-1">السعر بالجنيه (ج.م)</label>
                    <input id="admin-dashboard-field-44" v-model.number="drawerData.priceEGP" type="number" class="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 font-mono text-xs" />
                  </div>
                  <div>
                    <label for="admin-dashboard-field-45" class="block font-bold text-slate-700 mb-1">خصم B2B للوكلاء %</label>
                    <input id="admin-dashboard-field-45" v-model.number="drawerData.b2bDiscountPercent" type="number" min="0" max="50" class="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 font-mono text-xs" />
                  </div>
                </div>
              </div>

              <!-- Rating & Trust -->
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label for="admin-dashboard-field-46" class="block font-bold text-slate-700 mb-1">تقييم النجوم ⭐</label>
                  <input id="admin-dashboard-field-46" v-model.number="drawerData.rating" type="number" step="0.1" min="1" max="5" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono text-xs" />
                </div>
                <div>
                  <label for="admin-dashboard-field-47" class="block font-bold text-slate-700 mb-1">عدد التقييمات المعتمدة</label>
                  <input id="admin-dashboard-field-47" v-model.number="drawerData.reviewsCount" type="number" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono text-xs" />
                </div>
                <div class="flex items-center gap-2 pt-6">
                  <input id="pkgFeaturedCheck" v-model="drawerData.featured" type="checkbox" class="w-4 h-4 rounded text-amber-600 focus:ring-amber-500" />
                  <label for="pkgFeaturedCheck" class="font-bold text-slate-800 cursor-pointer text-xs">عرض في الباقات المميزة</label>
                </div>
              </div>

              <!-- Overview Text -->
              <div class="space-y-3">
                <div>
                  <label for="admin-dashboard-field-48" class="block font-bold text-slate-700 mb-1">نبذة عن البرنامج والرحلة (بالعربية) *</label>
                  <textarea id="admin-dashboard-field-48" v-model="drawerData.overviewAr" rows="2" class="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs" placeholder="برنامج سياحي متكامل لقضاء عطلة استثنائية..."></textarea>
                </div>
                <div>
                  <label for="admin-dashboard-field-49" class="block font-bold text-slate-700 mb-1">نبذة عن البرنامج (بالإنجليزية)</label>
                  <textarea id="admin-dashboard-field-49" v-model="drawerData.overviewEn" dir="ltr" rows="2" class="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs" placeholder="A comprehensive travel package for an unforgettable stay..."></textarea>
                </div>
              </div>
            </div>

            <!-- SUB-TAB 2: MEDIA & GALLERY -->
            <div v-if="packageSubTab === 'media'" class="space-y-5">
              <!-- Cover Image -->
              <div class="space-y-2">
                <label for="admin-dashboard-field-50" class="block font-bold text-slate-700">رابط صورة الغلاف الرئيسية (Cover URL) *</label>
                <input id="admin-dashboard-field-50" v-model="drawerData.coverImage" type="url" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono text-[11px]" />
                <div v-if="drawerData.coverImage" class="rounded-2xl overflow-hidden border border-slate-200 h-44 relative shadow-inner">
                  <img :src="drawerData.coverImage" alt="Cover Preview" class="w-full h-full object-cover" />
                  <span class="absolute bottom-2 right-2 px-2.5 py-1 rounded-lg bg-black/60 text-white text-[10px] backdrop-blur-sm">معاينة الغلاف الرئيسي</span>
                </div>
              </div>

              <!-- Additional Gallery Photos -->
              <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div class="flex items-center justify-between">
                  <span class="font-bold text-slate-800">📸 صور المعرض الإضافية ({{ drawerData.gallery?.length || 0 }} صور)</span>
                </div>

                <!-- Add Gallery Item Input -->
                <div class="flex gap-2">
                  <input
                    v-model="drawerData.newGalleryUrl"
                    type="url"
                    class="flex-1 px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs font-mono"
                    placeholder="ضع رابط صورة إضافية (https://images.unsplash.com/...)"
                    @keyup.enter="addGalleryPhoto"
                  />
                  <button
                    type="button"
                    @click="addGalleryPhoto"
                    class="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs whitespace-nowrap shadow-sm"
                  >
                    إضافة للصورة ➕
                  </button>
                </div>

                <!-- Gallery Items List -->
                <div v-if="drawerData.gallery && drawerData.gallery.length > 0" class="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                  <div
                    v-for="(imgUrl, idx) in drawerData.gallery"
                    :key="idx"
                    class="relative rounded-xl overflow-hidden border border-slate-200 h-28 group bg-white shadow-sm"
                  >
                    <img :src="imgUrl" alt="Gallery Photo" class="w-full h-full object-cover" />
                    <button
                      type="button"
                      @click="removeGalleryPhoto(idx)"
                      class="absolute top-1.5 left-1.5 w-6 h-6 rounded-lg bg-red-600/90 text-white flex items-center justify-center text-xs opacity-90 hover:opacity-100 hover:scale-110 transition-all shadow-md"
                      title="حذف الصورة"
                     aria-label="إغلاق">
                      <span aria-hidden="true">✕</span>
                    </button>
                  </div>
                </div>
                <div v-else class="text-center py-4 text-slate-400 text-xs">
                  لا توجد صور إضافية في المعرض بعد. يمكنك إضافة روابط صور أعلاه.
                </div>
              </div>
            </div>

            <!-- SUB-TAB 3: INCLUSIONS & EXCLUSIONS -->
            <div v-if="packageSubTab === 'features'" class="space-y-6">
              <!-- Included Section -->
              <div class="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-3">
                <div class="font-bold text-emerald-900 text-xs flex items-center gap-2">
                  <span>✓</span>
                  <span>ما يشمله البرنامج (المميزات والخدمات المجانية)</span>
                </div>

                <div class="flex gap-2">
                  <input
                    v-model="drawerData.newIncludedItem"
                    type="text"
                    class="flex-1 px-3.5 py-2 rounded-xl bg-white border border-emerald-300 text-xs"
                    placeholder="مثال: إقامة 4 ليالي بفندق 5 نجوم مع وجبات الإفطار..."
                    @keyup.enter="addIncludedItem"
                  />
                  <button
                    type="button"
                    @click="addIncludedItem"
                    class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs whitespace-nowrap shadow-sm"
                  >
                    إضافة ميزة ➕
                  </button>
                </div>

                <div class="space-y-2 pt-1">
                  <div
                    v-for="(item, idx) in drawerData.includedAr"
                    :key="idx"
                    class="flex items-center gap-2 bg-white p-2 rounded-xl border border-emerald-200 shadow-sm"
                  >
                    <span class="text-emerald-600 font-black">•</span>
                    <input
                      v-model="drawerData.includedAr[idx]"
                      type="text"
                      class="flex-1 bg-transparent text-xs text-slate-800 font-medium focus:outline-none"
                    />
                    <button
                      type="button"
                      @click="removeIncludedItem(idx)"
                      class="p-1 text-slate-400 hover:text-red-600 transition-colors"
                      title="حذف البند"
                     aria-label="إغلاق">
                      <span aria-hidden="true">✕</span>
                    </button>
                  </div>
                </div>
              </div>

              <!-- Excluded Section -->
              <div class="p-4 rounded-2xl bg-rose-50/70 border border-rose-200 space-y-3">
                <div class="font-bold text-rose-900 text-xs flex items-center gap-2">
                  <span>✕</span>
                  <span>ما لا يشمله البرنامج (المستثنيات والرسوم الإضافية)</span>
                </div>

                <div class="flex gap-2">
                  <input
                    v-model="drawerData.newExcludedItem"
                    type="text"
                    class="flex-1 px-3.5 py-2 rounded-xl bg-white border border-rose-300 text-xs"
                    placeholder="مثال: تذاكر الطيران الدولي والمصاريف الشخصية..."
                    @keyup.enter="addExcludedItem"
                  />
                  <button
                    type="button"
                    @click="addExcludedItem"
                    class="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs whitespace-nowrap shadow-sm"
                  >
                    إضافة بند ➕
                  </button>
                </div>

                <div class="space-y-2 pt-1">
                  <div
                    v-for="(item, idx) in drawerData.excludedAr"
                    :key="idx"
                    class="flex items-center gap-2 bg-white p-2 rounded-xl border border-rose-200 shadow-sm"
                  >
                    <span class="text-rose-500 font-black">•</span>
                    <input
                      v-model="drawerData.excludedAr[idx]"
                      type="text"
                      class="flex-1 bg-transparent text-xs text-slate-800 font-medium focus:outline-none"
                    />
                    <button
                      type="button"
                      @click="removeExcludedItem(idx)"
                      class="p-1 text-slate-400 hover:text-red-600 transition-colors"
                      title="حذف البند"
                     aria-label="إغلاق">
                      <span aria-hidden="true">✕</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- SUB-TAB 4: DAILY ITINERARY -->
            <div v-if="packageSubTab === 'itinerary'" class="space-y-4">
              <div class="flex items-center justify-between">
                <div>
                  <h4 class="font-bold text-slate-900 text-sm">📅 جدول الرحلة اليومي التفصيلي</h4>
                  <p class="text-[11px] text-slate-500">قم بإضافة وتعديل جدول الأيام والأنشطة كما تظهر للعميل في الموقع.</p>
                </div>

                <button
                  type="button"
                  @click="addItineraryDay"
                  class="px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-sm"
                >
                  ➕ إضافة يوم جديد
                </button>
              </div>

              <div class="space-y-3 pt-2">
                <div
                  v-for="(dayItem, idx) in drawerData.itinerary"
                  :key="idx"
                  class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 relative group"
                >
                  <div class="flex items-center justify-between pb-2 border-b border-slate-200">
                    <div class="flex items-center gap-2">
                      <span class="px-2.5 py-0.5 rounded-lg bg-amber-400 text-slate-950 font-black text-xs">
                        اليوم {{ dayItem.day || idx + 1 }}
                      </span>
                    </div>

                    <button
                      type="button"
                      @click="removeItineraryDay(idx)"
                      class="px-2 py-0.5 rounded-lg bg-red-100 text-red-700 hover:bg-red-200 text-[11px] font-bold"
                    >
                      حذف هذا اليوم 🗑️
                    </button>
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label :for="`itinerary-${idx}-title-ar`" class="block text-[11px] font-bold text-slate-600 mb-1">عنوان اليوم بالعربية *</label>
                      <input :id="`itinerary-${idx}-title-ar`" v-model="dayItem.titleAr" type="text" class="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs" placeholder="الاستقبال والوصول الفاخر" />
                    </div>
                    <div>
                      <label :for="`itinerary-${idx}-title-en`" class="block text-[11px] font-bold text-slate-600 mb-1">عنوان اليوم بالإنجليزية</label>
                      <input :id="`itinerary-${idx}-title-en`" v-model="dayItem.titleEn" type="text" dir="ltr" class="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs" placeholder="Arrival & VIP Reception" />
                    </div>
                  </div>

                  <div>
                    <label :for="`itinerary-${idx}-desc-ar`" class="block text-[11px] font-bold text-slate-600 mb-1">تفاصيل وجدول أنشطة اليوم بالعربية *</label>
                    <textarea :id="`itinerary-${idx}-desc-ar`" v-model="dayItem.descAr" rows="2" class="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs" placeholder="الاستقبال في المطار والانتقال للفندق واستلام الغرف والراحة..."></textarea>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- AGENT / CUSTOMER DRAWER FORM -->
          <div v-if="activeDrawer === 'agent'" class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label for="admin-dashboard-field-51" class="block font-bold text-slate-700 mb-1">اسم الوكالة أو الشركة *</label>
                <input id="admin-dashboard-field-51" v-model="drawerData.companyName" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" placeholder="مثال: وكالة الأفق للسياحة" />
              </div>

              <div>
                <label for="admin-dashboard-field-52" class="block font-bold text-slate-700 mb-1">اسم الشخص المسؤول *</label>
                <input id="admin-dashboard-field-52" v-model="drawerData.contactPerson" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" placeholder="مثال: خالد المنصور" />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label for="admin-dashboard-field-53" class="block font-bold text-slate-700 mb-1">البريد الإلكتروني *</label>
                <input id="admin-dashboard-field-53" v-model="drawerData.email" type="email" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono" placeholder="agent@example.com" />
              </div>

              <div>
                <label for="admin-dashboard-field-54" class="block font-bold text-slate-700 mb-1">رقم الهاتف للتواصل *</label>
                <input id="admin-dashboard-field-54" v-model="drawerData.phone" type="text" dir="ltr" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" placeholder="+965 xxxxxxxx" />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label for="admin-dashboard-field-55" class="block font-bold text-slate-700 mb-1">الدولة</label>
                <input id="admin-dashboard-field-55" v-model="drawerData.country" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" placeholder="الكويت" />
              </div>

              <div>
                <label for="admin-dashboard-field-56" class="block font-bold text-slate-700 mb-1">المدينة</label>
                <input id="admin-dashboard-field-56" v-model="drawerData.city" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" placeholder="مدينة الكويت" />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label for="admin-dashboard-field-57" class="block font-bold text-slate-700 mb-1">رقم الترخيص السياحي</label>
                <input id="admin-dashboard-field-57" v-model="drawerData.licenseNumber" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono" placeholder="TR-KW-44912" />
              </div>

              <div>
                <label for="admin-dashboard-field-58" class="block font-bold text-slate-700 mb-1">رقم السجل التجاري CR</label>
                <input id="admin-dashboard-field-58" v-model="drawerData.crNumber" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono" placeholder="CR-883019" />
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label for="admin-dashboard-field-59" class="block font-bold text-slate-700 mb-1">فئة الشريك</label>
                <select id="admin-dashboard-field-59" v-model="drawerData.tier" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-bold">
                  <option value="Gold Partner">Gold Partner</option>
                  <option value="Silver Partner">Silver Partner</option>
                  <option value="Platinum VIP">Platinum VIP</option>
                  <option value="Standard">Standard</option>
                </select>
              </div>

              <div>
                <label for="admin-dashboard-field-60" class="block font-bold text-emerald-800 mb-1">نسبة الخصم / العمولة (%) *</label>
                <input id="admin-dashboard-field-60" v-model.number="drawerData.commissionRate" type="number" min="1" max="50" class="w-full px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-300 font-black text-emerald-800 font-mono" />
              </div>

              <div>
                <label for="agent-drawer-wallet" class="block font-bold text-slate-700 mb-1">
                  {{ drawerMode === 'edit' ? 'رصيد المحفظة (د.ك) — يُعدّل من زر المحفظة' : 'رصيد افتتاحي (د.ك)' }}
                </label>
                <input id="agent-drawer-wallet" v-model.number="drawerData.walletBalanceKWD" :disabled="drawerMode === 'edit'" type="number" min="0" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono font-bold disabled:opacity-60" />
              </div>
            </div>

            <div>
              <label for="admin-dashboard-field-61" class="block font-bold text-slate-700 mb-1">حالة الحساب</label>
              <select id="admin-dashboard-field-61" v-model="drawerData.status" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-bold">
                <option value="معتمد">معتمد (مفعل بالكامل)</option>
                <option value="قيد المراجعة">قيد المراجعة (معلق)</option>
                <option value="موقوف">موقوف مؤقتاً</option>
                <option value="مرفوض">مرفوض</option>
              </select>
            </div>
          </div>

          <!-- 7. USER DRAWER FORM -->
          <div v-if="activeDrawer === 'user'" class="space-y-4">
            <div>
              <label for="admin-dashboard-field-62" class="block font-bold text-slate-700 mb-1">الاسم الكامل *</label>
              <input id="admin-dashboard-field-62" v-model="drawerData.name" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" placeholder="مثال: د. عبدالرحمن الصباح" />
            </div>

            <div>
              <label for="admin-dashboard-field-63" class="block font-bold text-slate-700 mb-1">البريد الإلكتروني *</label>
              <input id="admin-dashboard-field-63" v-model="drawerData.email" type="email" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono" placeholder="user@raseeltravels.com.kw" />
            </div>

            <div>
              <label for="admin-dashboard-field-64" class="block font-bold text-slate-700 mb-1">رقم الهاتف</label>
              <input id="admin-dashboard-field-64" v-model="drawerData.phone" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" placeholder="+965 ..." />
            </div>

            <div>
              <label for="user-drawer-password" class="block font-bold text-slate-700 mb-1">
                {{ drawerMode === 'edit' ? 'كلمة مرور جديدة (اتركها فارغة للإبقاء على الحالية)' : 'كلمة المرور *' }}
              </label>
              <input id="user-drawer-password" v-model="drawerData.password" type="password" autocomplete="new-password" dir="ltr" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-mono" />
            </div>

            <div>
              <label for="admin-dashboard-field-65" class="block font-bold text-slate-700 mb-1">الدور والصلاحية *</label>
              <select id="admin-dashboard-field-65" v-model="drawerData.role" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-bold">
                <option v-for="r in Object.values(authStore.ROLES)" :key="r.id" :value="r.id">
                  {{ r.nameAr }}
                </option>
              </select>
            </div>
          </div>

          <!-- 8. PAGE SEO DRAWER FORM -->
          <div v-if="activeDrawer === 'pageSeo'" class="space-y-4">
            <div class="p-3.5 rounded-2xl bg-amber-50 border border-amber-200">
              <span class="text-xs font-bold text-amber-900">الصفحة: <strong>{{ drawerData.name }}</strong> ({{ drawerData.path }})</span>
            </div>

            <div>
              <label for="admin-dashboard-field-66" class="block font-bold text-slate-700 mb-1">عنوان الميتا في نتائج البحث (Meta Title) *</label>
              <input id="admin-dashboard-field-66" v-model="drawerData.title" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" />
            </div>

            <div>
              <label for="admin-dashboard-field-67" class="block font-bold text-slate-700 mb-1">وصف الميتا لمحركات البحث (Meta Description) *</label>
              <textarea id="admin-dashboard-field-67" v-model="drawerData.description" rows="3" class="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-300"></textarea>
            </div>

            <div>
              <label for="admin-dashboard-field-68" class="block font-bold text-slate-700 mb-1">الكلمات المفتاحية (Meta Keywords)</label>
              <input id="admin-dashboard-field-68" v-model="drawerData.keywords" type="text" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300" />
            </div>
          </div>
        </div>

        <!-- Drawer Footer Buttons -->
        <div class="p-5 border-t border-slate-200 bg-slate-50 flex items-center gap-3">
          <button
            @click="submitActiveDrawer"
            type="button"
            class="flex-1 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-md transition-all flex items-center justify-center gap-2"
          >
            <span>{{ drawerMode === 'edit' ? 'حفظ التعديلات فورياً ✨' : 'حفظ ونشر العنصر ✨' }}</span>
          </button>
          <button
            @click="closeDrawer"
            type="button"
            class="px-5 py-3 rounded-xl bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs border border-slate-200"
          >
            إلغاء
          </button>
        </div>
      </div>
    </div>

    <!-- ==================== LUXURY CONFIRMATION MODAL (بدل confirm المتصفح) ==================== -->
    <div
      v-if="confirmDialog.show"
      v-dialog="() => (confirmDialog.show = false)"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn"
    >
      <div class="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-sm w-full p-6 text-center space-y-4">
        <div class="w-16 h-16 mx-auto rounded-2xl bg-red-100 text-red-600 border border-red-200 flex items-center justify-center text-2xl shadow-inner">
          🗑️
        </div>

        <div class="space-y-1">
          <h3 class="text-base font-black text-slate-900">{{ confirmDialog.title }}</h3>
          <p class="text-xs text-slate-600 leading-relaxed">{{ confirmDialog.message }}</p>
        </div>

        <div class="pt-2 flex items-center gap-2">
          <button
            @click="executeConfirmAction"
            class="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-md"
          >
            تأكيد الحذف
          </button>
          <button
            @click="confirmDialog.show = false"
            class="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
          >
            تراجع
          </button>
        </div>
      </div>
    </div>

    <!-- ==================== COMMISSION ADJUST MODAL ==================== -->
    <div
      v-if="showCommissionModal && selectedAgentForCommission"
      v-dialog="() => (showCommissionModal = false)"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn"
    >
      <div class="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 sm:p-7 space-y-5">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 class="text-base font-black text-slate-900">تعديل النسبة الخاصة بالوكيل / العميل</h3>
            <p class="text-xs text-slate-500">{{ selectedAgentForCommission.companyName }}</p>
          </div>
          <button @click="showCommissionModal = false" class="text-slate-400 hover:text-slate-700 font-bold" aria-label="إغلاق"><span aria-hidden="true">✕</span></button>
        </div>

        <div class="space-y-4 text-xs">
          <div class="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
            <div class="flex items-center justify-between text-amber-900 font-bold">
              <span>نسبة الخصم / العمولة الحالية:</span>
              <span class="text-lg font-black font-mono">{{ selectedAgentForCommission.commissionRate }}%</span>
            </div>
            <p class="text-[11px] text-amber-800 leading-relaxed font-medium">
              سيتم تطبيق النسبة الجديدة فوراً على جميع الحجوزات والأسعار الصافية لهذا الوكيل في حسابه وبوابة B2B.
            </p>
          </div>

          <div class="space-y-2">
            <label for="admin-dashboard-field-69" class="block font-bold text-slate-700">حدد النسبة الجديدة (%)</label>
            <div class="flex items-center gap-3">
              <input id="admin-dashboard-field-69"
                v-model.number="tempCommissionRate"
                type="number"
                min="1"
                max="50"
                class="w-28 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-black text-slate-900 font-mono text-base text-center"
              />
              <input
                v-model.number="tempCommissionRate"
                type="range"
                min="5"
                max="35"
                class="flex-1 accent-amber-500"
              />
            </div>
          </div>

          <div class="space-y-1.5">
            <span class="block text-[11px] font-bold text-slate-500">خيارات سريعة جاهزة:</span>
            <div class="grid grid-cols-4 gap-1.5">
              <button
                v-for="r in [10, 12, 15, 18, 20, 22, 25, 30]"
                :key="r"
                @click="tempCommissionRate = r"
                class="py-1.5 rounded-lg border text-xs font-bold transition-all"
                :class="tempCommissionRate === r ? 'bg-amber-400 text-slate-950 border-amber-400 font-black' : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'"
              >
                {{ r }}%
              </button>
            </div>
          </div>

          <div class="pt-2 flex items-center gap-2">
            <button
              @click="saveCommissionRate"
              class="flex-1 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-md"
            >
              حفظ وتطبيق النسبة فورياً ✓
            </button>
            <button
              @click="showCommissionModal = false"
              class="px-4 py-3 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs"
            >
              إلغاء
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ==================== WALLET TOP-UP / EDIT MODAL ==================== -->
    <div
      v-if="showWalletModal && selectedAgentForWallet"
      v-dialog="() => (showWalletModal = false)"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn"
    >
      <div class="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 sm:p-7 space-y-5">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 class="text-base font-black text-slate-900">إدارة وشحن محفظة الوكيل</h3>
            <p class="text-xs text-slate-500">{{ selectedAgentForWallet.companyName }}</p>
          </div>
          <button @click="showWalletModal = false" class="text-slate-400 hover:text-slate-700 font-bold" aria-label="إغلاق"><span aria-hidden="true">✕</span></button>
        </div>

        <div class="space-y-4 text-xs">
          <div class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
            <div class="flex items-center justify-between text-emerald-900 font-bold">
              <span>الرصيد المتاح حالياً:</span>
              <span class="text-lg font-black font-display">{{ selectedAgentForWallet.walletBalanceKWD }} د.ك</span>
            </div>
          </div>

          <div class="flex items-center gap-2 p-1 bg-slate-100 rounded-xl">
            <button
              @click="walletActionType = 'add'"
              class="flex-1 py-1.5 rounded-lg text-xs font-bold transition-all"
              :class="walletActionType === 'add' ? 'bg-white shadow text-slate-900' : 'text-slate-500'"
            >
              + إضافة رصيد (شحن)
            </button>
            <button
              @click="walletActionType = 'deduct'"
              class="flex-1 py-1.5 rounded-lg text-xs font-bold transition-all"
              :class="walletActionType === 'deduct' ? 'bg-white shadow text-slate-900' : 'text-slate-500'"
            >
              − خصم رصيد (تسوية)
            </button>
          </div>

          <div class="space-y-1.5">
            <label for="admin-dashboard-field-70" class="block font-bold text-slate-700">
              {{ walletActionType === 'add' ? 'المبلغ المراد إضافته (د.ك)' : 'المبلغ المراد خصمه (د.ك)' }}
            </label>
            <input id="admin-dashboard-field-70"
              v-model.number="walletAmountInput"
              type="number"
              min="0"
              class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 font-bold font-mono text-slate-900 text-sm"
            />
          </div>

          <div class="space-y-1.5">
            <label for="wallet-reason" class="block font-bold text-slate-700">سبب الحركة (يظهر في كشف الحساب) *</label>
            <input id="wallet-reason" v-model="walletReasonInput" type="text" class="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-xs" placeholder="مثال: تحويل بنكي رقم 12345" />
          </div>

          <div v-if="walletActionType === 'add'" class="grid grid-cols-4 gap-1.5">
            <button
              v-for="amt in [100, 250, 500, 1000]"
              :key="amt"
              @click="walletAmountInput = amt"
              class="py-1.5 rounded-lg border text-xs font-bold bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
            >
              +{{ amt }} د.ك
            </button>
          </div>

          <div class="pt-2 flex items-center gap-2">
            <button
              @click="saveWalletBalance"
              class="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs shadow-md"
            >
              تأكيد العملية وتحديث الرصيد ✓
            </button>
            <button
              @click="showWalletModal = false"
              class="px-4 py-3 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs"
            >
              إلغاء
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ==================== B2B VOUCHER & INVOICE MODAL ==================== -->
    <div
      v-dialog="() => (showB2BVoucherModal = false)"
      v-if="showB2BVoucherModal && selectedB2BVoucher"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn"
    >
      <div class="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl p-6 sm:p-8 max-h-[92vh] overflow-y-auto space-y-6 border border-slate-200 text-slate-900 printable-voucher">
        <div class="flex items-center justify-between pb-4 border-b border-slate-100">
          <div class="flex items-center gap-3">
            <div class="h-10 px-2 py-0.5 bg-slate-950 rounded-xl border border-amber-400 flex items-center">
              <img src="/logo.png" alt="Raseel Travels" class="h-6 w-auto object-contain" />
            </div>
            <div>
              <div class="text-xs font-black text-amber-700">شركة رسيل للسياحة والسفر • الكويت</div>
              <div class="text-[10px] text-slate-500">قسيمة حجز سياحي وفاتورة رسمية معتمدة لوكلاء B2B</div>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <button
              @click="printB2BVoucher"
              class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors no-print"
            >
              طباعة القسيمة 🖨️
            </button>
            <button @click="showB2BVoucherModal = false" class="text-slate-400 hover:text-slate-700 font-bold text-sm no-print" aria-label="إغلاق"><span aria-hidden="true">✕</span></button>
          </div>
        </div>

        <div class="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-5 text-xs">
          <div class="flex items-center justify-between pb-3 border-b border-slate-200">
            <div>
              <div class="text-slate-400 text-[10px]">رقم القسيمة / المرجع</div>
              <div class="text-base font-black text-amber-700 font-mono">{{ selectedB2BVoucher.id }}</div>
            </div>
            <div class="text-left">
              <div class="text-slate-400 text-[10px]">الوكالة الشريكة</div>
              <div class="font-bold text-slate-800">{{ selectedB2BVoucher.agentCompany }} ({{ selectedB2BVoucher.agentId }})</div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <div class="text-slate-400 text-[10px]">البرنامج السياحي</div>
              <div class="font-bold text-slate-900 text-sm">{{ selectedB2BVoucher.packageName }}</div>
            </div>
            <div>
              <div class="text-slate-400 text-[10px]">المسافر الرئيسي</div>
              <div class="font-bold text-slate-900 text-sm">{{ selectedB2BVoucher.leadPassenger }}</div>
            </div>
            <div>
              <div class="text-slate-400 text-[10px]">عدد المسافرين</div>
              <div class="font-bold text-slate-800">{{ selectedB2BVoucher.passengersCount }} أفراد</div>
            </div>
            <div>
              <div class="text-slate-400 text-[10px]">تاريخ الرحلة</div>
              <div class="font-bold text-slate-800">{{ selectedB2BVoucher.travelDate }}</div>
            </div>
          </div>

          <div class="p-4 rounded-xl bg-white border border-slate-200 space-y-2">
            <div class="flex justify-between text-slate-600">
              <span>سعر البيع الرسمي للجمهور:</span>
              <span class="font-bold">{{ selectedB2BVoucher.regularTotalKWD }} د.ك</span>
            </div>
            <div class="flex justify-between text-emerald-700 font-bold">
              <span>صافي الوكيل المستحق:</span>
              <span>{{ selectedB2BVoucher.agentNetTotalKWD }} د.ك</span>
            </div>
            <div class="flex justify-between text-amber-800 font-bold">
              <span>ربح الوكالة المحقق:</span>
              <span>+{{ selectedB2BVoucher.agentProfitKWD }} د.ك</span>
            </div>
            <div class="pt-2 border-t border-slate-100 flex justify-between text-xs font-black text-slate-900">
              <span>حالة الحجز والسداد:</span>
              <span class="text-emerald-700">{{ bookingStatusLabel(selectedB2BVoucher.status) }} • {{ selectedB2BVoucher.paymentStatus }}</span>
            </div>
          </div>
        </div>

        <div class="p-3.5 rounded-xl bg-amber-50 text-amber-900 text-[11px] leading-relaxed border border-amber-200">
          ✓ هذه القسيمة رسمية ومعتمدة من شركة رسيل للسياحة والسفر بدولة الكويت.
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { allowedTabsFor } from '../../utils/adminTabs'
import { formatKwd } from '../../utils/pricing'
import { bookingStatusLabel, agentStatusLabel } from '../../utils/statuses'
import { useRoute, useRouter } from 'vue-router'
import { useLanguageStore } from '../../stores/languageStore'
import { useAnalyticsStore } from '../../stores/analyticsStore'
import { useB2BStore } from '../../stores/b2bStore'
import { useBookingStore } from '../../stores/bookingStore'
import { usePackagesStore } from '../../stores/packagesStore'
import { useDestinationsStore } from '../../stores/destinationsStore'
import { useOffersStore } from '../../stores/offersStore'
import { useBlogStore } from '../../stores/blogStore'
import { useReviewsStore } from '../../stores/reviewsStore'
import { useFaqStore } from '../../stores/faqStore'
import { useSeoStore } from '../../stores/seoStore'
import { useAuthStore } from '../../stores/authStore'
import { useNotificationStore } from '../../stores/notificationStore'

const langStore = useLanguageStore()
const analyticsStore = useAnalyticsStore()
const b2bStore = useB2BStore()
const bookingStore = useBookingStore()
const packagesStore = usePackagesStore()
const destStore = useDestinationsStore()
const offersStore = useOffersStore()
const blogStore = useBlogStore()
const reviewsStore = useReviewsStore()
const faqStore = useFaqStore()
const seoStore = useSeoStore()
const authStore = useAuthStore()
const notifyStore = useNotificationStore()

const route = useRoute()
const router = useRouter()

const sidebarOpen = ref(false)
const seoSubTab = ref('global')
const bookingSection = ref('inquiries') // 'inquiries' | 'b2b'
const bookingStatusFilter = ref('الكل')
const bookingSearch = ref('')

// B2B Partners & Customers Control State
const b2bSearchQuery = ref('')
const b2bStatusFilter = ref('الكل')
const showCommissionModal = ref(false)
const selectedAgentForCommission = ref(null)
const tempCommissionRate = ref(15)
const showWalletModal = ref(false)
const selectedAgentForWallet = ref(null)
const walletActionType = ref('add')
const walletAmountInput = ref(250)
const walletReasonInput = ref('')
const selectedB2BVoucher = ref(null)
const showB2BVoucherModal = ref(false)

// Tabs follow the permissions the server granted (see src/utils/adminTabs.js)
const allowedTabs = computed(() => allowedTabsFor(authStore.can))

const isTabAllowed = (tab) => {
  return allowedTabs.value.includes(tab)
}

const getInitialTab = () => {
  const allowed = allowedTabsFor(authStore.can)
  const queryTab = route.query.tab
  if (queryTab && allowed.includes(queryTab)) return queryTab
  return allowed[0] || 'analytics'
}

const activeTab = ref(getInitialTab())

const isTabRestricted = computed(() => {
  return !isTabAllowed(activeTab.value)
})

const ensureAllowedTab = () => {
  // If user is a customer, redirect directly to their dedicated customer portal
  if (authStore.currentUser?.role === 'customer') {
    router.push('/customer/dashboard')
    return
  }
  if (!isTabAllowed(activeTab.value)) {
    const fallbackTab = allowedTabs.value[0] || 'analytics'
    activeTab.value = fallbackTab
    router.replace({ query: { ...route.query, tab: fallbackTab } })
  }
}

const goToAllowedHome = () => {
  const fallback = allowedTabs.value[0] || 'analytics'
  selectTab(fallback)
}

// Clock for Kuwait Time
const kuwaitTime = ref('')
let timer = null
const updateClock = () => {
  const d = new Date()
  kuwaitTime.value = d.toLocaleTimeString('ar-KW', { timeZone: 'Asia/Kuwait', hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

const handleRouteQuery = () => {
  if (route.query.tab && isTabAllowed(route.query.tab)) {
    activeTab.value = route.query.tab
  } else {
    ensureAllowedTab()
  }
  if (route.query.editPkg) {
    const target = packagesStore.packages.find(p => String(p.id) === String(route.query.editPkg) || p.slug === route.query.editPkg)
    // Packages may still be loading; onMounted calls this again once they are
    if (!target) return
    activeTab.value = 'packages'
    openPackageDrawer(target)
    consumeDeepLink()
  } else if (route.query.addPkg) {
    activeTab.value = 'packages'
    openPackageDrawer(null)
    consumeDeepLink()
  }
}

// The link has done its job: remove it from the URL so later navigation is not hijacked
const consumeDeepLink = () => {
  const { editPkg, addPkg, ...rest } = route.query
  router.replace({ query: { ...rest, tab: 'packages' } })
}

onMounted(async () => {
  updateClock()
  timer = setInterval(updateClock, 1000)
  ensureAllowedTab()
  handleRouteQuery()
  try {
    await Promise.allSettled([
      packagesStore.fetchPackages(),
      destStore.fetchDestinations(),
      offersStore.fetchOffers({ admin: authStore.can('offers.manage') }),
      blogStore.fetchPosts({ admin: authStore.can('blog.manage') }),
      reviewsStore.fetchReviews({ admin: authStore.can('reviews.manage') }),
      faqStore.fetchFaqs({ admin: authStore.can('faq.manage') }),
      bookingStore.fetchInquiries(),
      b2bStore.fetchAgents(),
      authStore.can('bookings.view') ? b2bStore.fetchAdminB2BBookings() : null,
      seoStore.fetchPagesSeo()
    ])
    if (route.query.editPkg) handleRouteQuery()
  } catch (err) {
    console.warn('Live API sync error in AdminDashboard:', err)
  }
})

watch(() => authStore.currentUser?.id, () => {
  ensureAllowedTab()
})

watch(() => route.query, () => {
  handleRouteQuery()
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})

// Tab Headers Dictionary
const currentTabTitle = computed(() => {
  const map = {
    analytics: { icon: '📊', title: 'مؤشرات الأداء والتحليلات', subtitle: 'نظرة شاملة على حركة الزيارات، نمو المبيعات ومصادر الوصول' },
    bookings: { icon: '📋', title: 'إدارة الحجوزات والاستفسارات', subtitle: 'متابعة وتأكيد طلبات المسافرين والتواصل الفوري عبر الواتساب' },
    b2b: { icon: '💼', title: 'بوابة وكلاء وشركاء B2B والعملاء', subtitle: 'التحكم الكامل في نسب الخصم والعمولات، شحن المحافظ وتحديث الحسابات' },
    packages: { icon: '📦', title: 'كتالوج البرامج والرحلات السياحية', subtitle: 'إضافة وتعديل باقات السفر وأسعارها بالدينار الكويتي' },
    destinations: { icon: '🌍', title: 'إدارة الوجهات السياحية', subtitle: 'إضافة الوجهات العالمية وتحديد الوجهات المميزة' },
    offers: { icon: '🏷️', title: 'العروض والخصومات الخاصة', subtitle: 'إدارة عروض المواسم والتخفيضات الحصرية' },
    blog: { icon: '✍️', title: 'المدونة وأدلة السفر', subtitle: 'نشر مقالات السفر والأدلة السياحية المعززة للـ SEO' },
    reviews: { icon: '⭐', title: 'التقييمات وتجارب العملاء', subtitle: 'مراجعة واعتماد تجارب المسافرين في الصفحة الرئيسية' },
    faq: { icon: '❓', title: 'الأسئلة الشائعة (FAQ)', subtitle: 'إدارة إجابات استفسارات المسافرين وسياسات الحجز' },
    seo: { icon: '🌐', title: 'مركز التحكم الشامل في الـ SEO', subtitle: 'ضبط الميتا لكل صفحة، Schema.org ومحاكي نتائج بحث جوجل' },
    users: { icon: '👥', title: 'المستخدمين وفصل الصلاحيات (RBAC)', subtitle: 'إدارة حسابات الفريق والصلاحيات وتأمين المنظومة' }
  }
  return map[activeTab.value] || map.analytics
})

const selectTab = (tab) => {
  if (!isTabAllowed(tab)) {
    notifyStore.notify('غير مصرح لحسابك بعرض هذا القسم وفق صلاحياتك الحالية', 'warning', 3000)
    return
  }
  activeTab.value = tab
  sidebarOpen.value = false
  // Drop one-shot deep-link params (editPkg/addPkg); keeping them re-opened the packages tab on every click
  const { editPkg, addPkg, ...rest } = route.query
  router.replace({ query: { ...rest, tab } })
}

const toggleUserActiveWithFeedback = async (u) => {
  const result = await authStore.toggleUserActive(u.id)
  if (!result.success) {
    notifyStore.notify(result.message, 'error', 5000, 'نظام المستخدمين RBAC')
    return
  }
  notifyStore.notify(result.user.active ? `تم تفعيل حساب ${u.name}` : `تم إيقاف حساب ${u.name} وإنهاء جلساته`, 'success', 3500, 'نظام المستخدمين RBAC')
}

const deleteUserWithFeedback = async (u) => {
  const result = await authStore.deleteUser(u.id)
  notifyStore.notify(result.success ? `تم حذف حساب ${u.name}` : result.message, result.success ? 'success' : 'error', 4000, 'نظام المستخدمين RBAC')
}

watch(activeTab, (tab) => {
  if (tab === 'analytics' && authStore.can('analytics.view')) analyticsStore.fetchAnalytics()
  if (tab === 'users' && authStore.can('users.manage')) authStore.fetchUsers()
}, { immediate: true })

const handleLogout = () => {
  authStore.logout()
  notifyStore.notify('تم تسجيل الخروج بنجاح', 'info', 3000)
  router.push('/login')
}

// Bookings (Travelers Inquiries & B2B Bookings)
const filteredInquiries = computed(() => {
  return bookingStore.recentInquiries.filter(i => {
    if (bookingStatusFilter.value !== 'الكل' && i.status !== bookingStatusFilter.value) {
      return false
    }
    if (bookingSearch.value) {
      const q = bookingSearch.value.toLowerCase()
      const matchName = i.customerName?.toLowerCase().includes(q)
      const matchPhone = i.phone?.includes(q)
      const matchDest = i.destination?.toLowerCase().includes(q)
      const matchId = i.id?.toLowerCase().includes(q)
      return matchName || matchPhone || matchDest || matchId
    }
    return true
  })
})

const filteredB2BBookings = computed(() => {
  return b2bStore.b2bBookings.filter(b => {
    if (bookingStatusFilter.value !== 'الكل' && b.status !== bookingStatusFilter.value) {
      return false
    }
    if (bookingSearch.value) {
      const q = bookingSearch.value.toLowerCase()
      const matchId = b.id?.toLowerCase().includes(q)
      const matchComp = b.agentCompany?.toLowerCase().includes(q)
      const matchPax = b.leadPassenger?.toLowerCase().includes(q)
      const matchPkg = b.packageName?.toLowerCase().includes(q)
      return matchId || matchComp || matchPax || matchPkg
    }
    return true
  })
})

const changeB2BBookingStatus = async (bookingId, newStatus) => {
  report(await b2bStore.updateBookingStatus(bookingId, newStatus), `تم تحديث حالة حجز الوكيل (${bookingId}) إلى ${bookingStatusLabel(newStatus)}`, 'حجوزات B2B')
}

const viewB2BVoucher = (booking) => {
  selectedB2BVoucher.value = booking
  showB2BVoucherModal.value = true
}

const printB2BVoucher = () => {
  window.print()
}

const pendingAgents = computed(() => {
  return b2bStore.registeredAgents.filter(a => a.status === 'pending')
})

const changeInquiryStatus = async (id, newStatus) => {
  report(await bookingStore.updateInquiryStatus(id, newStatus), `تم تحديث حالة الحجز (${id}) إلى ${bookingStatusLabel(newStatus)}`, 'إدارة الحجوزات')
}

const approveAgentHandler = async (agentId, tier, commissionRate) => {
  const result = await b2bStore.updateAgentTier(agentId, tier, commissionRate)
  if (!result.success) {
    notifyStore.notify(result.message, 'error', 5000, 'بوابة الوكلاء B2B')
    return
  }
  notifyStore.notify(`تم اعتماد الوكيل بنجاح وترقيته إلى ${tier} بنسبة ${commissionRate}%`, 'success', 4000, 'بوابة الوكلاء B2B')
}

// B2B Full Admin Management Handlers
const filteredAgents = computed(() => {
  return b2bStore.registeredAgents.filter(a => {
    if (b2bStatusFilter.value !== 'الكل') {
      if (b2bStatusFilter.value === 'approved' && a.status !== 'approved') return false
      if (b2bStatusFilter.value === 'pending' && a.status !== 'pending') return false
      if (b2bStatusFilter.value === 'suspended' && a.status !== 'suspended' && a.status !== 'rejected') return false
    }
    if (b2bSearchQuery.value) {
      const q = b2bSearchQuery.value.toLowerCase()
      const matchName = a.companyName?.toLowerCase().includes(q)
      const matchPerson = a.contactPerson?.toLowerCase().includes(q)
      const matchPhone = a.phone?.includes(q)
      const matchLicense = a.licenseNumber?.toLowerCase().includes(q)
      const matchId = a.id?.toLowerCase().includes(q)
      return matchName || matchPerson || matchPhone || matchLicense || matchId
    }
    return true
  })
})

const openCommissionModal = (agent) => {
  selectedAgentForCommission.value = agent
  tempCommissionRate.value = agent.commissionRate || 15
  showCommissionModal.value = true
}

const saveCommissionRate = async () => {
  if (selectedAgentForCommission.value) {
    const result = await b2bStore.adjustCommissionRate(selectedAgentForCommission.value.id, tempCommissionRate.value)
    if (!result.success) {
      notifyStore.notify(result.message, 'error', 5000, 'التحكم في النسب')
      return
    }
    notifyStore.notify(`تم تحديث النسبة المخصصة لـ (${selectedAgentForCommission.value.companyName}) إلى ${tempCommissionRate.value}% بنجاح`, 'success', 3500, 'التحكم في النسب')
  }
  showCommissionModal.value = false
}

const openWalletModal = (agent) => {
  selectedAgentForWallet.value = agent
  walletActionType.value = 'add'
  walletAmountInput.value = 250
  showWalletModal.value = true
}

const saveWalletBalance = async () => {
  const agent = selectedAgentForWallet.value
  if (!agent) return
  const amount = Number(walletAmountInput.value)
  if (!(amount > 0)) {
    notifyStore.notify('أدخل مبلغاً أكبر من صفر', 'warning', 3500, 'رصيد المحفظة')
    return
  }
  if (!walletReasonInput.value.trim()) {
    notifyStore.notify('سبب الحركة مطلوب لكشف الحساب', 'warning', 3500, 'رصيد المحفظة')
    return
  }
  const result = await b2bStore.adjustWallet(agent.id, {
    type: walletActionType.value === 'add' ? 'credit' : 'debit',
    amount,
    description: walletReasonInput.value.trim()
  })
  if (!result.success) {
    notifyStore.notify(result.message, 'error', 5000, 'رصيد المحفظة')
    return
  }
  notifyStore.notify(`تم تسجيل الحركة. الرصيد الحالي للوكيل (${agent.companyName}): ${result.balance} د.ك`, 'success', 4000, 'رصيد المحفظة')
  walletReasonInput.value = ''
  showWalletModal.value = false
}

const agentDocuments = ref({})

const loadAgentDocuments = async (agent) => {
  const result = await b2bStore.fetchAgentDocuments(agent.id)
  if (!result.success) {
    notifyStore.notify(result.message, 'error', 5000, 'مستندات الوكالة')
    return
  }
  agentDocuments.value = { ...agentDocuments.value, [agent.id]: result.documents }
}

const downloadDocument = async (doc) => {
  const result = await b2bStore.downloadAgentDocument(doc)
  if (!result.success) notifyStore.notify(result.message, 'error', 5000, 'مستندات الوكالة')
}

const pendingTopups = computed(() => b2bStore.topupRequests.filter(r => r.status === 'pending'))

const reviewTopupHandler = async (request, approve) => {
  const result = await b2bStore.reviewTopup(request.id, approve)
  if (!result.success) {
    notifyStore.notify(result.message, 'error', 5000, 'طلبات الشحن')
    return
  }
  notifyStore.notify(
    approve ? `تم اعتماد شحن ${request.amount_kwd} د.ك لـ ${request.company_name} وإضافته لكشف الحساب` : `تم رفض طلب الشحن (${request.transfer_reference})`,
    approve ? 'success' : 'info', 4000, 'طلبات الشحن'
  )
}

watch(activeTab, (tab) => {
  if (tab === 'b2b' && authStore.can('b2b.manage')) b2bStore.fetchTopupRequests({ admin: true, status: 'pending' })
}, { immediate: true })

const changeAgentStatus = async (agentId, status) => {
  const result = await b2bStore.updateAgentStatus(agentId, status)
  notifyStore.notify(result.success ? `تم تحديث حالة الحساب إلى (${agentStatusLabel(status)})` : result.message, result.success ? 'success' : 'error', 3500, 'حالة الحساب')
}

const deleteAgentHandler = (agent) => {
  triggerDeleteConfirm(
    `حذف حساب (${agent.companyName})`,
    `هل أنت متأكد من رغبتك في حذف هذا الحساب نهائياً من النظام؟ لا يمكن التراجع عن هذه الخطوة.`,
    async () => {
      const result = await b2bStore.deleteAgent(agent.id)
      notifyStore.notify(result.success ? `تم حذف حساب (${agent.companyName}) من المنظومة بنجاح` : result.message, result.success ? 'info' : 'error', 4000)
    }
  )
}

// ==========================================
// LUXURY SLIDE-OVER DRAWER ARCHITECTURE
// ==========================================
const activeDrawer = ref(null) // 'destination' | 'offer' | 'blog' | 'review' | 'faq' | 'package' | 'user' | 'pageSeo'
const drawerMode = ref('add') // 'add' | 'edit'
const drawerTargetId = ref(null)
const drawerData = ref({})

const drawerMeta = computed(() => {
  const isEdit = drawerMode.value === 'edit'
  const map = {
    destination: {
      icon: '🌍',
      title: isEdit ? 'تعديل بيانات الوجهة السياحية' : 'إضافة وجهة سياحية جديدة',
      subtitle: 'التحكم في الوجهة المعروضة في الكتالوج والصورة والوصف'
    },
    offer: {
      icon: '🏷️',
      title: isEdit ? 'تعديل بيانات العرض الترويجي' : 'إضافة عرض ترويجي جديد',
      subtitle: 'تحديد الأسعار المخفضة ونسب الخصم والشارات الترويجية'
    },
    blog: {
      icon: '✍️',
      title: isEdit ? 'تعديل المقال السياحي' : 'كتابة ونشر مقال سياحي جديد',
      subtitle: 'مقالات وأدلة سفر محسنة للظهور في محركات البحث'
    },
    review: {
      icon: '⭐',
      title: isEdit ? 'تعديل تقييم العميل' : 'إضافة تقييم عميل جديد',
      subtitle: 'توثيق آراء وتجارب المسافرين في الصفحة الرئيسية'
    },
    faq: {
      icon: '❓',
      title: isEdit ? 'تعديل السؤال الشائع' : 'إضافة سؤال وجواب جديد',
      subtitle: 'إجابات واضحة لاستفسارات المسافرين حول الخدمات'
    },
    package: {
      icon: '📦',
      title: isEdit ? 'تعديل البرنامج السياحي' : 'إضافة برنامج سياحي جديد',
      subtitle: 'تحديد تفاصيل الرحلة، الليالي، والأسعار بالدينار الكويتي'
    },
    user: {
      icon: '👥',
      title: isEdit ? 'تعديل بيانات المستخدم الإداري' : 'إضافة مستخدم إداري جديد',
      subtitle: 'تحديد البريد والدور والصلاحيات ضمن نظام RBAC'
    },
    agent: {
      icon: '💼',
      title: isEdit ? 'تعديل بيانات الوكيل / العميل' : 'إضافة وكيل / عميل سياحي جديد',
      subtitle: 'التحكم في بيانات الشريك، الترخيص، نسبة الخصم المعتمدة ورصيد المحفظة'
    },
    pageSeo: {
      icon: '🌐',
      title: 'تعديل سيو الصفحة المخصص',
      subtitle: 'ضبط عنوان الميتا والوصف والكلمات المفتاحية للفهرسة'
    }
  }
  return map[activeDrawer.value] || { icon: '✨', title: 'إدارة البيانات', subtitle: '' }
})

const closeDrawer = () => {
  activeDrawer.value = null
  drawerTargetId.value = null
  drawerData.value = {}
}

// 0. Agent Drawer
const openAgentDrawer = (agent = null) => {
  if (agent) {
    drawerMode.value = 'edit'
    drawerTargetId.value = agent.id
    drawerData.value = {
      companyName: agent.companyName || '',
      contactPerson: agent.contactPerson || '',
      phone: agent.phone || '',
      email: agent.email || '',
      country: agent.country || 'الكويت',
      city: agent.city || 'مدينة الكويت',
      licenseNumber: agent.licenseNumber || '',
      crNumber: agent.crNumber || '',
      tier: agent.tier || 'Gold Partner',
      commissionRate: agent.commissionRate || 15,
      walletBalanceKWD: agent.walletBalanceKWD || 0,
      status: agent.status || 'approved'
    }
  } else {
    drawerMode.value = 'add'
    drawerTargetId.value = null
    drawerData.value = {
      companyName: '',
      contactPerson: '',
      phone: '+965 ',
      email: '',
      country: 'الكويت',
      city: 'مدينة الكويت',
      licenseNumber: 'TR-KW-' + Math.floor(10000 + Math.random() * 90000),
      crNumber: 'CR-' + Math.floor(100000 + Math.random() * 900000),
      tier: 'Gold Partner',
      commissionRate: 15,
      walletBalanceKWD: 500,
      status: 'approved'
    }
  }
  activeDrawer.value = 'agent'
}

// 1. Destination Drawer
const openDestinationDrawer = (dest = null) => {
  if (dest) {
    drawerMode.value = 'edit'
    drawerTargetId.value = dest.id
    drawerData.value = {
      // Existing English texts: kept when only the Arabic fields are edited (FE-09)
      en: { description: dest.description?.en || '' },
      nameAr: dest.name?.ar || dest.name || '',
      nameEn: dest.name?.en || '',
      countryAr: dest.country?.ar || dest.country || '',
      countryEn: dest.country?.en || '',
      image: dest.image || '',
      descriptionAr: dest.description?.ar || dest.description || '',
      popular: dest.popular || false
    }
  } else {
    drawerMode.value = 'add'
    drawerTargetId.value = null
    drawerData.value = {
      en: {},
      nameAr: '',
      nameEn: '',
      countryAr: 'مصر',
      countryEn: 'Egypt',
      image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
      descriptionAr: 'برامج سياحية متكاملة بأفضل الأسعار بالدينار الكويتي.',
      popular: true
    }
  }
  activeDrawer.value = 'destination'
}

// 2. Offer Drawer
const openOfferDrawer = (off = null) => {
  if (off) {
    drawerMode.value = 'edit'
    drawerTargetId.value = off.id
    drawerData.value = {
      // Existing English texts: kept when only the Arabic fields are edited (FE-09)
      en: { title: off.title?.en || '', badge: off.badge?.en || off.tag?.en || '', description: off.description?.en || '' },
      titleAr: off.title?.ar || off.title || '',
      dealPriceKWD: off.dealPriceKWD || off.offerPriceKWD || 120,
      originalPriceKWD: off.originalPriceKWD || 150,
      discountPercent: off.discountPercent || 20,
      badge: off.badge?.ar || off.badge || off.tag?.ar || off.tag || 'عرض خاص',
      descriptionAr: off.description?.ar || off.description || 'عرض سياحي مميز لفترة محدودة من شركة رسيل للسياحة.',
      image: off.image || 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80'
    }
  } else {
    drawerMode.value = 'add'
    drawerTargetId.value = null
    drawerData.value = {
      en: {},
      titleAr: '',
      dealPriceKWD: 120,
      originalPriceKWD: 160,
      discountPercent: 25,
      badge: 'عرض حصري',
      descriptionAr: 'عرض سياحي استثنائي شامل كافة الخدمات والتفاصيل من رسيل للسياحة.',
      image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1200&q=80'
    }
  }
  activeDrawer.value = 'offer'
}

// 3. Blog Drawer
const openBlogDrawer = (post = null) => {
  if (post) {
    drawerMode.value = 'edit'
    drawerTargetId.value = post.id
    drawerData.value = {
      // Existing English texts: kept when only the Arabic fields are edited (FE-09)
      en: { title: post.title?.en || '', category: post.category?.en || '', excerpt: post.excerpt?.en || post.summary?.en || '', content: post.content?.en || '' },
      titleAr: post.title?.ar || post.title || '',
      category: post.category?.ar || post.category || 'نصائح سفر',
      readTime: post.readTime || '4 دقائق',
      coverImage: post.coverImage || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
      excerpt: post.excerpt?.ar || post.excerpt || '',
      content: post.content?.ar || post.content || ''
    }
  } else {
    drawerMode.value = 'add'
    drawerTargetId.value = null
    drawerData.value = {
      en: {},
      titleAr: '',
      category: 'نصائح سفر',
      readTime: '4 دقائق',
      coverImage: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
      excerpt: 'دليل شامل ومميز للمسافر الكويتي.',
      content: 'اكتشف أفضل النصائح والتجارب الاستثنائية مع شركة رسيل للسياحة...'
    }
  }
  activeDrawer.value = 'blog'
}

// 4. Review Drawer
const openReviewDrawer = (rev = null) => {
  if (rev) {
    drawerMode.value = 'edit'
    drawerTargetId.value = rev.id
    drawerData.value = {
      // Existing English texts: kept when only the Arabic fields are edited (FE-09)
      en: { comment: rev.comment?.en || rev.comment_en || '' },
      name: rev.name || '',
      location: rev.location || 'الكويت',
      trip: rev.trip || 'عطلة عائلية',
      rating: rev.rating || 5,
      comment: rev.comment || '',
      avatar: rev.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'
    }
  } else {
    drawerMode.value = 'add'
    drawerTargetId.value = null
    drawerData.value = {
      en: {},
      name: '',
      location: 'الكويت',
      trip: 'رحلة شرم الشيخ',
      rating: 5,
      comment: 'خدمة راقية وتنظيم استثنائي من رسيل للسياحة.',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'
    }
  }
  activeDrawer.value = 'review'
}

// 5. FAQ Drawer
const openFaqDrawer = (faq = null) => {
  if (faq) {
    drawerMode.value = 'edit'
    drawerTargetId.value = faq.id
    drawerData.value = {
      // Existing English texts: kept when only the Arabic fields are edited (FE-09)
      en: { category: faq.category?.en || '', question: faq.question?.en || '', answer: faq.answer?.en || '' },
      category: faq.category?.ar || faq.category || 'عام',
      question: faq.question?.ar || faq.question || '',
      answer: faq.answer?.ar || faq.answer || ''
    }
  } else {
    drawerMode.value = 'add'
    drawerTargetId.value = null
    drawerData.value = {
      en: {},
      category: 'الحجوزات والدفع',
      question: '',
      answer: ''
    }
  }
  activeDrawer.value = 'faq'
}

// 6. Package Drawer & Comprehensive Package Controls
const packageSubTab = ref('basic')

const autoCalculateCurrencies = () => {
  const kwd = Number(drawerData.value.priceKWD) || 0
  drawerData.value.priceUSD = Math.round(kwd * 3.3)
  drawerData.value.priceEGP = Math.round(kwd * 155)
}

const addGalleryPhoto = () => {
  if (!drawerData.value.newGalleryUrl || !drawerData.value.newGalleryUrl.trim()) return
  if (!Array.isArray(drawerData.value.gallery)) drawerData.value.gallery = []
  drawerData.value.gallery.push(drawerData.value.newGalleryUrl.trim())
  drawerData.value.newGalleryUrl = ''
}

const removeGalleryPhoto = (idx) => {
  if (Array.isArray(drawerData.value.gallery)) {
    drawerData.value.gallery.splice(idx, 1)
  }
}

const addIncludedItem = () => {
  if (!drawerData.value.newIncludedItem || !drawerData.value.newIncludedItem.trim()) return
  if (!Array.isArray(drawerData.value.includedAr)) drawerData.value.includedAr = []
  drawerData.value.includedAr.push(drawerData.value.newIncludedItem.trim())
  drawerData.value.newIncludedItem = ''
}

const removeIncludedItem = (idx) => {
  if (Array.isArray(drawerData.value.includedAr)) {
    drawerData.value.includedAr.splice(idx, 1)
  }
}

const addExcludedItem = () => {
  if (!drawerData.value.newExcludedItem || !drawerData.value.newExcludedItem.trim()) return
  if (!Array.isArray(drawerData.value.excludedAr)) drawerData.value.excludedAr = []
  drawerData.value.excludedAr.push(drawerData.value.newExcludedItem.trim())
  drawerData.value.newExcludedItem = ''
}

const removeExcludedItem = (idx) => {
  if (Array.isArray(drawerData.value.excludedAr)) {
    drawerData.value.excludedAr.splice(idx, 1)
  }
}

const addItineraryDay = () => {
  if (!Array.isArray(drawerData.value.itinerary)) drawerData.value.itinerary = []
  const nextDay = drawerData.value.itinerary.length + 1
  drawerData.value.itinerary.push({
    day: nextDay,
    titleAr: `اليوم ${nextDay}: جولة وأنشطة سياحية`,
    titleEn: `Day ${nextDay}: Tours & Activities`,
    descAr: 'برنامج سياحي مميز وزيارة لأبرز المعالم وقضاء وقت حر ممتع.',
    descEn: 'Full guided excursion to popular sights with leisure time.'
  })
}

const removeItineraryDay = (idx) => {
  if (Array.isArray(drawerData.value.itinerary)) {
    drawerData.value.itinerary.splice(idx, 1)
    drawerData.value.itinerary.forEach((item, i) => {
      item.day = i + 1
    })
  }
}

const openPackageDrawer = (pkg = null) => {
  packageSubTab.value = 'basic'
  if (pkg) {
    drawerMode.value = 'edit'
    drawerTargetId.value = pkg.id

    // Extract included
    let incList = []
    if (Array.isArray(pkg.included?.ar)) incList = [...pkg.included.ar]
    else if (Array.isArray(pkg.included)) incList = [...pkg.included]
    else if (pkg.included && typeof pkg.included === 'object') {
      incList = Array.isArray(pkg.included['ar']) ? [...pkg.included['ar']] : []
    }
    if (incList.length === 0) {
      incList = [
        'إقامة فاخرة تشمل وجبة الإفطار اليومية',
        'استقبال وتوديع خاص VIP من وإلى المطار',
        'مرشد سياحي مرافق ودعم على مدار الساعة 24/7'
      ]
    }

    // Extract excluded
    let excList = []
    if (Array.isArray(pkg.excluded?.ar)) excList = [...pkg.excluded.ar]
    else if (Array.isArray(pkg.excluded)) excList = [...pkg.excluded]
    else if (pkg.excluded && typeof pkg.excluded === 'object') {
      excList = Array.isArray(pkg.excluded['ar']) ? [...pkg.excluded['ar']] : []
    }
    if (excList.length === 0) {
      excList = [
        'تذاكر الطيران الدولي (يمكن طلب إضافتها حسب الرغبة)',
        'المصاريف الشخصية والأنشطة الاختيارية غير المذكورة'
      ]
    }

    // Extract itinerary
    let itinList = []
    if (Array.isArray(pkg.itinerary) && pkg.itinerary.length > 0) {
      itinList = pkg.itinerary.map(item => ({
        day: item.day,
        titleAr: item.title?.ar || (typeof item.title === 'string' ? item.title : `اليوم ${item.day}`),
        titleEn: item.title?.en || `Day ${item.day}`,
        descAr: item.description?.ar || item.desc?.ar || (typeof item.description === 'string' ? item.description : (typeof item.desc === 'string' ? item.desc : '')),
        descEn: item.description?.en || item.desc?.en || ''
      }))
    } else {
      itinList = [
        {
          day: 1,
          titleAr: 'الوصول والاستقبال الفاخر',
          titleEn: 'Arrival & VIP Reception',
          descAr: 'الوصول لمطار الوجهة، استقبال VIP والانتقال للمنتجع واستلام الغرف والراحة.',
          descEn: 'Airport arrival, VIP private transfer, hotel check-in and leisure evening.'
        },
        {
          day: 2,
          titleAr: 'جولة المعالم والأنشطة الرئيسية',
          titleEn: 'City Highlights & Sightseeing',
          descAr: 'جولة سياحية استثنائية لزيارة أهم المعالم السياحية والتقاط أجمل الصور التذكارية.',
          descEn: 'Full guided sightseeing tour of prominent tourist landmarks.'
        }
      ]
    }

    // Extract gallery
    let galList = []
    if (Array.isArray(pkg.gallery)) galList = [...pkg.gallery]
    else if (pkg.coverImage) galList = [pkg.coverImage]

    drawerData.value = {
      // Existing English texts: kept when only the Arabic fields are edited (FE-09)
      en: { included: Array.isArray(pkg.included?.en) ? [...pkg.included.en] : null, excluded: Array.isArray(pkg.excluded?.en) ? [...pkg.excluded.en] : null },
      titleAr: pkg.title?.ar || (typeof pkg.title === 'string' ? pkg.title : ''),
      titleEn: pkg.title?.en || '',
      destination: pkg.destinationName?.ar || (typeof pkg.destinationName === 'string' ? pkg.destinationName : ''),
      destinationEn: pkg.destinationName?.en || '',
      destinationId: pkg.destinationId || 'all',
      durationDays: pkg.durationDays || 5,
      durationNights: pkg.durationNights || Math.max(1, (pkg.durationDays || 5) - 1),
      priceKWD: pkg.priceKWD || 145,
      priceUSD: pkg.priceUSD || Math.round((pkg.priceKWD || 145) * 3.3),
      priceEGP: pkg.priceEGP || Math.round((pkg.priceKWD || 145) * 155),
      b2bDiscountPercent: pkg.b2bDiscountPercent || 15,
      rating: pkg.rating || 5.0,
      reviewsCount: pkg.reviewsCount || 100,
      badgeAr: pkg.badge?.ar || (typeof pkg.badge === 'string' ? pkg.badge : 'الأكثر طلباً'),
      badgeEn: pkg.badge?.en || 'Popular',
      featured: pkg.featured !== undefined ? pkg.featured : true,
      coverImage: pkg.coverImage || 'https://images.unsplash.com/photo-1544885935-98dd03b09034?auto=format&fit=crop&w=1200&q=80',
      gallery: galList,
      newGalleryUrl: '',
      overviewAr: pkg.overview?.ar || (typeof pkg.overview === 'string' ? pkg.overview : ''),
      overviewEn: pkg.overview?.en || '',
      includedAr: incList,
      newIncludedItem: '',
      excludedAr: excList,
      newExcludedItem: '',
      itinerary: itinList
    }
  } else {
    drawerMode.value = 'add'
    drawerTargetId.value = null
    drawerData.value = {
      en: {},
      titleAr: '',
      titleEn: '',
      destination: 'مصر - شرم الشيخ',
      destinationEn: 'Egypt - Sharm El Sheikh',
      destinationId: 'egypt',
      durationDays: 5,
      durationNights: 4,
      priceKWD: 150,
      priceUSD: 495,
      priceEGP: 23250,
      b2bDiscountPercent: 15,
      rating: 5.0,
      reviewsCount: 1,
      badgeAr: 'عرض حصري',
      badgeEn: 'Exclusive',
      featured: true,
      coverImage: 'https://images.unsplash.com/photo-1544885935-98dd03b09034?auto=format&fit=crop&w=1200&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1544885935-98dd03b09034?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=800&q=80'
      ],
      newGalleryUrl: '',
      overviewAr: 'برنامج سياحي فاخر مصمم خصيصاً للمسافر الكويتي والخليجي مع أرقى المنتجعات والخدمات.',
      overviewEn: 'A luxury travel itinerary tailored for Gulf travelers with premium resorts and services.',
      includedAr: [
        'إقامة 4 ليالي في منتجع 5 نجوم شامل الوجبات والمشروبات',
        'استقبال وتوديع خاص VIP من وإلى المطار بسيارات فارهة',
        'جولات وأنشطة سياحية ممتعة مع مرشد محلي خاص',
        'دعم ومتابعة على مدار الساعة 24/7 طوال الرحلة'
      ],
      newIncludedItem: '',
      excludedAr: [
        'تذاكر الطيران الدولي (يمكن إضافتها عند الحجز حسب الرغبة)',
        'المصاريف الشخصية والأنشطة الاختيارية غير المذكورة'
      ],
      newExcludedItem: '',
      itinerary: [
        {
          day: 1,
          titleAr: 'الوصول والاستقبال في الفندق',
          titleEn: 'Arrival & Hotel Check-in',
          descAr: 'الوصول للمطار واستقبال VIP بسيارة خاصة، الانتقال للمنتجع واستلام الغرف وقضاء وقت حر.',
          descEn: 'Airport arrival, VIP private transfer, hotel check-in and free evening.'
        },
        {
          day: 2,
          titleAr: 'جولة المعالم والأنشطة الرئيسية',
          titleEn: 'City Highlights & Sightseeing',
          descAr: 'جولة سياحية ممتعة لزيارة أهم المعالم والاستمتاع بوجبة غداء مميزة في أرقى المطاعم.',
          descEn: 'Full guided tour of prominent attractions with luxury dining.'
        }
      ]
    }
  }
  activeDrawer.value = 'package'
}

// 7. User Drawer
const openUserDrawer = (user = null) => {
  if (user) {
    drawerMode.value = 'edit'
    drawerTargetId.value = user.id
    drawerData.value = {
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      role: user.role || 'booking_agent',
      password: ''
    }
  } else {
    drawerMode.value = 'add'
    drawerTargetId.value = null
    drawerData.value = {
      name: '',
      email: '',
      phone: '+965 ',
      role: 'booking_agent',
      password: ''
    }
  }
  activeDrawer.value = 'user'
}

// 8. Page SEO Drawer
const openPageSeoDrawer = (page) => {
  drawerMode.value = 'edit'
  drawerTargetId.value = page.id
  drawerData.value = {
    id: page.id,
    name: page.name,
    path: page.path,
    title: page.title,
    description: page.description,
    keywords: page.keywords
  }
  activeDrawer.value = 'pageSeo'
}

// Submit Active Drawer Handlers
const submitActiveDrawer = async () => {
  const d = drawerData.value

  if (activeDrawer.value === 'destination') {
    if (!d.nameAr) {
      notifyStore.notify('يرجى كتابة اسم الوجهة السياحية للمتابعة', 'warning', 3500, 'حقل مطلوب')
      return
    }
    if (drawerMode.value === 'edit') {
      const saved = await destStore.updateDestination(drawerTargetId.value, {
        name: { ar: d.nameAr, en: d.nameEn || d.nameAr },
        title: { ar: `استكشف سحر ${d.nameAr}`, en: `Discover ${d.nameEn || d.nameAr}` },
        country: { ar: d.countryAr, en: d.countryEn || d.countryAr },
        image: d.image,
        description: { ar: d.descriptionAr, en: enOr(d, 'description', d.descriptionAr) },
        popular: d.popular
      })
      if (!saved.success) {
        notifyStore.notify(saved.message, 'error', 5000, 'الوجهات السياحية')
        return
      }
      notifyStore.notify(`تم تحديث الوجهة (${d.nameAr}) بنجاح`, 'success', 3500, 'الوجهات السياحية')
    } else {
      const saved = await destStore.addDestination({
        name: { ar: d.nameAr, en: d.nameEn || d.nameAr },
        title: { ar: `استكشف سحر ${d.nameAr}`, en: `Discover ${d.nameEn || d.nameAr}` },
        country: { ar: d.countryAr, en: d.countryEn || d.countryAr },
        image: d.image,
        description: { ar: d.descriptionAr, en: enOr(d, 'description', d.descriptionAr) },
        popular: d.popular
      })
      if (!saved.success) {
        notifyStore.notify(saved.message, 'error', 5000, 'الوجهات السياحية')
        return
      }
      notifyStore.notify(`تمت إضافة الوجهة الجديدة (${d.nameAr}) بنجاح`, 'success', 3500, 'الوجهات السياحية')
    }
  } else if (activeDrawer.value === 'offer') {
    if (!d.titleAr) {
      notifyStore.notify('يرجى كتابة عنوان العرض الترويجي للمتابعة', 'warning', 3500, 'حقل مطلوب')
      return
    }
    if (drawerMode.value === 'edit') {
      const saved = await offersStore.updateOffer(drawerTargetId.value, {
        title: { ar: d.titleAr, en: enOr(d, 'title', d.titleAr) },
        dealPriceKWD: d.dealPriceKWD,
        offerPriceKWD: d.dealPriceKWD,
        originalPriceKWD: d.originalPriceKWD,
        discountPercent: d.discountPercent,
        badge: { ar: d.badge, en: enOr(d, 'badge', d.badge) },
        tag: { ar: d.badge, en: enOr(d, 'badge', d.badge) },
        description: { ar: d.descriptionAr || 'عرض سياحي مميز لفترة محدودة من شركة رسيل للسياحة.', en: enOr(d, 'description', 'Special limited time travel offer from Raseel Travels.') },
        image: d.image
      })
      if (!saved.success) {
        notifyStore.notify(saved.message, 'error', 5000, 'العروض الترويجية')
        return
      }
      notifyStore.notify(`تم تحديث العرض (${d.titleAr}) بنجاح`, 'success', 3500, 'العروض الترويجية')
    } else {
      const saved = await offersStore.addOffer({
        title: { ar: d.titleAr, en: enOr(d, 'title', d.titleAr) },
        dealPriceKWD: d.dealPriceKWD,
        offerPriceKWD: d.dealPriceKWD,
        originalPriceKWD: d.originalPriceKWD,
        discountPercent: d.discountPercent,
        badge: { ar: d.badge, en: enOr(d, 'badge', d.badge) },
        tag: { ar: d.badge, en: enOr(d, 'badge', d.badge) },
        description: { ar: d.descriptionAr || 'عرض سياحي مميز لفترة محدودة من شركة رسيل للسياحة.', en: enOr(d, 'description', 'Special limited time travel offer from Raseel Travels.') },
        image: d.image
      })
      if (!saved.success) {
        notifyStore.notify(saved.message, 'error', 5000, 'العروض الترويجية')
        return
      }
      notifyStore.notify(`تمت إضافة العرض الترويجي الجديد بنجاح`, 'success', 3500, 'العروض الترويجية')
    }
  } else if (activeDrawer.value === 'blog') {
    if (!d.titleAr) {
      notifyStore.notify('يرجى كتابة عنوان المقال السياحي للمتابعة', 'warning', 3500, 'حقل مطلوب')
      return
    }
    if (drawerMode.value === 'edit') {
      const saved = await blogStore.updatePost(drawerTargetId.value, {
        title: { ar: d.titleAr, en: enOr(d, 'title', d.titleAr) },
        category: { ar: d.category, en: enOr(d, 'category', d.category) },
        readTime: d.readTime,
        coverImage: d.coverImage,
        image: d.coverImage,
        excerpt: { ar: d.excerpt, en: enOr(d, 'excerpt', d.excerpt) },
        summary: { ar: d.excerpt, en: enOr(d, 'excerpt', d.excerpt) },
        content: { ar: d.content, en: enOr(d, 'content', d.content) }
      })
      if (!saved.success) {
        notifyStore.notify(saved.message, 'error', 5000, 'المدونة السياحية')
        return
      }
      notifyStore.notify(`تم تحديث المقال بالمدونة بنجاح`, 'success', 3500, 'المدونة السياحية')
    } else {
      const saved = await blogStore.addPost({
        title: { ar: d.titleAr, en: enOr(d, 'title', d.titleAr) },
        category: { ar: d.category, en: enOr(d, 'category', d.category) },
        readTime: d.readTime,
        coverImage: d.coverImage,
        image: d.coverImage,
        excerpt: { ar: d.excerpt, en: enOr(d, 'excerpt', d.excerpt) },
        summary: { ar: d.excerpt, en: enOr(d, 'excerpt', d.excerpt) },
        content: { ar: d.content, en: enOr(d, 'content', d.content) }
      })
      if (!saved.success) {
        notifyStore.notify(saved.message, 'error', 5000, 'المدونة السياحية')
        return
      }
      notifyStore.notify(`تم نشر المقال الجديد بالمدونة بنجاح`, 'success', 3500, 'المدونة السياحية')
    }
  } else if (activeDrawer.value === 'review') {
    if (!d.name) {
      notifyStore.notify('يرجى كتابة اسم العميل للمتابعة', 'warning', 3500, 'حقل مطلوب')
      return
    }
    if (drawerMode.value === 'edit') {
      const saved = await reviewsStore.updateReview(drawerTargetId.value, {
        name: d.name,
        location: d.location,
        trip: d.trip,
        rating: d.rating,
        comment: { ar: d.comment, en: enOr(d, 'comment', d.comment) }
      })
      if (!saved.success) {
        notifyStore.notify(saved.message, 'error', 5000, 'تقييمات العملاء')
        return
      }
      notifyStore.notify(`تم تحديث تقييم العميل بنجاح`, 'success', 3500, 'تقييمات العملاء')
    } else {
      const saved = await reviewsStore.addReview({
        name: d.name,
        location: d.location,
        trip: d.trip,
        rating: d.rating,
        comment: { ar: d.comment, en: enOr(d, 'comment', d.comment) },
        avatar: d.avatar
      })
      if (!saved.success) {
        notifyStore.notify(saved.message, 'error', 5000, 'تقييمات العملاء')
        return
      }
      notifyStore.notify(`تمت إضافة تقييم العميل الجديد بنجاح`, 'success', 3500, 'تقييمات العملاء')
    }
  } else if (activeDrawer.value === 'faq') {
    if (!d.question) {
      notifyStore.notify('يرجى كتابة نص السؤال للمتابعة', 'warning', 3500, 'حقل مطلوب')
      return
    }
    if (drawerMode.value === 'edit') {
      const saved = await faqStore.updateFaq(drawerTargetId.value, {
        category: { ar: d.category, en: enOr(d, 'category', d.category) },
        question: { ar: d.question, en: enOr(d, 'question', d.question) },
        answer: { ar: d.answer, en: enOr(d, 'answer', d.answer) }
      })
      if (!saved.success) {
        notifyStore.notify(saved.message, 'error', 5000, 'الأسئلة الشائعة')
        return
      }
      notifyStore.notify(`تم تحديث السؤال بنجاح`, 'success', 3500, 'الأسئلة الشائعة')
    } else {
      const saved = await faqStore.addFaq({
        category: { ar: d.category, en: enOr(d, 'category', d.category) },
        question: { ar: d.question, en: enOr(d, 'question', d.question) },
        answer: { ar: d.answer, en: enOr(d, 'answer', d.answer) }
      })
      if (!saved.success) {
        notifyStore.notify(saved.message, 'error', 5000, 'الأسئلة الشائعة')
        return
      }
      notifyStore.notify(`تمت إضافة السؤال الجديد بنجاح`, 'success', 3500, 'الأسئلة الشائعة')
    }
  } else if (activeDrawer.value === 'package') {
    if (!d.titleAr) {
      notifyStore.notify('يرجى كتابة عنوان البرنامج السياحي للمتابعة', 'warning', 3500, 'حقل مطلوب')
      return
    }
    const matchedDest = destStore.destinations.find(dst => 
      (dst.name?.ar && (dst.name.ar.includes(d.destination) || d.destination.includes(dst.name.ar))) || 
      (dst.name && typeof dst.name === 'string' && dst.name.includes(d.destination))
    )
    const targetDestId = matchedDest ? matchedDest.id : (d.destination ? d.destination.toLowerCase().replace(/\s+/g, '-') : 'all')

    const daysCount = Number(d.durationDays) || 5
    const nightsCount = Number(d.durationNights) || Math.max(1, daysCount - 1)
    const priceKWD = Number(d.priceKWD) || 150
    const priceUSD = Number(d.priceUSD) || Math.round(priceKWD * 3.3)
    const priceEGP = Number(d.priceEGP) || Math.round(priceKWD * 155)

    const payload = {
      title: { ar: d.titleAr, en: d.titleEn || d.titleAr },
      destinationName: { ar: d.destination, en: d.destinationEn || d.destination },
      destinationId: targetDestId,
      durationDays: daysCount,
      durationNights: nightsCount,
      priceKWD,
      priceUSD,
      priceEGP,
      b2bDiscountPercent: Number(d.b2bDiscountPercent) || 15,
      rating: Number(d.rating) || 5.0,
      reviewsCount: Number(d.reviewsCount) || 1,
      badge: { ar: d.badgeAr || 'مميز', en: d.badgeEn || d.badgeAr || 'Featured' },
      featured: d.featured !== undefined ? d.featured : true,
      coverImage: d.coverImage || 'https://images.unsplash.com/photo-1544885935-98dd03b09034?auto=format&fit=crop&w=1200&q=80',
      gallery: Array.isArray(d.gallery) && d.gallery.length > 0 ? d.gallery : [d.coverImage],
      overview: { ar: d.overviewAr, en: d.overviewEn || d.overviewAr },
      included: {
        ar: Array.isArray(d.includedAr) ? d.includedAr : [],
        en: d.en?.included || (Array.isArray(d.includedAr) ? d.includedAr : [])
      },
      excluded: {
        ar: Array.isArray(d.excludedAr) ? d.excludedAr : [],
        en: d.en?.excluded || (Array.isArray(d.excludedAr) ? d.excludedAr : [])
      },
      itinerary: Array.isArray(d.itinerary) ? d.itinerary.map((item, idx) => ({
        day: item.day || idx + 1,
        title: { ar: item.titleAr, en: item.titleEn || item.titleAr },
        description: { ar: item.descAr, en: item.descEn || item.descAr },
        desc: { ar: item.descAr, en: item.descEn || item.descAr }
      })) : []
    }

    if (drawerMode.value === 'edit') {
      const saved = await packagesStore.updatePackage(drawerTargetId.value, payload)
      if (!saved.success) {
        notifyStore.notify(saved.message, 'error', 5000, 'البرامج السياحية')
        return
      }
      notifyStore.notify(`تم تحديث البرنامج السياحي بكافة تفاصيله بنجاح`, 'success', 3500, 'البرامج السياحية')
    } else {
      const saved = await packagesStore.addPackage(payload)
      if (!saved.success) {
        notifyStore.notify(saved.message, 'error', 5000, 'البرامج السياحية')
        return
      }
      notifyStore.notify(`تم نشر البرنامج السياحي الجديد مع كامل خط السير والمميزات`, 'success', 3500, 'البرامج السياحية')
    }
  } else if (activeDrawer.value === 'user') {
    if (!d.name || !d.email) {
      notifyStore.notify('يرجى إدخال اسم المستخدم والبريد الإلكتروني', 'warning', 3500, 'حقل مطلوب')
      return
    }
    if (drawerMode.value !== 'edit' && !d.password) {
      notifyStore.notify('يرجى إدخال كلمة مرور للحساب الجديد', 'warning', 3500, 'حقل مطلوب')
      return
    }
    const fields = { name: d.name, email: d.email, phone: d.phone, role: d.role, password: d.password }
    const result = drawerMode.value === 'edit'
      ? await authStore.updateUser(drawerTargetId.value, fields)
      : await authStore.addUser(fields)
    if (!result.success) {
      notifyStore.notify(result.message, 'error', 5000, 'نظام المستخدمين RBAC')
      return
    }
    notifyStore.notify(drawerMode.value === 'edit' ? `تم تحديث الحساب (${d.name})` : `تم إنشاء الحساب الإداري (${d.name}) بنجاح`, 'success', 3500, 'نظام المستخدمين RBAC')
  } else if (activeDrawer.value === 'agent') {
    if (!d.companyName || !d.contactPerson) {
      notifyStore.notify('يرجى إدخال اسم الشركة واسم الشخص المسؤول', 'warning', 3500, 'حقل مطلوب')
      return
    }
    if (drawerMode.value === 'edit') {
      const updated = await b2bStore.updateAgent(drawerTargetId.value, {
        companyName: d.companyName,
        contactPerson: d.contactPerson,
        phone: d.phone,
        email: d.email,
        country: d.country,
        city: d.city,
        licenseNumber: d.licenseNumber,
        crNumber: d.crNumber,
        tier: d.tier,
        commissionRate: Number(d.commissionRate) || 15,
        status: d.status
      })
      if (!updated.success) {
        notifyStore.notify(updated.message, 'error', 5000, 'إدارة الوكلاء والعملاء')
        return
      }
      notifyStore.notify(`تم تحديث بيانات الوكيل (${d.companyName}) والنسبة المخصصة له بنجاح`, 'success', 3500, 'إدارة الوكلاء والعملاء')
    } else {
      const created = await b2bStore.addAgent({
        companyName: d.companyName,
        contactPerson: d.contactPerson,
        phone: d.phone,
        email: d.email,
        country: d.country,
        city: d.city,
        licenseNumber: d.licenseNumber,
        crNumber: d.crNumber,
        tier: d.tier,
        commissionRate: Number(d.commissionRate) || 15,
        walletBalanceKWD: Number(d.walletBalanceKWD) || 0,
        status: d.status
      })
      if (!created.success) {
        notifyStore.notify(created.message, 'error', 5000, 'إدارة الوكلاء والعملاء')
        return
      }
      notifyStore.notify(`تمت إضافة الوكيل/العميل الجديد بنجاح وتفعيل حسابه بالمنظومة مع تحديد النسبة`, 'success', 3500, 'إدارة الوكلاء والعملاء')
    }
  } else if (activeDrawer.value === 'pageSeo') {
    const saved = await seoStore.updatePageSeo(drawerTargetId.value, {
      title: d.title,
      description: d.description,
      keywords: d.keywords
    })
    if (!saved.success) {
      notifyStore.notify(saved.message, 'error', 5000, 'محرك الـ SEO')
      return
    }
    notifyStore.notify(`تم تحديث سيو صفحة ${d.name} بنجاح`, 'success', 3500, 'محرك الـ SEO')
  }

  closeDrawer()
}

// ==========================================
// LUXURY CONFIRMATION DIALOG (بدل confirm المتصفح)
// ==========================================
const confirmDialog = ref({
  show: false,
  title: '',
  message: '',
  action: null
})

// Shows the server's answer: success message, or the real error (never a fake "saved").
const report = (result, successMessage, title, type = 'success') => {
  if (result?.success) {
    notifyStore.notify(successMessage, type, 3500, title)
    return true
  }
  notifyStore.notify(result?.message || 'تعذر تنفيذ العملية.', 'error', 5000, title)
  return false
}

const saveRobotsTxt = async () => {
  report(await seoStore.saveRobotsTxt(seoStore.robotsTxt), 'تم حفظ ملف Robots.txt على الخادم', 'ملف الفهرسة')
}

const enOr = (d, key, fallback) => {
  const v = d.en?.[key]
  return typeof v === 'string' && v.trim() !== '' ? v : fallback
}

const triggerDeleteConfirm = (title, message, callback) => {
  confirmDialog.value = {
    show: true,
    title,
    message,
    action: callback
  }
}

const executeConfirmAction = async () => {
  if (confirmDialog.value.action) {
    const result = await confirmDialog.value.action()
    // Callbacks that already notify themselves return nothing
    if (result !== undefined) report(result, 'تم حذف السجل من النظام', 'تأكيد الحذف', 'warning')
  }
  confirmDialog.value.show = false
}

const saveGlobalSeo = async () => {
  report(await seoStore.updateGlobalSeo(seoStore.globalSeo), 'تم حفظ إعدادات محركات البحث العامة للموقع', 'إعدادات الـ SEO')
}

const copySchemaCode = () => {
  navigator.clipboard?.writeText(seoStore.schemaJsonLd)
  notifyStore.notify('تم نسخ كود Schema.org JSON-LD إلى الحافظة بنجاح 📋', 'success', 3500, 'Schema.org')
}
</script>

<style scoped>
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}
.animate-fadeIn {
  animation: fadeIn 0.22s ease-out forwards;
}
</style>
