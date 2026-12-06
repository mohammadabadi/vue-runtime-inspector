import { getLocaleDir, isLocale, type Locale } from './types'

const STORAGE_KEY = 'vuepilot-spike-locale'

let currentLocale: Locale = readInitialLocale()
const listeners = new Set<(locale: Locale) => void>()

function readInitialLocale(): Locale {
  if (typeof localStorage === 'undefined') return 'en'
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored && isLocale(stored)) return stored
  } catch {
    // ignore storage failures in private mode / SSR
  }
  return 'en'
}

export function getLocale(): Locale {
  return currentLocale
}

export function setLocale(locale: Locale): void {
  if (currentLocale === locale) return
  currentLocale = locale
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, locale)
    } catch {
      // ignore
    }
  }
  for (const listener of listeners) listener(currentLocale)
}

export function subscribeLocale(listener: (locale: Locale) => void): () => void {
  listeners.add(listener)
  listener(currentLocale)
  return () => {
    listeners.delete(listener)
  }
}

export function getCurrentLocaleDir(): 'ltr' | 'rtl' {
  return getLocaleDir(currentLocale)
}
