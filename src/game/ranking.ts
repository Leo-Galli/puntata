import type { RankingEntry, Team, TeamSummary } from './types.ts'

// Ranks teams by score descending; equal scores share the same position and the
// next distinct score jumps ahead (standard competition ranking: 1, 1, 3).
export const computeRanking = (teams: Team[]): RankingEntry[] => {
  const sorted = [...teams].sort((a, b) => b.score - a.score)
  let lastScore: number | undefined
  let lastPosition = 0
  return sorted.map((team, index) => {
    const position = team.score === lastScore ? lastPosition : index + 1
    lastScore = team.score
    lastPosition = position
    return { teamId: team.id, name: team.name, color: team.color, score: team.score, position }
  })
}

// Picks the category where the team answered the most questions correctly.
const bestCategory = (team: Team): string | undefined => {
  let best: string | undefined
  let bestCount = 0
  for (const [category, count] of Object.entries(team.stats.categoryCorrect)) {
    if (count > bestCount) {
      bestCount = count
      best = category
    }
  }
  return best
}

// Final per-team summary used on the results screen.
export const computeTeamStats = (teams: Team[]): TeamSummary[] =>
  teams.map((team) => {
    const answered = team.stats.correct + team.stats.wrong
    return {
      teamId: team.id,
      name: team.name,
      score: team.score,
      correct: team.stats.correct,
      wrong: team.stats.wrong,
      answered,
      accuracy: answered === 0 ? 0 : team.stats.correct / answered,
      pointsWon: team.stats.pointsWon,
      pointsLost: team.stats.pointsLost,
      bestStreak: team.stats.bestStreak,
      bestCategory: bestCategory(team),
    }
  })
