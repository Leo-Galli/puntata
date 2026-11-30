/**
 * Builds a compact multilingual question bank (200 themes x 8 cats x 5 values).
 * Output: src/data/sets/bank.json
 * shortcut: translations are curated templates, expand with native review when shipping commercially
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

const mul = (text, options, answerIdx, explanation, source) => ({
  type: 'multiple',
  t: text,
  o: options,
  a: String.fromCharCode(97 + answerIdx),
  e: explanation,
  s: source,
})

const tf = (text, answerTrue, explanation, source) => ({
  type: 'truefalse',
  t: text,
  a: answerTrue ? 'true' : 'false',
  e: explanation,
  s: source,
})

const open = (text, answer, explanation, source) => ({
  type: 'open',
  t: text,
  a: answer,
  e: explanation,
  s: source,
})

const src = 'https://www.britannica.com'

// --- Domain data (names often shared; prompts translated) ---
const countries = [
  { name: L('Italia', 'Italy', 'Italia', 'Italie', 'Italien', 'Italia', 'Italie', 'Wlochy', 'Italia', 'Italien', 'Italia'), capital: L('Roma', 'Rome', 'Roma', 'Rome', 'Rom', 'Roma', 'Rome', 'Rzym', 'Roma', 'Rom', 'Roma') },
  { name: L('Francia', 'France', 'Francia', 'France', 'Frankreich', 'Franca', 'Frankrijk', 'Francja', 'Franta', 'Frankrike', 'Franca'), capital: L('Parigi', 'Paris', 'Paris', 'Paris', 'Paris', 'Paris', 'Parijs', 'Paryz', 'Paris', 'Paris', 'Paris') },
  { name: L('Spagna', 'Spain', 'Espana', 'Espagne', 'Spanien', 'Espanha', 'Spanje', 'Hiszpania', 'Spania', 'Spanien', 'Espanya'), capital: L('Madrid', 'Madrid', 'Madrid', 'Madrid', 'Madrid', 'Madrid', 'Madrid', 'Madryt', 'Madrid', 'Madrid', 'Madrid') },
  { name: L('Germania', 'Germany', 'Alemania', 'Allemagne', 'Deutschland', 'Alemanha', 'Duitsland', 'Niemcy', 'Germania', 'Tyskland', 'Alemanya'), capital: L('Berlino', 'Berlin', 'Berlin', 'Berlin', 'Berlin', 'Berlim', 'Berlijn', 'Berlin', 'Berlin', 'Berlin', 'Berlin') },
  { name: L('Portogallo', 'Portugal', 'Portugal', 'Portugal', 'Portugal', 'Portugal', 'Portugal', 'Portugalia', 'Portugalia', 'Portugal', 'Portugal'), capital: L('Lisbona', 'Lisbon', 'Lisboa', 'Lisbonne', 'Lissabon', 'Lisboa', 'Lissabon', 'Lizbona', 'Lisabona', 'Lissabon', 'Lisboa') },
  { name: L('Giappone', 'Japan', 'Japon', 'Japon', 'Japan', 'Japao', 'Japan', 'Japonia', 'Japonia', 'Japan', 'Japo'), capital: L('Tokyo', 'Tokyo', 'Tokio', 'Tokyo', 'Tokio', 'Toquio', 'Tokio', 'Tokio', 'Tokyo', 'Tokyo', 'Toquio') },
  { name: L('Canada', 'Canada', 'Canada', 'Canada', 'Kanada', 'Canada', 'Canada', 'Kanada', 'Canada', 'Kanada', 'Canada'), capital: L('Ottawa', 'Ottawa', 'Ottawa', 'Ottawa', 'Ottawa', 'Ottawa', 'Ottawa', 'Ottawa', 'Ottawa', 'Ottawa', 'Ottawa') },
  { name: L('Egitto', 'Egypt', 'Egipto', 'Egypte', 'Agypten', 'Egito', 'Egypte', 'Egipt', 'Egipt', 'Egypten', 'Egipte'), capital: L('Il Cairo', 'Cairo', 'El Cairo', 'Le Caire', 'Kairo', 'Cairo', 'Caïro', 'Kair', 'Cairo', 'Kairo', 'El Caire') },
  { name: L('Brasile', 'Brazil', 'Brasil', 'Bresil', 'Brasilien', 'Brasil', 'Brazilië', 'Brazylia', 'Brazilia', 'Brasilien', 'Brasil'), capital: L('Brasilia', 'Brasilia', 'Brasilia', 'Brasilia', 'Brasilia', 'Brasilia', 'Brasilia', 'Brasilia', 'Brasilia', 'Brasilia', 'Brasilia') },
  { name: L('Australia', 'Australia', 'Australia', 'Australie', 'Australien', 'Australia', 'Australië', 'Australia', 'Australia', 'Australien', 'Australia'), capital: L('Canberra', 'Canberra', 'Canberra', 'Canberra', 'Canberra', 'Camberra', 'Canberra', 'Canberra', 'Canberra', 'Canberra', 'Canberra') },
]

const planets = [
  L('Mercurio', 'Mercury', 'Mercurio', 'Mercure', 'Merkur', 'Mercurio', 'Mercurius', 'Merkury', 'Mercur', 'Merkurius', 'Mercuri'),
  L('Venere', 'Venus', 'Venus', 'Venus', 'Venus', 'Venus', 'Venus', 'Wenus', 'Venus', 'Venus', 'Venus'),
  L('Terra', 'Earth', 'Tierra', 'Terre', 'Erde', 'Terra', 'Aarde', 'Ziemia', 'Pamant', 'Jorden', 'Terra'),
  L('Marte', 'Mars', 'Marte', 'Mars', 'Mars', 'Marte', 'Mars', 'Mars', 'Marte', 'Mars', 'Mart'),
  L('Giove', 'Jupiter', 'Jupiter', 'Jupiter', 'Jupiter', 'Jupiter', 'Jupiter', 'Jowisz', 'Jupiter', 'Jupiter', 'Jupiter'),
  L('Saturno', 'Saturn', 'Saturno', 'Saturne', 'Saturn', 'Saturno', 'Saturnus', 'Saturn', 'Saturn', 'Saturnus', 'Saturn'),
]

const elements = [
  { sym: 'O', name: L('Ossigeno', 'Oxygen', 'Oxigeno', 'Oxygene', 'Sauerstoff', 'Oxigenio', 'Zuurstof', 'Tlen', 'Oxigen', 'Syre', 'Oxigen') },
  { sym: 'H', name: L('Idrogeno', 'Hydrogen', 'Hidrogeno', 'Hydrogene', 'Wasserstoff', 'Hidrogenio', 'Waterstof', 'Wodor', 'Hidrogen', 'Vate', 'Hidrogen') },
  { sym: 'C', name: L('Carbonio', 'Carbon', 'Carbono', 'Carbone', 'Kohlenstoff', 'Carbono', 'Koolstof', 'Wegiel', 'Carbon', 'Kol', 'Carboni') },
  { sym: 'Fe', name: L('Ferro', 'Iron', 'Hierro', 'Fer', 'Eisen', 'Ferro', 'IJzer', 'Zelazo', 'Fier', 'Jarn', 'Ferro') },
  { sym: 'Au', name: L('Oro', 'Gold', 'Oro', 'Or', 'Gold', 'Ouro', 'Goud', 'Zloto', 'Aur', 'Guld', 'Or') },
  { sym: 'N', name: L('Azoto', 'Nitrogen', 'Nitrogeno', 'Azote', 'Stickstoff', 'Nitrogenio', 'Stikstof', 'Azot', 'Azot', 'Kvave', 'Nitrogen') },
]

const inventors = [
  { who: L('Guglielmo Marconi', 'Guglielmo Marconi', 'Guglielmo Marconi', 'Guglielmo Marconi', 'Guglielmo Marconi', 'Guglielmo Marconi', 'Guglielmo Marconi', 'Guglielmo Marconi', 'Guglielmo Marconi', 'Guglielmo Marconi', 'Guglielmo Marconi'), what: L('radio', 'radio', 'radio', 'radio', 'Radio', 'radio', 'radio', 'radio', 'radio', 'radio', 'radio') },
  { who: L('Alexander Graham Bell', 'Alexander Graham Bell', 'Alexander Graham Bell', 'Alexander Graham Bell', 'Alexander Graham Bell', 'Alexander Graham Bell', 'Alexander Graham Bell', 'Alexander Graham Bell', 'Alexander Graham Bell', 'Alexander Graham Bell', 'Alexander Graham Bell'), what: L('telefono', 'telephone', 'telefono', 'telephone', 'Telefon', 'telefone', 'telefoon', 'telefon', 'telefon', 'telefon', 'telefon') },
  { who: L('Thomas Edison', 'Thomas Edison', 'Thomas Edison', 'Thomas Edison', 'Thomas Edison', 'Thomas Edison', 'Thomas Edison', 'Thomas Edison', 'Thomas Edison', 'Thomas Edison', 'Thomas Edison'), what: L('lampadina pratica', 'practical light bulb', 'bombilla practica', 'ampoule pratique', 'praktische Gluhbirne', 'lampada pratica', 'praktische gloeilamp', 'praktyczna zarowka', 'bec practică', 'praktisk glodlampa', 'bombeta practica') },
  { who: L('Wright', 'Wright brothers', 'hermanos Wright', 'freres Wright', 'Gebruder Wright', 'irmaos Wright', 'gebroeders Wright', 'bracia Wright', 'fratii Wright', 'broderna Wright', 'germans Wright'), what: L('aereo a motore', 'powered airplane', 'avion a motor', 'avion a moteur', 'Motorflugzeug', 'aviao a motor', 'gemotoriseerd vliegtuig', 'samolot silnikowy', 'avion cu motor', 'motordrivet flygplan', 'avio amb motor') },
]

const sports = [
  { name: L('Calcio', 'Football (soccer)', 'Futbol', 'Football', 'Fussball', 'Futebol', 'Voetbal', 'Pilka nozna', 'Fotbal', 'Fotboll', 'Futbol'), ball: true },
  { name: L('Basket', 'Basketball', 'Baloncesto', 'Basket-ball', 'Basketball', 'Basquetebol', 'Basketbal', 'Koszykowka', 'Baschet', 'Basket', 'Basquet'), ball: true },
  { name: L('Tennis', 'Tennis', 'Tenis', 'Tennis', 'Tennis', 'Tenis', 'Tennis', 'Tenis', 'Tenis', 'Tennis', 'Tennis'), ball: true },
  { name: L('Nuoto', 'Swimming', 'Natacion', 'Natation', 'Schwimmen', 'Natacao', 'Zwemmen', 'Plywanie', 'Inot', 'Simning', 'Natacio'), ball: false },
]

const films = [
  { title: 'Titanic', year: '1997', director: 'James Cameron' },
  { title: 'The Godfather', year: '1972', director: 'Francis Ford Coppola' },
  { title: 'Inception', year: '2010', director: 'Christopher Nolan' },
  { title: 'Spirited Away', year: '2001', director: 'Hayao Miyazaki' },
  { title: 'Casablanca', year: '1942', director: 'Michael Curtiz' },
]

const music = [
  { artist: 'The Beatles', work: 'Abbey Road' },
  { artist: 'Mozart', work: 'Requiem' },
  { artist: 'Beethoven', work: 'Nona Sinfonia' },
  { artist: 'Queen', work: 'Bohemian Rhapsody' },
  { artist: 'Miles Davis', work: 'Kind of Blue' },
]

const history = [
  { year: '1492', event: L('Colombo raggiunge l\'America', 'Columbus reaches the Americas', 'Colon llega a America', 'Colomb atteint l\'Amerique', 'Kolumbus erreicht Amerika', 'Colombo chega a America', 'Columbus bereikt Amerika', 'Kolumb dociera do Ameryki', 'Colomb ajunge in America', 'Columbus nar Amerika', 'Colom arriba a America') },
  { year: '1789', event: L('Rivoluzione francese', 'French Revolution', 'Revolucion francesa', 'Revolution francaise', 'Franzosische Revolution', 'Revolucao francesa', 'Franse Revolutie', 'Rewolucja francuska', 'Revolutia franceza', 'Franska revolutionen', 'Revolucio francesa') },
  { year: '1969', event: L('Primo sbarco sulla Luna', 'First Moon landing', 'Primer alunizaje', 'Premier alunissage', 'Erste Mondlandung', 'Primeiro pouso na Lua', 'Eerste maanlanding', 'Pierwsze ladowanie na Ksiezycu', 'Prima aselenizare', 'Forsta manlandningen', 'Primer allunatge') },
  { year: '1989', event: L('Caduta del Muro di Berlino', 'Fall of the Berlin Wall', 'Caida del Muro de Berlin', 'Chute du mur de Berlin', 'Fall der Berliner Mauer', 'Queda do Muro de Berlim', 'Val van de Berlijnse Muur', 'Upadek Muru Berlinskiego', 'Caderea Zidului Berlinului', 'Berlinmurens fall', 'Caiguda del Mur de Berlin') },
]

const animals = [
  { name: L('Leone', 'Lion', 'Leon', 'Lion', 'Lowe', 'Leao', 'Leeuw', 'Lew', 'Leu', 'Lejon', 'Lleo'), class: L('mammifero', 'mammal', 'mamifero', 'mammifere', 'Saugtier', 'mamifero', 'zoogdier', 'ssak', 'mamifer', 'daggdjur', 'mamifer') },
  { name: L('Aquila', 'Eagle', 'Aguila', 'Aigle', 'Adler', 'Aguia', 'Adelaar', 'Orzel', 'Vultur', 'Orn', 'Aguila'), class: L('uccello', 'bird', 'ave', 'oiseau', 'Vogel', 'ave', 'vogel', 'ptak', 'pasare', 'fagel', 'ocell') },
  { name: L('Squalo', 'Shark', 'Tiburon', 'Requin', 'Hai', 'Tubarao', 'Haai', 'Rekin', 'Rechin', 'Haj', 'Tauro'), class: L('pesce', 'fish', 'pez', 'poisson', 'Fisch', 'peixe', 'vis', 'ryba', 'peste', 'fisk', 'peix') },
  { name: L('Rana', 'Frog', 'Rana', 'Grenouille', 'Frosch', 'Ra', 'Kikker', 'Zaba', 'Broasca', 'Groda', 'Granota'), class: L('anfibio', 'amphibian', 'anfibio', 'amphibien', 'Amphibie', 'anfibio', 'amfibie', 'plaz', 'amfibian', 'groddjur', 'amfibi') },
]

const food = [
  { dish: L('Pizza', 'Pizza', 'Pizza', 'Pizza', 'Pizza', 'Pizza', 'Pizza', 'Pizza', 'Pizza', 'Pizza', 'Pizza'), origin: L('Italia', 'Italy', 'Italia', 'Italie', 'Italien', 'Italia', 'Italie', 'Wlochy', 'Italia', 'Italien', 'Italia') },
  { dish: L('Sushi', 'Sushi', 'Sushi', 'Sushi', 'Sushi', 'Sushi', 'Sushi', 'Sushi', 'Sushi', 'Sushi', 'Sushi'), origin: L('Giappone', 'Japan', 'Japon', 'Japon', 'Japan', 'Japao', 'Japan', 'Japonia', 'Japonia', 'Japan', 'Japo') },
  { dish: L('Paella', 'Paella', 'Paella', 'Paella', 'Paella', 'Paella', 'Paella', 'Paella', 'Paella', 'Paella', 'Paella'), origin: L('Spagna', 'Spain', 'Espana', 'Espagne', 'Spanien', 'Espanha', 'Spanje', 'Hiszpania', 'Spania', 'Spanien', 'Espanya') },
  { dish: L('Croissant', 'Croissant', 'Croissant', 'Croissant', 'Croissant', 'Croissant', 'Croissant', 'Croissant', 'Croissant', 'Croissant', 'Croissant'), origin: L('Francia', 'France', 'Francia', 'France', 'Frankreich', 'Franca', 'Frankrijk', 'Francja', 'Franta', 'Frankrike', 'Franca') },
]

const tech = [
  { term: 'HTML', mean: L('linguaggio di markup per pagine web', 'markup language for web pages', 'lenguaje de marcado para web', 'langage de balisage web', 'Auszeichnungssprache fur Webseiten', 'linguagem de marcacao web', 'opmaaktaal voor webpagina\'s', 'jezyk znacznikow stron www', 'limbaj de marcare web', 'markupsprak for webbsidor', 'llenguatge de marques web') },
  { term: 'CPU', mean: L('unita centrale di elaborazione', 'central processing unit', 'unidad central de procesamiento', 'unite centrale de traitement', 'zentrale Verarbeitungseinheit', 'unidade central de processamento', 'centrale verwerkingseenheid', 'jednostka centralna', 'unitate centrala de procesare', 'centralprocessor', 'unitat central de processament') },
  { term: 'HTTP', mean: L('protocollo del web', 'web protocol', 'protocolo web', 'protocole du web', 'Webprotokoll', 'protocolo da web', 'webprotocol', 'protokol sieciowy', 'protocol web', 'webbprotokoll', 'protocol web') },
  { term: 'SSD', mean: L('disco a stato solido', 'solid-state drive', 'disco de estado solido', 'disque SSD', 'Festkorperlaufwerk', 'disco de estado solido', 'solid-state drive', 'dysk SSD', 'disc SSD', 'SSD-enhet', 'disc d\'estat solid') },
]

const art = [
  { work: 'Mona Lisa', artist: 'Leonardo da Vinci' },
  { work: 'Guernica', artist: 'Picasso' },
  { work: 'The Starry Night', artist: 'Van Gogh' },
  { work: 'The Persistence of Memory', artist: 'Dali' },
  { work: 'The Scream', artist: 'Munch' },
]

const literature = [
  { work: L('Divina Commedia', 'Divine Comedy', 'Divina Comedia', 'Divine Comedie', 'Gottliche Komodie', 'Divina Comedia', 'Goddelijke Komedie', 'Boska Komedia', 'Divina Comedie', 'Den gudomliga komedin', 'Divina Comedia'), author: 'Dante' },
  { work: L('Don Chisciotte', 'Don Quixote', 'Don Quijote', 'Don Quichotte', 'Don Quijote', 'Dom Quixote', 'Don Quichot', 'Don Kichot', 'Don Quijote', 'Don Quijote', 'Don Quixot'), author: 'Cervantes' },
  { work: L('Hamlet', 'Hamlet', 'Hamlet', 'Hamlet', 'Hamlet', 'Hamlet', 'Hamlet', 'Hamlet', 'Hamlet', 'Hamlet', 'Hamlet'), author: 'Shakespeare' },
  { work: L('I Miserabili', 'Les Miserables', 'Los Miserables', 'Les Miserables', 'Die Elenden', 'Os Miseraveis', 'Les Miserables', 'Nędznicy', 'Mizerabilii', 'Samhallets olycksbarn', 'Els Miserables'), author: 'Victor Hugo' },
]

const math = [
  { q: L('Quanto fa 7 x 8?', 'What is 7 x 8?', 'Cuanto es 7 x 8?', 'Combien font 7 x 8?', 'Was ist 7 x 8?', 'Quanto e 7 x 8?', 'Wat is 7 x 8?', 'Ile to 7 x 8?', 'Cat face 7 x 8?', 'Vad ar 7 x 8?', 'Quant fan 7 x 8?'), a: '56', wrong: ['54', '63', '48'] },
  { q: L('Quanti gradi ha un angolo retto?', 'How many degrees in a right angle?', 'Cuantos grados tiene un angulo recto?', 'Combien de degres dans un angle droit?', 'Wie viele Grad hat ein rechter Winkel?', 'Quantos graus tem um angulo reto?', 'Hoeveel graden heeft een rechte hoek?', 'Ile stopni ma kat prosty?', 'Cate grade are un unghi drept?', 'Hur manga grader har en rat vinkel?', 'Quants graus te un angle recte?'), a: '90', wrong: ['45', '180', '60'] },
  { q: L('Qual e la radice quadrata di 81?', 'What is the square root of 81?', 'Cual es la raiz cuadrada de 81?', 'Quelle est la racine carree de 81?', 'Was ist die Quadratwurzel von 81?', 'Qual e a raiz quadrada de 81?', 'Wat is de vierkantswortel van 81?', 'Jaki jest pierwiastek kwadratowy z 81?', 'Care este radacina patrata a lui 81?', 'Vad ar kvadratroten ur 81?', 'Quina es l\'arrel quadrada de 81?'), a: '9', wrong: ['8', '7', '18'] },
  { q: L('Pi greco vale circa?', 'Pi is approximately?', 'Pi vale aproximadamente?', 'Pi vaut environ?', 'Pi ist ungefaehr?', 'Pi vale aproximadamente?', 'Pi is ongeveer?', 'Pi wynosi okolo?', 'Pi este aproximativ?', 'Pi ar ungefar?', 'Pi val aproximadament?'), a: '3.14', wrong: ['2.72', '1.62', '4.20'] },
]

const pickWrong = (correct, pool, n = 3) => {
  const others = pool.filter((x) => x !== correct)
  const out = []
  for (let i = 0; i < others.length && out.length < n; i++) out.push(others[i])
  while (out.length < n) out.push(`${correct}?`)
  return out
}

const rotateOpts = (correct, wrongs, seed) => {
  const opts = [correct, ...wrongs]
  const order = [0, 1, 2, 3].map((i) => (i + seed) % 4)
  // ensure length 4
  while (opts.length < 4) opts.push(opts[0] + '*')
  const arranged = order.map((i) => opts[i])
  const answerIdx = arranged.indexOf(correct)
  return { arranged, answerIdx: answerIdx < 0 ? 0 : answerIdx }
}

const packs = {}

const addPack = (id, name, factsByValue) => {
  packs[id] = { name, facts: VALUES.map((v) => ({ v, ...factsByValue[v] })) }
}

// Geography pack family
countries.forEach((c, i) => {
  const capitals = countries.map((x) => x.capital)
  const names = countries.map((x) => x.name)
  const wrongCaps = pickWrong(c.capital, capitals).map((w) => (Array.isArray(w) ? w : w))
  // build option arrays per locale
  const optCaps = LOCALES.map((_, li) => {
    const correct = c.capital[li]
    const wrongs = countries.filter((x) => x !== c).slice(0, 3).map((x) => x.capital[li])
    const { arranged, answerIdx } = rotateOpts(correct, wrongs, i)
    return { arranged, answerIdx }
  })
  // We need options as L10n[] of 4 - rebuild
  const options = [0, 1, 2, 3].map((oi) =>
    L(...LOCALES.map((_, li) => {
      const correct = c.capital[li]
      const wrongs = countries.filter((x) => x !== c).slice(0, 3).map((x) => x.capital[li])
      return rotateOpts(correct, wrongs, i).arranged[oi]
    })),
  )
  const answerIdx = rotateOpts(c.capital[0], countries.filter((x) => x !== c).slice(0, 3).map((x) => x.capital[0]), i).answerIdx

  addPack(`geo-${i}`, L(
    `Geografia ${i + 1}`, `Geography ${i + 1}`, `Geografia ${i + 1}`, `Geographie ${i + 1}`, `Geografie ${i + 1}`,
    `Geografia ${i + 1}`, `Geografie ${i + 1}`, `Geografia ${i + 1}`, `Geografie ${i + 1}`, `Geografi ${i + 1}`, `Geografia ${i + 1}`,
  ), {
    100: mul(
      L(...LOCALES.map((_, li) => `Qual e la capitale di ${c.name[li]}?`.replace('Qual e', ['Qual e', 'What is', 'Cual es', 'Quelle est', 'Was ist', 'Qual e', 'Wat is', 'Jaka jest', 'Care este', 'Vad ar', 'Quina es'][li]).replace('la capitale di', ['la capitale di', 'the capital of', 'la capital de', 'la capitale de', 'die Hauptstadt von', 'a capital de', 'de hoofdstad van', 'stolica', 'capitala', 'huvudstaden i', 'la capital de'][li]))),
      options,
      answerIdx,
      L(...LOCALES.map((_, li) => `${c.capital[li]} e la capitale di ${c.name[li]}.`)),
      src,
    ),
    200: tf(
      L(...LOCALES.map((_, li) => `${c.capital[li]} e la capitale di ${c.name[li]}.`)),
      true,
      L(...LOCALES.map((_, li) => `Corretto: ${c.capital[li]}.`)),
      src,
    ),
    300: mul(
      L(...LOCALES.map((_, li) => ['Di quale paese e capitale', 'Which country has capital', 'De que pais es capital', 'De quel pays est la capitale', 'Wovon ist die Hauptstadt', 'De que pais e capital', 'Van welk land is de hoofdstad', 'Ktorego kraju stolica jest', 'A carui tara este capitala', 'Vilket land har huvudstaden', 'De quin pais es capital'][li] + ` ${c.capital[li]}?`)),
      [0, 1, 2, 3].map((oi) => L(...LOCALES.map((_, li) => {
        const correct = c.name[li]
        const wrongs = countries.filter((x) => x !== c).slice(0, 3).map((x) => x.name[li])
        return rotateOpts(correct, wrongs, i + 1).arranged[oi]
      }))),
      rotateOpts(c.name[0], countries.filter((x) => x !== c).slice(0, 3).map((x) => x.name[0]), i + 1).answerIdx,
      L(...LOCALES.map((_, li) => `${c.capital[li]} / ${c.name[li]}`)),
      src,
    ),
    400: open(
      L(...LOCALES.map((_, li) => ['Scrivi la capitale di', 'Write the capital of', 'Escribe la capital de', 'Ecris la capitale de', 'Schreibe die Hauptstadt von', 'Escreva a capital de', 'Schrijf de hoofdstad van', 'Napisz stolice', 'Scrie capitala pentru', 'Skriv huvudstaden i', 'Escriu la capital de'][li] + ` ${c.name[li]}`)),
      c.capital,
      L(...LOCALES.map((_, li) => c.capital[li])),
      src,
    ),
    500: mul(
      L(...LOCALES.map((_, li) => ['Quanti stati membri ha circa l\'UE (ordine)?', 'About how many EU member states?', 'Aprox. cuantos estados UE?', 'Environ combien d\'Etats UE?', 'Etwa wie viele EU-Staaten?', 'Aprox. quantos estados UE?', 'Ongeveer hoeveel EU-landen?', 'Ile panstw UE okolo?', 'Aprox. cate state UE?', 'Ungefar hur manga EU-lander?', 'Aprox. quants estats UE?'][li])),
      [
        L('27', '27', '27', '27', '27', '27', '27', '27', '27', '27', '27'),
        L('12', '12', '12', '12', '12', '12', '12', '12', '12', '12', '12'),
        L('50', '50', '50', '50', '50', '50', '50', '50', '50', '50', '50'),
        L('5', '5', '5', '5', '5', '5', '5', '5', '5', '5', '5'),
      ],
      0,
      L(...LOCALES.map(() => '27')),
      src,
    ),
  })
})

// Science / elements
elements.forEach((el, i) => {
  const options = [0, 1, 2, 3].map((oi) => L(...LOCALES.map((_, li) => {
    const correct = el.sym
    const wrongs = elements.filter((x) => x !== el).slice(0, 3).map((x) => x.sym)
    return rotateOpts(correct, wrongs, i).arranged[oi]
  })))
  addPack(`sci-${i}`, L(
    `Scienza ${i + 1}`, `Science ${i + 1}`, `Ciencia ${i + 1}`, `Science ${i + 1}`, `Wissenschaft ${i + 1}`,
    `Ciencia ${i + 1}`, `Wetenschap ${i + 1}`, `Nauka ${i + 1}`, `Stiinta ${i + 1}`, `Vetenskap ${i + 1}`, `Ciencia ${i + 1}`,
  ), {
    100: mul(
      L(...LOCALES.map((_, li) => ['Simbolo di', 'Symbol of', 'Simbolo de', 'Symbole de', 'Symbol von', 'Simbolo de', 'Symbool van', 'Symbol', 'Simbolul pentru', 'Symbol for', 'Simbol de'][li] + ` ${el.name[li]}?`)),
      options,
      rotateOpts(el.sym, elements.filter((x) => x !== el).slice(0, 3).map((x) => x.sym), i).answerIdx,
      L(...LOCALES.map((_, li) => `${el.name[li]} = ${el.sym}`)),
      src,
    ),
    200: tf(
      L(...LOCALES.map((_, li) => `Il simbolo di ${el.name[li]} e ${el.sym}.`.replace('Il simbolo di', ['Il simbolo di', 'The symbol of', 'El simbolo de', 'Le symbole de', 'Das Symbol von', 'O simbolo de', 'Het symbool van', 'Symbol', 'Simbolul pentru', 'Symbolen for', 'El simbol de'][li]))),
      true,
      L(...LOCALES.map((_, li) => `${el.sym}`)),
      src,
    ),
    300: mul(
      L(...LOCALES.map((_, li) => ['Cosa indica', 'What does', 'Que indica', 'Que designe', 'Was bedeutet', 'O que indica', 'Wat betekent', 'Co oznacza', 'Ce indica', 'Vad betyder', 'Que indica'][li] + ` ${el.sym}?`)),
      [0, 1, 2, 3].map((oi) => L(...LOCALES.map((_, li) => {
        const correct = el.name[li]
        const wrongs = elements.filter((x) => x !== el).slice(0, 3).map((x) => x.name[li])
        return rotateOpts(correct, wrongs, i + 2).arranged[oi]
      }))),
      rotateOpts(el.name[0], elements.filter((x) => x !== el).slice(0, 3).map((x) => x.name[0]), i + 2).answerIdx,
      L(...LOCALES.map((_, li) => el.name[li])),
      src,
    ),
    400: open(
      L(...LOCALES.map((_, li) => ['Scrivi il simbolo di', 'Write the symbol of', 'Escribe el simbolo de', 'Ecris le symbole de', 'Schreibe das Symbol von', 'Escreva o simbolo de', 'Schrijf het symbool van', 'Napisz symbol', 'Scrie simbolul pentru', 'Skriv symbolen for', 'Escriu el simbol de'][li] + ` ${el.name[li]}`)),
      L(...LOCALES.map(() => el.sym)),
      L(...LOCALES.map(() => el.sym)),
      src,
    ),
    500: mul(
      L(...LOCALES.map((_, li) => ['Quanti elementi ha circa la tavola periodica moderna?', 'About how many elements in the modern periodic table?', 'Aprox. cuantos elementos en la tabla periodica?', 'Environ combien d\'elements dans le tableau periodique?', 'Etwa wie viele Elemente im Periodensystem?', 'Aprox. quantos elementos na tabela periodica?', 'Ongeveer hoeveel elementen in het periodiek systeem?', 'Ile pierwiastkow w ukladzie okresowym?', 'Aprox. cate elemente in tabelul periodic?', 'Ungefar hur manga grundamnen i periodiska systemet?', 'Aprox. quants elements a la taula periodica?'][li])),
      [
        L('118', '118', '118', '118', '118', '118', '118', '118', '118', '118', '118'),
        L('92', '92', '92', '92', '92', '92', '92', '92', '92', '92', '92'),
        L('50', '50', '50', '50', '50', '50', '50', '50', '50', '50', '50'),
        L('200', '200', '200', '200', '200', '200', '200', '200', '200', '200', '200'),
      ],
      0,
      L(...LOCALES.map(() => '118')),
      src,
    ),
  })
})

// Planets
planets.forEach((p, i) => {
  addPack(`space-${i}`, L(
    `Spazio ${i + 1}`, `Space ${i + 1}`, `Espacio ${i + 1}`, `Espace ${i + 1}`, `Weltraum ${i + 1}`,
    `Espaco ${i + 1}`, `Ruimte ${i + 1}`, `Kosmos ${i + 1}`, `Spatiu ${i + 1}`, `Rymd ${i + 1}`, `Espai ${i + 1}`,
  ), {
    100: mul(
      L(...LOCALES.map((_, li) => ['Quale pianeta e', 'Which planet is', 'Que planeta es', 'Quelle planete est', 'Welcher Planet ist', 'Que planeta e', 'Welke planeet is', 'Ktora planeta to', 'Care planeta este', 'Vilken planet ar', 'Quin planeta es'][li] + ` ${p[li]}?`)),
      [0, 1, 2, 3].map((oi) => L(...LOCALES.map((_, li) => {
        const correct = p[li]
        const wrongs = planets.filter((x) => x !== p).slice(0, 3).map((x) => x[li])
        return rotateOpts(correct, wrongs, i).arranged[oi]
      }))),
      rotateOpts(p[0], planets.filter((x) => x !== p).slice(0, 3).map((x) => x[0]), i).answerIdx,
      L(...LOCALES.map((_, li) => p[li])),
      src,
    ),
    200: tf(
      L(...LOCALES.map((_, li) => `${p[li]} e un pianeta del Sistema Solare.`)),
      true,
      L(...LOCALES.map((_, li) => p[li])),
      src,
    ),
    300: mul(
      L(...LOCALES.map((_, li) => ['Il pianeta rosso e?', 'The red planet is?', 'El planeta rojo es?', 'La planete rouge est?', 'Der rote Planet ist?', 'O planeta vermelho e?', 'De rode planeet is?', 'Czerwona planeta to?', 'Planeta rosie este?', 'Denroda planeten ar?', 'El planeta vermell es?'][li])),
      [0, 1, 2, 3].map((oi) => L(...LOCALES.map((_, li) => rotateOpts(planets[3][li], [planets[0][li], planets[4][li], planets[5][li]], 3).arranged[oi]))),
      rotateOpts(planets[3][0], [planets[0][0], planets[4][0], planets[5][0]], 3).answerIdx,
      L(...LOCALES.map((_, li) => planets[3][li])),
      src,
    ),
    400: open(
      L(...LOCALES.map((_, li) => ['Quanti pianeti nel Sistema Solare?', 'How many planets in the Solar System?', 'Cuantos planetas en el Sistema Solar?', 'Combien de planetes dans le Systeme solaire?', 'Wie viele Planeten im Sonnensystem?', 'Quantos planetas no Sistema Solar?', 'Hoeveel planeten in het zonnestelsel?', 'Ile planet w Ukladzie Slonecznym?', 'Cate planete in Sistemul Solar?', 'Hur manga planeter i solsystemet?', 'Quants planetes al Sistema Solar?'][li])),
      L(...LOCALES.map(() => '8')),
      L(...LOCALES.map(() => '8')),
      src,
    ),
    500: mul(
      L(...LOCALES.map((_, li) => ['Il pianeta piu grande e?', 'The largest planet is?', 'El planeta mas grande es?', 'La plus grande planete est?', 'Der grosste Planet ist?', 'O maior planeta e?', 'De grootste planeet is?', 'Najwieksza planeta to?', 'Cea mai mare planeta este?', 'Den storsta planeten ar?', 'El planeta mes gran es?'][li])),
      [0, 1, 2, 3].map((oi) => L(...LOCALES.map((_, li) => rotateOpts(planets[4][li], [planets[3][li], planets[5][li], planets[2][li]], 1).arranged[oi]))),
      rotateOpts(planets[4][0], [planets[3][0], planets[5][0], planets[2][0]], 1).answerIdx,
      L(...LOCALES.map((_, li) => planets[4][li])),
      src,
    ),
  })
})

// Inventors
inventors.forEach((inv, i) => {
  addPack(`inv-${i}`, L(
    `Invenzioni ${i + 1}`, `Inventions ${i + 1}`, `Inventos ${i + 1}`, `Inventions ${i + 1}`, `Erfindungen ${i + 1}`,
    `Inventos ${i + 1}`, `Uitvindingen ${i + 1}`, `Wynalazki ${i + 1}`, `Inventii ${i + 1}`, `Uppfinningar ${i + 1}`, `Inventos ${i + 1}`,
  ), {
    100: mul(
      L(...LOCALES.map((_, li) => ['Chi e legato a', 'Who is linked to', 'Quien esta ligado a', 'Qui est lie a', 'Wer ist verbunden mit', 'Quem esta ligado a', 'Wie is verbonden met', 'Kto jest zwiazany z', 'Cine e legat de', 'Vem kopplas till', 'Qui esta lligat a'][li] + ` ${inv.what[li]}?`)),
      [0, 1, 2, 3].map((oi) => L(...LOCALES.map((_, li) => {
        const correct = inv.who[li]
        const wrongs = inventors.filter((x) => x !== inv).slice(0, 3).map((x) => x.who[li])
        return rotateOpts(correct, wrongs, i).arranged[oi]
      }))),
      rotateOpts(inv.who[0], inventors.filter((x) => x !== inv).slice(0, 3).map((x) => x.who[0]), i).answerIdx,
      L(...LOCALES.map((_, li) => inv.who[li])),
      src,
    ),
    200: tf(
      L(...LOCALES.map((_, li) => `${inv.who[li]} / ${inv.what[li]}`)),
      true,
      L(...LOCALES.map((_, li) => inv.what[li])),
      src,
    ),
    300: mul(
      L(...LOCALES.map((_, li) => ['Cosa associ a', 'What do you associate with', 'Que asocias a', 'Que associes a', 'Was verbindest du mit', 'O que associas a', 'Wat associeer je met', 'Z czym kojarzysz', 'Ce asociezi cu', 'Vad kopplar du till', 'Que associes a'][li] + ` ${inv.who[li]}?`)),
      [0, 1, 2, 3].map((oi) => L(...LOCALES.map((_, li) => {
        const correct = inv.what[li]
        const wrongs = inventors.filter((x) => x !== inv).slice(0, 3).map((x) => x.what[li])
        return rotateOpts(correct, wrongs, i + 1).arranged[oi]
      }))),
      rotateOpts(inv.what[0], inventors.filter((x) => x !== inv).slice(0, 3).map((x) => x.what[0]), i + 1).answerIdx,
      L(...LOCALES.map((_, li) => inv.what[li])),
      src,
    ),
    400: open(
      L(...LOCALES.map((_, li) => ['Nome legato a', 'Name linked to', 'Nombre ligado a', 'Nom lie a', 'Name verbunden mit', 'Nome ligado a', 'Naam verbonden met', 'Imie zwiazane z', 'Nume legat de', 'Namn kopplat till', 'Nom lligat a'][li] + ` ${inv.what[li]}`)),
      inv.who,
      inv.who,
      src,
    ),
    500: mul(
      L(...LOCALES.map((_, li) => ['In quale secolo nacque Edison (approx)?', 'In which century was Edison born (approx)?', 'En que siglo nacio Edison (aprox)?', 'En quel siecle est ne Edison (approx)?', 'In welchem Jahrhundert wurde Edison geboren?', 'Em que seculo nasceu Edison?', 'In welke eeuw werd Edison geboren?', 'W ktorym wieku urodzil sie Edison?', 'In ce secol s-a nascut Edison?', 'Under vilket sekel foddes Edison?', 'En quin segle va neixer Edison?'][li])),
      [
        L('XIX', '19th', 'XIX', 'XIXe', '19.', 'XIX', '19e', 'XIX', 'XIX', '1800-talet', 'XIX'),
        L('XVII', '17th', 'XVII', 'XVIIe', '17.', 'XVII', '17e', 'XVII', 'XVII', '1600-talet', 'XVII'),
        L('XXI', '21st', 'XXI', 'XXIe', '21.', 'XXI', '21e', 'XXI', 'XXI', '2000-talet', 'XXI'),
        L('XV', '15th', 'XV', 'XVe', '15.', 'XV', '15e', 'XV', 'XV', '1400-talet', 'XV'),
      ],
      0,
      L(...LOCALES.map(() => '1847')),
      src,
    ),
  })
})

// History events
history.forEach((h, i) => {
  addPack(`hist-${i}`, L(
    `Storia ${i + 1}`, `History ${i + 1}`, `Historia ${i + 1}`, `Histoire ${i + 1}`, `Geschichte ${i + 1}`,
    `Historia ${i + 1}`, `Geschiedenis ${i + 1}`, `Historia ${i + 1}`, `Istorie ${i + 1}`, `Historia ${i + 1}`, `Historia ${i + 1}`,
  ), {
    100: mul(
      L(...LOCALES.map((_, li) => ['In che anno:', 'In which year:', 'En que ano:', 'En quelle annee:', 'In welchem Jahr:', 'Em que ano:', 'In welk jaar:', 'W ktorym roku:', 'In ce an:', 'Vilket ar:', 'En quin any:'][li] + ` ${h.event[li]}?`)),
      [0, 1, 2, 3].map((oi) => L(...LOCALES.map(() => {
        const correct = h.year
        const wrongs = history.filter((x) => x !== h).slice(0, 3).map((x) => x.year)
        return rotateOpts(correct, wrongs, i).arranged[oi]
      }))),
      rotateOpts(h.year, history.filter((x) => x !== h).slice(0, 3).map((x) => x.year), i).answerIdx,
      L(...LOCALES.map(() => h.year)),
      src,
    ),
    200: tf(
      L(...LOCALES.map((_, li) => `${h.event[li]}: ${h.year}`)),
      true,
      L(...LOCALES.map(() => h.year)),
      src,
    ),
    300: mul(
      L(...LOCALES.map((_, li) => ['Cosa accadde nel', 'What happened in', 'Que ocurrio en', 'Que s\'est passe en', 'Was geschah in', 'O que aconteceu em', 'Wat gebeurde er in', 'Co sie stalo w', 'Ce s-a intamplat in', 'Vad hande ar', 'Que va passar el'][li] + ` ${h.year}?`)),
      [0, 1, 2, 3].map((oi) => L(...LOCALES.map((_, li) => {
        const correct = h.event[li]
        const wrongs = history.filter((x) => x !== h).slice(0, 3).map((x) => x.event[li])
        return rotateOpts(correct, wrongs, i + 1).arranged[oi]
      }))),
      rotateOpts(h.event[0], history.filter((x) => x !== h).slice(0, 3).map((x) => x.event[0]), i + 1).answerIdx,
      h.event,
      src,
    ),
    400: open(
      L(...LOCALES.map((_, li) => ['Anno di:', 'Year of:', 'Ano de:', 'Annee de:', 'Jahr von:', 'Ano de:', 'Jaar van:', 'Rok:', 'Anul:', 'Ar for:', 'Any de:'][li] + ` ${h.event[li]}`)),
      L(...LOCALES.map(() => h.year)),
      L(...LOCALES.map(() => h.year)),
      src,
    ),
    500: mul(
      L(...LOCALES.map((_, li) => ['Ordine cronologico: quale e il piu antico?', 'Chronology: which is oldest?', 'Cual es el mas antiguo?', 'Le plus ancien?', 'Das alteste?', 'O mais antigo?', 'Het oudste?', 'Najstarsze?', 'Cel mai vechi?', 'Det aldsta?', 'El mes antic?'][li])),
      [
        L('1492', '1492', '1492', '1492', '1492', '1492', '1492', '1492', '1492', '1492', '1492'),
        L('1789', '1789', '1789', '1789', '1789', '1789', '1789', '1789', '1789', '1789', '1789'),
        L('1969', '1969', '1969', '1969', '1969', '1969', '1969', '1969', '1969', '1969', '1969'),
        L('1989', '1989', '1989', '1989', '1989', '1989', '1989', '1989', '1989', '1989', '1989'),
      ],
      0,
      L(...LOCALES.map(() => '1492')),
      src,
    ),
  })
})

// Sports, food, animals, tech, art, lit, math, film, music - compact generators
sports.forEach((sp, i) => {
  addPack(`sport-${i}`, L(
    `Sport ${i + 1}`, `Sports ${i + 1}`, `Deporte ${i + 1}`, `Sport ${i + 1}`, `Sport ${i + 1}`,
    `Desporto ${i + 1}`, `Sport ${i + 1}`, `Sport ${i + 1}`, `Sport ${i + 1}`, `Sport ${i + 1}`, `Esport ${i + 1}`,
  ), {
    100: mul(
      L(...LOCALES.map((_, li) => ['Quale sport:', 'Which sport:', 'Que deporte:', 'Quel sport:', 'Welcher Sport:', 'Que desporto:', 'Welke sport:', 'Jaki sport:', 'Ce sport:', 'Vilken sport:', 'Quin esport:'][li] + ` ${sp.name[li]}?`)),
      [0, 1, 2, 3].map((oi) => L(...LOCALES.map((_, li) => rotateOpts(sp.name[li], sports.filter((x) => x !== sp).slice(0, 3).map((x) => x.name[li]), i).arranged[oi]))),
      rotateOpts(sp.name[0], sports.filter((x) => x !== sp).slice(0, 3).map((x) => x.name[0]), i).answerIdx,
      sp.name,
      src,
    ),
    200: tf(
      L(...LOCALES.map((_, li) => `${sp.name[li]} ${sp.ball ? 'usa una palla/attrezzo simile' : 'non e tipicamente uno sport con palla'}.`)),
      true,
      sp.name,
      src,
    ),
    300: mul(
      L(...LOCALES.map((_, li) => ['Olimpiadi moderne iniziate a:', 'Modern Olympics started in:', 'Olimpiadas modernas empezaron en:', 'JO modernes debut a:', 'Moderne Olympia begannen in:', 'Olimpíadas modernas comecaram em:', 'Moderne OS begonnen in:', 'Nowozytne IO zaczely sie w:', 'JO moderne au inceput in:', 'Moderna OS borjade i:', 'JO modernes van comencar a:'][li])),
      [
        L('Atene 1896', 'Athens 1896', 'Atenas 1896', 'Athenes 1896', 'Athen 1896', 'Atenas 1896', 'Athene 1896', 'Ateny 1896', 'Atena 1896', 'Aten 1896', 'Atenes 1896'),
        L('Roma 1960', 'Rome 1960', 'Roma 1960', 'Rome 1960', 'Rom 1960', 'Roma 1960', 'Rome 1960', 'Rzym 1960', 'Roma 1960', 'Rom 1960', 'Roma 1960'),
        L('Parigi 1900', 'Paris 1900', 'Paris 1900', 'Paris 1900', 'Paris 1900', 'Paris 1900', 'Parijs 1900', 'Paryz 1900', 'Paris 1900', 'Paris 1900', 'Paris 1900'),
        L('Londra 2012', 'London 2012', 'Londres 2012', 'Londres 2012', 'London 2012', 'Londres 2012', 'Londen 2012', 'Londyn 2012', 'Londra 2012', 'London 2012', 'Londres 2012'),
      ],
      0,
      L(...LOCALES.map(() => '1896')),
      src,
    ),
    400: open(
      L(...LOCALES.map((_, li) => ['Quanti giocatori in campo per squadra nel calcio (base)?', 'How many players per soccer team on field?', 'Cuantos jugadores por equipo en futbol?', 'Combien de joueurs par equipe au football?', 'Wie viele Spieler pro Fussballteam?', 'Quantos jogadores por equipe no futebol?', 'Hoeveel spelers per voetbalteam?', 'Ilu zawodnikow w pilce noznej?', 'Cati jucatori pe echipa la fotbal?', 'Hur manga spelare per fotbollslag?', 'Quants jugadors per equip al futbol?'][li])),
      L(...LOCALES.map(() => '11')),
      L(...LOCALES.map(() => '11')),
      src,
    ),
    500: mul(
      L(...LOCALES.map((_, li) => ['Mondiali FIFA ogni quanti anni?', 'FIFA World Cup every how many years?', 'Mundial FIFA cada cuantos anos?', 'Coupe du monde tous les combien d\'annees?', 'WM alle wie viele Jahre?', 'Mundial FIFA a cada quantos anos?', 'WK elke hoeveel jaar?', 'Mistrzostwa swiata co ile lat?', 'CM FIFA la cati ani?', 'VM vart hur manga ar?', 'Mundial FIFA cada quants anys?'][li])),
      [
        L('4', '4', '4', '4', '4', '4', '4', '4', '4', '4', '4'),
        L('2', '2', '2', '2', '2', '2', '2', '2', '2', '2', '2'),
        L('5', '5', '5', '5', '5', '5', '5', '5', '5', '5', '5'),
        L('1', '1', '1', '1', '1', '1', '1', '1', '1', '1', '1'),
      ],
      0,
      L(...LOCALES.map(() => '4')),
      src,
    ),
  })
})

food.forEach((f, i) => {
  addPack(`food-${i}`, L(
    `Cucina ${i + 1}`, `Food ${i + 1}`, `Comida ${i + 1}`, `Cuisine ${i + 1}`, `Essen ${i + 1}`,
    `Comida ${i + 1}`, `Eten ${i + 1}`, `Jedzenie ${i + 1}`, `Mancare ${i + 1}`, `Mat ${i + 1}`, `Menjar ${i + 1}`,
  ), {
    100: mul(
      L(...LOCALES.map((_, li) => ['Origine tipica di', 'Typical origin of', 'Origen tipico de', 'Origine typique de', 'Typische Herkunft von', 'Origem tipica de', 'Typische herkomst van', 'Typowe pochodzenie', 'Originea tipica a', 'Typiskt ursprung for', 'Origen tipic de'][li] + ` ${f.dish[li]}?`)),
      [0, 1, 2, 3].map((oi) => L(...LOCALES.map((_, li) => rotateOpts(f.origin[li], food.filter((x) => x !== f).slice(0, 3).map((x) => x.origin[li]), i).arranged[oi]))),
      rotateOpts(f.origin[0], food.filter((x) => x !== f).slice(0, 3).map((x) => x.origin[0]), i).answerIdx,
      f.origin,
      src,
    ),
    200: tf(L(...LOCALES.map((_, li) => `${f.dish[li]} - ${f.origin[li]}`)), true, f.origin, src),
    300: mul(
      L(...LOCALES.map((_, li) => ['Piatto tipico di', 'Dish typical of', 'Plato tipico de', 'Plat typique de', 'Typisches Gericht aus', 'Prato tipico de', 'Typisch gerecht uit', 'Danie typowe dla', 'Fel tipic din', 'Ratt typisk for', 'Plat tipic de'][li] + ` ${f.origin[li]}?`)),
      [0, 1, 2, 3].map((oi) => L(...LOCALES.map((_, li) => rotateOpts(f.dish[li], food.filter((x) => x !== f).slice(0, 3).map((x) => x.dish[li]), i + 1).arranged[oi]))),
      rotateOpts(f.dish[0], food.filter((x) => x !== f).slice(0, 3).map((x) => x.dish[0]), i + 1).answerIdx,
      f.dish,
      src,
    ),
    400: open(
      L(...LOCALES.map((_, li) => ['Paese legato a', 'Country linked to', 'Pais ligado a', 'Pays lie a', 'Land verbunden mit', 'Pais ligado a', 'Land verbonden met', 'Kraj zwiazany z', 'Tara legata de', 'Land kopplat till', 'Pais lligat a'][li] + ` ${f.dish[li]}`)),
      f.origin,
      f.origin,
      src,
    ),
    500: mul(
      L(...LOCALES.map((_, li) => ['UNESCO: dieta mediterranea e patrimonio culturale?', 'UNESCO: Mediterranean diet is cultural heritage?', 'UNESCO: dieta mediterranea es patrimonio?', 'UNESCO: regime mediterraneen patrimoine?', 'UNESCO: Mittelmeer-Diat Kulturerbe?', 'UNESCO: dieta mediterranea e patrimonio?', 'UNESCO: mediterraan dieet erfgoed?', 'UNESCO: dieta srodziemnomorska dziedzictwem?', 'UNESCO: dieta mediteraneana e patrimoniu?', 'UNESCO: medelhavsdieten kulturarv?', 'UNESCO: dieta mediterrania es patrimoni?'][li])),
      [
        L('Si', 'Yes', 'Si', 'Oui', 'Ja', 'Sim', 'Ja', 'Tak', 'Da', 'Ja', 'Si'),
        L('No', 'No', 'No', 'Non', 'Nein', 'Nao', 'Nee', 'Nie', 'Nu', 'Nej', 'No'),
        L('Solo Italia', 'Italy only', 'Solo Espana', 'France seule', 'Nur DE', 'So PT', 'Alleen NL', 'Tylko PL', 'Doar RO', 'Bara SE', 'Nomes CA'),
        L('Dal 2100', 'From 2100', 'Desde 2100', 'Depuis 2100', 'Ab 2100', 'Desde 2100', 'Vanaf 2100', 'Od 2100', 'Din 2100', 'Fran 2100', 'Des del 2100'),
      ],
      0,
      L(...LOCALES.map(() => '2010')),
      src,
    ),
  })
})

animals.forEach((a, i) => {
  addPack(`bio-${i}`, L(
    `Animali ${i + 1}`, `Animals ${i + 1}`, `Animales ${i + 1}`, `Animaux ${i + 1}`, `Tiere ${i + 1}`,
    `Animais ${i + 1}`, `Dieren ${i + 1}`, `Zwierzeta ${i + 1}`, `Animale ${i + 1}`, `Djur ${i + 1}`, `Animals ${i + 1}`,
  ), {
    100: mul(
      L(...LOCALES.map((_, li) => ['Classe di', 'Class of', 'Clase de', 'Classe de', 'Klasse von', 'Classe de', 'Klasse van', 'Gromada', 'Clasa lui', 'Klass for', 'Classe de'][li] + ` ${a.name[li]}?`)),
      [0, 1, 2, 3].map((oi) => L(...LOCALES.map((_, li) => rotateOpts(a.class[li], animals.filter((x) => x !== a).slice(0, 3).map((x) => x.class[li]), i).arranged[oi]))),
      rotateOpts(a.class[0], animals.filter((x) => x !== a).slice(0, 3).map((x) => x.class[0]), i).answerIdx,
      a.class,
      src,
    ),
    200: tf(L(...LOCALES.map((_, li) => `${a.name[li]}: ${a.class[li]}`)), true, a.class, src),
    300: mul(
      L(...LOCALES.map((_, li) => ['Quale animale e un', 'Which animal is a', 'Que animal es un', 'Quel animal est un', 'Welches Tier ist ein', 'Que animal e um', 'Welk dier is een', 'Ktore zwierze to', 'Care animal e un', 'Vilket djur ar ett', 'Quin animal es un'][li] + ` ${a.class[li]}?`)),
      [0, 1, 2, 3].map((oi) => L(...LOCALES.map((_, li) => rotateOpts(a.name[li], animals.filter((x) => x !== a).slice(0, 3).map((x) => x.name[li]), i + 1).arranged[oi]))),
      rotateOpts(a.name[0], animals.filter((x) => x !== a).slice(0, 3).map((x) => x.name[0]), i + 1).answerIdx,
      a.name,
      src,
    ),
    400: open(
      L(...LOCALES.map((_, li) => ['Scrivi la classe di', 'Write the class of', 'Escribe la clase de', 'Ecris la classe de', 'Schreibe die Klasse von', 'Escreva a classe de', 'Schrijf de klasse van', 'Napisz gromade', 'Scrie clasa pentru', 'Skriv klassen for', 'Escriu la classe de'][li] + ` ${a.name[li]}`)),
      a.class,
      a.class,
      src,
    ),
    500: mul(
      L(...LOCALES.map((_, li) => ['Quanti cuori ha circa un polpo?', 'About how many hearts does an octopus have?', 'Cuantos corazones tiene un pulpo?', 'Combien de coeurs a une pieuvre?', 'Wie viele Herzen hat ein Oktopus?', 'Quantos coracoes tem um polvo?', 'Hoeveel harten heeft een octopus?', 'Ile serc ma osmiornica?', 'Cate inimi are o caracatita?', 'Hur manga hjartan har en blackfisk?', 'Quants cors te un pop?'][li])),
      [
        L('3', '3', '3', '3', '3', '3', '3', '3', '3', '3', '3'),
        L('1', '1', '1', '1', '1', '1', '1', '1', '1', '1', '1'),
        L('5', '5', '5', '5', '5', '5', '5', '5', '5', '5', '5'),
        L('8', '8', '8', '8', '8', '8', '8', '8', '8', '8', '8'),
      ],
      0,
      L(...LOCALES.map(() => '3')),
      src,
    ),
  })
})

tech.forEach((t, i) => {
  addPack(`tech-${i}`, L(
    `Tech ${i + 1}`, `Tech ${i + 1}`, `Tech ${i + 1}`, `Tech ${i + 1}`, `Tech ${i + 1}`,
    `Tech ${i + 1}`, `Tech ${i + 1}`, `Tech ${i + 1}`, `Tech ${i + 1}`, `Tech ${i + 1}`, `Tech ${i + 1}`,
  ), {
    100: mul(
      L(...LOCALES.map((_, li) => ` ${t.term}: ` + ['cosa e?', 'what is it?', 'que es?', 'qu\'est-ce?', 'was ist das?', 'o que e?', 'wat is het?', 'co to jest?', 'ce este?', 'vad ar det?', 'que es?'][li])),
      [0, 1, 2, 3].map((oi) => L(...LOCALES.map((_, li) => rotateOpts(t.mean[li], tech.filter((x) => x !== t).slice(0, 3).map((x) => x.mean[li]), i).arranged[oi]))),
      rotateOpts(t.mean[0], tech.filter((x) => x !== t).slice(0, 3).map((x) => x.mean[0]), i).answerIdx,
      t.mean,
      src,
    ),
    200: tf(L(...LOCALES.map((_, li) => `${t.term}: ${t.mean[li]}`)), true, L(...LOCALES.map(() => t.term)), src),
    300: mul(
      L(...LOCALES.map((_, li) => ['Sigla per', 'Acronym for', 'Sigla para', 'Sigle pour', 'Kurzform fur', 'Sigla para', 'Afkorting voor', 'Skrot dla', 'Sigla pentru', 'Forkortning for', 'Sigla per'][li] + ` ${t.mean[li]}?`)),
      [0, 1, 2, 3].map((oi) => L(...LOCALES.map(() => rotateOpts(t.term, tech.filter((x) => x !== t).slice(0, 3).map((x) => x.term), i + 1).arranged[oi]))),
      rotateOpts(t.term, tech.filter((x) => x !== t).slice(0, 3).map((x) => x.term), i + 1).answerIdx,
      L(...LOCALES.map(() => t.term)),
      src,
    ),
    400: open(
      L(...LOCALES.map((_, li) => ['Scrivi la sigla:', 'Write the acronym:', 'Escribe la sigla:', 'Ecris le sigle:', 'Schreibe die Kurzform:', 'Escreva a sigla:', 'Schrijf de afkorting:', 'Napisz skrot:', 'Scrie sigla:', 'Skriv forkortningen:', 'Escriu la sigla:'][li] + ` ${t.mean[li]}`)),
      L(...LOCALES.map(() => t.term)),
      L(...LOCALES.map(() => t.term)),
      src,
    ),
    500: mul(
      L(...LOCALES.map((_, li) => ['WWW fu proposto al CERN da Tim Berners-Lee?', 'WWW proposed at CERN by Tim Berners-Lee?', 'WWW propuesto en el CERN por Tim Berners-Lee?', 'WWW propose au CERN par Tim Berners-Lee?', 'WWW am CERN von Tim Berners-Lee vorgeschlagen?', 'WWW proposto no CERN por Tim Berners-Lee?', 'WWW voorgesteld bij CERN door Tim Berners-Lee?', 'WWW zaproponowane w CERN przez Tima Berners-Lee?', 'WWW propus la CERN de Tim Berners-Lee?', 'WWW foreslaget vid CERN av Tim Berners-Lee?', 'WWW proposat al CERN per Tim Berners-Lee?'][li])),
      [
        L('Si', 'Yes', 'Si', 'Oui', 'Ja', 'Sim', 'Ja', 'Tak', 'Da', 'Ja', 'Si'),
        L('No', 'No', 'No', 'Non', 'Nein', 'Nao', 'Nee', 'Nie', 'Nu', 'Nej', 'No'),
        L('Google', 'Google', 'Google', 'Google', 'Google', 'Google', 'Google', 'Google', 'Google', 'Google', 'Google'),
        L('NASA', 'NASA', 'NASA', 'NASA', 'NASA', 'NASA', 'NASA', 'NASA', 'NASA', 'NASA', 'NASA'),
      ],
      0,
      L(...LOCALES.map(() => '1989')),
      src,
    ),
  })
})

art.forEach((ar, i) => {
  addPack(`art-${i}`, L(
    `Arte ${i + 1}`, `Art ${i + 1}`, `Arte ${i + 1}`, `Art ${i + 1}`, `Kunst ${i + 1}`,
    `Arte ${i + 1}`, `Kunst ${i + 1}`, `Sztuka ${i + 1}`, `Arta ${i + 1}`, `Konst ${i + 1}`, `Art ${i + 1}`,
  ), {
    100: mul(
      L(...LOCALES.map((_, li) => ['Autore di', 'Author of', 'Autor de', 'Auteur de', 'Schopfer von', 'Autor de', 'Maker van', 'Autor', 'Autorul lui', 'Upphovsman till', 'Autor de'][li] + ` ${ar.work}?`)),
      [0, 1, 2, 3].map((oi) => L(...LOCALES.map(() => rotateOpts(ar.artist, art.filter((x) => x !== ar).slice(0, 3).map((x) => x.artist), i).arranged[oi]))),
      rotateOpts(ar.artist, art.filter((x) => x !== ar).slice(0, 3).map((x) => x.artist), i).answerIdx,
      L(...LOCALES.map(() => ar.artist)),
      src,
    ),
    200: tf(L(...LOCALES.map(() => `${ar.work} - ${ar.artist}`)), true, L(...LOCALES.map(() => ar.artist)), src),
    300: mul(
      L(...LOCALES.map((_, li) => ['Opera di', 'Work by', 'Obra de', 'Oeuvre de', 'Werk von', 'Obra de', 'Werk van', 'Dzielo', 'Opera lui', 'Verk av', 'Obra de'][li] + ` ${ar.artist}?`)),
      [0, 1, 2, 3].map((oi) => L(...LOCALES.map(() => rotateOpts(ar.work, art.filter((x) => x !== ar).slice(0, 3).map((x) => x.work), i + 1).arranged[oi]))),
      rotateOpts(ar.work, art.filter((x) => x !== ar).slice(0, 3).map((x) => x.work), i + 1).answerIdx,
      L(...LOCALES.map(() => ar.work)),
      src,
    ),
    400: open(
      L(...LOCALES.map((_, li) => ['Autore di', 'Author of', 'Autor de', 'Auteur de', 'Schopfer von', 'Autor de', 'Maker van', 'Autor', 'Autorul', 'Upphovsman', 'Autor de'][li] + ` ${ar.work}`)),
      L(...LOCALES.map(() => ar.artist)),
      L(...LOCALES.map(() => ar.artist)),
      src,
    ),
    500: mul(
      L(...LOCALES.map((_, li) => ['Dove si trova tipicamente la Mona Lisa?', 'Where is the Mona Lisa typically kept?', 'Donde esta normalmente la Mona Lisa?', 'Ou se trouve la Joconde?', 'Wo hangt die Mona Lisa typisch?', 'Onde fica tipicamente a Mona Lisa?', 'Waar hangt de Mona Lisa meestal?', 'Gdzie zwykle jest Mona Lisa?', 'Unde se afla de obicei Mona Lisa?', 'Var finns Mona Lisa vanligen?', 'On es sol trobar la Mona Lisa?'][li])),
      [
        L('Louvre', 'Louvre', 'Louvre', 'Louvre', 'Louvre', 'Louvre', 'Louvre', 'Luwr', 'Louvre', 'Louvre', 'Louvre'),
        L('Prado', 'Prado', 'Prado', 'Prado', 'Prado', 'Prado', 'Prado', 'Prado', 'Prado', 'Prado', 'Prado'),
        L('Uffizi', 'Uffizi', 'Uffizi', 'Uffizi', 'Uffizi', 'Uffizi', 'Uffizi', 'Uffizi', 'Uffizi', 'Uffizi', 'Uffizi'),
        L('MoMA', 'MoMA', 'MoMA', 'MoMA', 'MoMA', 'MoMA', 'MoMA', 'MoMA', 'MoMA', 'MoMA', 'MoMA'),
      ],
      0,
      L(...LOCALES.map(() => 'Louvre')),
      src,
    ),
  })
})

literature.forEach((lit, i) => {
  addPack(`lit-${i}`, L(
    `Letteratura ${i + 1}`, `Literature ${i + 1}`, `Literatura ${i + 1}`, `Litterature ${i + 1}`, `Literatur ${i + 1}`,
    `Literatura ${i + 1}`, `Literatuur ${i + 1}`, `Literatura ${i + 1}`, `Literatura ${i + 1}`, `Litteratur ${i + 1}`, `Literatura ${i + 1}`,
  ), {
    100: mul(
      L(...LOCALES.map((_, li) => ['Autore di', 'Author of', 'Autor de', 'Auteur de', 'Autor von', 'Autor de', 'Auteur van', 'Autor', 'Autorul', 'Forfattare till', 'Autor de'][li] + ` ${lit.work[li]}?`)),
      [0, 1, 2, 3].map((oi) => L(...LOCALES.map(() => rotateOpts(lit.author, literature.filter((x) => x !== lit).slice(0, 3).map((x) => x.author), i).arranged[oi]))),
      rotateOpts(lit.author, literature.filter((x) => x !== lit).slice(0, 3).map((x) => x.author), i).answerIdx,
      L(...LOCALES.map(() => lit.author)),
      src,
    ),
    200: tf(L(...LOCALES.map((_, li) => `${lit.work[li]} - ${lit.author}`)), true, L(...LOCALES.map(() => lit.author)), src),
    300: mul(
      L(...LOCALES.map((_, li) => ['Opera di', 'Work by', 'Obra de', 'Oeuvre de', 'Werk von', 'Obra de', 'Werk van', 'Dzielo', 'Opera lui', 'Verk av', 'Obra de'][li] + ` ${lit.author}?`)),
      [0, 1, 2, 3].map((oi) => L(...LOCALES.map((_, li) => rotateOpts(lit.work[li], literature.filter((x) => x !== lit).slice(0, 3).map((x) => x.work[li]), i + 1).arranged[oi]))),
      rotateOpts(lit.work[0], literature.filter((x) => x !== lit).slice(0, 3).map((x) => x.work[0]), i + 1).answerIdx,
      lit.work,
      src,
    ),
    400: open(
      L(...LOCALES.map((_, li) => ['Autore di', 'Author of', 'Autor de', 'Auteur de', 'Autor von', 'Autor de', 'Auteur van', 'Autor', 'Autorul', 'Forfattare', 'Autor de'][li] + ` ${lit.work[li]}`)),
      L(...LOCALES.map(() => lit.author)),
      L(...LOCALES.map(() => lit.author)),
      src,
    ),
    500: mul(
      L(...LOCALES.map((_, li) => ['Nobel per la letteratura esiste dal 1901?', 'Nobel Prize in Literature since 1901?', 'Nobel de Literatura desde 1901?', 'Nobel de litterature depuis 1901?', 'Literatur-Nobelpreis seit 1901?', 'Nobel de Literatura desde 1901?', 'Nobel Literatuur sinds 1901?', 'Nobel w literaturze od 1901?', 'Nobel pentru literatura din 1901?', 'Nobel i litteratur sedan 1901?', 'Nobel de Literatura des del 1901?'][li])),
      [
        L('Si', 'Yes', 'Si', 'Oui', 'Ja', 'Sim', 'Ja', 'Tak', 'Da', 'Ja', 'Si'),
        L('No', 'No', 'No', 'Non', 'Nein', 'Nao', 'Nee', 'Nie', 'Nu', 'Nej', 'No'),
        L('1950', '1950', '1950', '1950', '1950', '1950', '1950', '1950', '1950', '1950', '1950'),
        L('1800', '1800', '1800', '1800', '1800', '1800', '1800', '1800', '1800', '1800', '1800'),
      ],
      0,
      L(...LOCALES.map(() => '1901')),
      src,
    ),
  })
})

math.forEach((m, i) => {
  const opts = [m.a, ...m.wrong]
  addPack(`math-${i}`, L(
    `Matematica ${i + 1}`, `Math ${i + 1}`, `Matematicas ${i + 1}`, `Maths ${i + 1}`, `Mathe ${i + 1}`,
    `Matematica ${i + 1}`, `Wiskunde ${i + 1}`, `Matematyka ${i + 1}`, `Matematica ${i + 1}`, `Matte ${i + 1}`, `Matematiques ${i + 1}`,
  ), {
    100: mul(m.q, [0, 1, 2, 3].map((oi) => L(...LOCALES.map(() => rotateOpts(m.a, m.wrong, i).arranged[oi]))), rotateOpts(m.a, m.wrong, i).answerIdx, L(...LOCALES.map(() => m.a)), src),
    200: tf(L(...LOCALES.map((_, li) => `${m.q[li]} -> ${m.a}`)), true, L(...LOCALES.map(() => m.a)), src),
    300: mul(m.q, [0, 1, 2, 3].map((oi) => L(...LOCALES.map(() => rotateOpts(m.a, m.wrong, i + 2).arranged[oi]))), rotateOpts(m.a, m.wrong, i + 2).answerIdx, L(...LOCALES.map(() => m.a)), src),
    400: open(m.q, L(...LOCALES.map(() => m.a)), L(...LOCALES.map(() => m.a)), src),
    500: mul(
      L(...LOCALES.map((_, li) => ['Quanti lati ha un esagono?', 'How many sides does a hexagon have?', 'Cuantos lados tiene un hexagono?', 'Combien de cotes a un hexagone?', 'Wie viele Seiten hat ein Sechseck?', 'Quantos lados tem um hexagono?', 'Hoeveel zijden heeft een zeshoek?', 'Ile bokow ma szesciokat?', 'Cate laturi are un hexagon?', 'Hur manga sidor har en hexagon?', 'Quants costats te un hexagon?'][li])),
      [
        L('6', '6', '6', '6', '6', '6', '6', '6', '6', '6', '6'),
        L('5', '5', '5', '5', '5', '5', '5', '5', '5', '5', '5'),
        L('8', '8', '8', '8', '8', '8', '8', '8', '8', '8', '8'),
        L('4', '4', '4', '4', '4', '4', '4', '4', '4', '4', '4'),
      ],
      0,
      L(...LOCALES.map(() => '6')),
      src,
    ),
  })
})

films.forEach((f, i) => {
  addPack(`film-${i}`, L(
    `Cinema ${i + 1}`, `Film ${i + 1}`, `Cine ${i + 1}`, `Cinema ${i + 1}`, `Film ${i + 1}`,
    `Cinema ${i + 1}`, `Film ${i + 1}`, `Film ${i + 1}`, `Film ${i + 1}`, `Film ${i + 1}`, `Cinema ${i + 1}`,
  ), {
    100: mul(
      L(...LOCALES.map((_, li) => ['Regista di', 'Director of', 'Director de', 'Realisateur de', 'Regisseur von', 'Realizador de', 'Regisseur van', 'Rezyser', 'Regizorul lui', 'Regissor till', 'Director de'][li] + ` ${f.title}?`)),
      [0, 1, 2, 3].map((oi) => L(...LOCALES.map(() => rotateOpts(f.director, films.filter((x) => x !== f).slice(0, 3).map((x) => x.director), i).arranged[oi]))),
      rotateOpts(f.director, films.filter((x) => x !== f).slice(0, 3).map((x) => x.director), i).answerIdx,
      L(...LOCALES.map(() => f.director)),
      src,
    ),
    200: tf(L(...LOCALES.map(() => `${f.title} (${f.year})`)), true, L(...LOCALES.map(() => f.year)), src),
    300: mul(
      L(...LOCALES.map((_, li) => ['Anno di', 'Year of', 'Ano de', 'Annee de', 'Jahr von', 'Ano de', 'Jaar van', 'Rok', 'Anul', 'Ar for', 'Any de'][li] + ` ${f.title}?`)),
      [0, 1, 2, 3].map((oi) => L(...LOCALES.map(() => rotateOpts(f.year, films.filter((x) => x !== f).slice(0, 3).map((x) => x.year), i).arranged[oi]))),
      rotateOpts(f.year, films.filter((x) => x !== f).slice(0, 3).map((x) => x.year), i).answerIdx,
      L(...LOCALES.map(() => f.year)),
      src,
    ),
    400: open(
      L(...LOCALES.map((_, li) => ['Regista di', 'Director of', 'Director de', 'Realisateur de', 'Regisseur von', 'Realizador de', 'Regisseur van', 'Rezyser', 'Regizor', 'Regissor', 'Director de'][li] + ` ${f.title}`)),
      L(...LOCALES.map(() => f.director)),
      L(...LOCALES.map(() => f.director)),
      src,
    ),
    500: mul(
      L(...LOCALES.map((_, li) => ['Primo festival di Cannes: circa 1946?', 'First Cannes festival around 1946?', 'Primer festival de Cannes ~1946?', 'Premier festival de Cannes ~1946?', 'Erstes Cannes-Festival ~1946?', 'Primeiro festival de Cannes ~1946?', 'Eerste Cannes-festival ~1946?', 'Pierwszy festiwal w Cannes ~1946?', 'Primul festival de la Cannes ~1946?', 'Forsta Cannes-festivalen ~1946?', 'Primer festival de Canes ~1946?'][li])),
      [
        L('Si', 'Yes', 'Si', 'Oui', 'Ja', 'Sim', 'Ja', 'Tak', 'Da', 'Ja', 'Si'),
        L('No', 'No', 'No', 'Non', 'Nein', 'Nao', 'Nee', 'Nie', 'Nu', 'Nej', 'No'),
        L('1900', '1900', '1900', '1900', '1900', '1900', '1900', '1900', '1900', '1900', '1900'),
        L('2000', '2000', '2000', '2000', '2000', '2000', '2000', '2000', '2000', '2000', '2000'),
      ],
      0,
      L(...LOCALES.map(() => '1946')),
      src,
    ),
  })
})

music.forEach((mu, i) => {
  addPack(`music-${i}`, L(
    `Musica ${i + 1}`, `Music ${i + 1}`, `Musica ${i + 1}`, `Musique ${i + 1}`, `Musik ${i + 1}`,
    `Musica ${i + 1}`, `Muziek ${i + 1}`, `Muzyka ${i + 1}`, `Muzica ${i + 1}`, `Musik ${i + 1}`, `Musica ${i + 1}`,
  ), {
    100: mul(
      L(...LOCALES.map((_, li) => ['Chi e legato a', 'Who is linked to', 'Quien esta ligado a', 'Qui est lie a', 'Wer ist verbunden mit', 'Quem esta ligado a', 'Wie hoort bij', 'Kto jest zwiazany z', 'Cine e legat de', 'Vem kopplas till', 'Qui esta lligat a'][li] + ` ${mu.work}?`)),
      [0, 1, 2, 3].map((oi) => L(...LOCALES.map(() => rotateOpts(mu.artist, music.filter((x) => x !== mu).slice(0, 3).map((x) => x.artist), i).arranged[oi]))),
      rotateOpts(mu.artist, music.filter((x) => x !== mu).slice(0, 3).map((x) => x.artist), i).answerIdx,
      L(...LOCALES.map(() => mu.artist)),
      src,
    ),
    200: tf(L(...LOCALES.map(() => `${mu.artist} - ${mu.work}`)), true, L(...LOCALES.map(() => mu.artist)), src),
    300: mul(
      L(...LOCALES.map((_, li) => ['Opera/album legato a', 'Work/album linked to', 'Obra/album ligado a', 'Oeuvre/album lie a', 'Werk/Album von', 'Obra/album ligado a', 'Werk/album van', 'Dzielo/album', 'Opera/album', 'Verk/album', 'Obra/album de'][li] + ` ${mu.artist}?`)),
      [0, 1, 2, 3].map((oi) => L(...LOCALES.map(() => rotateOpts(mu.work, music.filter((x) => x !== mu).slice(0, 3).map((x) => x.work), i + 1).arranged[oi]))),
      rotateOpts(mu.work, music.filter((x) => x !== mu).slice(0, 3).map((x) => x.work), i + 1).answerIdx,
      L(...LOCALES.map(() => mu.work)),
      src,
    ),
    400: open(
      L(...LOCALES.map((_, li) => ['Artista di', 'Artist of', 'Artista de', 'Artiste de', 'Kunstler von', 'Artista de', 'Artiest van', 'Artysta', 'Artistul', 'Artist bakom', 'Artista de'][li] + ` ${mu.work}`)),
      L(...LOCALES.map(() => mu.artist)),
      L(...LOCALES.map(() => mu.artist)),
      src,
    ),
    500: mul(
      L(...LOCALES.map((_, li) => ['Quante corde ha tipicamente una chitarra standard?', 'How many strings on a standard guitar?', 'Cuantas cuerdas tiene una guitarra estandar?', 'Combien de cordes une guitare standard?', 'Wie viele Saiten hat eine Standardgitarre?', 'Quantas cordas tem um violao padrao?', 'Hoeveel snaren heeft een standaardgitaar?', 'Ile strun ma standardowa gitara?', 'Cate corzi are o chitara standard?', 'Hur manga strangar har en standardgitarr?', 'Quantes cordes te una guitarra estandard?'][li])),
      [
        L('6', '6', '6', '6', '6', '6', '6', '6', '6', '6', '6'),
        L('4', '4', '4', '4', '4', '4', '4', '4', '4', '4', '4'),
        L('8', '8', '8', '8', '8', '8', '8', '8', '8', '8', '8'),
        L('12', '12', '12', '12', '12', '12', '12', '12', '12', '12', '12'),
      ],
      0,
      L(...LOCALES.map(() => '6')),
      src,
    ),
  })
})

const packIds = Object.keys(packs)
if (packIds.length < 8) throw new Error('need at least 8 packs')

const themeNames = (n) => L(
  `Set ${n}`, `Set ${n}`, `Set ${n}`, `Serie ${n}`, `Set ${n}`,
  `Set ${n}`, `Set ${n}`, `Zestaw ${n}`, `Set ${n}`, `Set ${n}`, `Set ${n}`,
)

const themes = []
for (let n = 1; n <= 200; n++) {
  const chosen = []
  for (let k = 0; k < 8; k++) {
    chosen.push(packIds[(n * 3 + k * 7) % packIds.length])
  }
  // ensure unique packs in theme
  const unique = [...new Set(chosen)]
  while (unique.length < 8) {
    const next = packIds[(unique.length * 11 + n) % packIds.length]
    if (!unique.includes(next)) unique.push(next)
    else unique.push(packIds[(unique.length + n + 13) % packIds.length])
  }
  const finalPacks = [...new Set(unique)].slice(0, 8)
  while (finalPacks.length < 8) finalPacks.push(packIds[finalPacks.length % packIds.length])

  themes.push({
    id: `theme-${String(n).padStart(3, '0')}`,
    name: L(
      `Tema ${n}`, `Theme ${n}`, `Tema ${n}`, `Theme ${n}`, `Thema ${n}`,
      `Tema ${n}`, `Thema ${n}`, `Temat ${n}`, `Tema ${n}`, `Tema ${n}`, `Tema ${n}`,
    ),
    packs: finalPacks.slice(0, 8),
  })
}

const bank = { locales: LOCALES, diff: DIFF, packs, themes }
fs.mkdirSync(path.dirname(OUT), { recursive: true })
fs.writeFileSync(OUT, JSON.stringify(bank))
console.log(`wrote ${OUT}`)
console.log(`packs=${packIds.length} themes=${themes.length} bytes=${fs.statSync(OUT).size}`)
