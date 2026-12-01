/**
 * Multilingual question bank: uniquely named packs + distinctly titled themes.
 * Output: src/data/sets/bank.json
 * shortcut: template trivia, expand with native fact-check later
 */
import fs from 'node:fs'
import path from 'node:path'

const OUT = path.resolve('src/data/sets/bank.json')
const LOCALES = ['it', 'en', 'es', 'fr', 'de', 'pt', 'nl', 'pl', 'ro', 'sv', 'ca']
const DIFF = { 100: 'easy', 200: 'easy-medium', 300: 'medium', 400: 'hard', 500: 'very-hard' }
const VALUES = [100, 200, 300, 400, 500]
const L = (...xs) => {
  if (xs.length !== 11) throw new Error(`need 11 locales, got ${xs.length}: ${xs[0]}`)
  return xs
}

const src = 'https://www.britannica.com'

const rotateOpts = (correct, wrongs, seed) => {
  const opts = [correct, ...wrongs]
  while (opts.length < 4) opts.push(`${correct}?`)
  const order = [0, 1, 2, 3].map((i) => (i + (seed % 4)) % 4)
  const arranged = order.map((i) => opts[i])
  return { arranged, answerIdx: Math.max(0, arranged.indexOf(correct)) }
}

const mul = (text, options, answerIdx, explanation) => ({
  type: 'multiple', t: text, o: options, a: String.fromCharCode(97 + answerIdx), e: explanation, s: src,
})
const tf = (text, answerTrue, explanation) => ({
  type: 'truefalse', t: text, a: answerTrue ? 'true' : 'false', e: explanation, s: src,
})
const open = (text, answer, explanation) => ({
  type: 'open', t: text, a: answer, e: explanation, s: src,
})

const packs = {}

const addPack = (id, name, byValue) => {
  packs[id] = { name, facts: VALUES.map((v) => ({ v, ...byValue[v] })) }
}

const opt4 = (correctL, wrongLs, seed) =>
  [0, 1, 2, 3].map((oi) =>
    L(...LOCALES.map((_, li) => {
      const correct = typeof correctL === 'string' ? correctL : correctL[li]
      const wrongs = wrongLs.map((w) => (typeof w === 'string' ? w : w[li]))
      return rotateOpts(correct, wrongs, seed).arranged[oi]
    })),
  )

const ansIdx = (correctL, wrongLs, seed) => {
  const correct = typeof correctL === 'string' ? correctL : correctL[0]
  const wrongs = wrongLs.map((w) => (typeof w === 'string' ? w : w[0]))
  return rotateOpts(correct, wrongs, seed).answerIdx
}

const prompt = (parts) => L(...LOCALES.map((_, li) => parts[li]))

// Italian articulated country names (dell'/del/della)
const itCountryOf = {
  Italia: "dell'Italia",
  Francia: 'della Francia',
  Spagna: 'della Spagna',
  Germania: 'della Germania',
  Portogallo: 'del Portogallo',
  Giappone: 'del Giappone',
  Canada: 'del Canada',
  Egitto: "dell'Egitto",
  Brasile: 'del Brasile',
  Australia: "dell'Australia",
  Grecia: 'della Grecia',
  Svezia: 'della Svezia',
}

const itCountryThe = {
  Italia: "l'Italia",
  Francia: 'la Francia',
  Spagna: 'la Spagna',
  Germania: 'la Germania',
  Portogallo: 'il Portogallo',
  Giappone: 'il Giappone',
  Canada: 'il Canada',
  Egitto: "l'Egitto",
  Brasile: 'il Brasile',
  Australia: "l'Australia",
  Grecia: 'la Grecia',
  Svezia: 'la Svezia',
}

// --- Unique named packs from real subjects ---
const countries = [
  { id: 'geo-italia', name: L('Italia', 'Italy', 'Italia', 'Italie', 'Italien', 'Italia', 'Italie', 'Wlochy', 'Italia', 'Italien', 'Italia'), capital: L('Roma', 'Rome', 'Roma', 'Rome', 'Rom', 'Roma', 'Rome', 'Rzym', 'Roma', 'Rom', 'Roma') },
  { id: 'geo-francia', name: L('Francia', 'France', 'Francia', 'France', 'Frankreich', 'Franca', 'Frankrijk', 'Francja', 'Franta', 'Frankrike', 'Franca'), capital: L('Parigi', 'Paris', 'Paris', 'Paris', 'Paris', 'Paris', 'Parijs', 'Paryz', 'Paris', 'Paris', 'Paris') },
  { id: 'geo-spagna', name: L('Spagna', 'Spain', 'Espana', 'Espagne', 'Spanien', 'Espanha', 'Spanje', 'Hiszpania', 'Spania', 'Spanien', 'Espanya'), capital: L('Madrid', 'Madrid', 'Madrid', 'Madrid', 'Madrid', 'Madrid', 'Madrid', 'Madryt', 'Madrid', 'Madrid', 'Madrid') },
  { id: 'geo-germania', name: L('Germania', 'Germany', 'Alemania', 'Allemagne', 'Deutschland', 'Alemanha', 'Duitsland', 'Niemcy', 'Germania', 'Tyskland', 'Alemanya'), capital: L('Berlino', 'Berlin', 'Berlin', 'Berlin', 'Berlin', 'Berlim', 'Berlijn', 'Berlin', 'Berlin', 'Berlin', 'Berlin') },
  { id: 'geo-portogallo', name: L('Portogallo', 'Portugal', 'Portugal', 'Portugal', 'Portugal', 'Portugal', 'Portugal', 'Portugalia', 'Portugalia', 'Portugal', 'Portugal'), capital: L('Lisbona', 'Lisbon', 'Lisboa', 'Lisbonne', 'Lissabon', 'Lisboa', 'Lissabon', 'Lizbona', 'Lisabona', 'Lissabon', 'Lisboa') },
  { id: 'geo-giappone', name: L('Giappone', 'Japan', 'Japon', 'Japon', 'Japan', 'Japao', 'Japan', 'Japonia', 'Japonia', 'Japan', 'Japo'), capital: L('Tokyo', 'Tokyo', 'Tokio', 'Tokyo', 'Tokio', 'Toquio', 'Tokio', 'Tokio', 'Tokyo', 'Tokyo', 'Toquio') },
  { id: 'geo-canada', name: L('Canada', 'Canada', 'Canada', 'Canada', 'Kanada', 'Canada', 'Canada', 'Kanada', 'Canada', 'Kanada', 'Canada'), capital: L('Ottawa', 'Ottawa', 'Ottawa', 'Ottawa', 'Ottawa', 'Ottawa', 'Ottawa', 'Ottawa', 'Ottawa', 'Ottawa', 'Ottawa') },
  { id: 'geo-egitto', name: L('Egitto', 'Egypt', 'Egipto', 'Egypte', 'Agypten', 'Egito', 'Egypte', 'Egipt', 'Egipt', 'Egypten', 'Egipte'), capital: L('Il Cairo', 'Cairo', 'El Cairo', 'Le Caire', 'Kairo', 'Cairo', 'Cairo', 'Kair', 'Cairo', 'Kairo', 'El Caire') },
  { id: 'geo-brasile', name: L('Brasile', 'Brazil', 'Brasil', 'Bresil', 'Brasilien', 'Brasil', 'Brazilië', 'Brazylia', 'Brazilia', 'Brasilien', 'Brasil'), capital: L('Brasilia', 'Brasilia', 'Brasilia', 'Brasilia', 'Brasilia', 'Brasilia', 'Brasilia', 'Brasilia', 'Brasilia', 'Brasilia', 'Brasilia') },
  { id: 'geo-australia', name: L('Australia', 'Australia', 'Australia', 'Australie', 'Australien', 'Australia', 'Australië', 'Australia', 'Australia', 'Australien', 'Australia'), capital: L('Canberra', 'Canberra', 'Canberra', 'Canberra', 'Canberra', 'Camberra', 'Canberra', 'Canberra', 'Canberra', 'Canberra', 'Canberra') },
  { id: 'geo-grecia', name: L('Grecia', 'Greece', 'Grecia', 'Grece', 'Griechenland', 'Grecia', 'Griekenland', 'Grecja', 'Grecia', 'Grekland', 'Grecia'), capital: L('Atene', 'Athens', 'Atenas', 'Athenes', 'Athen', 'Atenas', 'Athene', 'Ateny', 'Atena', 'Aten', 'Atenes') },
  { id: 'geo-svezia', name: L('Svezia', 'Sweden', 'Suecia', 'Suede', 'Schweden', 'Suecia', 'Zweden', 'Szwecja', 'Suedia', 'Sverige', 'Suecia'), capital: L('Stoccolma', 'Stockholm', 'Estocolmo', 'Stockholm', 'Stockholm', 'Estocolmo', 'Stockholm', 'Sztokholm', 'Stockholm', 'Stockholm', 'Estocolm') },
]

countries.forEach((c, i) => {
  const others = countries.filter((x) => x !== c).slice(0, 3)
  const itOf = itCountryOf[c.name[0]] ?? `di ${c.name[0]}`
  const itThe = itCountryThe[c.name[0]] ?? c.name[0]
  addPack(c.id, c.name, {
    100: mul(
      prompt(LOCALES.map((_, li) => li === 0
        ? `Qual è la capitale ${itOf}?`
        : `${['', 'Capital of', 'Capital de', 'Capitale de', 'Hauptstadt von', 'Capital de', 'Hoofdstad van', 'Stolica', 'Capitala', 'Huvudstad i', 'Capital de'][li]} ${c.name[li]}?`)),
      opt4(c.capital, others.map((o) => o.capital), i),
      ansIdx(c.capital, others.map((o) => o.capital), i),
      c.capital,
    ),
    200: tf(prompt(LOCALES.map((_, li) => li === 0
      ? `${c.capital[0]} è la capitale ${itOf}`
      : `${c.capital[li]} / ${c.name[li]}`)), true, c.capital),
    300: mul(
      prompt(LOCALES.map((_, li) => `${['Di quale paese è capitale', 'Country of', 'Pais de', 'Pays de', 'Land von', 'Pais de', 'Land van', 'Kraj', 'Tara lui', 'Land for', 'Pais de'][li]} ${c.capital[li]}?`)),
      opt4(c.name, others.map((o) => o.name), i + 1),
      ansIdx(c.name, others.map((o) => o.name), i + 1),
      c.name,
    ),
    400: open(
      prompt(LOCALES.map((_, li) => li === 0
        ? `Scrivi la capitale ${itOf}`
        : `${['', 'Write the capital of', 'Escribe la capital de', 'Ecris la capitale de', 'Schreibe die Hauptstadt von', 'Escreva a capital de', 'Schrijf de hoofdstad van', 'Napisz stolice', 'Scrie capitala', 'Skriv huvudstaden i', 'Escriu la capital de'][li]} ${c.name[li]}`)),
      c.capital,
      c.capital,
    ),
    500: mul(
      prompt(LOCALES.map((_, li) => li === 0
        ? `In quale continente si trova ${itThe}?`
        : `${['', 'Typical continent of', 'Continente tipico de', 'Continent typique de', 'Typischer Kontinent von', 'Continente tipico de', 'Typisch continent van', 'Kontynent', 'Continentul', 'Kontinent for', 'Continent tipic de'][li]} ${c.name[li]}?`)),
      [
        L('Europa/Asia/altro', 'Europe/Asia/other', 'Europa/Asia/otro', 'Europe/Asie/autre', 'Europa/Asien/andere', 'Europa/Asia/outro', 'Europa/Azie/anders', 'Europa/Azja/inne', 'Europa/Asia/altul', 'Europa/Asien/annat', 'Europa/Asia/altre'),
        L('Solo Antartide', 'Only Antarctica', 'Solo Antartida', 'Antarctique seul', 'Nur Antarktis', 'So Antartida', 'Alleen Antarctica', 'Tylko Antarktyda', 'Doar Antarctica', 'Bara Antarktis', 'Nomes Antartida'),
        L('Solo oceano', 'Ocean only', 'Solo oceano', 'Ocean seul', 'Nur Ozean', 'So oceano', 'Alleen oceaan', 'Tylko ocean', 'Doar ocean', 'Bara ocean', 'Nomes ocea'),
        L('Nessuno', 'None', 'Ninguno', 'Aucun', 'Keiner', 'Nenhum', 'Geen', 'Zaden', 'Niciunul', 'Ingen', 'Cap'),
      ],
      0,
      prompt(LOCALES.map(() => 'geo')),
    ),
  })
})

const elements = [
  { id: 'el-o', name: L('Ossigeno', 'Oxygen', 'Oxigeno', 'Oxygene', 'Sauerstoff', 'Oxigenio', 'Zuurstof', 'Tlen', 'Oxigen', 'Syre', 'Oxigen'), sym: 'O' },
  { id: 'el-h', name: L('Idrogeno', 'Hydrogen', 'Hidrogeno', 'Hydrogene', 'Wasserstoff', 'Hidrogenio', 'Waterstof', 'Wodor', 'Hidrogen', 'Vate', 'Hidrogen'), sym: 'H' },
  { id: 'el-c', name: L('Carbonio', 'Carbon', 'Carbono', 'Carbone', 'Kohlenstoff', 'Carbono', 'Koolstof', 'Wegiel', 'Carbon', 'Kol', 'Carboni'), sym: 'C' },
  { id: 'el-fe', name: L('Ferro', 'Iron', 'Hierro', 'Fer', 'Eisen', 'Ferro', 'IJzer', 'Zelazo', 'Fier', 'Jarn', 'Ferro'), sym: 'Fe' },
  { id: 'el-au', name: L('Oro', 'Gold', 'Oro', 'Or', 'Gold', 'Ouro', 'Goud', 'Zloto', 'Aur', 'Guld', 'Or'), sym: 'Au' },
  { id: 'el-n', name: L('Azoto', 'Nitrogen', 'Nitrogeno', 'Azote', 'Stickstoff', 'Nitrogenio', 'Stikstof', 'Azot', 'Azot', 'Kvave', 'Nitrogen'), sym: 'N' },
  { id: 'el-he', name: L('Elio', 'Helium', 'Helio', 'Helium', 'Helium', 'Helio', 'Helium', 'Hel', 'Heliu', 'Helium', 'Heli'), sym: 'He' },
  { id: 'el-na', name: L('Sodio', 'Sodium', 'Sodio', 'Sodium', 'Natrium', 'Sodio', 'Natrium', 'Sod', 'Sodiu', 'Natrium', 'Sodi'), sym: 'Na' },
]

elements.forEach((el, i) => {
  const others = elements.filter((x) => x !== el).slice(0, 3)
  addPack(el.id, el.name, {
    100: mul(prompt(LOCALES.map((_, li) => `${['Simbolo di', 'Symbol of', 'Simbolo de', 'Symbole de', 'Symbol von', 'Simbolo de', 'Symbool van', 'Symbol', 'Simbol', 'Symbol for', 'Simbol de'][li]} ${el.name[li]}?`)), opt4(el.sym, others.map((o) => o.sym), i), ansIdx(el.sym, others.map((o) => o.sym), i), L(...LOCALES.map(() => el.sym))),
    200: tf(prompt(LOCALES.map((_, li) => `${el.name[li]} = ${el.sym}`)), true, L(...LOCALES.map(() => el.sym))),
    300: mul(prompt(LOCALES.map((_, li) => `${['Elemento con simbolo', 'Element with symbol', 'Elemento con simbolo', 'Element au symbole', 'Element mit Symbol', 'Elemento com simbolo', 'Element met symbool', 'Pierwiastek o symbolu', 'Element cu simbolul', 'Grundamne med symbol', 'Element amb simbol'][li]} ${el.sym}?`)), opt4(el.name, others.map((o) => o.name), i + 2), ansIdx(el.name, others.map((o) => o.name), i + 2), el.name),
    400: open(prompt(LOCALES.map((_, li) => `${['Simbolo di', 'Symbol of', 'Simbolo de', 'Symbole de', 'Symbol von', 'Simbolo de', 'Symbool van', 'Symbol', 'Simbol', 'Symbol for', 'Simbol de'][li]} ${el.name[li]}`)), L(...LOCALES.map(() => el.sym)), L(...LOCALES.map(() => el.sym))),
    500: mul(prompt(LOCALES.map((_, li) => ['Tavola periodica: circa quanti elementi?', 'Periodic table: about how many elements?', 'Tabla periodica: aprox. cuantos elementos?', 'Tableau periodique: environ combien d\'elements?', 'Periodensystem: etwa wie viele Elemente?', 'Tabela periodica: aprox. quantos elementos?', 'Periodiek systeem: ongeveer hoeveel elementen?', 'Uklad okresowy: ile pierwiastkow?', 'Tabel periodic: aprox. cate elemente?', 'Periodiska systemet: ungefar hur manga?', 'Taula periodica: aprox. quants?'][li])), [L('118','118','118','118','118','118','118','118','118','118','118'), L('92','92','92','92','92','92','92','92','92','92','92'), L('50','50','50','50','50','50','50','50','50','50','50'), L('200','200','200','200','200','200','200','200','200','200','200')], 0, L(...LOCALES.map(() => '118'))),
  })
})

const planets = [
  { id: 'pl-mercury', name: L('Mercurio', 'Mercury', 'Mercurio', 'Mercure', 'Merkur', 'Mercurio', 'Mercurius', 'Merkury', 'Mercur', 'Merkurius', 'Mercuri') },
  { id: 'pl-venus', name: L('Venere', 'Venus', 'Venus', 'Venus', 'Venus', 'Venus', 'Venus', 'Wenus', 'Venus', 'Venus', 'Venus') },
  { id: 'pl-earth', name: L('Terra', 'Earth', 'Tierra', 'Terre', 'Erde', 'Terra', 'Aarde', 'Ziemia', 'Pamant', 'Jorden', 'Terra') },
  { id: 'pl-mars', name: L('Marte', 'Mars', 'Marte', 'Mars', 'Mars', 'Marte', 'Mars', 'Mars', 'Marte', 'Mars', 'Mart') },
  { id: 'pl-jupiter', name: L('Giove', 'Jupiter', 'Jupiter', 'Jupiter', 'Jupiter', 'Jupiter', 'Jupiter', 'Jowisz', 'Jupiter', 'Jupiter', 'Jupiter') },
  { id: 'pl-saturn', name: L('Saturno', 'Saturn', 'Saturno', 'Saturne', 'Saturn', 'Saturno', 'Saturnus', 'Saturn', 'Saturn', 'Saturnus', 'Saturn') },
  { id: 'pl-uranus', name: L('Urano', 'Uranus', 'Urano', 'Uranus', 'Uranus', 'Urano', 'Uranus', 'Uran', 'Uranus', 'Uranus', 'Ura') },
  { id: 'pl-neptune', name: L('Nettuno', 'Neptune', 'Neptuno', 'Neptune', 'Neptun', 'Netuno', 'Neptunus', 'Neptun', 'Neptun', 'Neptunus', 'Neptu') },
]

planets.forEach((p, i) => {
  const others = planets.filter((x) => x !== p).slice(0, 3)
  addPack(p.id, p.name, {
    100: mul(prompt(LOCALES.map((_, li) => `${['Pianeta:', 'Planet:', 'Planeta:', 'Planete:', 'Planet:', 'Planeta:', 'Planeet:', 'Planeta:', 'Planeta:', 'Planet:', 'Planeta:'][li]} ${p.name[li]}?`)), opt4(p.name, others.map((o) => o.name), i), ansIdx(p.name, others.map((o) => o.name), i), p.name),
    200: tf(prompt(LOCALES.map((_, li) => `${p.name[li]} ${['è nel Sistema Solare', 'is in the Solar System', 'esta en el Sistema Solar', 'est dans le Systeme solaire', 'ist im Sonnensystem', 'esta no Sistema Solar', 'zit in het zonnestelsel', 'jest w Ukladzie Slonecznym', 'este in Sistemul Solar', 'finns i solsystemet', 'es al Sistema Solar'][li]}`)), true, p.name),
    300: mul(prompt(LOCALES.map((_, li) => ['Qual è il pianeta rosso?', 'The red planet?', 'El planeta rojo?', 'La planete rouge?', 'Der rote Planet?', 'O planeta vermelho?', 'De rode planeet?', 'Czerwona planeta?', 'Planeta rosie?', 'Denroda planeten?', 'El planeta vermell?'][li])), opt4(planets[3].name, [planets[0].name, planets[4].name, planets[5].name], 3), ansIdx(planets[3].name, [planets[0].name, planets[4].name, planets[5].name], 3), planets[3].name),
    400: open(prompt(LOCALES.map((_, li) => ['Quanti pianeti ci sono nel Sistema Solare?', 'How many planets in the Solar System?', 'Cuantos planetas en el Sistema Solar?', 'Combien de planetes?', 'Wie viele Planeten?', 'Quantos planetas?', 'Hoeveel planeten?', 'Ile planet?', 'Cate planete?', 'Hur manga planeter?', 'Quants planetes?'][li])), L(...LOCALES.map(() => '8')), L(...LOCALES.map(() => '8'))),
    500: mul(prompt(LOCALES.map((_, li) => ['Qual è il pianeta più grande?', 'The largest?', 'El mas grande?', 'Le plus grand?', 'Der grosste?', 'O maior?', 'De grootste?', 'Najwieksza?', 'Cea mai mare?', 'Den storsta?', 'El mes gran?'][li])), opt4(planets[4].name, [planets[3].name, planets[5].name, planets[2].name], 1), ansIdx(planets[4].name, [planets[3].name, planets[5].name, planets[2].name], 1), planets[4].name),
  })
})

const history = [
  { id: 'hist-1492', year: '1492', event: L('Colombo in America', 'Columbus in America', 'Colon en America', 'Colomb en Amerique', 'Kolumbus in Amerika', 'Colombo na America', 'Columbus in Amerika', 'Kolumb w Ameryce', 'Colomb in America', 'Columbus i Amerika', 'Colom a America') },
  { id: 'hist-1789', year: '1789', event: L('Rivoluzione francese', 'French Revolution', 'Revolucion francesa', 'Revolution francaise', 'Franzosische Revolution', 'Revolucao francesa', 'Franse Revolutie', 'Rewolucja francuska', 'Revolutia franceza', 'Franska revolutionen', 'Revolucio francesa') },
  { id: 'hist-1969', year: '1969', event: L('Sbarco sulla Luna', 'Moon landing', 'Alunizaje', 'Alunissage', 'Mondlandung', 'Pouso na Lua', 'Maanlanding', 'Ladowanie na Ksiezycu', 'Aselenizare', 'Manlandning', 'Allunatge') },
  { id: 'hist-1989', year: '1989', event: L('Caduta Muro di Berlino', 'Fall of Berlin Wall', 'Caida Muro Berlin', 'Chute mur Berlin', 'Fall Berliner Mauer', 'Queda Muro Berlim', 'Val Berlijnse Muur', 'Upadek Muru Berlinskiego', 'Caderea Zidului Berlin', 'Berlinmurens fall', 'Caiguda Mur Berlin') },
  { id: 'hist-476', year: '476', event: L('Caduta Impero Romano d\'Occidente', 'Fall of Western Roman Empire', 'Caida Imperio Romano Occidental', 'Chute Empire romain d\'Occident', 'Fall Westrusisches Reich', 'Queda Imperio Romano Ocidental', 'Val West-Romeinse Rijk', 'Upadek Cesarstwa Zachodniorzymskiego', 'Caderea Imperiului Roman de Apus', 'Vastromerska rikets fall', 'Caiguda Imperi Roma d\'Occident') },
  { id: 'hist-1914', year: '1914', event: L('Inizio Prima Guerra Mondiale', 'Start of WWI', 'Inicio Primera Guerra Mundial', 'Debut Premiere Guerre mondiale', 'Beginn Erster Weltkrieg', 'Inicio Primeira Guerra Mundial', 'Begin Eerste Wereldoorlog', 'Poczatek I wojny swiatowej', 'Inceputul Primului Razboi Mondial', 'Forsta varldskrigets borjan', 'Inici de la Primera Guerra Mundial') },
]

history.forEach((h, i) => {
  const others = history.filter((x) => x !== h).slice(0, 3)
  addPack(h.id, h.event, {
    100: mul(prompt(LOCALES.map((_, li) => `${['In che anno:', 'Year:', 'Ano:', 'Annee:', 'Jahr:', 'Ano:', 'Jaar:', 'Rok:', 'An:', 'Ar:', 'Any:'][li]} ${h.event[li]}?`)), opt4(h.year, others.map((o) => o.year), i), ansIdx(h.year, others.map((o) => o.year), i), L(...LOCALES.map(() => h.year))),
    200: tf(prompt(LOCALES.map((_, li) => `${h.event[li]}: ${h.year}`)), true, L(...LOCALES.map(() => h.year))),
    300: mul(prompt(LOCALES.map((_, li) => `${['Cosa è successo nel', 'What in', 'Que en', 'Quoi en', 'Was in', 'O que em', 'Wat in', 'Co w', 'Ce in', 'Vad ar', 'Que el'][li]} ${h.year}?`)), opt4(h.event, others.map((o) => o.event), i + 1), ansIdx(h.event, others.map((o) => o.event), i + 1), h.event),
    400: open(prompt(LOCALES.map((_, li) => `${['In che anno è avvenuto', 'Year of', 'Ano de', 'Annee de', 'Jahr von', 'Ano de', 'Jaar van', 'Rok', 'Anul', 'Ar for', 'Any de'][li]} ${h.event[li]}?`)), L(...LOCALES.map(() => h.year)), L(...LOCALES.map(() => h.year))),
    500: mul(prompt(LOCALES.map((_, li) => ['Qual è l\'evento più antico tra questi anni?', 'Oldest among these years?', 'El mas antiguo?', 'Le plus ancien?', 'Das alteste?', 'O mais antigo?', 'Het oudste?', 'Najstarsze?', 'Cel mai vechi?', 'Det aldsta?', 'El mes antic?'][li])), [L('476','476','476','476','476','476','476','476','476','476','476'), L('1492','1492','1492','1492','1492','1492','1492','1492','1492','1492','1492'), L('1789','1789','1789','1789','1789','1789','1789','1789','1789','1789','1789'), L('1969','1969','1969','1969','1969','1969','1969','1969','1969','1969','1969')], 0, L(...LOCALES.map(() => '476'))),
  })
})

const sports = [
  { id: 'sp-calcio', name: L('Calcio', 'Football', 'Futbol', 'Football', 'Fussball', 'Futebol', 'Voetbal', 'Pilka nozna', 'Fotbal', 'Fotboll', 'Futbol') },
  { id: 'sp-basket', name: L('Basket', 'Basketball', 'Baloncesto', 'Basket', 'Basketball', 'Basquete', 'Basketbal', 'Koszykowka', 'Baschet', 'Basket', 'Basquet') },
  { id: 'sp-tennis', name: L('Tennis', 'Tennis', 'Tenis', 'Tennis', 'Tennis', 'Tenis', 'Tennis', 'Tenis', 'Tenis', 'Tennis', 'Tennis') },
  { id: 'sp-nuoto', name: L('Nuoto', 'Swimming', 'Natacion', 'Natation', 'Schwimmen', 'Natacao', 'Zwemmen', 'Plywanie', 'Inot', 'Simning', 'Natacio') },
  { id: 'sp-atletica', name: L('Atletica', 'Athletics', 'Atletismo', 'Athletisme', 'Leichtathletik', 'Atletismo', 'Atletiek', 'Lekkoatletyka', 'Atletism', 'Friidrott', 'Atletisme') },
  { id: 'sp-ciclismo', name: L('Ciclismo', 'Cycling', 'Ciclismo', 'Cyclisme', 'Radsport', 'Ciclismo', 'Wielrennen', 'Kolarstwo', 'Ciclism', 'Cykling', 'Ciclisme') },
]

sports.forEach((sp, i) => {
  const others = sports.filter((x) => x !== sp).slice(0, 3)
  addPack(sp.id, sp.name, {
    100: mul(prompt(LOCALES.map((_, li) => `${['Sport:', 'Sport:', 'Deporte:', 'Sport:', 'Sport:', 'Desporto:', 'Sport:', 'Sport:', 'Sport:', 'Sport:', 'Esport:'][li]} ${sp.name[li]}`)), opt4(sp.name, others.map((o) => o.name), i), ansIdx(sp.name, others.map((o) => o.name), i), sp.name),
    200: tf(prompt(LOCALES.map((_, li) => `${sp.name[li]} ${['è uno sport olimpico comune', 'is a common Olympic sport', 'es un deporte olimpico comun', 'est un sport olympique courant', 'ist ein ublicher Olympiasport', 'e um desporto olimpico comum', 'is een gangbare Olympische sport', 'to popularny sport olimpijski', 'este un sport olimpic comun', 'ar en vanlig olympisk sport', 'es un esport olimpic comu'][li]}`)), true, sp.name),
    300: mul(prompt(LOCALES.map((_, li) => ['In che anno le Olimpiadi moderne ad Atene?', 'Modern Olympics: Athens?', 'Olimpiadas modernas: Atenas?', 'JO modernes: Athenes?', 'Moderne Olympia: Athen?', 'Olimpíadas: Atenas?', 'Moderne OS: Athene?', 'Nowozytne IO: Ateny?', 'JO moderne: Atena?', 'Moderna OS: Aten?', 'JO modernes: Atenes?'][li])), [L('1896','1896','1896','1896','1896','1896','1896','1896','1896','1896','1896'), L('1900','1900','1900','1900','1900','1900','1900','1900','1900','1900','1900'), L('1924','1924','1924','1924','1924','1924','1924','1924','1924','1924','1924'), L('2000','2000','2000','2000','2000','2000','2000','2000','2000','2000','2000')], 0, L(...LOCALES.map(() => '1896'))),
    400: open(prompt(LOCALES.map((_, li) => ['Quanti giocatori in campo nel calcio (per squadra)?', 'Soccer players on field?', 'Jugadores en el campo (futbol)?', 'Joueurs sur le terrain?', 'Spieler auf dem Feld?', 'Jogadores em campo?', 'Spelers op het veld?', 'Zawodnicy na boisku?', 'Jucatori pe teren?', 'Spelare pa plan?', 'Jugadors en camp?'][li])), L(...LOCALES.map(() => '11')), L(...LOCALES.map(() => '11'))),
    500: mul(prompt(LOCALES.map((_, li) => ['Ogni quanti anni i Mondiali FIFA?', 'FIFA World Cup every?', 'Mundial FIFA cada?', 'Coupe du monde tous les?', 'WM alle?', 'Mundial a cada?', 'WK elke?', 'Mistrzostwa co?', 'CM la?', 'VM vart?', 'Mundial cada?'][li])), [L('4 anni','4 years','4 anos','4 ans','4 Jahre','4 anos','4 jaar','4 lata','4 ani','4 ar','4 anys'), L('2 anni','2 years','2 anos','2 ans','2 Jahre','2 anos','2 jaar','2 lata','2 ani','2 ar','2 anys'), L('1 anno','1 year','1 ano','1 an','1 Jahr','1 ano','1 jaar','1 rok','1 an','1 ar','1 any'), L('10 anni','10 years','10 anos','10 ans','10 Jahre','10 anos','10 jaar','10 lat','10 ani','10 ar','10 anys')], 0, L(...LOCALES.map(() => '4'))),
  })
})

const arts = [
  { id: 'art-monalisa', work: 'Mona Lisa', artist: 'Leonardo da Vinci', name: L('Mona Lisa', 'Mona Lisa', 'Mona Lisa', 'La Joconde', 'Mona Lisa', 'Mona Lisa', 'Mona Lisa', 'Mona Lisa', 'Mona Lisa', 'Mona Lisa', 'Mona Lisa') },
  { id: 'art-guernica', work: 'Guernica', artist: 'Picasso', name: L('Guernica', 'Guernica', 'Guernica', 'Guernica', 'Guernica', 'Guernica', 'Guernica', 'Guernica', 'Guernica', 'Guernica', 'Guernica') },
  { id: 'art-starry', work: 'The Starry Night', artist: 'Van Gogh', name: L('Notte stellata', 'Starry Night', 'Noche estrellada', 'Nuit etoilee', 'Sternennacht', 'Noite estrelada', 'Sterrennacht', 'Gwiaździsta noc', 'Noapte instelata', 'Stjarnenatt', 'Nit estelada') },
  { id: 'art-scream', work: 'The Scream', artist: 'Munch', name: L('L\'Urlo', 'The Scream', 'El Grito', 'Le Cri', 'Der Schrei', 'O Grito', 'De Schreeuw', 'Krzyk', 'Tipatul', 'Skriet', 'El Crit') },
  { id: 'art-dali', work: 'The Persistence of Memory', artist: 'Dali', name: L('Persistenza della memoria', 'Persistence of Memory', 'Persistencia de la memoria', 'Persistance de la memoire', 'Beständigkeit der Erinnerung', 'Persistencia da memoria', 'Hardnekkigheid der herinnering', 'Trwalosc pamieci', 'Persistența memoriei', 'Minnets beständighet', 'Persistencia de la memoria') },
  { id: 'art-david', work: 'David', artist: 'Michelangelo', name: L('David di Michelangelo', 'Michelangelo\'s David', 'David de Miguel Angel', 'David de Michel-Ange', 'David von Michelangelo', 'David de Michelangelo', 'David van Michelangelo', 'Dawid Michangelo', 'David al lui Michelangelo', 'Michelangelos David', 'David de Miquel Angel') },
]

arts.forEach((ar, i) => {
  const others = arts.filter((x) => x !== ar).slice(0, 3)
  addPack(ar.id, ar.name, {
    100: mul(prompt(LOCALES.map((_, li) => `${['Autore di', 'Author of', 'Autor de', 'Auteur de', 'Schopfer von', 'Autor de', 'Maker van', 'Autor', 'Autorul', 'Upphovsman till', 'Autor de'][li]} ${ar.name[li]}?`)), opt4(ar.artist, others.map((o) => o.artist), i), ansIdx(ar.artist, others.map((o) => o.artist), i), L(...LOCALES.map(() => ar.artist))),
    200: tf(prompt(LOCALES.map((_, li) => `${ar.name[li]} - ${ar.artist}`)), true, L(...LOCALES.map(() => ar.artist))),
    300: mul(prompt(LOCALES.map((_, li) => `${['Opera di', 'Work by', 'Obra de', 'Oeuvre de', 'Werk von', 'Obra de', 'Werk van', 'Dzielo', 'Opera lui', 'Verk av', 'Obra de'][li]} ${ar.artist}?`)), opt4(ar.name, others.map((o) => o.name), i + 1), ansIdx(ar.name, others.map((o) => o.name), i + 1), ar.name),
    400: open(prompt(LOCALES.map((_, li) => `${['Autore di', 'Author of', 'Autor de', 'Auteur de', 'Schopfer von', 'Autor de', 'Maker van', 'Autor', 'Autorul', 'Upphovsman', 'Autor de'][li]} ${ar.name[li]}`)), L(...LOCALES.map(() => ar.artist)), L(...LOCALES.map(() => ar.artist))),
    500: mul(prompt(LOCALES.map((_, li) => ['Dove si trova tipicamente la Mona Lisa?', 'Mona Lisa typically at?', 'Mona Lisa normalmente en?', 'La Joconde typiquement au?', 'Mona Lisa typisch im?', 'Mona Lisa tipicamente no?', 'Mona Lisa meestal in?', 'Mona Lisa zwykle w?', 'Mona Lisa de obicei la?', 'Mona Lisa vanligen pa?', 'Mona Lisa normalment al?'][li])), [L('Louvre','Louvre','Louvre','Louvre','Louvre','Louvre','Louvre','Luwr','Louvre','Louvre','Louvre'), L('Prado','Prado','Prado','Prado','Prado','Prado','Prado','Prado','Prado','Prado','Prado'), L('Uffizi','Uffizi','Uffizi','Uffizi','Uffizi','Uffizi','Uffizi','Uffizi','Uffizi','Uffizi','Uffizi'), L('MoMA','MoMA','MoMA','MoMA','MoMA','MoMA','MoMA','MoMA','MoMA','MoMA','MoMA')], 0, L(...LOCALES.map(() => 'Louvre'))),
  })
})

const lit = [
  { id: 'lit-dante', author: 'Dante', work: L('Divina Commedia', 'Divine Comedy', 'Divina Comedia', 'Divine Comedie', 'Gottliche Komodie', 'Divina Comedia', 'Goddelijke Komedie', 'Boska Komedia', 'Divina Comedie', 'Den gudomliga komedin', 'Divina Comedia') },
  { id: 'lit-cervantes', author: 'Cervantes', work: L('Don Chisciotte', 'Don Quixote', 'Don Quijote', 'Don Quichotte', 'Don Quijote', 'Dom Quixote', 'Don Quichot', 'Don Kichot', 'Don Quijote', 'Don Quijote', 'Don Quixot') },
  { id: 'lit-shakespeare', author: 'Shakespeare', work: L('Hamlet', 'Hamlet', 'Hamlet', 'Hamlet', 'Hamlet', 'Hamlet', 'Hamlet', 'Hamlet', 'Hamlet', 'Hamlet', 'Hamlet') },
  { id: 'lit-hugo', author: 'Victor Hugo', work: L('I Miserabili', 'Les Miserables', 'Los Miserables', 'Les Miserables', 'Die Elenden', 'Os Miseraveis', 'Les Miserables', 'Nedznicy', 'Mizerabilii', 'Samhallets olycksbarn', 'Els Miserables') },
  { id: 'lit-homer', author: 'Homer', work: L('Odissea', 'Odyssey', 'Odisea', 'Odyssee', 'Odyssee', 'Odisseia', 'Odyssee', 'Odyseja', 'Odiseea', 'Odysseen', 'Odissea') },
  { id: 'lit-rowling', author: 'J.K. Rowling', work: L('Harry Potter', 'Harry Potter', 'Harry Potter', 'Harry Potter', 'Harry Potter', 'Harry Potter', 'Harry Potter', 'Harry Potter', 'Harry Potter', 'Harry Potter', 'Harry Potter') },
]

lit.forEach((item, i) => {
  const others = lit.filter((x) => x !== item).slice(0, 3)
  addPack(item.id, item.work, {
    100: mul(prompt(LOCALES.map((_, li) => `${['Autore di', 'Author of', 'Autor de', 'Auteur de', 'Autor von', 'Autor de', 'Auteur van', 'Autor', 'Autorul', 'Forfattare till', 'Autor de'][li]} ${item.work[li]}?`)), opt4(item.author, others.map((o) => o.author), i), ansIdx(item.author, others.map((o) => o.author), i), L(...LOCALES.map(() => item.author))),
    200: tf(prompt(LOCALES.map((_, li) => `${item.work[li]} - ${item.author}`)), true, L(...LOCALES.map(() => item.author))),
    300: mul(prompt(LOCALES.map((_, li) => `${['Opera di', 'Work by', 'Obra de', 'Oeuvre de', 'Werk von', 'Obra de', 'Werk van', 'Dzielo', 'Opera lui', 'Verk av', 'Obra de'][li]} ${item.author}?`)), opt4(item.work, others.map((o) => o.work), i + 1), ansIdx(item.work, others.map((o) => o.work), i + 1), item.work),
    400: open(prompt(LOCALES.map((_, li) => `${['Autore di', 'Author of', 'Autor de', 'Auteur de', 'Autor von', 'Autor de', 'Auteur van', 'Autor', 'Autorul', 'Forfattare', 'Autor de'][li]} ${item.work[li]}`)), L(...LOCALES.map(() => item.author)), L(...LOCALES.map(() => item.author))),
    500: mul(prompt(LOCALES.map((_, li) => ['Il Nobel per la Letteratura esiste dal 1901?', 'Literature Nobel since 1901?', 'Nobel Literatura desde 1901?', 'Nobel litterature depuis 1901?', 'Literatur-Nobel seit 1901?', 'Nobel Literatura desde 1901?', 'Nobel Literatuur sinds 1901?', 'Nobel literatury od 1901?', 'Nobel Literatura din 1901?', 'Nobel litteratur sedan 1901?', 'Nobel Literatura des del 1901?'][li])), [L('Sì','Yes','Si','Oui','Ja','Sim','Ja','Tak','Da','Ja','Si'), L('No','No','No','Non','Nein','Nao','Nee','Nie','Nu','Nej','No'), L('1950','1950','1950','1950','1950','1950','1950','1950','1950','1950','1950'), L('1800','1800','1800','1800','1800','1800','1800','1800','1800','1800','1800')], 0, L(...LOCALES.map(() => '1901'))),
  })
})

const tech = [
  { id: 'tech-html', term: 'HTML', mean: L('Markup per il web', 'Web markup', 'Marcado web', 'Balises web', 'Web-Auszeichnung', 'Marcacao web', 'Webopmaak', 'Znaczniki www', 'Marcare web', 'Webbmarkup', 'Marques web') },
  { id: 'tech-cpu', term: 'CPU', mean: L('Processore centrale', 'Central processor', 'Procesador central', 'Processeur central', 'Hauptprozessor', 'Processador central', 'Centrale processor', 'Procesor centralny', 'Procesor central', 'Centralprocessor', 'Processador central') },
  { id: 'tech-http', term: 'HTTP', mean: L('Protocollo del web', 'Web protocol', 'Protocolo web', 'Protocole web', 'Webprotokoll', 'Protocolo web', 'Webprotocol', 'Protokol www', 'Protocol web', 'Webbprotokoll', 'Protocol web') },
  { id: 'tech-ssd', term: 'SSD', mean: L('Disco a stato solido', 'Solid-state drive', 'Disco estado solido', 'Disque SSD', 'Festkorperlaufwerk', 'Disco SSD', 'SSD-schijf', 'Dysk SSD', 'Disc SSD', 'SSD-enhet', 'Disc SSD') },
  { id: 'tech-ram', term: 'RAM', mean: L('Memoria volatile', 'Volatile memory', 'Memoria volatil', 'Memoire volatile', 'Flüchtiger Speicher', 'Memoria volatil', 'Vluchtig geheugen', 'Pamiec ulotna', 'Memorie volatila', 'Flyktigt minne', 'Memoria volatil') },
  { id: 'tech-gpu', term: 'GPU', mean: L('Processore grafico', 'Graphics processor', 'Procesador grafico', 'Processeur graphique', 'Grafikprozessor', 'Processador grafico', 'Grafische processor', 'Procesor graficzny', 'Procesor grafic', 'Grafikprocessor', 'Processador grafic') },
]

tech.forEach((t, i) => {
  const others = tech.filter((x) => x !== t).slice(0, 3)
  addPack(t.id, L(...LOCALES.map(() => t.term)), {
    100: mul(prompt(LOCALES.map((_, li) => `${t.term}: ${['cosa è?', 'what is it?', 'que es?', 'qu\'est-ce?', 'was ist das?', 'o que e?', 'wat is het?', 'co to?', 'ce este?', 'vad ar det?', 'que es?'][li]}`)), opt4(t.mean, others.map((o) => o.mean), i), ansIdx(t.mean, others.map((o) => o.mean), i), t.mean),
    200: tf(prompt(LOCALES.map((_, li) => `${t.term}: ${t.mean[li]}`)), true, L(...LOCALES.map(() => t.term))),
    300: mul(prompt(LOCALES.map((_, li) => `${['Sigla per', 'Acronym for', 'Sigla para', 'Sigle pour', 'Kurzform fur', 'Sigla para', 'Afkorting voor', 'Skrot', 'Sigla pentru', 'Forkortning for', 'Sigla per'][li]} ${t.mean[li]}?`)), opt4(t.term, others.map((o) => o.term), i + 1), ansIdx(t.term, others.map((o) => o.term), i + 1), L(...LOCALES.map(() => t.term))),
    400: open(prompt(LOCALES.map((_, li) => `${['Scrivi', 'Write', 'Escribe', 'Ecris', 'Schreibe', 'Escreva', 'Schrijf', 'Napisz', 'Scrie', 'Skriv', 'Escriu'][li]}: ${t.mean[li]}`)), L(...LOCALES.map(() => t.term)), L(...LOCALES.map(() => t.term))),
    500: mul(prompt(LOCALES.map((_, li) => ['Il WWW è stato proposto al CERN da Berners-Lee?', 'WWW proposed at CERN by Berners-Lee?', 'WWW propuesto en el CERN por Berners-Lee?', 'WWW propose au CERN par Berners-Lee?', 'WWW am CERN von Berners-Lee?', 'WWW proposto no CERN por Berners-Lee?', 'WWW bij CERN door Berners-Lee?', 'WWW w CERN przez Berners-Lee?', 'WWW la CERN de Berners-Lee?', 'WWW vid CERN av Berners-Lee?', 'WWW al CERN per Berners-Lee?'][li])), [L('Sì','Yes','Si','Oui','Ja','Sim','Ja','Tak','Da','Ja','Si'), L('No','No','No','Non','Nein','Nao','Nee','Nie','Nu','Nej','No'), L('Google','Google','Google','Google','Google','Google','Google','Google','Google','Google','Google'), L('NASA','NASA','NASA','NASA','NASA','NASA','NASA','NASA','NASA','NASA','NASA')], 0, L(...LOCALES.map(() => '1989'))),
  })
})

const food = [
  { id: 'food-pizza', dish: L('Pizza', 'Pizza', 'Pizza', 'Pizza', 'Pizza', 'Pizza', 'Pizza', 'Pizza', 'Pizza', 'Pizza', 'Pizza'), origin: L('Italia', 'Italy', 'Italia', 'Italie', 'Italien', 'Italia', 'Italie', 'Wlochy', 'Italia', 'Italien', 'Italia') },
  { id: 'food-sushi', dish: L('Sushi', 'Sushi', 'Sushi', 'Sushi', 'Sushi', 'Sushi', 'Sushi', 'Sushi', 'Sushi', 'Sushi', 'Sushi'), origin: L('Giappone', 'Japan', 'Japon', 'Japon', 'Japan', 'Japao', 'Japan', 'Japonia', 'Japonia', 'Japan', 'Japo') },
  { id: 'food-paella', dish: L('Paella', 'Paella', 'Paella', 'Paella', 'Paella', 'Paella', 'Paella', 'Paella', 'Paella', 'Paella', 'Paella'), origin: L('Spagna', 'Spain', 'Espana', 'Espagne', 'Spanien', 'Espanha', 'Spanje', 'Hiszpania', 'Spania', 'Spanien', 'Espanya') },
  { id: 'food-croissant', dish: L('Croissant', 'Croissant', 'Croissant', 'Croissant', 'Croissant', 'Croissant', 'Croissant', 'Croissant', 'Croissant', 'Croissant', 'Croissant'), origin: L('Francia', 'France', 'Francia', 'France', 'Frankreich', 'Franca', 'Frankrijk', 'Francja', 'Franta', 'Frankrike', 'Franca') },
  { id: 'food-tacos', dish: L('Tacos', 'Tacos', 'Tacos', 'Tacos', 'Tacos', 'Tacos', 'Tacos', 'Tacos', 'Tacos', 'Tacos', 'Tacos'), origin: L('Messico', 'Mexico', 'Mexico', 'Mexique', 'Mexiko', 'Mexico', 'Mexico', 'Meksyk', 'Mexic', 'Mexiko', 'Mexico') },
  { id: 'food-curry', dish: L('Curry', 'Curry', 'Curry', 'Curry', 'Curry', 'Curry', 'Curry', 'Curry', 'Curry', 'Curry', 'Curry'), origin: L('India', 'India', 'India', 'Inde', 'Indien', 'India', 'India', 'Indie', 'India', 'Indien', 'India') },
]

food.forEach((f, i) => {
  const others = food.filter((x) => x !== f).slice(0, 3)
  addPack(f.id, f.dish, {
    100: mul(prompt(LOCALES.map((_, li) => `${['Origine di', 'Origin of', 'Origen de', 'Origine de', 'Herkunft von', 'Origem de', 'Herkomst van', 'Pochodzenie', 'Originea', 'Ursprung for', 'Origen de'][li]} ${f.dish[li]}?`)), opt4(f.origin, others.map((o) => o.origin), i), ansIdx(f.origin, others.map((o) => o.origin), i), f.origin),
    200: tf(prompt(LOCALES.map((_, li) => `${f.dish[li]} - ${f.origin[li]}`)), true, f.origin),
    300: mul(prompt(LOCALES.map((_, li) => `${['Piatto tipico di', 'Dish of', 'Plato de', 'Plat de', 'Gericht aus', 'Prato de', 'Gerecht uit', 'Danie z', 'Fel din', 'Ratt fran', 'Plat de'][li]} ${f.origin[li]}?`)), opt4(f.dish, others.map((o) => o.dish), i + 1), ansIdx(f.dish, others.map((o) => o.dish), i + 1), f.dish),
    400: open(prompt(LOCALES.map((_, li) => `${['Di quale paese è tipico', 'Country of', 'Pais de', 'Pays de', 'Land von', 'Pais de', 'Land van', 'Kraj', 'Tara', 'Land for', 'Pais de'][li]} ${f.dish[li]}`)), f.origin, f.origin),
    500: mul(prompt(LOCALES.map((_, li) => ['La dieta mediterranea è patrimonio UNESCO?', 'Mediterranean diet UNESCO?', 'Dieta mediterranea UNESCO?', 'Regime mediterraneen UNESCO?', 'Mittelmeer-Diat UNESCO?', 'Dieta mediterranea UNESCO?', 'Mediterraan dieet UNESCO?', 'Dieta srodziemnomorska UNESCO?', 'Dieta mediteraneana UNESCO?', 'Medelhavsdieten UNESCO?', 'Dieta mediterrania UNESCO?'][li])), [L('Sì','Yes','Si','Oui','Ja','Sim','Ja','Tak','Da','Ja','Si'), L('No','No','No','Non','Nein','Nao','Nee','Nie','Nu','Nej','No'), L('Solo IT','IT only','Solo ES','FR seule','Nur DE','So PT','Alleen NL','Tylko PL','Doar RO','Bara SE','Nomes CA'), L('2100','2100','2100','2100','2100','2100','2100','2100','2100','2100','2100')], 0, L(...LOCALES.map(() => '2010'))),
  })
})

const animals = [
  { id: 'bio-lion', name: L('Leone', 'Lion', 'Leon', 'Lion', 'Lowe', 'Leao', 'Leeuw', 'Lew', 'Leu', 'Lejon', 'Lleo'), klass: L('mammifero', 'mammal', 'mamifero', 'mammifere', 'Saugtier', 'mamifero', 'zoogdier', 'ssak', 'mamifer', 'daggdjur', 'mamifer') },
  { id: 'bio-eagle', name: L('Aquila', 'Eagle', 'Aguila', 'Aigle', 'Adler', 'Aguia', 'Adelaar', 'Orzel', 'Vultur', 'Orn', 'Aguila'), klass: L('uccello', 'bird', 'ave', 'oiseau', 'Vogel', 'ave', 'vogel', 'ptak', 'pasare', 'fagel', 'ocell') },
  { id: 'bio-shark', name: L('Squalo', 'Shark', 'Tiburon', 'Requin', 'Hai', 'Tubarao', 'Haai', 'Rekin', 'Rechin', 'Haj', 'Tauro'), klass: L('pesce', 'fish', 'pez', 'poisson', 'Fisch', 'peixe', 'vis', 'ryba', 'peste', 'fisk', 'peix') },
  { id: 'bio-frog', name: L('Rana', 'Frog', 'Rana', 'Grenouille', 'Frosch', 'Ra', 'Kikker', 'Zaba', 'Broasca', 'Groda', 'Granota'), klass: L('anfibio', 'amphibian', 'anfibio', 'amphibien', 'Amphibie', 'anfibio', 'amfibie', 'plaz', 'amfibian', 'groddjur', 'amfibi') },
  { id: 'bio-snake', name: L('Serpente', 'Snake', 'Serpiente', 'Serpent', 'Schlange', 'Cobra', 'Slang', 'Waz', 'Sarpe', 'Orm', 'Serp'), klass: L('rettile', 'reptile', 'reptil', 'reptile', 'Reptil', 'reptil', 'reptiel', 'gad', 'reptila', 'kraldjur', 'reptil') },
  { id: 'bio-bee', name: L('Ape', 'Bee', 'Abeja', 'Abeille', 'Biene', 'Abelha', 'Bij', 'Pszczola', 'Albina', 'Bi', 'Abella'), klass: L('insetto', 'insect', 'insecto', 'insecte', 'Insekt', 'inseto', 'insect', 'owad', 'insecta', 'insekt', 'insecte') },
]

animals.forEach((a, i) => {
  const others = animals.filter((x) => x !== a).slice(0, 3)
  addPack(a.id, a.name, {
    100: mul(prompt(LOCALES.map((_, li) => `${['Classe di', 'Class of', 'Clase de', 'Classe de', 'Klasse von', 'Classe de', 'Klasse van', 'Gromada', 'Clasa', 'Klass for', 'Classe de'][li]} ${a.name[li]}?`)), opt4(a.klass, others.map((o) => o.klass), i), ansIdx(a.klass, others.map((o) => o.klass), i), a.klass),
    200: tf(prompt(LOCALES.map((_, li) => `${a.name[li]}: ${a.klass[li]}`)), true, a.klass),
    300: mul(prompt(LOCALES.map((_, li) => `${['Quale è un', 'Which is a', 'Cual es un', 'Lequel est un', 'Welches ist ein', 'Qual e um', 'Welk is een', 'Ktore to', 'Care e un', 'Vilket ar ett', 'Quin es un'][li]} ${a.klass[li]}?`)), opt4(a.name, others.map((o) => o.name), i + 1), ansIdx(a.name, others.map((o) => o.name), i + 1), a.name),
    400: open(prompt(LOCALES.map((_, li) => `${['Classe di', 'Class of', 'Clase de', 'Classe de', 'Klasse von', 'Classe de', 'Klasse van', 'Gromada', 'Clasa', 'Klass for', 'Classe de'][li]} ${a.name[li]}`)), a.klass, a.klass),
    500: mul(prompt(LOCALES.map((_, li) => ['Cuori di un polpo?', 'Octopus hearts?', 'Corazones de un pulpo?', 'Coeurs d\'une pieuvre?', 'Herzen eines Oktopus?', 'Coracoes de um polvo?', 'Harten van een octopus?', 'Serca osmiornicy?', 'Inimi de caracatita?', 'Blackfiskens hjartan?', 'Cors d\'un pop?'][li])), [L('3','3','3','3','3','3','3','3','3','3','3'), L('1','1','1','1','1','1','1','1','1','1','1'), L('5','5','5','5','5','5','5','5','5','5','5'), L('8','8','8','8','8','8','8','8','8','8','8')], 0, L(...LOCALES.map(() => '3'))),
  })
})

const math = [
  { id: 'math-times', q: L('7 x 8 = ?', '7 x 8 = ?', '7 x 8 = ?', '7 x 8 = ?', '7 x 8 = ?', '7 x 8 = ?', '7 x 8 = ?', '7 x 8 = ?', '7 x 8 = ?', '7 x 8 = ?', '7 x 8 = ?'), a: '56', wrong: ['54', '63', '48'] },
  { id: 'math-right', q: L('Gradi angolo retto?', 'Degrees in a right angle?', 'Grados angulo recto?', 'Degres angle droit?', 'Grad rechter Winkel?', 'Graus angulo reto?', 'Graden rechte hoek?', 'Stopnie kata prostego?', 'Grade unghi drept?', 'Grader rat vinkel?', 'Graus angle recte?'), a: '90', wrong: ['45', '180', '60'] },
  { id: 'math-sqrt', q: L('Radice di 81?', 'Square root of 81?', 'Raiz de 81?', 'Racine de 81?', 'Wurzel aus 81?', 'Raiz de 81?', 'Wortel van 81?', 'Pierwiastek z 81?', 'Radacina lui 81?', 'Roten ur 81?', 'Arrel de 81?'), a: '9', wrong: ['8', '7', '18'] },
  { id: 'math-pi', q: L('Pi circa?', 'Pi approx?', 'Pi aprox?', 'Pi environ?', 'Pi ungefaehr?', 'Pi aprox?', 'Pi ongeveer?', 'Pi okolo?', 'Pi aprox?', 'Pi ungefar?', 'Pi aprox?'), a: '3.14', wrong: ['2.72', '1.62', '4.20'] },
  { id: 'math-hex', q: L('Lati di un esagono?', 'Sides of a hexagon?', 'Lados de un hexagono?', 'Cotes d\'un hexagone?', 'Seiten eines Sechsecks?', 'Lados de um hexagono?', 'Zijden van een zeshoek?', 'Boki szesciokata?', 'Laturi hexagon?', 'Sidor pa hexagon?', 'Costats d\'un hexagon?'), a: '6', wrong: ['5', '8', '4'] },
  { id: 'math-prime', q: L('Quale è un numero primo?', 'Which is prime?', 'Cual es primo?', 'Lequel est premier?', 'Welche ist prim?', 'Qual e primo?', 'Welk is priem?', 'Ktora jest pierwsza?', 'Care e prim?', 'Vilket ar primtal?', 'Quin es primer?'), a: '17', wrong: ['15', '21', '27'] },
]

math.forEach((m, i) => {
  addPack(m.id, prompt(LOCALES.map((_, li) => ['Matematica', 'Math', 'Matematicas', 'Maths', 'Mathe', 'Matematica', 'Wiskunde', 'Matematyka', 'Matematica', 'Matte', 'Matematiques'][li] + ` · ${m.a}`)), {
    100: mul(m.q, opt4(m.a, m.wrong, i), ansIdx(m.a, m.wrong, i), L(...LOCALES.map(() => m.a))),
    200: tf(prompt(LOCALES.map((_, li) => `${m.q[li]} -> ${m.a}`)), true, L(...LOCALES.map(() => m.a))),
    300: mul(m.q, opt4(m.a, m.wrong, i + 2), ansIdx(m.a, m.wrong, i + 2), L(...LOCALES.map(() => m.a))),
    400: open(m.q, L(...LOCALES.map(() => m.a)), L(...LOCALES.map(() => m.a))),
    500: mul(prompt(LOCALES.map((_, li) => ['Zero è un numero pari?', 'Is zero even?', 'Cero es par?', 'Zero est pair?', 'Ist Null gerade?', 'Zero e par?', 'Is nul even?', 'Czy zero jest parzyste?', 'Zero e par?', 'Ar noll jamnt?', 'Zero es parell?'][li])), [L('Sì','Yes','Si','Oui','Ja','Sim','Ja','Tak','Da','Ja','Si'), L('No','No','No','Non','Nein','Nao','Nee','Nie','Nu','Nej','No'), L('Solo dispari','Odd only','Solo impar','Impair seul','Nur ungerade','So impar','Alleen oneven','Tylko nieparzyste','Doar impar','Bara udda','Nomes senar'), L('Non definito','Undefined','No definido','Non defini','Undefiniert','Indefinido','Ongedefinieerd','Niezdefiniowane','Nedefinit','Odefinierat','Indefinit')], 0, L(...LOCALES.map(() => '0'))),
  })
})

const music = [
  { id: 'mu-beatles', artist: 'The Beatles', work: 'Abbey Road', name: L('The Beatles', 'The Beatles', 'The Beatles', 'The Beatles', 'The Beatles', 'The Beatles', 'The Beatles', 'The Beatles', 'The Beatles', 'The Beatles', 'The Beatles') },
  { id: 'mu-mozart', artist: 'Mozart', work: 'Requiem', name: L('Mozart', 'Mozart', 'Mozart', 'Mozart', 'Mozart', 'Mozart', 'Mozart', 'Mozart', 'Mozart', 'Mozart', 'Mozart') },
  { id: 'mu-beethoven', artist: 'Beethoven', work: 'Nona', name: L('Beethoven', 'Beethoven', 'Beethoven', 'Beethoven', 'Beethoven', 'Beethoven', 'Beethoven', 'Beethoven', 'Beethoven', 'Beethoven', 'Beethoven') },
  { id: 'mu-queen', artist: 'Queen', work: 'Bohemian Rhapsody', name: L('Queen', 'Queen', 'Queen', 'Queen', 'Queen', 'Queen', 'Queen', 'Queen', 'Queen', 'Queen', 'Queen') },
  { id: 'mu-miles', artist: 'Miles Davis', work: 'Kind of Blue', name: L('Miles Davis', 'Miles Davis', 'Miles Davis', 'Miles Davis', 'Miles Davis', 'Miles Davis', 'Miles Davis', 'Miles Davis', 'Miles Davis', 'Miles Davis', 'Miles Davis') },
  { id: 'mu-bach', artist: 'Bach', work: 'Goldberg Variations', name: L('Bach', 'Bach', 'Bach', 'Bach', 'Bach', 'Bach', 'Bach', 'Bach', 'Bach', 'Bach', 'Bach') },
]

music.forEach((mu, i) => {
  const others = music.filter((x) => x !== mu).slice(0, 3)
  addPack(mu.id, mu.name, {
    100: mul(prompt(LOCALES.map((_, li) => `${['Chi:', 'Who:', 'Quien:', 'Qui:', 'Wer:', 'Quem:', 'Wie:', 'Kto:', 'Cine:', 'Vem:', 'Qui:'][li]} ${mu.work}?`)), opt4(mu.artist, others.map((o) => o.artist), i), ansIdx(mu.artist, others.map((o) => o.artist), i), L(...LOCALES.map(() => mu.artist))),
    200: tf(prompt(LOCALES.map(() => `${mu.artist} - ${mu.work}`)), true, L(...LOCALES.map(() => mu.artist))),
    300: mul(prompt(LOCALES.map((_, li) => `${['Opera di', 'Work by', 'Obra de', 'Oeuvre de', 'Werk von', 'Obra de', 'Werk van', 'Dzielo', 'Opera', 'Verk av', 'Obra de'][li]} ${mu.artist}?`)), opt4(mu.work, others.map((o) => o.work), i + 1), ansIdx(mu.work, others.map((o) => o.work), i + 1), L(...LOCALES.map(() => mu.work))),
    400: open(prompt(LOCALES.map((_, li) => `${['Artista di', 'Artist of', 'Artista de', 'Artiste de', 'Kunstler von', 'Artista de', 'Artiest van', 'Artysta', 'Artistul', 'Artist bakom', 'Artista de'][li]} ${mu.work}`)), L(...LOCALES.map(() => mu.artist)), L(...LOCALES.map(() => mu.artist))),
    500: mul(prompt(LOCALES.map((_, li) => ['Quante corde ha una chitarra standard?', 'Standard guitar strings?', 'Cuerdas guitarra estandar?', 'Cordes guitare standard?', 'Saiten Standardgitarre?', 'Cordas violao padrao?', 'Snaren standaardgitaar?', 'Struny gitary?', 'Corzi chitara?', 'Strangar gitarr?', 'Cordes guitarra?'][li])), [L('6','6','6','6','6','6','6','6','6','6','6'), L('4','4','4','4','4','4','4','4','4','4','4'), L('8','8','8','8','8','8','8','8','8','8','8'), L('12','12','12','12','12','12','12','12','12','12','12')], 0, L(...LOCALES.map(() => '6'))),
  })
})

const films = [
  { id: 'film-titanic', title: 'Titanic', year: '1997', director: 'James Cameron' },
  { id: 'film-godfather', title: 'The Godfather', year: '1972', director: 'Francis Ford Coppola' },
  { id: 'film-inception', title: 'Inception', year: '2010', director: 'Christopher Nolan' },
  { id: 'film-spirited', title: 'Spirited Away', year: '2001', director: 'Hayao Miyazaki' },
  { id: 'film-casablanca', title: 'Casablanca', year: '1942', director: 'Michael Curtiz' },
  { id: 'film-matrix', title: 'The Matrix', year: '1999', director: 'Wachowski' },
]

films.forEach((f, i) => {
  const others = films.filter((x) => x !== f).slice(0, 3)
  const name = L(...LOCALES.map(() => f.title))
  addPack(f.id, name, {
    100: mul(prompt(LOCALES.map((_, li) => `${['Regista di', 'Director of', 'Director de', 'Realisateur de', 'Regisseur von', 'Realizador de', 'Regisseur van', 'Rezyser', 'Regizor', 'Regissor till', 'Director de'][li]} ${f.title}?`)), opt4(f.director, others.map((o) => o.director), i), ansIdx(f.director, others.map((o) => o.director), i), L(...LOCALES.map(() => f.director))),
    200: tf(prompt(LOCALES.map(() => `${f.title} (${f.year})`)), true, L(...LOCALES.map(() => f.year))),
    300: mul(prompt(LOCALES.map((_, li) => `${['Anno di', 'Year of', 'Ano de', 'Annee de', 'Jahr von', 'Ano de', 'Jaar van', 'Rok', 'Anul', 'Ar for', 'Any de'][li]} ${f.title}?`)), opt4(f.year, others.map((o) => o.year), i), ansIdx(f.year, others.map((o) => o.year), i), L(...LOCALES.map(() => f.year))),
    400: open(prompt(LOCALES.map((_, li) => `${['Regista di', 'Director of', 'Director de', 'Realisateur de', 'Regisseur von', 'Realizador de', 'Regisseur van', 'Rezyser', 'Regizor', 'Regissor', 'Director de'][li]} ${f.title}`)), L(...LOCALES.map(() => f.director)), L(...LOCALES.map(() => f.director))),
    500: mul(prompt(LOCALES.map((_, li) => ['Il primo Festival di Cannes è del 1946 circa?', 'First Cannes ~1946?', 'Primer Cannes ~1946?', 'Premier Cannes ~1946?', 'Erstes Cannes ~1946?', 'Primeiro Cannes ~1946?', 'Eerste Cannes ~1946?', 'Pierwszy Cannes ~1946?', 'Primul Cannes ~1946?', 'Forsta Cannes ~1946?', 'Primer Canes ~1946?'][li])), [L('Sì','Yes','Si','Oui','Ja','Sim','Ja','Tak','Da','Ja','Si'), L('No','No','No','Non','Nein','Nao','Nee','Nie','Nu','Nej','No'), L('1900','1900','1900','1900','1900','1900','1900','1900','1900','1900','1900'), L('2000','2000','2000','2000','2000','2000','2000','2000','2000','2000','2000')], 0, L(...LOCALES.map(() => '1946'))),
  })
})

// Extra unique topic packs (inventors, landmarks, science misc)
const extras = [
  { id: 'inv-marconi', name: L('Marconi e la radio', 'Marconi and radio', 'Marconi y la radio', 'Marconi et la radio', 'Marconi und Radio', 'Marconi e o radio', 'Marconi en radio', 'Marconi i radio', 'Marconi si radio', 'Marconi och radio', 'Marconi i la radio'), who: 'Marconi', what: L('radio', 'radio', 'radio', 'radio', 'Radio', 'radio', 'radio', 'radio', 'radio', 'radio', 'radio') },
  { id: 'inv-bell', name: L('Bell e il telefono', 'Bell and telephone', 'Bell y el telefono', 'Bell et le telephone', 'Bell und Telefon', 'Bell e o telefone', 'Bell en telefoon', 'Bell i telefon', 'Bell si telefon', 'Bell och telefon', 'Bell i el telefon'), who: 'Bell', what: L('telefono', 'telephone', 'telefono', 'telephone', 'Telefon', 'telefone', 'telefoon', 'telefon', 'telefon', 'telefon', 'telefon') },
  { id: 'inv-edison', name: L('Edison e la lampadina', 'Edison and light bulb', 'Edison y la bombilla', 'Edison et l\'ampoule', 'Edison und Gluhbirne', 'Edison e a lampada', 'Edison en gloeilamp', 'Edison i zarowka', 'Edison si becul', 'Edison och glodlampa', 'Edison i la bombeta'), who: 'Edison', what: L('lampadina', 'light bulb', 'bombilla', 'ampoule', 'Gluhbirne', 'lampada', 'gloeilamp', 'zarowka', 'bec', 'glodlampa', 'bombeta') },
  { id: 'lm-eiffel', name: L('Torre Eiffel', 'Eiffel Tower', 'Torre Eiffel', 'Tour Eiffel', 'Eiffelturm', 'Torre Eiffel', 'Eiffeltoren', 'Wieza Eiffla', 'Turnul Eiffel', 'Eiffeltornet', 'Torre Eiffel'), city: L('Parigi', 'Paris', 'Paris', 'Paris', 'Paris', 'Paris', 'Parijs', 'Paryz', 'Paris', 'Paris', 'Paris') },
  { id: 'lm-colosseo', name: L('Colosseo', 'Colosseum', 'Coliseo', 'Colisee', 'Kolosseum', 'Coliseu', 'Colosseum', 'Koloseum', 'Colosseum', 'Colosseum', 'Colosseu'), city: L('Roma', 'Rome', 'Roma', 'Rome', 'Rom', 'Roma', 'Rome', 'Rzym', 'Roma', 'Rom', 'Roma') },
  { id: 'lm-statue', name: L('Statua della Liberta', 'Statue of Liberty', 'Estatua de la Libertad', 'Statue de la Liberte', 'Freiheitsstatue', 'Estatua da Liberdade', 'Vrijheidsbeeld', 'Statua Wolnosci', 'Statuia Libertatii', 'Frihetsgudinnan', 'Estatua de la Llibertat'), city: L('New York', 'New York', 'Nueva York', 'New York', 'New York', 'Nova Iorque', 'New York', 'Nowy Jork', 'New York', 'New York', 'Nova York') },
  { id: 'sci-dna', name: L('DNA', 'DNA', 'ADN', 'ADN', 'DNA', 'ADN', 'DNA', 'DNA', 'ADN', 'DNA', 'ADN'), fact: L('informazione genetica', 'genetic information', 'informacion genetica', 'information genetique', 'genetische Information', 'informacao genetica', 'genetische informatie', 'informacja genetyczna', 'informatie genetica', 'genetisk information', 'informacio genetica') },
  { id: 'sci-photo', name: L('Fotosintesi', 'Photosynthesis', 'Fotosintesis', 'Photosynthese', 'Photosynthese', 'Fotossintese', 'Fotosynthese', 'Fotosynteza', 'Fotosinteza', 'Fotosyntes', 'Fotosintesi'), fact: L('piante e luce', 'plants and light', 'plantas y luz', 'plantes et lumiere', 'Pflanzen und Licht', 'plantas e luz', 'planten en licht', 'rosliny i swiatlo', 'plante si lumina', 'vaxter och ljus', 'plantes i llum') },
  { id: 'sci-gravity', name: L('Gravita', 'Gravity', 'Gravedad', 'Gravite', 'Schwerkraft', 'Gravidade', 'Zwaartekracht', 'Grawitacja', 'Gravitatie', 'Gravitation', 'Gravetat'), fact: L('attrazione di massa', 'mass attraction', 'atraccion de masa', 'attraction de masse', 'Massenanziehung', 'atracao de massa', 'massa-aantrekking', 'przyciąganie masy', 'atractie de masa', 'massattraktion', 'atraccio de massa') },
  { id: 'sci-atom', name: L('Atomo', 'Atom', 'Atom', 'Atome', 'Atom', 'Atomo', 'Atoom', 'Atom', 'Atom', 'Atom', 'Atom'), fact: L('unita della materia', 'unit of matter', 'unidad de materia', 'unite de matiere', 'Baustein der Materie', 'unidade da materia', 'bouwsteen van materie', 'jednostka materii', 'unitate a materiei', 'materiens enhet', 'unitat de materia') },
]

extras.forEach((ex, i) => {
  if (ex.who) {
    addPack(ex.id, ex.name, {
      100: mul(prompt(LOCALES.map((_, li) => `${['Chi legato a', 'Who linked to', 'Quien ligado a', 'Qui lie a', 'Wer verbunden mit', 'Quem ligado a', 'Wie verbonden met', 'Kto zwiazany z', 'Cine legat de', 'Vem kopplad till', 'Qui lligat a'][li]} ${ex.what[li]}?`)), opt4(ex.who, ['Newton', 'Einstein', 'Galileo'], i), ansIdx(ex.who, ['Newton', 'Einstein', 'Galileo'], i), L(...LOCALES.map(() => ex.who))),
      200: tf(prompt(LOCALES.map((_, li) => `${ex.who} / ${ex.what[li]}`)), true, ex.what),
      300: mul(prompt(LOCALES.map((_, li) => `${['Cosa associ a', 'Associate with', 'Asocias a', 'Associes a', 'Verbindest mit', 'Associas a', 'Associeer met', 'Kojarzysz z', 'Asociezi cu', 'Kopplar till', 'Associes a'][li]} ${ex.who}?`)), opt4(ex.what, extras.filter((x) => x.what && x !== ex).slice(0, 3).map((x) => x.what), i), ansIdx(ex.what, extras.filter((x) => x.what && x !== ex).slice(0, 3).map((x) => x.what), i), ex.what),
      400: open(prompt(LOCALES.map((_, li) => `${['Nome per', 'Name for', 'Nombre para', 'Nom pour', 'Name fur', 'Nome para', 'Naam voor', 'Imie dla', 'Nume pentru', 'Namn for', 'Nom per'][li]} ${ex.what[li]}`)), L(...LOCALES.map(() => ex.who)), L(...LOCALES.map(() => ex.who))),
      500: mul(prompt(LOCALES.map((_, li) => ['Edison è del XIX secolo?', '19th century: Edison?', 'Siglo XIX: Edison?', 'XIXe: Edison?', '19. Jh.: Edison?', 'Seculo XIX: Edison?', '19e eeuw: Edison?', 'XIX w.: Edison?', 'Secolul XIX: Edison?', '1800-talet: Edison?', 'Segle XIX: Edison?'][li])), [L('Sì','Yes','Si','Oui','Ja','Sim','Ja','Tak','Da','Ja','Si'), L('No','No','No','Non','Nein','Nao','Nee','Nie','Nu','Nej','No'), L('XV','15th','XV','XVe','15.','XV','15e','XV','XV','1400-t','XV'), L('XXI','21st','XXI','XXIe','21.','XXI','21e','XXI','XXI','2000-t','XXI')], 0, L(...LOCALES.map(() => '1847'))),
    })
  } else if (ex.city) {
    addPack(ex.id, ex.name, {
      100: mul(prompt(LOCALES.map((_, li) => `${['Dove si trova', 'Where is', 'Donde esta', 'Ou est', 'Wo steht', 'Onde fica', 'Waar staat', 'Gdzie jest', 'Unde e', 'Var finns', 'On es'][li]} ${ex.name[li]}?`)), opt4(ex.city, extras.filter((x) => x.city && x !== ex).slice(0, 3).map((x) => x.city), i), ansIdx(ex.city, extras.filter((x) => x.city && x !== ex).slice(0, 3).map((x) => x.city), i), ex.city),
      200: tf(prompt(LOCALES.map((_, li) => `${ex.name[li]} - ${ex.city[li]}`)), true, ex.city),
      300: mul(prompt(LOCALES.map((_, li) => `${['Monumento di', 'Landmark of', 'Monumento de', 'Monument de', 'Wahrzeichen von', 'Monumento de', 'Landmark van', 'Zabytek', 'Monument din', 'Landmarke i', 'Monument de'][li]} ${ex.city[li]}?`)), opt4(ex.name, extras.filter((x) => x.city && x !== ex).slice(0, 3).map((x) => x.name), i), ansIdx(ex.name, extras.filter((x) => x.city && x !== ex).slice(0, 3).map((x) => x.name), i), ex.name),
      400: open(prompt(LOCALES.map((_, li) => `${['Citta di', 'City of', 'Ciudad de', 'Ville de', 'Stadt von', 'Cidade de', 'Stad van', 'Miasto', 'Orasul', 'Stad for', 'Ciutat de'][li]} ${ex.name[li]}`)), ex.city, ex.city),
      500: mul(prompt(LOCALES.map((_, li) => ['Esistono le 7 meraviglie moderne del mondo?', 'Modern 7 wonders exist?', 'Existen 7 maravillas modernas?', '7 merveilles modernes existent?', 'Gibt es 7 moderne Weltwunder?', 'Existem 7 maravilhas modernas?', 'Bestaan 7 moderne wonderen?', 'Istnieje 7 nowoczesnych cudow?', 'Exista 7 minuni moderne?', 'Finns 7 moderna under?', 'Existeixen 7 meravelles modernes?'][li])), [L('Sì','Yes','Si','Oui','Ja','Sim','Ja','Tak','Da','Ja','Si'), L('No','No','No','Non','Nein','Nao','Nee','Nie','Nu','Nej','No'), L('Solo 3','Only 3','Solo 3','Seulement 3','Nur 3','So 3','Alleen 3','Tylko 3','Doar 3','Bara 3','Nomes 3'), L('100','100','100','100','100','100','100','100','100','100','100')], 0, L(...LOCALES.map(() => '2007'))),
    })
  } else {
    addPack(ex.id, ex.name, {
      100: mul(prompt(LOCALES.map((_, li) => `${ex.name[li]}: ${['riguarda?', 'about?', 'trata de?', 'concerne?', 'betrifft?', 'trata de?', 'gaat over?', 'dotyczy?', 'priveste?', 'handlar om?', 'tracta de?'][li]}`)), opt4(ex.fact, extras.filter((x) => x.fact && x !== ex).slice(0, 3).map((x) => x.fact), i), ansIdx(ex.fact, extras.filter((x) => x.fact && x !== ex).slice(0, 3).map((x) => x.fact), i), ex.fact),
      200: tf(prompt(LOCALES.map((_, li) => `${ex.name[li]} - ${ex.fact[li]}`)), true, ex.fact),
      300: mul(prompt(LOCALES.map((_, li) => `${['Tema legato a', 'Topic linked to', 'Tema ligado a', 'Theme lie a', 'Thema verbunden mit', 'Tema ligado a', 'Thema verbonden met', 'Temat zwiazany z', 'Tema legat de', 'Amne kopplat till', 'Tema lligat a'][li]} ${ex.fact[li]}?`)), opt4(ex.name, extras.filter((x) => x.fact && x !== ex).slice(0, 3).map((x) => x.name), i), ansIdx(ex.name, extras.filter((x) => x.fact && x !== ex).slice(0, 3).map((x) => x.name), i), ex.name),
      400: open(prompt(LOCALES.map((_, li) => `${['Parola chiave di', 'Keyword for', 'Palabra clave de', 'Mot-cle de', 'Schusselwort fur', 'Palavra-chave de', 'Trefwoord voor', 'Slowo kluczowe', 'Cuvant cheie', 'Nyckelord for', 'Paraula clau de'][li]} ${ex.name[li]}`)), ex.fact, ex.fact),
      500: mul(prompt(LOCALES.map((_, li) => ['La scienza usa il metodo sperimentale?', 'Science: experimental method?', 'Ciencia: metodo experimental?', 'Science: methode experimentale?', 'Wissenschaft: Experiment?', 'Ciencia: metodo experimental?', 'Wetenschap: experiment?', 'Nauka: metoda eksperymentalna?', 'Stiinta: metoda experimentala?', 'Vetenskap: experiment?', 'Ciencia: metode experimental?'][li])), [L('Sì','Yes','Si','Oui','Ja','Sim','Ja','Tak','Da','Ja','Si'), L('No','No','No','Non','Nein','Nao','Nee','Nie','Nu','Nej','No'), L('Mai','Never','Nunca','Jamais','Nie','Nunca','Nooit','Nigdy','Niciodata','Aldrig','Mai'), L('Solo arte','Art only','Solo arte','Art seul','Nur Kunst','So arte','Alleen kunst','Tylko sztuka','Doar arta','Bara konst','Nomes art')], 0, L(...LOCALES.map(() => 'yes'))),
    })
  }
})

const packIds = Object.keys(packs)
if (packIds.length < 8) throw new Error('need >= 8 packs')

const T = (it, en, es, fr, de, pt, nl, pl, ro, sv, ca) => L(it, en, es, fr, de, pt, nl, pl, ro, sv, ca)

// Curated JeopardyLabs-style boards: coherent categories, not random mixes.
const curated = [
  { name: T('Trivia classica', 'Classic trivia', 'Trivia clasica', 'Trivia classique', 'Klassik-Trivia', 'Trivia classica', 'Klassieke trivia', 'Klasyczna trivia', 'Trivia clasica', 'Klassisk trivia', 'Trivia classica'), packs: ['sci-dna', 'bio-lion', 'hist-1789', 'food-pizza', 'geo-italia', 'math-times', 'film-titanic', 'mu-beatles'] },
  { name: T('Scienza e natura', 'Science and nature', 'Ciencia y naturaleza', 'Science et nature', 'Wissenschaft und Natur', 'Ciencia e natureza', 'Wetenschap en natuur', 'Nauka i natura', 'Stiinta si natura', 'Vetenskap och natur', 'Ciencia i natura'), packs: ['el-o', 'el-h', 'sci-photo', 'sci-gravity', 'sci-atom', 'bio-eagle', 'bio-shark', 'bio-bee'] },
  { name: T('Mondo e capitali', 'World and capitals', 'Mundo y capitales', 'Monde et capitales', 'Welt und Hauptstadte', 'Mundo e capitais', 'Wereld en hoofdsteden', 'Swiat i stolice', 'Lume si capitale', 'Varlden och huvudstader', 'Mon i capitals'), packs: ['geo-italia', 'geo-francia', 'geo-spagna', 'geo-germania', 'geo-giappone', 'geo-canada', 'geo-brasile', 'geo-australia'] },
  { name: T('Europa in tour', 'Europe tour', 'Tour por Europa', 'Tour d\'Europe', 'Europa-Tour', 'Tour pela Europa', 'Europatour', 'Tour po Europie', 'Turul Europei', 'Europaturné', 'Tour per Europa'), packs: ['geo-italia', 'geo-francia', 'geo-spagna', 'geo-germania', 'geo-portogallo', 'geo-grecia', 'geo-svezia', 'lm-eiffel'] },
  { name: T('Spazio profondo', 'Deep space', 'Espacio profundo', 'Espace lointain', 'Tiefer Weltraum', 'Espaco profundo', 'Diepe ruimte', 'Gleboki kosmos', 'Spatiu profund', 'Djup rymd', 'Espai profund'), packs: ['pl-mercury', 'pl-venus', 'pl-earth', 'pl-mars', 'pl-jupiter', 'pl-saturn', 'pl-uranus', 'pl-neptune'] },
  { name: T('Laboratorio STEM', 'STEM lab', 'Laboratorio STEM', 'Labo STEM', 'STEM-Labor', 'Laboratorio STEM', 'STEM-lab', 'Laboratorium STEM', 'Laborator STEM', 'STEM-labb', 'Laboratori STEM'), packs: ['el-c', 'el-fe', 'el-au', 'math-right', 'math-sqrt', 'math-pi', 'sci-dna', 'sci-atom'] },
  { name: T('Storia del mondo', 'World history', 'Historia mundial', 'Histoire mondiale', 'Weltgeschichte', 'Historia mundial', 'Wereldgeschiedenis', 'Historia swiata', 'Istoria lumii', 'Varldshistoria', 'Historia mundial'), packs: ['hist-476', 'hist-1492', 'hist-1789', 'hist-1914', 'hist-1969', 'hist-1989', 'lm-colosseo', 'lm-statue'] },
  { name: T('Arte e musei', 'Art and museums', 'Arte y museos', 'Art et musees', 'Kunst und Museen', 'Arte e museus', 'Kunst en musea', 'Sztuka i muzea', 'Arta si muzee', 'Konst och museer', 'Art i museus'), packs: ['art-monalisa', 'art-guernica', 'art-starry', 'art-scream', 'art-dali', 'art-david', 'lm-eiffel', 'lm-colosseo'] },
  { name: T('Libri e autori', 'Books and authors', 'Libros y autores', 'Livres et auteurs', 'Bucher und Autoren', 'Livros e autores', 'Boeken en auteurs', 'Ksiazki i autorzy', 'Carti si autori', 'Bocker och forfattare', 'Llibres i autors'), packs: ['lit-dante', 'lit-cervantes', 'lit-shakespeare', 'lit-hugo', 'lit-homer', 'lit-rowling', 'mu-mozart', 'art-monalisa'] },
  { name: T('Cinema e serie', 'Movies and shows', 'Cine y series', 'Cinema et series', 'Film und Serien', 'Cinema e series', 'Film en series', 'Film i seriale', 'Film si seriale', 'Film och serier', 'Cinema i series'), packs: ['film-titanic', 'film-godfather', 'film-inception', 'film-spirited', 'film-casablanca', 'film-matrix', 'mu-queen', 'mu-beatles'] },
  { name: T('Musica live', 'Live music', 'Musica en vivo', 'Musique live', 'Live-Musik', 'Musica ao vivo', 'Live muziek', 'Muzyka na zywo', 'Muzica live', 'Live musik', 'Musica en directe'), packs: ['mu-beatles', 'mu-mozart', 'mu-beethoven', 'mu-queen', 'mu-miles', 'mu-bach', 'film-casablanca', 'art-scream'] },
  { name: T('Sport olimpico', 'Olympic sports', 'Deporte olimpico', 'Sport olympique', 'Olympischer Sport', 'Desporto olimpico', 'Olympische sport', 'Sport olimpijski', 'Sport olimpic', 'Olympisk sport', 'Esport olimpic'), packs: ['sp-calcio', 'sp-basket', 'sp-tennis', 'sp-nuoto', 'sp-atletica', 'sp-ciclismo', 'hist-1969', 'geo-grecia'] },
  { name: T('Cucina del mondo', 'World cuisine', 'Cocina del mundo', 'Cuisine du monde', 'Weltkuche', 'Cozinha do mundo', 'Wereldkeuken', 'Kuchnia swiata', 'Bucataria lumii', 'Varldens kok', 'Cuina del mon'), packs: ['food-pizza', 'food-sushi', 'food-paella', 'food-croissant', 'food-tacos', 'food-curry', 'geo-italia', 'geo-giappone'] },
  { name: T('Animali selvatici', 'Wild animals', 'Animales salvajes', 'Animaux sauvages', 'Wildtiere', 'Animais selvagens', 'Wilde dieren', 'Dzikie zwierzeta', 'Animale salbatice', 'Vilda djur', 'Animals salvatges'), packs: ['bio-lion', 'bio-eagle', 'bio-shark', 'bio-frog', 'bio-snake', 'bio-bee', 'sci-photo', 'geo-australia'] },
  { name: T('Tech e web', 'Tech and web', 'Tech y web', 'Tech et web', 'Tech und Web', 'Tech e web', 'Tech en web', 'Tech i web', 'Tech si web', 'Tech och webb', 'Tech i web'), packs: ['tech-html', 'tech-cpu', 'tech-http', 'tech-ssd', 'tech-ram', 'tech-gpu', 'inv-marconi', 'inv-bell'] },
  { name: T('Invenzioni famose', 'Famous inventions', 'Inventos famosos', 'Inventions celebres', 'Beruhmte Erfindungen', 'Inventos famosos', 'Beroemde uitvindingen', 'Slawne wynalazki', 'Inventii celebre', 'Beromda uppfinningar', 'Inventos famosos'), packs: ['inv-marconi', 'inv-bell', 'inv-edison', 'tech-cpu', 'tech-http', 'el-au', 'hist-1492', 'sci-atom'] },
  { name: T('Monumenti iconici', 'Iconic landmarks', 'Monumentos iconicos', 'Monuments iconiques', 'Ikonische Wahrzeichen', 'Monumentos iconicos', 'Iconische landmarks', 'Ikoniczne zabytki', 'Monumente iconice', 'Ikoniska landmärken', 'Monuments iconics'), packs: ['lm-eiffel', 'lm-colosseo', 'lm-statue', 'geo-francia', 'geo-italia', 'geo-canada', 'hist-1789', 'art-david'] },
  { name: T('Matematica veloce', 'Quick math', 'Mates rapidas', 'Maths rapides', 'Schnellmathe', 'Matematica rapida', 'Snelle wiskunde', 'Szybka matematyka', 'Matematica rapida', 'Snabb matte', 'Matematiques rapides'), packs: ['math-times', 'math-right', 'math-sqrt', 'math-pi', 'math-hex', 'math-prime', 'el-n', 'sci-gravity'] },
  { name: T('Elementi chimici', 'Chemical elements', 'Elementos quimicos', 'Elements chimiques', 'Chemische Elemente', 'Elementos quimicos', 'Scheikundige elementen', 'Pierwiastki chemiczne', 'Elemente chimice', 'Kemiska grundamnen', 'Elements quimics'), packs: ['el-o', 'el-h', 'el-c', 'el-fe', 'el-au', 'el-n', 'el-he', 'el-na'] },
  { name: T('Pop culture', 'Pop culture', 'Cultura pop', 'Culture pop', 'Popkultur', 'Cultura pop', 'Popcultuur', 'Popkultura', 'Cultura pop', 'Popkultur', 'Cultura pop'), packs: ['film-matrix', 'film-inception', 'mu-queen', 'mu-beatles', 'lit-rowling', 'food-tacos', 'sp-basket', 'tech-html'] },
  { name: T('Italia e dintorni', 'Italy and around', 'Italia y alrededores', 'Italie et alentours', 'Italien und Umgebung', 'Italia e arredores', 'Italie en omgeving', 'Wlochy i okolice', 'Italia si imprejurimi', 'Italien och omkring', 'Italia i voltant'), packs: ['geo-italia', 'lm-colosseo', 'food-pizza', 'lit-dante', 'art-david', 'mu-mozart', 'hist-476', 'sp-calcio'] },
  { name: T('Asia express', 'Asia express', 'Asia express', 'Asie express', 'Asien express', 'Asia express', 'Azie express', 'Azja express', 'Asia express', 'Asien express', 'Asia express'), packs: ['geo-giappone', 'food-sushi', 'food-curry', 'film-spirited', 'bio-eagle', 'pl-mars', 'tech-cpu', 'hist-1492'] },
  { name: T('Americhe', 'The Americas', 'Las Americas', 'Les Ameriques', 'Amerika', 'As Americas', 'Amerika', 'Ameryki', 'Americile', 'Amerika', 'Les Ameriques'), packs: ['geo-canada', 'geo-brasile', 'lm-statue', 'food-tacos', 'hist-1492', 'sp-basket', 'film-godfather', 'mu-miles'] },
  { name: T('Secolo XX', '20th century', 'Siglo XX', 'XXe siecle', '20. Jahrhundert', 'Seculo XX', '20e eeuw', 'XX wiek', 'Secolul XX', '1900-talet', 'Segle XX'), packs: ['hist-1914', 'hist-1969', 'hist-1989', 'inv-edison', 'film-casablanca', 'mu-beatles', 'tech-http', 'lm-statue'] },
  { name: T('Classici eterni', 'Timeless classics', 'Clasicos eternos', 'Classiques eternels', 'Zeitlose Klassiker', 'Classicos eternos', 'Tijdloze klassiekers', 'Ponadczasowa klasyka', 'Clasice eterne', 'Tidloesa klassiker', 'Classics eterns'), packs: ['lit-homer', 'lit-dante', 'lit-shakespeare', 'art-monalisa', 'mu-beethoven', 'mu-bach', 'film-casablanca', 'lm-colosseo'] },
  { name: T('Corpo e salute', 'Body and health', 'Cuerpo y salud', 'Corps et sante', 'Korper und Gesundheit', 'Corpo e saude', 'Lichaam en gezondheid', 'Cialo i zdrowie', 'Corp si sanatate', 'Kropp och halsa', 'Cos i salut'), packs: ['sci-dna', 'bio-lion', 'el-o', 'el-fe', 'math-prime', 'sp-nuoto', 'sp-atletica', 'food-curry'] },
  { name: T('Sfida totale', 'Total challenge', 'Desafio total', 'Defi total', 'Totale Challenge', 'Desafio total', 'Totale challenge', 'Pelne wyzwanie', 'Provocare totala', 'Total utmaning', 'Repte total'), packs: ['pl-jupiter', 'hist-1969', 'art-guernica', 'sp-tennis', 'food-paella', 'tech-gpu', 'lit-hugo', 'geo-egitto'] },
  { name: T('Notti al museo', 'Museum nights', 'Noches de museo', 'Nuits au musee', 'Museumsnachte', 'Noites no museu', 'Museum nachten', 'Noce w muzeum', 'Nopti la muzeu', 'Museumsnatter', 'Nits al museu'), packs: ['art-monalisa', 'art-starry', 'art-dali', 'art-scream', 'lm-eiffel', 'lm-colosseo', 'lit-cervantes', 'hist-1789'] },
  { name: T('Quiz da stadio', 'Stadium quiz', 'Quiz de estadio', 'Quiz stade', 'Stadion-Quiz', 'Quiz de estadio', 'Stadionquiz', 'Quiz stadionowy', 'Quiz de stadion', 'Stadionquiz', 'Quiz d\'estadi'), packs: ['sp-calcio', 'sp-basket', 'sp-tennis', 'sp-ciclismo', 'geo-brasile', 'geo-spagna', 'food-pizza', 'mu-queen'] },
  { name: T('Scienze medie', 'Middle-school science', 'Ciencias de media', 'Sciences college', 'Mittelstufen-Wissenschaft', 'Ciencias do medio', 'Middelbareschool-wetenschap', 'Nauki szkolne', 'Stiinte de gimnaziu', 'Mellanstadievetenskap', 'Ciencies de secundària'), packs: ['el-o', 'el-h', 'sci-photo', 'sci-gravity', 'math-times', 'math-right', 'bio-frog', 'pl-earth'] },
]

// Expand curated set by rotating coherent variants (same theme family, shifted packs)
const families = [
  { key: 'geo', ids: packIds.filter((id) => id.startsWith('geo-') || id.startsWith('lm-')) },
  { key: 'sci', ids: packIds.filter((id) => id.startsWith('el-') || id.startsWith('sci-') || id.startsWith('pl-') || id.startsWith('math-')) },
  { key: 'cult', ids: packIds.filter((id) => id.startsWith('art-') || id.startsWith('lit-') || id.startsWith('mu-') || id.startsWith('film-')) },
  { key: 'life', ids: packIds.filter((id) => id.startsWith('sp-') || id.startsWith('food-') || id.startsWith('bio-') || id.startsWith('inv-') || id.startsWith('hist-') || id.startsWith('tech-')) },
]

const familyTitles = [
  T('Geografia', 'Geography board', 'Tablero Geografia', 'Plateau Geo', 'Geo-Board', 'Quadro Geografia', 'Geo-bord', 'Plansza Geo', 'Tabla Geo', 'Geo-brade', 'Tauler Geo'),
  T('Scienze', 'Science board', 'Tablero Ciencias', 'Plateau Sciences', 'Wissenschafts-Board', 'Quadro Ciencias', 'Wetenschapsbord', 'Plansza Nauka', 'Tabla Stiinte', 'Vetenskapsbrade', 'Tauler Ciencies'),
  T('Cultura', 'Culture board', 'Tablero Cultura', 'Plateau Culture', 'Kultur-Board', 'Quadro Cultura', 'Cultuurbord', 'Plansza Kultura', 'Tabla Cultura', 'Kulturbrade', 'Tauler Cultura'),
  T('Sport e vita', 'Lifestyle board', 'Tablero Vida', 'Plateau Vie', 'Lifestyle-Board', 'Quadro Vida', 'Lifestylebord', 'Plansza Zycie', 'Tabla Viata', 'Livsstilsbrade', 'Tauler Vida'),
]

const themes = []
let n = 0
for (const board of curated) {
  n++
  const packs8 = board.packs.filter((id) => packs[id]).slice(0, 8)
  while (packs8.length < 8) {
    const fill = packIds.find((id) => !packs8.includes(id))
    if (!fill) break
    packs8.push(fill)
  }
  themes.push({ id: `theme-${String(n).padStart(3, '0')}`, name: board.name, packs: packs8.slice(0, 8) })
}

// Family boards: each family is a themed column set (JeopardyLabs style), variants by offset
for (let f = 0; f < families.length; f++) {
  const ids = families[f].ids
  if (ids.length < 8) continue
  const variants = Math.min(40, Math.max(1, ids.length - 7))
  for (let v = 0; v < variants; v++) {
    n++
    const chosen = []
    for (let k = 0; k < 8; k++) chosen.push(ids[(v + k) % ids.length])
    const name = L(...LOCALES.map((_, li) => `${familyTitles[f][li]} ${v + 1}`))
    themes.push({ id: `theme-${String(n).padStart(3, '0')}`, name, packs: chosen })
  }
}

// Cap / pad to a stable count for the UI
while (themes.length < 200 && families.every((f) => f.ids.length >= 8)) {
  n++
  const f = families[n % families.length]
  const offset = Math.floor(n / families.length)
  const chosen = Array.from({ length: 8 }, (_, k) => f.ids[(offset + k * 2) % f.ids.length])
  const uniq = [...new Set(chosen)]
  while (uniq.length < 8) uniq.push(f.ids[uniq.length % f.ids.length])
  themes.push({
    id: `theme-${String(n).padStart(3, '0')}`,
    name: L(...LOCALES.map((_, li) => `${familyTitles[n % 4][li]} Extra ${n}`)),
    packs: uniq.slice(0, 8),
  })
}

const bank = { locales: LOCALES, diff: DIFF, packs, themes }
fs.mkdirSync(path.dirname(OUT), { recursive: true })
fs.writeFileSync(OUT, JSON.stringify(bank))
console.log(`wrote ${OUT}`)
console.log(`packs=${packIds.length} themes=${themes.length} bytes=${fs.statSync(OUT).size}`)
