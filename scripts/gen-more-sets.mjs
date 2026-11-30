import fs from 'fs'
import path from 'path'

const root = 'src/data/sets'
const diff = { 100: 'easy', 200: 'easy-medium', 300: 'medium', 400: 'hard', 500: 'very-hard' }
const opt = (a, b, c, d) => [
  { id: 'a', text: a },
  { id: 'b', text: b },
  { id: 'c', text: c },
  { id: 'd', text: d },
]

const q = (text, options, answer, explanation, source, type = 'multiple') => ({
  text, options, answer, explanation, source, type,
})

const catShort = (cat) => {
  const overrides = {
    'Podcast e radio': 'RAD',
    'Podcast fiction': 'PFC',
    'Youtube e creator': 'YTC',
    'Libri young adult': 'LYA',
    'Citta d Italia': 'CTI',
    'Simboli d Italia': 'SYM',
    'Ambiente e clima': 'CLI',
    'Eta moderna': 'MOD',
    'Guerre mondiali': 'GMW',
  }
  return overrides[cat] ?? cat.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase()
}

const buildSet = (id, name, prefix, categories, bank) => {
  const questions = []
  for (const cat of categories) {
    for (const value of [100, 200, 300, 400, 500]) {
      const item = bank[cat][value]
      const short = catShort(cat)
      questions.push({
        id: `${prefix}-${short}-${value}`,
        category: cat,
        value,
        difficulty: diff[value],
        type: item.type || 'multiple',
        text: item.text,
        ...(item.type === 'multiple' || !item.type ? { options: item.options } : {}),
        answer: item.answer,
        explanation: item.explanation,
        source: item.source,
      })
    }
  }
  return { id, name, version: 1, categories, questions }
}

const stemCats = ['Fisica', 'Chimica', 'Biologia', 'Matematica', 'Ingegneria', 'Medicina', 'Ambiente e clima', 'Spazio']
const stem = {
  Fisica: {
    100: q('Quale unità misura la forza nel Sistema Internazionale?', opt('Newton', 'Joule', 'Watt', 'Pascal'), 'a', 'Il newton (N) è l\'unità di forza.', 'https://www.britannica.com/science/newton-unit-of-measurement'),
    200: q('La velocità della luce nel vuoto è circa 300 000 km/s.', null, 'true', 'Nel vuoto la luce viaggia a circa 299 792 km/s.', 'https://www.britannica.com/science/speed-of-light', 'truefalse'),
    300: q('Chi formulò le tre leggi del moto?', opt('Isaac Newton', 'Galileo Galilei', 'Albert Einstein', 'James Maxwell'), 'a', 'Newton pubblicò le leggi del moto nel 1687.', 'https://www.britannica.com/science/Newtons-laws-of-motion'),
    400: q('Cosa misura il joule?', opt('Energia o lavoro', 'Intensità elettrica', 'Pressione', 'Frequenza'), 'a', 'Il joule è l\'unità di energia e lavoro.', 'https://www.britannica.com/science/joule-unit-of-measurement'),
    500: q('Come si chiama la forza che oppone il movimento tra due superfici a contatto?', null, 'Attrito', 'L\'attrito contrasta lo scorrimento relativo.', 'https://www.britannica.com/science/friction', 'open'),
  },
  Chimica: {
    100: q('Qual è il simbolo chimico dell\'ossigeno?', opt('O', 'Ox', 'Og', 'Os'), 'a', 'O è il simbolo dell\'ossigeno.', 'https://pubchem.ncbi.nlm.nih.gov/element/Oxygen'),
    200: q('L\'acqua ha formula H₂O.', null, 'true', 'Due atomi di idrogeno e uno di ossigeno.', 'https://pubchem.ncbi.nlm.nih.gov/compound/Water'),
    300: q('Quale gas rende le bevande gassate?', opt('Anidride carbonica', 'Azoto', 'Elio', 'Idrogeno'), 'a', 'La CO₂ dissolta crea le bollicine.', 'https://www.britannica.com/science/carbon-dioxide'),
    400: q('Il pH 7 indica una soluzione:', opt('Neutra', 'Molto acida', 'Molto basica', 'Tossica per definizione'), 'a', 'pH 7 è neutro in scala a 25 °C.', 'https://www.britannica.com/science/pH'),
    500: q('Come si chiama il numero che indica protoni nel nucleo di un atomo?', null, 'Numero atomico', 'Il numero atomico definisce l\'elemento.', 'https://www.britannica.com/science/atomic-number', 'open'),
  },
  Biologia: {
    100: q('Quale organello delle cellule vegetali effettua la fotosintesi?', opt('Cloroplasto', 'Mitocondrio', 'Nucleo', 'Ribosoma'), 'a', 'I cloroplasti contengono la clorofilla.', 'https://www.britannica.com/science/chloroplast'),
    200: q('L\'uomo ha 46 cromosomi nelle cellule somatiche.', null, 'true', '23 coppie di cromosomi.', 'https://www.genome.gov/genetics-glossary/Chromosome'),
    300: q('Quale molecola conserva l\'informazione genetica?', opt('DNA', 'ATP', 'Glucosio', 'Urea'), 'a', 'Il DNA codifica le istruzioni ereditarie.', 'https://www.britannica.com/science/DNA'),
    400: q('Come si chiama il processo di divisione cellulare che forma gameti?', opt('Meiosi', 'Mitosi', 'Osmosi', 'Diffusione'), 'a', 'La meiosi riduce il numero cromosomico.', 'https://www.britannica.com/science/meiosis'),
    500: q('Come si chiamano le unità funzionali del polmone dove avvenge gli scambi gassosi?', null, 'Alveoli', 'Negli alveoli passa ossigeno e anidride carbonica.', 'https://www.britannica.com/science/alveolus-anatomy', 'open'),
  },
  Matematica: {
    100: q('Quanto è l\'area di un quadrato di lato 4 cm?', opt('16 cm²', '8 cm²', '12 cm²', '4 cm²'), 'a', 'Area = lato × lato = 16 cm².', 'https://www.britannica.com/science/area-mathematics'),
    200: q('Zero è un numero pari.', null, 'true', '0 è divisible per 2.', 'https://www.britannica.com/science/even-number'),
    300: q('Quale figura ha tutti i lati uguali e angoli di 90°?', opt('Quadrato', 'Rombo', 'Trapezio', 'Parallelogramma'), 'a', 'Il quadrato è un rombo con angoli retti.', 'https://www.britannica.com/science/square-mathematics'),
    400: q('La radice quadrata di 144 vale:', opt('12', '14', '11', '72'), 'a', '12 × 12 = 144.', 'https://www.britannica.com/science/square-root'),
    500: q('Come si chiama una sequenza in cui ogni termine è la somma dei due precedenti (1, 1, 2, 3, 5…)?', null, 'Fibonacci', 'La successione di Fibonacci è un classico della matematica.', 'https://www.britannica.com/science/Fibonacci-number', 'open'),
  },
  Ingegneria: {
    100: q('Un ponte ad arco trasmette carichi principalmente come:', opt('Compressione', 'Solo trazione', 'Magnetismo', 'Evaporazione'), 'a', 'L\'arco spinge verso le spalle.', 'https://www.britannica.com/technology/arch-bridge'),
    200: q('Un circuito elettrico chiuso permette il passaggio di corrente.', null, 'true', 'Serve un percorso chiuso continuo.', 'https://www.britannica.com/science/electric-circuit'),
    300: q('Cosa misura tipicamente un ingegnere strutturale sul ponte?', opt('Carichi e resistenza', 'Solo il colore', 'La profondità degli oceani', 'La densità del sangue'), 'a', 'Si verificano sollecitazioni e sicurezza.', 'https://www.britannica.com/technology/bridge-engineering'),
    400: q('Quale macchina semplice è una rampa inclinata?', opt('Piano inclinato', 'Cuneo', 'Puleggia', 'Leva'), 'a', 'Il piano inclinato riduce la forza necessaria.', 'https://www.britannica.com/science/inclined-plane'),
    500: q('Come si chiama lo studio del movimento e delle forze in progettazione?', null, 'Meccanica', 'La meccanica guida molti calcoli ingegneristici.', 'https://www.britannica.com/science/mechanics', 'open'),
  },
  Medicina: {
    100: q('Quale organo pompa il sangue nel corpo umano?', opt('Cuore', 'Fegato', 'Rene', 'Stomaco'), 'a', 'Il cuore è il muscolo pompa del circolo.', 'https://www.britannica.com/science/heart'),
    200: q('I globuli rossi trasportano l\'ossigeno.', null, 'true', 'Contengono emoglobina.', 'https://www.britannica.com/science/red-blood-cell'),
    300: q('Quale professionista prescrive farmaci e diagnostica malattie comuni?', opt('Medico', 'Geologo', 'Architetto', 'Agronomo'), 'a', 'Il medico è il punto di riferimento sanitario.', 'https://www.britannica.com/topic/physician'),
    400: q('Cosa significa vaccino?', opt('Preparato che stimola immunità', 'Farmaco solo antidolorifico', 'Tipo di intervento chirurgico', 'Esame radiologico'), 'a', 'I vaccini allenano il sistema immunitario.', 'https://www.britannica.com/science/vaccine'),
    500: q('Come si chiama la misura della pressione del sangue sulle pareti arteriose?', null, 'Pressione arteriosa', 'Si misura in mmHg con sfigmomanometro.', 'https://www.britannica.com/science/blood-pressure', 'open'),
  },
  'Ambiente e clima': {
    100: q('Quale gas le piante assorbono durante la fotosintesi?', opt('Anidride carbonica', 'Ossigeno', 'Azoto', 'Ozono'), 'a', 'La CO₂ entra nelle foglie.', 'https://www.britannica.com/science/photosynthesis'),
    200: q('Il riciclo della carta riduce il consumo di legname.', null, 'true', 'Recuperare la carta limita l\'abbattimento di alberi.', 'https://www.epa.gov/recycle'),
    300: q('Cosa indica principalmente la temperatura media globale in aumento?', opt('Riscaldamento climatico', 'Luna più vicina', 'Più terremoti', 'Maree più basse sempre'), 'a', 'Il clima globale si sta modificando.', 'https://www.britannica.com/science/climate-change'),
    400: q('Quale fonte è considerata rinnovabile?', opt('Energia solare', 'Carbone', 'Petrolio', 'Gas naturale fossile'), 'a', 'Il Sole si rinnova ogni giorno.', 'https://www.britannica.com/science/solar-energy'),
    500: q('Come si chiama l\'insieme di tutti gli organismi e l\'ambiente in un\'area?', null, 'Ecosistema', 'Prossimità di specie, clima e suolo.', 'https://www.britannica.com/science/ecosystem', 'open'),
  },
  Spazio: {
    100: q('Quale pianeta è noto come "stella del mattino" o "stella della sera"?', opt('Venere', 'Giove', 'Nettuno', 'Urano'), 'a', 'Venere è molto luminosa nel cielo.', 'https://www.britannica.com/place/Venus-planet'),
    200: q('La Luna orbita intorno alla Terra.', null, 'true', 'La Luna è il nostro satellite naturale.', 'https://science.nasa.gov/moon/'),
    300: q('Quale missione portò l\'uomo sulla Luna nel 1969?', opt('Apollo 11', 'Voyager 1', 'Sputnik 1', 'Hubble'), 'a', 'Apollo 11 con Armstrong e Aldrin.', 'https://www.nasa.gov/mission/apollo-11/'),
    400: q('Il Sole è una:', opt('Stella', 'Pianeta ghiacciato', 'Galassia', 'Cometa'), 'a', 'Il Sole è la stella del Sistema Solare.', 'https://science.nasa.gov/sun/'),
    500: q('Come si chiama la galassia che ospita il Sole?', null, 'Via Lattea', 'Siamo in un braccio della Via Lattea.', 'https://science.nasa.gov/mission/hubble/', 'open'),
  },
}

const storia2Cats = ['Antica Roma', 'Medioevo', 'Rinascimento', 'Eta moderna', 'Novecento', 'Esplorazioni', 'Rivoluzioni', 'Guerre mondiali']
const storia2 = {
  'Antica Roma': {
    100: q('In quale fiume, secondo la tradizione, furono gettati Romolo e Remo?', opt('Tevere', 'Po', 'Arno', 'Adige'), 'a', 'La leggenda colloca la fondazione sul Tevere.', 'https://www.britannica.com/place/Rome'),
    200: q('I Romani costruirono acquedotti per portare l\'acqua nelle città.', null, 'true', 'Gli acquedotti sono un simbolo dell\'ingegneria romana.', 'https://www.britannica.com/technology/Roman-aqueduct'),
    300: q('Chi fu il primo imperatore romano?', opt('Augusto', 'Cesare', 'Nerone', 'Traiano'), 'a', 'Augusto regnò dal 27 a.C.', 'https://www.britannica.com/biography/Augustus-Roman-emperor'),
    400: q('Quale lingua antica si parlava a Roma?', opt('Latino', 'Greco moderno', 'Arabo', 'Francese'), 'a', 'Il latino fu la lingua dell\'Impero.', 'https://www.britannica.com/topic/Latin-language'),
    500: q('Come si chiamava l\'edificio romano per spettacoli di gladiatori più famoso oggi a Roma?', null, 'Colosseo', 'Il Colosseo o Anfiteatro Flavio.', 'https://www.britannica.com/topic/Colosseum', 'open'),
  },
  Medioevo: {
    100: q('Quale sistema sociale europeo legava contadini alla terra del signore?', opt('Feudalesimo', 'Comunismo', 'Capitalismo industriale', 'Democrazia ateniese'), 'a', 'Il feudalesimo strutturò il Medioevo.', 'https://www.britannica.com/topic/feudalism'),
    200: q('Le Crociate furono spedizioni militari verso la Terra Santa.', null, 'true', 'Durarono nel corso di secoli.', 'https://www.britannica.com/event/Crusades'),
    300: q('Chi realizzò la cupola del Duomo di Firenze?', opt('Filippo Brunelleschi', 'Giotto', 'Donatello', 'Raffaello'), 'a', 'Brunelleschi completò la cupola nel 1436.', 'https://www.britannica.com/biography/Filippo-Brunelleschi'),
    400: q('In quale ordine religioso insegnava Tommaso d\'Aquino?', opt('Domenicani', 'Francescani', 'Benedettini', 'Cistercensi'), 'a', 'Tommaso fu teologo domenicano.', 'https://www.britannica.com/biography/Saint-Thomas-Aquinas'),
    500: q('Come si chiamava la pestilenza che colpì l\'Europa nel 1347-1351?', null, 'Peste nera', 'La peste bubbonica uccise milioni di persone.', 'https://www.britannica.com/event/Black-Death', 'open'),
  },
  Rinascimento: {
    100: q('Chi dipinse la Gioconda?', opt('Leonardo da Vinci', 'Michelangelo', 'Tiziano', 'Caravaggio'), 'a', 'Leonardo realizzò il ritratto nel Cinquecento.', 'https://www.louvre.fr'),
    200: q('Il Rinascimento nacque in Italia intorno al XV secolo.', null, 'true', 'Firenze fu uno dei centri principali.', 'https://www.britannica.com/event/Renaissance'),
    300: q('Quale famiglia finanziò molte opere a Firenze?', opt('Medici', 'Borghese', 'Savoia', 'Habsburg'), 'a', 'I Medici furono mecenati decisivi.', 'https://www.britannica.com/topic/Medici-family'),
    400: q('Chi scolpì il David di marmo?', opt('Michelangelo Buonarroti', 'Donatello', 'Bernini', 'Canova'), 'a', 'Michelangelo scolpì il David tra 1501 e 1504.', 'https://www.britannica.com/topic/David-sculpture-by-Michelangelo'),
    500: q('Come si chiama la tecnica che crea profondità disegnando linee convergenti?', null, 'Prospettiva', 'La prospettiva lineare fu sviluppata nel Rinascimento.', 'https://www.britannica.com/art/linear-perspective', 'open'),
  },
  'Eta moderna': {
    100: q('Chi descrisse la rotazione della Terra intorno al Sole?', opt('Galileo Galilei', 'Tolomeo', 'Einstein', 'Faraday'), 'a', 'Galileo sostenne il sistema eliocentrico.', 'https://www.britannica.com/biography/Galileo-Galilei'),
    200: q('La stampa a caratteri mobili si diffuse in Europa grazie a Gutenberg.', null, 'true', 'La stampa accelerò la diffusione del sapere.', 'https://www.britannica.com/biography/Johannes-Gutenberg'),
    300: q('Quale illuminista scrisse Candide?', opt('Voltaire', 'Rousseau', 'Montesquieu', 'Diderot'), 'a', 'Voltaire pubblicò Candide nel 1759.', 'https://www.britannica.com/topic/Candide-by-Voltaire'),
    400: q('In quale secolo ebbe luogo la Rivoluzione industriale in Gran Bretagna?', opt('XVIII', 'X', 'XXI', 'VI'), 'a', 'La industrializzazione partì dal XVIII secolo.', 'https://www.britannica.com/event/Industrial-Revolution'),
    500: q('Come si chiamò il Congresso che ridisegnò l\'Europa nel 1814-1815 dopo le guerre napoleoniche?', null, 'Congresso di Vienna', 'Il Congresso di Vienna stabilì un nuovo ordine europeo.', 'https://www.britannica.com/event/Congress-of-Vienna', 'open'),
  },
  Novecento: {
    100: q('In quale anno l\'uomo è atterrato sulla Luna?', opt('1969', '1945', '1914', '1991'), 'a', 'Il 20 luglio 1969 Apollo 11.', 'https://www.nasa.gov/mission/apollo-11/'),
    200: q('L\'Organizzazione delle Nazioni Unite fu fondata dopo la Seconda guerra mondiale.', null, 'true', 'La Carta delle Nazioni Unite è del 1945.', 'https://www.britannica.com/topic/United-Nations'),
    300: q('Chi teorizzò la relatività?', opt('Albert Einstein', 'Marconi', 'Newton', 'Edison'), 'a', 'Einstein pubblicò la teoria speciale nel 1905.', 'https://www.britannica.com/biography/Albert-Einstein'),
    400: q('Quale velivolo dei fratelli Wright volò a Kitty Hawk nel 1903?', opt('Il primo velivolo a motore controllato', 'Un dirigibile', 'Un elicottero moderno', 'Un aereo a reazione del 1960'), 'a', 'Il volo motorizzato del 1903 fu pionieristico.', 'https://www.britannica.com/biography/Wright-brothers'),
    500: q('Come si chiamò il muro che separò Berlino Est e Ovest dal 1961 al 1989?', null, 'Muro di Berlino', 'Cadde nel 1989.', 'https://www.britannica.com/topic/Berlin-Wall', 'open'),
  },
  Esplorazioni: {
    100: q('Chi raggiunse le Americhe nel 1492 al servizio della Spagna?', opt('Cristoforo Colombo', 'Magellano', 'Cook', 'Vespucci'), 'a', 'Colombo attraversò l\'Atlantico nel 1492.', 'https://www.britannica.com/biography/Christopher-Columbus'),
    200: q('Fernando Magellano organizzò la prima circumnavigazione del globo.', null, 'true', 'La spedizione partì nel 1519.', 'https://www.britannica.com/biography/Ferdinand-Magellan'),
    300: q('Quale esploratore italiano diede nome al continente americano?', opt('Amerigo Vespucci', 'Marco Polo', 'Cortés', 'Pizarro'), 'a', 'America deriva dal nome Amerigo.', 'https://www.britannica.com/biography/Amerigo-Vespucci'),
    400: q('Marco Polo visitò principalmente quale impero asiatico?', opt('Cina dei Yuan', 'Impero Inca', 'Atlantide', 'Regno Vikingo dell\'Islanda sola'), 'a', 'Marco Polo descrisse la Cina di Kublai Khan.', 'https://www.britannica.com/biography/Marco-Polo-European-explorer'),
    500: q('Come si chiamava la rotta marittima verso le Indie orientali gestita da compagnie europee?', null, 'Via delle spezie', 'Le spezie motivarono molte spedizioni.', 'https://www.britannica.com/event/Voyages-of-Christopher-Columbus', 'open'),
  },
  Rivoluzioni: {
    100: q('La Rivoluzione francese iniziò nel 1789.', null, 'true', 'L\'assalto alla Bastiglia è nel 1789.', 'https://www.britannica.com/event/French-Revolution', 'truefalse'),
    200: q('Quale rivoluzione portò macchine a vapore e fabbriche?', opt('Rivoluzione industriale', 'Rivoluzione agricola neolitica', 'Rivoluzione francese del 1789', 'Rivoluzione copernicana'), 'a', 'Cambiò produzione e società.', 'https://www.britannica.com/event/Industrial-Revolution'),
    300: q('La Rivoluzione scientifica favorì metodo sperimentale e matematica.', null, 'true', 'Galileo e Newton ne sono figure chiave.', 'https://www.britannica.com/event/Scientific-Revolution', 'truefalse'),
    400: q('Chi scrisse Il contratto sociale nel XVIII secolo?', opt('Jean-Jacques Rousseau', 'Shakespeare', 'Cervantes', 'Goethe'), 'a', 'Rousseau influenzò il pensiero politico moderno.', 'https://www.britannica.com/topic/The-Social-Contract-by-Rousseau'),
    500: q('Come si chiama la rivoluzione che trasformò l\'agricoltura con nuove colture e rotazioni in Europa?', null, 'Rivoluzione agricola', 'Precedette e accompagnò l\'industrializzazione.', 'https://www.britannica.com/event/Agricultural-Revolution', 'open'),
  },
  'Guerre mondiali': {
    100: q('In quale anno iniziò la Prima guerra mondiale in Europa?', opt('1914', '1939', '1945', '1870'), 'a', 'La guerra iniziò nell\'estate del 1914.', 'https://www.britannica.com/event/World-War-I'),
    200: q('La Seconda guerra mondiale in Europa iniziò nel 1939.', null, 'true', 'Dopo l\'invasione della Polonia.', 'https://www.britannica.com/event/World-War-II'),
    300: q('Quale trattato pose fine alla Prima guerra mondiale con la Germania nel 1919?', opt('Trattato di Versailles', 'Trattato di Roma', 'Patto di Locarno del futuro', 'Trattato di Parigi 1957 UE'), 'a', 'Il Trattato di Versailles fu firmato a Parigi.', 'https://www.britannica.com/event/Treaty-of-Versailles-1919'),
    400: q('In quale anno fu firmata la Carta delle Nazioni Unite?', opt('1945', '1918', '1935', '1957'), 'a', 'La Carta ONU è stata firmata il 26 giugno 1945.', 'https://www.britannica.com/topic/United-Nations'),
    500: q('Come si chiamò la giornata del 1944 con lo sbarco alleato in Normandia?', null, 'D-Day', 'Lo sbarco in Normandia è il 6 giugno 1944.', 'https://www.britannica.com/event/Normandy-Invasion', 'open'),
  },
}

const mediaCats = ['Fotografia', 'Pubblicita', 'Podcast e radio', 'Giornalismo', 'Youtube e creator', 'Libri young adult', 'Podcast fiction', 'Design grafico']
const media = {
  Fotografia: {
    100: q('Cosa regola la quantità di luce che entra nell\'obiettivo?', opt('Diaframma', 'Cornice', 'Cartolina', 'Cornetta'), 'a', 'Il diaframma controlla l\'apertura.', 'https://www.britannica.com/technology/aperture-photography'),
    200: q('Il bianco e nero è uno stile fotografico senza colore.', null, 'true', 'Molte foto artistiche sono in monocromo.', 'https://www.britannica.com/technology/photography', 'truefalse'),
    300: q('Quale formato file comprime spesso le foto sul web?', opt('JPEG', 'CSV', 'MP3', 'TXT'), 'a', 'JPEG è comune per immagini.', 'https://www.britannica.com/technology/JPEG'),
    400: q('La regola dei terzi aiuta a:', opt('Comporre l\'inquadratura', 'Sviluppare pellicola al buio solo', 'Stampare giornali', 'Regolare la radio AM'), 'a', 'Suddivide il frame in nove zone.', 'https://www.britannica.com/technology/photography'),
    500: q('Come si chiama l\'effetto sfocato dello sfondo in ritratto con obiettivo luminoso?', null, 'Bokeh', 'Il bokeh dipende da aperture ampie.', 'https://www.britannica.com/technology/photography', 'open'),
  },
  Pubblicita: {
    100: q('Cosa è uno slogan?', opt('Frase breve di un brand', 'Tipo di fotocamera', 'Canale radiofonico', 'Mappa geografica'), 'a', 'Lo slogan riassume un messaggio pubblicitario.', 'https://www.britannica.com/topic/advertising'),
    200: q('Un logo identifica visivamente un marchio.', null, 'true', 'Il logo rafforza il riconoscimento.', 'https://www.britannica.com/topic/logo'),
    300: q('Quale mezzo trasmette spot anche in streaming online?', opt('Video digitale', 'Solo telegrafia', 'Incisioni rupestri', 'Carta assorbente'), 'a', 'Il video online è un canale pubblicitario.', 'https://www.britannica.com/topic/advertising'),
    400: q('Cosa misura spesso il CTR nella pubblicità online?', opt('Percentuale di clic', 'Volume del mare', 'Umidità', 'Peso atomico'), 'a', 'Click-Through Rate = clic÷visualizzazioni.', 'https://www.britannica.com/topic/advertising'),
    500: q('Come si chiama il professionista che scrive testi per annunci?', null, 'Copywriter', 'Il copywriter cura headline e body copy.', 'https://www.britannica.com/topic/advertising', 'open'),
  },
  'Podcast e radio': {
    100: q('I podcast si ascoltano tipicamente in streaming o download audio.', null, 'true', 'Sono episodi audio digitali.', 'https://www.britannica.com/technology/podcast', 'truefalse'),
    200: q('Cosa significa FM in radio?', opt('Frequency Modulation', 'Fast Music', 'Free Media', 'Fixed Mode'), 'a', 'FM è modulazione di frequenza.', 'https://www.britannica.com/technology/frequency-modulation'),
    300: q('Chi inventò la radio tradizionalmente associata alla patente del 1895?', opt('Guglielmo Marconi', 'Edison', 'Bell', 'Tesla senza alcuna radio'), 'a', 'Marconi è pioniere della radiofonia.', 'https://www.britannica.com/biography/Guglielmo-Marconi'),
    400: q('Un podcast pubblica episodi:', opt('Periodicamente', 'Solo una volta al secolo obbligatorio', 'Mai', 'Solo in cartaceo'), 'a', 'Serie episodiche a cadenza regolare.', 'https://www.britannica.com/technology/podcast'),
    500: q('Come si chiama il file XML che elenca gli episodi di un podcast per le app?', null, 'Feed RSS', 'L\'RSS permette la sottoscrizione automatica.', 'https://www.britannica.com/technology/podcast', 'open'),
  },
  Giornalismo: {
    100: q('Chi verifica e scrive notizie per un giornale?', opt('Giornalista', 'Idraulico', 'Agronomo', 'Astronauta'), 'a', 'Il giornalista informa il pubblico.', 'https://www.britannica.com/topic/journalism'),
    200: q('Il titolo in prima pagina si chiama titolo di testata o headline.', null, 'true', 'L\'headline attira l\'attenzione.', 'https://www.britannica.com/topic/headline'),
    300: q('Quale principio chiede di controllare le informazioni con fonti?', opt('Verifica', 'Ignorare dati', 'Copiare senza citare', 'Inventare nomi'), 'a', 'La fact-checking è base deontologica.', 'https://www.britannica.com/topic/journalism'),
    400: q('La carta stampata del giornale si chiama:', opt('Piatto', 'Firmware', 'Bios', 'Driver USB'), 'a', 'Il piatto è una pagina stampata.', 'https://www.britannica.com/topic/journalism'),
    500: q('Come si chiama l\'articolo che esprime l\'opinion del giornale?', null, 'Editoriale', 'Di solito nella sezione commento.', 'https://www.britannica.com/topic/editorial', 'open'),
  },
  'Youtube e creator': {
    100: q('YouTube è una piattaforma principalmente per video online.', null, 'true', 'Permette caricamento e visione di video.', 'https://www.britannica.com/topic/YouTube', 'truefalse'),
    200: q('Un content creator produce materiale per il pubblico online.', null, 'true', 'Blog, video, podcast: sono creator.', 'https://www.britannica.com/topic/social-media'),
    300: q('Quale metrica conta quante persone guardano un video?', opt('Visualizzazioni', 'Latitudine', 'pH', 'RPM del motore'), 'a', 'Le view misurano il pubblico raggiunto.', 'https://www.britannica.com/topic/YouTube'),
    400: q('Cosa può attivare un creator YouTube sul canale?', opt('Monetizzazione con annunci', 'Solo fattura cartacea obbligatoria', 'Licenza di pesca', 'Visto diplomatico'), 'a', 'Il programma partner gestisce gli annunci.', 'https://www.britannica.com/topic/YouTube'),
    500: q('Come si chiamano le persone iscritte che seguono regolarmente un canale?', null, 'Iscritti', 'Subscribers in inglese.', 'https://www.britannica.com/topic/social-media', 'open'),
  },
  'Libri young adult': {
    100: q('Young adult indica lettori adolescenti e giovani adulti.', null, 'true', 'Il segmento YA è tra 12 e 18 circa.', 'https://www.britannica.com/art/young-adult-fiction', 'truefalse'),
    200: q('Harry Potter di J. K. Rowling è una saga molto letta dai giovani.', null, 'true', 'È un fenomeno editoriale globale.', 'https://www.britannica.com/topic/Harry-Potter', 'truefalse'),
    300: q('Quale serie italiana di fantasy è di Licia Troisi?', opt('Cronache del mondo emerso', 'Il Signore degli Anelli', '1984', 'I promessi sposi sola edizione YA'), 'a', 'Troisi scrive per ragazzi.', 'https://www.britannica.com/art/young-adult-fiction'),
    400: q('Il distopico Hunger Games è di:', opt('Suzanne Collins', 'Dante', 'Manzoni', 'Hemingway'), 'a', 'Collins ha creato Katniss Everdeen.', 'https://www.britannica.com/topic/The-Hunger-Games-by-Collins'),
    500: q('Come si chiama il premio americano principale per letteratura per ragazzi?', null, 'Newbery Medal', 'Assegnato dalla American Library Association.', 'https://www.britannica.com/topic/Newbery-Medal', 'open'),
  },
  'Podcast fiction': {
    100: q('Un podcast fiction racconta storie fiction con audio e recitazione.', null, 'true', 'È narrativa audio seriale.', 'https://www.britannica.com/technology/podcast', 'truefalse'),
    200: q('Effetti sonori e musica possono arricchire un podcast narrativo.', null, 'true', 'Il sound design crea atmosfera.', 'https://www.britannica.com/technology/podcast', 'truefalse'),
    300: q('Una serie podcast a puntate si chiama spesso:', opt('Stagione', 'Piatto tipografico', 'Copertina solo cartacea', 'Indice cartaceo solo'), 'a', 'Le stagioni organizzano episodi.', 'https://www.britannica.com/technology/podcast'),
    400: q('Welcome to Night Vale è un esempio di podcast narrativo in:', opt('Inglese', 'Latino antico obbligatorio', 'Sanscrito', 'Codice Morse solo'), 'a', 'È una serie fantasy surreale molto nota.', 'https://www.britannica.com/technology/podcast'),
    500: q('Come si chiama il podcast narrativo americano ambientato in una cittadina surreale del deserto?', null, 'Welcome to Night Vale', 'Serie fiction molto influente nel podcasting narrativo.', 'https://www.britannica.com/technology/podcast', 'open'),
  },
  'Design grafico': {
    100: q('RGB sta per rosso, verde e blu.', null, 'true', 'È un modello colore per schermi.', 'https://www.britannica.com/technology/RGB-color-model', 'truefalse'),
    200: q('Una griglia aiuta ad allineare elementi nel layout.', null, 'true', 'La griglia organizza la composizione.', 'https://www.britannica.com/art/graphic-design', 'truefalse'),
    300: q('Quale software è molto usato per il vettoriale?', opt('Adobe Illustrator', 'Excel', 'Minecraft', 'Winrar'), 'a', 'Illustrator disegna grafiche vettoriali.', 'https://www.britannica.com/technology/Adobe-Illustrator'),
    400: q('Il carattere tipografico per il corpo del testo si chiama:', opt('Font', 'Motore', 'Pistone', 'Termostato'), 'a', 'La scelta del font influenza leggibilità.', 'https://www.britannica.com/technology/typeface'),
    500: q('Come si chiama il colore opposto su circle per aumentare contrasto?', null, 'Complementare', 'I complementari sono a 180° sulla ruota.', 'https://www.britannica.com/art/color', 'open'),
  },
}

const italiaCats = ['Regioni italiane', 'Citta d Italia', 'Cucina regionale', 'Dialetti e parole', 'Sport italiano', 'Cinema italiano', 'Musica italiana', 'Simboli d Italia']
const italia = {
  'Regioni italiane': {
    100: q('Quante regioni ha l\'Italia oggi?', opt('20', '15', '12', '25'), 'a', 'Le regioni sono 20.', 'https://www.britannica.com/place/Italy'),
    200: q('La Sardegna è una regione insulare italiana.', null, 'true', 'Con la Sicilia forma le due isole maggiori.', 'https://www.britannica.com/place/Sardinia-island-Italy', 'truefalse'),
    300: q('Quale regione ospita il Vesuvio?', opt('Campania', 'Piemonte', 'Liguria', 'Marche'), 'a', 'Il Vesuvio domina la baia di Napoli.', 'https://www.britannica.com/place/Mount-Vesuvius'),
    400: q('Il Trentino-Alto Adige confina con:', opt('Austria', 'Marocco', 'Giappone', 'Brasile'), 'a', 'È una regione di confine alpino.', 'https://www.britannica.com/place/Trentino-Alto-Adige'),
    500: q('Come si chiama la regione con capitale Firenze?', null, 'Toscana', 'La Toscana è al centro Italia.', 'https://www.britannica.com/place/Tuscany', 'open'),
  },
  'Citta d Italia': {
    100: q('Qual è la capitale d\'Italia?', opt('Roma', 'Milano', 'Napoli', 'Torino'), 'a', 'Roma è capitale dal 1871.', 'https://www.britannica.com/place/Rome'),
    200: q('Venezia è famosa per i canali.', null, 'true', 'La città è costruita su isole lagunari.', 'https://www.britannica.com/place/Venice', 'truefalse'),
    300: q('Il Duomo di Milano è dedicato a quale santo?', opt('Santa Maria Nascente', 'San Marco', 'San Petronio', 'San Gennaro'), 'a', 'È la cattedrale gotica di Milano.', 'https://www.britannica.com/topic/Milan-Cathedral'),
    400: q('Palazzo dei Normanni si trova a:', opt('Palermo', 'Aosta', 'Cagliari', 'Trieste'), 'a', 'È un monumento siciliano.', 'https://www.britannica.com/place/Palermo'),
    500: q('Come si chiama la città con la Mole Antonelliana?', null, 'Torino', 'Oggi ospita il Museo Nazionale del Cinema.', 'https://www.britannica.com/place/Turin', 'open'),
  },
  'Cucina regionale': {
    100: q('Il pesto alla genovese contiene basilico.', null, 'true', 'È tipico della Liguria.', 'https://www.britannica.com/topic/pesto', 'truefalse'),
    200: q('La carbonara tradizionale usa uova, guanciale e pecorino.', null, 'true', 'È un piatto romano iconico.', 'https://www.britannica.com/topic/carbonara', 'truefalse'),
    300: q('Quale regione è famosa per il Parmigiano Reggiano?', opt('Emilia-Romagna', 'Sicilia', 'Sardegna', 'Calabria sola'), 'a', 'Il formaggio DOP nasce in Emilia.', 'https://www.britannica.com/topic/Parmesan-cheese'),
    400: q('Le arancine (arancini) sono tipiche di:', opt('Sicilia', 'Valle d\'Aosta', 'Friuli', 'Molise sola'), 'a', 'Polpette di riso fritto siciliane.', 'https://www.britannica.com/topic/arancini'),
    500: q('Come si chiama il dolce natalizio milanese con uvetta e canditi?', null, 'Panettone', 'Il panettone milanese è un simbolo delle feste.', 'https://www.britannica.com/topic/panettone', 'open'),
  },
  'Dialetti e parole': {
    100: q('L\'italiano standard si basa principalmente sul toscano letterario.', null, 'true', 'Petrarca e Boccaccio contribuirono.', 'https://www.britannica.com/topic/Italian-language', 'truefalse'),
    200: q('Ciao è un saluto italiano usato nel mondo.', null, 'true', 'Deriva dal veneto "s-ciào" (schiavo).', 'https://www.treccani.it/enciclopedia/ciao/', 'truefalse'),
    300: q('Quale accento si sente spesso a Napoli?', opt('Napoletano', 'Finlandese', 'Giapponese', 'Russo'), 'a', 'Il napoletano è un dialetto meridionale.', 'https://www.britannica.com/topic/Neapolitan-dialect'),
    400: q('"Boh" in italiano colloquiale esprime:', opt('Incertezza', 'Certezza matematica', 'Inglese formale', 'Urlo di guerra'), 'a', '"Boh" indica dubbio o noncuranza.', 'https://www.treccani.it/enciclopedia/boh/'),
    500: q('Come si chiama il dialetto parlato a Firenze?', null, 'Fiorentino', 'Base storica dell\'italiano letterario.', 'https://www.britannica.com/topic/Florentine-dialect', 'open'),
  },
  'Sport italiano': {
    100: q('La Nazionale italiana di calcio è soprannominate azzurri.', null, 'true', 'Il blu Savoia è il colore storico.', 'https://www.britannica.com/sports/football-soccer', 'truefalse'),
    200: q('Quanti Mondiali FIFA ha vinto l\'Italia fino al 2024?', opt('4', '2', '6', '0'), 'a', '1934, 1938, 1982, 2006.', 'https://www.fifa.com'),
    300: q('Valentino Rossi è una leggenda di:', opt('Motociclismo', 'Nuoto artistico', 'Curling', 'Squash'), 'a', 'Ha vinto nove titoli mondiali MotoGP.', 'https://www.britannica.com/biography/Valentino-Rossi'),
    400: q('Il Giro d\'Italia è una corsa di:', opt('Ciclismo', 'Rugby', 'Pallanuoto', 'Scherma'), 'a', 'È uno dei tre Grand Tour.', 'https://www.britannica.com/sports/Giro-dItalia'),
    500: q('Come si chiama lo stadio olimpico di Roma spesso usato per calcio?', null, 'Stadio Olimpico', 'È nel Foro Italico.', 'https://www.britannica.com/place/Rome', 'open'),
  },
  'Cinema italiano': {
    100: q('Chi ha diretto La Dolce Vita?', opt('Federico Fellini', 'Sergio Leone', 'Pasolini', 'Wilder'), 'a', 'Fellini è maestro del cinema italiano.', 'https://www.britannica.com/topic/La-Dolce-Vita-film-by-Fellini'),
    200: q('Cinema Paradiso è un film di Giuseppe Tornatore.', null, 'true', 'Vinse l\'Oscar come film straniero nel 1990.', 'https://www.britannica.com/topic/Cinema-Paradiso', 'truefalse'),
    300: q('Il neorealismo italiano flourì dopo la Seconda guerra mondiale.', null, 'true', 'Filma la vita quotidiana con attori non professionisti.', 'https://www.britannica.com/art/Neorealism-Italian-art', 'truefalse'),
    400: q('Life Is Beautiful è di e con:', opt('Roberto Benigni', 'Woody Allen', 'Kubrick', 'Spielberg'), 'a', 'Benigni vinse l\'Oscar come attore nel 1999.', 'https://www.britannica.com/topic/Life-Is-Beautiful'),
    500: q('Come si chiama il Festival del cinema più famoso a Venezia?', null, 'Mostra del Cinema di Venezia', 'È il festival cinematografico più antico al mondo (1932).', 'https://www.britannica.com/topic/Venice-Film-Festival', 'open'),
  },
  'Musica italiana': {
    100: q('L\'opera lirica è un genere musicale nato in Italia.', null, 'true', 'Nacque a Firenze nel XVII secolo.', 'https://www.britannica.com/art/opera-music', 'truefalse'),
    200: q('Mina è una cantante italiana molto famosa.', null, 'true', 'Icona della musica leggera italiana.', 'https://www.britannica.com/biography/Mina-Italian-singer', 'truefalse'),
    300: q('Chi compose "La traviata"?', opt('Giuseppe Verdi', 'Puccini', 'Rossini', 'Vivaldi'), 'a', 'Verdi debuttò a Venezia nel 1853.', 'https://www.britannica.com/topic/La-traviata'),
    400: q('Il Festival di Sanremo si tiene in:', opt('Liguria', 'Sardegna', 'Trentino', 'Puglia'), 'a', 'Sanremo è in provincia di Imperia.', 'https://www.britannica.com/topic/Sanremo-Music-Festival'),
    500: q('Come si chiama il compositore di "Le quattro stagioni"?', null, 'Antonio Vivaldi', 'Vivaldi era un violinista veneziano barocco.', 'https://www.britannica.com/topic/The-Four-Seasons-by-Vivaldi', 'open'),
  },
  'Simboli d Italia': {
    100: q('Il tricolore italiano è verde, bianco e rosso.', null, 'true', 'Adottato come bandiera nazionale.', 'https://www.britannica.com/topic/flag-of-Italy', 'truefalse'),
    200: q('La moneta dell\'Italia nell\'eurozona è l\'euro.', null, 'true', 'L\'euro è in circolazione dal 2002.', 'https://www.ecb.europa.eu', 'truefalse'),
    300: q('Quale animale è spesso simbolo della penisola italiana nella cartografia storica?', opt('Stivale', 'Penguin', 'Canguro', 'Orso polare'), 'a', 'L\'Italia ha forma di stivale.', 'https://www.britannica.com/place/Italy'),
    400: q('L\'inno di Mameli è:', opt('Fratelli d\'Italia', 'God Save the King', 'La Marseillaise', 'O Canada'), 'a', 'Scritto da Goffredo Mameli.', 'https://www.britannica.com/topic/Fratelli-dItalia'),
    500: q('Come si chiama la capitale dove si trovano il Colosseo e il Pantheon?', null, 'Roma', 'Roma è il cuore simbolico dell\'Italia.', 'https://www.britannica.com/place/Rome', 'open'),
  },
}

const sets = [
  buildSet('set-stem', 'STEM', 'sm', stemCats, stem),
  buildSet('set-storia2', 'Epoche', 'ep', storia2Cats, storia2),
  buildSet('set-media', 'Media', 'md', mediaCats, media),
  buildSet('set-italia', 'Italia', 'it', italiaCats, italia),
]

for (const set of sets) {
  if (set.questions.length !== 40) {
    throw new Error(`${set.id}: attese 40 domande, trovate ${set.questions.length}`)
  }
  const file = path.join(root, `${set.id}.json`)
  fs.writeFileSync(file, JSON.stringify(set, null, 2))
  console.log(set.id, set.questions.length, set.categories.length)
}

fs.writeFileSync(
  path.join(root, 'index.ts'),
  `import classico from './set-classico.json'
import sfida from './set-sfida.json'
import cultura from './set-cultura.json'
import pop from './set-pop.json'
import mondo from './set-mondo.json'
import classicEn from './set-classic-en.json'
import stem from './set-stem.json'
import storia2 from './set-storia2.json'
import media from './set-media.json'
import italia from './set-italia.json'
import type { QuestionSet } from '../../game/types'

export const BUNDLED_SETS: QuestionSet[] = [
  classico as QuestionSet,
  sfida as QuestionSet,
  cultura as QuestionSet,
  pop as QuestionSet,
  mondo as QuestionSet,
  classicEn as QuestionSet,
  stem as QuestionSet,
  storia2 as QuestionSet,
  media as QuestionSet,
  italia as QuestionSet,
]

export const getSetById = (id: string): QuestionSet | undefined =>
  BUNDLED_SETS.find((s) => s.id === id)
`,
)
console.log('index.ts updated')