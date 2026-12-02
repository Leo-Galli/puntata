import { useGameStore } from '../hooks/useGameStore.ts'
import { useI18n } from '../i18n/I18nContext.tsx'
import { LOCALES, type Locale } from '../i18n/index.ts'
import type { Phase } from '../game/types.ts'

export const HomeScreen = () => {
  const { state, dispatch } = useGameStore()
  const { m, locale, setLocale } = useI18n()
  const canContinue =
    Boolean(state.previousPhase) &&
    state.previousPhase !== 'home' &&
    state.previousPhase !== 'setup' &&
    state.teams.length > 0 &&
    Object.keys(state.board).length > 0

  const menu: { label: string, phase: Phase, primary?: boolean }[] = [
    { label: m.home.newGame, phase: 'themes', primary: true },
  ]
  if (canContinue && state.previousPhase) {
    menu.push({ label: m.home.continue, phase: state.previousPhase })
  }
  menu.push(
    { label: m.home.editor, phase: 'editor' },
    { label: m.home.settings, phase: 'settings' },
    { label: m.home.rules, phase: 'rules' },
  )

  return (
    <div className="home-screen">
      <div className="home-stage">
        <p className="home-eyebrow">in onda</p>
        <h1 className="home-title">{m.home.title}</h1>
        <div className="home-rule" aria-hidden="true" />
        <p className="home-subtitle">{m.home.subtitle}</p>
      </div>

      <div className="home-lang" role="group" aria-label={m.settings.language}>
        {LOCALES.map((code) => (
          <button
            key={code}
            type="button"
            aria-pressed={locale === code}
            aria-label={code.toUpperCase()}
            onClick={() => setLocale(code as Locale)}
          >
            {code.toUpperCase()}
          </button>
        ))}
      </div>

      <nav className="home-menu" aria-label={m.home.title}>
        {menu.map((item, i) => (
          <button
            key={`${item.phase}-${item.label}`}
            type="button"
            className={`home-cue ${item.primary ? 'home-cue--primary' : ''}`}
            onClick={() => dispatch({ type: 'SET_PHASE', phase: item.phase })}
            aria-label={item.label}
          >
            <span className="home-cue-idx" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            <span className="home-cue-label">{item.label}</span>
          </button>
        ))}
      </nav>

      <footer className="home-footer">
        <small>{m.home.shortcutsHint}</small>
      </footer>
    </div>
  )
}
