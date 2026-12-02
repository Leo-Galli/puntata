import { useMemo, useState } from 'react'
import { useGameStore } from '../hooks/useGameStore.ts'
import { useI18n } from '../i18n/I18nContext.tsx'

export const ThemePickerScreen = () => {
  const { dispatch, questionSets } = useGameStore()
  const { m } = useI18n()
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return questionSets
    return questionSets.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.categories.some((c) => c.toLowerCase().includes(q)),
    )
  }, [questionSets, query])

  return (
    <div className="themes-screen animate-fade-in">
      <header className="themes-header">
        <div className="themes-header-bar">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => dispatch({ type: 'SET_PHASE', phase: 'home' })}
            aria-label={m.themes.back}
          >
            {m.themes.back}
          </button>
          <div className="themes-header-copy">
            <h1>{m.themes.title}</h1>
            <p className="themes-sub">{m.themes.subtitle.replace('{n}', String(questionSets.length))}</p>
          </div>
        </div>
        <label className="themes-search">
          <span className="sr-only">{m.themes.search}</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={m.themes.search}
            aria-label={m.themes.search}
          />
        </label>
      </header>

      <div className="themes-grid" role="list" aria-label={m.themes.title}>
        <div role="listitem" className="theme-card-wrap theme-card-wrap--banner">
          <button
            type="button"
            className="theme-card theme-card--random"
            onClick={() => dispatch({ type: 'SELECT_THEME', setId: 'random' })}
          >
            <span className="theme-card-kicker">{m.themes.randomHint}</span>
            <span className="theme-card-name">{m.themes.random}</span>
          </button>
        </div>

        {filtered.map((set) => (
          <div key={set.id} role="listitem" className="theme-card-wrap">
            <button
              type="button"
              className="theme-card"
              onClick={() => dispatch({ type: 'SELECT_THEME', setId: set.id })}
            >
              <span className="theme-card-top">
                <span className="theme-card-name">{set.name}</span>
                <span className="theme-card-count">
                  {set.categories.length} · {set.questions.length} {m.common.questions}
                </span>
              </span>
              <ul className="theme-cats" aria-label={m.setup.categories}>
                {set.categories.map((cat) => (
                  <li key={cat} className="theme-cat" title={cat}>
                    <span className="theme-cat-text">{cat}</span>
                  </li>
                ))}
              </ul>
            </button>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="themes-empty" role="status">{m.themes.empty}</p>
      )}
    </div>
  )
}
