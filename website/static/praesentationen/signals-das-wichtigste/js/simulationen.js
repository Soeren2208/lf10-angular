/* eslint-env browser */
/* Drei Ausprobier-Folien zu Signals. Das Verhalten ist nachgestellt und entspricht dem in Angular 22 nachgemessenen (siehe context.md). */

const Simulationen = {
  init() {
    this.initFieldVsSignal();
    this.initGraph();
    this.initPush();
  },

  // --- Folie 3: normales Feld gegen Signal ---
  initFieldVsSignal() {
    const root = document.getElementById('simField');
    if (!root) return;
    const el = (name) => root.querySelector(`[data-out="${name}"]`);
    const state = { fieldMemory: 1, fieldShown: 1, signal: 1 };
    const note = root.querySelector('.sim-note');

    const render = (message, kind = '') => {
      el('field-memory').textContent = state.fieldMemory;
      el('field-shown').textContent = state.fieldShown;
      el('signal-memory').textContent = state.signal;
      el('signal-shown').textContent = state.signal;
      root.querySelector('[data-box="field"]').classList.toggle('stale', state.fieldShown !== state.fieldMemory);
      note.className = `sim-note ${kind}`;
      note.textContent = message;
    };

    root.querySelector('[data-action="timer"]').addEventListener('click', () => {
      state.fieldMemory += 1;
      state.signal += 1;
      render('Der Timer hat beide Werte geändert. Beim Feld weiß Angular nichts davon: Die Seite zeigt noch den alten Wert.', 'sim-note-warnung');
    });
    root.querySelector('[data-action="click"]').addEventListener('click', () => {
      state.fieldShown = state.fieldMemory;
      render('Nach einem Klick in der Komponente zeichnet Angular neu. Jetzt stimmt auch das Feld, aber nur zufällig.');
    });
    root.querySelector('[data-action="reset"]').addEventListener('click', () => {
      state.fieldMemory = state.fieldShown = state.signal = 1;
      render('Beide stehen auf 1. Lass den Timer laufen.');
    });
    render('Beide stehen auf 1. Lass den Timer laufen.');
  },

  // --- Folie 9: Wer rechnet wann neu? ---
  initGraph() {
    const root = document.getElementById('simGraph');
    if (!root) return;
    const nodes = {};
    root.querySelectorAll('[data-node]').forEach((box) => (nodes[box.dataset.node] = box));
    const note = root.querySelector('.sim-note');
    const start = () => [
      { id: 1, urgent: true },
      { id: 2, urgent: false },
      { id: 3, urgent: false },
    ];
    let tickets = start();
    let urgentOnly = false;
    const runs = { visible: 1, count: 1, urgentCount: 1 };

    const visible = () => (urgentOnly ? tickets.filter((t) => t.urgent) : tickets);
    const show = (name, value) => {
      nodes[name].querySelector('.value').textContent = value;
      const counter = nodes[name].querySelector('.runs');
      if (counter) counter.textContent = `gerechnet: ${runs[name]}×`;
    };
    const render = (changed, message) => {
      show('tickets', `${tickets.length} Tickets`);
      show('urgentOnly', String(urgentOnly));
      show('visible', `${visible().length} sichtbar`);
      show('count', String(visible().length));
      show('urgentCount', String(tickets.filter((t) => t.urgent).length));
      Object.values(nodes).forEach((box) => box.classList.remove('flash'));
      // neu zeichnen erzwingen, damit das Aufleuchten jedes Mal sichtbar ist
      void root.offsetWidth;
      changed.forEach((name) => nodes[name].classList.add('flash'));
      note.textContent = message;
    };

    root.querySelector('[data-action="toggle"]').addEventListener('click', () => {
      urgentOnly = !urgentOnly;
      runs.visible += 1;
      runs.count += 1;
      render(['urgentOnly', 'visible', 'count'], 'urgentOnly hat sich geändert: visible und count rechnen neu. urgentCount liest urgentOnly nicht und rechnet nicht.');
    });
    root.querySelector('[data-action="add"]').addEventListener('click', () => {
      tickets = [...tickets, { id: tickets.length + 1, urgent: true }];
      runs.visible += 1;
      runs.count += 1;
      runs.urgentCount += 1;
      render(['tickets', 'visible', 'count', 'urgentCount'], 'Eine neue Liste: Alles, was die Tickets liest, rechnet neu.');
    });
    root.querySelector('[data-action="same"]').addEventListener('click', () => {
      render([], 'urgentOnly wurde auf denselben Wert gesetzt. Das ist keine Änderung: Nichts rechnet.');
    });
    root.querySelector('[data-action="reset"]').addEventListener('click', () => {
      tickets = start();
      urgentOnly = false;
      runs.visible = runs.count = runs.urgentCount = 1;
      render([], 'Wer liest wen? Folge den Pfeilen.');
    });
    render([], 'Wer liest wen? Folge den Pfeilen.');
  },

  // --- Folie 11: von innen ändern oder neue Liste ---
  initPush() {
    const root = document.getElementById('simPush');
    if (!root) return;
    const list = root.querySelector('[data-out="list"]');
    const count = root.querySelector('[data-out="count"]');
    const memory = root.querySelector('[data-out="memory"]');
    const note = root.querySelector('.sim-note');
    let items = ['Drucker'];
    let shownItems = ['Drucker'];
    let computedCount = 1;
    let next = 0;
    const names = ['VPN', 'Monitor', 'Konto', 'Telefon', 'Maus'];

    const render = (message, kind = '') => {
      list.replaceChildren(
        ...shownItems.map((name) => {
          const li = document.createElement('li');
          li.textContent = name;
          return li;
        }),
      );
      count.textContent = computedCount;
      memory.textContent = `[${items.join(', ')}]`;
      root.querySelector('[data-box="count"]').classList.toggle('stale', computedCount !== items.length);
      root.querySelector('[data-box="list"]').classList.toggle('stale', shownItems.length !== items.length);
      note.className = `sim-note ${kind}`;
      note.textContent = message;
    };
    const take = () => names[next++ % names.length];

    root.querySelector('[data-action="push-click"]').addEventListener('click', () => {
      items.push(take());
      shownItems = [...items]; // der Klick lässt Angular neu zeichnen
      render('Per Klick: Die Liste sieht richtig aus, der berechnete Zähler nicht. Die Seite widerspricht sich.', 'sim-note-warnung');
    });
    root.querySelector('[data-action="push-timer"]').addEventListener('click', () => {
      items.push(take());
      render('Per Timer: Nichts ändert sich auf der Seite, obwohl die Liste im Speicher gewachsen ist.', 'sim-note-warnung');
    });
    root.querySelector('[data-action="update"]').addEventListener('click', () => {
      items = [...items, take()];
      shownItems = [...items];
      computedCount = items.length;
      render('Neue Liste mit update: Das Signal meldet sich, Liste und Zähler stimmen.', 'sim-note-ok');
    });
    root.querySelector('[data-action="reset"]').addEventListener('click', () => {
      items = ['Drucker'];
      shownItems = ['Drucker'];
      computedCount = 1;
      next = 0;
      render('Eine Liste im Signal und ein computed, das ihre Länge zählt.');
    });
    render('Eine Liste im Signal und ein computed, das ihre Länge zählt.');
  },
};

window.Simulationen = Simulationen;
