import { useState, useCallback } from 'react'
import { useGameStore } from '../hooks/useGameStore.ts'
import { clearSaved } from '../game/persistence.ts'
import { useI18n } from '../i18n/I18nContext.tsx'
import { LOCALES, LOCALE_LABELS, type Locale } from '../i18n/index.ts'
import type { AnimationIntensity } from '../game/types.ts'

export const SettingsScreen = () => {
  const { dispatch, state } = useGameStore()
  const { m, locale, setLocale } = useI18n()
  const [confirmReset, setConfirmReset] = useState(false)

  const handleResetAll = useCallback(() => {
    clearSaved()
    localStorage.removeItem('puntata-custom-sets')
    window.location.reload()
  }, [])

  return (
    <div className="settings-screen animate-fade-in">
      <div className="settings-header">
        <h1>{m.settings.title}</h1>
        <button
          className="btn btn-secondary"
          onClick={() => dispatch({ type: 'SET_PHASE', phase: 'home' })}
        >
          {m.settings.back}
        </button>
      </div>

      <section className="settings-section">
        <h2>{m.settings.language}</h2>
        <label className="settings-row">
          <select
            value={locale}
            onChange={(e) => setLocale(e.target.value as Locale)}
            aria-label={m.settings.language}
          >
            {LOCALES.map((code) => (
              <option key={code} value={code}>{LOCALE_LABELS[code]}</option>
            ))}
          </select>
        </label>
      </section>

      <section className="settings-section">
        <h2>{m.settings.audio}</h2>
        <label className="settings-row">
          <span>{m.settings.volume}</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={state.settings.volume}
            onChange={(e) =>
              dispatch({ type: 'PATCH_SETTINGS', patch: { volume: Number(e.target.value) } })
            }
            aria-label={m.settings.volume}
          />
          <span>{Math.round(state.settings.volume * 100)}%</span>
        </label>
        <label className="settings-row">
          <span>{m.settings.mute}</span>
          <input
            type="checkbox"
            checked={state.settings.muted}
            onChange={(e) =>
              dispatch({ type: 'PATCH_SETTINGS', patch: { muted: e.target.checked } })
            }
            aria-label={m.settings.mute}
          />
        </label>
      </section>

      <section className="settings-section">
        <h2>{m.settings.animations}</h2>
        <label className="settings-row">
          <span>{m.settings.intensity}</span>
          <select
            value={state.settings.animationIntensity}
            onChange={(e) =>
              dispatch({
                type: 'PATCH_SETTINGS',
                patch: { animationIntensity: e.target.value as AnimationIntensity },
              })
            }
            aria-label={m.settings.intensity}
          >
            <option value="full">{m.settings.full}</option>
            <option value="reduced">{m.settings.reduced}</option>
            <option value="off">{m.settings.off}</option>
          </select>
        </label>
        <small>{m.settings.reducedMotionNote}</small>
      </section>

      <section className="settings-section">
        <h2>{m.settings.data}</h2>
        {!confirmReset ? (
          <button
            className="btn btn-danger"
            onClick={() => setConfirmReset(true)}
            aria-label={m.settings.reset}
          >
            {m.settings.reset}
          </button>
        ) : (
          <div className="settings-confirm" role="alertdialog" aria-label={m.settings.resetConfirm}>
            <p>{m.settings.resetConfirm}</p>
            <div className="settings-confirm-actions" style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn-danger" onClick={handleResetAll}>
                {m.settings.confirmReset}
              </button>
              <button className="btn btn-secondary" onClick={() => setConfirmReset(false)}>
                {m.settings.cancel}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
