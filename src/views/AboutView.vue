<template>
  <div class="pb-24">
    <!-- Page header: title beside a hero photograph -->
    <section class="bg-slate-50 border-b border-slate-200">
      <div class="wrap py-10 sm:py-14 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14 items-center">
        <div class="max-w-2xl">
          <h1 class="text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
            {{ langStore.t({ ar: 'بوابتك الموثوقة من الكويت إلى العالم', en: 'Your Trusted Gateway from Kuwait to the World' }) }}
          </h1>
          <p class="mt-1.5 text-slate-500">{{ langStore.t({ ar: 'عن شركة رسيل للسياحة والسفر', en: 'About Raseel Travels' }) }}</p>
          <p class="mt-5 text-[15px] sm:text-base text-slate-600 leading-relaxed">
            {{ langStore.t({
              ar: 'منذ انطلاقتنا في دولة الكويت، وضعنا هدفاً أساسياً: أن نحوّل السفر من مجرد رحلة عادية إلى تجربة استثنائية محفورة في الذاكرة بأرقى معايير الضيافة والشفافية.',
              en: 'Since our establishment in Kuwait, our mission has been to turn travel into an unforgettable journey shaped by luxury hospitality and absolute transparency.'
            }) }}
          </p>
        </div>
        <div class="relative h-60 sm:h-72 2xl:h-80 rounded-3xl overflow-hidden bg-slate-200">
          <img
            src="https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=2000&q=85"
            alt="Kuwait Skyline & World Gateway"
            class="absolute inset-0 w-full h-full object-cover ken-burns"
            fetchpriority="high"
          />
        </div>
      </div>
    </section>

    <!-- Company story -->
    <section class="wrap pt-16 sm:pt-20">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
        <div v-reveal class="max-w-2xl">
          <h2 class="text-2xl sm:text-[2rem] font-extrabold leading-tight text-slate-900">
            {{ langStore.t({ ar: 'قصتنا: السفر ليس مجرد تذكرة.. بل رعاية متكاملة', en: 'Our Story: Travel is More Than Just a Ticket' }) }}
          </h2>
          <p class="mt-5 text-[15px] sm:text-base text-slate-600 leading-[1.9]">
            {{ langStore.t({
              ar: 'تأسست شركة رسيل لتسد الفجوة في سوق السياحة والسفر الخليجي بين العروض التقليدية والتجربة الحقيقية التي ينشدها المسافر. نحن لا نبيع مجرد تذاكر وفنادق؛ بل نصمم برامج متكاملة تبدأ من لحظة استشارتك لنا، وتستمر بدعم ومرافقة مستمرة 24/7 طوال فترة إقامتك حتى عودتك إلى منزلك بسلام.',
              en: 'Raseel Travels was founded to bridge the gap between ordinary travel packages and the true tailored experiences modern Gulf travelers seek. We provide integrated solutions starting from personalized consultation to 24/7 in-destination support.'
            }) }}
          </p>

          <dl class="mt-8 grid grid-cols-2 border-t border-slate-200">
            <div class="pt-5 pe-6 flex flex-col-reverse">
              <dt class="mt-1 text-sm text-slate-500">{{ langStore.t({ ar: 'مسافر حظي بخدماتنا', en: 'Delighted Travelers' }) }}</dt>
              <dd class="text-3xl sm:text-4xl font-extrabold text-slate-900 tabular"><span dir="ltr">200K+</span></dd>
            </div>
            <div class="pt-5 ps-6 border-s border-slate-200 flex flex-col-reverse">
              <dt class="mt-1 text-sm text-slate-500">{{ langStore.t({ ar: 'سنة من الخبرة التراكمية', en: 'Years Experience' }) }}</dt>
              <dd class="text-3xl sm:text-4xl font-extrabold text-slate-900 tabular"><span dir="ltr">25+</span></dd>
            </div>
          </dl>
        </div>

        <div v-reveal="1" class="relative pb-8">
          <div class="relative rounded-3xl overflow-hidden bg-slate-200">
            <img
              src="https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=1000&q=80"
              alt="Raseel Travels Story"
              loading="lazy"
              class="w-full h-80 sm:h-96 2xl:h-[28rem] object-cover"
            />
          </div>
          <div class="absolute bottom-0 start-4 sm:start-6 flex items-start gap-3 p-4 rounded-2xl bg-white border border-slate-200 shadow-lift max-w-xs">
            <span class="h-10 w-10 shrink-0 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <AppIcon name="shield" :size="20" />
            </span>
            <div>
              <div class="text-sm font-bold text-slate-900">{{ langStore.t({ ar: 'ترخيص سياحي رسمي', en: 'Official Tourism License' }) }}</div>
              <div class="text-[13px] text-slate-500 mt-0.5 leading-snug">{{ langStore.t({ ar: 'مرخصة ومعتمدة من الهيئات الرسمية بدولة الكويت', en: 'Officially certified travel & tourism agency in Kuwait' }) }}</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Vision & Mission: the page's one feature band -->
    <section class="wrap pt-20 sm:pt-24">
      <div v-reveal class="aurora rounded-3xl bg-amber-50 border border-amber-100 grid grid-cols-1 md:grid-cols-2" style="--aurora-opacity: 0.4">
        <div class="p-8 sm:p-12">
          <span class="h-11 w-11 rounded-xl bg-white text-amber-600 flex items-center justify-center border border-amber-100">
            <AppIcon name="eye" :size="21" />
          </span>
          <h3 class="mt-5 text-xl sm:text-2xl font-extrabold text-slate-900">{{ langStore.t({ ar: 'رؤيتنا', en: 'Our Vision' }) }}</h3>
          <p class="mt-3 text-[15px] text-slate-600 leading-relaxed max-w-xl">
            {{ langStore.t({
              ar: 'أن نكون الخيار الأول والأكثر موثوقية لكل مسافر ووكيل سياحي في الكويت ومنطقة الخليج العربي، من خلال تقديم أعلى معايير الجودة والحلول الرقمية المتطورة للحجز وإدارة الرحلات.',
              en: 'To be the first and most trusted travel agency for travelers and tourism partners in Kuwait and the GCC, driven by high standards and innovative booking technology.'
            }) }}
          </p>
        </div>

        <div class="p-8 sm:p-12 border-t md:border-t-0 md:border-s border-amber-100">
          <span class="h-11 w-11 rounded-xl bg-white text-amber-600 flex items-center justify-center border border-amber-100">
            <AppIcon name="globe" :size="21" />
          </span>
          <h3 class="mt-5 text-xl sm:text-2xl font-extrabold text-slate-900">{{ langStore.t({ ar: 'رسالتنا', en: 'Our Mission' }) }}</h3>
          <p class="mt-3 text-[15px] text-slate-600 leading-relaxed max-w-xl">
            {{ langStore.t({
              ar: 'توفير رحلات سياحية متكاملة تتسم بالشفافية والراحة وتناسب جميع أفراد الأسرة، ودعم شركائنا في قطاع السفر والـ B2B بأسعار تنافسية وتقنيات حجز فورية تسهل نمو أعمالهم.',
              en: 'Deliver seamless, transparent travel itineraries for individuals and families, while empowering B2B travel partners with competitive rates and instant booking technology.'
            }) }}
          </p>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { useLanguageStore } from '../stores/languageStore'

const langStore = useLanguageStore()
</script>
