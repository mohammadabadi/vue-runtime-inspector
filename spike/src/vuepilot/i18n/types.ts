export type Locale = 'en' | 'fa' | 'zh'

export interface LocaleOption {
  id: Locale
  label: string
  dir: 'ltr' | 'rtl'
}

export const LOCALE_OPTIONS: LocaleOption[] = [
  { id: 'en', label: 'English', dir: 'ltr' },
  { id: 'fa', label: 'فارسی', dir: 'rtl' },
  { id: 'zh', label: '中文', dir: 'ltr' },
]

export function isLocale(value: string): value is Locale {
  return value === 'en' || value === 'fa' || value === 'zh'
}

export function getLocaleDir(locale: Locale): 'ltr' | 'rtl' {
  return LOCALE_OPTIONS.find((item) => item.id === locale)?.dir ?? 'ltr'
}
