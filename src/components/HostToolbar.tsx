import { useState } from 'react'
import { useGameStore } from '../hooks/useGameStore.ts'

export const HostToolbar = () => {
  const { state, dispatch } = useGameStore()
  const [showCorrect, setShowCorrect] = useState(false)
  const [teamId, setTeamId] = useState(state.teams[0]?.id ?? '')
  const [delta, setDelta] = useState(0)
  const [reason, setReason] = useState('')
  const [reopenKey, setReopenKey] = useState('')

  const handleCorrectScore = () => {
    if (!teamId || !reason.trim()) return
    dispatch({ type: 'CORRECT_SCORE', teamId, delta, reason: reason.trim() })
    setShowCorrect(false)
    setDelta(0)
    setReason('')
  }

  const usedKeys = Object.entries(state.board)
    .filter(([, cell]) => cell.used)
    .map(([key]) => key)

  return (
    <div className="host-toolbar" role="toolbar" aria-label="Strumenti conduttore">
      <button
        className="btn btn-sm btn-secondary"
        onClick={() => dispatch({ type: 'UNDO' })}
        aria-label="Annulla ultima azione"
        disabled={state.historyIndex <= 0}
      >
        Annulla
      </button>
      <button
        className="btn btn-sm btn-secondary"
        onClick={() => dispatch({ type: 'SKIP_TURN' })}
        aria-label="Salta turno"
      >
        Salta turno
      </button>
      <button
        className="btn btn-sm btn-secondary"
        onClick={() => dispatch({ type: 'PAUSE' })}
        aria-label="Pausa"
      >
        Pausa
      </button>
      <button
        className="btn btn-sm btn-secondary"
        onClick={() => setShowCorrect(true)}
        aria-label="Correggi punteggio"
      >
        Correggi punteggio
      </button>
      {usedKeys.length > 0 && (
        <label className="host-reopen">
          <span className="sr-only">Riapri casella</span>
          <select
            value={reopenKey}
            onChange={(e) => setReopenKey(e.target.value)}
            aria-label="Seleziona casella da riaprire"
          >
            <option value="">Riapri casella...</option>
            {usedKeys.map((key) => (
              <option key={key} value={key}>{key.replace('::', ' ')}</option>
            ))}
          </select>
          <button
            className="btn btn-sm btn-secondary"
            disabled={!reopenKey}
            onClick={() => {
              if (!reopenKey) return
              dispatch({ type: 'REOPEN_CELL', cellKey: reopenKey })
              setReopenKey('')
            }}
          >
            Riapri
          </button>
        </label>
      )}
      <button
        className="btn btn-sm btn-danger"
        onClick={() => {
          if (window.confirm('Terminare la partita ora?')) {
            dispatch({ type: 'END_GAME' })
          }
        }}
        aria-label="Termina partita"
      >
        Termina
      </button>

      {showCorrect && (
        <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label="Correzione punteggio">
          <div className="overlay-panel">
            <h2>Correggi punteggio</h2>
            <label>
              Squadra
              <select value={teamId} onChange={(e) => setTeamId(e.target.value)}>
                {state.teams.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </label>
            <label>
              Variazione
              <input
                type="number"
                value={delta}
                onChange={(e) => setDelta(Number(e.target.value))}
                aria-label="Variazione punti"
              />
            </label>
            <label>
              Motivo
              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                aria-label="Motivo della correzione"
              />
            </label>
            <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
              <button className="btn btn-primary" onClick={handleCorrectScore}>Applica</button>
              <button className="btn btn-secondary" onClick={() => setShowCorrect(false)}>Annulla</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
