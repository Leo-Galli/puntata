import classico from './set-classico.json'
import sfida from './set-sfida.json'
import cultura from './set-cultura.json'
import pop from './set-pop.json'
import mondo from './set-mondo.json'
import classicEn from './set-classic-en.json'
import type { QuestionSet } from '../../game/types'

export const BUNDLED_SETS: QuestionSet[] = [
  classico as QuestionSet,
  sfida as QuestionSet,
  cultura as QuestionSet,
  pop as QuestionSet,
  mondo as QuestionSet,
  classicEn as QuestionSet,
]

export const getSetById = (id: string): QuestionSet | undefined =>
  BUNDLED_SETS.find((s) => s.id === id)
