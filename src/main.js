import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { dialogDirective } from './directives/dialog'
import AppIcon from './components/ui/AppIcon.vue'
import { revealDirective } from './directives/reveal'
import { searchableSelectDirective } from './directives/searchableSelect'
import './style.css'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)
app.directive('dialog', dialogDirective)
app.component('AppIcon', AppIcon)
app.directive('reveal', revealDirective)
app.directive('searchable', searchableSelectDirective)

// Yield one macrotask between module evaluation and DOM mount so initial boot doesn't form a single Long Task
setTimeout(() => {
  app.mount('#app')
}, 0)
