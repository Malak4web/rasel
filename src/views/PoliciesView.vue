<template>
  <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
    <!-- Page Header Banner with High-Res Travel Photography -->
    <div class="relative rounded-3xl overflow-hidden py-16 px-6 sm:px-12 text-center shadow-xl border border-slate-800">
      <div class="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=2000&q=85"
          alt="Policies and Trust"
          class="w-full h-full object-cover object-center"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/65 to-slate-950/40"></div>
      </div>

      <div class="relative z-10 max-w-3xl mx-auto space-y-4">
        <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400 text-slate-950 text-xs font-black shadow-lg">
          ⚖️ {{ langStore.t({ ar: 'السياسات والشفافية القانونية المعتمدة', en: 'Policies & Legal Terms' }) }}
        </div>
        <h1 class="text-3xl sm:text-5xl font-black text-white tracking-tight drop-shadow-md">
          {{ langStore.t({ ar: 'الشروط والأحكام وسياسة الإلغاء والاسترداد', en: 'Terms, Conditions & Refund Policy' }) }}
        </h1>
        <p class="text-sm sm:text-base text-slate-200 font-medium max-w-2xl mx-auto leading-relaxed drop-shadow-sm">
          {{ langStore.t({
            ar: 'نلتزم في شركة رسيل للسياحة بأعلى معايير النزاهة والوضوح مع جميع عملائنا وشركائنا.',
            en: 'We adhere to the highest transparency standards with all our travelers and partners.'
          }) }}
        </p>
      </div>
    </div>

    <!-- Tabs for Policies -->
    <div class="flex flex-wrap items-center justify-center gap-2 border-b border-slate-200 pb-4 text-xs font-bold">
      <button
        @click="activeTab = 'cancellation'"
        class="px-4 py-2.5 rounded-xl transition-all"
        :class="activeTab === 'cancellation' ? 'bg-amber-400 text-slate-950 font-black shadow-sm' : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'"
      >
        {{ langStore.t({ ar: 'سياسة الإلغاء والاسترداد', en: 'Cancellation & Refund' }) }}
      </button>
      <button
        @click="activeTab = 'terms'"
        class="px-4 py-2.5 rounded-xl transition-all"
        :class="activeTab === 'terms' ? 'bg-amber-400 text-slate-950 font-black shadow-sm' : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'"
      >
        {{ langStore.t({ ar: 'الشروط والأحكام العامة', en: 'Terms & Conditions' }) }}
      </button>
      <button
        @click="activeTab = 'privacy'"
        class="px-4 py-2.5 rounded-xl transition-all"
        :class="activeTab === 'privacy' ? 'bg-amber-400 text-slate-950 font-black shadow-sm' : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'"
      >
        {{ langStore.t({ ar: 'سياسة الخصوصية وأمان البيانات', en: 'Privacy & Data Protection' }) }}
      </button>
    </div>

    <!-- Content Sections -->
    <div class="bg-white p-8 sm:p-12 rounded-3xl border border-slate-200 shadow-sm space-y-6 text-sm text-slate-700 leading-relaxed font-medium">
      <!-- Cancellation & Refund Tab -->
      <div v-if="activeTab === 'cancellation'" class="space-y-6">
        <h2 class="text-xl font-bold text-slate-900 flex items-center gap-2">
          <span>🔄</span>
          <span>{{ langStore.t({ ar: 'سياسة الإلغاء وتعديل المواعيد والاسترداد', en: 'Cancellation & Modification Policy' }) }}</span>
        </h2>
        <div class="space-y-4 text-xs sm:text-sm">
          <p>
            {{ langStore.t({
              ar: '1. الإلغاء المبكر (قبل 14 يوماً من موعد السفر): يحق للعميل استرداد كامل المبلغ المدفوع بعد خصم الرسوم الإدارية أو رسوم شركات الطيران غير القابلة للاسترداد إن وجدت.',
              en: '1. Early Cancellation (14+ days before departure): Full refund minus applicable non-refundable airline / administrative fees.'
            }) }}
          </p>
          <p>
            {{ langStore.t({
              ar: '2. الإلغاء بين 7 إلى 14 يوماً: يتم تطبيق خصم بنسبة 25% من قيمة البرنامج لتغطية حجوزات الفنادق المسبقة غير المستردة.',
              en: '2. Cancellation within 7 to 14 days: 25% cancellation charge applies covering non-refundable hotel allocations.'
            }) }}
          </p>
          <p>
            {{ langStore.t({
              ar: '3. الإلغاء قبل أقل من 7 أيام أو عدم الحضور (No-Show): تطبق رسوم الإلغاء الكاملة للبرنامج نظراً لتثبيت الغرف والانتقالات الخاصة مسبقاً.',
              en: '3. Cancellation within less than 7 days or No-Show: 100% cancellation charge applies.'
            }) }}
          </p>
          <p>
            {{ langStore.t({
              ar: '4. تعديل تواريخ السفر: يتاح تعديل التاريخ مجاناً لمرة واحدة بشرط الإخطار قبل موعد الرحلة بـ 10 أيام وبناءً على توافر الفنادق في التواريخ الجديدة.',
              en: '4. Date Rescheduling: One complimentary date modification is allowed with 10 days advance notice, subject to availability.'
            }) }}
          </p>
        </div>
      </div>

      <!-- Terms & Conditions Tab -->
      <div v-if="activeTab === 'terms'" class="space-y-6">
        <h2 class="text-xl font-bold text-slate-900 flex items-center gap-2">
          <span>📜</span>
          <span>{{ langStore.t({ ar: 'الشروط والأحكام العامة للحجز', en: 'General Terms & Conditions' }) }}</span>
        </h2>
        <div class="space-y-4 text-xs sm:text-sm">
          <p>
            {{ langStore.t({
              ar: '1. صلاحية الجواز والتأشيرات: تقع مسؤولية التأكد من سريان مفعول جواز السفر (صلاحية 6 أشهر على الأقل) واستيفاء شروط التأشيرات على المسافر، مع استعداد فريق رسيل للمساعدة الكاملة.',
              en: '1. Passport & Visa Validity: Travelers are responsible for possessing a valid passport (minimum 6 months) and applicable visas, with full assistance provided by our team.'
            }) }}
          </p>
          <p>
            {{ langStore.t({
              ar: '2. دقة بيانات الحجز: يلتزم العميل بتزويدنا بأسماء المسافرين وتواريخ الميلاد ومطابقتها التامة لجوازات السفر.',
              en: '2. Passenger Details: Travelers must provide names and birthdates matching exactly with official passport documents.'
            }) }}
          </p>
          <p>
            {{ langStore.t({
              ar: '3. التزامات الوكلاء B2B: يلتزم الوكيل الشريك بسداد الفواتير المستحقة قبل المواعيد النهائية لتثبيت الغرف والمقاعد لعملائه.',
              en: '3. B2B Partner Terms: Registered agencies must settle payment vouchers prior to hotel allotment deadlines.'
            }) }}
          </p>
        </div>
      </div>

      <!-- Privacy Tab -->
      <div v-if="activeTab === 'privacy'" class="space-y-6">
        <h2 class="text-xl font-bold text-slate-900 flex items-center gap-2">
          <span>🔒</span>
          <span>{{ langStore.t({ ar: 'سياسة الخصوصية وسرية البيانات', en: 'Privacy & Security Policy' }) }}</span>
        </h2>
        <div class="space-y-4 text-xs sm:text-sm">
          <p>
            {{ langStore.t({
              ar: 'نحن في شركة رسيل نولي أقصى درجات الأهمية لسرية بيانات عملائنا. لا يتم مشاركة أو بيع أي معلومات شخصية أو أرقام هواتف أو وثائق سفر لأي طرف ثالث خارج نطاق إصدار الحجوزات الرسمية للفنادق والطيران.',
              en: 'We respect client privacy rigorously. No personal contact information or passport details are shared with third parties other than necessary for airline/hotel reservation issuance.'
            }) }}
          </p>
          <p>
            {{ langStore.t({
              ar: 'كافة المعاملات وعمليات السداد مشفرة بأحدث بروتوكولات الأمان SSL 256-bit المتوافقة مع المعايير المصرفية العالمية.',
              en: 'All transactions and data transmissions are safeguarded by 256-bit SSL encryption adhering to international banking security standards.'
            }) }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useLanguageStore } from '../stores/languageStore'

const langStore = useLanguageStore()
const activeTab = ref('cancellation')
</script>
