import { useCallback } from 'react'
import { create } from 'zustand'
import { STRINGS, type StringKey } from './strings'

export type Lang = 'en' | 'he'

const KEY = 'pizzaclicker.lang'

/**
 * Picks the starting language: the saved choice, else the browser's language, else English.
 * @returns the language to start in
 */
function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'en' || saved === 'he') return saved
  } catch {
    // storage unavailable: fall through to the browser language
  }
  return navigator.language?.toLowerCase().startsWith('he') ? 'he' : 'en'
}

/** The current language. Kept apart from the game store so switching language never touches a save. */
export const useLang = create<{ lang: Lang; setLang: (lang: Lang) => void }>((set) => ({
  lang: initialLang(),
  setLang: (lang) => {
    try {
      localStorage.setItem(KEY, lang)
    } catch {
      // the choice still applies this session
    }
    set({ lang })
  },
}))

/**
 * Looks up a string and fills in its {placeholders}.
 * @param lang - language to use
 * @param key - string key
 * @param vars - values for the placeholders
 * @returns the finished text
 */
export function translate(lang: Lang, key: StringKey, vars?: Record<string, string | number>): string {
  let text = STRINGS[lang][key] ?? STRINGS.en[key]
  if (vars) for (const [k, v] of Object.entries(vars)) text = text.split(`{${k}}`).join(String(v))
  return text
}

/**
 * Hook returning a translate function bound to the current language (components re-render on change).
 * @returns t(key, vars) and the current language
 */
export function useT() {
  const lang = useLang((s) => s.lang)
  const t = useCallback((key: StringKey, vars?: Record<string, string | number>) => translate(lang, key, vars), [lang])
  return { t, lang }
}

/**
 * Applies a Hebrew override block to a piece of game content.
 * Content keeps its English fields and a `he` block with the same field names.
 * @param lang - language to show
 * @param def - the content item
 * @returns the item with Hebrew fields applied when lang is Hebrew
 */
export function localize<T extends { he: Partial<T> }>(lang: Lang, def: T): T {
  return lang === 'he' ? { ...def, ...def.he } : def
}
