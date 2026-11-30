import { createContext, useContext, useCallback, useReducer, useEffect, useRef, useState, type ReactNode } from 'react'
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

export const GameProvider = ({ children, sets }: { children: ReactNode, sets: QuestionSet[] }) => {
  const [corruptPrompt, setCorruptPrompt] = useState(false)
  const [customSets] = useState<QuestionSet[]>(() =>
    typeof localStorage === 'undefined' ? [] : loadCustomSets(),
  )
  const initialized = useRef(false)
  const allSets = [...sets, ...customSets]

  const [state, rawDispatch] = useReducer(reducer, undefined, () => {
    const saved = load()
    if (saved === null && typeof localStorage !== 'undefined' && localStorage.getItem('puntata-v1')) {
      // corrupt data detected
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
  })

  // Check for corrupt data on mount
  useEffect(() => {
    if (initialized.current) return
    initialized.current = true
    if (typeof localStorage !== 'undefined' && localStorage.getItem('puntata-v1') && state.phase === 'home' && state.teams.length === 0) {
      const raw = localStorage.getItem('puntata-v1')
      if (raw) {
        try {
          JSON.parse(raw)
          setCorruptPrompt(true)
        } catch {
          setCorruptPrompt(true)
        }
      }
    }
  }, [state.phase, state.teams.length])

  const dispatch = useCallback((action: Action) => {
    rawDispatch(action)
  }, [])

  // Autosave after every state change
  useEffect(() => {
    save(state)
    setSfxVolume(state.settings.volume)
    setSfxMuted(state.settings.muted)
  }, [state])

  const currentSet = allSets.find((s) => s.id === state.questionSetId)

  const store: GameStore = { state, dispatch, questionSets: allSets, currentSet }

  if (corruptPrompt) {
    return createElement('div', { className: 'overlay-backdrop' },
      createElement('div', { className: 'overlay-panel', style: { textAlign: 'center' } },
        createElement('h2', null, 'Dati salvati corrotti'),
        createElement('p', { style: { margin: '16px 0' } }, 'I dati della partita salvata sono corrotti. Vuoi cancellare e ricominciare?'),
        createElement('div', { style: { display: 'flex', gap: '12px', justifyContent: 'center' } },
          createElement('button', {
            className: 'btn btn-danger',
            onClick: () => { clearSaved(); setCorruptPrompt(false) },
          }, 'Cancella dati'),
          createElement('button', {
            className: 'btn btn-secondary',
            onClick: () => setCorruptPrompt(false),
          }, 'Ignora'),
        ),
      ),
    )
  }

  return createElement(GameContext.Provider, { value: store }, children)
}
