// 20 distinct, high-contrast team colors suitable for a dark projected board.
// Hues are spread around the wheel and kept saturated for quick recognition.

export interface TeamColor {
  name: string
  hex: string
}

export const TEAM_COLORS: TeamColor[] = [
  { name: 'Rosso', hex: '#e63946' },
  { name: 'Arancio', hex: '#f3722c' },
  { name: 'Ambra', hex: '#f9c74f' },
  { name: 'Lime', hex: '#90be6d' },
  { name: 'Verde', hex: '#43aa8b' },
  { name: 'Teal', hex: '#4cc9b0' },
  { name: 'Ciano', hex: '#00b4d8' },
  { name: 'Azzurro', hex: '#4895ef' },
  { name: 'Blu', hex: '#3a0ca3' },
  { name: 'Indaco', hex: '#5a67d8' },
  { name: 'Viola', hex: '#7209b7' },
  { name: 'Magenta', hex: '#b5179e' },
  { name: 'Rosa', hex: '#ff6392' },
  { name: 'Corallo', hex: '#ff8fa3' },
  { name: 'Bronzo', hex: '#bc8a5f' },
  { name: 'Oliva', hex: '#808000' },
  { name: 'Smeraldo', hex: '#2a9d8f' },
  { name: 'Cobalto', hex: '#277da1' },
  { name: 'Prugna', hex: '#9d4edd' },
  { name: 'Acciaio', hex: '#8d99ae' },
]

// Returns a color for a given slot, wrapping around if there are more teams than colors.
export const colorForIndex = (index: number): TeamColor => TEAM_COLORS[index % TEAM_COLORS.length]
