import { useMemo, useCallback } from 'react'
import { useGameStore } from '../hooks/useGameStore.ts'
import { parseCellKey, BET_VALUES } from '../game/board.ts'
import { sfx } from '../audio/sfx.ts'
import { Scoreboard } from './Scoreboard.tsx'
import { HostToolbar } from './HostToolbar.tsx'
import type { BoardCell } from '../game/types.ts'

export const BoardScreen = () => {
  const { state, dispatch } = useGameStore()
  const { board, teams, turnIndex, settings, focusedCell } = state

  // Derive categories from board keys
  const categories = useMemo(() => {
    const cats = new Set<string>()
    for (const key of Object.keys(board)) {
      const { category } = parseCellKey(key)
      cats.add(category)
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
            aria-label="Dichiara punti doppi"
          >
            Punti doppi
          </button>
        )}
        {state.pendingDoubleBetTeamId && (
          <div className="board-double-banner" role="status" aria-live="polite">
            Punti doppi attivi per {currentTeam?.name}
          </div>
        )}
      </div>

      <div
        className="board-grid"
        role="grid"
        aria-label="Tabellone domande"
        style={{ '--col-count': categories.length } as React.CSSProperties}
      >
        {/* Category headers */}
        <div className="board-grid-headers" role="row">
          {categories.map((cat) => (
            <div key={cat} className="board-cell-header" role="columnheader">
              {cat}
            </div>
          ))}
        </div>

        {/* Value rows */}
        {BET_VALUES.map((value) => (
          <div key={value} className="board-grid-row" role="row">
            {categories.map((cat) => {
              const key = `${cat}::${value}` as BoardCell
              const cell = board[key]
              if (!cell) return <div key={key} className="board-cell board-cell--empty" role="gridcell" />
              const isFocused = focusedCell === key
              return (
                <button
                  key={key}
                  className={`board-cell ${cell.used ? 'board-cell--used' : 'board-cell--active'} ${isFocused ? 'board-cell--focused' : ''}`}
                  role="gridcell"
                  aria-label={`${cat}, ${value} punti${cell.used ? ', gia risposta' : ''}`}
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
        {currentTeam && `Turno di ${currentTeam.name}`}
      </div>
    </div>
  )
}
