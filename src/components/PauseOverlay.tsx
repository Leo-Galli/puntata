import { useGameStore } from '../hooks/useGameStore.ts'
import { useI18n } from '../i18n/I18nContext.tsx'

export const PauseOverlay = () => {
  const { dispatch } = useGameStore()
  const { m } = useI18n()

  return (
    <div className="pause-overlay" role="dialog" aria-modal="true" aria-label={m.pause.title}>
      <h1>{m.pause.title}</h1>
      <p>{m.pause.hint}</p>
      <button
        className="btn btn-primary"
        onClick={() => dispatch({ type: 'RESUME' })}
        aria-label={m.pause.resume}
      >
        {m.pause.resume}
      </button>
    </div>
  )
}
