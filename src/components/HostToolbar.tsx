import { useState } from 'react'
import { useGameStore } from '../hooks/useGameStore.ts'
import { useI18n } from '../i18n/I18nContext.tsx'

export const HostToolbar = () => {
  const { state, dispatch } = useGameStore()
  const { m } = useI18n()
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
    <div className="host-toolbar" role="toolbar" aria-label="host">
      <button
        className="btn btn-sm btn-secondary"
        onClick={() => dispatch({ type: 'UNDO' })}
        aria-label={m.board.undo}
        disabled={state.historyIndex <= 0}
      >
        {m.board.undo}
      </button>
      <button
        className="btn btn-sm btn-secondary"
        onClick={() => dispatch({ type: 'SKIP_TURN' })}
        aria-label={m.board.skipTurn}
      >
        {m.board.skipTurn}
      </button>
      <button
        className="btn btn-sm btn-secondary"
        onClick={() => dispatch({ type: 'PAUSE' })}
        aria-label={m.board.pause}
      >
        {m.board.pause}
      </button>
      <button
        className="btn btn-sm btn-secondary"
        onClick={() => setShowCorrect(true)}
        aria-label={m.board.correctScore}
      >
        {m.board.correctScore}
      </button>
      {usedKeys.length > 0 && (
        <label className="host-reopen">
          <span className="sr-only">{m.board.reopen}</span>
          <select
            value={reopenKey}
            onChange={(e) => setReopenKey(e.target.value)}
            aria-label={m.board.reopenSelect}
          >
            <option value="">{m.board.reopenSelect}</option>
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
            {m.board.reopen}
          </button>
        </label>
      )}
      <button
        className="btn btn-sm btn-danger"
        onClick={() => {
          if (window.confirm(m.board.endConfirm)) {
            dispatch({ type: 'END_GAME' })
          }
        }}
        aria-label={m.board.end}
      >
        {m.board.end}
      </button>

      {showCorrect && (
        <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label={m.board.correctScore}>
          <div className="overlay-panel">
            <h2>{m.board.correctScore}</h2>
            <label>
              {m.board.team}
              <select value={teamId} onChange={(e) => setTeamId(e.target.value)}>
                {state.teams.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </label>
            <label>
              {m.board.delta}
              <input
                type="number"
                value={delta}
                onChange={(e) => setDelta(Number(e.target.value))}
                aria-label={m.board.delta}
              />
            </label>
            <label>
              {m.board.reason}
              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                aria-label={m.board.reason}
              />
            </label>
            <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
              <button className="btn btn-primary" onClick={handleCorrectScore}>{m.board.apply}</button>
              <button className="btn btn-secondary" onClick={() => setShowCorrect(false)}>{m.board.cancel}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
