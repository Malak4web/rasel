<template>
  <!-- A small plane crossing the open side of a hero photo along a curved route, drawing a dashed
       gold contrail as it goes; it rests a few seconds between flights. Decorative only. -->
  <svg
    class="hero-flight absolute inset-0 w-full h-full pointer-events-none"
    :class="isRtl ? '' : 'is-ltr'"
    viewBox="0 0 1600 640"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <path :id="routeId" :d="route" />
      <mask :id="maskId" maskUnits="userSpaceOnUse">
        <!-- The trail is revealed behind the plane, then fades before the next flight -->
        <path :d="route" fill="none" stroke="#fff" stroke-width="10" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1">
          <animate attributeName="stroke-dashoffset" values="1;0;0" :keyTimes="keyTimes" :dur="dur" repeatCount="indefinite" calcMode="linear" />
        </path>
      </mask>
    </defs>

    <g :mask="'url(#' + maskId + ')'">
      <path :d="route" fill="none" stroke="#FFC048" stroke-opacity="0.85" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="2 13">
        <animate attributeName="stroke-opacity" values="0.85;0.85;0" keyTimes="0;0.72;1" :dur="dur" repeatCount="indefinite" />
      </path>
    </g>

    <g>
      <animateMotion :dur="dur" repeatCount="indefinite" rotate="auto" keyPoints="0;1;1" :keyTimes="keyTimes" calcMode="linear">
        <mpath :href="'#' + routeId" />
      </animateMotion>
      <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.06;0.62;0.68;1" :dur="dur" repeatCount="indefinite" />
      <!-- Plane drawn nose-forward along +x, centred on the route -->
      <g transform="translate(-26 -24) scale(2.1)">
        <path d="M3 12.1 L9.5 11 L13.2 4.5 H15 L13.4 11 H19.2 C21.6 11 21.6 13 19.2 13 H13.4 L15 19.5 H13.2 L9.5 13 L3 11.9 Z" fill="#FFFFFF" />
        <path d="M3.4 11.6 L1.8 8.2 H3.5 L5.8 11.2 Z M3.4 12.4 L1.8 15.8 H3.5 L5.8 12.8 Z" fill="#FFFFFF" />
        <path d="M17.6 11.5 h1.2 M15.8 11.5 h1.0" stroke="#0F172A" stroke-opacity="0.35" stroke-width="0.6" stroke-linecap="round" />
      </g>
    </g>
  </svg>
</template>

<script setup>
import { computed } from 'vue'
import { useLanguageStore } from '../../stores/languageStore'

const props = defineProps({
  // 'wide' arcs across the home hero; 'low' is a flatter route for shorter page headers
  variant: { type: String, default: 'wide' },
  // Seconds per cycle (flight + rest)
  seconds: { type: Number, default: 14 }
})

const langStore = useLanguageStore()
const isRtl = computed(() => langStore.isRtl)

// Unique ids per instance (several heroes can exist during route transitions)
const id = `hf-${Math.random().toString(36).slice(2, 10)}`
const routeId = `${id}-route`
const maskId = `${id}-mask`

// Routes stay on the side of the photo away from the text (the end side in RTL, mirrored for LTR)
const route = computed(() => props.variant === 'low'
  ? 'M -60 520 C 260 470, 520 300, 820 250 S 1300 150, 1700 90'
  : 'M -60 600 C 180 520, 380 300, 620 250 S 980 120, 1240 -40')
const dur = computed(() => `${props.seconds}s`)
// Fly for ~64% of the cycle, then rest
const keyTimes = '0;0.64;1'
</script>

<style scoped>
/* In LTR the text sits on the left, so the route is mirrored to fly over the right side */
.hero-flight.is-ltr { transform: scaleX(-1); }
.hero-flight { filter: drop-shadow(0 6px 10px rgba(15, 23, 42, 0.35)); }
@media (prefers-reduced-motion: reduce) {
  .hero-flight { display: none; }
}
</style>
