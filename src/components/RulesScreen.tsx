import { useGameStore } from '../hooks/useGameStore.ts'

export const RulesScreen = () => {
  const { dispatch } = useGameStore()

  return (
    <div className="rules-screen animate-fade-in">
      <div className="rules-header">
        <h1>Regole di Puntata</h1>
        <button
          className="btn btn-secondary"
          onClick={() => dispatch({ type: 'SET_PHASE', phase: 'home' })}
        >
          Indietro
        </button>
      </div>

      <div className="rules-content">
        <section className="rules-section">
          <h2>Obiettivo</h2>
          <p>
            Le squadre si sfidano rispondendo a domande di cultura generale.
            La squadra con il punteggio piu alto alla fine vince la partita.
          </p>
        </section>

        <section className="rules-section">
          <h2>Tabellone</h2>
          <p>
            Il tabellone presenta da 3 a 8 categorie, ciascuna con 5 domande
            di valore crescente: 100, 200, 300, 400 e 500 punti.
            Le domande piu difficili valgono di piu.
          </p>
        </section>

        <section className="rules-section">
          <h2>Turni</h2>
          <p>
            A turno, ogni squadra sceglie una cella dal tabellone.
            La domanda viene mostrata e la squadra deve rispondere.
            L'host giudica la risposta come corretta o errata.
          </p>
          <ul>
            <li><strong>Corretta:</strong> il valore viene aggiunto al punteggio</li>
            <li><strong>Errata/Tempo scaduto:</strong> il valore viene sottratto</li>
          </ul>
        </section>

        <section className="rules-section">
          <h2>Tipi di domanda</h2>
          <ul>
            <li><strong>Scelta multipla:</strong> quattro opzioni, una sola corretta</li>
            <li><strong>Vero/Falso:</strong> la squadra deve dire se l'affermazione e vera o falsa</li>
            <li><strong>Aperta:</strong> risposta libera, giudicata dall'host</li>
          </ul>
        </section>

        <section className="rules-section">
          <h2>Regole opzionali</h2>
          <ul>
            <li>
              <strong>Rubata (steal):</strong> se la squadra sbaglia, le altre squadre
              possono tentare di rispondere in ordine di turno
            </li>
            <li>
              <strong>Punti doppi:</strong> una volta per partita, ogni squadra puo
              dichiarare "punti doppi" prima di scegliere la cella. Il guadagno o la
              perdita saranno raddoppiati
            </li>
            <li>
              <strong>Scelta libera:</strong> chi risponde correttamente sceglie la
              prossima cella invece di passare il turno
            </li>
          </ul>
        </section>

        <section className="rules-section">
          <h2>Timer</h2>
          <p>
            Se attivato, un conto alla rovescia limita il tempo di risposta.
            Allo scadere, la risposta e considerata errata.
            L'host puo mettere in pausa il timer con la barra spaziatrice.
          </p>
        </section>

        <section className="rules-section">
          <h2>Fine partita</h2>
          <p>
            La partita termina quando tutte le celle sono state giocate
            oppure quando l'host decide di terminare anticipatamente.
            La classifica finale mostra le posizioni con statistiche dettagliate.
          </p>
        </section>

        <section className="rules-section">
          <h2>Scorciatoie da tastiera</h2>
          <p>Premi <kbd>?</kbd> durante la partita per vedere tutte le scorciatoie.</p>
        </section>
      </div>
    </div>
  )
}
