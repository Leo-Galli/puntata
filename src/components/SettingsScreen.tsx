import { useState, useCallback } from 'react'
import { useGameStore } from '../hooks/useGameStore.ts'
import { clearSaved } from '../game/persistence.ts'
import type { AnimationIntensity } from '../game/types.ts'

export const SettingsScreen = () => {
  const { dispatch, state } = useGameStore()
  const [confirmReset, setConfirmReset] = useState(false)

  const handleResetAll = useCallback(() => {
    clearSaved()
    localStorage.removeItem('puntata-custom-sets')
    window.location.reload()
  }, [])

  return (
    <div className="settings-screen animate-fade-in">
      <div className="settings-header">
        <h1>Impostazioni</h1>
        <button
          className="btn btn-secondary"
          onClick={() => dispatch({ type: 'SET_PHASE', phase: 'home' })}
        >
          Indietro
        </button>
      </div>

      <section className="settings-section">
        <h2>Audio</h2>
        <label className="settings-row">
          <span>Volume</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={state.settings.volume}
            onChange={(e) =>
              dispatch({ type: 'PATCH_SETTINGS', patch: { volume: Number(e.target.value) } })
            }
            aria-label="Volume"
          />
          <span>{Math.round(state.settings.volume * 100)}%</span>
        </label>
        <label className="settings-row">
          <span>Muto</span>
          <input
            type="checkbox"
            checked={state.settings.muted}
            onChange={(e) =>
              dispatch({ type: 'PATCH_SETTINGS', patch: { muted: e.target.checked } })
            }
            aria-label="Muto"
          />
        </label>
      </section>

      <section className="settings-section">
        <h2>Animazioni</h2>
        <label className="settings-row">
          <span>Intensita</span>
          <select
            value={state.settings.animationIntensity}
            onChange={(e) =>
              dispatch({
                type: 'PATCH_SETTINGS',
                patch: { animationIntensity: e.target.value as AnimationIntensity },
              })
            }
            aria-label="Intensita animazioni"
          >
            <option value="full">Piene</option>
            <option value="reduced">Ridotte</option>
            <option value="off">Spente</option>
          </select>
        </label>
        <small>Rispetta anche le preferenze di sistema (prefers-reduced-motion)</small>
      </section>

      <section className="settings-section">
        <h2>Dati</h2>
        {!confirmReset ? (
          <button
            className="btn btn-danger"
            onClick={() => setConfirmReset(true)}
            aria-label="Cancella tutti i dati"
          >
            Cancella tutti i dati
          </button>
        ) : (
          <div className="settings-confirm" role="alertdialog" aria-label="Conferma cancellazione">
            <p>Sei sicuro? Tutti i dati verranno cancellati permanentemente.</p>
            <div className="settings-confirm-actions">
              <button className="btn btn-danger" onClick={handleResetAll}>
                Conferma cancellazione
              </button>
              <button className="btn btn-secondary" onClick={() => setConfirmReset(false)}>
                Annulla
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
