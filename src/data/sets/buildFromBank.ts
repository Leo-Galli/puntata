import type { Locale } from '../../i18n/types.ts'
import type { BetValue, Difficulty, Question, QuestionSet, QuestionType } from '../../game/types.ts'
import bank from './bank.json'

type L10n = string[]

interface BankFact {
  v: BetValue
  type: QuestionType
  t: L10n
  o?: L10n[]
  a: string | L10n
  e: L10n
  s: string
}

interface BankPack {
  name: L10n
  facts: BankFact[]
}

interface BankTheme {
  id: string
  name: L10n
  packs: string[]
}

interface Bank {
  locales: string[]
  diff: Record<string, Difficulty>
  packs: Record<string, BankPack>
  themes: BankTheme[]
}

const data = bank as Bank

const localeIndex = (locale: Locale): number => {
  const i = data.locales.indexOf(locale)
  return i >= 0 ? i : data.locales.indexOf('en')
}

const pick = (value: L10n | string, li: number): string =>
  typeof value === 'string' ? value : (value[li] ?? value[1] ?? value[0] ?? '')

const shortCat = (name: string, themeId: string, idx: number): string => {
  const base = name.replace(/[^A-Za-z0-9]/g, '').slice(0, 3).toUpperCase() || 'CAT'
  return `${themeId}-${base}${idx}`
}

export const buildSetsForLocale = (locale: Locale): QuestionSet[] => {
  const li = localeIndex(locale)
  return data.themes.map((theme) => {
    const categories: string[] = []
    const questions: Question[] = []
    theme.packs.forEach((packId, packIdx) => {
      const pack = data.packs[packId]
      if (!pack) return
      const catName = pick(pack.name, li)
      // Disambiguate duplicate pack names inside one theme.
      const category = categories.includes(catName) ? `${catName} (${packIdx + 1})` : catName
      categories.push(category)
      for (const fact of pack.facts) {
        const answer = pick(fact.a as L10n, li)
        const q: Question = {
          id: `${theme.id}-${shortCat(category, theme.id, packIdx)}-${fact.v}`,
          category,
          value: fact.v,
          difficulty: data.diff[String(fact.v)] ?? 'medium',
          type: fact.type,
          text: pick(fact.t, li),
          answer,
          explanation: pick(fact.e, li),
          source: fact.s,
        }
        if (fact.type === 'multiple' && fact.o) {
          q.options = fact.o.map((opt, oi) => ({
            id: String.fromCharCode(97 + oi),
            text: pick(opt, li),
          }))
        }
        questions.push(q)
      }
    })
    return {
      id: theme.id,
      name: pick(theme.name, li),
      version: 1,
      categories,
      questions,
    }
  })
}

export const themeCount = (): number => data.themes.length
