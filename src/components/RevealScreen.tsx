import { useMemo } from 'react'
import { useGameStore } from '../hooks/useGameStore.ts'
import type { Question } from '../game/types.ts'

export const RevealScreen = () => {
  const { state, dispatch, currentSet, questionSets } = useGameStore()
  const { activeQuestion, board, teams } = state

  const question = useMemo((): Question | undefined => {
    if (!activeQuestion) return undefined
    const allSets = currentSet ? [currentSet] : questionSets
    for (const set of allSets) {
      const q = set.questions.find((q) => q.id === activeQuestion.questionId)
      if (q) return q
    }
    return undefined
  }, [activeQuestion, currentSet, questionSets])

  if (!activeQuestion || !question) return null

  const cell = board[activeQuestion.cellKey]
  const wasCorrect = cell?.correct
  const answeringTeam = teams.find((t) => t.id === activeQuestion.ownerTeamId)

  return (
    <div className="reveal-screen animate-slide-up">
      <div
        className={`reveal-result ${wasCorrect ? 'reveal-result--correct' : 'reveal-result--wrong'}`}
        role="status"
        aria-live="assertive"
      >
        {wasCorrect ? 'Risposta corretta' : 'Risposta errata'}
      </div>

      <div className="reveal-answer">
        <div className="reveal-answer-label">Risposta</div>
        <div className="reveal-answer-text">
          {question.type === 'truefalse'
            ? (question.answer === 'true' ? 'Vero' : 'Falso')
            : question.type === 'multiple'
              ? question.options?.find((o) => o.id === question.answer)?.text ?? question.answer
              : question.answer
          }
        </div>
      </div>

      {question.explanation && (
        <div className="reveal-explanation">
          {question.explanation}
        </div>
      )}

      {answeringTeam && (
        <div className="reveal-team" style={{ color: answeringTeam.color }}>
          {answeringTeam.name}: {answeringTeam.score} punti
        </div>
      )}

      <button
        className="btn btn-primary reveal-continue"
        onClick={() => dispatch({ type: 'NEXT_TURN' })}
        aria-label="Continua al prossimo turno"
        autoFocus
      >
        Continua
      </button>
    </div>
  )
}
