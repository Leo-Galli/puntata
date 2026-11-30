import { useI18n } from '../i18n/I18nContext.tsx'

interface ShortcutsOverlayProps {
  onClose: () => void
}

export const ShortcutsOverlay = ({ onClose }: ShortcutsOverlayProps) => {
  const { m } = useI18n()

  return (
    <div
      className="overlay-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={m.shortcuts.title}
      onClick={onClose}
      onKeyDown={(e) => { if (e.key === 'Escape') onClose() }}
    >
      <div className="overlay-panel" onClick={(e) => e.stopPropagation()}>
        <h2>{m.shortcuts.title}</h2>
        <table className="shortcuts-table">
          <thead>
            <tr>
              <th scope="col">Key</th>
              <th scope="col">Action</th>
            </tr>
          </thead>
          <tbody>
            {m.shortcuts.rows.map((row) => (
              <tr key={row.keys}>
                <td><kbd>{row.keys}</kbd></td>
                <td>{row.action}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <button className="btn btn-primary" onClick={onClose} style={{ marginTop: 16 }}>
          {m.shortcuts.close}
        </button>
      </div>
    </div>
  )
}
