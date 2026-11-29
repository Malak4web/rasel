<template>
  <span
    v-if="countdown.hasDeadline"
    class="inline-flex items-center gap-1.5 rounded-lg font-bold shadow-card tabular"
    :class="[
      compact ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1 text-xs',
      badgeClasses
    ]"
  >
    <AppIcon name="clock" :size="compact ? 12 : 14" :class="iconClasses" />
    <span v-if="countdown.expired">
      {{ langStore.t({ ar: 'انتهى العرض', en: 'Offer Expired' }) }}
    </span>
    <span v-else-if="compact" dir="ltr">
      {{ compactLabel }}
    </span>
    <span v-else>
      {{ langStore.t({ ar: 'ينتهي خلال:', en: 'Ends in:' }) }}
      <span class="ms-1 font-extrabold" dir="ltr">{{ fullLabel }}</span>
    </span>
  </span>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useLanguageStore } from '../../stores/languageStore'
import { resolveOfferDeadline, getTimeRemaining } from '../../utils/offerTimer'

const props = defineProps({
  offer: { type: Object, required: true },
  compact: { type: Boolean, default: false },
  dark: { type: Boolean, default: false }
})

const langStore = useLanguageStore()
const now = ref(new Date())
let timerId = null

onMounted(() => {
  timerId = setInterval(() => {
    now.value = new Date()
  }, 1000)
})

onUnmounted(() => {
  if (timerId) clearInterval(timerId)
})

const deadline = computed(() => resolveOfferDeadline(props.offer))
const countdown = computed(() => getTimeRemaining(deadline.value, now.value))

const pad = (n) => String(n).padStart(2, '0')

const compactLabel = computed(() => {
  const c = countdown.value
  if (c.days > 0) {
    return `${c.days}${langStore.currentLang === 'ar' ? 'ي' : 'd'} ${pad(c.hours)}:${pad(c.minutes)}:${pad(c.seconds)}`
  }
  return `${pad(c.hours)}:${pad(c.minutes)}:${pad(c.seconds)}`
})

const fullLabel = computed(() => {
  const c = countdown.value
  const dUnit = langStore.currentLang === 'ar' ? 'ي' : 'd'
  const hUnit = langStore.currentLang === 'ar' ? 'س' : 'h'
  const mUnit = langStore.currentLang === 'ar' ? 'د' : 'm'
  const sUnit = langStore.currentLang === 'ar' ? 'ث' : 's'
  if (c.days > 0) {
    return `${c.days}${dUnit} ${pad(c.hours)}${hUnit} ${pad(c.minutes)}${mUnit} ${pad(c.seconds)}${sUnit}`
  }
  return `${pad(c.hours)}${hUnit} ${pad(c.minutes)}${mUnit} ${pad(c.seconds)}${sUnit}`
})

const badgeClasses = computed(() => {
  if (countdown.value.expired) {
    return props.dark ? 'bg-slate-800/90 text-slate-300' : 'bg-slate-200 text-slate-600'
  }
  if (countdown.value.isUrgent) {
    return 'bg-red-600 text-white'
  }
  return props.dark ? 'bg-slate-900/80 text-white' : 'bg-white text-slate-900'
})

const iconClasses = computed(() => {
  if (countdown.value.expired) return props.dark ? 'text-slate-400' : 'text-slate-500'
  if (countdown.value.isUrgent) return 'text-white'
  return props.dark ? 'text-amber-400' : 'text-amber-600'
})
</script>
