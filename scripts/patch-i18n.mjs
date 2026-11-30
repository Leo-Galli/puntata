import fs from 'node:fs'
import path from 'node:path'

const dir = 'src/i18n/locales'

const patches = {
  it: {
    themes: `  themes: {
    title: 'Scegli il tema',
    subtitle: '{n} set di domande pronti',
    search: 'Cerca tema o categoria',
    random: 'Casuale (tutti i temi)',
    randomHint: 'Mescola categorie da tutti i set',
    empty: 'Nessun tema trovato.',
    back: 'Indietro',
  },`,
    setupExtra: `    selectedTheme: 'Tema scelto',
    changeTheme: 'Cambia tema',`,
    correctPts: `    correctPts: 'Corretta (+{n})',
    wrongPts: 'Errata (-{n})',`,
    revealExtra: `    gained: '+{n} punti',
    lost: '-{n} punti',`,
    questions: `    questions: 'domande',`,
  },
  en: {
    themes: `  themes: {
    title: 'Pick a theme',
    subtitle: '{n} question sets ready',
    search: 'Search theme or category',
    random: 'Random (all themes)',
    randomHint: 'Mix categories from every set',
    empty: 'No themes found.',
    back: 'Back',
  },`,
    setupExtra: `    selectedTheme: 'Selected theme',
    changeTheme: 'Change theme',`,
    correctPts: `    correctPts: 'Correct (+{n})',
    wrongPts: 'Wrong (-{n})',`,
    revealExtra: `    gained: '+{n} points',
    lost: '-{n} points',`,
    questions: `    questions: 'questions',`,
  },
  es: {
    themes: `  themes: {
    title: 'Elige el tema',
    subtitle: '{n} sets de preguntas listos',
    search: 'Buscar tema o categoria',
    random: 'Aleatorio (todos)',
    randomHint: 'Mezcla categorias de todos los sets',
    empty: 'Ningun tema encontrado.',
    back: 'Atras',
  },`,
    setupExtra: `    selectedTheme: 'Tema elegido',
    changeTheme: 'Cambiar tema',`,
    correctPts: `    correctPts: 'Correcta (+{n})',
    wrongPts: 'Incorrecta (-{n})',`,
    revealExtra: `    gained: '+{n} puntos',
    lost: '-{n} puntos',`,
    questions: `    questions: 'preguntas',`,
  },
  fr: {
    themes: `  themes: {
    title: 'Choisir le theme',
    subtitle: '{n} series de questions pretes',
    search: 'Chercher theme ou categorie',
    random: 'Aleatoire (tous)',
    randomHint: 'Melange des categories de toutes les series',
    empty: 'Aucun theme trouve.',
    back: 'Retour',
  },`,
    setupExtra: `    selectedTheme: 'Theme choisi',
    changeTheme: 'Changer de theme',`,
    correctPts: `    correctPts: 'Correct (+{n})',
    wrongPts: 'Incorrect (-{n})',`,
    revealExtra: `    gained: '+{n} points',
    lost: '-{n} points',`,
    questions: `    questions: 'questions',`,
  },
  de: {
    themes: `  themes: {
    title: 'Thema waehlen',
    subtitle: '{n} Fragensets bereit',
    search: 'Thema oder Kategorie suchen',
    random: 'Zufallig (alle)',
    randomHint: 'Kategorien aus allen Sets mischen',
    empty: 'Kein Thema gefunden.',
    back: 'Zurueck',
  },`,
    setupExtra: `    selectedTheme: 'Gewaehltes Thema',
    changeTheme: 'Thema aendern',`,
    correctPts: `    correctPts: 'Richtig (+{n})',
    wrongPts: 'Falsch (-{n})',`,
    revealExtra: `    gained: '+{n} Punkte',
    lost: '-{n} Punkte',`,
    questions: `    questions: 'Fragen',`,
  },
  pt: {
    themes: `  themes: {
    title: 'Escolhe o tema',
    subtitle: '{n} sets de perguntas prontos',
    search: 'Procurar tema ou categoria',
    random: 'Aleatorio (todos)',
    randomHint: 'Mistura categorias de todos os sets',
    empty: 'Nenhum tema encontrado.',
    back: 'Voltar',
  },`,
    setupExtra: `    selectedTheme: 'Tema escolhido',
    changeTheme: 'Mudar tema',`,
    correctPts: `    correctPts: 'Certa (+{n})',
    wrongPts: 'Errada (-{n})',`,
    revealExtra: `    gained: '+{n} pontos',
    lost: '-{n} pontos',`,
    questions: `    questions: 'perguntas',`,
  },
  nl: {
    themes: `  themes: {
    title: 'Kies een thema',
    subtitle: '{n} vragensets klaar',
    search: 'Zoek thema of categorie',
    random: 'Willekeurig (alle)',
    randomHint: 'Mix categorieen uit alle sets',
    empty: 'Geen thema gevonden.',
    back: 'Terug',
  },`,
    setupExtra: `    selectedTheme: 'Gekozen thema',
    changeTheme: 'Thema wijzigen',`,
    correctPts: `    correctPts: 'Goed (+{n})',
    wrongPts: 'Fout (-{n})',`,
    revealExtra: `    gained: '+{n} punten',
    lost: '-{n} punten',`,
    questions: `    questions: 'vragen',`,
  },
  pl: {
    themes: `  themes: {
    title: 'Wybierz temat',
    subtitle: '{n} zestawow pytan gotowych',
    search: 'Szukaj tematu lub kategorii',
    random: 'Losowo (wszystkie)',
    randomHint: 'Losuj kategorie ze wszystkich zestawow',
    empty: 'Nie znaleziono tematu.',
    back: 'Wstecz',
  },`,
    setupExtra: `    selectedTheme: 'Wybrany temat',
    changeTheme: 'Zmien temat',`,
    correctPts: `    correctPts: 'Trafione (+{n})',
    wrongPts: 'Bledne (-{n})',`,
    revealExtra: `    gained: '+{n} punktow',
    lost: '-{n} punktow',`,
    questions: `    questions: 'pytan',`,
  },
  ro: {
    themes: `  themes: {
    title: 'Alege tema',
    subtitle: '{n} seturi de intrebari gata',
    search: 'Cauta tema sau categorie',
    random: 'Aleator (toate)',
    randomHint: 'Amesteca categorii din toate seturile',
    empty: 'Nicio tema gasita.',
    back: 'Inapoi',
  },`,
    setupExtra: `    selectedTheme: 'Tema aleasa',
    changeTheme: 'Schimba tema',`,
    correctPts: `    correctPts: 'Corect (+{n})',
    wrongPts: 'Gresit (-{n})',`,
    revealExtra: `    gained: '+{n} puncte',
    lost: '-{n} puncte',`,
    questions: `    questions: 'intrebari',`,
  },
  sv: {
    themes: `  themes: {
    title: 'Valj tema',
    subtitle: '{n} fragset redo',
    search: 'Sok tema eller kategori',
    random: 'Slumpmassigt (alla)',
    randomHint: 'Blanda kategorier fran alla set',
    empty: 'Inget tema hittades.',
    back: 'Tillbaka',
  },`,
    setupExtra: `    selectedTheme: 'Valt tema',
    changeTheme: 'Byt tema',`,
    correctPts: `    correctPts: 'Ratt (+{n})',
    wrongPts: 'Fel (-{n})',`,
    revealExtra: `    gained: '+{n} poang',
    lost: '-{n} poang',`,
    questions: `    questions: 'fragor',`,
  },
  ca: {
    themes: `  themes: {
    title: 'Tria el tema',
    subtitle: '{n} conjunts de preguntes a punt',
    search: 'Cerca tema o categoria',
    random: 'Aleatori (tots)',
    randomHint: 'Barreja categories de tots els conjunts',
    empty: 'Cap tema trobat.',
    back: 'Enrere',
  },`,
    setupExtra: `    selectedTheme: 'Tema triat',
    changeTheme: 'Canvia el tema',`,
    correctPts: `    correctPts: 'Correcta (+{n})',
    wrongPts: 'Incorrecta (-{n})',`,
    revealExtra: `    gained: '+{n} punts',
    lost: '-{n} punts',`,
    questions: `    questions: 'preguntes',`,
  },
}

for (const [code, p] of Object.entries(patches)) {
  const file = path.join(dir, `${code}.ts`)
  let s = fs.readFileSync(file, 'utf8')
  if (!s.includes('themes:')) s = s.replace(/  setup: \{/, `${p.themes}\n  setup: {`)
  if (!s.includes('selectedTheme:')) s = s.replace(/    randomBoard: .*\n/, (m) => `${m}${p.setupExtra}\n`)
  if (!s.includes('correctPts:')) s = s.replace(/    wrong: .*\n/, (m) => `${m}${p.correctPts}\n`)
  if (!s.includes('gained:')) {
    // only first continue in reveal block — replace reveal continue specifically
    s = s.replace(/  reveal: \{[\s\S]*?continue: .*\n/, (block) => {
      if (block.includes('gained:')) return block
      return block.replace(/    continue: .*\n/, (m) => `${m}${p.revealExtra}\n`)
    })
  }
  if (!s.includes('questions:')) s = s.replace(/    points: .*\n/, (m) => `${m}${p.questions}\n`)
  fs.writeFileSync(file, s)
  console.log('patched', code)
}
