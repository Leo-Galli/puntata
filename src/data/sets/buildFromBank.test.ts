import { describe, expect, it } from 'vitest'
import { buildSetsForLocale, themeCount } from './buildFromBank.ts'
import { validateBoardCoverage, validateQuestionSet } from '../validate.ts'

describe('buildFromBank', () => {
  it('builds distinct localized sets with full board coverage', () => {
    expect(themeCount()).toBeGreaterThanOrEqual(300)
    const sets = buildSetsForLocale('en')
    expect(sets).toHaveLength(themeCount())
    const names = new Set(sets.map((s) => s.name))
    expect(names.size).toBe(sets.length)
    const catSigs = new Set(sets.map((s) => [...s.categories].sort().join('|')))
    expect(catSigs.size).toBe(sets.length)
    const sample = sets[0]
    const shape = validateQuestionSet(sample)
    expect(shape.ok).toBe(true)
    const board = validateBoardCoverage(sample, 8)
    expect(board.ok).toBe(true)
    expect(sample.questions[0].text.length).toBeGreaterThan(0)
  })
})
