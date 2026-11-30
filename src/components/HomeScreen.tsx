import { useGameStore } from '../hooks/useGameStore.ts'
import { useI18n } from '../i18n/I18nContext.tsx'
import { LOCALES, LOCALE_LABELS, type Locale } from '../i18n/index.ts'

export const HomeScreen = () => {
  const { state, dispatch } = useGameStore()
  const { m, locale, setLocale } = useI18n()
  const canContinue =
    Boolean(state.previousPhase) &&
    state.previousPhase !== 'home' &&
    state.previousPhase !== 'setup' &&
    state.teams.length > 0 &&
    Object.keys(state.board).length > 0

  return (
    <div className="home-screen">
      <div className="home-logo">
        <h1 className="home-title">{m.home.title}</h1>
        <p className="home-subtitle">{m.home.subtitle}</p>
      </div>

      <div className="home-lang" role="group" aria-label={m.settings.language}>
        {LOCALES.map((code) => (
          <button
            key={code}
            type="button"
            aria-pressed={locale === code}
            onClick={() => setLocale(code as Locale)}
          >
            {LOCALE_LABELS[code]}
          </button>
        ))}
      </div>

      <nav className="home-menu" aria-label={m.home.title}>
        <button
          className="btn btn-primary home-btn"
          onClick={() => dispatch({ type: 'SET_PHASE', phase: 'themes' })}
          aria-label={m.home.newGame}
        >
          {m.home.newGame}
        </button>

        {canContinue && (
          <button
            className="btn btn-secondary home-btn"
            onClick={() => dispatch({ type: 'SET_PHASE', phase: state.previousPhase ?? 'board' })}
            aria-label={m.home.continue}
          >
            {m.home.continue}
          </button>
        )}

        <button
          className="btn btn-secondary home-btn"
          onClick={() => dispatch({ type: 'SET_PHASE', phase: 'editor' })}
          aria-label={m.home.editor}
        >
          {m.home.editor}
        </button>

        <button
          className="btn btn-secondary home-btn"
          onClick={() => dispatch({ type: 'SET_PHASE', phase: 'settings' })}
          aria-label={m.home.settings}
        >
          {m.home.settings}
        </button>

        <button
          className="btn btn-secondary home-btn"
          onClick={() => dispatch({ type: 'SET_PHASE', phase: 'rules' })}
          aria-label={m.home.rules}
        >
          {m.home.rules}
        </button>
      </nav>

      <footer className="home-footer">
        <small>{m.home.shortcutsHint}</small>
      </footer>
    </div>
  )
}
