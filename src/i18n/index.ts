import type { Locale, Messages } from './types.ts'
import { it } from './locales/it.ts'
import { en } from './locales/en.ts'
import { es } from './locales/es.ts'
import { fr } from './locales/fr.ts'
import { de } from './locales/de.ts'
import { pt } from './locales/pt.ts'
import { nl } from './locales/nl.ts'
import { pl } from './locales/pl.ts'
import { ro } from './locales/ro.ts'
import { sv } from './locales/sv.ts'
import { ca } from './locales/ca.ts'

export type { Locale, Messages }

export const LOCALES: Locale[] = ['it', 'en', 'es', 'fr', 'de', 'pt', 'nl', 'pl', 'ro', 'sv', 'ca']

export const LOCALE_LABELS: Record<Locale, string> = {
  it: 'Italiano',
  en: 'English',
  es: 'Espanol',
  fr: 'Francais',
  de: 'Deutsch',
  pt: 'Portugues',
  nl: 'Nederlands',
  pl: 'Polski',
  ro: 'Romana',
  sv: 'Svenska',
  ca: 'Catala',
}

export const MESSAGES: Record<Locale, Messages> = { it, en, es, fr, de, pt, nl, pl, ro, sv, ca }

export const getMessages = (locale: Locale): Messages => MESSAGES[locale] ?? it

export const isLocale = (value: string): value is Locale =>
  (LOCALES as string[]).includes(value)