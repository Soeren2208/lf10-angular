import React, {useEffect, useRef, useState} from 'react';
import styles from './styles.module.css';

/**
 * SpaVergleich — dieselbe Anwendung zweimal: links klassisch (jede Adresse ist ein neues Dokument),
 * rechts als Single Page Application (der Router tauscht Komponenten aus).
 *
 * Nutzung in MDX (ohne Import, siehe src/theme/MDXComponents.js):
 *
 *   <SpaVergleich />
 *
 * Das ist ein Modell mit Beispielwerten, keine Messung. Es zeigt drei Dinge:
 *   1. Was beim Klick ersetzt wird (orange blinkt): links die ganze Seite, rechts nur der Inhalt.
 *   2. Was dabei erhalten bleibt: Die Notiz in der Kopfzeile überlebt nur rechts.
 *   3. Was es kostet: der erste Ladevorgang der SPA ist größer, ein Neuladen (F5) startet sie von vorn.
 */

const TICKETS = [
  {id: 4, title: 'E-Mail-Postfach läuft voll', status: 'offen', column: 0},
  {id: 3, title: 'Drucker im Büro 2 druckt nicht', status: 'offen', column: 0},
  {id: 2, title: 'Server meldet Temperaturwarnung', status: 'in Arbeit', column: 1},
  {id: 6, title: 'Passwort zurücksetzen', status: 'erledigt', column: 2},
];
const COLUMNS = ['Offen', 'In Arbeit', 'Erledigt'];

// Beispielwerte (kB) für einen Ladevorgang
const KB_CLASSIC = 180;
const KB_SPA = 420;

const delays = (slow) => ({
  classicClick: slow ? 1800 : 450,
  classicReload: slow ? 1800 : 450,
  spaReload: slow ? 2600 : 900,
});

const path = (view) => (view.name === 'detail' ? `/tickets/${view.id}` : '/');
const component = (view) => (view.name === 'detail' ? 'TicketDetail' : 'TicketBoard');

function BrowserWindow({kind, slow}) {
  const spa = kind === 'spa';
  const [view, setView] = useState({name: 'board'});
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [flash, setFlash] = useState({key: 0, area: null});
  const [stats, setStats] = useState({docs: 1, kb: spa ? KB_SPA : KB_CLASSIC});
  const [replaced, setReplaced] = useState('beim ersten Laden: alles');
  const [log, setLog] = useState([spa ? 'Browser lädt das Dokument und das JavaScript der Anwendung.' : 'Browser lädt das Dokument für „/“.']);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const addLog = (line) => setLog((old) => [...old.slice(-3), line]);
  const doFlash = (area) => setFlash((old) => ({key: old.key + 1, area}));

  function navigate(next) {
    if (loading) return;
    if (spa) {
      addLog(`Router: Adresse ${path(next)}, ${component(next)} ersetzt ${component(view)}. Kein neues Dokument.`);
      setView(next);
      setReplaced('nur der Inhalt');
      doFlash('content');
      return;
    }
    setLoading(true);
    addLog(`Browser fragt ${path(next)} beim Server an …`);
    timer.current = setTimeout(() => {
      addLog('Antwort: ein neues Dokument. Die alte Seite wird verworfen.');
      setView(next);
      setNote('');
      setLoading(false);
      setStats((old) => ({docs: old.docs + 1, kb: old.kb + KB_CLASSIC}));
      setReplaced('die ganze Seite');
      doFlash('all');
    }, delays(slow).classicClick);
  }

  function reload() {
    if (loading) return;
    setLoading(true);
    addLog(spa ? 'F5: Dokument und JavaScript werden neu geladen, die Anwendung startet von vorn.' : `F5: Dokument für ${path(view)} wird neu geladen.`);
    timer.current = setTimeout(
      () => {
        setNote('');
        setLoading(false);
        setStats((old) => ({docs: old.docs + 1, kb: old.kb + (spa ? KB_SPA : KB_CLASSIC)}));
        setReplaced('die ganze Seite');
        doFlash('all');
      },
      spa ? delays(slow).spaReload : delays(slow).classicReload,
    );
  }

  const flashAll = flash.area === 'all';
  const flashContent = flash.area === 'content';

  return (
    <section className={styles.window} aria-label={spa ? 'Single Page Application' : 'Klassische Seite'}>
      <h3 className={styles.title}>{spa ? 'Single Page Application' : 'Klassisch: jede Adresse ein Dokument'}</h3>

      <div className={styles.browser}>
        <div className={styles.bar}>
          <span className={styles.address}>localhost:4200{path(view)}</span>
          <button type="button" className={styles.reload} onClick={reload} disabled={loading} title="Seite neu laden (F5)">
            F5
          </button>
        </div>
        <div className={styles.progress} aria-hidden="true">
          {loading && <span className={styles.progressBar} />}
        </div>

        <div className={styles.viewport}>
          {loading ? (
            <div className={styles.blank}>Seite wird geladen …</div>
          ) : (
            <div key={flashAll ? `all-${flash.key}` : 'page'} className={`${styles.page} ${flashAll ? styles.flash : ''}`}>
              <header className={styles.header}>
                <strong>Ticket-Board</strong>
                <label className={styles.note}>
                  Notiz
                  <input type="text" value={note} onChange={(event) => setNote(event.target.value)} placeholder="tippe etwas" />
                </label>
              </header>

              <div key={`content-${flash.key}`} className={`${styles.content} ${flashContent ? styles.flash : ''}`}>
                {view.name === 'board' ? (
                  <div className={styles.columns}>
                    {COLUMNS.map((name, index) => (
                      <div key={name} className={styles.column}>
                        <div className={styles.columnTitle}>{name}</div>
                        {TICKETS.filter((ticket) => ticket.column === index).map((ticket) => (
                          <div key={ticket.id} className={styles.card}>
                            <span>
                              #{ticket.id} {ticket.title}
                            </span>
                            <button type="button" className={styles.link} onClick={() => navigate({name: 'detail', id: ticket.id})}>
                              Öffnen
                            </button>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className={styles.detail}>
                    <button type="button" className={styles.link} onClick={() => navigate({name: 'board'})}>
                      ← Zurück zum Board
                    </button>
                    <h4>Ticket #{view.id}</h4>
                    <p>{TICKETS.find((ticket) => ticket.id === view.id)?.title}</p>
                    <p className={styles.muted}>Stand: {TICKETS.find((ticket) => ticket.id === view.id)?.status}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <dl className={styles.stats}>
        <div>
          <dt>Dokumente geladen</dt>
          <dd>{stats.docs}</dd>
        </div>
        <div>
          <dt>Übertragen</dt>
          <dd>{stats.kb} kB</dd>
        </div>
        <div>
          <dt>Zuletzt ersetzt</dt>
          <dd>{replaced}</dd>
        </div>
      </dl>

      <ul className={styles.log} aria-live="polite" aria-label="Ablauf">
        {log.map((line, index) => (
          <li key={`${index}-${line}`}>{line}</li>
        ))}
      </ul>
    </section>
  );
}

export default function SpaVergleich() {
  const [slow, setSlow] = useState(false);
  const [run, setRun] = useState(0);

  return (
    <figure className={styles.figure}>
      <div className={styles.controls}>
        <label>
          <input type="checkbox" checked={slow} onChange={(event) => setSlow(event.target.checked)} /> Langsame Verbindung
        </label>
        <button type="button" className={styles.resetButton} onClick={() => setRun((old) => old + 1)}>
          Zurücksetzen
        </button>
      </div>

      <div className={styles.grid}>
        <BrowserWindow key={`classic-${run}`} kind="classic" slow={slow} />
        <BrowserWindow key={`spa-${run}`} kind="spa" slow={slow} />
      </div>

      <figcaption className={styles.caption}>
        <span className={styles.legend}>
          <span className={styles.swatch} aria-hidden="true" /> orange blinkt, was neu geladen oder ersetzt wurde
        </span>{' '}
        Es ist ein Modell mit Beispielwerten, keine Messung. Messen kannst du es im eigenen Projekt mit den Entwicklerwerkzeugen (F12, Reiter „Netzwerk“).
      </figcaption>
    </figure>
  );
}
