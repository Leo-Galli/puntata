import { beforeEach, describe, expect, it } from 'vitest'
import type { Action } from './actions.ts'
import { BET_VALUES, buildBoard, cellKey, pickRandomBoard } from './board.ts'
import { createInitialState, createSetupState, HISTORY_LIMIT, reducer } from './reducer.ts'
import { computeRanking, computeTeamStats } from './ranking.ts'
import { validateBoardCoverage, validateQuestionSet } from './schema.ts'
import { CURRENT_VERSION, load, migrate, rankingToCsv, save, STORAGE_KEY } from './persistence.ts'
import type { BetValue, GameState, Question, QuestionSet } from './types.ts'

const CATS = ['Alfa', 'Beta', 'Gamma']

const makeQ = (category: string, value: BetValue): Question => ({
  id: `${category}-${value}`,
  category,
  value,
  difficulty: 'easy',
  type: 'open',
  text: 'Domanda',
  answer: 'a',
  explanation: 'Spiegazione',
  source: 'fonte',
})

const questionsFor = (categories: string[]): Question[] =>
  categories.flatMap((c) => BET_VALUES.map((v) => makeQ(c, v)))

const makeBoard = (categories: string[]) => buildBoard(categories, questionsFor(categories))

const teamInputs = (n: number) => Array.from({ length: n }, (_, i) => ({ name: `Squadra ${i + 1}`, color: '#ffffff' }))

interface SetupOptions {
  teams?: number
  categories?: string[]
  settings?: Parameters<typeof createSetupState>[0]['settings']
}

const setup = (options: SetupOptions = {}): GameState => {
  const categories = options.categories ?? CATS.slice(0, 2)
  return createSetupState({
    teams: teamInputs(options.teams ?? 2),
    board: makeBoard(categories),
    settings: options.settings,
  })
}

// Dispatches a list of actions in sequence.
const run = (state: GameState, actions: Action[]): GameState => actions.reduce(reducer, state)

// Gameplay-relevant fields, used to assert undo restores a prior state.
const essential = (state: GameState) => ({
  teams: state.teams,
  board: state.board,
  turnIndex: state.turnIndex,
  phase: state.phase,
  selectedCell: state.selectedCell,
  activeQuestion: state.activeQuestion,
  stealQueue: state.stealQueue,
  pendingDoubleBetTeamId: state.pendingDoubleBetTeamId,
  freeChoiceActive: state.freeChoiceActive,
  endedEarly: state.endedEarly,
})

describe('scoring', () => {
  it('adds the cell value on a correct answer', () => {
    const open = reducer(setup(), { type: 'SELECT_CELL', cellKey: cellKey('Alfa', 300) })
    const judged = reducer(open, { type: 'JUDGE_ANSWER', correct: true })
    expect(judged.teams[0].score).toBe(300)
    expect(judged.teams[0].stats.correct).toBe(1)
    expect(judged.teams[0].stats.categoryCorrect.Alfa).toBe(1)
    expect(judged.teams[0].stats.currentStreak).toBe(1)
    expect(judged.phase).toBe('reveal')
  })

  it('subtracts the value on a wrong answer and can go negative', () => {
    const s = setup({ settings: { steal: false } })
    const judged = run(s, [
      { type: 'SELECT_CELL', cellKey: cellKey('Alfa', 500) },
      { type: 'JUDGE_ANSWER', correct: false },
    ])
    expect(judged.teams[0].score).toBe(-500)
    expect(judged.teams[0].stats.wrong).toBe(1)
    expect(judged.phase).toBe('reveal')
  })

  it('treats a timeout as a wrong answer', () => {
    const s = setup({ settings: { steal: false } })
    const judged = run(s, [{ type: 'SELECT_CELL', cellKey: cellKey('Alfa', 200) }, { type: 'TIMEOUT' }])
    expect(judged.teams[0].score).toBe(-200)
  })
})

describe('double bet', () => {
  it('doubles gain and can only be used once per team', () => {
    const s = setup({ teams: 1, settings: { doubleBet: true } })
    const afterFirst = run(s, [
      { type: 'DECLARE_DOUBLE', teamId: 'team-0' },
      { type: 'SELECT_CELL', cellKey: cellKey('Alfa', 200) },
      { type: 'JUDGE_ANSWER', correct: true },
    ])
    expect(afterFirst.teams[0].score).toBe(400)
    expect(afterFirst.teams[0].doubleBetUsed).toBe(true)

    const back = run(afterFirst, [{ type: 'NEXT_TURN' }, { type: 'DECLARE_DOUBLE', teamId: 'team-0' }])
    expect(back.pendingDoubleBetTeamId).toBeUndefined()
  })

  it('doubles the loss on a wrong answer', () => {
    const s = setup({ teams: 1, settings: { steal: false, doubleBet: true } })
    const judged = run(s, [
      { type: 'DECLARE_DOUBLE', teamId: 'team-0' },
      { type: 'SELECT_CELL', cellKey: cellKey('Alfa', 300) },
      { type: 'JUDGE_ANSWER', correct: false },
    ])
    expect(judged.teams[0].score).toBe(-600)
  })
})

describe('steal', () => {
  it('lets another team steal the value after a wrong answer', () => {
    const s = setup({ teams: 2, settings: { steal: true } })
    const wrong = run(s, [
      { type: 'SELECT_CELL', cellKey: cellKey('Alfa', 400) },
      { type: 'JUDGE_ANSWER', correct: false },
    ])
    expect(wrong.phase).toBe('steal')
    expect(wrong.stealQueue).toEqual(['team-1'])

    const stolen = reducer(wrong, { type: 'STEAL_JUDGE', correct: true })
    expect(stolen.teams[0].score).toBe(-400)
    expect(stolen.teams[1].score).toBe(400)
    expect(stolen.phase).toBe('reveal')
  })

  it('a wrong steal costs nothing and moves to the next team', () => {
    const s = setup({ teams: 3, settings: { steal: true } })
    const wrong = run(s, [
      { type: 'SELECT_CELL', cellKey: cellKey('Alfa', 100) },
      { type: 'JUDGE_ANSWER', correct: false },
    ])
    expect(wrong.stealQueue).toEqual(['team-1', 'team-2'])
    const afterFirstSteal = reducer(wrong, { type: 'STEAL_JUDGE', correct: false })
    expect(afterFirstSteal.teams[1].score).toBe(0)
    expect(afterFirstSteal.stealQueue).toEqual(['team-2'])
    const skipped = reducer(afterFirstSteal, { type: 'SKIP_STEAL' })
    expect(skipped.phase).toBe('reveal')
  })
})

describe('turn order', () => {
  it('stays on the only team with one team', () => {
    const s = setup({ teams: 1 })
    expect(reducer(s, { type: 'SKIP_TURN' }).turnIndex).toBe(0)
  })

  it('alternates with two teams', () => {
    const s = setup({ teams: 2 })
    const once = reducer(s, { type: 'SKIP_TURN' })
    expect(once.turnIndex).toBe(1)
    expect(reducer(once, { type: 'SKIP_TURN' }).turnIndex).toBe(0)
  })

  it('wraps around with twenty teams', () => {
    let s = setup({ teams: 20, categories: CATS })
    for (let i = 0; i < 20; i++) s = reducer(s, { type: 'SKIP_TURN' })
    expect(s.turnIndex).toBe(0)
    expect(reducer(s, { type: 'SKIP_TURN' }).turnIndex).toBe(1)
  })

  it('keeps the turn on the correct team when free choice is on', () => {
    const s = setup({ settings: { freeChoice: true } })
    const after = run(s, [
      { type: 'SELECT_CELL', cellKey: cellKey('Alfa', 100) },
      { type: 'JUDGE_ANSWER', correct: true },
      { type: 'NEXT_TURN' },
    ])
    expect(after.turnIndex).toBe(0)
    expect(after.phase).toBe('board')
  })
})

describe('manual correction and cell management', () => {
  it('applies a manual score delta with a reason recorded in history', () => {
    const s = setup({ teams: 1 })
    const corrected = reducer(s, { type: 'CORRECT_SCORE', teamId: 'team-0', delta: -150, reason: 'errore host' })
    expect(corrected.teams[0].score).toBe(-150)
    expect(corrected.history[corrected.historyIndex].label).toContain('errore host')
  })

  it('reopens a used cell', () => {
    const s = setup({ teams: 1 })
    const played = run(s, [
      { type: 'SELECT_CELL', cellKey: cellKey('Alfa', 100) },
      { type: 'JUDGE_ANSWER', correct: true },
      { type: 'NEXT_TURN' },
    ])
    expect(played.board[cellKey('Alfa', 100)].used).toBe(true)
    const reopened = reducer(played, { type: 'REOPEN_CELL', cellKey: cellKey('Alfa', 100) })
    expect(reopened.board[cellKey('Alfa', 100)].used).toBe(false)
  })
})

describe('end game', () => {
  it('marks ended early when the board is not complete', () => {
    const ended = reducer(setup(), { type: 'END_GAME' })
    expect(ended.phase).toBe('final')
    expect(ended.endedEarly).toBe(true)
  })

  it('goes to final automatically when the last cell is answered', () => {
    let s = setup({ teams: 1, categories: ['Alfa'] })
    for (const value of BET_VALUES) {
      s = run(s, [
        { type: 'SELECT_CELL', cellKey: cellKey('Alfa', value) },
        { type: 'JUDGE_ANSWER', correct: true },
        { type: 'NEXT_TURN' },
      ])
    }
    expect(s.phase).toBe('final')
    expect(s.endedEarly).toBe(false)
  })
})

describe('duplicate names', () => {
  it('rejects a setup with duplicate team names', () => {
    const s = createSetupState({
      teams: [
        { name: 'Rossi', color: '#fff' },
        { name: 'rossi', color: '#000' },
      ],
      board: makeBoard(CATS.slice(0, 2)),
    })
    expect(s.phase).toBe('home')
  })

  it('rejects renaming a team to an existing name', () => {
    const s = createSetupState({
      teams: [
        { name: 'Rossi', color: '#fff' },
        { name: 'Verdi', color: '#000' },
      ],
      board: makeBoard(CATS.slice(0, 2)),
    })
    const updated = reducer(s, { type: 'UPDATE_TEAM', teamId: 'team-1', patch: { name: 'Rossi' } })
    expect(updated.teams[1].name).toBe('Verdi')
    expect(updated.historyIndex).toBe(s.historyIndex)
  })
})

describe('undo / redo', () => {
  it('restores the previous state for every historic action type', () => {
    const base = setup({ teams: 3, categories: CATS, settings: { steal: true, doubleBet: true } })

    const cases: { label: string; from: GameState; action: Action }[] = [
      { label: 'SET_TEAM_COUNT', from: base, action: { type: 'SET_TEAM_COUNT', count: 4 } },
      { label: 'UPDATE_TEAM', from: base, action: { type: 'UPDATE_TEAM', teamId: 'team-0', patch: { name: 'Nuovo' } } },
      { label: 'REORDER_TEAMS', from: base, action: { type: 'REORDER_TEAMS', order: ['team-2', 'team-1', 'team-0'] } },
      { label: 'RANDOM_ORDER', from: base, action: { type: 'RANDOM_ORDER', order: ['team-1', 'team-0', 'team-2'] } },
      { label: 'SELECT_CELL', from: base, action: { type: 'SELECT_CELL', cellKey: cellKey('Alfa', 100) } },
      { label: 'DECLARE_DOUBLE', from: base, action: { type: 'DECLARE_DOUBLE', teamId: 'team-0' } },
      { label: 'SKIP_TURN', from: base, action: { type: 'SKIP_TURN' } },
      { label: 'CORRECT_SCORE', from: base, action: { type: 'CORRECT_SCORE', teamId: 'team-0', delta: 50, reason: 'r' } },
      { label: 'END_GAME', from: base, action: { type: 'END_GAME' } },
      {
        label: 'JUDGE_ANSWER',
        from: reducer(base, { type: 'SELECT_CELL', cellKey: cellKey('Alfa', 100) }),
        action: { type: 'JUDGE_ANSWER', correct: true },
      },
      {
        label: 'TIMEOUT',
        from: reducer(base, { type: 'SELECT_CELL', cellKey: cellKey('Alfa', 100) }),
        action: { type: 'TIMEOUT' },
      },
      {
        label: 'STEAL_JUDGE',
        from: run(base, [{ type: 'SELECT_CELL', cellKey: cellKey('Alfa', 100) }, { type: 'JUDGE_ANSWER', correct: false }]),
        action: { type: 'STEAL_JUDGE', correct: true },
      },
      {
        label: 'SKIP_STEAL',
        from: run(base, [{ type: 'SELECT_CELL', cellKey: cellKey('Beta', 100) }, { type: 'JUDGE_ANSWER', correct: false }]),
        action: { type: 'SKIP_STEAL' },
      },
      {
        label: 'NEXT_TURN',
        from: run(base, [{ type: 'SELECT_CELL', cellKey: cellKey('Alfa', 200) }, { type: 'JUDGE_ANSWER', correct: true }]),
        action: { type: 'NEXT_TURN' },
      },
      {
        label: 'REOPEN_CELL',
        from: run(base, [
          { type: 'SELECT_CELL', cellKey: cellKey('Alfa', 100) },
          { type: 'JUDGE_ANSWER', correct: true },
          { type: 'NEXT_TURN' },
        ]),
        action: { type: 'REOPEN_CELL', cellKey: cellKey('Alfa', 100) },
      },
    ]

    for (const { label, from, action } of cases) {
      const before = essential(from)
      const after = reducer(from, action)
      expect(after, `${label} should change state`).not.toEqual(from)
      const undone = reducer(after, { type: 'UNDO' })
      expect(essential(undone), `${label} undo`).toEqual(before)
      const redone = reducer(undone, { type: 'REDO' })
      expect(essential(redone), `${label} redo`).toEqual(essential(after))
    }
  })

  it('caps history at the limit', () => {
    let s = setup({ teams: 1 })
    for (let i = 0; i < HISTORY_LIMIT + 10; i++) {
      s = reducer(s, { type: 'CORRECT_SCORE', teamId: 'team-0', delta: 1, reason: 'r' })
    }
    expect(s.history.length).toBe(HISTORY_LIMIT)
    expect(s.historyIndex).toBe(HISTORY_LIMIT - 1)
  })

  it('does nothing when there is nothing to undo', () => {
    const s = setup({ teams: 1 })
    expect(reducer(s, { type: 'UNDO' })).toBe(s)
  })
})

describe('ranking', () => {
  it('assigns shared positions on ties', () => {
    const s = setup({ teams: 3, categories: CATS })
    const withScores: GameState = {
      ...s,
      teams: [
        { ...s.teams[0], score: 300 },
        { ...s.teams[1], score: 300 },
        { ...s.teams[2], score: 100 },
      ],
    }
    const ranking = computeRanking(withScores.teams)
    expect(ranking.map((r) => r.position)).toEqual([1, 1, 3])
  })

  it('computes final team stats', () => {
    const played = run(setup({ teams: 1 }), [
      { type: 'SELECT_CELL', cellKey: cellKey('Alfa', 100) },
      { type: 'JUDGE_ANSWER', correct: true },
    ])
    const [summary] = computeTeamStats(played.teams)
    expect(summary.correct).toBe(1)
    expect(summary.accuracy).toBe(1)
    expect(summary.bestCategory).toBe('Alfa')
  })
})

describe('board building', () => {
  it('builds one cell per category and value', () => {
    const board = makeBoard(CATS.slice(0, 2))
    expect(Object.keys(board)).toHaveLength(10)
  })

  it('picks a random board deterministically with a seeded rng', () => {
    const set: QuestionSet = {
      id: 'set',
      name: 'Set',
      version: 1,
      categories: CATS,
      questions: questionsFor(CATS),
    }
    let seed = 42
    const rng = () => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff
      return seed / 0x7fffffff
    }
    const result = pickRandomBoard([set], 2, rng)
    expect(result.categories).toHaveLength(2)
    expect(Object.keys(result.board)).toHaveLength(10)
  })
})

describe('validation', () => {
  const goodSet: QuestionSet = {
    id: 'set',
    name: 'Set',
    version: 1,
    categories: CATS.slice(0, 2),
    questions: questionsFor(CATS.slice(0, 2)),
  }

  it('accepts a well-formed set', () => {
    expect(validateQuestionSet(goodSet).ok).toBe(true)
  })

  it('reports a multiple-choice question without options, tagged by id', () => {
    const bad: QuestionSet = {
      ...goodSet,
      questions: [{ ...makeQ('Alfa', 100), type: 'multiple' }, ...goodSet.questions.slice(1)],
    }
    const result = validateQuestionSet(bad)
    expect(result.ok).toBe(false)
    expect(result.errors.some((e) => e.questionId === 'Alfa-100' && e.field === 'options')).toBe(true)
  })

  it('detects missing board coverage', () => {
    const incomplete: QuestionSet = {
      ...goodSet,
      questions: goodSet.questions.filter((q) => !(q.category === 'Alfa' && q.value === 300)),
    }
    const result = validateBoardCoverage(incomplete, 2)
    expect(result.ok).toBe(false)
    expect(result.errors[0].message).toContain('300')
  })
})

describe('persistence', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('saves and loads the current version', () => {
    const s = setup({ teams: 2 })
    save(s)
    const raw = localStorage.getItem(STORAGE_KEY)
    expect(raw).not.toBeNull()
    expect(JSON.parse(raw as string).version).toBe(CURRENT_VERSION)
    const loaded = load()
    expect(loaded?.teams).toHaveLength(2)
  })

  it('migrates a bare v0 state without an envelope', () => {
    const s = setup({ teams: 1 })
    const bare = { ...s, freeChoiceActive: undefined, stealQueue: undefined }
    const migrated = migrate(bare)
    expect(migrated).not.toBeNull()
    expect(migrated?.stealQueue).toEqual([])
    expect(migrated?.freeChoiceActive).toBe(false)
  })

  it('returns null for corrupt data', () => {
    expect(migrate('not an object')).toBeNull()
    expect(migrate({ random: true })).toBeNull()
    localStorage.setItem(STORAGE_KEY, '{ broken json')
    expect(load()).toBeNull()
  })

  it('accepts themes phase in saved envelopes', () => {
    const s = { ...setup({ teams: 0 }), phase: 'themes' as const }
    save(s)
    expect(load()?.phase).toBe('themes')
  })

  it('exports a ranking CSV', () => {
    const ranking = computeRanking(setup({ teams: 2 }).teams)
    const csv = rankingToCsv(ranking)
    expect(csv.split('\n')[0]).toBe('Posizione,Squadra,Punteggio')
    expect(csv.split('\n')).toHaveLength(3)
  })
})

describe('initial state', () => {
  it('starts at home with initialized history', () => {
    const s = createInitialState()
    expect(s.phase).toBe('home')
    expect(s.history).toHaveLength(1)
    expect(s.historyIndex).toBe(0)
  })
})
