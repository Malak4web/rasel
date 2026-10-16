<template>
  <!-- Inner-page header: full-width photograph under a navy shade, breadcrumb, title, subtitle -->
  <section class="relative overflow-hidden bg-slate-900 text-white">
    <img
      :src="image"
      alt=""
      class="absolute inset-0 w-full h-full object-cover ken-burns"
      fetchpriority="high"
    />
    <div class="absolute inset-0 page-hero-shade" aria-hidden="true"></div>
    <HeroFlight box-class="top-[12%] end-[2%] w-[30%] h-[56%]" :seconds="18" />

    <div class="wrap relative pt-10 pb-12 sm:py-20 lg:py-24 min-h-[260px] sm:min-h-[360px] flex flex-col justify-end">
      <nav class="flex items-center gap-2 text-[13px] text-white/75" :aria-label="langStore.t({ ar: 'مسار الصفحة', en: 'Breadcrumb' })">
        <router-link to="/" class="hover:text-gold transition-colors">{{ langStore.t({ ar: 'الرئيسية', en: 'Home' }) }}</router-link>
        <AppIcon name="chevron" :size="14" flip class="text-white/50" />
        <span class="text-white font-bold" aria-current="page">{{ crumb || title }}</span>
      </nav>

      <h1 class="mt-3 sm:mt-4 max-w-4xl text-[1.75rem] sm:text-4xl lg:text-5xl font-extrabold leading-tight page-hero-in">{{ title }}</h1>
      <p v-if="subtitle" class="mt-2 text-gold font-bold text-base sm:text-lg page-hero-in">{{ subtitle }}</p>
      <p v-if="description" class="mt-4 max-w-2xl text-[15px] sm:text-base leading-relaxed text-white/85 page-hero-in">{{ description }}</p>
      <div v-if="$slots.default" class="mt-6 page-hero-in">
        <slot />
      </div>
    </div>
  </section>
</template>

<script setup>
import { useLanguageStore } from '../../stores/languageStore'
import HeroFlight from './HeroFlight.vue'

defineProps({
  image: { type: String, required: true },
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  description: { type: String, default: '' },
  // Short breadcrumb label when the title is long
  crumb: { type: String, default: '' }
})

const langStore = useLanguageStore()
</script>

<style scoped>
/* Navy shade: strongest under the text (bottom/start), lighter towards the top so the photo shows */
.page-hero-shade {
  background:
    linear-gradient(to top, rgba(15, 23, 42, 0.9) 0%, rgba(15, 23, 42, 0.55) 55%, rgba(15, 23, 42, 0.3) 100%),
    linear-gradient(to left, rgba(15, 23, 42, 0.45) 0%, rgba(15, 23, 42, 0) 70%);
}
:global([dir="ltr"] .page-hero-shade) {
  background:
    linear-gradient(to top, rgba(15, 23, 42, 0.9) 0%, rgba(15, 23, 42, 0.55) 55%, rgba(15, 23, 42, 0.3) 100%),
    linear-gradient(to right, rgba(15, 23, 42, 0.45) 0%, rgba(15, 23, 42, 0) 70%);
}
.page-hero-in { animation: pageHeroIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) both; }
@keyframes pageHeroIn {
  from { opacity: 0; transform: translateY(14px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
