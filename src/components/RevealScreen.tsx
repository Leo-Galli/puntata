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
  const answeringTeam = teams.find((t) => t.id === activeQuestion.ownerTeamId)

  const answerText =
    question.type === 'truefalse'
      ? (question.answer === 'true' ? m.question.trueLabel : m.question.falseLabel)
      : question.type === 'multiple'
        ? question.options?.find((o) => o.id === question.answer)?.text ?? question.answer
        : question.answer

  return (
    <div className="reveal-screen animate-slide-up">
      <div
        className={`reveal-result ${wasCorrect ? 'reveal-result--correct' : 'reveal-result--wrong'}`}
        role="status"
        aria-live="assertive"
      >
        {wasCorrect ? m.reveal.correct : m.reveal.incorrect}
      </div>

      <div className="reveal-answer">
        <div className="reveal-answer-label">{m.reveal.answer}</div>
        <div className="reveal-answer-text">{answerText}</div>
      </div>

      {question.explanation && (
        <div className="reveal-explanation">{question.explanation}</div>
      )}

      {answeringTeam && (
        <div className="reveal-team" style={{ color: answeringTeam.color }}>
          {answeringTeam.name}: {answeringTeam.score} {m.common.points}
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
