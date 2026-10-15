<template>
  <div
    v-if="activeDrawer"
    v-dialog="closeDrawer"
    class="fixed inset-0 z-50 overflow-hidden"
  >
    <!-- Backdrop -->
    <div
      @click="closeDrawer"
      class="absolute inset-0 bg-slate-950/70 backdrop-blur-sm transition-opacity animate-fadeIn"
    ></div>

    <!-- Slide-Over Panel (From the Left / Side) -->
    <div class="fixed inset-y-0 left-0 max-w-2xl w-full bg-white shadow-2xl flex flex-col justify-between border-r border-slate-200 z-50 transform transition-transform duration-300 ease-out">
      <!-- Drawer Header -->
      <div class="p-6 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-2xl bg-amber-400 flex items-center justify-center text-slate-950 text-xl font-black shadow-sm">
            {{ drawerMeta.icon }}
          </div>
          <div>
            <h3 class="text-base font-black text-slate-900">{{ drawerMeta.title }}</h3>
            <p class="text-xs text-slate-500 font-medium">{{ drawerMeta.subtitle }}</p>
          </div>
        </div>

        <button
          @click="closeDrawer"
          class="w-8 h-8 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 flex items-center justify-center text-sm font-bold transition-colors"
         :aria-label="langStore.t({ ar: 'إغلاق', en: 'Close' })">
          <span aria-hidden="true">✕</span>
        </button>
      </div>

      <!-- Drawer Content (Custom Form per activeDrawer) -->
      <div class="flex-1 overflow-y-auto p-6 space-y-5 text-xs font-medium">
        <!-- 1. DESTINATION DRAWER FORM -->
        <DestinationEditor v-if="activeDrawer === 'destination'" />

        <!-- 2. OFFER DRAWER FORM -->
        <OfferEditor v-if="activeDrawer === 'offer'" />

        <!-- 3. BLOG DRAWER FORM -->
        <BlogEditor v-if="activeDrawer === 'blog'" />

        <!-- 4. REVIEW DRAWER FORM -->
        <ReviewEditor v-if="activeDrawer === 'review'" />

        <!-- 5. FAQ DRAWER FORM -->
        <FaqEditor v-if="activeDrawer === 'faq'" />

        <!-- 6. PACKAGE DRAWER FORM (COMPLETE CONTROLS FOR ALL PACKAGE DETAILS) -->
        <PackageEditor v-if="activeDrawer === 'package'" />

        <!-- AGENT / CUSTOMER DRAWER FORM -->
        <AgentEditor v-if="activeDrawer === 'agent'" />

        <!-- 7. USER DRAWER FORM -->
        <UserEditor v-if="activeDrawer === 'user'" />

        <!-- 8. PAGE SEO DRAWER FORM -->
        <PageSeoEditor v-if="activeDrawer === 'pageSeo'" />
      </div>

      <!-- Drawer Footer Buttons -->
      <div class="p-5 border-t border-slate-200 bg-slate-50 flex items-center gap-3">
        <button
          @click="submitActiveDrawer"
          type="button"
          class="flex-1 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow-md transition-all flex items-center justify-center gap-2"
        >
          <span>{{ drawerMode === 'edit' ? langStore.t({ ar: 'حفظ التعديلات فورياً ✨', en: 'Save changes ✨' }) : langStore.t({ ar: 'حفظ ونشر العنصر ✨', en: 'Save & publish ✨' }) }}</span>
        </button>
        <button
          @click="closeDrawer"
          type="button"
          class="px-5 py-3 rounded-xl bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs border border-slate-200"
        >
          {{ langStore.t({ ar: 'إلغاء', en: 'Cancel' }) }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
// Slide-over drawer frame; each content type has its own editor component
import { useAdmin } from '../adminContext'
import DestinationEditor from './DestinationEditor.vue'
import OfferEditor from './OfferEditor.vue'
import BlogEditor from './BlogEditor.vue'
import ReviewEditor from './ReviewEditor.vue'
import FaqEditor from './FaqEditor.vue'
import PackageEditor from './PackageEditor.vue'
import AgentEditor from './AgentEditor.vue'
import UserEditor from './UserEditor.vue'
import PageSeoEditor from './PageSeoEditor.vue'

const { langStore, activeDrawer, drawerMode, drawerMeta, closeDrawer, submitActiveDrawer } = useAdmin()
</script>
