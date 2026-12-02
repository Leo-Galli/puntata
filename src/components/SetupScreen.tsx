import { useState, useCallback, useMemo } from 'react'
import { useGameStore } from '../hooks/useGameStore.ts'
import { TEAM_COLORS, colorForIndex } from '../game/colors.ts'
import { pickRandomBoard, buildBoard } from '../game/board.ts'
import { DEFAULT_SETTINGS } from '../game/reducer.ts'
import { useI18n } from '../i18n/I18nContext.tsx'
import type { GameSettings } from '../game/types.ts'
import type { TeamInput } from '../game/actions.ts'

interface TeamSlot {
  id: string
  name: string
  color: string
}

export const SetupScreen = () => {
  const { state, dispatch, questionSets } = useGameStore()
  const { m, locale } = useI18n()
  const selectedSetId = state.setupSetId ?? 'random'

  const defaultTeamName = (i: number) => {
    const n = i + 1
    if (locale === 'es' || locale === 'ca') return `Equipo ${n}`
    if (locale === 'pt') return `Equipa ${n}`
    if (locale === 'fr') return `Equipe ${n}`
    if (locale === 'nl') return `Team ${n}`
    if (locale === 'pl') return `Druzyna ${n}`
    if (locale === 'ro') return `Echipa ${n}`
    if (locale === 'sv' || locale === 'de' || locale === 'en') return `Team ${n}`
    return `Squadra ${n}`
  }

  const [teamCount, setTeamCount] = useState(4)
  const [teams, setTeams] = useState<TeamSlot[]>(() =>
    Array.from({ length: 4 }, (_, i) => ({
      id: `team-${i}`,
      name: defaultTeamName(i),
      color: colorForIndex(i).hex,
    })),
  )
  const [categoryCount, setCategoryCount] = useState(6)
  const [timerSeconds, setTimerSeconds] = useState(0)
  const [steal, setSteal] = useState(false)
  const [doubleBet, setDoubleBet] = useState(false)
  const [freeChoice, setFreeChoice] = useState(false)
  const [sounds, setSounds] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [shuffling, setShuffling] = useState(false)

  const selectedSet = useMemo(
    () => (selectedSetId === 'random' ? undefined : questionSets.find((s) => s.id === selectedSetId)),
    [selectedSetId, questionSets],
  )
  const themeLabel = selectedSetId === 'random' ? m.setup.randomBoard : (selectedSet?.name ?? selectedSetId)

  const handleTeamCountChange = useCallback((n: number) => {
    const count = Math.max(1, Math.min(20, n))
    setTeamCount(count)
    setTeams((prev) => {
      if (count <= prev.length) return prev.slice(0, count)
      const next = [...prev]
      for (let i = prev.length; i < count; i++) {
        next.push({ id: `team-${i}`, name: defaultTeamName(i), color: colorForIndex(i).hex })
      }
      return next
    })
  }, [locale])

  const handleUpdateTeam = useCallback((index: number, patch: Partial<TeamSlot>) => {
    setTeams((prev) => prev.map((t, i) => (i === index ? { ...t, ...patch } : t)))
  }, [])

  const handleRandomOrder = useCallback(() => {
    setShuffling(true)
    setTimeout(() => {
      setTeams((prev) => {
        const copy = [...prev]
        for (let i = copy.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1))
          const tmp = copy[i]
          copy[i] = copy[j]
          copy[j] = tmp
        }
        return copy
      })
      setShuffling(false)
    }, 400)
  }, [])

  const handleStart = useCallback(() => {
    setError(null)
    const names = teams.map((t) => t.name.trim())
    if (names.some((n) => n.length === 0)) {
      setError(m.setup.emptyNames)
      return
    }
    if (new Set(names.map((n) => n.toLowerCase())).size !== names.length) {
      setError(m.setup.duplicateNames)
      return
    }

    const teamInputs: TeamInput[] = teams.map((t) => ({
      id: t.id,
      name: t.name.trim(),
      color: t.color,
    }))

    const clampedTimer =
      timerSeconds <= 0 ? 0 : Math.max(10, Math.min(120, timerSeconds))

    const settings: GameSettings = {
      ...DEFAULT_SETTINGS,
      categoryCount,
      timerSeconds: clampedTimer,
      steal,
      doubleBet,
      freeChoice,
      sounds,
    }

    let board: Record<string, { questionId: string, used: boolean }>
    let questionSetId: string | undefined

    if (selectedSetId === 'random') {
      const result = pickRandomBoard(questionSets, categoryCount, Math.random)
      board = result.board
    } else {
      const set = questionSets.find((s) => s.id === selectedSetId)
      if (!set) {
        setError(m.setup.setNotFound)
        return
      }
      const cats = set.categories.slice(0, categoryCount)
      board = buildBoard(cats, set.questions)
      questionSetId = set.id
    }

    dispatch({
      type: 'SETUP_GAME',
      teams: teamInputs,
      settings,
      board,
      questionSetId,
    })
  }, [teams, categoryCount, selectedSetId, timerSeconds, steal, doubleBet, freeChoice, sounds, questionSets, dispatch, m])

  return (
    <div className="setup-screen animate-fade-in">
      <h1>{m.setup.title}</h1>

      {error && <div className="setup-error" role="alert">{error}</div>}

      <section className="setup-section">
        <h2>{m.setup.selectedTheme}</h2>
        <div className="setup-theme-row">
          <strong className="setup-theme-name">{themeLabel}</strong>
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            onClick={() => dispatch({ type: 'SET_PHASE', phase: 'themes' })}
            aria-label={m.setup.changeTheme}
          >
            {m.setup.changeTheme}
          </button>
        </div>
        {selectedSet && (
          <ul className="theme-cats setup-theme-cats" aria-label={m.setup.categories}>
            {selectedSet.categories.map((cat) => (
              <li key={cat} className="theme-cat" title={cat}>
                <span className="theme-cat-text">{cat}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="setup-section">
        <h2>{m.setup.teams}</h2>
        <div className="setup-team-count">
          <button className="btn btn-icon" onClick={() => handleTeamCountChange(teamCount - 1)} aria-label={m.setup.removeTeam}>-</button>
          <input
            type="number"
            min={1}
            max={20}
            value={teamCount}
            onChange={(e) => handleTeamCountChange(Number(e.target.value))}
            className="setup-count-input"
            aria-label={m.setup.teamCount}
          />
          <button className="btn btn-icon" onClick={() => handleTeamCountChange(teamCount + 1)} aria-label={m.setup.addTeam}>+</button>
          <button className="btn btn-sm btn-secondary" onClick={handleRandomOrder} disabled={shuffling} aria-label={m.setup.randomOrder}>
            {shuffling ? m.setup.shuffling : m.setup.randomOrder}
          </button>
        </div>

        <div className="setup-team-list">
          {teams.map((team, i) => (
            <div key={team.id} className="setup-team-row">
              <span className="setup-team-num">{i + 1}.</span>
              <input
                type="text"
                value={team.name}
                onChange={(e) => handleUpdateTeam(i, { name: e.target.value })}
                className="setup-team-name"
                aria-label={`${m.setup.teams} ${i + 1}`}
                maxLength={30}
              />
              <select
                value={team.color}
                onChange={(e) => handleUpdateTeam(i, { color: e.target.value })}
                className="setup-team-color"
                aria-label={`${m.setup.teams} ${i + 1} color`}
                style={{ borderLeftColor: team.color, borderLeftWidth: 4 }}
              >
                {TEAM_COLORS.map((c) => (
                  <option key={c.hex} value={c.hex}>{c.name}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </section>

      <section className="setup-section">
        <div className="setup-row">
          <label htmlFor="setup-catcount">{m.setup.categories}</label>
          <input
            id="setup-catcount"
            type="range"
            min={3}
            max={8}
            value={categoryCount}
            onChange={(e) => setCategoryCount(Number(e.target.value))}
          />
          <span>{categoryCount}</span>
        </div>

        <div className="setup-timer-block">
          <div className="setup-row">
            <label className="setup-toggle">
              <input
                type="checkbox"
                checked={timerSeconds === 0}
                onChange={(e) => setTimerSeconds(e.target.checked ? 0 : 30)}
              />
              <span>{m.setup.timer}: {m.setup.timerOff}</span>
            </label>
          </div>
          {timerSeconds > 0 && (
            <div className="setup-row">
              <label htmlFor="setup-timer">{m.setup.timer}</label>
              <input
                id="setup-timer"
                type="range"
                min={10}
                max={120}
                step={5}
                value={timerSeconds}
                onChange={(e) => setTimerSeconds(Number(e.target.value))}
              />
              <input
                type="number"
                min={10}
                max={120}
                value={timerSeconds}
                onChange={(e) => {
                  const n = Number(e.target.value)
                  if (Number.isNaN(n)) return
                  setTimerSeconds(Math.max(10, Math.min(120, n)))
                }}
                className="setup-count-input"
                aria-label={m.setup.timer}
              />
              <span>s</span>
            </div>
          )}
          <small className="setup-hint">{m.setup.timerHint}</small>
        </div>
      </section>

      <section className="setup-section">
        <h2>{m.setup.optionalRules}</h2>
        <label className="setup-toggle">
          <input type="checkbox" checked={steal} onChange={(e) => setSteal(e.target.checked)} />
          <span>{m.setup.steal}</span>
        </label>
        <label className="setup-toggle">
          <input type="checkbox" checked={doubleBet} onChange={(e) => setDoubleBet(e.target.checked)} />
          <span>{m.setup.doubleBet}</span>
        </label>
        <label className="setup-toggle">
          <input type="checkbox" checked={freeChoice} onChange={(e) => setFreeChoice(e.target.checked)} />
          <span>{m.setup.freeChoice}</span>
        </label>
        <label className="setup-toggle">
          <input type="checkbox" checked={sounds} onChange={(e) => setSounds(e.target.checked)} />
          <span>{m.setup.sounds}</span>
        </label>
      </section>

      <div className="setup-actions">
        <button className="btn btn-secondary" onClick={() => dispatch({ type: 'SET_PHASE', phase: 'themes' })}>
          {m.setup.back}
        </button>
        <button className="btn btn-primary" onClick={handleStart}>
          {m.setup.start}
        </button>
      </div>
    </div>
  )
}
