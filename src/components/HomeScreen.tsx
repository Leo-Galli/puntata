import { useGameStore } from '../hooks/useGameStore.ts'

export const HomeScreen = () => {
  const { state, dispatch } = useGameStore()
  const canContinue =
    Boolean(state.previousPhase) &&
    state.previousPhase !== 'home' &&
    state.previousPhase !== 'setup' &&
    state.teams.length > 0 &&
    Object.keys(state.board).length > 0

  return (
    <div className="home-screen">
      <div className="home-logo">
        <h1 className="home-title">Puntata</h1>
        <p className="home-subtitle">Il quiz a squadre</p>
      </div>

      <nav className="home-menu" aria-label="Menu principale">
        <button
          className="btn btn-primary home-btn"
          onClick={() => dispatch({ type: 'SET_PHASE', phase: 'setup' })}
          aria-label="Nuova partita"
        >
          Nuova partita
        </button>

        {canContinue && (
          <button
            className="btn btn-secondary home-btn"
            onClick={() => dispatch({ type: 'SET_PHASE', phase: state.previousPhase ?? 'board' })}
            aria-label="Continua partita salvata"
          >
            Continua partita
          </button>
        )}

        <button
          className="btn btn-secondary home-btn"
          onClick={() => dispatch({ type: 'SET_PHASE', phase: 'editor' })}
          aria-label="Editor domande"
        >
          Editor domande
        </button>

        <button
          className="btn btn-secondary home-btn"
          onClick={() => dispatch({ type: 'SET_PHASE', phase: 'settings' })}
          aria-label="Impostazioni"
        >
          Impostazioni
        </button>

        <button
          className="btn btn-secondary home-btn"
          onClick={() => dispatch({ type: 'SET_PHASE', phase: 'rules' })}
          aria-label="Regole del gioco"
        >
          Regole
        </button>
      </nav>

      <footer className="home-footer">
        <small>Premi ? per le scorciatoie da tastiera</small>
      </footer>
    </div>
  )
}
