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
        <h1>{m.themes.title}</h1>
        <p className="themes-sub">{m.themes.subtitle.replace('{n}', String(questionSets.length))}</p>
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
        <div role="listitem">
          <button
            type="button"
            className="theme-card theme-card--random"
            onClick={() => dispatch({ type: 'SELECT_THEME', setId: 'random' })}
          >
            <span className="theme-card-name">{m.themes.random}</span>
            <span className="theme-card-meta">{m.themes.randomHint}</span>
          </button>
        </div>

        {filtered.map((set) => (
          <div key={set.id} role="listitem">
            <button
              type="button"
              className="theme-card"
              onClick={() => dispatch({ type: 'SELECT_THEME', setId: set.id })}
            >
              <span className="theme-card-name">{set.name}</span>
              <span className="theme-card-meta">
                {set.categories.slice(0, 3).join(' · ')}
                {set.categories.length > 3 ? '…' : ''}
              </span>
              <span className="theme-card-count">
                {set.questions.length} {m.common.questions}
              </span>
            </button>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="themes-empty" role="status">{m.themes.empty}</p>
      )}

      <div className="themes-actions">
        <button
          className="btn btn-secondary"
          onClick={() => dispatch({ type: 'SET_PHASE', phase: 'home' })}
          aria-label={m.themes.back}
        >
          {m.themes.back}
        </button>
      </div>
    </div>
  )
}
