import classico from './set-classico.json'
import sfida from './set-sfida.json'
import type { QuestionSet } from '../../game/types'

export const BUNDLED_SETS: QuestionSet[] = [classico as QuestionSet, sfida as QuestionSet]

export const getSetById = (id: string): QuestionSet | undefined =>
  BUNDLED_SETS.find((s) => s.id === id)