<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
    <!-- Page Header Banner with High-Res Travel Photography -->
    <div class="relative rounded-3xl overflow-hidden py-16 px-6 sm:px-12 text-center shadow-xl border border-slate-800">
      <div class="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=2000&q=85"
          alt="Kuwait Skyline & World Gateway"
          class="w-full h-full object-cover object-center"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/65 to-slate-950/40"></div>
      </div>

      <div class="relative z-10 max-w-3xl mx-auto space-y-4">
        <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400 text-slate-950 text-xs font-black shadow-lg">
          🇰🇼 {{ langStore.t({ ar: 'عن شركة رسيل للسياحة والسفر', en: 'About Raseel Travels' }) }}
        </div>
        <h1 class="text-4xl sm:text-5xl font-black text-white tracking-tight drop-shadow-md">
          {{ langStore.t({ ar: 'بوابتك الموثوقة من الكويت إلى العالم', en: 'Your Trusted Gateway from Kuwait to the World' }) }}
        </h1>
        <p class="text-sm sm:text-base text-slate-200 font-medium max-w-2xl mx-auto leading-relaxed drop-shadow-sm">
          {{ langStore.t({
            ar: 'منذ انطلاقتنا في دولة الكويت، وضعنا هدفاً أساسياً: أن نحوّل السفر من مجرد رحلة عادية إلى تجربة استثنائية محفورة في الذاكرة بأرقى معايير الضيافة والشفافية.',
            en: 'Since our establishment in Kuwait, our mission has been to turn travel into an unforgettable journey shaped by luxury hospitality and absolute transparency.'
          }) }}
        </p>
      </div>
    </div>

    <!-- Company Story & Vision Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
      <div class="space-y-6">
        <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900">
          {{ langStore.t({ ar: 'قصتنا: السفر ليس مجرد تذكرة.. بل رعاية متكاملة', en: 'Our Story: Travel is More Than Just a Ticket' }) }}
        </h2>
        <p class="text-sm text-slate-600 leading-relaxed font-medium">
          {{ langStore.t({
            ar: 'تأسست شركة رسيل لتسد الفجوة في سوق السياحة والسفر الخليجي بين العروض التقليدية والتجربة الحقيقية التي ينشدها المسافر. نحن لا نبيع مجرد تذاكر وفنادق؛ بل نصمم برامج متكاملة تبدأ من لحظة استشارتك لنا، وتستمر بدعم ومرافقة مستمرة 24/7 طوال فترة إقامتك حتى عودتك إلى منزلك بسلام.',
            en: 'Raseel Travels was founded to bridge the gap between ordinary travel packages and the true tailored experiences modern Gulf travelers seek. We provide integrated solutions starting from personalized consultation to 24/7 in-destination support.'
          }) }}
        </p>

        <div class="grid grid-cols-2 gap-4 pt-2">
          <div class="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <div class="text-3xl font-black text-amber-600 font-display">200K+</div>
            <div class="text-xs text-slate-600 mt-1 font-bold">{{ langStore.t({ ar: 'مسافر حظي بخدماتنا', en: 'Delighted Travelers' }) }}</div>
          </div>
          <div class="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <div class="text-3xl font-black text-amber-600 font-display">25+</div>
            <div class="text-xs text-slate-600 mt-1 font-bold">{{ langStore.t({ ar: 'سنة من الخبرة التراكمية', en: 'Years Experience' }) }}</div>
          </div>
        </div>
      </div>

      <div class="relative">
        <div class="relative rounded-3xl overflow-hidden border border-slate-200 shadow-xl">
          <img
            src="https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=1000&q=80"
            alt="Raseel Travels Story"
            class="w-full h-96 object-cover"
          />
        </div>
        <div class="absolute -bottom-6 -right-6 rtl:-left-6 rtl:right-auto p-4 rounded-2xl bg-white border border-amber-300 shadow-xl max-w-xs">
          <div class="text-xs font-bold text-amber-700">🛡️ {{ langStore.t({ ar: 'ترخيص سياحي رسمي', en: 'Official Tourism License' }) }}</div>
          <div class="text-[11px] text-slate-600 mt-1 font-medium">{{ langStore.t({ ar: 'مرخصة ومعتمدة من الهيئات الرسمية بدولة الكويت', en: 'Officially certified travel & tourism agency in Kuwait' }) }}</div>
        </div>
      </div>
    </div>

    <!-- Vision & Mission -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div class="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
        <div class="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center text-2xl">
          👁️
        </div>
        <h3 class="text-xl font-bold text-slate-900">{{ langStore.t({ ar: 'رؤيتنا', en: 'Our Vision' }) }}</h3>
        <p class="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
          {{ langStore.t({
            ar: 'أن نكون الخيار الأول والأكثر موثوقية لكل مسافر ووكيل سياحي في الكويت ومنطقة الخليج العربي، من خلال تقديم أعلى معايير الجودة والحلول الرقمية المتطورة للحجز وإدارة الرحلات.',
            en: 'To be the first and most trusted travel agency for travelers and tourism partners in Kuwait and the GCC, driven by high standards and innovative booking technology.'
          }) }}
        </p>
      </div>

      <div class="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
        <div class="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center text-2xl">
          🎯
        </div>
        <h3 class="text-xl font-bold text-slate-900">{{ langStore.t({ ar: 'رسالتنا', en: 'Our Mission' }) }}</h3>
        <p class="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
          {{ langStore.t({
            ar: 'توفير رحلات سياحية متكاملة تتسم بالشفافية والراحة وتناسب جميع أفراد الأسرة، ودعم شركائنا في قطاع السفر والـ B2B بأسعار تنافسية وتقنيات حجز فورية تسهل نمو أعمالهم.',
            en: 'Deliver seamless, transparent travel itineraries for individuals and families, while empowering B2B travel partners with competitive rates and instant booking technology.'
          }) }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useLanguageStore } from '../stores/languageStore'

const langStore = useLanguageStore()
</script>
