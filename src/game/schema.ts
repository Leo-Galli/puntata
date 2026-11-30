import { z } from 'zod'
import { BET_VALUES } from './board.ts'
import type { QuestionSet } from './types.ts'

export const OptionSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
})

export const QuestionSchema = z.object({
  id: z.string().min(1),
  category: z.string().min(1),
  value: z.union([z.literal(100), z.literal(200), z.literal(300), z.literal(400), z.literal(500)]),
  difficulty: z.enum(['easy', 'easy-medium', 'medium', 'hard', 'very-hard']),
  type: z.enum(['multiple', 'open', 'truefalse']),
  text: z.string().min(1),
  options: z.array(OptionSchema).optional(),
  answer: z.string().min(1),
  explanation: z.string(),
  image: z.string().optional(),
  source: z.string(),
})

export const QuestionSetSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  version: z.number().int().nonnegative(),
  categories: z.array(z.string().min(1)).min(1),
  questions: z.array(QuestionSchema).min(1),
})

export interface ValidationError {
  questionId?: string
  field?: string
  message: string
}

export interface ValidationResult {
  ok: boolean
  errors: ValidationError[]
}

// Maps a raw question list index to its id so error messages stay human-readable.
const questionIdAt = (raw: unknown, index: number): string | undefined => {
  if (typeof raw !== 'object' || raw === null) return undefined
  const questions = (raw as { questions?: unknown }).questions
  if (!Array.isArray(questions)) return undefined
  const q = questions[index]
  if (typeof q === 'object' && q !== null && typeof (q as { id?: unknown }).id === 'string') {
    return (q as { id: string }).id
  }
  return undefined
}

// Minimal structural shape of a Zod issue, to avoid depending on internal type names.
interface ZodIssueLike {
  path: PropertyKey[]
  message: string
}

// Translates a single Zod issue into an Italian error tagged with question id and field.
const toItalian = (issue: ZodIssueLike, raw: unknown): ValidationError => {
  const path = issue.path
  let questionId: string | undefined
  let field: string | undefined
  if (path[0] === 'questions' && typeof path[1] === 'number') {
    questionId = questionIdAt(raw, path[1])
    field = path.slice(2).join('.') || 'domanda'
  } else {
    field = path.join('.') || undefined
  }
  const where = questionId ? `domanda ${questionId}` : field ? `campo "${field}"` : 'set'
  return { questionId, field, message: `Errore in ${where}: ${issue.message}` }
}

// Semantic checks beyond the shape: options presence, answer coherence, duplicate ids.
const semanticErrors = (set: QuestionSet): ValidationError[] => {
  const errors: ValidationError[] = []
  const seen = new Set<string>()
  for (const q of set.questions) {
    if (seen.has(q.id)) {
      errors.push({ questionId: q.id, field: 'id', message: `Errore in domanda ${q.id}: id duplicato` })
    }
    seen.add(q.id)

    if (q.type === 'multiple') {
      if (!q.options || q.options.length < 2) {
        errors.push({
          questionId: q.id,
          field: 'options',
          message: `Errore in domanda ${q.id}: le domande a risposta multipla richiedono almeno due opzioni`,
        })
      } else if (!q.options.some((o) => o.id === q.answer)) {
        errors.push({
          questionId: q.id,
          field: 'answer',
          message: `Errore in domanda ${q.id}: la risposta "${q.answer}" non corrisponde a nessuna opzione`,
        })
      }
    }

    if (q.type === 'truefalse' && q.answer !== 'true' && q.answer !== 'false') {
      errors.push({
        questionId: q.id,
        field: 'answer',
        message: `Errore in domanda ${q.id}: la risposta vero/falso deve essere "true" o "false"`,
      })
    }
  }
  return errors
}

export const validateQuestionSet = (raw: unknown): ValidationResult => {
  const parsed = QuestionSetSchema.safeParse(raw)
  if (!parsed.success) {
    return { ok: false, errors: parsed.error.issues.map((issue) => toItalian(issue, raw)) }
  }
  const errors = semanticErrors(parsed.data)
  return { ok: errors.length === 0, errors }
}

// Checks that each category used on the board has a question for every bet value.
export const validateBoardCoverage = (set: QuestionSet, categoryCount?: number): ValidationResult => {
  const categories = categoryCount ? set.categories.slice(0, categoryCount) : set.categories
  const errors: ValidationError[] = []
  for (const category of categories) {
    for (const value of BET_VALUES) {
      const found = set.questions.some((q) => q.category === category && q.value === value)
      if (!found) {
        errors.push({
          field: category,
          message: `Errore in categoria "${category}": manca la domanda da ${value} punti`,
        })
      }
    }
  }
  return { ok: errors.length === 0, errors }
}
