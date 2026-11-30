import { useMemo, useCallback, useRef, useEffect } from 'react'
import { useGameStore } from '../hooks/useGameStore.ts'
import { computeRanking, computeTeamStats } from '../game/ranking.ts'
import { rankingToCsv, teamStatsToCsv } from '../game/persistence.ts'
import { pickRandomBoard } from '../game/board.ts'
import { sfx } from '../audio/sfx.ts'
import type { RankingEntry } from '../game/types.ts'

const downloadBlob = (content: string, filename: string, mime: string) => {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

const drawRankingPng = (ranking: RankingEntry[], canvas: HTMLCanvasElement) => {
  const dpr = window.devicePixelRatio || 1
  const w = 800
  const h = 100 + ranking.length * 60 + 40
  canvas.width = w * dpr
  canvas.height = h * dpr
  canvas.style.width = `${w}px`
  canvas.style.height = `${h}px`
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.scale(dpr, dpr)

  // Background
  ctx.fillStyle = '#0b1a3a'
  ctx.fillRect(0, 0, w, h)

  // Title
  ctx.fillStyle = '#f5c542'
  ctx.font = 'bold 32px Outfit, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('Puntata - Classifica finale', w / 2, 50)

  // Entries
  ctx.textAlign = 'left'
  ranking.forEach((entry, i) => {
    const y = 100 + i * 60
    ctx.fillStyle = entry.color
    ctx.fillRect(40, y, 12, 40)
    ctx.fillStyle = '#e8ecf4'
    ctx.font = 'bold 24px Outfit, sans-serif'
    ctx.fillText(`${entry.position}.`, 70, y + 28)
    ctx.font = '22px Source Sans 3, sans-serif'
    ctx.fillText(entry.name, 120, y + 28)
    ctx.fillStyle = '#f5c542'
    ctx.font = 'bold 24px Outfit, sans-serif'
    ctx.textAlign = 'right'
    ctx.fillText(`${entry.score}`, w - 40, y + 28)
    ctx.textAlign = 'left'
  })
}

export const FinalScreen = () => {
  const { state, dispatch, questionSets } = useGameStore()
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const ranking = useMemo(() => computeRanking(state.teams), [state.teams])
  const stats = useMemo(() => computeTeamStats(state.teams), [state.teams])

  useEffect(() => {
    if (state.settings.sounds) sfx.final()
  }, [state.settings.sounds])

  const podium = ranking.slice(0, 3)
  const rest = ranking.slice(3)

  const handleExportCsv = useCallback(() => {
    const csv = rankingToCsv(ranking) + '\n\n' + teamStatsToCsv(stats)
    downloadBlob(csv, 'puntata-risultati.csv', 'text/csv')
  }, [ranking, stats])

  const handleExportPng = useCallback(() => {
    if (!canvasRef.current) return
    drawRankingPng(ranking, canvasRef.current)
    canvasRef.current.toBlob((blob) => {
      if (!blob) return
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'puntata-classifica.png'
      a.click()
      URL.revokeObjectURL(url)
    })
  }, [ranking])

  const handleRivincita = useCallback(() => {
    const result = pickRandomBoard(questionSets, state.settings.categoryCount, Math.random)
    dispatch({ type: 'RIVINCITA', board: result.board })
  }, [questionSets, state.settings.categoryCount, dispatch])

  return (
    <div className="final-screen animate-slide-up">
      <h1 className="final-title">Classifica finale</h1>

      {state.endedEarly && (
        <div className="final-early" role="status">Partita terminata anticipatamente</div>
      )}

      {/* Podium */}
      <div className="final-podium" role="list" aria-label="Podio">
        {podium.map((entry) => (
          <div
            key={entry.teamId}
            className={`final-podium-entry final-podium-${entry.position}`}
            style={{ '--team-color': entry.color } as React.CSSProperties}
            role="listitem"
            aria-label={`${entry.position}. ${entry.name}: ${entry.score} punti`}
          >
            <div className="final-podium-position">{entry.position}</div>
            <div className="final-podium-name">{entry.name}</div>
            <div className="final-podium-score">{entry.score}</div>
          </div>
        ))}
      </div>

      {rest.length > 0 && (
        <div className="final-rest" role="list" aria-label="Classifica completa">
          {rest.map((entry) => (
            <div
              key={entry.teamId}
              className="final-rest-entry"
              style={{ '--team-color': entry.color } as React.CSSProperties}
              role="listitem"
            >
              <span className="final-rest-pos">{entry.position}.</span>
              <span className="final-rest-name">{entry.name}</span>
              <span className="final-rest-score">{entry.score}</span>
            </div>
          ))}
        </div>
      )}

      {/* Stats summary */}
      <details className="final-stats-details">
        <summary>Statistiche dettagliate</summary>
        <table className="final-stats-table" aria-label="Statistiche squadre">
          <thead>
            <tr>
              <th>Squadra</th>
              <th>Corrette</th>
              <th>Errate</th>
              <th>Precisione</th>
              <th>Serie migliore</th>
              <th>Miglior categoria</th>
            </tr>
          </thead>
          <tbody>
            {stats.map((s) => (
              <tr key={s.teamId}>
                <td>{s.name}</td>
                <td>{s.correct}</td>
                <td>{s.wrong}</td>
                <td>{Math.round(s.accuracy * 100)}%</td>
                <td>{s.bestStreak}</td>
                <td>{s.bestCategory ?? '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>

      <div className="final-actions">
        <button className="btn btn-secondary" onClick={handleExportCsv} aria-label="Esporta CSV">
          Esporta CSV
        </button>
        <button className="btn btn-secondary" onClick={handleExportPng} aria-label="Esporta PNG">
          Esporta PNG
        </button>
        <button className="btn btn-primary" onClick={handleRivincita} aria-label="Rivincita">
          Rivincita
        </button>
        <button
          className="btn btn-secondary"
          onClick={() => dispatch({ type: 'SET_PHASE', phase: 'home' })}
          aria-label="Torna al menu"
        >
          Menu principale
        </button>
      </div>

      <canvas ref={canvasRef} style={{ display: 'none' }} aria-hidden="true" />
    </div>
  )
}
