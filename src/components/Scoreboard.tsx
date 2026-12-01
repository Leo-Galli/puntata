import type { CSSProperties } from 'react'
import type { Team } from '../game/types.ts'

interface ScoreboardProps {
  teams: Team[]
  turnIndex: number
  className?: string
}

const scoreClass = (score: number): string => {
  if (score > 0) return 'scoreboard-score--up'
  if (score < 0) return 'scoreboard-score--down'
  return 'scoreboard-score--zero'
}

const TeamCard = ({ team, isCurrent }: { team: Team, isCurrent: boolean }) => (
  <div
    className={`scoreboard-card ${isCurrent ? 'scoreboard-card--current' : ''}`}
    style={{ '--team-color': team.color } as CSSProperties}
    aria-label={`${team.name}: ${team.score} punti${isCurrent ? ', turno attivo' : ''}`}
    aria-current={isCurrent ? 'true' : undefined}
  >
    <div className="scoreboard-card-indicator" />
    <div className="scoreboard-card-name">{team.name}</div>
    <div className={`scoreboard-card-score ${scoreClass(team.score)}`}>{team.score}</div>
  </div>
)

const TeamRow = ({ team, isCurrent }: { team: Team, isCurrent: boolean }) => (
  <div
    className={`scoreboard-row ${isCurrent ? 'scoreboard-row--current' : ''}`}
    style={{ '--team-color': team.color } as CSSProperties}
    aria-label={`${team.name}: ${team.score} punti${isCurrent ? ', turno attivo' : ''}`}
    aria-current={isCurrent ? 'true' : undefined}
  >
    <span className="scoreboard-row-dot" />
    <span className="scoreboard-row-name">{team.name}</span>
    <span className={`scoreboard-row-score ${scoreClass(team.score)}`}>{team.score}</span>
  </div>
)

export const Scoreboard = ({ teams, turnIndex, className = '' }: ScoreboardProps) => {
  const count = teams.length

  if (count <= 6) {
    return (
      <div
        className={`scoreboard scoreboard--large ${className}`}
        role="region"
        aria-label="Punteggi"
        data-layout="large"
      >
        {teams.map((team, i) => (
          <TeamCard key={team.id} team={team} isCurrent={i === turnIndex} />
        ))}
      </div>
    )
  }

  if (count <= 12) {
    return (
      <div
        className={`scoreboard scoreboard--compact ${className}`}
        role="region"
        aria-label="Punteggi"
        data-layout="compact"
      >
        {teams.map((team, i) => (
          <TeamCard key={team.id} team={team} isCurrent={i === turnIndex} />
        ))}
      </div>
    )
  }

  const current = teams[turnIndex]
  const others = teams.filter((_, i) => i !== turnIndex)

  return (
    <div
      className={`scoreboard scoreboard--panel ${className}`}
      role="region"
      aria-label="Punteggi"
      data-layout="panel"
    >
      {current && (
        <div className="scoreboard-panel-current">
          <TeamCard team={current} isCurrent={true} />
        </div>
      )}
      <div className="scoreboard-panel-list">
        {others.map((team) => (
          <TeamRow key={team.id} team={team} isCurrent={false} />
        ))}
      </div>
    </div>
  )
}
