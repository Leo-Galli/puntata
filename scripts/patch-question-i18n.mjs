import fs from 'node:fs'
import path from 'node:path'

const dir = 'src/i18n/locales'
const patch = {
  it: `    selectHint: 'Seleziona una risposta, poi conferma',
    confirm: 'Conferma risposta',
    typeAnswer: 'Scrivi la risposta',`,
  en: `    selectHint: 'Select an answer, then confirm',
    confirm: 'Confirm answer',
    typeAnswer: 'Type your answer',`,
  es: `    selectHint: 'Elige una respuesta y confirma',
    confirm: 'Confirmar respuesta',
    typeAnswer: 'Escribe la respuesta',`,
  fr: `    selectHint: 'Choisis une reponse, puis confirme',
    confirm: 'Confirmer la reponse',
    typeAnswer: 'Ecris la reponse',`,
  de: `    selectHint: 'Antwort waehlen, dann bestaetigen',
    confirm: 'Antwort bestaetigen',
    typeAnswer: 'Antwort eingeben',`,
  pt: `    selectHint: 'Escolhe uma resposta e confirma',
    confirm: 'Confirmar resposta',
    typeAnswer: 'Escreve a resposta',`,
  nl: `    selectHint: 'Kies een antwoord en bevestig',
    confirm: 'Antwoord bevestigen',
    typeAnswer: 'Typ het antwoord',`,
  pl: `    selectHint: 'Wybierz odpowiedz i potwierdz',
    confirm: 'Potwierdz odpowiedz',
    typeAnswer: 'Wpisz odpowiedz',`,
  ro: `    selectHint: 'Alege un raspuns, apoi confirma',
    confirm: 'Confirma raspunsul',
    typeAnswer: 'Scrie raspunsul',`,
  sv: `    selectHint: 'Valj ett svar och bekrafta',
    confirm: 'Bekrafta svar',
    typeAnswer: 'Skriv svaret',`,
  ca: `    selectHint: 'Tria una resposta i confirma',
    confirm: 'Confirma la resposta',
    typeAnswer: 'Escriu la resposta',`,
}

for (const [code, block] of Object.entries(patch)) {
  const file = path.join(dir, `${code}.ts`)
  let s = fs.readFileSync(file, 'utf8')
  if (s.includes('selectHint:')) continue
  s = s.replace(/    options: .*\n/, (m) => `${m}${block}\n`)
  fs.writeFileSync(file, s)
  console.log('patched', code)
}
