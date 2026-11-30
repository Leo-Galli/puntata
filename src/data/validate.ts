// Convenience re-export so data tooling can import validation from the data layer.
export {
  QuestionSchema,
  QuestionSetSchema,
  OptionSchema,
  validateQuestionSet,
  validateBoardCoverage,
} from '../game/schema.ts'
export type { ValidationError, ValidationResult } from '../game/schema.ts'
