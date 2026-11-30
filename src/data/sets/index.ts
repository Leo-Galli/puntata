import type { Locale } from '../../i18n/types.ts'
import type { QuestionSet } from '../../game/types.ts'
import { buildSetsForLocale, themeCount } from './buildFromBank.ts'

export const getBundledSets = (locale: Locale): QuestionSet[] => buildSetsForLocale(locale)

export const BUNDLED_SET_COUNT = themeCount()

/** @deprecated Prefer getBundledSets(locale) — kept for tests that need a static list. */
export const BUNDLED_SETS: QuestionSet[] = buildSetsForLocale('it')

export const getSetById = (id: string, locale: Locale = 'it'): QuestionSet | undefined =>
  getBundledSets(locale).find((s) => s.id === id)
