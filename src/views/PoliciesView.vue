<template>
  <div class="pb-24">
    <PageHero
      image="https://images.unsplash.com/photo-1500835556837-99ac94a94552?auto=format&fit=crop&w=2000&q=80"
      :title="langStore.t({ ar: 'الشروط والأحكام وسياسة الإلغاء والاسترداد', en: 'Terms, Conditions & Refund Policy' })"
      :subtitle="langStore.t({ ar: 'السياسات والشفافية القانونية المعتمدة', en: 'Policies & Legal Terms' })"
      :description="langStore.t({ ar: 'نلتزم في شركة رسيل للسياحة بأعلى معايير النزاهة والوضوح مع جميع عملائنا وشركائنا.', en: 'We adhere to the highest transparency standards with all our travelers and partners.' })"
      :crumb="langStore.t({ ar: 'الشروط والأحكام', en: 'Terms & Conditions' })"
    />

    <div class="wrap pt-8 sm:pt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14">
      <!-- Section list: a row of tabs on small screens, a side table of contents on desktop -->
      <nav class="lg:col-span-3 xl:col-span-3">
        <div class="lg:sticky lg:top-28 flex lg:flex-col gap-2 overflow-x-auto [scrollbar-width:none] -mx-4 px-4 sm:mx-0 sm:px-0 pb-1 lg:pb-0 lg:border-s lg:border-slate-200">
          <button
            v-for="section in sections"
            :key="section.key"
            type="button"
            @click="activeTab = section.key"
            :aria-current="activeTab === section.key ? 'true' : undefined"
            class="shrink-0 flex items-center gap-2.5 px-4 py-2.5 border rounded-xl lg:border-0 lg:border-s-2 lg:-ms-px lg:rounded-none lg:rounded-e-xl text-sm font-bold text-start whitespace-nowrap lg:whitespace-normal transition-colors"
            :class="activeTab === section.key
              ? 'bg-amber-50 border-amber-100 text-amber-700 lg:border-amber-400'
              : 'bg-white border-slate-200 lg:border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'"
          >
            <AppIcon :name="section.icon" :size="17" />
            {{ langStore.t(section.label) }}
          </button>
        </div>
      </nav>

      <!-- Content Sections -->
      <article class="lg:col-span-9 xl:col-span-8 max-w-3xl text-[16px] sm:text-[17px] text-slate-700 leading-[1.9]">
        <!-- Cancellation & Refund Tab -->
        <section v-if="activeTab === 'cancellation'">
          <h2 class="flex items-center gap-3 text-2xl font-extrabold text-slate-900 leading-snug">
            <span class="h-10 w-10 shrink-0 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center"><AppIcon name="refresh" :size="19" /></span>
            <span>{{ langStore.t({ ar: 'سياسة الإلغاء وتعديل المواعيد والاسترداد', en: 'Cancellation & Modification Policy' }) }}</span>
          </h2>
          <div class="mt-6 divide-y divide-slate-200 border-y border-slate-200">
            <p class="py-5">
              {{ langStore.t({
                ar: '1. الإلغاء المبكر (قبل 14 يوماً من موعد السفر): يحق للعميل استرداد كامل المبلغ المدفوع بعد خصم الرسوم الإدارية أو رسوم شركات الطيران غير القابلة للاسترداد إن وجدت.',
                en: '1. Early Cancellation (14+ days before departure): Full refund minus applicable non-refundable airline / administrative fees.'
              }) }}
            </p>
            <p class="py-5">
              {{ langStore.t({
                ar: '2. الإلغاء بين 7 إلى 14 يوماً: يتم تطبيق خصم بنسبة 25% من قيمة البرنامج لتغطية حجوزات الفنادق المسبقة غير المستردة.',
                en: '2. Cancellation within 7 to 14 days: 25% cancellation charge applies covering non-refundable hotel allocations.'
              }) }}
            </p>
            <p class="py-5">
              {{ langStore.t({
                ar: '3. الإلغاء قبل أقل من 7 أيام أو عدم الحضور (No-Show): تطبق رسوم الإلغاء الكاملة للبرنامج نظراً لتثبيت الغرف والانتقالات الخاصة مسبقاً.',
                en: '3. Cancellation within less than 7 days or No-Show: 100% cancellation charge applies.'
              }) }}
            </p>
            <p class="py-5">
              {{ langStore.t({
                ar: '4. تعديل تواريخ السفر: يتاح تعديل التاريخ مجاناً لمرة واحدة بشرط الإخطار قبل موعد الرحلة بـ 10 أيام وبناءً على توافر الفنادق في التواريخ الجديدة.',
                en: '4. Date Rescheduling: One complimentary date modification is allowed with 10 days advance notice, subject to availability.'
              }) }}
            </p>
          </div>
        </section>

        <!-- Terms & Conditions Tab -->
        <section v-if="activeTab === 'terms'">
          <h2 class="flex items-center gap-3 text-2xl font-extrabold text-slate-900 leading-snug">
            <span class="h-10 w-10 shrink-0 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center"><AppIcon name="pen" :size="19" /></span>
            <span>{{ langStore.t({ ar: 'الشروط والأحكام العامة للحجز', en: 'General Terms & Conditions' }) }}</span>
          </h2>
          <div class="mt-6 divide-y divide-slate-200 border-y border-slate-200">
            <p class="py-5">
              {{ langStore.t({
                ar: '1. صلاحية الجواز والتأشيرات: تقع مسؤولية التأكد من سريان مفعول جواز السفر (صلاحية 6 أشهر على الأقل) واستيفاء شروط التأشيرات على المسافر، مع استعداد فريق رسيل للمساعدة الكاملة.',
                en: '1. Passport & Visa Validity: Travelers are responsible for possessing a valid passport (minimum 6 months) and applicable visas, with full assistance provided by our team.'
              }) }}
            </p>
            <p class="py-5">
              {{ langStore.t({
                ar: '2. دقة بيانات الحجز: يلتزم العميل بتزويدنا بأسماء المسافرين وتواريخ الميلاد ومطابقتها التامة لجوازات السفر.',
                en: '2. Passenger Details: Travelers must provide names and birthdates matching exactly with official passport documents.'
              }) }}
            </p>
            <p class="py-5">
              {{ langStore.t({
                ar: '3. التزامات الوكلاء B2B: يلتزم الوكيل الشريك بسداد الفواتير المستحقة قبل المواعيد النهائية لتثبيت الغرف والمقاعد لعملائه.',
                en: '3. B2B Partner Terms: Registered agencies must settle payment vouchers prior to hotel allotment deadlines.'
              }) }}
            </p>
          </div>
        </section>

        <!-- Privacy Tab -->
        <section v-if="activeTab === 'privacy'">
          <h2 class="flex items-center gap-3 text-2xl font-extrabold text-slate-900 leading-snug">
            <span class="h-10 w-10 shrink-0 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center"><AppIcon name="lock" :size="19" /></span>
            <span>{{ langStore.t({ ar: 'سياسة الخصوصية وسرية البيانات', en: 'Privacy & Security Policy' }) }}</span>
          </h2>
          <div class="mt-6 divide-y divide-slate-200 border-y border-slate-200">
            <p class="py-5">
              {{ langStore.t({
                ar: 'نحن في شركة رسيل نولي أقصى درجات الأهمية لسرية بيانات عملائنا. لا يتم مشاركة أو بيع أي معلومات شخصية أو أرقام هواتف أو وثائق سفر لأي طرف ثالث خارج نطاق إصدار الحجوزات الرسمية للفنادق والطيران.',
                en: 'We respect client privacy rigorously. No personal contact information or passport details are shared with third parties other than necessary for airline/hotel reservation issuance.'
              }) }}
            </p>
            <p class="py-5">
              {{ langStore.t({
                ar: 'كافة المعاملات وعمليات السداد مشفرة بأحدث بروتوكولات الأمان SSL 256-bit المتوافقة مع المعايير المصرفية العالمية.',
                en: 'All transactions and data transmissions are safeguarded by 256-bit SSL encryption adhering to international banking security standards.'
              }) }}
            </p>
          </div>
        </section>
      </article>
    </div>
  </div>
</template>

<script setup>
import PageHero from '../components/ui/PageHero.vue'
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useLanguageStore } from '../stores/languageStore'

const route = useRoute()
const langStore = useLanguageStore()
const validTabs = ['cancellation', 'terms', 'privacy']
const resolveTab = (t) => (validTabs.includes(t) ? t : 'cancellation')
const activeTab = ref(resolveTab(route.query.tab))

watch(() => route.query.tab, (nextTab) => {
  if (nextTab) activeTab.value = resolveTab(nextTab)
})

// The three policy sections (labels unchanged from the former tab buttons)
const sections = [
  { key: 'cancellation', icon: 'refresh', label: { ar: 'سياسة الإلغاء والاسترداد', en: 'Cancellation & Refund' } },
  { key: 'terms', icon: 'pen', label: { ar: 'الشروط والأحكام العامة', en: 'Terms & Conditions' } },
  { key: 'privacy', icon: 'lock', label: { ar: 'سياسة الخصوصية وأمان البيانات', en: 'Privacy & Data Protection' } }
]
</script>
