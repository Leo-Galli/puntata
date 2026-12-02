import { useState, useCallback, useRef } from 'react'
import { useGameStore } from '../hooks/useGameStore.ts'
import { validateQuestionSet } from '../game/schema.ts'
import type { QuestionSet, Question, BetValue, Difficulty, QuestionType } from '../game/types.ts'
import { BET_VALUES } from '../game/board.ts'

const CUSTOM_SETS_KEY = 'puntata-custom-sets'

const loadCustomSets = (): QuestionSet[] => {
  try {
    const raw = localStorage.getItem(CUSTOM_SETS_KEY)
    return raw ? JSON.parse(raw) : []
  } catch { return [] }
}

const saveCustomSets = (sets: QuestionSet[]) => {
  localStorage.setItem(CUSTOM_SETS_KEY, JSON.stringify(sets))
}

const emptyQuestion = (category: string, value: BetValue): Question => ({
  id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  category,
  value,
  difficulty: 'medium' as Difficulty,
  type: 'open' as QuestionType,
  text: '',
  answer: '',
  explanation: '',
  source: '',
})

export const EditorScreen = () => {
  const { dispatch } = useGameStore()
  const [customSets, setCustomSets] = useState<QuestionSet[]>(loadCustomSets)
  const [editingSet, setEditingSet] = useState<QuestionSet | null>(null)
  const [errors, setErrors] = useState<string[]>([])
  const [importError, setImportError] = useState<string | null>(null)

  const handleNewSet = useCallback(() => {
    setEditingSet({
      id: `custom-${Date.now()}`,
      name: 'Nuovo set',
      version: 1,
      categories: ['Categoria 1'],
      questions: BET_VALUES.map((v) => emptyQuestion('Categoria 1', v)),
    })
    setErrors([])
  }, [])

  const handleEditSet = useCallback((set: QuestionSet) => {
    setEditingSet(structuredClone(set))
    setErrors([])
  }, [])

  const handleDeleteSet = useCallback((id: string) => {
    const next = customSets.filter((s) => s.id !== id)
    setCustomSets(next)
    saveCustomSets(next)
  }, [customSets])

  const handleSave = useCallback(() => {
    if (!editingSet) return
    const result = validateQuestionSet(editingSet)
    if (!result.ok) {
      setErrors(result.errors.map((e) => e.message))
      return
    }
    const next = customSets.some((s) => s.id === editingSet.id)
      ? customSets.map((s) => s.id === editingSet.id ? editingSet : s)
      : [...customSets, editingSet]
    setCustomSets(next)
    saveCustomSets(next)
    setEditingSet(null)
    setErrors([])
  }, [editingSet, customSets])

  const handleAddCategory = useCallback(() => {
    if (!editingSet) return
    const name = `Categoria ${editingSet.categories.length + 1}`
    setEditingSet({
      ...editingSet,
      categories: [...editingSet.categories, name],
      questions: [
        ...editingSet.questions,
        ...BET_VALUES.map((v) => emptyQuestion(name, v)),
      ],
    })
  }, [editingSet])

  const handleUpdateQuestion = useCallback((id: string, patch: Partial<Question>) => {
    if (!editingSet) return
    setEditingSet({
      ...editingSet,
      questions: editingSet.questions.map((q) => q.id === id ? { ...q, ...patch } : q),
    })
  }, [editingSet])

  const handleExport = useCallback((set: QuestionSet) => {
    const blob = new Blob([JSON.stringify(set, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${set.id}.json`
    a.click()
    URL.revokeObjectURL(url)
  }, [])

  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleImportClick = useCallback(() => {
    setImportError(null)
    fileInputRef.current?.click()
  }, [])

  const handleImportFile = useCallback((file: File) => {
    setImportError(null)
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result as string)
        const result = validateQuestionSet(data)
        if (!result.ok) {
          setImportError(result.errors.map((e) => e.message).join('\n'))
          return
        }
        const set = data as QuestionSet
        const next = customSets.some((s) => s.id === set.id)
          ? customSets.map((s) => s.id === set.id ? set : s)
          : [...customSets, set]
        setCustomSets(next)
        saveCustomSets(next)
      } catch {
        setImportError('File JSON non valido.')
      }
    }
    reader.readAsText(file)
  }, [customSets])

  if (editingSet) {
    return (
      <div className="editor-screen animate-fade-in">
        <div className="editor-header">
          <h1>Modifica set</h1>
          <div className="editor-header-actions">
            <button className="btn btn-secondary btn-sm" onClick={() => { setEditingSet(null); setErrors([]) }}>
              Annulla
            </button>
            <button className="btn btn-primary btn-sm" onClick={handleSave}>
              Salva
            </button>
          </div>
        </div>

        {errors.length > 0 && (
          <div className="editor-errors" role="alert">
            {errors.map((e, i) => <div key={i}>{e}</div>)}
          </div>
        )}

        <div className="editor-field">
          <label htmlFor="editor-set-name">Nome del set</label>
          <input
            id="editor-set-name"
            value={editingSet.name}
            onChange={(e) => setEditingSet({ ...editingSet, name: e.target.value })}
            spellCheck={false}
            autoComplete="off"
          />
        </div>

        {editingSet.categories.map((cat) => (
          <section key={cat} className="editor-category">
            <h3>{cat}</h3>
            {editingSet.questions
              .filter((q) => q.category === cat)
              .sort((a, b) => a.value - b.value)
              .map((q) => (
                <div key={q.id} className="editor-question">
                  <div className="editor-q-header">
                    <span>{q.value} punti</span>
                    <select
                      value={q.type}
                      onChange={(e) => handleUpdateQuestion(q.id, { type: e.target.value as QuestionType })}
                      aria-label="Tipo domanda"
                    >
                      <option value="open">Aperta</option>
                      <option value="multiple">Scelta multipla</option>
                      <option value="truefalse">Vero/Falso</option>
                    </select>
                    <select
                      value={q.difficulty}
                      onChange={(e) => handleUpdateQuestion(q.id, { difficulty: e.target.value as Difficulty })}
                      aria-label="Difficolta"
                    >
                      <option value="easy">Facile</option>
                      <option value="easy-medium">Facile-Media</option>
                      <option value="medium">Media</option>
                      <option value="hard">Difficile</option>
                      <option value="very-hard">Molto difficile</option>
                    </select>
                  </div>
                  <input
                    value={q.text}
                    onChange={(e) => handleUpdateQuestion(q.id, { text: e.target.value })}
                    placeholder="Testo della domanda"
                    aria-label="Testo domanda"
                  />
                  <input
                    value={q.answer}
                    onChange={(e) => handleUpdateQuestion(q.id, { answer: e.target.value })}
                    placeholder="Risposta"
                    aria-label="Risposta"
                  />
                  <input
                    value={q.explanation}
                    onChange={(e) => handleUpdateQuestion(q.id, { explanation: e.target.value })}
                    placeholder="Spiegazione"
                    aria-label="Spiegazione"
                  />
                </div>
              ))}
          </section>
        ))}

        <button className="btn btn-secondary" onClick={handleAddCategory}>
          Aggiungi categoria
        </button>
      </div>
    )
  }

  return (
    <div className="editor-screen animate-fade-in">
      <div className="editor-header">
        <h1>Editor domande</h1>
        <button
          className="btn btn-secondary"
          onClick={() => dispatch({ type: 'SET_PHASE', phase: 'home' })}
        >
          Indietro
        </button>
      </div>

      {importError && (
        <div className="editor-errors" role="alert">{importError}</div>
      )}

      <div className="editor-actions">
        <button className="btn btn-primary" onClick={handleNewSet}>Nuovo set</button>
        <button className="btn btn-secondary" onClick={handleImportClick}>Importa JSON</button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          className="sr-only"
          aria-label="Importa file JSON"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) handleImportFile(file)
            e.target.value = ''
          }}
        />
      </div>

      {customSets.length === 0 ? (
        <p className="editor-empty">Nessun set personalizzato. Crea o importa un set per iniziare.</p>
      ) : (
        <div className="editor-set-list">
          {customSets.map((set) => (
            <div key={set.id} className="editor-set-row">
              <div className="editor-set-meta">
                <strong>{set.name}</strong>
                <small>{set.categories.length} categorie · {set.questions.length} domande</small>
              </div>
              <div className="editor-set-actions">
                <button type="button" className="btn btn-sm btn-secondary" onClick={() => handleEditSet(set)}>Modifica</button>
                <button type="button" className="btn btn-sm btn-secondary" onClick={() => handleExport(set)}>Esporta</button>
                <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDeleteSet(set.id)}>Elimina</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
