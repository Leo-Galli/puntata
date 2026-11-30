import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Scoreboard } from './Scoreboard.tsx'
import type { Team } from '../game/types.ts'

const makeTeams = (n: number): Team[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `team-${i}`,
    name: `Squadra ${i + 1}`,
    color: '#e63946',
    score: i * 100,
    doubleBetUsed: false,
    stats: {
      correct: 0,
      wrong: 0,
      pointsWon: 0,
      pointsLost: 0,
      categoryCorrect: {},
      currentStreak: 0,
      bestStreak: 0,
    },
  }))

describe('Scoreboard layouts', () => {
  it.each([1, 2, 6])('uses large layout for %i teams', (n) => {
    const { container } = render(<Scoreboard teams={makeTeams(n)} turnIndex={0} />)
    expect(container.querySelector('[data-layout="large"]')).toBeTruthy()
    expect(screen.getByLabelText(/Squadra 1/)).toBeTruthy()
  })

  it.each([7, 12])('uses compact layout for %i teams', (n) => {
    const { container } = render(<Scoreboard teams={makeTeams(n)} turnIndex={0} />)
    expect(container.querySelector('[data-layout="compact"]')).toBeTruthy()
  })

  it.each([13, 20])('uses panel layout for %i teams', (n) => {
    const { container } = render(<Scoreboard teams={makeTeams(n)} turnIndex={5} />)
    expect(container.querySelector('[data-layout="panel"]')).toBeTruthy()
    expect(screen.getByLabelText(/turno attivo/)).toBeTruthy()
  })
})
