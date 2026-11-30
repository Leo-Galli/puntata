import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { QuestionScreen } from './QuestionScreen.tsx'
import { I18nProvider } from '../i18n/I18nContext.tsx'
import type { GameState, Question, QuestionSet } from '../game/types.ts'
import { DEFAULT_SETTINGS } from '../game/reducer.ts'

const question: Question = {
  id: 'q1',
  category: 'Scienze',
  value: 200,
  difficulty: 'easy-medium',
  type: 'multiple',
  text: 'Qual e il simbolo dell\'ossigeno?',
  options: [
    { id: 'a', text: 'O' },
    { id: 'b', text: 'Os' },
    { id: 'c', text: 'Ox' },
    { id: 'd', text: 'Og' },
  ],
  answer: 'a',
  explanation: 'Il simbolo e O.',
  source: 'https://example.com',
}

const set: QuestionSet = {
  id: 'test',
  name: 'Test',
  version: 1,
  categories: ['Scienze'],
  questions: [question],
}

const state: GameState = {
  teams: [
    {
      id: 'team-0',
      name: 'Squadra 1',
      color: '#e63946',
      score: 0,
      doubleBetUsed: false,
      stats: {
        correct: 0,
        wrong: 0,
        pointsWon: 0,
        pointsLost: 0,
        categoryCorrect: {},
        currentStreak: 0,
        bestStreak: 0,
      },
    },
  ],
  turnIndex: 0,
  board: { 'Scienze::200': { questionId: 'q1', used: false } },
  questionSetId: 'test',
  settings: { ...DEFAULT_SETTINGS, timerSeconds: 0 },
  phase: 'question',
  history: [],
  historyIndex: 0,
  stealQueue: [],
  freeChoiceActive: false,
  endedEarly: false,
  activeQuestion: {
    cellKey: 'Scienze::200',
    questionId: 'q1',
    category: 'Scienze',
    value: 200,
    teamId: 'team-0',
    ownerTeamId: 'team-0',
    doubleBet: false,
    startedAt: Date.now(),
    stealing: false,
  },
}

vi.mock('../hooks/useGameStore.ts', () => ({
  useGameStore: () => ({
    state,
    dispatch: vi.fn(),
    questionSets: [set],
    currentSet: set,
  }),
}))

describe('QuestionScreen', () => {
  it('renders category, value and question text', () => {
    render(
      <I18nProvider>
        <QuestionScreen />
      </I18nProvider>,
    )
    expect(screen.getByText(/Scienze/i)).toBeTruthy()
    expect(screen.getByText('200')).toBeTruthy()
    expect(screen.getByLabelText('Corretta (+200)')).toBeTruthy()
    expect(screen.getByLabelText('Errata (-200)')).toBeTruthy()
    expect(screen.getByText(/ossigeno/i)).toBeTruthy()
  })
})
