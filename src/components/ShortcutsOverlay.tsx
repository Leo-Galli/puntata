interface ShortcutsOverlayProps {
  onClose: () => void
}

const ROWS: { keys: string, action: string }[] = [
  { keys: 'Frecce', action: 'Muovi sul tabellone' },
  { keys: 'Invio', action: 'Apri la casella selezionata' },
  { keys: '1-4', action: 'Seleziona opzione a scelta multipla' },
  { keys: 'V / F', action: 'Vero / Falso' },
  { keys: 'C / S', action: 'Corretta / Sbagliata' },
  { keys: 'R', action: 'Rivela risposta (aperta)' },
  { keys: 'Spazio', action: 'Avvia o pausa il timer' },
  { keys: 'U', action: 'Annulla' },
  { keys: 'P', action: 'Schermata di pausa' },
  { keys: 'F', action: 'Schermo intero (fuori da vero/falso)' },
  { keys: 'M', action: 'Silenzia audio' },
  { keys: 'Esc', action: 'Indietro o chiudi' },
  { keys: '?', action: 'Mostra questa guida' },
]

export const ShortcutsOverlay = ({ onClose }: ShortcutsOverlayProps) => (
  <div
    className="overlay-backdrop"
    role="dialog"
    aria-modal="true"
    aria-label="Scorciatoie da tastiera"
    onClick={onClose}
    onKeyDown={(e) => { if (e.key === 'Escape') onClose() }}
  >
    <div className="overlay-panel" onClick={(e) => e.stopPropagation()}>
      <h2>Scorciatoie da tastiera</h2>
      <table className="shortcuts-table">
        <thead>
          <tr>
            <th scope="col">Tasto</th>
            <th scope="col">Azione</th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row) => (
            <tr key={row.keys}>
              <td><kbd>{row.keys}</kbd></td>
              <td>{row.action}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <button className="btn btn-primary" onClick={onClose} style={{ marginTop: 16 }}>
        Chiudi
      </button>
    </div>
  </div>
)
