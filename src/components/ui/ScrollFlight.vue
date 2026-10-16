<template>
  <!-- Reading progress as a flight: a dashed gold route under the header and a small plane that
       travels from the start of the page to the end as the visitor scrolls. Decorative only. -->
  <div v-show="scrollable" class="scroll-flight" aria-hidden="true">
    <div class="sf-route" :style="{ width: progress + '%' }"></div>
    <div class="sf-plane" :style="{ insetInlineStart: `calc(${progress}% - 11px)` }">
      <svg width="22" height="22" viewBox="0 0 24 24" :class="isRtl ? 'sf-rtl' : ''">
        <path d="M3 12.1 L9.5 11 L13.2 4.5 H15 L13.4 11 H19.2 C21.6 11 21.6 13 19.2 13 H13.4 L15 19.5 H13.2 L9.5 13 L3 11.9 Z" fill="#F5AD22" />
        <path d="M3.4 11.6 L1.8 8.2 H3.5 L5.8 11.2 Z M3.4 12.4 L1.8 15.8 H3.5 L5.8 12.8 Z" fill="#F5AD22" />
      </svg>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useLanguageStore } from '../../stores/languageStore'

const langStore = useLanguageStore()
const isRtl = computed(() => langStore.isRtl)
const route = useRoute()

const progress = ref(0)
const scrollable = ref(false)
let frame = 0

const measure = () => {
  frame = 0
  const max = document.documentElement.scrollHeight - window.innerHeight
  scrollable.value = max > 200
  progress.value = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0
}
const onScroll = () => { if (!frame) frame = requestAnimationFrame(measure) }

onMounted(() => {
  measure()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
})
onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
  if (frame) cancelAnimationFrame(frame)
})
// New page: the flight starts again (content height changes after data loads, so re-measure late too)
watch(() => route.fullPath, () => { setTimeout(measure, 50); setTimeout(measure, 1200) })
</script>

<style scoped>
.scroll-flight {
  position: absolute;
  inset-inline: 0;
  bottom: -1px;
  height: 0;
  pointer-events: none;
  z-index: 1;
}
.sf-route {
  position: absolute;
  inset-inline-start: 0;
  top: -1px;
  height: 2px;
  background-image: linear-gradient(to right, #FFC048 50%, transparent 0%);
  background-size: 10px 2px;
  background-repeat: repeat-x;
  transition: width 0.15s linear;
}
[dir="rtl"] .sf-route { background-image: linear-gradient(to left, #FFC048 50%, transparent 0%); }
.sf-plane {
  position: absolute;
  top: -11px;
  width: 22px;
  height: 22px;
  transition: inset-inline-start 0.15s linear;
  filter: drop-shadow(0 2px 3px rgba(15, 23, 42, 0.25));
}
/* The plane always points where the page is heading (towards the inline end) */
.sf-rtl { transform: scaleX(-1); }
@media (prefers-reduced-motion: reduce) {
  .sf-route, .sf-plane { transition: none; }
}
</style>
