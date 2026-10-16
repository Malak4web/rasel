<template>
  <!-- A small plane looping an infinity route inside a box on the open side of a hero photo.
       It never leaves the box: the route is closed and sits within the viewBox margins, and a
       short dotted gold contrail follows it. Decorative only; hidden below lg (it would crowd the text) and under
       reduced motion. -->
  <div class="hero-flight absolute pointer-events-none hidden lg:block" :class="[boxClass, isRtl ? '' : 'is-ltr']" aria-hidden="true">
    <svg class="w-full h-full overflow-visible" viewBox="0 0 640 360" preserveAspectRatio="xMidYMid meet" focusable="false">
      <defs>
        <path :id="routeId" :d="ROUTE" />
      </defs>

      <!-- The whole route, barely there -->
      <path :d="ROUTE" fill="none" stroke="#FFFFFF" stroke-opacity="0.16" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="1 11" />
      <!-- The contrail: a run of gold dots riding just behind the plane (dash pattern + moving offset,
           no mask, so it stays cheap to animate) -->
      <path :d="ROUTE" fill="none" stroke="#FFC048" stroke-width="2.8" stroke-linecap="round" pathLength="1" :stroke-dasharray="TRAIL_DASHES">
        <animate attributeName="stroke-dashoffset" :from="TRAIL_LENGTH" :to="TRAIL_LENGTH - 1" :dur="dur" repeatCount="indefinite" calcMode="linear" />
      </path>

      <g>
        <animateMotion :dur="dur" repeatCount="indefinite" rotate="auto" calcMode="linear">
          <mpath :href="'#' + routeId" />
        </animateMotion>
        <!-- Plane drawn nose-forward along +x, centred on the route -->
        <g transform="translate(-22 -21) scale(1.8)">
          <path d="M3 12.1 L9.5 11 L13.2 4.5 H15 L13.4 11 H19.2 C21.6 11 21.6 13 19.2 13 H13.4 L15 19.5 H13.2 L9.5 13 L3 11.9 Z" fill="#FFFFFF" />
          <path d="M3.4 11.6 L1.8 8.2 H3.5 L5.8 11.2 Z M3.4 12.4 L1.8 15.8 H3.5 L5.8 12.8 Z" fill="#FFFFFF" />
        </g>
      </g>
    </svg>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useLanguageStore } from '../../stores/languageStore'

const props = defineProps({
  // Where the flight box sits inside the hero (logical properties, so it follows RTL/LTR)
  boxClass: { type: String, default: 'top-[14%] end-[2%] w-[30%] h-[50%]' },
  // Seconds per loop
  seconds: { type: Number, default: 16 }
})

const langStore = useLanguageStore()
const isRtl = computed(() => langStore.isRtl)

// Unique ids per instance (several heroes can exist during route transitions)
const id = `hf-${Math.random().toString(36).slice(2, 10)}`
const routeId = `${id}-route`

// Closed infinity route centred in a 640x360 box with room for the plane at every turn
const ROUTE = 'M 320 180 C 390 80, 560 80, 570 180 C 580 280, 390 280, 320 180 C 250 80, 80 80, 70 180 C 60 280, 250 280, 320 180 Z'
const dur = computed(() => `${props.seconds}s`)

// Contrail: 12 dots spread over the last 24% of the loop behind the plane, then a gap for the rest
const TRAIL_LENGTH = 0.24
const TRAIL_DASHES = [...Array(12).fill('0.004 0.016'), '0 0.76'].join(' ')
</script>

<style scoped>
/* In LTR the text sits on the other side; mirror so the loop reads the same way */
.hero-flight.is-ltr svg { transform: scaleX(-1); }
@media (prefers-reduced-motion: reduce) {
  .hero-flight { display: none !important; }
}
</style>
