import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { useGameStore } from '../hooks/useGameStore.ts'
import { sfx } from '../audio/sfx.ts'
import { setCurrentQuestionRef } from '../hooks/useKeyboard.ts'
import { useI18n } from '../i18n/I18nContext.tsx'
import type { Question, Option } from '../game/types.ts'

// Fisher-Yates seeded by question id
const shuffleOptions = (options: Option[], seed: string): Option[] => {
  const copy = [...options]
  let h = 0
  for (let i = 0; i < seed.length; i++) h = ((h << 5) - h + seed.charCodeAt(i)) | 0
  const rng = () => { h = (h * 1103515245 + 12345) & 0x7fffffff; return h / 0x7fffffff }
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    const tmp = copy[i]
    copy[i] = copy[j]
    copy[j] = tmp
  }
  return copy
}

export const QuestionScreen = () => {
  const { state, dispatch, currentSet, questionSets } = useGameStore()
  const { m } = useI18n()
  const { activeQuestion, settings, teams } = state

  const question = useMemo((): Question | undefined => {
    if (!activeQuestion) return undefined
    const allSets = currentSet ? [currentSet] : questionSets
    for (const set of allSets) {
      const q = set.questions.find((q) => q.id === activeQuestion.questionId)
      if (q) return q
    }
    return undefined
  }, [activeQuestion, currentSet, questionSets])

  const shuffledOptions = useMemo(() => {
    if (!question?.options) return []
    return shuffleOptions(question.options, question.id)
  }, [question])

  // Set keyboard ref for TF detection
  useEffect(() => {
    setCurrentQuestionRef(question ? { type: question.type } : null)
    return () => setCurrentQuestionRef(null)
  }, [question])

  // Timer
  const [timeLeft, setTimeLeft] = useState(settings.timerSeconds)
  const [paused, setPaused] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const timerEnabled = settings.timerSeconds > 0

  useEffect(() => {
    setTimeLeft(settings.timerSeconds)
    setPaused(false)
    setRevealed(false)
  }, [activeQuestion?.questionId, settings.timerSeconds])

  useEffect(() => {
    if (!timerEnabled || paused || timeLeft <= 0) {
      if (intervalRef.current) clearInterval(intervalRef.current)
      return
    }
    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        const next = prev - 1
        if (next <= 5 && next > 0 && settings.sounds) sfx.last5()
        if (next <= 0) {
          if (settings.sounds) sfx.wrong()
          dispatch({ type: 'TIMEOUT' })
          return 0
        }
        return next
      })
    }, 1000)
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [timerEnabled, paused, timeLeft, settings.sounds, dispatch])

  const handleToggleTimer = useCallback(() => {
    setPaused((p) => !p)
  }, [])

  // Space key for timer
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === ' ' && state.phase === 'question') {
        e.preventDefault()
        handleToggleTimer()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [state.phase, handleToggleTimer])

  const handleCorrect = useCallback(() => {
    if (settings.sounds) sfx.correct()
    dispatch({ type: 'JUDGE_ANSWER', correct: true })
  }, [settings.sounds, dispatch])

  const handleWrong = useCallback(() => {
    if (settings.sounds) sfx.wrong()
    dispatch({ type: 'JUDGE_ANSWER', correct: false })
  }, [settings.sounds, dispatch])

  if (!activeQuestion || !question) return null

  const answeringTeam = teams.find((t) => t.id === activeQuestion.teamId)
  const isUrgent = timerEnabled && timeLeft <= 5
  const stake = activeQuestion.value * (activeQuestion.doubleBet ? 2 : 1)
  const correctLabel = m.question.correctPts.replace('{n}', String(stake))
  const wrongLabel = m.question.wrongPts.replace('{n}', String(stake))

  return (
    <div className="question-screen animate-fade-in">
      {activeQuestion.doubleBet && (
        <div className="question-double-banner" role="status">
          {m.question.doubleBanner}
        </div>
      )}

      <div className="question-meta">
        <span className="question-category">{activeQuestion.category}</span>
        <span className="question-value">{activeQuestion.value}</span>
        {answeringTeam && (
          <span className="question-team" style={{ color: answeringTeam.color }}>
            {answeringTeam.name}
          </span>
        )}
      </div>

      {timerEnabled && (
        <div
          className={`question-timer ${isUrgent ? 'question-timer--urgent' : ''}`}
          role="timer"
          aria-label={`${m.question.timeLeft}: ${timeLeft}`}
          aria-live="polite"
        >
          <span className="question-timer-value">{timeLeft}</span>
          <button
            className="btn btn-sm btn-icon"
            onClick={handleToggleTimer}
            aria-label={paused ? m.question.resumeTimer : m.question.pauseTimer}
          >
            {paused ? m.question.resumeTimer : m.question.pauseTimer}
          </button>
        </div>
      )}

      <div className="question-text" role="heading" aria-level={2}>
        {question.text}
      </div>

      {question.type === 'multiple' && (
        <div className="question-options" role="list" aria-label={m.question.options}>
          {shuffledOptions.map((opt, i) => (
            <div
              key={opt.id}
              className="question-option"
              role="listitem"
              tabIndex={0}
              aria-label={`${i + 1}: ${opt.text}`}
            >
              <span className="question-option-key">{i + 1}</span>
              <span className="question-option-text">{opt.text}</span>
            </div>
          ))}
        </div>
      )}

      {question.type === 'truefalse' && (
        <div className="question-tf" role="group" aria-label={`${m.question.trueLabel} / ${m.question.falseLabel}`}>
          <div className="question-tf-btn question-tf-vero" tabIndex={0} aria-label={`${m.question.trueLabel} (V)`}>
            {m.question.trueLabel}
            <kbd>V</kbd>
          </div>
          <div className="question-tf-btn question-tf-falso" tabIndex={0} aria-label={`${m.question.falseLabel} (F)`}>
            {m.question.falseLabel}
            <kbd>F</kbd>
          </div>
        </div>
      )}

      {question.type === 'open' && (
        <div className="question-open">
          {!revealed ? (
            <button
              className="btn btn-secondary"
              onClick={() => setRevealed(true)}
              aria-label={m.question.revealAnswer}
            >
              {m.question.revealAnswer}
            </button>
          ) : (
            <div className="question-open-answer animate-fade-in" aria-live="polite">
              <strong>{m.question.answer}:</strong> {question.answer}
            </div>
          )}
        </div>
      )}

      <div className="question-judge" role="group" aria-label="host">
        <button
          className="btn btn-primary question-judge-correct"
          onClick={handleCorrect}
          aria-label={correctLabel}
        >
          {correctLabel}
        </button>
        <button
          className="btn btn-danger question-judge-wrong"
          onClick={handleWrong}
          aria-label={wrongLabel}
        >
          {wrongLabel}
        </button>
      </div>
    </div>
  )
}
