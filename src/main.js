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

// Let the browser paint the inline hero shell before Vue mounts so initial frames stay under 50ms
const mountApp = () => app.mount('#app')
if (typeof requestAnimationFrame === 'function') {
  requestAnimationFrame(() => setTimeout(mountApp, 0))
} else {
  setTimeout(mountApp, 0)
}
