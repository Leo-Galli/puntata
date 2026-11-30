import type { Locale, Messages } from './types.ts'
import { it } from './locales/it.ts'
import { en } from './locales/en.ts'
import { es } from './locales/es.ts'
import { fr } from './locales/fr.ts'
import { de } from './locales/de.ts'

export type { Locale, Messages }

export const LOCALES: Locale[] = ['it', 'en', 'es', 'fr', 'de']

export const LOCALE_LABELS: Record<Locale, string> = {
  it: 'Italiano',
  en: 'English',
  es: 'Espanol',
  fr: 'Francais',
  de: 'Deutsch',
}

export const MESSAGES: Record<Locale, Messages> = { it, en, es, fr, de }

export const getMessages = (locale: Locale): Messages => MESSAGES[locale] ?? it

export const isLocale = (value: string): value is Locale =>
  (LOCALES as string[]).includes(value)
