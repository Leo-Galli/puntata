# Puntata

Quiz a squadre con categorie e puntate da 100 a 500, pensato per essere proiettato in classe o a un evento e condotto da un host.

![Tabellone](docs/screenshots/board-1080.png)

![Domanda](docs/screenshots/question-1080.png)

## Lingue

Interfaccia curata (non traduzione automatica) in **11 lingue**:

Italiano, English, Espanol, Francais, Deutsch, Portugues, Nederlands, Polski, Romana, Svenska, Catala.

Selettore in home e in Impostazioni. Le domande restano nella lingua del set scelto.

## Domande e temi

**10 set** inclusi (**400 domande**), ciascuno con 8 categorie x 5 valori:

| Set | Temi |
| --- | --- |
| **Classico** / **Sfida** | Informatica, Storia, Scienze, Geografia, Sport, Cinema, Musica, Letteratura |
| **Cultura** | Arte, Mitologia, Cucina, Moda, Filosofia, Economia, Astronomia, Natura |
| **Pop** | Videogiochi, Anime, Social, Fumetti, Teatro, Invenzioni, Matematica, Lingue |
| **Mondo** | Capitali, Monumenti, Oceani, Animali, Clima, Trasporti, Architettura, Festival |
| **STEM** | Fisica, Chimica, Biologia, Matematica, Ingegneria, Medicina, Ambiente, Spazio |
| **Epoche** | Roma, Medioevo, Rinascimento, Eta moderna, Novecento, Esplorazioni, Rivoluzioni, Guerre mondiali |
| **Media** | Fotografia, Pubblicita, Podcast, Giornalismo, Creator, YA, Fiction audio, Design grafico |
| **Italia** | Regioni, Citta, Cucina regionale, Dialetti, Sport, Cinema, Musica, Simboli |
| **Classic EN** | Same 8 school themes, written in English |

- Editor in-app: crea, modifica, importa ed esporta set JSON (`localStorage`).
- Formato: [docs/questions-format.md](docs/questions-format.md).

## Regole del gioco

- Da 1 a 20 squadre, ciascuna con nome e colore.
- Tabellone a colonne (categorie) e righe (100, 200, 300, 400, 500).
- La squadra di turno sceglie una casella, risponde e guadagna o perde il valore della puntata.
- **Timer disattivato di default.** In setup puoi attivarlo e impostare un massimo da 10 a 120 secondi per domanda.
- Tipi di risposta: scelta multipla, vero/falso, risposta aperta (giudicata dall'host).
- A fine partita: classifica, podio, statistiche, export CSV/PNG e rivincita.

### Regole opzionali (disattivate di default)

1. **Rubata**: dopo un errore, le altre squadre possono rispondere; una rubata corretta vale i punti, una sbagliata non costa nulla.
2. **Punti doppi**: una carta per squadra che raddoppia guadagno e perdita.
3. **Scelta libera**: chi risponde bene sceglie ancora.

## Avvio in locale

```bash
npm install
npm run dev
```

Build:

```bash
npm run build
npm run preview
```

## Scorciatoie da tastiera

| Tasto | Azione |
| --- | --- |
| Frecce | Muovi sul tabellone |
| Invio | Apri casella |
| 1-4 | Opzione multipla |
| V / F | Vero / Falso |
| C / S | Corretta / Sbagliata |
| R | Rivela risposta aperta |
| Spazio | Timer play/pausa |
| U | Annulla |
| P | Pausa |
| F | Schermo intero |
| M | Mute |
| Esc | Indietro |
| ? | Scorciatoie |

## Pubblicare su Vercel

`vercel.json` e gia configurato (build Vite, output `dist`, rewrite SPA, header di sicurezza).

1. Importa il repository su [vercel.com](https://vercel.com).
2. Lascia i default Vite (`npm run build`, `dist`).
3. Deploy. Nessun deploy automatico e incluso da questo progetto.

## Licenza e crediti

MIT (c) Leonardo Galli. Vedi [LICENSE](LICENSE) e [CREDITS.md](CREDITS.md).
