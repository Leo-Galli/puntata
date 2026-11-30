import { useCallback } from 'react'
import { useGameStore } from '../hooks/useGameStore.ts'
import { sfx } from '../audio/sfx.ts'

export const StealScreen = () => {
  const { state, dispatch } = useGameStore()
  const { activeQuestion, stealQueue, teams, settings } = state

  const stealerId = stealQueue[0]
  const stealer = teams.find((t) => t.id === stealerId)

  const handleStartSteal = useCallback(() => {
    dispatch({ type: 'START_STEAL' })
  }, [dispatch])

  const handleStealCorrect = useCallback(() => {
    if (settings.sounds) sfx.correct()
    dispatch({ type: 'STEAL_JUDGE', correct: true })
  }, [settings.sounds, dispatch])

  const handleStealWrong = useCallback(() => {
    if (settings.sounds) sfx.wrong()
    dispatch({ type: 'STEAL_JUDGE', correct: false })
  }, [settings.sounds, dispatch])

  const handleSkip = useCallback(() => {
    dispatch({ type: 'SKIP_STEAL' })
  }, [dispatch])

  if (!activeQuestion || !stealer) return null

  return (
    <div className="steal-screen animate-fade-in">
      <h2 className="steal-title">Rubata</h2>

      <div className="steal-info" role="status" aria-live="polite">
        <span
          className="steal-team"
          style={{ color: stealer.color }}
        >
          {stealer.name}
        </span>
        <span className="steal-hint">
          puo tentare di rispondere ({stealQueue.length} squadr{stealQueue.length === 1 ? 'a' : 'e'} rimanent{stealQueue.length === 1 ? 'e' : 'i'})
        </span>
      </div>

      {!activeQuestion.stealing ? (
        <div className="steal-actions">
          <button
            className="btn btn-primary"
            onClick={handleStartSteal}
            aria-label="Inizia rubata"
            autoFocus
          >
            Inizia rubata
          </button>
          <button
            className="btn btn-secondary"
            onClick={handleSkip}
            aria-label="Salta rubata"
          >
            Salta rubata
          </button>
        </div>
      ) : (
        <div className="steal-judge" role="group" aria-label="Giudizio rubata">
          <button
            className="btn question-judge-correct"
            onClick={handleStealCorrect}
            aria-label="Rubata corretta (C)"
            style={{ background: 'var(--color-correct)', color: '#fff' }}
          >
            Corretta (C)
          </button>
          <button
            className="btn btn-danger"
            onClick={handleStealWrong}
            aria-label="Rubata errata (S)"
          >
            Errata (S)
          </button>
        </div>
      )}
    </div>
  )
}
