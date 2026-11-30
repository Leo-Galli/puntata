import type { BetValue, BoardCell, CellState, Question, QuestionSet } from './types.ts'

export const BET_VALUES: BetValue[] = [100, 200, 300, 400, 500]

// Random source: a function returning a float in [0, 1), like Math.random.
export type Rng = () => number

// Board keys embed category and value; value is always numeric so we split on the last "::".
export const cellKey = (category: string, value: BetValue): BoardCell => `${category}::${value}`

export const parseCellKey = (key: BoardCell): { category: string; value: BetValue } => {
  const sep = key.lastIndexOf('::')
  const category = key.slice(0, sep)
  const value = Number(key.slice(sep + 2)) as BetValue
  return { category, value }
}

// Builds a board from the given categories by matching one question per (category, value).
// Categories without full coverage simply skip the missing values.
export const buildBoard = (categories: string[], questions: Question[]): Record<BoardCell, CellState> => {
  const board: Record<BoardCell, CellState> = {}
  for (const category of categories) {
    for (const value of BET_VALUES) {
      const question = questions.find((q) => q.category === category && q.value === value)
      if (!question) continue
      board[cellKey(category, value)] = { questionId: question.id, used: false }
    }
  }
  return board
}

// A category is playable only when it has a question for every bet value.
const hasFullCoverage = (category: string, questions: Question[]): boolean =>
  BET_VALUES.every((value) => questions.some((q) => q.category === category && q.value === value))

const shuffle = <T>(items: T[], rng: Rng): T[] => {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    const tmp = copy[i]
    copy[i] = copy[j]
    copy[j] = tmp
  }
  return copy
}

export interface RandomBoard {
  categories: string[]
  board: Record<BoardCell, CellState>
  questions: Question[]
}

// Draws categoryCount fully-covered categories across all sets and builds a board.
// Later sets win on duplicate category names so one coherent column of questions is used.
export const pickRandomBoard = (allSets: QuestionSet[], categoryCount: number, rng: Rng): RandomBoard => {
  const questionsByCategory = new Map<string, Question[]>()
  for (const set of allSets) {
    for (const question of set.questions) {
      questionsByCategory.set(question.category, [
        ...(questionsByCategory.get(question.category) ?? []).filter((q) => q.value !== question.value),
        question,
      ])
    }
  }

  const playable = [...questionsByCategory.keys()].filter((category) =>
    hasFullCoverage(category, questionsByCategory.get(category) ?? []),
  )

  const chosen = shuffle(playable, rng).slice(0, categoryCount)
  const questions = chosen.flatMap((category) => questionsByCategory.get(category) ?? [])
  return { categories: chosen, board: buildBoard(chosen, questions), questions }
}
