import { useMemo } from 'react'
import { useGameStore } from '../hooks/useGameStore.ts'
import { useI18n } from '../i18n/I18nContext.tsx'
import type { Question } from '../game/types.ts'

export const RevealScreen = () => {
  const { state, dispatch, currentSet, questionSets } = useGameStore()
  const { m } = useI18n()
  const { activeQuestion, board, teams } = state

  const question = useMemo((): Question | undefined => {
    if (!activeQuestion) return undefined
    const allSets = currentSet ? [currentSet] : questionSets
    for (const set of allSets) {
      const q = set.questions.find((item) => item.id === activeQuestion.questionId)
      if (q) return q
    }
    return undefined
  }, [activeQuestion, currentSet, questionSets])

  if (!activeQuestion || !question) return null

  const cell = board[activeQuestion.cellKey]
  const wasCorrect = cell?.correct
  const mult = activeQuestion.doubleBet ? 2 : 1
  const stake = activeQuestion.value * mult
  const scoringTeam = teams.find((t) => t.id === (wasCorrect ? cell?.teamId : activeQuestion.ownerTeamId))
  const deltaLabel = wasCorrect
    ? m.reveal.gained.replace('{n}', String(stake))
    : m.reveal.lost.replace('{n}', String(stake))

  const answerText =
    question.type === 'truefalse'
      ? (question.answer === 'true' ? m.question.trueLabel : m.question.falseLabel)
      : question.type === 'multiple'
        ? question.options?.find((o) => o.id === question.answer)?.text ?? question.answer
        : question.answer

  return (
    <div className={`reveal-screen animate-slide-up ${wasCorrect ? 'reveal-screen--ok' : 'reveal-screen--ko'}`}>
      <div
        className={`reveal-result ${wasCorrect ? 'reveal-result--correct' : 'reveal-result--wrong'}`}
        role="status"
        aria-live="assertive"
      >
        {wasCorrect ? m.reveal.correct : m.reveal.incorrect}
      </div>

      <div
        className={`reveal-delta ${wasCorrect ? 'reveal-delta--up' : 'reveal-delta--down'}`}
        aria-live="polite"
      >
        {deltaLabel}
      </div>

      <div className="reveal-answer">
        <div className="reveal-answer-label">{m.reveal.answer}</div>
        <div className="reveal-answer-text">{answerText}</div>
      </div>

      {question.explanation && (
        <div className="reveal-explanation">{question.explanation}</div>
      )}

      {scoringTeam && (
        <div className="reveal-team">
          <span className="reveal-team-swatch" style={{ background: scoringTeam.color }} aria-hidden="true" />
          <span className="reveal-team-name">{scoringTeam.name}</span>
          <span className={`reveal-team-score ${scoringTeam.score >= 0 ? 'reveal-team-score--up' : 'reveal-team-score--down'}`}>
            {scoringTeam.score} {m.common.points}
          </span>
        </div>
      )}

      <button
        className="btn btn-primary reveal-continue"
        onClick={() => dispatch({ type: 'NEXT_TURN' })}
        aria-label={m.reveal.continue}
        autoFocus
      >
        {m.reveal.continue}
      </button>
    </div>
  )
}
