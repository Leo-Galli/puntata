import { useGameStore } from '../hooks/useGameStore.ts'
import { useI18n } from '../i18n/I18nContext.tsx'
import { LOCALES, type Locale } from '../i18n/index.ts'
import type { Phase } from '../game/types.ts'

const GITHUB_URL = 'https://github.com/Leo-Galli/puntata'

const GitHubIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path
      fill="currentColor"
      d="M12 2C6.48 2 2 6.58 2 12.26c0 4.52 2.87 8.35 6.84 9.71.5.1.68-.22.68-.48 0-.24-.01-.87-.01-1.71-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.31.1-2.73 0 0 .84-.27 2.75 1.05A9.3 9.3 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.9-1.32 2.74-1.05 2.74-1.05.55 1.42.2 2.47.1 2.73.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.8-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .26.18.59.69.48A10.03 10.03 0 0 0 22 12.26C22 6.58 17.52 2 12 2z"
    />
  </svg>
)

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
        <p className="home-eyebrow">
          <span className="home-live-dot" aria-hidden="true" />
          in onda
        </p>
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
        <a
          className="home-github"
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub — Leo-Galli/puntata"
        >
          <GitHubIcon />
          <span>GitHub</span>
        </a>
      </footer>
    </div>
  )
}
