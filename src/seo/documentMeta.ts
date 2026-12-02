import type { Locale } from '../i18n/types.ts'

const META: Record<Locale, { title: string, description: string }> = {
  it: {
    title: 'Puntata — Quiz a squadre da proiettare',
    description:
      'Puntata è un quiz a squadre offline stile Jeopardy: tabellone 100–500, 11 lingue, temi curati, host-driven. Perfetto da proiettare in classe o a eventi.',
  },
  en: {
    title: 'Puntata — Team quiz for the classroom',
    description:
      'Puntata is an offline Jeopardy-style team quiz: 100–500 board, 11 languages, curated themes, host-driven. Project it in class or at events.',
  },
  es: {
    title: 'Puntata — Quiz por equipos para proyectar',
    description:
      'Puntata es un quiz por equipos offline al estilo Jeopardy: tablero 100–500, 11 idiomas, temas curados. Ideal para proyectar en clase.',
  },
  fr: {
    title: 'Puntata — Quiz en équipes à projeter',
    description:
      'Puntata est un quiz d’équipes hors ligne façon Jeopardy : plateau 100–500, 11 langues, thèmes soignés. À projeter en classe.',
  },
  de: {
    title: 'Puntata — Team-Quiz für den Projektor',
    description:
      'Puntata ist ein Offline-Teamquiz im Jeopardy-Stil: Brett 100–500, 11 Sprachen, kuratierte Themen. Ideal für den Unterricht.',
  },
  pt: {
    title: 'Puntata — Quiz em equipas para projetar',
    description:
      'Puntata é um quiz em equipas offline estilo Jeopardy: tabuleiro 100–500, 11 idiomas, temas curados. Ideal para projetar na sala.',
  },
  nl: {
    title: 'Puntata — Teamquiz om te projecteren',
    description:
      'Puntata is een offline teamquiz in Jeopardy-stijl: bord 100–500, 11 talen, samengestelde thema’s. Ideaal voor in de klas.',
  },
  pl: {
    title: 'Puntata — Quiz drużynowy do projekcji',
    description:
      'Puntata to offline’owy quiz drużynowy w stylu Jeopardy: plansza 100–500, 11 języków, wyselekcjonowane tematy. Idealny do klasy.',
  },
  ro: {
    title: 'Puntata — Quiz pe echipe de proiectat',
    description:
      'Puntata este un quiz pe echipe offline în stil Jeopardy: tablă 100–500, 11 limbi, teme curate. Ideal de proiectat la clasă.',
  },
  sv: {
    title: 'Puntata — Lagquiz att projicera',
    description:
      'Puntata är ett offline-lagquiz i Jeopardy-stil: bräde 100–500, 11 språk, utvalda teman. Perfekt att projicera i klassrummet.',
  },
  ca: {
    title: 'Puntata — Quiz per equips per projectar',
    description:
      'Puntata és un quiz per equips offline a l’estil Jeopardy: tauler 100–500, 11 llengües, temes curats. Ideal per projectar a classe.',
  },
}

const setMetaName = (name: string, content: string) => {
  const el = document.querySelector(`meta[name="${name}"]`)
  if (el) el.setAttribute('content', content)
}

const setMetaProperty = (property: string, content: string) => {
  const el = document.querySelector(`meta[property="${property}"]`)
  if (el) el.setAttribute('content', content)
}

export const applyDocumentMeta = (locale: Locale) => {
  const meta = META[locale] ?? META.it
  document.documentElement.lang = locale
  document.title = meta.title
  setMetaName('description', meta.description)
  setMetaProperty('og:title', meta.title)
  setMetaProperty('og:description', meta.description)
  setMetaProperty('og:locale', `${locale}_${locale.toUpperCase() === 'EN' ? 'US' : locale.toUpperCase()}`)
  setMetaName('twitter:title', meta.title)
  setMetaName('twitter:description', meta.description)
}
