import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { useGameStore } from '../hooks/useGameStore.ts'
import { sfx } from '../audio/sfx.ts'
import { setCurrentQuestionRef } from '../hooks/useKeyboard.ts'
import { useI18n } from '../i18n/I18nContext.tsx'
import type { Question, Option } from '../game/types.ts'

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

const normalizeAnswer = (value: string): string =>
  value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

export const QuestionScreen = () => {
  const { state, dispatch, currentSet, questionSets } = useGameStore()
  const { m } = useI18n()
  const { activeQuestion, settings, teams } = state

  const question = useMemo((): Question | undefined => {
    if (!activeQuestion) return undefined
    const allSets = currentSet ? [currentSet] : questionSets
    for (const set of allSets) {
      const q = set.questions.find((item) => item.id === activeQuestion.questionId)
      if (q) return q
    }
    return undefined
  }, [activeQuestion, currentSet, questionSets])

  const shuffledOptions = useMemo(() => {
    if (!question?.options) return []
    return shuffleOptions(question.options, question.id)
  }, [question])

  useEffect(() => {
    setCurrentQuestionRef(question ? { type: question.type } : null)
    return () => setCurrentQuestionRef(null)
  }, [question])

  const [timeLeft, setTimeLeft] = useState(settings.timerSeconds)
  const [paused, setPaused] = useState(false)
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null)
  const [selectedTf, setSelectedTf] = useState<'true' | 'false' | null>(null)
  const [openGuess, setOpenGuess] = useState('')
  const [revealed, setRevealed] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const timerEnabled = settings.timerSeconds > 0
  const stealing = Boolean(activeQuestion?.stealing)

  useEffect(() => {
    setTimeLeft(settings.timerSeconds)
    setPaused(false)
    setSelectedOptionId(null)
    setSelectedTf(null)
    setOpenGuess('')
    setRevealed(false)
  }, [activeQuestion?.questionId, activeQuestion?.teamId, settings.timerSeconds])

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
          if (stealing) dispatch({ type: 'STEAL_JUDGE', correct: false })
          else dispatch({ type: 'TIMEOUT' })
          return 0
        }
        return next
      })
    }, 1000)
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [timerEnabled, paused, timeLeft, settings.sounds, dispatch, stealing])

  const submitResult = useCallback((correct: boolean) => {
    if (settings.sounds) {
      if (correct) sfx.correct()
      else sfx.wrong()
    }
    if (stealing) dispatch({ type: 'STEAL_JUDGE', correct })
    else dispatch({ type: 'JUDGE_ANSWER', correct })
  }, [settings.sounds, stealing, dispatch])

  const canConfirm = useMemo(() => {
    if (!question) return false
    if (question.type === 'multiple') return selectedOptionId !== null
    if (question.type === 'truefalse') return selectedTf !== null
    return openGuess.trim().length > 0 || revealed
  }, [question, selectedOptionId, selectedTf, openGuess, revealed])

  const handleConfirm = useCallback(() => {
    if (!question || !canConfirm) return
    if (question.type === 'multiple') {
      submitResult(selectedOptionId === question.answer)
      return
    }
    if (question.type === 'truefalse') {
      submitResult(selectedTf === question.answer)
      return
    }
    if (revealed) {
      // Host fallback after reveal: treat empty as wrong path via explicit buttons
      return
    }
    submitResult(normalizeAnswer(openGuess) === normalizeAnswer(question.answer))
  }, [question, canConfirm, selectedOptionId, selectedTf, openGuess, revealed, submitResult])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (state.phase !== 'question' || !question) return
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        if (e.key === 'Enter' && canConfirm && question.type === 'open' && !revealed) {
          e.preventDefault()
          handleConfirm()
        }
        return
      }
      if (e.key === ' ' && timerEnabled) {
        e.preventDefault()
        setPaused((p) => !p)
        return
      }
      if (question.type === 'multiple' && ['1', '2', '3', '4'].includes(e.key)) {
        const opt = shuffledOptions[Number(e.key) - 1]
        if (opt) {
          e.preventDefault()
          setSelectedOptionId(opt.id)
        }
        return
      }
      if (question.type === 'truefalse') {
        if (e.key.toLowerCase() === 'v') { e.preventDefault(); setSelectedTf('true'); return }
        if (e.key.toLowerCase() === 'f') { e.preventDefault(); setSelectedTf('false'); return }
      }
      if (e.key === 'Enter' && canConfirm && !(question.type === 'open' && revealed)) {
        e.preventDefault()
        handleConfirm()
      }
      if (question.type === 'open' && revealed) {
        if (e.key.toLowerCase() === 'c') { e.preventDefault(); submitResult(true) }
        if (e.key.toLowerCase() === 's') { e.preventDefault(); submitResult(false) }
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [state.phase, question, shuffledOptions, canConfirm, handleConfirm, timerEnabled, revealed, submitResult])

  if (!activeQuestion || !question) return null

  const answeringTeam = teams.find((t) => t.id === activeQuestion.teamId)
  const isUrgent = timerEnabled && timeLeft <= 5
  const stake = activeQuestion.value * (activeQuestion.doubleBet && !stealing ? 2 : 1)

  return (
    <div className="question-screen animate-fade-in">
      {activeQuestion.doubleBet && !stealing && (
        <div className="question-double-banner" role="status">
          {m.question.doubleBanner}
        </div>
      )}

      <div className="question-meta">
        <span className="question-category">{activeQuestion.category}</span>
        <span className="question-value">{activeQuestion.value}</span>
        {answeringTeam && (
          <span className="question-team" style={{ color: answeringTeam.color }}>
            {stealing ? `${m.steal.title}: ${answeringTeam.name}` : answeringTeam.name}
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
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? m.question.resumeTimer : m.question.pauseTimer}
          >
            {paused ? m.question.resumeTimer : m.question.pauseTimer}
          </button>
        </div>
      )}

      <div className="question-text" role="heading" aria-level={2}>
        {question.text}
      </div>

      <p className="question-hint">{m.question.selectHint}</p>

      {question.type === 'multiple' && (
        <div className="question-options" role="listbox" aria-label={m.question.options}>
          {shuffledOptions.map((opt, i) => {
            const selected = selectedOptionId === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                role="option"
                aria-selected={selected}
                className={`question-option ${selected ? 'question-option--selected' : ''}`}
                onClick={() => setSelectedOptionId(opt.id)}
                aria-label={`${i + 1}: ${opt.text}`}
              >
                <span className="question-option-key">{i + 1}</span>
                <span className="question-option-text">{opt.text}</span>
              </button>
            )
          })}
        </div>
      )}

      {question.type === 'truefalse' && (
        <div className="question-tf" role="group" aria-label={`${m.question.trueLabel} / ${m.question.falseLabel}`}>
          <button
            type="button"
            className={`question-tf-btn question-tf-vero ${selectedTf === 'true' ? 'question-tf-btn--selected' : ''}`}
            aria-pressed={selectedTf === 'true'}
            onClick={() => setSelectedTf('true')}
            aria-label={`${m.question.trueLabel} (V)`}
          >
            {m.question.trueLabel}
            <kbd>V</kbd>
          </button>
          <button
            type="button"
            className={`question-tf-btn question-tf-falso ${selectedTf === 'false' ? 'question-tf-btn--selected' : ''}`}
            aria-pressed={selectedTf === 'false'}
            onClick={() => setSelectedTf('false')}
            aria-label={`${m.question.falseLabel} (F)`}
          >
            {m.question.falseLabel}
            <kbd>F</kbd>
          </button>
        </div>
      )}

      {question.type === 'open' && (
        <div className="question-open">
          {!revealed ? (
            <>
              <label className="question-open-label" htmlFor="open-guess">
                {m.question.typeAnswer}
              </label>
              <input
                id="open-guess"
                className="question-open-input"
                value={openGuess}
                onChange={(e) => setOpenGuess(e.target.value)}
                placeholder={m.question.typeAnswer}
                autoComplete="off"
                aria-label={m.question.typeAnswer}
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setRevealed(true)}
                aria-label={m.question.revealAnswer}
              >
                {m.question.revealAnswer}
              </button>
            </>
          ) : (
            <div className="question-open-answer animate-fade-in" aria-live="polite">
              <strong>{m.question.answer}:</strong> {question.answer}
            </div>
          )}
        </div>
      )}

      {question.type === 'open' && revealed ? (
        <div className="question-judge" role="group" aria-label="host">
          <button
            className="btn btn-primary question-judge-correct"
            onClick={() => submitResult(true)}
            aria-label={m.question.correctPts.replace('{n}', String(stake))}
          >
            {m.question.correctPts.replace('{n}', String(stake))}
          </button>
          <button
            className="btn btn-danger question-judge-wrong"
            onClick={() => submitResult(false)}
            aria-label={m.question.wrongPts.replace('{n}', String(stake))}
          >
            {m.question.wrongPts.replace('{n}', String(stake))}
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="btn btn-primary question-confirm"
          onClick={handleConfirm}
          disabled={!canConfirm}
          aria-label={m.question.confirm}
        >
          {m.question.confirm}
          <span className="question-confirm-stake">
            {selectedOptionId || selectedTf || openGuess.trim()
              ? ` (±${stake})`
              : ''}
          </span>
        </button>
      )}
    </div>
  )
}
