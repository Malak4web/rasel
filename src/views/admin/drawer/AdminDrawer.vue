<template>
  <div
    v-if="activeDrawer"
    v-dialog="closeDrawer"
    class="fixed inset-0 z-50 overflow-hidden"
  >
    <!-- Backdrop -->
    <div
      @click="closeDrawer"
      class="absolute inset-0 bg-slate-900/50 transition-opacity animate-fadeIn"
    ></div>

    <!-- Slide-Over Panel (End edge: left in RTL, right in LTR) -->
    <div class="fixed inset-y-0 end-0 max-w-2xl w-full bg-white shadow-2xl flex flex-col border-s border-slate-200 z-50 animate-fadeIn">
      <!-- Drawer Header -->
      <div class="px-5 sm:px-6 py-4 border-b border-slate-200 bg-white flex items-center justify-between gap-4">
        <div class="flex items-center gap-3 min-w-0">
          <div class="w-10 h-10 shrink-0 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center" aria-hidden="true">
            <AppIcon :name="drawerIcons[activeDrawer] || 'edit'" :size="20" />
          </div>
          <div class="min-w-0">
            <h3 class="text-lg font-extrabold text-slate-900 truncate">{{ drawerMeta.title }}</h3>
            <p class="text-[13px] text-slate-500 truncate">{{ drawerMeta.subtitle }}</p>
          </div>
        </div>

        <button
          @click="closeDrawer"
          class="w-9 h-9 shrink-0 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-900 flex items-center justify-center transition-colors"
         :aria-label="langStore.t({ ar: 'إغلاق', en: 'Close' })">
          <AppIcon name="close" :size="18" />
        </button>
      </div>

      <!-- Drawer Content (Custom Form per activeDrawer) -->
      <div class="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-5 text-sm text-slate-700">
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

        <!-- B2B TIER PROGRAM DRAWER FORM -->
        <TierEditor v-if="activeDrawer === 'tier'" />

        <!-- 7. USER DRAWER FORM -->
        <UserEditor v-if="activeDrawer === 'user'" />

        <!-- CUSTOM ROLE & PERMISSIONS DRAWER FORM -->
        <RoleEditor v-if="activeDrawer === 'role'" />

        <!-- 8. PAGE SEO DRAWER FORM -->
        <PageSeoEditor v-if="activeDrawer === 'pageSeo'" />
      </div>

      <!-- Drawer Footer Buttons -->
      <div class="px-5 sm:px-6 py-4 border-t border-slate-200 bg-white flex items-center gap-3">
        <button
          @click="submitActiveDrawer"
          :disabled="drawerSubmitting"
          type="button"
          class="btn-primary btn-sm flex-1"
          :class="drawerSubmitting ? 'opacity-60 cursor-not-allowed' : ''"
        >
          <AppIcon v-if="drawerSubmitting" name="refresh" :size="17" class="animate-spin" />
          <AppIcon v-else name="check" :size="17" />
          <span>{{ drawerMode === 'edit' ? langStore.t({ ar: 'حفظ التعديلات فورياً', en: 'Save changes' }) : langStore.t({ ar: 'حفظ ونشر العنصر', en: 'Save & publish' }) }}</span>
        </button>
        <button
          @click="closeDrawer"
          :disabled="drawerSubmitting"
          type="button"
          class="btn-secondary btn-sm"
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
import TierEditor from './TierEditor.vue'
import UserEditor from './UserEditor.vue'
import RoleEditor from './RoleEditor.vue'
import PageSeoEditor from './PageSeoEditor.vue'

// Header icon per editor (AppIcon names)
const drawerIcons = { destination: 'globe', offer: 'tag', blog: 'pen', review: 'star', faq: 'question', package: 'box', agent: 'briefcase', tier: 'tag', user: 'user', role: 'shield', pageSeo: 'search' }

const { langStore, activeDrawer, drawerMode, drawerMeta, drawerSubmitting, closeDrawer, submitActiveDrawer } = useAdmin()
</script>
