import { useCallback } from 'react'
import { useGameStore } from '../hooks/useGameStore.ts'
import { useI18n } from '../i18n/I18nContext.tsx'

export const StealScreen = () => {
  const { state, dispatch } = useGameStore()
  const { m } = useI18n()
  const { stealQueue, teams } = state

  const stealerId = stealQueue[0]
  const stealer = teams.find((t) => t.id === stealerId)

  const handleStartSteal = useCallback(() => {
    dispatch({ type: 'START_STEAL' })
  }, [dispatch])

  const handleSkip = useCallback(() => {
    dispatch({ type: 'SKIP_STEAL' })
  }, [dispatch])

  if (!stealer) return null

  const remaining =
    stealQueue.length === 1
      ? m.steal.remainingOne
      : `${stealQueue.length} ${m.steal.remainingMany}`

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

      <div className="steal-actions">
        <button className="btn btn-primary" onClick={handleStartSteal} aria-label={m.steal.start} autoFocus>
          {m.steal.start}
        </button>
        <button className="btn btn-secondary" onClick={handleSkip} aria-label={m.steal.skip}>
          {m.steal.skip}
        </button>
      </div>
    </div>
  )
}
