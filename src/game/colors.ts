// Team colors for a dark projected board.
// Avoid red/pink/coral so loss (-punti) stays visually distinct from team identity.

export interface TeamColor {
  name: string
  hex: string
}

export const TEAM_COLORS: TeamColor[] = [
  { name: 'Azzurro', hex: '#4ea8de' },
  { name: 'Blu', hex: '#3d7ea6' },
  { name: 'Ciano', hex: '#22b8cf' },
  { name: 'Teal', hex: '#0b9e8a' },
  { name: 'Ambra', hex: '#fcc419' },
  { name: 'Oro', hex: '#f59f00' },
  { name: 'Indaco', hex: '#748ffc' },
  { name: 'Viola', hex: '#9775fa' },
  { name: 'Prugna', hex: '#845ef7' },
  { name: 'Lavanda', hex: '#b197fc' },
  { name: 'Cobalto', hex: '#339af0' },
  { name: 'Turchese', hex: '#15aabf' },
  { name: 'Bronzo', hex: '#e67700' },
  { name: 'Acciaio', hex: '#868e96' },
  { name: 'Marino', hex: '#1864ab' },
  { name: 'Ghiaccio', hex: '#a5d8ff' },
  { name: 'Zaffiro', hex: '#5c7cfa' },
  { name: 'Menta', hex: '#66d9e8' },
  { name: 'Arancio', hex: '#fd7e14' },
  { name: 'Perla', hex: '#ced4da' },
]

export const colorForIndex = (index: number): TeamColor => TEAM_COLORS[index % TEAM_COLORS.length]
