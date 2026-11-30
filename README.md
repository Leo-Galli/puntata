# Puntata

Quiz a squadre con categorie e puntate da 100 a 500, pensato per essere proiettato in classe o a un evento e condotto da un host.

![Tabellone](docs/screenshots/board-1080.png)

![Domanda](docs/screenshots/question-1080.png)

## Regole del gioco

- Da 1 a 20 squadre, ciascuna con nome e colore.
- Tabellone a colonne (categorie) e righe (100, 200, 300, 400, 500).
- La squadra di turno sceglie una casella, risponde e guadagna o perde il valore della puntata.
- Tipi di risposta: scelta multipla, vero/falso, risposta aperta (giudicata dall'host).
- A fine partita: classifica, podio, statistiche, export CSV/PNG e rivincita.

### Regole opzionali (disattivate di default)

1. **Rubata**: dopo un errore, le altre squadre possono rispondere in ordine; una rubata corretta vale i punti, una sbagliata non costa nulla.
2. **Punti doppi**: ogni squadra ha una carta che raddoppia guadagno e perdita su una domanda, dichiarata prima di aprirla.
3. **Scelta libera**: chi risponde bene sceglie ancora la casella successiva.

## Avvio in locale

```bash
npm install
npm run dev
```

Build di produzione:

```bash
npm run build
npm run preview
```

## Lingue

Interfaccia curata (non traduzione automatica) in **Italiano, English, Espanol, Francais, Deutsch**.
Selettore in home e in Impostazioni. Le domande restano nella lingua del set scelto.

## Domande e temi

Sei set inclusi (240 domande):

| Set | Temi |
| --- | --- |
| **Classico** / **Sfida** | Informatica, Storia, Scienze, Geografia, Sport, Cinema, Musica, Letteratura |
| **Cultura** | Arte, Mitologia, Cucina, Moda, Filosofia, Economia, Astronomia, Natura |
| **Pop** | Videogiochi, Anime, Social, Fumetti, Teatro, Invenzioni, Matematica, Lingue |
| **Mondo** | Capitali, Monumenti, Oceani, Animali, Clima, Trasporti, Architettura, Festival |
| **Classic EN** | Same 8 school themes, written in English |

- Editor in-app: crea, modifica, importa ed esporta set JSON (`localStorage`).
- Formato: [docs/questions-format.md](docs/questions-format.md).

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
| F | Schermo intero (fuori da V/F) |
| M | Mute |
| Esc | Indietro / chiudi |
| ? | Elenco scorciatoie |

## Pubblicare su Vercel

Il file `vercel.json` e gia configurato (build Vite, output `dist`, rewrite SPA, header di sicurezza e cache asset).

1. Vai su [vercel.com](https://vercel.com) e importa il repository GitHub.
2. Lascia i default rilevati da Vite (o verifica build `npm run build`, output `dist`).
3. Deploy. Non e incluso alcun deploy automatico da questo progetto.

## Licenza e crediti

MIT (c) Leonardo Galli. Vedi [LICENSE](LICENSE) e [CREDITS.md](CREDITS.md).
