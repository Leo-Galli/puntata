import { createContext, useContext, useMemo, useState, useCallback, useEffect, type ReactNode } from 'react'
import { createElement } from 'react'
import { getMessages, isLocale, type Locale, type Messages } from './index.ts'
import { applyDocumentMeta } from '../seo/documentMeta.ts'

const STORAGE_KEY = 'puntata-locale'

interface I18nValue {
  locale: Locale
  setLocale: (locale: Locale) => void
  m: Messages
}

const I18nContext = createContext<I18nValue | null>(null)

const readStoredLocale = (): Locale => {
  if (typeof localStorage === 'undefined') return 'it'
  const raw = localStorage.getItem(STORAGE_KEY)
  return raw && isLocale(raw) ? raw : 'it'
}

export const useI18n = (): I18nValue => {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used within I18nProvider')
  return ctx
}

export const I18nProvider = ({ children }: { children: ReactNode }) => {
  const [locale, setLocaleState] = useState<Locale>(readStoredLocale)

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next)
    localStorage.setItem(STORAGE_KEY, next)
  }, [])

  useEffect(() => {
    applyDocumentMeta(locale)
  }, [locale])

  const value = useMemo(
    () => ({ locale, setLocale, m: getMessages(locale) }),
    [locale, setLocale],
  )

  return createElement(I18nContext.Provider, { value }, children)
}
