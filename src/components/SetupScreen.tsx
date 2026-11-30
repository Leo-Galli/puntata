import { useState, useCallback } from 'react'
import { useGameStore } from '../hooks/useGameStore.ts'
import { TEAM_COLORS, colorForIndex } from '../game/colors.ts'
import { pickRandomBoard, buildBoard } from '../game/board.ts'
import { DEFAULT_SETTINGS } from '../game/reducer.ts'
import type { GameSettings } from '../game/types.ts'
import type { TeamInput } from '../game/actions.ts'

interface TeamSlot {
  id: string
  name: string
  color: string
}

export const SetupScreen = () => {
  const { dispatch, questionSets } = useGameStore()

  const [teamCount, setTeamCount] = useState(4)
  const [teams, setTeams] = useState<TeamSlot[]>(() =>
    Array.from({ length: 4 }, (_, i) => ({
      id: `team-${i}`,
      name: `Squadra ${i + 1}`,
      color: colorForIndex(i).hex,
    }))
  )
  const [categoryCount, setCategoryCount] = useState(5)
  const [selectedSetId, setSelectedSetId] = useState<string>('random')
  const [timerSeconds, setTimerSeconds] = useState(30)
  const [steal, setSteal] = useState(false)
  const [doubleBet, setDoubleBet] = useState(false)
  const [freeChoice, setFreeChoice] = useState(false)
  const [sounds, setSounds] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [shuffling, setShuffling] = useState(false)

  const handleTeamCountChange = useCallback((n: number) => {
    const count = Math.max(1, Math.min(20, n))
    setTeamCount(count)
    setTeams((prev) => {
      if (count <= prev.length) return prev.slice(0, count)
      const next = [...prev]
      for (let i = prev.length; i < count; i++) {
        next.push({ id: `team-${i}`, name: `Squadra ${i + 1}`, color: colorForIndex(i).hex })
      }
      return next
    })
  }, [])

  const handleUpdateTeam = useCallback((index: number, patch: Partial<TeamSlot>) => {
    setTeams((prev) => prev.map((t, i) => i === index ? { ...t, ...patch } : t))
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

    // Validate names
    const names = teams.map((t) => t.name.trim())
    if (names.some((n) => n.length === 0)) {
      setError('Tutti i nomi delle squadre devono essere compilati.')
      return
    }
    const lowerNames = names.map((n) => n.toLowerCase())
    if (new Set(lowerNames).size !== lowerNames.length) {
      setError('I nomi delle squadre devono essere univoci.')
      return
    }

    const teamInputs: TeamInput[] = teams.map((t) => ({ id: t.id, name: t.name.trim(), color: t.color }))

    const settings: GameSettings = {
      ...DEFAULT_SETTINGS,
      categoryCount,
      timerSeconds,
      steal,
      doubleBet,
      freeChoice,
      sounds,
    }

    // Build board
    let board: Record<string, { questionId: string, used: boolean }>
    let questionSetId: string | undefined

    if (selectedSetId === 'random') {
      const result = pickRandomBoard(questionSets, categoryCount, Math.random)
      board = result.board
      questionSetId = undefined
    } else {
      const set = questionSets.find((s) => s.id === selectedSetId)
      if (!set) {
        setError('Set di domande non trovato.')
        return
      }
      const cats = set.categories.slice(0, categoryCount)
      if (cats.length < categoryCount) {
        setError(`Il set "${set.name}" ha solo ${cats.length} categorie.`)
        return
      }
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
  }, [teams, categoryCount, selectedSetId, timerSeconds, steal, doubleBet, freeChoice, sounds, questionSets, dispatch])

  return (
    <div className="setup-screen animate-fade-in">
      <h1>Nuova partita</h1>

      {error && (
        <div className="setup-error" role="alert">{error}</div>
      )}

      <section className="setup-section">
        <h2>Squadre</h2>
        <div className="setup-team-count">
          <button
            className="btn btn-icon"
            onClick={() => handleTeamCountChange(teamCount - 1)}
            aria-label="Riduci squadre"
          >-</button>
          <input
            type="number"
            min={1}
            max={20}
            value={teamCount}
            onChange={(e) => handleTeamCountChange(Number(e.target.value))}
            className="setup-count-input"
            aria-label="Numero di squadre"
          />
          <button
            className="btn btn-icon"
            onClick={() => handleTeamCountChange(teamCount + 1)}
            aria-label="Aggiungi squadra"
          >+</button>
          <button
            className="btn btn-sm btn-secondary"
            onClick={handleRandomOrder}
            disabled={shuffling}
            aria-label="Ordine casuale"
          >
            {shuffling ? 'Mescolo...' : 'Ordine casuale'}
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
                aria-label={`Nome squadra ${i + 1}`}
                maxLength={30}
              />
              <select
                value={team.color}
                onChange={(e) => handleUpdateTeam(i, { color: e.target.value })}
                className="setup-team-color"
                aria-label={`Colore squadra ${i + 1}`}
                style={{ borderLeftColor: team.color, borderLeftWidth: '4px' }}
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
        <h2>Gioco</h2>
        <div className="setup-row">
          <label htmlFor="setup-catcount">Categorie</label>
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

        <div className="setup-row">
          <label htmlFor="setup-set">Set di domande</label>
          <select
            id="setup-set"
            value={selectedSetId}
            onChange={(e) => setSelectedSetId(e.target.value)}
          >
            <option value="random">Casuale (tutti i set)</option>
            {questionSets.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>

        <div className="setup-row">
          <label htmlFor="setup-timer">Timer (secondi, 0 = disattivato)</label>
          <input
            id="setup-timer"
            type="number"
            min={0}
            max={120}
            value={timerSeconds}
            onChange={(e) => setTimerSeconds(Number(e.target.value))}
            className="setup-count-input"
          />
        </div>
      </section>

      <section className="setup-section">
        <h2>Regole opzionali</h2>
        <label className="setup-toggle">
          <input type="checkbox" checked={steal} onChange={(e) => setSteal(e.target.checked)} />
          <span>Rubata (steal)</span>
        </label>
        <label className="setup-toggle">
          <input type="checkbox" checked={doubleBet} onChange={(e) => setDoubleBet(e.target.checked)} />
          <span>Punti doppi</span>
        </label>
        <label className="setup-toggle">
          <input type="checkbox" checked={freeChoice} onChange={(e) => setFreeChoice(e.target.checked)} />
          <span>Scelta libera (chi risponde correttamente sceglie ancora)</span>
        </label>
        <label className="setup-toggle">
          <input type="checkbox" checked={sounds} onChange={(e) => setSounds(e.target.checked)} />
          <span>Suoni</span>
        </label>
      </section>

      <div className="setup-actions">
        <button
          className="btn btn-secondary"
          onClick={() => dispatch({ type: 'SET_PHASE', phase: 'home' })}
        >
          Indietro
        </button>
        <button
          className="btn btn-primary"
          onClick={handleStart}
        >
          Inizia partita
        </button>
      </div>
    </div>
  )
}
