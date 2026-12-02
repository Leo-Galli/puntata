import { createContext, useContext, useCallback, useReducer, useEffect, useState, type ReactNode } from 'react'
import { createElement } from 'react'
import type { Action } from '../game/actions.ts'
import { reducer, createInitialState } from '../game/reducer.ts'
import { save, load, clearSaved } from '../game/persistence.ts'
import { setSfxVolume, setSfxMuted } from '../audio/sfx.ts'
import type { GameState, QuestionSet } from '../game/types.ts'

interface GameStore {
  state: GameState
  dispatch: (action: Action) => void
  questionSets: QuestionSet[]
  currentSet: QuestionSet | undefined
}

const GameContext = createContext<GameStore | null>(null)

export const useGameStore = (): GameStore => {
  const ctx = useContext(GameContext)
  if (!ctx) throw new Error('useGameStore must be used within GameProvider')
  return ctx
}

const loadCustomSets = (): QuestionSet[] => {
  try {
    const raw = localStorage.getItem('puntata-custom-sets')
    return raw ? (JSON.parse(raw) as QuestionSet[]) : []
  } catch {
    return []
  }
}

const readInitialState = (): GameState => {
  const saved = load()
  if (
    saved === null &&
    typeof localStorage !== 'undefined' &&
    localStorage.getItem('puntata-v1')
  ) {
    // Real corrupt payload: wipe quietly and start fresh.
    clearSaved()
    return createInitialState()
  }
  if (!saved) return createInitialState()
  // Always land on home after reload; Continua restores previousPhase.
  if (saved.phase !== 'home' && saved.teams.length > 0 && Object.keys(saved.board).length > 0) {
    const resume =
      saved.phase === 'pause' ? (saved.previousPhase ?? 'board') : saved.phase
    return { ...saved, previousPhase: resume, phase: 'home' as const }
  }
  return saved
}

export const GameProvider = ({ children, sets }: { children: ReactNode, sets: QuestionSet[] }) => {
  const [customSets] = useState<QuestionSet[]>(() =>
    typeof localStorage === 'undefined' ? [] : loadCustomSets(),
  )
  const allSets = [...sets, ...customSets]

  const [state, rawDispatch] = useReducer(reducer, undefined, readInitialState)

  const dispatch = useCallback((action: Action) => {
    rawDispatch(action)
  }, [])

  useEffect(() => {
    save(state)
    setSfxVolume(state.settings.volume)
    setSfxMuted(state.settings.muted)
  }, [state])

  const currentSet = allSets.find((s) => s.id === state.questionSetId)
  const store: GameStore = { state, dispatch, questionSets: allSets, currentSet }

  return createElement(GameContext.Provider, { value: store }, children)
}
