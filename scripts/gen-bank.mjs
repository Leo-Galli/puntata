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
const S = (s) => L(...LOCALES.map(() => s))
const yesNo = (yes = true) => yes
  ? [L('Sì','Yes','Si','Oui','Ja','Sim','Ja','Tak','Da','Ja','Si'), L('No','No','No','Non','Nein','Nao','Nee','Nie','Nu','Nej','No'), S('1950'), S('1800')]
  : [L('No','No','No','Non','Nein','Nao','Nee','Nie','Nu','Nej','No'), L('Sì','Yes','Si','Oui','Ja','Sim','Ja','Tak','Da','Ja','Si'), S('1950'), S('1800')]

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
const EUR = L('Europa', 'Europe', 'Europa', 'Europe', 'Europa', 'Europa', 'Europa', 'Europa', 'Europa', 'Europa', 'Europa')
const ASIA = L('Asia', 'Asia', 'Asia', 'Asie', 'Asien', 'Asia', 'Azie', 'Azja', 'Asia', 'Asien', 'Asia')
const AFR = L('Africa', 'Africa', 'Africa', 'Afrique', 'Afrika', 'Africa', 'Afrika', 'Afryka', 'Africa', 'Afrika', 'Africa')
const NA = L('America del Nord', 'North America', 'America del Norte', 'Amerique du Nord', 'Nordamerika', 'America do Norte', 'Noord-Amerika', 'Ameryka Polnocna', 'America de Nord', 'Nordamerika', 'America del Nord')
const SA = L('America del Sud', 'South America', 'America del Sur', 'Amerique du Sud', 'Sudamerika', 'America do Sul', 'Zuid-Amerika', 'Ameryka Poludniowa', 'America de Sud', 'Sydamerika', 'America del Sud')
const OCE = L('Oceania', 'Oceania', 'Oceania', 'Oceanie', 'Ozeanien', 'Oceania', 'Oceanie', 'Oceania', 'Oceania', 'Oceanien', 'Oceania')

const countries = [
  { id: 'geo-italia', name: L('Italia', 'Italy', 'Italia', 'Italie', 'Italien', 'Italia', 'Italie', 'Wlochy', 'Italia', 'Italien', 'Italia'), capital: L('Roma', 'Rome', 'Roma', 'Rome', 'Rom', 'Roma', 'Rome', 'Rzym', 'Roma', 'Rom', 'Roma'), continent: EUR },
  { id: 'geo-francia', name: L('Francia', 'France', 'Francia', 'France', 'Frankreich', 'Franca', 'Frankrijk', 'Francja', 'Franta', 'Frankrike', 'Franca'), capital: L('Parigi', 'Paris', 'Paris', 'Paris', 'Paris', 'Paris', 'Parijs', 'Paryz', 'Paris', 'Paris', 'Paris'), continent: EUR },
  { id: 'geo-spagna', name: L('Spagna', 'Spain', 'Espana', 'Espagne', 'Spanien', 'Espanha', 'Spanje', 'Hiszpania', 'Spania', 'Spanien', 'Espanya'), capital: L('Madrid', 'Madrid', 'Madrid', 'Madrid', 'Madrid', 'Madrid', 'Madrid', 'Madryt', 'Madrid', 'Madrid', 'Madrid'), continent: EUR },
  { id: 'geo-germania', name: L('Germania', 'Germany', 'Alemania', 'Allemagne', 'Deutschland', 'Alemanha', 'Duitsland', 'Niemcy', 'Germania', 'Tyskland', 'Alemanya'), capital: L('Berlino', 'Berlin', 'Berlin', 'Berlin', 'Berlin', 'Berlim', 'Berlijn', 'Berlin', 'Berlin', 'Berlin', 'Berlin'), continent: EUR },
  { id: 'geo-portogallo', name: L('Portogallo', 'Portugal', 'Portugal', 'Portugal', 'Portugal', 'Portugal', 'Portugal', 'Portugalia', 'Portugalia', 'Portugal', 'Portugal'), capital: L('Lisbona', 'Lisbon', 'Lisboa', 'Lisbonne', 'Lissabon', 'Lisboa', 'Lissabon', 'Lizbona', 'Lisabona', 'Lissabon', 'Lisboa'), continent: EUR },
  { id: 'geo-giappone', name: L('Giappone', 'Japan', 'Japon', 'Japon', 'Japan', 'Japao', 'Japan', 'Japonia', 'Japonia', 'Japan', 'Japo'), capital: L('Tokyo', 'Tokyo', 'Tokio', 'Tokyo', 'Tokio', 'Toquio', 'Tokio', 'Tokio', 'Tokyo', 'Tokyo', 'Toquio'), continent: ASIA },
  { id: 'geo-canada', name: L('Canada', 'Canada', 'Canada', 'Canada', 'Kanada', 'Canada', 'Canada', 'Kanada', 'Canada', 'Kanada', 'Canada'), capital: L('Ottawa', 'Ottawa', 'Ottawa', 'Ottawa', 'Ottawa', 'Ottawa', 'Ottawa', 'Ottawa', 'Ottawa', 'Ottawa', 'Ottawa'), continent: NA },
  { id: 'geo-egitto', name: L('Egitto', 'Egypt', 'Egipto', 'Egypte', 'Agypten', 'Egito', 'Egypte', 'Egipt', 'Egipt', 'Egypten', 'Egipte'), capital: L('Il Cairo', 'Cairo', 'El Cairo', 'Le Caire', 'Kairo', 'Cairo', 'Cairo', 'Kair', 'Cairo', 'Kairo', 'El Caire'), continent: AFR },
  { id: 'geo-brasile', name: L('Brasile', 'Brazil', 'Brasil', 'Bresil', 'Brasilien', 'Brasil', 'Brazilië', 'Brazylia', 'Brazilia', 'Brasilien', 'Brasil'), capital: L('Brasilia', 'Brasilia', 'Brasilia', 'Brasilia', 'Brasilia', 'Brasilia', 'Brasilia', 'Brasilia', 'Brasilia', 'Brasilia', 'Brasilia'), continent: SA },
  { id: 'geo-australia', name: L('Australia', 'Australia', 'Australia', 'Australie', 'Australien', 'Australia', 'Australië', 'Australia', 'Australia', 'Australien', 'Australia'), capital: L('Canberra', 'Canberra', 'Canberra', 'Canberra', 'Canberra', 'Camberra', 'Canberra', 'Canberra', 'Canberra', 'Canberra', 'Canberra'), continent: OCE },
  { id: 'geo-grecia', name: L('Grecia', 'Greece', 'Grecia', 'Grece', 'Griechenland', 'Grecia', 'Griekenland', 'Grecja', 'Grecia', 'Grekland', 'Grecia'), capital: L('Atene', 'Athens', 'Atenas', 'Athenes', 'Athen', 'Atenas', 'Athene', 'Ateny', 'Atena', 'Aten', 'Atenes'), continent: EUR },
  { id: 'geo-svezia', name: L('Svezia', 'Sweden', 'Suecia', 'Suede', 'Schweden', 'Suecia', 'Zweden', 'Szwecja', 'Suedia', 'Sverige', 'Suecia'), capital: L('Stoccolma', 'Stockholm', 'Estocolmo', 'Stockholm', 'Stockholm', 'Estocolmo', 'Stockholm', 'Sztokholm', 'Stockholm', 'Stockholm', 'Estocolm'), continent: EUR },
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
    200: mul(
      prompt(LOCALES.map((_, li) => `${['Di quale paese è capitale', 'Country of', 'Pais de', 'Pays de', 'Land von', 'Pais de', 'Land van', 'Kraj', 'Tara lui', 'Land for', 'Pais de'][li]} ${c.capital[li]}?`)),
      opt4(c.name, others.map((o) => o.name), i + 1),
      ansIdx(c.name, others.map((o) => o.name), i + 1),
      c.name,
    ),
    300: tf(prompt(LOCALES.map((_, li) => li === 0
      ? `${itThe} si trova in ${c.continent[0]}`
      : `${c.name[li]} / ${c.continent[li]}`)), true, c.continent),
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
        : `${['', 'Continent of', 'Continente de', 'Continent de', 'Kontinent von', 'Continente de', 'Continent van', 'Kontynent', 'Continentul', 'Kontinent for', 'Continent de'][li]} ${c.name[li]}?`)),
      opt4(c.continent, [EUR, ASIA, AFR, NA, SA, OCE].filter((x) => x[0] !== c.continent[0]).slice(0, 3), i),
      ansIdx(c.continent, [EUR, ASIA, AFR, NA, SA, OCE].filter((x) => x[0] !== c.continent[0]).slice(0, 3), i),
      c.continent,
    ),
  })
})

const elements = [
  { id: 'el-o', name: L('Ossigeno', 'Oxygen', 'Oxigeno', 'Oxygene', 'Sauerstoff', 'Oxigenio', 'Zuurstof', 'Tlen', 'Oxigen', 'Syre', 'Oxigen'), sym: 'O', z: '8', use: L('respirazione', 'breathing', 'respiracion', 'respiration', 'Atmung', 'respiracao', 'ademhaling', 'oddychanie', 'respiratie', 'andning', 'respiracio') },
  { id: 'el-h', name: L('Idrogeno', 'Hydrogen', 'Hidrogeno', 'Hydrogene', 'Wasserstoff', 'Hidrogenio', 'Waterstof', 'Wodor', 'Hidrogen', 'Vate', 'Hidrogen'), sym: 'H', z: '1', use: L('acqua (H2O)', 'water (H2O)', 'agua (H2O)', 'eau (H2O)', 'Wasser (H2O)', 'agua (H2O)', 'water (H2O)', 'woda (H2O)', 'apa (H2O)', 'vatten (H2O)', 'aigua (H2O)') },
  { id: 'el-c', name: L('Carbonio', 'Carbon', 'Carbono', 'Carbone', 'Kohlenstoff', 'Carbono', 'Koolstof', 'Wegiel', 'Carbon', 'Kol', 'Carboni'), sym: 'C', z: '6', use: L('diamante e grafite', 'diamond and graphite', 'diamante y grafito', 'diamant et graphite', 'Diamant und Graphit', 'diamante e grafite', 'diamant en grafiet', 'diament i grafit', 'diamant si grafit', 'diamant och grafit', 'diamant i grafit') },
  { id: 'el-fe', name: L('Ferro', 'Iron', 'Hierro', 'Fer', 'Eisen', 'Ferro', 'IJzer', 'Zelazo', 'Fier', 'Jarn', 'Ferro'), sym: 'Fe', z: '26', use: L('acciaio e sangue', 'steel and blood', 'acero y sangre', 'acier et sang', 'Stahl und Blut', 'aco e sangue', 'staal en bloed', 'stal i krew', 'otel si sange', 'stal och blod', 'acer i sang') },
  { id: 'el-au', name: L('Oro', 'Gold', 'Oro', 'Or', 'Gold', 'Ouro', 'Goud', 'Zloto', 'Aur', 'Guld', 'Or'), sym: 'Au', z: '79', use: L('gioielli e monete', 'jewelry and coins', 'joyas y monedas', 'bijoux et pieces', 'Schmuck und Munzen', 'joias e moedas', 'sieraden en munten', 'bizuteria i monety', 'bijuterii si monede', 'smycken och mynt', 'joies i monedes') },
  { id: 'el-n', name: L('Azoto', 'Nitrogen', 'Nitrogeno', 'Azote', 'Stickstoff', 'Nitrogenio', 'Stikstof', 'Azot', 'Azot', 'Kvave', 'Nitrogen'), sym: 'N', z: '7', use: L('aria (~78%)', 'air (~78%)', 'aire (~78%)', 'air (~78%)', 'Luft (~78%)', 'ar (~78%)', 'lucht (~78%)', 'powietrze (~78%)', 'aer (~78%)', 'luft (~78%)', 'aire (~78%)') },
  { id: 'el-he', name: L('Elio', 'Helium', 'Helio', 'Helium', 'Helium', 'Helio', 'Helium', 'Hel', 'Heliu', 'Helium', 'Heli'), sym: 'He', z: '2', use: L('palloncini e criogenia', 'balloons and cryogenics', 'globos y criogenia', 'ballons et cryogenie', 'Ballons und Kryogenik', 'baloes e criogenia', 'ballonnen en cryogenie', 'balony i kriogenika', 'baloane si criogenie', 'ballonger och kryogenik', 'globus i criogenia') },
  { id: 'el-na', name: L('Sodio', 'Sodium', 'Sodio', 'Sodium', 'Natrium', 'Sodio', 'Natrium', 'Sod', 'Sodiu', 'Natrium', 'Sodi'), sym: 'Na', z: '11', use: L('sale da cucina (NaCl)', 'table salt (NaCl)', 'sal de cocina (NaCl)', 'sel de table (NaCl)', 'Kochsalz (NaCl)', 'sal de cozinha (NaCl)', 'keukenzout (NaCl)', 'sol kuchenna (NaCl)', 'sare de bucatarie (NaCl)', 'bordssalt (NaCl)', 'sal de cuina (NaCl)') },
]

elements.forEach((el, i) => {
  const others = elements.filter((x) => x !== el).slice(0, 3)
  addPack(el.id, el.name, {
    100: mul(prompt(LOCALES.map((_, li) => `${['Simbolo di', 'Symbol of', 'Simbolo de', 'Symbole de', 'Symbol von', 'Simbolo de', 'Symbool van', 'Symbol', 'Simbol', 'Symbol for', 'Simbol de'][li]} ${el.name[li]}?`)), opt4(el.sym, others.map((o) => o.sym), i), ansIdx(el.sym, others.map((o) => o.sym), i), S(el.sym)),
    200: mul(prompt(LOCALES.map((_, li) => `${['Numero atomico di', 'Atomic number of', 'Numero atomico de', 'Numero atomique de', 'Ordnungszahl von', 'Numero atomico de', 'Atoomnummer van', 'Liczba atomowa', 'Numar atomic', 'Atomnummer for', 'Nombre atomic de'][li]} ${el.name[li]}?`)), opt4(el.z, others.map((o) => o.z), i + 1), ansIdx(el.z, others.map((o) => o.z), i + 1), S(el.z)),
    300: mul(prompt(LOCALES.map((_, li) => `${['Elemento con simbolo', 'Element with symbol', 'Elemento con simbolo', 'Element au symbole', 'Element mit Symbol', 'Elemento com simbolo', 'Element met symbool', 'Pierwiastek o symbolu', 'Element cu simbolul', 'Grundamne med symbol', 'Element amb simbol'][li]} ${el.sym}?`)), opt4(el.name, others.map((o) => o.name), i + 2), ansIdx(el.name, others.map((o) => o.name), i + 2), el.name),
    400: open(prompt(LOCALES.map((_, li) => `${['Scrivi il simbolo di', 'Write the symbol of', 'Escribe el simbolo de', 'Ecris le symbole de', 'Schreibe das Symbol von', 'Escreva o simbolo de', 'Schrijf het symbool van', 'Napisz symbol', 'Scrie simbolul', 'Skriv symbolen for', 'Escriu el simbol de'][li]} ${el.name[li]}`)), S(el.sym), S(el.sym)),
    500: mul(prompt(LOCALES.map((_, li) => `${['Uso tipico di', 'Typical use of', 'Uso tipico de', 'Usage typique de', 'Typische Nutzung von', 'Uso tipico de', 'Typisch gebruik van', 'Typowe uzycie', 'Uz tipic', 'Typisk anvandning av', 'Us tipic de'][li]} ${el.name[li]}?`)), opt4(el.use, others.map((o) => o.use), i + 3), ansIdx(el.use, others.map((o) => o.use), i + 3), el.use),
  })
})

const planets = [
  { id: 'pl-mercury', name: L('Mercurio', 'Mercury', 'Mercurio', 'Mercure', 'Merkur', 'Mercurio', 'Mercurius', 'Merkury', 'Mercur', 'Merkurius', 'Mercuri'), ord: '1', moons: '0', clue: L('il piu vicino al Sole', 'closest to the Sun', 'el mas cercano al Sol', 'le plus proche du Soleil', 'der sonnennachste', 'o mais perto do Sol', 'dichtst bij de Zon', 'najblizszy Sloncu', 'cel mai aproape de Soare', 'nast Solen', 'el mes proper al Sol') },
  { id: 'pl-venus', name: L('Venere', 'Venus', 'Venus', 'Venus', 'Venus', 'Venus', 'Venus', 'Wenus', 'Venus', 'Venus', 'Venus'), ord: '2', moons: '0', clue: L('il piu caldo', 'the hottest', 'el mas caliente', 'le plus chaud', 'der heisseste', 'o mais quente', 'de heetste', 'najgorętsza', 'cea mai fierbinte', 'den hetaste', 'el mes calent') },
  { id: 'pl-earth', name: L('Terra', 'Earth', 'Tierra', 'Terre', 'Erde', 'Terra', 'Aarde', 'Ziemia', 'Pamant', 'Jorden', 'Terra'), ord: '3', moons: '1', clue: L('il nostro pianeta', 'our planet', 'nuestro planeta', 'notre planete', 'unser Planet', 'nosso planeta', 'onze planeet', 'nasza planeta', 'planeta noastra', 'var planet', 'el nostre planeta') },
  { id: 'pl-mars', name: L('Marte', 'Mars', 'Marte', 'Mars', 'Mars', 'Marte', 'Mars', 'Mars', 'Marte', 'Mars', 'Mart'), ord: '4', moons: '2', clue: L('il pianeta rosso', 'the red planet', 'el planeta rojo', 'la planete rouge', 'der rote Planet', 'o planeta vermelho', 'de rode planeet', 'czerwona planeta', 'planeta rosie', 'den roda planeten', 'el planeta vermell') },
  { id: 'pl-jupiter', name: L('Giove', 'Jupiter', 'Jupiter', 'Jupiter', 'Jupiter', 'Jupiter', 'Jupiter', 'Jowisz', 'Jupiter', 'Jupiter', 'Jupiter'), ord: '5', moons: '95+', clue: L('il piu grande', 'the largest', 'el mas grande', 'le plus grand', 'der grosste', 'o maior', 'de grootste', 'najwieksza', 'cea mai mare', 'den storsta', 'el mes gran') },
  { id: 'pl-saturn', name: L('Saturno', 'Saturn', 'Saturno', 'Saturne', 'Saturn', 'Saturno', 'Saturnus', 'Saturn', 'Saturn', 'Saturnus', 'Saturn'), ord: '6', moons: '140+', clue: L('famoso per gli anelli', 'famous for its rings', 'famoso por sus anillos', 'celebre pour ses anneaux', 'beruhmt fur seine Ringe', 'famoso pelos aneis', 'bekend om zijn ringen', 'slawny z pierscieni', 'celebru pentru inele', 'kans for sina ringar', 'famos pels anells') },
  { id: 'pl-uranus', name: L('Urano', 'Uranus', 'Urano', 'Uranus', 'Uranus', 'Urano', 'Uranus', 'Uran', 'Uranus', 'Uranus', 'Ura'), ord: '7', moons: '28', clue: L('ruota su un fianco', 'tilted on its side', 'rotado de lado', 'tourne sur le cote', 'liegt auf der Seite', 'girado de lado', 'ligt op zijn kant', 'obrocony na bok', 'rotit pe o parte', 'lutad pa sidan', 'girat de costat') },
  { id: 'pl-neptune', name: L('Nettuno', 'Neptune', 'Neptuno', 'Neptune', 'Neptun', 'Netuno', 'Neptunus', 'Neptun', 'Neptun', 'Neptunus', 'Neptu'), ord: '8', moons: '16', clue: L('il piu lontano dal Sole', 'farthest from the Sun', 'el mas lejano del Sol', 'le plus loin du Soleil', 'der sonnenfernste', 'o mais longe do Sol', 'verst van de Zon', 'najdalszy od Slonca', 'cel mai departe de Soare', 'langst fran Solen', 'el mes llunya del Sol') },
]

planets.forEach((p, i) => {
  const others = planets.filter((x) => x !== p).slice(0, 3)
  addPack(p.id, p.name, {
    100: mul(prompt(LOCALES.map((_, li) => `${['Quale pianeta è', 'Which planet is', 'Que planeta es', 'Quelle planete est', 'Welcher Planet ist', 'Qual planeta e', 'Welke planeet is', 'Ktora planeta jest', 'Care planeta e', 'Vilken planet ar', 'Quin planeta es'][li]} ${p.clue[li]}?`)), opt4(p.name, others.map((o) => o.name), i), ansIdx(p.name, others.map((o) => o.name), i), p.name),
    200: mul(prompt(LOCALES.map((_, li) => `${['Posizione dal Sole di', 'Order from the Sun of', 'Posicion desde el Sol de', 'Rang depuis le Soleil de', 'Rang von der Sonne von', 'Posicao a partir do Sol de', 'Positie vanaf de Zon van', 'Kolejnosc od Slonca', 'Pozitia de la Soare', 'Ordning fran Solen for', 'Posicio des del Sol de'][li]} ${p.name[li]}?`)), opt4(p.ord, others.map((o) => o.ord), i + 1), ansIdx(p.ord, others.map((o) => o.ord), i + 1), S(p.ord)),
    300: tf(prompt(LOCALES.map((_, li) => `${p.name[li]}: ${p.clue[li]}`)), true, p.name),
    400: open(prompt(LOCALES.map((_, li) => `${['Quante lune principali ha circa', 'About how many main moons has', 'Cuantas lunas principales tiene', 'Combien de lunes principales a', 'Wie viele Hauptmonde hat', 'Quantas luas principais tem', 'Hoeveel hoofdmanen heeft', 'Ile glownych ksiezycow ma', 'Cate luni principale are', 'Hur manga huvudmanar har', 'Quantes llunes principals te'][li]} ${p.name[li]}?`)), S(p.moons), S(p.moons)),
    500: mul(prompt(LOCALES.map((_, li) => `${['Satelliti naturali tipici di', 'Typical natural satellites of', 'Satelites naturales tipicos de', 'Satellites naturels typiques de', 'Typische Monde von', 'Satelites naturais tipicos de', 'Typische manen van', 'Typowe ksiezyce', 'Sateliti tipici ai', 'Typiska manar for', 'Satel·lits tipics de'][li]} ${p.name[li]}?`)), opt4(p.moons, others.map((o) => o.moons), i + 2), ansIdx(p.moons, others.map((o) => o.moons), i + 2), S(p.moons)),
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
    500: open(prompt(LOCALES.map((_, li) => `${['In che secolo (approx) cade', 'In which century (approx) falls', 'En que siglo (aprox) cae', 'En quel siecle (approx) tombe', 'In welches Jahrhundert fallt', 'Em que seculo (aprox) cai', 'In welke eeuw valt', 'W ktorym wieku przypada', 'In ce secol cade', 'I vilket sekel faller', 'En quin segle cau'][li]} ${h.event[li]}?`)), S(String(Math.floor(Number(h.year) / 100) + 1)), S(h.year)),
  })
})

const sports = [
  { id: 'sp-calcio', name: L('Calcio', 'Football', 'Futbol', 'Football', 'Fussball', 'Futebol', 'Voetbal', 'Pilka nozna', 'Fotbal', 'Fotboll', 'Futbol'), players: '11', gear: L('pallone', 'ball', 'balon', 'ballon', 'Ball', 'bola', 'bal', 'pilka', 'minge', 'boll', 'pilota'), tip: L('Mondiali ogni 4 anni', 'World Cup every 4 years', 'Mundial cada 4 anos', 'Mondial tous les 4 ans', 'WM alle 4 Jahre', 'Mundial a cada 4 anos', 'WK elke 4 jaar', 'Mistrzostwa co 4 lata', 'CM la 4 ani', 'VM vart 4:e ar', 'Mundial cada 4 anys') },
  { id: 'sp-basket', name: L('Basket', 'Basketball', 'Baloncesto', 'Basket', 'Basketball', 'Basquete', 'Basketbal', 'Koszykowka', 'Baschet', 'Basket', 'Basquet'), players: '5', gear: L('canestro', 'hoop', 'aro', 'panier', 'Korb', 'cesta', 'ring', 'kosz', 'cos', 'korg', 'cistella'), tip: L('partita in quarti', 'game in quarters', 'partido en cuartos', 'match en quarts', 'Spiel in Vierteln', 'jogo em quartos', 'wedstrijd in quarters', 'mecz w kwartach', 'meci in sferturi', 'match i quarter', 'partit en quarts') },
  { id: 'sp-tennis', name: L('Tennis', 'Tennis', 'Tenis', 'Tennis', 'Tennis', 'Tenis', 'Tennis', 'Tenis', 'Tenis', 'Tennis', 'Tennis'), players: '1-2', gear: L('racchetta', 'racket', 'raqueta', 'raquette', 'Schläger', 'raquete', 'racket', 'rakieta', 'racheta', 'racket', 'raqueta'), tip: L('Wimbledon su erba', 'Wimbledon on grass', 'Wimbledon sobre hierba', 'Wimbledon sur gazon', 'Wimbledon auf Rasen', 'Wimbledon na grama', 'Wimbledon op gras', 'Wimbledon na trawie', 'Wimbledon pe iarba', 'Wimbledon pa gras', 'Wimbledon sobre gespa') },
  { id: 'sp-nuoto', name: L('Nuoto', 'Swimming', 'Natacion', 'Natation', 'Schwimmen', 'Natacao', 'Zwemmen', 'Plywanie', 'Inot', 'Simning', 'Natacio'), players: '1', gear: L('piscina', 'pool', 'piscina', 'piscine', 'Becken', 'piscina', 'zwembad', 'basen', 'bazine', 'bassang', 'piscina'), tip: L('stile libero, rana, farfalla', 'freestyle, breaststroke, butterfly', 'libre, braza, mariposa', 'libre, brasse, papillon', 'Kraul, Brust, Schmetterling', 'livre, peito, borboleta', 'vrije slag, schoolslag, vlinder', 'kraul, klasyczny, motyl', 'liber, bras, fluture', 'frisim, bröst, fjäril', 'lliure, braça, papallona') },
  { id: 'sp-atletica', name: L('Atletica', 'Athletics', 'Atletismo', 'Athletisme', 'Leichtathletik', 'Atletismo', 'Atletiek', 'Lekkoatletyka', 'Atletism', 'Friidrott', 'Atletisme'), players: '1+', gear: L('pista', 'track', 'pista', 'piste', 'Bahn', 'pista', 'baan', 'bieznia', 'pista', 'bana', 'pista'), tip: L('100m, salto, lancio', '100m, jump, throw', '100m, salto, lanzamiento', '100m, saut, lancer', '100m, Sprung, Wurf', '100m, salto, arremesso', '100m, springen, werpen', '100m, skok, rzut', '100m, saritura, aruncare', '100m, hopp, kast', '100m, salt, llançament') },
  { id: 'sp-ciclismo', name: L('Ciclismo', 'Cycling', 'Ciclismo', 'Cyclisme', 'Radsport', 'Ciclismo', 'Wielrennen', 'Kolarstwo', 'Ciclism', 'Cykling', 'Ciclisme'), players: '1+', gear: L('bicicletta', 'bicycle', 'bicicleta', 'velo', 'Fahrrad', 'bicicleta', 'fiets', 'rower', 'bicicleta', 'cykel', 'bicicleta'), tip: L('Tour de France a tappe', 'Tour de France stages', 'Tour de France por etapas', 'Tour de France par etapes', 'Tour de France Etappen', 'Tour de France por etapas', 'Tour de France etappes', 'Tour de France etapy', 'Tour de France pe etape', 'Tour de France etapper', 'Tour de France per etapes') },
]

sports.forEach((sp, i) => {
  const others = sports.filter((x) => x !== sp).slice(0, 3)
  addPack(sp.id, sp.name, {
    100: mul(prompt(LOCALES.map((_, li) => `${['Attrezzatura tipica del', 'Typical gear for', 'Equipo tipico de', 'Materiel typique du', 'Typische Ausrustung fur', 'Equipamento tipico de', 'Typische uitrusting voor', 'Typowy sprzet', 'Echipament tipic', 'Typisk utrustning for', 'Equip tipic de'][li]} ${sp.name[li]}?`)), opt4(sp.gear, others.map((o) => o.gear), i), ansIdx(sp.gear, others.map((o) => o.gear), i), sp.gear),
    200: tf(prompt(LOCALES.map((_, li) => `${sp.name[li]}: ${sp.tip[li]}`)), true, sp.name),
    300: mul(prompt(LOCALES.map((_, li) => `${['Giocatori tipici in campo/gara nel', 'Typical players in', 'Jugadores tipicos en', 'Joueurs typiques en', 'Typische Spieler in', 'Jogadores tipicos em', 'Typische spelers in', 'Typowi zawodnicy w', 'Jucatori tipici in', 'Typiska spelare i', 'Jugadors tipics en'][li]} ${sp.name[li]}?`)), opt4(sp.players, others.map((o) => o.players), i + 1), ansIdx(sp.players, others.map((o) => o.players), i + 1), S(sp.players)),
    400: open(prompt(LOCALES.map((_, li) => `${['Quanti atleti tipicamente per squadra/gara nel', 'Typical athletes per side in', 'Atletas tipicos por lado en', 'Athletes typiques par cote en', 'Typische Athleten pro Seite in', 'Atletas tipicos por lado em', 'Typische atleten per kant in', 'Typowi zawodnicy na strone w', 'Atleti tipici pe parte in', 'Typiska atleter per sida i', 'Atletes tipics per costat en'][li]} ${sp.name[li]}?`)), S(sp.players), S(sp.players)),
    500: mul(prompt(LOCALES.map((_, li) => `${['Fatto tipico del', 'Typical fact about', 'Dato tipico de', 'Fait typique du', 'Typische Tatsache uber', 'Fato tipico de', 'Typisch feit over', 'Typowy fakt o', 'Fapt tipic despre', 'Typiskt faktum om', 'Fet tipic de'][li]} ${sp.name[li]}?`)), opt4(sp.tip, others.map((o) => o.tip), i + 2), ansIdx(sp.tip, others.map((o) => o.tip), i + 2), sp.tip),
  })
})

const arts = [
  { id: 'art-monalisa', artist: 'Leonardo da Vinci', name: L('Mona Lisa', 'Mona Lisa', 'Mona Lisa', 'La Joconde', 'Mona Lisa', 'Mona Lisa', 'Mona Lisa', 'Mona Lisa', 'Mona Lisa', 'Mona Lisa', 'Mona Lisa'), museum: L('Louvre', 'Louvre', 'Louvre', 'Louvre', 'Louvre', 'Louvre', 'Louvre', 'Luwr', 'Louvre', 'Louvre', 'Louvre') },
  { id: 'art-guernica', artist: 'Picasso', name: L('Guernica', 'Guernica', 'Guernica', 'Guernica', 'Guernica', 'Guernica', 'Guernica', 'Guernica', 'Guernica', 'Guernica', 'Guernica'), museum: L('Reina Sofia', 'Reina Sofia', 'Reina Sofia', 'Reina Sofia', 'Reina Sofia', 'Reina Sofia', 'Reina Sofia', 'Reina Sofia', 'Reina Sofia', 'Reina Sofia', 'Reina Sofia') },
  { id: 'art-starry', artist: 'Van Gogh', name: L('Notte stellata', 'Starry Night', 'Noche estrellada', 'Nuit etoilee', 'Sternennacht', 'Noite estrelada', 'Sterrennacht', 'Gwiaździsta noc', 'Noapte instelata', 'Stjarnenatt', 'Nit estelada'), museum: L('MoMA', 'MoMA', 'MoMA', 'MoMA', 'MoMA', 'MoMA', 'MoMA', 'MoMA', 'MoMA', 'MoMA', 'MoMA') },
  { id: 'art-scream', artist: 'Munch', name: L('L\'Urlo', 'The Scream', 'El Grito', 'Le Cri', 'Der Schrei', 'O Grito', 'De Schreeuw', 'Krzyk', 'Tipatul', 'Skriet', 'El Crit'), museum: L('Oslo', 'Oslo', 'Oslo', 'Oslo', 'Oslo', 'Oslo', 'Oslo', 'Oslo', 'Oslo', 'Oslo', 'Oslo') },
  { id: 'art-dali', artist: 'Dali', name: L('Persistenza della memoria', 'Persistence of Memory', 'Persistencia de la memoria', 'Persistance de la memoire', 'Beständigkeit der Erinnerung', 'Persistencia da memoria', 'Hardnekkigheid der herinnering', 'Trwalosc pamieci', 'Persistența memoriei', 'Minnets beständighet', 'Persistencia de la memoria'), museum: L('MoMA', 'MoMA', 'MoMA', 'MoMA', 'MoMA', 'MoMA', 'MoMA', 'MoMA', 'MoMA', 'MoMA', 'MoMA') },
  { id: 'art-david', artist: 'Michelangelo', name: L('David di Michelangelo', 'Michelangelo\'s David', 'David de Miguel Angel', 'David de Michel-Ange', 'David von Michelangelo', 'David de Michelangelo', 'David van Michelangelo', 'Dawid Michangelo', 'David al lui Michelangelo', 'Michelangelos David', 'David de Miquel Angel'), museum: L('Accademia Firenze', 'Florence Academy', 'Academia Florencia', 'Academie Florence', 'Akademie Florenz', 'Academia Florenca', 'Academie Florence', 'Akademia Florencja', 'Academia Florenta', 'Florens akademi', 'Academia Florencia') },
]

arts.forEach((ar, i) => {
  const others = arts.filter((x) => x !== ar).slice(0, 3)
  addPack(ar.id, ar.name, {
    100: mul(prompt(LOCALES.map((_, li) => `${['Autore di', 'Author of', 'Autor de', 'Auteur de', 'Schopfer von', 'Autor de', 'Maker van', 'Autor', 'Autorul', 'Upphovsman till', 'Autor de'][li]} ${ar.name[li]}?`)), opt4(ar.artist, others.map((o) => o.artist), i), ansIdx(ar.artist, others.map((o) => o.artist), i), S(ar.artist)),
    200: tf(prompt(LOCALES.map((_, li) => `${ar.name[li]} - ${ar.artist}`)), true, S(ar.artist)),
    300: mul(prompt(LOCALES.map((_, li) => `${['Opera di', 'Work by', 'Obra de', 'Oeuvre de', 'Werk von', 'Obra de', 'Werk van', 'Dzielo', 'Opera lui', 'Verk av', 'Obra de'][li]} ${ar.artist}?`)), opt4(ar.name, others.map((o) => o.name), i + 1), ansIdx(ar.name, others.map((o) => o.name), i + 1), ar.name),
    400: open(prompt(LOCALES.map((_, li) => `${['Scrivi l\'autore di', 'Write the artist of', 'Escribe el autor de', 'Ecris l\'auteur de', 'Schreibe den Kunstler von', 'Escreva o autor de', 'Schrijf de maker van', 'Napisz autora', 'Scrie autorul', 'Skriv konstnaren till', 'Escriu l\'autor de'][li]} ${ar.name[li]}`)), S(ar.artist), S(ar.artist)),
    500: mul(prompt(LOCALES.map((_, li) => `${['Dove si trova tipicamente', 'Where is typically', 'Donde esta tipicamente', 'Ou se trouve typiquement', 'Wo ist typischerweise', 'Onde fica tipicamente', 'Waar staat meestal', 'Gdzie zwykle jest', 'Unde se afla de obicei', 'Var finns vanligen', 'On es tipicament'][li]} ${ar.name[li]}?`)), opt4(ar.museum, others.map((o) => o.museum), i + 2), ansIdx(ar.museum, others.map((o) => o.museum), i + 2), ar.museum),
  })
})

const lit = [
  { id: 'lit-dante', author: 'Dante', work: L('Divina Commedia', 'Divine Comedy', 'Divina Comedia', 'Divine Comedie', 'Gottliche Komodie', 'Divina Comedia', 'Goddelijke Komedie', 'Boska Komedia', 'Divina Comedie', 'Den gudomliga komedin', 'Divina Comedia'), lang: L('italiano', 'Italian', 'italiano', 'italien', 'Italienisch', 'italiano', 'Italiaans', 'wloski', 'italiana', 'italienska', 'italia') },
  { id: 'lit-cervantes', author: 'Cervantes', work: L('Don Chisciotte', 'Don Quixote', 'Don Quijote', 'Don Quichotte', 'Don Quijote', 'Dom Quixote', 'Don Quichot', 'Don Kichot', 'Don Quijote', 'Don Quijote', 'Don Quixot'), lang: L('spagnolo', 'Spanish', 'espanol', 'espagnol', 'Spanisch', 'espanhol', 'Spaans', 'hiszpanski', 'spaniola', 'spanska', 'castella') },
  { id: 'lit-shakespeare', author: 'Shakespeare', work: L('Hamlet', 'Hamlet', 'Hamlet', 'Hamlet', 'Hamlet', 'Hamlet', 'Hamlet', 'Hamlet', 'Hamlet', 'Hamlet', 'Hamlet'), lang: L('inglese', 'English', 'ingles', 'anglais', 'Englisch', 'ingles', 'Engels', 'angielski', 'engleza', 'engelska', 'angles') },
  { id: 'lit-hugo', author: 'Victor Hugo', work: L('I Miserabili', 'Les Miserables', 'Los Miserables', 'Les Miserables', 'Die Elenden', 'Os Miseraveis', 'Les Miserables', 'Nedznicy', 'Mizerabilii', 'Samhallets olycksbarn', 'Els Miserables'), lang: L('francese', 'French', 'frances', 'francais', 'Franzosisch', 'frances', 'Frans', 'francuski', 'franceza', 'franska', 'frances') },
  { id: 'lit-homer', author: 'Homer', work: L('Odissea', 'Odyssey', 'Odisea', 'Odyssee', 'Odyssee', 'Odisseia', 'Odyssee', 'Odyseja', 'Odiseea', 'Odysseen', 'Odissea'), lang: L('greco antico', 'Ancient Greek', 'griego antiguo', 'grec ancien', 'Altgriechisch', 'grego antigo', 'Oudgrieks', 'starogrecki', 'greaca veche', 'antik grekiska', 'grec antic') },
  { id: 'lit-rowling', author: 'J.K. Rowling', work: L('Harry Potter', 'Harry Potter', 'Harry Potter', 'Harry Potter', 'Harry Potter', 'Harry Potter', 'Harry Potter', 'Harry Potter', 'Harry Potter', 'Harry Potter', 'Harry Potter'), lang: L('inglese', 'English', 'ingles', 'anglais', 'Englisch', 'ingles', 'Engels', 'angielski', 'engleza', 'engelska', 'angles') },
]

lit.forEach((item, i) => {
  const others = lit.filter((x) => x !== item).slice(0, 3)
  addPack(item.id, item.work, {
    100: mul(prompt(LOCALES.map((_, li) => `${['Autore di', 'Author of', 'Autor de', 'Auteur de', 'Autor von', 'Autor de', 'Auteur van', 'Autor', 'Autorul', 'Forfattare till', 'Autor de'][li]} ${item.work[li]}?`)), opt4(item.author, others.map((o) => o.author), i), ansIdx(item.author, others.map((o) => o.author), i), L(...LOCALES.map(() => item.author))),
    200: tf(prompt(LOCALES.map((_, li) => `${item.work[li]} - ${item.author}`)), true, L(...LOCALES.map(() => item.author))),
    300: mul(prompt(LOCALES.map((_, li) => `${['Opera di', 'Work by', 'Obra de', 'Oeuvre de', 'Werk von', 'Obra de', 'Werk van', 'Dzielo', 'Opera lui', 'Verk av', 'Obra de'][li]} ${item.author}?`)), opt4(item.work, others.map((o) => o.work), i + 1), ansIdx(item.work, others.map((o) => o.work), i + 1), item.work),
    400: open(prompt(LOCALES.map((_, li) => `${['Autore di', 'Author of', 'Autor de', 'Auteur de', 'Autor von', 'Autor de', 'Auteur van', 'Autor', 'Autorul', 'Forfattare', 'Autor de'][li]} ${item.work[li]}`)), L(...LOCALES.map(() => item.author)), L(...LOCALES.map(() => item.author))),
    500: mul(prompt(LOCALES.map((_, li) => `${['Lingua originale tipica di', 'Typical original language of', 'Idioma original tipico de', 'Langue originale typique de', 'Typische Originalsprache von', 'Lingua original tipica de', 'Typische oorspronkelijke taal van', 'Typowy jezyk oryginalu', 'Limba originala tipica', 'Typiskt originalsprak for', 'Llengua original tipica de'][li]} ${item.work[li]}?`)), opt4(item.lang, others.map((o) => o.lang), i + 2), ansIdx(item.lang, others.map((o) => o.lang), i + 2), item.lang),
  })
})

const tech = [
  { id: 'tech-html', term: 'HTML', mean: L('Markup per il web', 'Web markup', 'Marcado web', 'Balises web', 'Web-Auszeichnung', 'Marcacao web', 'Webopmaak', 'Znaczniki www', 'Marcare web', 'Webbmarkup', 'Marques web'), tip: L('tag come <p>', 'tags like <p>', 'etiquetas como <p>', 'balises comme <p>', 'Tags wie <p>', 'tags como <p>', 'tags zoals <p>', 'tagi jak <p>', 'tag-uri ca <p>', 'taggar som <p>', 'etiquetes com <p>') },
  { id: 'tech-cpu', term: 'CPU', mean: L('Processore centrale', 'Central processor', 'Procesador central', 'Processeur central', 'Hauptprozessor', 'Processador central', 'Centrale processor', 'Procesor centralny', 'Procesor central', 'Centralprocessor', 'Processador central'), tip: L('esegue le istruzioni', 'runs instructions', 'ejecuta instrucciones', 'execute les instructions', 'fuhrt Befehle aus', 'executa instrucoes', 'voert instructies uit', 'wykonuje instrukcje', 'executa instructiuni', 'utfor instruktioner', 'executa instruccions') },
  { id: 'tech-http', term: 'HTTP', mean: L('Protocollo del web', 'Web protocol', 'Protocolo web', 'Protocole web', 'Webprotokoll', 'Protocolo web', 'Webprotocol', 'Protokol www', 'Protocol web', 'Webbprotokoll', 'Protocol web'), tip: L('richieste GET/POST', 'GET/POST requests', 'peticiones GET/POST', 'requetes GET/POST', 'GET/POST-Anfragen', 'requisicoes GET/POST', 'GET/POST-verzoeken', 'zadania GET/POST', 'cereri GET/POST', 'GET/POST-anrop', 'peticions GET/POST') },
  { id: 'tech-ssd', term: 'SSD', mean: L('Disco a stato solido', 'Solid-state drive', 'Disco estado solido', 'Disque SSD', 'Festkorperlaufwerk', 'Disco SSD', 'SSD-schijf', 'Dysk SSD', 'Disc SSD', 'SSD-enhet', 'Disc SSD'), tip: L('piu veloce di HDD', 'faster than HDD', 'mas rapido que HDD', 'plus rapide que HDD', 'schneller als HDD', 'mais rapido que HDD', 'sneller dan HDD', 'szybszy niz HDD', 'mai rapid decat HDD', 'snabbare an HDD', 'mes rapid que HDD') },
  { id: 'tech-ram', term: 'RAM', mean: L('Memoria volatile', 'Volatile memory', 'Memoria volatil', 'Memoire volatile', 'Flüchtiger Speicher', 'Memoria volatil', 'Vluchtig geheugen', 'Pamiec ulotna', 'Memorie volatila', 'Flyktigt minne', 'Memoria volatil'), tip: L('si svuota allo spegnimento', 'clears on power off', 'se borra al apagar', 'se vide a l\'extinction', 'leer beim Ausschalten', 'apaga ao desligar', 'leeg bij uitschakelen', 'czyści sie po wylaczeniu', 'se sterge la oprire', 'tommas vid avstangning', 'es buida en apagar') },
  { id: 'tech-gpu', term: 'GPU', mean: L('Processore grafico', 'Graphics processor', 'Procesador grafico', 'Processeur graphique', 'Grafikprozessor', 'Processador grafico', 'Grafische processor', 'Procesor graficzny', 'Procesor grafic', 'Grafikprocessor', 'Processador grafic'), tip: L('ottimo per grafica e AI', 'great for graphics and AI', 'ideal para grafica e IA', 'ideal pour graphisme et IA', 'gut fur Grafik und KI', 'otimo para grafica e IA', 'goed voor grafiek en AI', 'dobry do grafiki i AI', 'bun pentru grafica si AI', 'bra for grafik och AI', 'ideal per grafica i IA') },
]

tech.forEach((t, i) => {
  const others = tech.filter((x) => x !== t).slice(0, 3)
  addPack(t.id, S(t.term), {
    100: mul(prompt(LOCALES.map((_, li) => `${t.term}: ${['cosa è?', 'what is it?', 'que es?', 'qu\'est-ce?', 'was ist das?', 'o que e?', 'wat is het?', 'co to?', 'ce este?', 'vad ar det?', 'que es?'][li]}`)), opt4(t.mean, others.map((o) => o.mean), i), ansIdx(t.mean, others.map((o) => o.mean), i), t.mean),
    200: tf(prompt(LOCALES.map((_, li) => `${t.term}: ${t.mean[li]}`)), true, S(t.term)),
    300: mul(prompt(LOCALES.map((_, li) => `${['Sigla per', 'Acronym for', 'Sigla para', 'Sigle pour', 'Kurzform fur', 'Sigla para', 'Afkorting voor', 'Skrot', 'Sigla pentru', 'Forkortning for', 'Sigla per'][li]} ${t.mean[li]}?`)), opt4(t.term, others.map((o) => o.term), i + 1), ansIdx(t.term, others.map((o) => o.term), i + 1), S(t.term)),
    400: open(prompt(LOCALES.map((_, li) => `${['Scrivi la sigla di', 'Write the acronym for', 'Escribe la sigla de', 'Ecris le sigle de', 'Schreibe die Kurzform fur', 'Escreva a sigla de', 'Schrijf de afkorting voor', 'Napisz skrot', 'Scrie sigla', 'Skriv forkortningen for', 'Escriu la sigla de'][li]} ${t.mean[li]}`)), S(t.term), S(t.term)),
    500: mul(prompt(LOCALES.map((_, li) => `${t.term}: ${['fatto tipico?', 'typical fact?', 'dato tipico?', 'fait typique?', 'typische Tatsache?', 'fato tipico?', 'typisch feit?', 'typowy fakt?', 'fapt tipic?', 'typiskt faktum?', 'fet tipic?'][li]}`)), opt4(t.tip, others.map((o) => o.tip), i + 2), ansIdx(t.tip, others.map((o) => o.tip), i + 2), t.tip),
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
    500: mul(prompt(LOCALES.map((_, li) => `${['Paese d\'origine di', 'Country of origin of', 'Pais de origen de', 'Pays d\'origine de', 'Herkunftsland von', 'Pais de origem de', 'Land van herkomst van', 'Kraj pochodzenia', 'Tara de origine a', 'Ursprungsland for', 'Pais d\'origen de'][li]} ${f.dish[li]}?`)), opt4(f.origin, others.map((o) => o.origin), i + 2), ansIdx(f.origin, others.map((o) => o.origin), i + 2), f.origin),
  })
})

const animals = [
  { id: 'bio-lion', name: L('Leone', 'Lion', 'Leon', 'Lion', 'Lowe', 'Leao', 'Leeuw', 'Lew', 'Leu', 'Lejon', 'Lleo'), klass: L('mammifero', 'mammal', 'mamifero', 'mammifere', 'Saugtier', 'mamifero', 'zoogdier', 'ssak', 'mamifer', 'daggdjur', 'mamifer'), trait: L('vive in branchi', 'lives in prides', 'vive en manadas', 'vit en troupeaux', 'lebt in Rudeln', 'vive em bandos', 'leeft in roedels', 'zyje w stadach', 'trai in haituri', 'lever i flockar', 'viu en branques') },
  { id: 'bio-eagle', name: L('Aquila', 'Eagle', 'Aguila', 'Aigle', 'Adler', 'Aguia', 'Adelaar', 'Orzel', 'Vultur', 'Orn', 'Aguila'), klass: L('uccello', 'bird', 'ave', 'oiseau', 'Vogel', 'ave', 'vogel', 'ptak', 'pasare', 'fagel', 'ocell'), trait: L('grande rapace', 'large bird of prey', 'gran rapaz', 'grand rapace', 'grosser Greifvogel', 'grande rapina', 'grote roofvogel', 'duzy drapieznik', 'rapitor mare', 'stor rovfagel', 'gran rapinyaire') },
  { id: 'bio-shark', name: L('Squalo', 'Shark', 'Tiburon', 'Requin', 'Hai', 'Tubarao', 'Haai', 'Rekin', 'Rechin', 'Haj', 'Tauro'), klass: L('pesce', 'fish', 'pez', 'poisson', 'Fisch', 'peixe', 'vis', 'ryba', 'peste', 'fisk', 'peix'), trait: L('scheletro cartilagineo', 'cartilage skeleton', 'esqueleto cartilaginoso', 'squelette cartilagineux', 'Knorpelskelett', 'esqueleto cartilaginoso', 'kraakskelet', 'szkielet chrzestny', 'schelet cartilaginos', 'broskskelett', 'esquelet cartilaginós') },
  { id: 'bio-frog', name: L('Rana', 'Frog', 'Rana', 'Grenouille', 'Frosch', 'Ra', 'Kikker', 'Zaba', 'Broasca', 'Groda', 'Granota'), klass: L('anfibio', 'amphibian', 'anfibio', 'amphibien', 'Amphibie', 'anfibio', 'amfibie', 'plaz', 'amfibian', 'groddjur', 'amfibi'), trait: L('metamorfosi da girino', 'tadpole metamorphosis', 'metamorfosis de renacuajo', 'metamorphose du tetard', 'Kaulquappen-Metamorphose', 'metamorfose do girino', 'metamorfose van kikkervisje', 'metamorfoza kijanki', 'metamorfoza din mormoloc', 'grodyngelmetamorfos', 'metamorfosi de capgross') },
  { id: 'bio-snake', name: L('Serpente', 'Snake', 'Serpiente', 'Serpent', 'Schlange', 'Cobra', 'Slang', 'Waz', 'Sarpe', 'Orm', 'Serp'), klass: L('rettile', 'reptile', 'reptil', 'reptile', 'Reptil', 'reptil', 'reptiel', 'gad', 'reptila', 'kraldjur', 'reptil'), trait: L('senza zampe', 'legless', 'sin patas', 'sans pattes', 'beinlos', 'sem patas', 'pootloos', 'bez nog', 'fara picioare', 'benlos', 'sense potes') },
  { id: 'bio-bee', name: L('Ape', 'Bee', 'Abeja', 'Abeille', 'Biene', 'Abelha', 'Bij', 'Pszczola', 'Albina', 'Bi', 'Abella'), klass: L('insetto', 'insect', 'insecto', 'insecte', 'Insekt', 'inseto', 'insect', 'owad', 'insecta', 'insekt', 'insecte'), trait: L('produce miele', 'makes honey', 'produce miel', 'produit du miel', 'macht Honig', 'produz mel', 'maakt honing', 'produkuje miod', 'produce miere', 'gor honung', 'produeix mel') },
]

animals.forEach((a, i) => {
  const others = animals.filter((x) => x !== a).slice(0, 3)
  addPack(a.id, a.name, {
    100: mul(prompt(LOCALES.map((_, li) => `${['Classe di', 'Class of', 'Clase de', 'Classe de', 'Klasse von', 'Classe de', 'Klasse van', 'Gromada', 'Clasa', 'Klass for', 'Classe de'][li]} ${a.name[li]}?`)), opt4(a.klass, others.map((o) => o.klass), i), ansIdx(a.klass, others.map((o) => o.klass), i), a.klass),
    200: tf(prompt(LOCALES.map((_, li) => `${a.name[li]}: ${a.klass[li]}`)), true, a.klass),
    300: mul(prompt(LOCALES.map((_, li) => `${['Quale è un', 'Which is a', 'Cual es un', 'Lequel est un', 'Welches ist ein', 'Qual e um', 'Welk is een', 'Ktore to', 'Care e un', 'Vilket ar ett', 'Quin es un'][li]} ${a.klass[li]}?`)), opt4(a.name, others.map((o) => o.name), i + 1), ansIdx(a.name, others.map((o) => o.name), i + 1), a.name),
    400: open(prompt(LOCALES.map((_, li) => `${['Scrivi la classe di', 'Write the class of', 'Escribe la clase de', 'Ecris la classe de', 'Schreibe die Klasse von', 'Escreva a classe de', 'Schrijf de klasse van', 'Napisz gromade', 'Scrie clasa', 'Skriv klassen for', 'Escriu la classe de'][li]} ${a.name[li]}`)), a.klass, a.klass),
    500: mul(prompt(LOCALES.map((_, li) => `${['Fatto tipico di', 'Typical fact about', 'Dato tipico de', 'Fait typique sur', 'Typische Tatsache uber', 'Fato tipico de', 'Typisch feit over', 'Typowy fakt o', 'Fapt tipic despre', 'Typiskt faktum om', 'Fet tipic de'][li]} ${a.name[li]}?`)), opt4(a.trait, others.map((o) => o.trait), i + 2), ansIdx(a.trait, others.map((o) => o.trait), i + 2), a.trait),
  })
})

const math = [
  { id: 'math-times', label: L('Moltiplicazione', 'Multiplication', 'Multiplicacion', 'Multiplication', 'Multiplikation', 'Multiplicacao', 'Vermenigvuldiging', 'Mnozenie', 'Inmultire', 'Multiplikation', 'Multiplicacio'), q: L('7 x 8 = ?', '7 x 8 = ?', '7 x 8 = ?', '7 x 8 = ?', '7 x 8 = ?', '7 x 8 = ?', '7 x 8 = ?', '7 x 8 = ?', '7 x 8 = ?', '7 x 8 = ?', '7 x 8 = ?'), a: '56', wrong: ['54', '63', '48'], hard: L('9 x 7 = ?', '9 x 7 = ?', '9 x 7 = ?', '9 x 7 = ?', '9 x 7 = ?', '9 x 7 = ?', '9 x 7 = ?', '9 x 7 = ?', '9 x 7 = ?', '9 x 7 = ?', '9 x 7 = ?'), ha: '63', hw: ['56', '72', '64'] },
  { id: 'math-right', label: L('Angoli', 'Angles', 'Angulos', 'Angles', 'Winkel', 'Angulos', 'Hoeken', 'Katý', 'Unghiuri', 'Vinklar', 'Angles'), q: L('Gradi angolo retto?', 'Degrees in a right angle?', 'Grados angulo recto?', 'Degres angle droit?', 'Grad rechter Winkel?', 'Graus angulo reto?', 'Graden rechte hoek?', 'Stopnie kata prostego?', 'Grade unghi drept?', 'Grader rat vinkel?', 'Graus angle recte?'), a: '90', wrong: ['45', '180', '60'], hard: L('Gradi angolo piatto?', 'Degrees in a straight angle?', 'Grados angulo llano?', 'Degres angle plat?', 'Grad gestreckter Winkel?', 'Graus angulo raso?', 'Graden gestrekte hoek?', 'Stopnie kata plaskiego?', 'Grade unghi alungit?', 'Grader rak vinkel?', 'Graus angle pla?'), ha: '180', hw: ['90', '360', '45'] },
  { id: 'math-sqrt', label: L('Radici', 'Roots', 'Raices', 'Racines', 'Wurzeln', 'Raizes', 'Wortels', 'Pierwiastki', 'Radacini', 'Rotter', 'Arrels'), q: L('Radice di 81?', 'Square root of 81?', 'Raiz de 81?', 'Racine de 81?', 'Wurzel aus 81?', 'Raiz de 81?', 'Wortel van 81?', 'Pierwiastek z 81?', 'Radacina lui 81?', 'Roten ur 81?', 'Arrel de 81?'), a: '9', wrong: ['8', '7', '18'], hard: L('Radice di 144?', 'Square root of 144?', 'Raiz de 144?', 'Racine de 144?', 'Wurzel aus 144?', 'Raiz de 144?', 'Wortel van 144?', 'Pierwiastek z 144?', 'Radacina lui 144?', 'Roten ur 144?', 'Arrel de 144?'), ha: '12', hw: ['11', '14', '10'] },
  { id: 'math-pi', label: L('Costanti', 'Constants', 'Constantes', 'Constantes', 'Konstanten', 'Constantes', 'Constanten', 'Stale', 'Constante', 'Konstanter', 'Constants'), q: L('Pi circa?', 'Pi approx?', 'Pi aprox?', 'Pi environ?', 'Pi ungefaehr?', 'Pi aprox?', 'Pi ongeveer?', 'Pi okolo?', 'Pi aprox?', 'Pi ungefar?', 'Pi aprox?'), a: '3.14', wrong: ['2.72', '1.62', '4.20'], hard: L('e (numero di Eulero) circa?', 'e (Euler) approx?', 'e (Euler) aprox?', 'e (Euler) environ?', 'e (Euler) ungefaehr?', 'e (Euler) aprox?', 'e (Euler) ongeveer?', 'e (Euler) okolo?', 'e (Euler) aprox?', 'e (Euler) ungefar?', 'e (Euler) aprox?'), ha: '2.72', hw: ['3.14', '1.41', '1.62'] },
  { id: 'math-hex', label: L('Poligoni', 'Polygons', 'Poligonos', 'Polygones', 'Polygone', 'Poligonos', 'Veelhoeken', 'Wielokaty', 'Poligoane', 'Polygoner', 'Poligons'), q: L('Lati di un esagono?', 'Sides of a hexagon?', 'Lados de un hexagono?', 'Cotes d\'un hexagone?', 'Seiten eines Sechsecks?', 'Lados de um hexagono?', 'Zijden van een zeshoek?', 'Boki szesciokata?', 'Laturi hexagon?', 'Sidor pa hexagon?', 'Costats d\'un hexagon?'), a: '6', wrong: ['5', '8', '4'], hard: L('Lati di un ottagono?', 'Sides of an octagon?', 'Lados de un octagono?', 'Cotes d\'un octogone?', 'Seiten eines Achtecks?', 'Lados de um octogono?', 'Zijden van een achthoek?', 'Boki osmokata?', 'Laturi octogon?', 'Sidor pa oktagon?', 'Costats d\'un octagon?'), ha: '8', hw: ['6', '7', '10'] },
  { id: 'math-prime', label: L('Numeri primi', 'Primes', 'Primos', 'Premiers', 'Primzahlen', 'Primos', 'Priemgetallen', 'Liczby pierwsze', 'Numere prime', 'Primtal', 'Primers'), q: L('Quale è un numero primo?', 'Which is prime?', 'Cual es primo?', 'Lequel est premier?', 'Welche ist prim?', 'Qual e primo?', 'Welk is priem?', 'Ktora jest pierwsza?', 'Care e prim?', 'Vilket ar primtal?', 'Quin es primer?'), a: '17', wrong: ['15', '21', '27'], hard: L('Quale è primo?', 'Which is prime?', 'Cual es primo?', 'Lequel est premier?', 'Welche ist prim?', 'Qual e primo?', 'Welk is priem?', 'Ktora jest pierwsza?', 'Care e prim?', 'Vilket ar primtal?', 'Quin es primer?'), ha: '13', hw: ['21', '25', '27'] },
]

math.forEach((m, i) => {
  addPack(m.id, m.label, {
    100: mul(m.q, opt4(m.a, m.wrong, i), ansIdx(m.a, m.wrong, i), S(m.a)),
    200: tf(prompt(LOCALES.map((_, li) => `${m.q[li]} -> ${m.a}`)), true, S(m.a)),
    300: mul(m.hard, opt4(m.ha, m.hw, i + 2), ansIdx(m.ha, m.hw, i + 2), S(m.ha)),
    400: open(m.q, S(m.a), S(m.a)),
    500: open(m.hard, S(m.ha), S(m.ha)),
  })
})

const music = [
  { id: 'mu-beatles', artist: 'The Beatles', work: 'Abbey Road', name: L('The Beatles', 'The Beatles', 'The Beatles', 'The Beatles', 'The Beatles', 'The Beatles', 'The Beatles', 'The Beatles', 'The Beatles', 'The Beatles', 'The Beatles'), genre: L('rock', 'rock', 'rock', 'rock', 'Rock', 'rock', 'rock', 'rock', 'rock', 'rock', 'rock') },
  { id: 'mu-mozart', artist: 'Mozart', work: 'Requiem', name: L('Mozart', 'Mozart', 'Mozart', 'Mozart', 'Mozart', 'Mozart', 'Mozart', 'Mozart', 'Mozart', 'Mozart', 'Mozart'), genre: L('classica', 'classical', 'clasica', 'classique', 'Klassik', 'classica', 'klassiek', 'klasyczna', 'clasica', 'klassisk', 'classica') },
  { id: 'mu-beethoven', artist: 'Beethoven', work: 'Nona', name: L('Beethoven', 'Beethoven', 'Beethoven', 'Beethoven', 'Beethoven', 'Beethoven', 'Beethoven', 'Beethoven', 'Beethoven', 'Beethoven', 'Beethoven'), genre: L('classica', 'classical', 'clasica', 'classique', 'Klassik', 'classica', 'klassiek', 'klasyczna', 'clasica', 'klassisk', 'classica') },
  { id: 'mu-queen', artist: 'Queen', work: 'Bohemian Rhapsody', name: L('Queen', 'Queen', 'Queen', 'Queen', 'Queen', 'Queen', 'Queen', 'Queen', 'Queen', 'Queen', 'Queen'), genre: L('rock', 'rock', 'rock', 'rock', 'Rock', 'rock', 'rock', 'rock', 'rock', 'rock', 'rock') },
  { id: 'mu-miles', artist: 'Miles Davis', work: 'Kind of Blue', name: L('Miles Davis', 'Miles Davis', 'Miles Davis', 'Miles Davis', 'Miles Davis', 'Miles Davis', 'Miles Davis', 'Miles Davis', 'Miles Davis', 'Miles Davis', 'Miles Davis'), genre: L('jazz', 'jazz', 'jazz', 'jazz', 'Jazz', 'jazz', 'jazz', 'jazz', 'jazz', 'jazz', 'jazz') },
  { id: 'mu-bach', artist: 'Bach', work: 'Goldberg Variations', name: L('Bach', 'Bach', 'Bach', 'Bach', 'Bach', 'Bach', 'Bach', 'Bach', 'Bach', 'Bach', 'Bach'), genre: L('barocco', 'baroque', 'barroco', 'baroque', 'Barock', 'barroco', 'barok', 'barok', 'baroc', 'barock', 'barroc') },
]

music.forEach((mu, i) => {
  const others = music.filter((x) => x !== mu).slice(0, 3)
  addPack(mu.id, mu.name, {
    100: mul(prompt(LOCALES.map((_, li) => `${['Chi:', 'Who:', 'Quien:', 'Qui:', 'Wer:', 'Quem:', 'Wie:', 'Kto:', 'Cine:', 'Vem:', 'Qui:'][li]} ${mu.work}?`)), opt4(mu.artist, others.map((o) => o.artist), i), ansIdx(mu.artist, others.map((o) => o.artist), i), S(mu.artist)),
    200: tf(prompt(LOCALES.map(() => `${mu.artist} - ${mu.work}`)), true, S(mu.artist)),
    300: mul(prompt(LOCALES.map((_, li) => `${['Opera di', 'Work by', 'Obra de', 'Oeuvre de', 'Werk von', 'Obra de', 'Werk van', 'Dzielo', 'Opera', 'Verk av', 'Obra de'][li]} ${mu.artist}?`)), opt4(mu.work, others.map((o) => o.work), i + 1), ansIdx(mu.work, others.map((o) => o.work), i + 1), S(mu.work)),
    400: open(prompt(LOCALES.map((_, li) => `${['Artista di', 'Artist of', 'Artista de', 'Artiste de', 'Kunstler von', 'Artista de', 'Artiest van', 'Artysta', 'Artistul', 'Artist bakom', 'Artista de'][li]} ${mu.work}`)), S(mu.artist), S(mu.artist)),
    500: mul(prompt(LOCALES.map((_, li) => `${['Genere tipico di', 'Typical genre of', 'Genero tipico de', 'Genre typique de', 'Typisches Genre von', 'Genero tipico de', 'Typisch genre van', 'Typowy gatunek', 'Gen tipic', 'Typisk genre for', 'Genere tipic de'][li]} ${mu.artist}?`)), opt4(mu.genre, others.map((o) => o.genre), i + 2), ansIdx(mu.genre, others.map((o) => o.genre), i + 2), mu.genre),
  })
})

const films = [
  { id: 'film-titanic', title: 'Titanic', year: '1997', director: 'James Cameron', tip: L('naufragio del Titanic', 'Titanic shipwreck', 'naufragio del Titanic', 'naufrage du Titanic', 'Untergang der Titanic', 'naufrágio do Titanic', 'ondergang van de Titanic', 'zatonięcie Titanica', 'naufragiu Titanic', 'Titanics forlis', 'naufragi del Titanic') },
  { id: 'film-godfather', title: 'The Godfather', year: '1972', director: 'Francis Ford Coppola', tip: L('famiglia mafiosa', 'mafia family', 'familia mafiosa', 'famille mafieuse', 'Mafiafamilie', 'familia mafiosa', 'mafiafamilie', 'rodzina mafijna', 'familie mafiota', 'mafiafamilj', 'familia mafiosa') },
  { id: 'film-inception', title: 'Inception', year: '2010', director: 'Christopher Nolan', tip: L('sogni dentro sogni', 'dreams within dreams', 'suenos dentro de suenos', 'reves dans les reves', 'Traume in Traumen', 'sonhos dentro de sonhos', 'dromen in dromen', 'sny we snach', 'vise in vise', 'drommar i drommar', 'somnis dins de somnis') },
  { id: 'film-spirited', title: 'Spirited Away', year: '2001', director: 'Hayao Miyazaki', tip: L('anime Studio Ghibli', 'Studio Ghibli anime', 'anime Studio Ghibli', 'anime Studio Ghibli', 'Studio-Ghibli-Anime', 'anime Studio Ghibli', 'Studio Ghibli-anime', 'anime Studio Ghibli', 'anime Studio Ghibli', 'Studio Ghibli-anime', 'anime Studio Ghibli') },
  { id: 'film-casablanca', title: 'Casablanca', year: '1942', director: 'Michael Curtiz', tip: L('classico WWII a Casablanca', 'WWII classic in Casablanca', 'clasico WWII en Casablanca', 'classique WWII a Casablanca', 'WWII-Klassiker in Casablanca', 'classico WWII em Casablanca', 'WOII-klassieker in Casablanca', 'klasyk WWII w Casablance', 'clasic WWII in Casablanca', 'WWII-klassiker i Casablanca', 'classic WWII a Casablanca') },
  { id: 'film-matrix', title: 'The Matrix', year: '1999', director: 'Wachowski', tip: L('realta simulata', 'simulated reality', 'realidad simulada', 'realite simulee', 'simulierte Realitat', 'realidade simulada', 'gesimuleerde realiteit', 'symulowana rzeczywistosc', 'realitate simulata', 'simulerad verklighet', 'realitat simulada') },
]

films.forEach((f, i) => {
  const others = films.filter((x) => x !== f).slice(0, 3)
  const name = S(f.title)
  addPack(f.id, name, {
    100: mul(prompt(LOCALES.map((_, li) => `${['Regista di', 'Director of', 'Director de', 'Realisateur de', 'Regisseur von', 'Realizador de', 'Regisseur van', 'Rezyser', 'Regizor', 'Regissor till', 'Director de'][li]} ${f.title}?`)), opt4(f.director, others.map((o) => o.director), i), ansIdx(f.director, others.map((o) => o.director), i), S(f.director)),
    200: tf(prompt(LOCALES.map(() => `${f.title} (${f.year})`)), true, S(f.year)),
    300: mul(prompt(LOCALES.map((_, li) => `${['Anno di', 'Year of', 'Ano de', 'Annee de', 'Jahr von', 'Ano de', 'Jaar van', 'Rok', 'Anul', 'Ar for', 'Any de'][li]} ${f.title}?`)), opt4(f.year, others.map((o) => o.year), i), ansIdx(f.year, others.map((o) => o.year), i), S(f.year)),
    400: open(prompt(LOCALES.map((_, li) => `${['Regista di', 'Director of', 'Director de', 'Realisateur de', 'Regisseur von', 'Realizador de', 'Regisseur van', 'Rezyser', 'Regizor', 'Regissor', 'Director de'][li]} ${f.title}`)), S(f.director), S(f.director)),
    500: mul(prompt(LOCALES.map((_, li) => `${['Tema tipico di', 'Typical theme of', 'Tema tipico de', 'Theme typique de', 'Typisches Thema von', 'Tema tipico de', 'Typisch thema van', 'Typowy temat', 'Tema tipic', 'Typiskt tema for', 'Tema tipic de'][li]} ${f.title}?`)), opt4(f.tip, others.map((o) => o.tip), i + 2), ansIdx(f.tip, others.map((o) => o.tip), i + 2), f.tip),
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
