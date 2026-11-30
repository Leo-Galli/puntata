import { useGameStore } from '../hooks/useGameStore.ts'
import { useI18n } from '../i18n/I18nContext.tsx'

export const RulesScreen = () => {
  const { dispatch } = useGameStore()
  const { m } = useI18n()

  return (
    <div className="rules-screen animate-fade-in">
      <div className="rules-header">
        <h1>{m.rules.title}</h1>
        <button className="btn btn-secondary" onClick={() => dispatch({ type: 'SET_PHASE', phase: 'home' })}>
          {m.rules.back}
        </button>
      </div>

      <div className="rules-content">
        <section className="rules-section">
          <h2>{m.rules.goalTitle}</h2>
          <p>{m.rules.goal}</p>
        </section>
        <section className="rules-section">
          <h2>{m.rules.boardTitle}</h2>
          <p>{m.rules.board}</p>
        </section>
        <section className="rules-section">
          <h2>{m.rules.turnsTitle}</h2>
          <p>{m.rules.turns}</p>
        </section>
        <section className="rules-section">
          <h2>{m.rules.scoringTitle}</h2>
          <p>{m.rules.scoring}</p>
        </section>
        <section className="rules-section">
          <h2>{m.rules.optionalTitle}</h2>
          <p>{m.rules.optional}</p>
        </section>
      </div>
    </div>
  )
}
