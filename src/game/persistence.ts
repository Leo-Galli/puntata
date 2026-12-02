import { DEFAULT_SETTINGS } from './reducer.ts'
import type { GameSettings, GameState, Phase, RankingEntry, TeamSummary } from './types.ts'

export const STORAGE_KEY = 'puntata-v1'
export const CURRENT_VERSION = 1

export interface PersistedEnvelope {
  version: number
  state: GameState
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const VALID_PHASES: ReadonlySet<string> = new Set<Phase>([
  'home',
  'themes',
  'setup',
  'board',
  'question',
  'reveal',
  'steal',
  'final',
  'pause',
  'editor',
  'settings',
  'rules',
])

// A state is usable only if the fields the reducer relies on are present and well-typed.
const isGameStateLike = (value: unknown): value is GameState =>
  isRecord(value) &&
  Array.isArray(value.teams) &&
  isRecord(value.board) &&
  typeof value.phase === 'string' &&
  VALID_PHASES.has(value.phase) &&
  isRecord(value.settings) &&
  Array.isArray(value.history) &&
  typeof value.historyIndex === 'number'

// v0 stored a bare state without the newer transient fields; fill them with defaults.
const migrateV0toV1 = (raw: Record<string, unknown>): GameState => {
  const phase = typeof raw.phase === 'string' && VALID_PHASES.has(raw.phase) ? (raw.phase as Phase) : 'home'
  const settings: GameSettings = isRecord(raw.settings)
    ? { ...DEFAULT_SETTINGS, ...(raw.settings as Partial<GameSettings>) }
    : { ...DEFAULT_SETTINGS }
  return {
    teams: Array.isArray(raw.teams) ? (raw.teams as GameState['teams']) : [],
    turnIndex: typeof raw.turnIndex === 'number' ? raw.turnIndex : 0,
    board: isRecord(raw.board) ? (raw.board as GameState['board']) : {},
    questionSetId: typeof raw.questionSetId === 'string' ? raw.questionSetId : undefined,
    settings,
    phase,
    previousPhase: undefined,
    history: Array.isArray(raw.history) ? (raw.history as GameState['history']) : [],
    historyIndex: typeof raw.historyIndex === 'number' ? raw.historyIndex : 0,
    selectedCell: typeof raw.selectedCell === 'string' ? raw.selectedCell : undefined,
    focusedCell: typeof raw.focusedCell === 'string' ? raw.focusedCell : undefined,
    activeQuestion: isRecord(raw.activeQuestion) ? (raw.activeQuestion as unknown as GameState['activeQuestion']) : undefined,
    stealQueue: Array.isArray(raw.stealQueue) ? (raw.stealQueue as string[]) : [],
    pendingDoubleBetTeamId: typeof raw.pendingDoubleBetTeamId === 'string' ? raw.pendingDoubleBetTeamId : undefined,
    freeChoiceActive: Boolean(raw.freeChoiceActive),
    endedEarly: Boolean(raw.endedEarly),
  }
}

// Accepts any parsed JSON and returns a current-version GameState, or null if corrupt.
export const migrate = (parsed: unknown): GameState | null => {
  if (!isRecord(parsed)) return null
  const hasEnvelope = typeof parsed.version === 'number' && 'state' in parsed
  const version = hasEnvelope ? (parsed.version as number) : 0
  const rawState = hasEnvelope ? parsed.state : parsed
  if (!isRecord(rawState)) return null
  // Reject objects that carry none of the core game markers (corrupt / unrelated JSON).
  if (!Array.isArray(rawState.teams) && !isRecord(rawState.board)) return null
  const migrated = version < 1 ? migrateV0toV1(rawState) : rawState
  return isGameStateLike(migrated) ? migrated : null
}

export const save = (state: GameState): void => {
  if (typeof localStorage === 'undefined') return
  const envelope: PersistedEnvelope = { version: CURRENT_VERSION, state }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(envelope))
}

export const load = (): GameState | null => {
  if (typeof localStorage === 'undefined') return null
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return null
  try {
    return migrate(JSON.parse(raw))
  } catch {
    // Corrupt JSON: treat as no saved game.
    return null
  }
}

export const clearSaved = (): void => {
  if (typeof localStorage === 'undefined') return
  localStorage.removeItem(STORAGE_KEY)
}

// Wraps a CSV field in quotes only when it contains a separator, quote or newline.
const csvField = (value: string | number): string => {
  const text = String(value)
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

const toCsv = (header: string[], rows: (string | number)[][]): string =>
  [header, ...rows].map((row) => row.map(csvField).join(',')).join('\n')

export const rankingToCsv = (ranking: RankingEntry[]): string =>
  toCsv(
    ['Posizione', 'Squadra', 'Punteggio'],
    ranking.map((entry) => [entry.position, entry.name, entry.score]),
  )

export const teamStatsToCsv = (summaries: TeamSummary[]): string =>
  toCsv(
    ['Squadra', 'Punteggio', 'Corrette', 'Errate', 'Risposte', 'Precisione', 'Punti vinti', 'Punti persi', 'Serie migliore'],
    summaries.map((s) => [
      s.name,
      s.score,
      s.correct,
      s.wrong,
      s.answered,
      `${Math.round(s.accuracy * 100)}%`,
      s.pointsWon,
      s.pointsLost,
      s.bestStreak,
    ]),
  )
