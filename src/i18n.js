import { useLanguageStore } from './stores/languageStore'

/**
 * Translated text for scripts (stores, composables, notifications): tr('نص', 'Text').
 * Resolved when called, so it follows the language chosen at that moment.
 * Templates use langStore.t({ ar, en }) instead, which re-renders when the language changes.
 */
export const tr = (ar, en) => useLanguageStore().t({ ar, en })
