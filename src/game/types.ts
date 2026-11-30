// Core domain types for the Puntata game engine.
// The reducer is pure and only depends on these structures.

export type BetValue = 100 | 200 | 300 | 400 | 500

export type QuestionType = 'multiple' | 'open' | 'truefalse'

// Difficulty labels used by the bundled question sets (includes blended steps).
export type Difficulty = 'easy' | 'easy-medium' | 'medium' | 'hard' | 'very-hard'

export interface Option {
  id: string
  text: string
}

export interface Question {
  id: string
  category: string
  value: BetValue
  difficulty: Difficulty
  type: QuestionType
  text: string
  // Present only for multiple-choice questions.
  options?: Option[]
  // For multiple-choice this is the correct option id; for truefalse "true"/"false".
  answer: string
  explanation: string
  image?: string
  source: string
}

export interface QuestionSet {
  id: string
  name: string
  version: number
  categories: string[]
  questions: Question[]
}

export interface TeamStats {
  correct: number
  wrong: number
  pointsWon: number
  pointsLost: number
  categoryCorrect: Record<string, number>
  currentStreak: number
  bestStreak: number
}

export interface Team {
  id: string
  name: string
  color: string
  score: number
  doubleBetUsed: boolean
  stats: TeamStats
}

export interface CellState {
  questionId: string
  used: boolean
  teamId?: string
  correct?: boolean
  doubleBet?: boolean
}

// Board key, built as `${category}::${value}`. See board.ts for helpers.
export type BoardCell = string

export type AnimationIntensity = 'full' | 'reduced' | 'off'

export interface GameSettings {
  // Number of categories drawn onto the board (3-8).
  categoryCount: number
  // 0 disables the timer, otherwise 10-120 seconds.
  timerSeconds: number
  steal: boolean
  doubleBet: boolean
  freeChoice: boolean
  sounds: boolean
  animationIntensity: AnimationIntensity
  volume: number
  muted: boolean
}

export type Phase =
  | 'home'
  | 'themes'
  | 'setup'
  | 'board'
  | 'question'
  | 'reveal'
  | 'steal'
  | 'final'
  | 'pause'
  | 'editor'
  | 'settings'
  | 'rules'

export interface ActiveQuestion {
  cellKey: BoardCell
  questionId: string
  category: string
  value: BetValue
  // Team currently answering (main answerer or current stealer).
  teamId: string
  // The team whose turn originally opened the cell.
  ownerTeamId: string
  doubleBet: boolean
  startedAt: number
  // True while the steal flow is active for this question.
  stealing: boolean
}

export interface HistoryEntry {
  id: string
  label: string
  snapshot: GameSnapshot
}

export interface GameState {
  teams: Team[]
  turnIndex: number
  board: Record<BoardCell, CellState>
  questionSetId?: string
  // Chosen on the theme screen before setup ('random' or a set id).
  setupSetId?: string
  settings: GameSettings
  phase: Phase
  previousPhase?: Phase
  // Full timeline of snapshots; historyIndex points at the current one.
  history: HistoryEntry[]
  historyIndex: number
  selectedCell?: BoardCell
  focusedCell?: BoardCell
  activeQuestion?: ActiveQuestion
  stealQueue: string[]
  pendingDoubleBetTeamId?: string
  freeChoiceActive: boolean
  endedEarly: boolean
}

// A stored state without the history fields, so snapshots cannot nest history.
export type GameSnapshot = Omit<GameState, 'history' | 'historyIndex'>

export interface RankingEntry {
  teamId: string
  name: string
  color: string
  score: number
  position: number
}

export interface TeamSummary {
  teamId: string
  name: string
  score: number
  correct: number
  wrong: number
  answered: number
  accuracy: number
  pointsWon: number
  pointsLost: number
  bestStreak: number
  bestCategory?: string
}
