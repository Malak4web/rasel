import { getActivePinia } from 'pinia'
import { useLanguageStore } from './stores/languageStore'

/**
 * Translated text for scripts (stores, composables, notifications): tr('نص', 'Text').
 * Resolved when called, so it follows the language chosen at that moment.
 * Templates use langStore.t({ ar, en }) instead, which re-renders when the language changes.
 * Without an active Pinia (plain unit tests) it falls back to Arabic, the default language.
 */
export const tr = (ar, en) => (getActivePinia() ? useLanguageStore().t({ ar, en }) : ar)
