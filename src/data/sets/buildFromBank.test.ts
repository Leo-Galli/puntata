import { describe, expect, it } from 'vitest'
import { buildSetsForLocale, themeCount } from './buildFromBank.ts'
import { validateBoardCoverage, validateQuestionSet } from '../validate.ts'

describe('buildFromBank', () => {
  it('builds 200 localized sets with full board coverage', () => {
    expect(themeCount()).toBe(200)
    const sets = buildSetsForLocale('en')
    expect(sets).toHaveLength(200)
    const sample = sets[0]
    const shape = validateQuestionSet(sample)
    expect(shape.ok).toBe(true)
    const board = validateBoardCoverage(sample, 8)
    expect(board.ok).toBe(true)
    expect(sample.questions[0].text.length).toBeGreaterThan(0)
  })
})
