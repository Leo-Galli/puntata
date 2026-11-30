import { useCallback } from 'react'
import { useGameStore } from '../hooks/useGameStore.ts'
import { sfx } from '../audio/sfx.ts'
import { useI18n } from '../i18n/I18nContext.tsx'

export const StealScreen = () => {
  const { state, dispatch } = useGameStore()
  const { m } = useI18n()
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

  const remaining =
    stealQueue.length === 1
      ? m.steal.remainingOne
      : `${stealQueue.length} ${m.steal.remainingMany}`
  const stake = activeQuestion.value
  const correctLabel = m.question.correctPts.replace('{n}', String(stake))

  return (
    <div className="steal-screen animate-fade-in">
      <h2 className="steal-title">{m.steal.title}</h2>

      <div className="steal-info" role="status" aria-live="polite">
        <span className="steal-team" style={{ color: stealer.color }}>
          {stealer.name}
        </span>
        <span className="steal-hint">
          {m.steal.canTry} ({remaining})
        </span>
      </div>

      {!activeQuestion.stealing ? (
        <div className="steal-actions">
          <button className="btn btn-primary" onClick={handleStartSteal} aria-label={m.steal.start} autoFocus>
            {m.steal.start}
          </button>
          <button className="btn btn-secondary" onClick={handleSkip} aria-label={m.steal.skip}>
            {m.steal.skip}
          </button>
        </div>
      ) : (
        <div className="steal-judge" role="group" aria-label={m.steal.title}>
          <button
            className="btn question-judge-correct"
            onClick={handleStealCorrect}
            aria-label={correctLabel}
            style={{ background: 'var(--color-correct)', color: '#042316' }}
          >
            {correctLabel}
          </button>
          <button
            className="btn btn-danger"
            onClick={handleStealWrong}
            aria-label={m.question.wrong}
          >
            {m.question.wrong}
          </button>
        </div>
      )}
    </div>
  )
}
