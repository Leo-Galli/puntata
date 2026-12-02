import type { Locale } from '../i18n/types.ts'

const META: Record<Locale, { title: string, description: string }> = {
  it: {
    title: 'Puntata — Quiz a squadre da proiettare',
    description:
      'Quiz a squadre con tabellone a puntate 100–500, timer, rubate ed editor. Offline nel browser, 11 lingue. Per la classe e le serate.',
  },
  en: {
    title: 'Puntata — Team quiz for the projector',
    description:
      'Team quiz with a 100–500 stake board, timer, steals, and a question editor. Offline in the browser, 11 languages.',
  },
  es: {
    title: 'Puntata — Quiz por equipos para proyectar',
    description:
      'Quiz por equipos con tablero de apuestas 100–500, temporizador, robos y editor. Offline en el navegador, 11 idiomas.',
  },
  fr: {
    title: 'Puntata — Quiz en équipes à projeter',
    description:
      'Quiz en équipes avec plateau de mises 100–500, chrono, vols et éditeur. Hors ligne dans le navigateur, 11 langues.',
  },
  de: {
    title: 'Puntata — Team-Quiz für den Projektor',
    description:
      'Team-Quiz mit Einsatzbrett 100–500, Timer, Diebstahl und Editor. Offline im Browser, 11 Sprachen.',
  },
  pt: {
    title: 'Puntata — Quiz em equipas para projetar',
    description:
      'Quiz em equipas com tabuleiro de apostas 100–500, temporizador, roubos e editor. Offline no browser, 11 idiomas.',
  },
  nl: {
    title: 'Puntata — Teamquiz om te projecteren',
    description:
      'Teamquiz met inzetbord 100–500, timer, stelen en editor. Offline in de browser, 11 talen.',
  },
  pl: {
    title: 'Puntata — Quiz drużynowy do projekcji',
    description:
      'Quiz drużynowy z planszą stawek 100–500, timerem, kradzieżą i edytorem. Offline w przeglądarce, 11 języków.',
  },
  ro: {
    title: 'Puntata — Quiz pe echipe de proiectat',
    description:
      'Quiz pe echipe cu tablă de mize 100–500, cronometru, furturi și editor. Offline în browser, 11 limbi.',
  },
  sv: {
    title: 'Puntata — Lagquiz att projicera',
    description:
      'Lagquiz med insatstavla 100–500, timer, stöld och editor. Offline i webbläsaren, 11 språk.',
  },
  ca: {
    title: 'Puntata — Quiz per equips per projectar',
    description:
      'Quiz per equips amb tauler d’apostes 100–500, temporitzador, robatoris i editor. Offline al navegador, 11 llengües.',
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
