import type { BoardCell, CellState, GameSettings, Phase, Team } from './types.ts'

// Minimal team data needed to seed a game; ids/scores/stats are created by the reducer.
export interface TeamInput {
  id?: string
  name: string
  color: string
}

export type Action =
  // Starts a brand new game: seeds teams, settings and the prebuilt board.
  | { type: 'SETUP_GAME'; teams: TeamInput[]; settings: GameSettings; board: Record<BoardCell, CellState>; questionSetId?: string }
  // Adjusts how many team slots exist during setup.
  | { type: 'SET_TEAM_COUNT'; count: number }
  | { type: 'UPDATE_TEAM'; teamId: string; patch: Partial<Pick<Team, 'name' | 'color'>> }
  // Reorders teams by the given id order (also used for randomized order).
  | { type: 'REORDER_TEAMS'; order: string[] }
  | { type: 'RANDOM_ORDER'; order: string[] }
  // Opens a cell for the current team.
  | { type: 'SELECT_CELL'; cellKey: BoardCell; now?: number }
  // Declares a double bet before the question opens.
  | { type: 'DECLARE_DOUBLE'; teamId: string }
  | { type: 'JUDGE_ANSWER'; correct: boolean }
  | { type: 'TIMEOUT' }
  | { type: 'START_STEAL' }
  | { type: 'STEAL_JUDGE'; correct: boolean }
  | { type: 'SKIP_STEAL' }
  | { type: 'NEXT_TURN' }
  | { type: 'SKIP_TURN' }
  | { type: 'UNDO' }
  | { type: 'REDO' }
  | { type: 'CORRECT_SCORE'; teamId: string; delta: number; reason: string }
  | { type: 'REOPEN_CELL'; cellKey: BoardCell }
  | { type: 'PAUSE' }
  | { type: 'RESUME' }
  | { type: 'END_GAME' }
  // Rematch: keep teams, reset scores/stats and load a fresh board.
  | { type: 'RIVINCITA'; board: Record<BoardCell, CellState>; questionSetId?: string }
  | { type: 'SET_PHASE'; phase: Phase }
  // Picks a theme (or random) then opens setup.
  | { type: 'SELECT_THEME'; setId: string }
  // Keyboard focus on the board; does not affect game history.
  | { type: 'SELECT_BOARD_CELL_FOCUS'; cellKey?: BoardCell }
  // Patch settings without resetting the game (mute, volume, animation).
  | { type: 'PATCH_SETTINGS'; patch: Partial<GameSettings> }

export type ActionType = Action['type']
