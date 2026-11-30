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

const buildSet = (id, name, prefix, categories, bank) => {
  const questions = []
  for (const cat of categories) {
    for (const value of [100, 200, 300, 400, 500]) {
      const item = bank[cat][value]
      const short = cat.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase()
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

const culturaCats = ['Arte e musei', 'Mitologia', 'Cucina e cibo', 'Moda e design', 'Filosofia', 'Economia', 'Astronomia', 'Natura e ambiente']
const cultura = {
  'Arte e musei': {
    100: q('Chi ha dipinto la Gioconda?', opt('Leonardo da Vinci', 'Michelangelo', 'Raffaello', 'Botticelli'), 'a', 'La Gioconda e opera di Leonardo da Vinci.', 'https://www.louvre.fr'),
    200: q('In quale citta si trova il Museo del Prado?', opt('Madrid', 'Barcellona', 'Lisbona', 'Sevilla'), 'a', 'Il Prado e a Madrid.', 'https://www.museodelprado.es'),
    300: q('Il David di Michelangelo e scolpito in marmo di Carrara.', null, 'true', 'Il David e in marmo di Carrara.', 'https://www.galleriaaccademiafirenze.it', 'truefalse'),
    400: q('Quale movimento artistico e legato a Claude Monet?', opt('Impressionismo', 'Cubismo', 'Surrealismo', 'Futurismo'), 'a', 'Monet e tra i fondatori dell Impressionismo.', 'https://www.britannica.com/art/Impressionism-art'),
    500: q('Come si chiama il museo di Bilbao progettato da Frank Gehry?', null, 'Guggenheim', 'Il Guggenheim Museum Bilbao e famoso per l architettura di Gehry.', 'https://www.guggenheim-bilbao.eus', 'open'),
  },
  'Mitologia': {
    100: q('Chi e il re degli dei nella mitologia greca?', opt('Zeus', 'Ares', 'Apollo', 'Poseidone'), 'a', 'Zeus e il sovrano dell Olimpo.', 'https://www.britannica.com/topic/Zeus'),
    200: q('Quale eroe greco uccise Medusa?', opt('Perseo', 'Eracle', 'Teseo', 'Achille'), 'a', 'Perseo decapito Medusa.', 'https://www.britannica.com/topic/Perseus-Greek-mythology'),
    300: q('Nella mitologia romana, Marte e il dio della guerra.', null, 'true', 'Marte corrisponde al greco Ares.', 'https://www.britannica.com/topic/Mars-Roman-god', 'truefalse'),
    400: q('Quale creatura mitologica ha testa di toro e corpo d uomo?', opt('Minotauro', 'Centauro', 'Ciclope', 'Sfinge'), 'a', 'Il Minotauro viveva nel labirinto di Creta.', 'https://www.britannica.com/topic/Minotaur'),
    500: q('Come si chiama il traghettatore delle anime negli Inferi greci?', null, 'Caronte', 'Caronte traghetta le anime attraverso i fiumi infernali.', 'https://www.treccani.it/enciclopedia/caronte/', 'open'),
  },
  'Cucina e cibo': {
    100: q('Da quale cereale e fatta la pasta italiana tradizionale?', opt('Grano duro', 'Riso', 'Mais', 'Orzo'), 'a', 'La pasta secca tipica usa semola di grano duro.', 'https://www.treccani.it/enciclopedia/pasta/'),
    200: q('Quale formaggio francese e famoso per le venature blu?', opt('Roquefort', 'Brie', 'Camembert', 'Comte'), 'a', 'Il Roquefort e erborinato di pecora.', 'https://www.britannica.com/topic/Roquefort'),
    300: q('Il sushi nasce tradizionalmente in Giappone.', null, 'true', 'Il sushi moderno si sviluppa in Giappone.', 'https://www.britannica.com/topic/sushi', 'truefalse'),
    400: q('Quale spezia da il colore giallo al curry?', opt('Curcuma', 'Pepe nero', 'Cannella', 'Noce moscata'), 'a', 'La curcuma contiene curcumina.', 'https://www.britannica.com/plant/turmeric'),
    500: q('Come si chiama la cottura a bassa temperatura in sacchetto sottovuoto?', null, 'Sous vide', 'Il sous vide cuoce alimenti sigillati a temperatura controllata.', 'https://www.britannica.com/topic/sous-vide', 'open'),
  },
  'Moda e design': {
    100: q('Quale citta italiana e capitale della moda con Parigi e New York?', opt('Milano', 'Napoli', 'Torino', 'Genova'), 'a', 'Milano ospita la Fashion Week.', 'https://www.britannica.com/place/Milan'),
    200: q('Chi ha fondato il marchio Chanel?', opt('Coco Chanel', 'Christian Dior', 'Yves Saint Laurent', 'Gianni Versace'), 'a', 'Gabrielle Coco Chanel fondò la maison.', 'https://www.britannica.com/biography/Coco-Chanel'),
    300: q('Salvatore Ferragamo e nato in Italia.', null, 'true', 'Ferragamo nacque a Bonito in Campania.', 'https://www.treccani.it/enciclopedia/salvatore-ferragamo/', 'truefalse'),
    400: q('Cosa indica haute couture?', opt('Alta moda sartoriale', 'Abbigliamento sportivo', 'Fast fashion', 'Denim di massa'), 'a', 'L haute couture e moda su misura.', 'https://www.britannica.com/art/haute-couture'),
    500: q('Quale designer italiano ha la Medusa come logo?', null, 'Versace', 'La Medusa e il logo di Versace.', 'https://www.britannica.com/biography/Gianni-Versace', 'open'),
  },
  'Filosofia': {
    100: q('A chi si attribuisce So di non sapere?', opt('Socrate', 'Platone', 'Aristotele', 'Epicuro'), 'a', 'La consapevolezza dell ignoranza e socratica.', 'https://www.treccani.it/enciclopedia/socrate/'),
    200: q('Chi scrisse Il Principe?', opt('Machiavelli', 'Tommaso d Aquino', 'Erasmo', 'Hobbes'), 'a', 'Niccolo Machiavelli pubblico Il Principe.', 'https://www.britannica.com/topic/The-Prince'),
    300: q('Immanuel Kant e un filosofo dell Illuminismo tedesco.', null, 'true', 'Kant e figura centrale dell Illuminismo.', 'https://www.britannica.com/biography/Immanuel-Kant', 'truefalse'),
    400: q('Cosa studia l etica?', opt('Il bene e la condotta morale', 'Solo la logica', 'Solo la fisica', 'Le lingue antiche'), 'a', 'L etica riflette sul bene e sul giusto.', 'https://www.britannica.com/topic/ethics-philosophy'),
    500: q('Come si chiama il metodo dialogico di Socrate?', null, 'Maieutica', 'La maieutica fa emergere le idee con domande.', 'https://www.treccani.it/enciclopedia/maieutica/', 'open'),
  },
  'Economia': {
    100: q('Cosa misura il PIL?', opt('La produzione di beni e servizi', 'Solo l inflazione', 'Il numero di banche', 'Il debito privato'), 'a', 'Il PIL misura il valore di beni e servizi prodotti.', 'https://www.britannica.com/money/gross-domestic-product'),
    200: q('Cosa significa inflazione?', opt('Aumento generale dei prezzi', 'Calo dei prezzi', 'Aumento della popolazione', 'Riduzione delle tasse'), 'a', 'L inflazione e l aumento del livello dei prezzi.', 'https://www.britannica.com/money/inflation-economics'),
    300: q('La domanda e l offerta influenzano i prezzi di mercato.', null, 'true', 'E un principio base dell economia di mercato.', 'https://www.britannica.com/money/supply-and-demand', 'truefalse'),
    400: q('Chi scrisse La ricchezza delle nazioni?', opt('Adam Smith', 'Karl Marx', 'John Maynard Keynes', 'Milton Friedman'), 'a', 'Adam Smith pubblico l opera nel 1776.', 'https://www.britannica.com/biography/Adam-Smith'),
    500: q('Come si chiama la moneta unica di molti paesi UE?', null, 'Euro', 'L euro e la valuta dell eurozona.', 'https://www.ecb.europa.eu', 'open'),
  },
  'Astronomia': {
    100: q('Qual e il pianeta piu vicino al Sole?', opt('Mercurio', 'Venere', 'Marte', 'Terra'), 'a', 'Mercurio e il primo pianeta.', 'https://science.nasa.gov/mercury/'),
    200: q('Cosa e una supernova?', opt('L esplosione di una stella massiccia', 'Un tipo di cometa', 'Un satellite', 'Una galassia nana'), 'a', 'Una supernova e l esplosione di una stella.', 'https://science.nasa.gov/universe/stars/supernovae/'),
    300: q('La Luna e un satellite naturale della Terra.', null, 'true', 'La Luna orbita intorno alla Terra.', 'https://science.nasa.gov/moon/', 'truefalse'),
    400: q('Quale galassia ospita il Sistema Solare?', opt('Via Lattea', 'Andromeda', 'Triangolo', 'Sombrero'), 'a', 'Il Sole si trova nella Via Lattea.', 'https://science.nasa.gov/mission/hubble/'),
    500: q('Come si chiama la forza che tiene i pianeti in orbita?', null, 'Gravita', 'La gravitazione spiega le orbite planetarie.', 'https://science.nasa.gov/solar-system/', 'open'),
  },
  'Natura e ambiente': {
    100: q('Quale gas le piante assorbono nella fotosintesi?', opt('Anidride carbonica', 'Ossigeno', 'Azoto', 'Elio'), 'a', 'Le piante usano CO2, acqua e luce.', 'https://www.britannica.com/science/photosynthesis'),
    200: q('Cosa indica la sigla CO2?', opt('Anidride carbonica', 'Monossido di carbonio', 'Ozono', 'Metano'), 'a', 'CO2 e l anidride carbonica.', 'https://www.britannica.com/science/carbon-dioxide'),
    300: q('Il riciclo riduce i rifiuti destinati alle discariche.', null, 'true', 'Il riciclo recupera materiali.', 'https://www.epa.gov/recycle', 'truefalse'),
    400: q('Quale ecosistema e ricco di biodiversita?', opt('Foresta pluviale tropicale', 'Deserto polare', 'Ghiacciaio', 'Steppe aride'), 'a', 'Le foreste pluviali ospitano moltissime specie.', 'https://www.britannica.com/science/tropical-rainforest'),
    500: q('Come si chiama lo strato che protegge dai raggi UV?', null, 'Ozono', 'Lo strato di ozono filtra i raggi UV.', 'https://www.britannica.com/science/ozone-layer', 'open'),
  },
}

const popCats = ['Videogiochi', 'Anime e manga', 'Social e internet', 'Fumetti', 'Teatro', 'Invenzioni', 'Matematica divertente', 'Lingue del mondo']
const pop = {
  'Videogiochi': {
    100: q('Quale azienda ha creato Super Mario?', opt('Nintendo', 'Sega', 'Sony', 'Microsoft'), 'a', 'Mario e un personaggio Nintendo.', 'https://www.nintendo.com'),
    200: q('Cosa indica la sigla NPC nei giochi?', opt('Non-Player Character', 'New Player Code', 'Network Play Center', 'Next Patch Content'), 'a', 'NPC e un personaggio non controllato dal giocatore.', 'https://www.britannica.com/topic/role-playing-video-game'),
    300: q('Minecraft e un gioco sandbox.', null, 'true', 'Minecraft lascia liberta di costruzione e esplorazione.', 'https://www.minecraft.net', 'truefalse'),
    400: q('Quale console e stata lanciata da Sony nel 1994 in Giappone?', opt('PlayStation', 'Xbox', 'Dreamcast', 'Wii'), 'a', 'La PlayStation originale usci nel 1994.', 'https://www.britannica.com/topic/PlayStation'),
    500: q('Come si chiama il creatore finlandese di Angry Birds (azienda)?', null, 'Rovio', 'Angry Birds e stato sviluppato da Rovio.', 'https://www.rovio.com', 'open'),
  },
  'Anime e manga': {
    100: q('Chi e l autore di Dragon Ball?', opt('Akira Toriyama', 'Eiichiro Oda', 'Masashi Kishimoto', 'Hayao Miyazaki'), 'a', 'Dragon Ball e di Akira Toriyama.', 'https://www.britannica.com/biography/Toriyama-Akira'),
    200: q('Quale studio ha prodotto Spirited Away?', opt('Studio Ghibli', 'Toei', 'Madhouse', 'Bones'), 'a', 'Spirited Away e uno Studio Ghibli.', 'https://www.ghibli.jp'),
    300: q('One Piece e un manga di Eiichiro Oda.', null, 'true', 'One Piece e scritto e disegnato da Oda.', 'https://www.britannica.com/topic/One-Piece', 'truefalse'),
    400: q('Cosa significa manga?', opt('Fumetto giapponese', 'Film d animazione', 'Videogioco', 'Teatro kabuki'), 'a', 'Manga indica i fumetti giapponesi.', 'https://www.britannica.com/art/manga-Japanese-comics'),
    500: q('Come si chiama il regista di Il mio vicino Totoro?', null, 'Hayao Miyazaki', 'Miyazaki ha diretto molti classici Ghibli.', 'https://www.britannica.com/biography/Miyazaki-Hayao', 'open'),
  },
  'Social e internet': {
    100: q('Cosa significa URL?', opt('Uniform Resource Locator', 'User Remote Login', 'Universal Router Link', 'Uploaded Resource List'), 'a', 'URL e l indirizzo di una risorsa web.', 'https://developer.mozilla.org/en-US/docs/Glossary/URL'),
    200: q('Quale azienda ha creato YouTube?', opt('Google lo ha acquisito; fondato da Chad Hurley e altri', 'Microsoft', 'Amazon', 'IBM'), 'a', 'YouTube fu fondato nel 2005 e poi acquisito da Google.', 'https://www.britannica.com/topic/YouTube'),
    300: q('HTTPS aggiunge cifratura rispetto a HTTP.', null, 'true', 'HTTPS usa TLS per proteggere la connessione.', 'https://developer.mozilla.org/en-US/docs/Glossary/HTTPS', 'truefalse'),
    400: q('Cosa e un hashtag?', opt('Una parola chiave preceduta da #', 'Un virus', 'Un tipo di email', 'Un protocollo Wi-Fi'), 'a', 'Gli hashtag etichettano contenuti sui social.', 'https://www.britannica.com/topic/hashtag'),
    500: q('Come si chiama il protocollo usato per trasferire pagine web?', null, 'HTTP', 'HTTP e Hypertext Transfer Protocol.', 'https://developer.mozilla.org/en-US/docs/Web/HTTP', 'open'),
  },
  'Fumetti': {
    100: q('Quale supereroe e noto come uomo pipistrello?', opt('Batman', 'Superman', 'Spider-Man', 'Iron Man'), 'a', 'Batman e Bruce Wayne.', 'https://www.britannica.com/topic/Batman-fictional-character'),
    200: q('Chi ha creato Spider-Man insieme a Steve Ditko?', opt('Stan Lee', 'Bob Kane', 'Jack Kirby', 'Frank Miller'), 'a', 'Stan Lee e Steve Ditko crearono Spider-Man.', 'https://www.britannica.com/biography/Stan-Lee'),
    300: q('Tintin e un personaggio belga creato da Herge.', null, 'true', 'Le avventure di Tintin sono di Herge.', 'https://www.britannica.com/topic/Tintin', 'truefalse'),
    400: q('Quale casa editrice pubblica molti supereroi Marvel?', opt('Marvel Comics', 'DC Comics', 'Image', 'Dark Horse'), 'a', 'Marvel pubblica Spider-Man, X-Men e altri.', 'https://www.britannica.com/topic/Marvel-Comics'),
    500: q('Come si chiama il pianeta natale di Superman?', null, 'Krypton', 'Superman proviene da Krypton.', 'https://www.britannica.com/topic/Superman-fictional-character', 'open'),
  },
  'Teatro': {
    100: q('Chi ha scritto Romeo e Giulietta?', opt('William Shakespeare', 'Moliere', 'Goldoni', 'Sofocle'), 'a', 'Shakespeare e l autore di Romeo and Juliet.', 'https://www.britannica.com/topic/Romeo-and-Juliet-by-Shakespeare'),
    200: q('Cosa e un monologo?', opt('Un discorso di un solo personaggio', 'Un duetto musicale', 'Una scena di massa', 'Un intervallo'), 'a', 'Nel monologo parla un solo attore.', 'https://www.britannica.com/art/monologue'),
    300: q('La Commedia dell arte e una tradizione teatrale italiana.', null, 'true', 'Nacque in Italia nel XVI secolo.', 'https://www.britannica.com/art/commedia-dellarte', 'truefalse'),
    400: q('Quale tragedia greca racconta Edipo?', opt('Edipo re', 'Antigone', 'Medea', 'Orestea'), 'a', 'Edipo re e di Sofocle.', 'https://www.britannica.com/topic/Oedipus-Rex-play-by-Sophocles'),
    500: q('Come si chiama lo spazio davanti al sipario dove agiscono gli attori?', null, 'Palcoscenico', 'Il palcoscenico e l area di recitazione.', 'https://www.britannica.com/art/stage-theatre', 'open'),
  },
  'Invenzioni': {
    100: q('Chi e considerato inventore della stampa a caratteri mobili in Europa?', opt('Johannes Gutenberg', 'Leonardo', 'Galileo', 'Watt'), 'a', 'Gutenberg diffuse la stampa in Europa.', 'https://www.britannica.com/biography/Johannes-Gutenberg'),
    200: q('A cosa serve il telefono?', opt('A comunicare a distanza con la voce', 'A cuocere cibi', 'A misurare il vento', 'A stampare libri'), 'a', 'Il telefono trasmette la voce a distanza.', 'https://www.britannica.com/technology/telephone'),
    300: q('I fratelli Wright realizzarono un volo a motore controllato nel 1903.', null, 'true', 'Il volo di Kitty Hawk e del 1903.', 'https://www.britannica.com/biography/Wright-brothers', 'truefalse'),
    400: q('Chi brevettò una lampadina a incandescenza molto diffusa?', opt('Thomas Edison', 'Nikola Tesla', 'Marconi', 'Bell'), 'a', 'Edison perfezionò e diffuse la lampadina.', 'https://www.britannica.com/biography/Thomas-Edison'),
    500: q('Come si chiama lo strumento di Galileo per osservare i cieli?', null, 'Cannocchiale', 'Galileo uso un cannocchiale astronomico.', 'https://www.britannica.com/biography/Galileo-Galilei', 'open'),
  },
  'Matematica divertente': {
    100: q('Quanto fa 7 x 8?', opt('56', '54', '63', '48'), 'a', '7 per 8 e 56.', 'https://www.britannica.com/science/multiplication'),
    200: q('Qual e il prossimo numero primo dopo 7?', opt('11', '9', '10', '15'), 'a', '9 e 10 non sono primi; 11 lo e.', 'https://www.britannica.com/science/prime'),
    300: q('Un triangolo ha tre lati.', null, 'true', 'Per definizione il triangolo ha tre lati.', 'https://www.britannica.com/science/triangle-mathematics', 'truefalse'),
    400: q('Cosa rappresenta pi greco circa?', opt('3,14', '2,71', '1,41', '9,81'), 'a', 'Pi e circa 3,14159.', 'https://www.britannica.com/science/pi-mathematics'),
    500: q('Come si chiama il teorema a^2 + b^2 = c^2 nei triangoli rettangoli?', null, 'Pitagora', 'Il teorema di Pitagora lega i cateti all ipotenusa.', 'https://www.britannica.com/science/Pythagorean-theorem', 'open'),
  },
  'Lingue del mondo': {
    100: q('Quale lingua si parla principalmente in Brasile?', opt('Portoghese', 'Spagnolo', 'Francese', 'Inglese'), 'a', 'Il Brasile parla portoghese.', 'https://www.britannica.com/place/Brazil'),
    200: q('Ciao in spagnolo si dice?', opt('Hola', 'Bonjour', 'Hallo', 'Salut'), 'a', 'Hola e il saluto comune in spagnolo.', 'https://www.britannica.com/topic/Spanish-language'),
    300: q('Il giapponese usa anche caratteri kanji.', null, 'true', 'Il giapponese usa kanji, hiragana e katakana.', 'https://www.britannica.com/topic/Japanese-language', 'truefalse'),
    400: q('Quale famiglia linguistica include italiano, francese e spagnolo?', opt('Romanza', 'Germanica', 'Slava', 'Uralica'), 'a', 'Sono lingue romanze derivate dal latino.', 'https://www.britannica.com/topic/Romance-languages'),
    500: q('Come si chiama lo studio scientifico del linguaggio?', null, 'Linguistica', 'La linguistica studia struttura e uso delle lingue.', 'https://www.britannica.com/science/linguistics', 'open'),
  },
}

const mondoCats = ['Capitali e bandiere', 'Monumenti', 'Oceani e mari', 'Animali', 'Clima e meteo', 'Trasporti', 'Architettura', 'Festival e tradizioni']
const mondo = {
  'Capitali e bandiere': {
    100: q('Qual e la capitale del Giappone?', opt('Tokyo', 'Osaka', 'Kyoto', 'Nagoya'), 'a', 'Tokyo e la capitale del Giappone.', 'https://www.britannica.com/place/Tokyo'),
    200: q('La bandiera del Giappone presenta un cerchio rosso su fondo bianco.', null, 'true', 'E il hinomaru.', 'https://www.britannica.com/topic/flag-of-Japan', 'truefalse'),
    300: q('Qual e la capitale del Canada?', opt('Ottawa', 'Toronto', 'Vancouver', 'Montreal'), 'a', 'Ottawa e la capitale federale.', 'https://www.britannica.com/place/Ottawa'),
    400: q('Quante stelle ha la bandiera degli Stati Uniti?', opt('50', '13', '48', '52'), 'a', 'Una stella per ciascuno dei 50 stati.', 'https://www.britannica.com/topic/flag-of-the-United-States-of-America'),
    500: q('Qual e la capitale dell Australia?', null, 'Canberra', 'Canberra fu scelta come compromesso tra Sydney e Melbourne.', 'https://www.britannica.com/place/Canberra', 'open'),
  },
  'Monumenti': {
    100: q('In quale citta si trova la Torre Eiffel?', opt('Parigi', 'Lione', 'Marsiglia', 'Nizza'), 'a', 'La Torre Eiffel e a Parigi.', 'https://www.toureiffel.paris'),
    200: q('Il Colosseo si trova a Roma.', null, 'true', 'Il Colosseo e nell antica Roma.', 'https://www.britannica.com/topic/Colosseum', 'truefalse'),
    300: q('Dove si trova il Machu Picchu?', opt('Peru', 'Messico', 'Cile', 'Bolivia'), 'a', 'Machu Picchu e nelle Ande peruviane.', 'https://www.britannica.com/place/Machu-Picchu'),
    400: q('Chi commissiono il Taj Mahal?', opt('Shah Jahan', 'Akbar', 'Ashoka', 'Gandhi'), 'a', 'Shah Jahan lo fece costruire in memoria di Mumtaz Mahal.', 'https://www.britannica.com/topic/Taj-Mahal'),
    500: q('Come si chiama la statua gigante nel porto di New York?', null, 'Statua della Liberta', 'La Statue of Liberty e un dono francese.', 'https://www.nps.gov/stli/', 'open'),
  },
  'Oceani e mari': {
    100: q('Qual e l oceano piu grande?', opt('Pacifico', 'Atlantico', 'Indiano', 'Artico'), 'a', 'Il Pacifico e il piu esteso.', 'https://www.britannica.com/place/Pacific-Ocean'),
    200: q('Il Mediterraneo bagna l Italia.', null, 'true', 'L Italia e una penisola mediterranea.', 'https://www.britannica.com/place/Mediterranean-Sea', 'truefalse'),
    300: q('Quale stretto collega Mediterraneo e Atlantico?', opt('Gibilterra', 'Messina', 'Bosforo', 'Dover'), 'a', 'Lo Stretto di Gibilterra separa Europa e Africa.', 'https://www.britannica.com/place/Strait-of-Gibraltar'),
    400: q('Quale mare e senza coste ed e pieno di alghe sargasso?', opt('Mar dei Sargassi', 'Mar Nero', 'Mar Rosso', 'Mar Caspio'), 'a', 'Il Mar dei Sargassi e delimitato da correnti.', 'https://www.britannica.com/place/Sargasso-Sea'),
    500: q('Come si chiama il punto piu profondo degli oceani (fossa)?', null, 'Fossa delle Marianne', 'La Challenger Deep e nella Fossa delle Marianne.', 'https://www.britannica.com/place/Mariana-Trench', 'open'),
  },
  'Animali': {
    100: q('Quale animale e il piu grande vivente sulla Terra?', opt('Balena azzurra', 'Elefante', 'Squalo balena', 'Giraffa'), 'a', 'La balena azzurra e il piu grande animale.', 'https://www.britannica.com/animal/blue-whale'),
    200: q('I pinguini vivono soprattutto nell emisfero australe.', null, 'true', 'La maggior parte delle specie e antartica o subantartica.', 'https://www.britannica.com/animal/penguin', 'truefalse'),
    300: q('Quale mammifero depone le uova?', opt('Ornitorinco', 'Canguro', 'Delfino', 'Pipistrello'), 'a', 'L ornitorinco e un monotremo.', 'https://www.britannica.com/animal/platypus'),
    400: q('Cosa mangia principalmente il panda gigante?', opt('Bambù', 'Carne', 'Pesce', 'Insetti'), 'a', 'Il panda si nutre soprattutto di bambù.', 'https://www.britannica.com/animal/giant-panda'),
    500: q('Come si chiama la trasformazione da larva a adulto negli insetti?', null, 'Metamorfosi', 'La metamorfosi completa include larva e pupa.', 'https://www.britannica.com/science/metamorphosis', 'open'),
  },
  'Clima e meteo': {
    100: q('Cosa misura un termometro?', opt('La temperatura', 'La pressione', 'Il vento', 'L umidita'), 'a', 'Il termometro misura la temperatura.', 'https://www.britannica.com/technology/thermometer'),
    200: q('La pioggia e una forma di precipitazione.', null, 'true', 'Pioggia, neve e grandine sono precipitazioni.', 'https://www.britannica.com/science/precipitation', 'truefalse'),
    300: q('Cosa indica la scala Beaufort?', opt('La forza del vento', 'La temperatura', 'Le maree', 'I terremoti'), 'a', 'La scala Beaufort classifica il vento.', 'https://www.britannica.com/science/Beaufort-scale'),
    400: q('Quale gas e il principale responsabile dell effetto serra naturale legato all uomo?', opt('Anidride carbonica', 'Elio', 'Ossigeno', 'Neon'), 'a', 'La CO2 e un gas serra importante.', 'https://www.britannica.com/science/greenhouse-gas'),
    500: q('Come si chiama lo strumento che misura la pressione atmosferica?', null, 'Barometro', 'Il barometro misura la pressione.', 'https://www.britannica.com/technology/barometer', 'open'),
  },
  'Trasporti': {
    100: q('Quale veicolo corre su rotaie?', opt('Treno', 'Aereo', 'Nave', 'Bicicletta'), 'a', 'I treni viaggiano su binari.', 'https://www.britannica.com/technology/railroad'),
    200: q('L elicottero puo decollare in verticale.', null, 'true', 'Il rotore consente il volo verticale.', 'https://www.britannica.com/technology/helicopter', 'truefalse'),
    300: q('Cosa significa TGV in Francia?', opt('Train a Grande Vitesse', 'Transport General Vehiculaire', 'Turbo Gas Vehicle', 'Train de Guerre Vite'), 'a', 'TGV e il treno ad alta velocita francese.', 'https://www.britannica.com/topic/TGV'),
    400: q('Quale canale collega Mediterraneo e Mar Rosso?', opt('Canale di Suez', 'Canale di Panama', 'Canale della Manica', 'Canale di Corinto'), 'a', 'Il Canale di Suez e in Egitto.', 'https://www.britannica.com/topic/Suez-Canal'),
    500: q('Come si chiama il veicolo spaziale riutilizzabile della NASA usato fino al 2011?', null, 'Space Shuttle', 'Lo Space Shuttle ha volato dal 1981 al 2011.', 'https://www.nasa.gov/space-shuttle/', 'open'),
  },
  'Architettura': {
    100: q('Che forma ha tipicamente una cupola?', opt('Arrotondata', 'Cubica', 'Piramidale piatta', 'Triangolare'), 'a', 'La cupola e una copertura curva.', 'https://www.britannica.com/technology/dome-architecture'),
    200: q('Il Pantheon di Roma ha una grande cupola.', null, 'true', 'Il Pantheon e famoso per la cupola e loculo.', 'https://www.britannica.com/topic/Pantheon-building-Rome-Italy', 'truefalse'),
    300: q('Chi progetto la basilica di San Pietro nel suo disegno piu celebre cinquecentesco?', opt('Michelangelo tra gli altri', 'Brunelleschi solo', 'Gaudí', 'Le Corbusier'), 'a', 'Michelangelo contribuì in modo decisivo alla cupola.', 'https://www.britannica.com/topic/Saint-Peters-Basilica'),
    400: q('Quale stile e tipico delle cattedrali medievali con archi a sesto acuto?', opt('Gotico', 'Barocco', 'Neoclassico', 'Brutalismo'), 'a', 'Il gotico usa archi acuti e volte a croce.', 'https://www.britannica.com/art/Gothic-architecture'),
    500: q('Come si chiama l architetto della Sagrada Familia a Barcellona?', null, 'Antoni Gaudi', 'Gaudi lavoro per decenni alla Sagrada Familia.', 'https://www.britannica.com/biography/Antoni-Gaudi', 'open'),
  },
  'Festival e tradizioni': {
    100: q('In quale citta italiana e famoso il Carnevale con le maschere?', opt('Venezia', 'Milano', 'Torino', 'Bari'), 'a', 'Il Carnevale di Venezia e celebre in tutto il mondo.', 'https://www.britannica.com/art/Carnival-pre-Lent-festival'),
    200: q('Halloween si celebra tipicamente il 31 ottobre.', null, 'true', 'Halloween cade il 31 ottobre.', 'https://www.britannica.com/topic/Halloween-holiday', 'truefalse'),
    300: q('Cosa si festeggia a Capodanno?', opt('L inizio del nuovo anno', 'La fine dell estate', 'Il raccolto del grano', 'Il solstizio solo'), 'a', 'Capodanno marca l inizio dell anno civile.', 'https://www.britannica.com/topic/New-Year-festival'),
    400: q('Quale festa brasiliana e famosa per samba e sfilate?', opt('Carnevale di Rio', 'Diwali', 'Thanksgiving', 'Hanukkah'), 'a', 'Il Carnevale di Rio e celebre per le scuole di samba.', 'https://www.britannica.com/place/Rio-de-Janeiro'),
    500: q('Come si chiama la festa dei colori tipica dell India?', null, 'Holi', 'Holi e la festa primaverile dei colori.', 'https://www.britannica.com/topic/Holi', 'open'),
  },
}

const enCats = ['Computer Science', 'History', 'Science', 'Geography', 'Sports', 'Movies and TV', 'Music', 'Literature']
const enBank = {
  'Computer Science': {
    100: q('What does CPU stand for?', opt('Central Processing Unit', 'Computer Personal Utility', 'Central Program Upload', 'Core Power Unit'), 'a', 'The CPU is the main processor of a computer.', 'https://www.britannica.com/technology/central-processing-unit'),
    200: q('HTML is mainly used to structure web pages.', null, 'true', 'HTML marks up the structure of documents on the web.', 'https://developer.mozilla.org/en-US/docs/Web/HTML', 'truefalse'),
    300: q('Which company created the Windows operating system?', opt('Microsoft', 'Apple', 'Google', 'IBM'), 'a', 'Windows is developed by Microsoft.', 'https://www.britannica.com/technology/Microsoft-Windows'),
    400: q('What does the HTTP status code 404 mean?', opt('Not Found', 'OK', 'Forbidden', 'Server Error'), 'a', '404 means the requested resource was not found.', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/404'),
    500: q('Who proposed the World Wide Web while working at CERN?', null, 'Tim Berners-Lee', 'Tim Berners-Lee invented the Web in 1989.', 'https://home.cern/science/computing/birth-web', 'open'),
  },
  'History': {
    100: q('In which year did the Berlin Wall fall?', opt('1989', '1991', '1961', '1945'), 'a', 'The Wall fell on 9 November 1989.', 'https://www.britannica.com/topic/Berlin-Wall'),
    200: q('Who was the first emperor of Rome?', opt('Augustus', 'Julius Caesar', 'Nero', 'Trajan'), 'a', 'Augustus became the first emperor in 27 BCE.', 'https://www.britannica.com/biography/Augustus-Roman-emperor'),
    300: q('The French Revolution began in 1789.', null, 'true', 'The storming of the Bastille is dated 1789.', 'https://www.britannica.com/event/French-Revolution', 'truefalse'),
    400: q('Which treaty formally ended World War I with Germany in 1919?', opt('Treaty of Versailles', 'Treaty of Vienna', 'Treaty of Utrecht', 'Treaty of Trianon'), 'a', 'The Treaty of Versailles was signed in 1919.', 'https://www.britannica.com/event/Treaty-of-Versailles-1919'),
    500: q('In which year was the Peace of Westphalia signed?', null, '1648', 'The Peace of Westphalia ended the Thirty Years War.', 'https://www.britannica.com/event/Peace-of-Westphalia', 'open'),
  },
  'Science': {
    100: q('What is the chemical symbol for gold?', opt('Au', 'Ag', 'Fe', 'Go'), 'a', 'Au comes from the Latin aurum.', 'https://pubchem.ncbi.nlm.nih.gov/element/Gold'),
    200: q('How many chromosomes are in a typical human body cell?', opt('46', '23', '44', '48'), 'a', 'Somatic cells have 46 chromosomes.', 'https://www.genome.gov/genetics-glossary/Chromosome'),
    300: q('Sound travels faster in water than in air.', null, 'true', 'Water is denser, so sound moves faster.', 'https://dosits.org/science/sound-in-water/how-does-sound-move/', 'truefalse'),
    400: q('Absolute zero is approximately which Celsius temperature?', opt('-273.15 C', '0 C', '-100 C', '-459 C only in Fahrenheit terms'), 'a', '0 K equals about -273.15 C.', 'https://www.britannica.com/science/absolute-zero'),
    500: q('What is the name of the effect explained by Einstein in 1905 involving electrons ejected by light?', null, 'Photoelectric effect', 'The photoelectric effect helped establish quantum theory.', 'https://www.nobelprize.org/prizes/physics/1921/summary/', 'open'),
  },
  'Geography': {
    100: q('What is the capital of France?', opt('Paris', 'Lyon', 'Marseille', 'Nice'), 'a', 'Paris is the capital of France.', 'https://www.britannica.com/place/Paris'),
    200: q('Which river is the longest in Italy?', opt('Po', 'Tiber', 'Adige', 'Arno'), 'a', 'The Po is about 652 km long.', 'https://www.britannica.com/place/Po-River'),
    300: q('Lake Garda is the largest lake in Italy by area.', null, 'true', 'Lake Garda is Italy largest lake.', 'https://www.britannica.com/place/Lake-Garda', 'truefalse'),
    400: q('Which is the smallest country in the world by area?', opt('Vatican City', 'Monaco', 'San Marino', 'Nauru'), 'a', 'Vatican City is about 0.44 km2.', 'https://www.britannica.com/place/Vatican-City'),
    500: q('Which strait separates Spain from Morocco?', null, 'Strait of Gibraltar', 'Gibraltar links the Mediterranean to the Atlantic.', 'https://www.britannica.com/place/Strait-of-Gibraltar', 'open'),
  },
  'Sports': {
    100: q('How many players does a soccer team field at once?', opt('11', '10', '9', '12'), 'a', 'Each side has 11 players including the goalkeeper.', 'https://www.britannica.com/sports/football-soccer'),
    200: q('Wimbledon is a major tournament in which sport?', opt('Tennis', 'Golf', 'Cricket', 'Rugby'), 'a', 'Wimbledon is the oldest tennis major.', 'https://www.britannica.com/sports/Wimbledon-Championships'),
    300: q('The Olympic Games are normally held every four years.', null, 'true', 'The Summer Olympics follow a four-year cycle.', 'https://www.britannica.com/sports/Olympic-Games', 'truefalse'),
    400: q('In which year did Italy last win the FIFA World Cup?', opt('2006', '1982', '1994', '2010'), 'a', 'Italy won in Germany in 2006.', 'https://www.fifa.com/en/tournaments/mens/worldcup/germany2006'),
    500: q('Which Spanish cyclist won five consecutive Tours de France from 1991 to 1995?', null, 'Miguel Indurain', 'Indurain was the first to win five Tours in a row.', 'https://www.letour.fr/en/history', 'open'),
  },
  'Movies and TV': {
    100: q('Who directed Titanic (1997)?', opt('James Cameron', 'Steven Spielberg', 'Ridley Scott', 'Christopher Nolan'), 'a', 'James Cameron directed Titanic.', 'https://www.britannica.com/topic/Titanic-film-by-Cameron'),
    200: q('Hogwarts is the school in which film franchise?', opt('Harry Potter', 'The Lord of the Rings', 'Narnia', 'Percy Jackson'), 'a', 'Harry Potter studies at Hogwarts.', 'https://www.britannica.com/topic/Harry-Potter'),
    300: q('Star Wars Episode IV was released in 1977.', null, 'true', 'A New Hope opened in 1977.', 'https://www.britannica.com/topic/Star-Wars-film-series', 'truefalse'),
    400: q('Who directed Once Upon a Time in the West?', opt('Sergio Leone', 'Federico Fellini', 'Martin Scorsese', 'Quentin Tarantino'), 'a', 'Leone directed the 1968 western.', 'https://www.britannica.com/biography/Sergio-Leone'),
    500: q('Which Paolo Sorrentino film won the Oscar for Best Foreign Language Film in 2014?', null, 'The Great Beauty', 'The Great Beauty (La grande bellezza) won in 2014.', 'https://www.oscars.org/oscars/ceremonies/2014', 'open'),
  },
  'Music': {
    100: q('How many strings does a standard classical guitar have?', opt('6', '4', '5', '7'), 'a', 'A classical guitar has six strings.', 'https://www.britannica.com/art/guitar'),
    200: q('Who composed The Four Seasons?', opt('Antonio Vivaldi', 'Bach', 'Mozart', 'Beethoven'), 'a', 'Vivaldi wrote the famous violin concertos.', 'https://www.britannica.com/topic/The-Four-Seasons-by-Vivaldi'),
    300: q('Beethoven wrote nine complete symphonies.', null, 'true', 'Beethoven completed nine symphonies.', 'https://www.britannica.com/biography/Ludwig-van-Beethoven', 'truefalse'),
    400: q('Who composed the opera La traviata?', opt('Giuseppe Verdi', 'Puccini', 'Rossini', 'Wagner'), 'a', 'La traviata is by Verdi.', 'https://www.britannica.com/topic/La-traviata'),
    500: q('What is the scale that uses all twelve semitones of the octave called?', null, 'Chromatic scale', 'The chromatic scale moves by semitones.', 'https://www.britannica.com/art/chromatic-scale', 'open'),
  },
  'Literature': {
    100: q('Who wrote the Divine Comedy?', opt('Dante Alighieri', 'Petrarch', 'Boccaccio', 'Manzoni'), 'a', 'Dante wrote the Divine Comedy.', 'https://www.britannica.com/topic/The-Divine-Comedy'),
    200: q('The Odyssey is attributed to Homer.', null, 'true', 'Homer is the traditional author of the Odyssey.', 'https://www.britannica.com/topic/Odyssey-epic-by-Homer', 'truefalse'),
    300: q('How many cantiche does the Divine Comedy have?', opt('3', '2', '4', '5'), 'a', 'Inferno, Purgatorio and Paradiso.', 'https://www.britannica.com/topic/The-Divine-Comedy'),
    400: q('Who wrote the Decameron?', opt('Giovanni Boccaccio', 'Petrarch', 'Ariosto', 'Tasso'), 'a', 'Boccaccio wrote the Decameron.', 'https://www.britannica.com/topic/Decameron'),
    500: q('Which Italian writer won the Nobel Prize in Literature in 1926?', null, 'Grazia Deledda', 'Deledda was the first Italian woman to win the literature Nobel.', 'https://www.nobelprize.org/prizes/literature/1926/summary/', 'open'),
  },
}

const sets = [
  buildSet('set-cultura', 'Cultura', 'cu', culturaCats, cultura),
  buildSet('set-pop', 'Pop', 'pop', popCats, pop),
  buildSet('set-mondo', 'Mondo', 'mo', mondoCats, mondo),
  buildSet('set-classic-en', 'Classic EN', 'en', enCats, enBank),
]

for (const set of sets) {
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
`,
)
console.log('index updated')
