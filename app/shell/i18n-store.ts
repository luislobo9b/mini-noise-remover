import { create } from 'zustand'
import i18n from '@/app/lib/i18n'

export type Language = 'en' | 'pt-BR' | 'auto'

const STORAGE_KEY = 'era-language'

function resolvedLanguage(lang: Language): 'en' | 'pt-BR' {
  if (lang !== 'auto') return lang
  const nav = typeof navigator !== 'undefined' ? navigator.language : ''
  return /^pt/i.test(nav) ? 'pt-BR' : 'en'
}

function initialLanguage(): Language {
  const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null
  if (saved === 'en' || saved === 'pt-BR' || saved === 'auto') return saved
  return 'auto'
}

interface LanguageState {
  language: Language
  resolved: 'en' | 'pt-BR'
  setLanguage: (language: Language) => void
}

/** Idioma da interface: inglês, português do Brasil ou automático (detecta do Windows com fallback para inglês). */
export const useLanguageStore = create<LanguageState>((set) => {
  const language = initialLanguage()
  const resolved = resolvedLanguage(language)
  i18n.changeLanguage(resolved)
  return {
    language,
    resolved,
    setLanguage: (nextLanguage) => {
      localStorage.setItem(STORAGE_KEY, nextLanguage)
      const resolved = resolvedLanguage(nextLanguage)
      i18n.changeLanguage(resolved)
      set({ language: nextLanguage, resolved })
    },
  }
})
