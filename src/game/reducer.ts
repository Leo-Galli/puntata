import type { Action, TeamInput } from './actions.ts'
import { parseCellKey } from './board.ts'
import { colorForIndex } from './colors.ts'
import type {
  BetValue,
  BoardCell,
  CellState,
  GameSettings,
  GameSnapshot,
  GameState,
  Team,
  TeamStats,
} from './types.ts'

export const HISTORY_LIMIT = 50

export const DEFAULT_SETTINGS: GameSettings = {
  categoryCount: 6,
  timerSeconds: 0,
  steal: false,
  doubleBet: false,
  freeChoice: false,
  sounds: true,
  animationIntensity: 'full',
  volume: 0.7,
  muted: false,
}

// Actions that change persistent game state and should be undoable.
const HISTORIC: ReadonlySet<Action['type']> = new Set([
  'SET_TEAM_COUNT',
  'UPDATE_TEAM',
  'REORDER_TEAMS',
  'RANDOM_ORDER',
  'SELECT_CELL',
  'DECLARE_DOUBLE',
  'JUDGE_ANSWER',
  'TIMEOUT',
  'STEAL_JUDGE',
  'SKIP_STEAL',
  'NEXT_TURN',
  'SKIP_TURN',
  'CORRECT_SCORE',
  'REOPEN_CELL',
  'END_GAME',
])

const clamp = (value: number, min: number, max: number): number => Math.max(min, Math.min(max, value))

const emptyStats = (): TeamStats => ({
  correct: 0,
  wrong: 0,
  pointsWon: 0,
  pointsLost: 0,
  categoryCorrect: {},
  currentStreak: 0,
  bestStreak: 0,
})

const makeTeam = (input: TeamInput, index: number): Team => ({
  id: input.id ?? `team-${index}`,
  name: input.name,
  color: input.color,
  score: 0,
  doubleBetUsed: false,
  stats: emptyStats(),
})

const updateTeamById = (teams: Team[], teamId: string, fn: (team: Team) => Team): Team[] =>
  teams.map((team) => (team.id === teamId ? fn(team) : team))

const indexOfTeam = (teams: Team[], teamId: string): number => teams.findIndex((team) => team.id === teamId)

const resolveCell = (
  board: Record<BoardCell, CellState>,
  key: BoardCell,
  patch: Partial<CellState>,
): Record<BoardCell, CellState> => ({ ...board, [key]: { ...board[key], ...patch } })

const allUsed = (board: Record<BoardCell, CellState>): boolean => {
  const cells = Object.values(board)
  return cells.length > 0 && cells.every((cell) => cell.used)
}

// Ids of the other teams in turn order, starting from the team after the current one.
const othersInOrder = (state: GameState): string[] => {
  const n = state.teams.length
  const ids: string[] = []
  for (let i = 1; i < n; i++) ids.push(state.teams[(state.turnIndex + i) % n].id)
  return ids
}

const applyCorrect = (team: Team, scoreDelta: number, pointsWon: number, category: string): Team => {
  const currentStreak = team.stats.currentStreak + 1
  return {
    ...team,
    score: team.score + scoreDelta,
    stats: {
      ...team.stats,
      correct: team.stats.correct + 1,
      pointsWon: team.stats.pointsWon + pointsWon,
      categoryCorrect: {
        ...team.stats.categoryCorrect,
        [category]: (team.stats.categoryCorrect[category] ?? 0) + 1,
      },
      currentStreak,
      bestStreak: Math.max(team.stats.bestStreak, currentStreak),
    },
  }
}

const applyWrong = (team: Team, loss: number): Team => ({
  ...team,
  score: team.score - loss,
  stats: { ...team.stats, wrong: team.stats.wrong + 1, pointsLost: team.stats.pointsLost + loss, currentStreak: 0 },
})

// Marks a correct resolution, applying the free-choice rule if enabled.
const settleCorrect = (
  state: GameState,
  winnerId: string,
  value: BetValue,
  mult: number,
  category: string,
  cellKey: BoardCell,
): GameState => {
  const teams = updateTeamById(state.teams, winnerId, (t) => applyCorrect(t, value * mult, value * mult, category))
  const board = resolveCell(state.board, cellKey, { used: true, teamId: winnerId, correct: true })
  const freeChoiceActive = state.settings.freeChoice
  const turnIndex = freeChoiceActive ? indexOfTeam(teams, winnerId) : state.turnIndex
  return {
    ...state,
    teams,
    board,
    phase: 'reveal',
    stealQueue: [],
    activeQuestion: state.activeQuestion ? { ...state.activeQuestion, stealing: false } : undefined,
    turnIndex,
    freeChoiceActive,
  }
}

const resolveAnswer = (state: GameState, correct: boolean): GameState => {
  const aq = state.activeQuestion
  if (!aq || state.phase !== 'question') return state
  const mult = aq.doubleBet ? 2 : 1
  if (correct) return settleCorrect(state, aq.ownerTeamId, aq.value, mult, aq.category, aq.cellKey)

  const teams = updateTeamById(state.teams, aq.ownerTeamId, (t) => applyWrong(t, aq.value * mult))
  const board = resolveCell(state.board, aq.cellKey, { used: true, teamId: aq.ownerTeamId, correct: false })
  const others = othersInOrder(state)
  if (state.settings.steal && others.length > 0) {
    return { ...state, teams, board, phase: 'steal', stealQueue: others, activeQuestion: { ...aq, stealing: false } }
  }
  return { ...state, teams, board, phase: 'reveal', stealQueue: [], activeQuestion: { ...aq, stealing: false } }
}

const hasDuplicateNames = (names: string[]): boolean => {
  const normalized = names.map((name) => name.trim().toLowerCase())
  return new Set(normalized).size !== normalized.length
}

// Builds the snapshot stored in history (no history fields, deep-cloned to avoid aliasing).
const toSnapshot = (state: GameState): GameSnapshot => {
  const { history: _history, historyIndex: _historyIndex, ...rest } = state
  return structuredClone(rest)
}

const restore = (snapshot: GameSnapshot, history: GameState['history'], historyIndex: number): GameState => ({
  ...structuredClone(snapshot),
  history,
  historyIndex,
})

const initHistory = (state: GameState, label: string): GameState => {
  const snapshot = toSnapshot(state)
  return { ...state, history: [{ id: 'h0', label, snapshot }], historyIndex: 0 }
}

// Appends the resulting state as a new snapshot, trimming the timeline to HISTORY_LIMIT.
const commit = (prev: GameState, next: GameState, label: string): GameState => {
  const snapshot = toSnapshot(next)
  const base = prev.history.slice(0, prev.historyIndex + 1)
  let history = [...base, { id: `h${base.length}`, label, snapshot }]
  if (history.length > HISTORY_LIMIT) history = history.slice(history.length - HISTORY_LIMIT)
  return { ...next, history, historyIndex: history.length - 1 }
}

const undo = (state: GameState): GameState => {
  if (state.historyIndex <= 0) return state
  const index = state.historyIndex - 1
  return restore(state.history[index].snapshot, state.history, index)
}

const redo = (state: GameState): GameState => {
  if (state.historyIndex >= state.history.length - 1) return state
  const index = state.historyIndex + 1
  return restore(state.history[index].snapshot, state.history, index)
}

const setupGame = (state: GameState, action: Extract<Action, { type: 'SETUP_GAME' }>): GameState => {
  if (hasDuplicateNames(action.teams.map((t) => t.name))) return state
  const next: GameState = {
    teams: action.teams.map((team, index) => makeTeam(team, index)),
    turnIndex: 0,
    board: structuredClone(action.board),
    questionSetId: action.questionSetId,
    setupSetId: undefined,
    settings: action.settings,
    phase: 'board',
    history: [],
    historyIndex: 0,
    stealQueue: [],
    freeChoiceActive: false,
    endedEarly: false,
  }
  return initHistory(next, 'Partita avviata')
}

const rivincita = (state: GameState, action: Extract<Action, { type: 'RIVINCITA' }>): GameState => {
  const teams = state.teams.map((team) => ({ ...team, score: 0, doubleBetUsed: false, stats: emptyStats() }))
  const next: GameState = {
    ...state,
    teams,
    turnIndex: 0,
    board: structuredClone(action.board),
    questionSetId: action.questionSetId ?? state.questionSetId,
    phase: 'board',
    previousPhase: undefined,
    selectedCell: undefined,
    focusedCell: undefined,
    activeQuestion: undefined,
    stealQueue: [],
    pendingDoubleBetTeamId: undefined,
    freeChoiceActive: false,
    endedEarly: false,
    history: [],
    historyIndex: 0,
  }
  return initHistory(next, 'Rivincita')
}

// Applies every non history-control action. Returns the same reference to reject a no-op.
const apply = (state: GameState, action: Action): GameState => {
  switch (action.type) {
    case 'SET_TEAM_COUNT': {
      const count = clamp(Math.trunc(action.count), 1, 20)
      const teams = state.teams.slice(0, count)
      for (let i = teams.length; i < count; i++) {
        teams.push(makeTeam({ name: `Squadra ${i + 1}`, color: colorForIndex(i).hex }, i))
      }
      return { ...state, teams }
    }

    case 'UPDATE_TEAM': {
      const index = indexOfTeam(state.teams, action.teamId)
      if (index < 0) return state
      if (action.patch.name !== undefined) {
        const norm = action.patch.name.trim().toLowerCase()
        const clash = state.teams.some((t, i) => i !== index && t.name.trim().toLowerCase() === norm)
        if (clash) return state
      }
      const teams = state.teams.map((team, i) =>
        i === index
          ? {
              ...team,
              ...(action.patch.name !== undefined ? { name: action.patch.name } : {}),
              ...(action.patch.color !== undefined ? { color: action.patch.color } : {}),
            }
          : team,
      )
      return { ...state, teams }
    }

    case 'REORDER_TEAMS':
    case 'RANDOM_ORDER': {
      const byId = new Map(state.teams.map((team) => [team.id, team]))
      const reordered: Team[] = []
      for (const id of action.order) {
        const team = byId.get(id)
        if (team) reordered.push(team)
      }
      for (const team of state.teams) if (!action.order.includes(team.id)) reordered.push(team)
      return { ...state, teams: reordered, turnIndex: 0 }
    }

    case 'SELECT_CELL': {
      if (state.phase !== 'board') return state
      const cell = state.board[action.cellKey]
      if (!cell || cell.used) return state
      const owner = state.teams[state.turnIndex]
      if (!owner) return state
      const { category, value } = parseCellKey(action.cellKey)
      const doubleBet = state.pendingDoubleBetTeamId === owner.id
      const teams = doubleBet ? updateTeamById(state.teams, owner.id, (t) => ({ ...t, doubleBetUsed: true })) : state.teams
      const board = resolveCell(state.board, action.cellKey, { doubleBet: doubleBet || cell.doubleBet })
      return {
        ...state,
        teams,
        board,
        selectedCell: action.cellKey,
        phase: 'question',
        pendingDoubleBetTeamId: undefined,
        freeChoiceActive: false,
        activeQuestion: {
          cellKey: action.cellKey,
          questionId: cell.questionId,
          category,
          value,
          teamId: owner.id,
          ownerTeamId: owner.id,
          doubleBet,
          startedAt: action.now ?? 0,
          stealing: false,
        },
      }
    }

    case 'DECLARE_DOUBLE': {
      if (state.phase !== 'board' || !state.settings.doubleBet) return state
      const current = state.teams[state.turnIndex]
      if (!current || current.id !== action.teamId || current.doubleBetUsed) return state
      return { ...state, pendingDoubleBetTeamId: action.teamId }
    }

    case 'JUDGE_ANSWER':
      return resolveAnswer(state, action.correct)

    case 'TIMEOUT':
      return resolveAnswer(state, false)

    case 'START_STEAL': {
      if (state.phase !== 'steal' || state.stealQueue.length === 0 || !state.activeQuestion) return state
      return {
        ...state,
        phase: 'question',
        activeQuestion: { ...state.activeQuestion, stealing: true, teamId: state.stealQueue[0] },
      }
    }

    case 'STEAL_JUDGE': {
      const aq = state.activeQuestion
      if (!aq || state.stealQueue.length === 0) return state
      const fromStealScreen = state.phase === 'steal'
      const fromStealQuestion = state.phase === 'question' && aq.stealing
      if (!fromStealScreen && !fromStealQuestion) return state
      const stealerId = state.stealQueue[0]
      if (action.correct) return settleCorrect(state, stealerId, aq.value, 1, aq.category, aq.cellKey)
      const rest = state.stealQueue.slice(1)
      if (rest.length > 0) {
        return {
          ...state,
          phase: 'question',
          stealQueue: rest,
          activeQuestion: { ...aq, teamId: rest[0], stealing: true },
        }
      }
      return { ...state, stealQueue: [], phase: 'reveal', activeQuestion: { ...aq, stealing: false } }
    }

    case 'SKIP_STEAL': {
      const stealingNow = state.phase === 'steal' || (state.phase === 'question' && state.activeQuestion?.stealing)
      if (!stealingNow) return state
      return {
        ...state,
        stealQueue: [],
        phase: 'reveal',
        activeQuestion: state.activeQuestion ? { ...state.activeQuestion, stealing: false } : undefined,
      }
    }

    case 'NEXT_TURN': {
      if (state.phase !== 'reveal') return state
      const n = state.teams.length
      const turnIndex = state.freeChoiceActive ? state.turnIndex : (state.turnIndex + 1) % n
      const next: GameState = {
        ...state,
        phase: 'board',
        activeQuestion: undefined,
        selectedCell: undefined,
        stealQueue: [],
        pendingDoubleBetTeamId: undefined,
        freeChoiceActive: false,
        turnIndex,
      }
      if (allUsed(next.board)) return { ...next, phase: 'final', endedEarly: false }
      return next
    }

    case 'SKIP_TURN': {
      if (state.phase !== 'board') return state
      const n = state.teams.length
      return {
        ...state,
        turnIndex: (state.turnIndex + 1) % n,
        selectedCell: undefined,
        pendingDoubleBetTeamId: undefined,
        freeChoiceActive: false,
      }
    }

    case 'CORRECT_SCORE': {
      if (indexOfTeam(state.teams, action.teamId) < 0) return state
      const teams = updateTeamById(state.teams, action.teamId, (t) => ({ ...t, score: t.score + action.delta }))
      return { ...state, teams }
    }

    case 'REOPEN_CELL': {
      const cell = state.board[action.cellKey]
      if (!cell) return state
      return { ...state, board: { ...state.board, [action.cellKey]: { questionId: cell.questionId, used: false } } }
    }

    case 'PAUSE':
      if (state.phase === 'pause') return state
      return { ...state, previousPhase: state.phase, phase: 'pause' }

    case 'RESUME':
      if (state.phase !== 'pause') return state
      return { ...state, phase: state.previousPhase ?? 'board', previousPhase: undefined }

    case 'END_GAME':
      return { ...state, phase: 'final', endedEarly: !allUsed(state.board) }

    case 'SET_PHASE':
      return { ...state, previousPhase: state.phase, phase: action.phase }

    case 'SELECT_THEME':
      return { ...state, setupSetId: action.setId, phase: 'setup', previousPhase: 'themes' }

    case 'SELECT_BOARD_CELL_FOCUS':
      return { ...state, focusedCell: action.cellKey }

    case 'PATCH_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.patch } }

    // Handled before apply(); listed so the switch stays exhaustive.
    case 'SETUP_GAME':
    case 'RIVINCITA':
    case 'UNDO':
    case 'REDO':
      return state

    default: {
      const _exhaustive: never = action
      return _exhaustive
    }
  }
}

const labelFor = (action: Action): string => {
  switch (action.type) {
    case 'SET_TEAM_COUNT':
      return 'Numero squadre'
    case 'UPDATE_TEAM':
      return 'Modifica squadra'
    case 'REORDER_TEAMS':
      return 'Riordino squadre'
    case 'RANDOM_ORDER':
      return 'Ordine casuale'
    case 'SELECT_CELL':
      return 'Apertura domanda'
    case 'DECLARE_DOUBLE':
      return 'Punti doppi dichiarati'
    case 'JUDGE_ANSWER':
      return action.correct ? 'Risposta corretta' : 'Risposta errata'
    case 'TIMEOUT':
      return 'Tempo scaduto'
    case 'STEAL_JUDGE':
      return action.correct ? 'Rubata riuscita' : 'Rubata fallita'
    case 'SKIP_STEAL':
      return 'Rubata saltata'
    case 'NEXT_TURN':
      return 'Turno successivo'
    case 'SKIP_TURN':
      return 'Turno saltato'
    case 'CORRECT_SCORE':
      return `Correzione punteggio: ${action.reason}`
    case 'REOPEN_CELL':
      return 'Cella riaperta'
    case 'END_GAME':
      return 'Partita terminata'
    default:
      return action.type
  }
}

export const reducer = (state: GameState, action: Action): GameState => {
  switch (action.type) {
    case 'UNDO':
      return undo(state)
    case 'REDO':
      return redo(state)
    case 'SETUP_GAME':
      return setupGame(state, action)
    case 'RIVINCITA':
      return rivincita(state, action)
    default:
      break
  }
  const next = apply(state, action)
  // Reference equality means the action was a rejected no-op: skip history.
  if (next === state) return state
  if (HISTORIC.has(action.type)) return commit(state, next, labelFor(action))
  return next
}

export const createInitialState = (): GameState => {
  const base: GameState = {
    teams: [],
    turnIndex: 0,
    board: {},
    settings: { ...DEFAULT_SETTINGS },
    phase: 'home',
    history: [],
    historyIndex: 0,
    stealQueue: [],
    freeChoiceActive: false,
    endedEarly: false,
  }
  return initHistory(base, 'Stato iniziale')
}

export interface SetupParams {
  teams: TeamInput[]
  board: Record<BoardCell, CellState>
  settings?: Partial<GameSettings>
  questionSetId?: string
}

// Test helper: returns a ready-to-play board state from teams and a prebuilt board.
export const createSetupState = (params: SetupParams): GameState =>
  reducer(createInitialState(), {
    type: 'SETUP_GAME',
    teams: params.teams,
    board: params.board,
    settings: { ...DEFAULT_SETTINGS, ...params.settings },
    questionSetId: params.questionSetId,
  })
