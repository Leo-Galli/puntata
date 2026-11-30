import { useGameStore } from '../hooks/useGameStore.ts'

export const PauseOverlay = () => {
  const { dispatch } = useGameStore()

  return (
    <div className="pause-overlay" role="dialog" aria-modal="true" aria-label="Partita in pausa">
      <h1>Pausa</h1>
      <p>Il tabellone e nascosto. Premi P o Spazio per riprendere.</p>
      <button
        className="btn btn-primary"
        onClick={() => dispatch({ type: 'RESUME' })}
        aria-label="Riprendi partita"
      >
        Riprendi
      </button>
    </div>
  )
}
