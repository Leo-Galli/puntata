import { useMemo, useCallback, useRef, useEffect, type CSSProperties } from 'react'
import { useGameStore } from '../hooks/useGameStore.ts'
import { computeRanking, computeTeamStats } from '../game/ranking.ts'
import { rankingToCsv, teamStatsToCsv } from '../game/persistence.ts'
import { pickRandomBoard } from '../game/board.ts'
import { sfx } from '../audio/sfx.ts'
import { useI18n } from '../i18n/I18nContext.tsx'
import type { RankingEntry } from '../game/types.ts'

const scoreTone = (score: number): string => {
  if (score > 0) return 'scoreboard-score--up'
  if (score < 0) return 'scoreboard-score--down'
  return 'scoreboard-score--zero'
}

const downloadBlob = (content: string, filename: string, mime: string) => {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

const drawRankingPng = (ranking: RankingEntry[], canvas: HTMLCanvasElement, title: string) => {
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
  ctx.fillStyle = '#050d1f'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#ffd54a'
  ctx.font = 'bold 32px Outfit, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(`Puntata - ${title}`, w / 2, 50)
  ctx.textAlign = 'left'
  ranking.forEach((entry, i) => {
    const y = 100 + i * 60
    ctx.fillStyle = entry.color
    ctx.fillRect(40, y, 12, 40)
    ctx.fillStyle = '#f0f4fc'
    ctx.font = 'bold 24px Outfit, sans-serif'
    ctx.fillText(`${entry.position}.`, 70, y + 28)
    ctx.font = '22px Source Sans 3, sans-serif'
    ctx.fillText(entry.name, 120, y + 28)
    ctx.fillStyle = '#ffd54a'
    ctx.font = 'bold 24px Outfit, sans-serif'
    ctx.textAlign = 'right'
    ctx.fillText(`${entry.score}`, w - 40, y + 28)
    ctx.textAlign = 'left'
  })
}

export const FinalScreen = () => {
  const { state, dispatch, questionSets } = useGameStore()
  const { m } = useI18n()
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
    drawRankingPng(ranking, canvasRef.current, m.final.title)
    canvasRef.current.toBlob((blob) => {
      if (!blob) return
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'puntata-classifica.png'
      a.click()
      URL.revokeObjectURL(url)
    })
  }, [ranking, m.final.title])

  const handleRivincita = useCallback(() => {
    const result = pickRandomBoard(questionSets, state.settings.categoryCount, Math.random)
    dispatch({ type: 'RIVINCITA', board: result.board })
  }, [questionSets, state.settings.categoryCount, dispatch])

  return (
    <div className="final-screen animate-slide-up">
      <h1 className="final-title">{m.final.title}</h1>

      {state.endedEarly && (
        <div className="final-early" role="status">{m.final.early}</div>
      )}

      <div className="final-podium" role="list" aria-label={m.final.podium}>
        {podium.map((entry) => (
          <div
            key={entry.teamId}
            className={`final-podium-entry final-podium-${entry.position}`}
            style={{ '--team-color': entry.color } as CSSProperties}
            role="listitem"
            aria-label={`${entry.position}. ${entry.name}: ${entry.score} ${m.common.points}`}
          >
            <div className="final-podium-position">{entry.position}</div>
            <div className="final-podium-name">{entry.name}</div>
            <div className={`final-podium-score ${scoreTone(entry.score)}`}>{entry.score}</div>
          </div>
        ))}
      </div>

      {rest.length > 0 && (
        <div className="final-rest" role="list" aria-label={m.final.ranking}>
          {rest.map((entry) => (
            <div
              key={entry.teamId}
              className="final-rest-entry"
              style={{ '--team-color': entry.color } as CSSProperties}
              role="listitem"
            >
              <span className="final-rest-pos">{entry.position}.</span>
              <span className="final-rest-name">{entry.name}</span>
              <span className={`final-rest-score ${scoreTone(entry.score)}`}>{entry.score}</span>
            </div>
          ))}
        </div>
      )}

      <details className="final-stats-details">
        <summary>{m.final.stats}</summary>
        <table className="final-stats-table" aria-label={m.final.stats}>
          <thead>
            <tr>
              <th>{m.board.team}</th>
              <th>{m.final.correctCol}</th>
              <th>{m.final.wrongCol}</th>
              <th>{m.final.accuracy}</th>
              <th>{m.final.bestStreak}</th>
              <th>{m.final.bestCategory}</th>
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
        <button className="btn btn-secondary" onClick={handleExportCsv} aria-label={m.final.exportCsv}>
          {m.final.exportCsv}
        </button>
        <button className="btn btn-secondary" onClick={handleExportPng} aria-label={m.final.exportPng}>
          {m.final.exportPng}
        </button>
        <button className="btn btn-primary" onClick={handleRivincita} aria-label={m.final.rematch}>
          {m.final.rematch}
        </button>
        <button
          className="btn btn-secondary"
          onClick={() => dispatch({ type: 'SET_PHASE', phase: 'home' })}
          aria-label={m.final.menu}
        >
          {m.final.menu}
        </button>
      </div>

      <canvas ref={canvasRef} style={{ display: 'none' }} aria-hidden="true" />
    </div>
  )
}
