import { useEffect, useCallback, useRef } from 'react'
import type { Action } from '../game/actions.ts'
import type { GameState } from '../game/types.ts'

interface KeyboardOptions {
  state: GameState
  dispatch: (action: Action) => void
  onToggleShortcuts: () => void
  onToggleFullscreen: () => void
  onToggleMute: () => void
}

export const useKeyboard = ({
  state,
  dispatch,
  onToggleShortcuts,
  onToggleFullscreen,
  onToggleMute,
}: KeyboardOptions) => {
  const stateRef = useRef(state)

  useEffect(() => {
    stateRef.current = state
  }, [state])

  const handler = useCallback((e: KeyboardEvent) => {
    const s = stateRef.current
    const phase = s.phase
    const tag = (e.target as HTMLElement)?.tagName
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return

    const key = e.key.toLowerCase()

    // Global shortcuts
    if (key === '?' || (key === '/' && e.shiftKey)) {
      e.preventDefault()
      onToggleShortcuts()
      return
    }
    if (key === 'm') {
      e.preventDefault()
      onToggleMute()
      return
    }
    if (key === 'escape') {
      e.preventDefault()
      if (phase === 'pause') {
        dispatch({ type: 'RESUME' })
      } else if (phase === 'question' || phase === 'reveal' || phase === 'steal') {
        // escape does nothing during active gameplay
      } else if (phase !== 'home') {
        dispatch({ type: 'SET_PHASE', phase: 'home' })
      }
      return
    }

    // Fullscreen: 'f' when NOT in TF answering phase
    const isTFAnswering = phase === 'question' && s.activeQuestion &&
      getCurrentQuestion(s)?.type === 'truefalse'
    if (key === 'f' && !isTFAnswering) {
      e.preventDefault()
      onToggleFullscreen()
      return
    }

    // Pause
    if (key === 'p' && (phase === 'board' || phase === 'question' || phase === 'reveal' || phase === 'steal')) {
      e.preventDefault()
      dispatch({ type: 'PAUSE' })
      return
    }
    if (phase === 'pause' && (key === 'p' || key === ' ')) {
      e.preventDefault()
      dispatch({ type: 'RESUME' })
      return
    }

    // Undo/redo
    if (key === 'u' && phase === 'board') {
      e.preventDefault()
      dispatch({ type: 'UNDO' })
      return
    }

    // Board navigation
    if (phase === 'board') {
      if (key === 'enter' && s.focusedCell) {
        e.preventDefault()
        dispatch({ type: 'SELECT_CELL', cellKey: s.focusedCell, now: Date.now() })
        return
      }
    }

    // Question phase: selection/confirm handled in QuestionScreen
    if (phase === 'question') return

    // Steal invite screen only (answering happens on question screen)
    if (phase === 'steal') return

    // Reveal phase
    if (phase === 'reveal') {
      if (key === ' ' || key === 'enter') {
        e.preventDefault()
        dispatch({ type: 'NEXT_TURN' })
        return
      }
    }

  }, [dispatch, onToggleShortcuts, onToggleFullscreen, onToggleMute])

  useEffect(() => {
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [handler])
}

// Helper - not exported, just used for keyboard context
const getCurrentQuestion = (_state: GameState) => {
  // We don't have the question set here, so we rely on activeQuestion metadata
  // The QuestionScreen component handles the actual question lookup
  // For keyboard, we just need to know the type from somewhere accessible
  // We'll use a global ref set by QuestionScreen
  return _currentQuestionRef
}

// Global ref for current question type (set by QuestionScreen)
let _currentQuestionRef: { type: string } | null = null
export const setCurrentQuestionRef = (q: { type: string } | null) => {
  _currentQuestionRef = q
}
