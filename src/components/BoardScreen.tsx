import { useMemo, useCallback } from 'react'
import { useGameStore } from '../hooks/useGameStore.ts'
import { parseCellKey, BET_VALUES, cellKey as makeKey } from '../game/board.ts'
import { sfx } from '../audio/sfx.ts'
import { Scoreboard } from './Scoreboard.tsx'
import { HostToolbar } from './HostToolbar.tsx'
import { useI18n } from '../i18n/I18nContext.tsx'
import type { BoardCell } from '../game/types.ts'

export const BoardScreen = () => {
  const { state, dispatch } = useGameStore()
  const { m } = useI18n()
  const { board, teams, turnIndex, settings, focusedCell } = state

  const categories = useMemo(() => {
    const cats = new Set<string>()
    for (const key of Object.keys(board)) {
      cats.add(parseCellKey(key).category)
    }
    return [...cats]
  }, [board])

  const currentTeam = teams[turnIndex]

  const handleCellClick = useCallback((cellKey: BoardCell) => {
    const cell = board[cellKey]
    if (!cell || cell.used) return
    if (settings.sounds) sfx.select()
    dispatch({ type: 'SELECT_CELL', cellKey, now: Date.now() })
  }, [board, settings.sounds, dispatch])

  const handleCellFocus = useCallback((cellKey: BoardCell) => {
    dispatch({ type: 'SELECT_BOARD_CELL_FOCUS', cellKey })
  }, [dispatch])

  const handleCellKeyDown = useCallback((e: React.KeyboardEvent, cellKey: BoardCell) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      handleCellClick(cellKey)
    }
  }, [handleCellClick])

  return (
    <div className="board-screen">
      <div className="board-header">
        <Scoreboard teams={teams} turnIndex={turnIndex} />
        {currentTeam && settings.doubleBet && !currentTeam.doubleBetUsed && (
          <button
            className="btn btn-sm btn-secondary board-double-btn"
            onClick={() => dispatch({ type: 'DECLARE_DOUBLE', teamId: currentTeam.id })}
            aria-label={m.board.doubleBet}
          >
            {m.board.doubleBet}
          </button>
        )}
        {state.pendingDoubleBetTeamId && (
          <div className="board-double-banner" role="status" aria-live="polite">
            {m.board.doubleActive} {currentTeam?.name}
          </div>
        )}
      </div>

      <div
        className="board-grid"
        role="grid"
        aria-label={m.board.aria}
        style={{ '--col-count': categories.length } as React.CSSProperties}
      >
        <div className="board-grid-headers" role="row">
          {categories.map((cat) => (
            <div key={cat} className="board-cell-header" role="columnheader">
              {cat}
            </div>
          ))}
        </div>

        {BET_VALUES.map((value) => (
          <div key={value} className="board-grid-row" role="row">
            {categories.map((cat) => {
              const key = makeKey(cat, value)
              const cell = board[key]
              if (!cell) return <div key={key} className="board-cell board-cell--empty" role="gridcell" />
              const isFocused = focusedCell === key
              return (
                <button
                  key={key}
                  className={`board-cell ${cell.used ? 'board-cell--used' : 'board-cell--active'} ${isFocused ? 'board-cell--focused' : ''}`}
                  role="gridcell"
                  aria-label={`${cat}, ${value} ${m.common.points}${cell.used ? `, ${m.board.used}` : ''}`}
                  aria-disabled={cell.used}
                  tabIndex={cell.used ? -1 : 0}
                  onClick={() => handleCellClick(key)}
                  onFocus={() => handleCellFocus(key)}
                  onKeyDown={(e) => handleCellKeyDown(e, key)}
                  style={cell.used && cell.teamId ? {
                    '--used-color': teams.find((t) => t.id === cell.teamId)?.color,
                  } as React.CSSProperties : undefined}
                >
                  {cell.used ? (
                    <span className="board-cell-used-mark">
                      {cell.correct ? 'V' : 'X'}
                    </span>
                  ) : (
                    <span className="board-cell-value">{value}</span>
                  )}
                </button>
              )
            })}
          </div>
        ))}
      </div>

      <HostToolbar />

      <div className="live-region" aria-live="polite" aria-atomic="true">
        {currentTeam && `${m.board.turnOf} ${currentTeam.name}`}
      </div>
    </div>
  )
}
