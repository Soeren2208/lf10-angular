/* eslint-env browser */
/* Zwei kleine Ausprobier-Folien (ProbeSlide, DOM-basiert, vordefinierte Szenarien). Kein Code-Editor nötig. */

const Simulationen = {
  init() {
    this.initKomponenten();
    this.initWahrheit();
  },

  // --- Folie 5: Rahmen um Komponenten, Hover verbindet Bild und Baum ---
  initKomponenten() {
    const root = document.getElementById('simKomponenten');
    if (!root) return;
    const stage = root.querySelector('.sim-stage');
    const framesButton = root.querySelector('[data-action="frames"]');
    const addButton = root.querySelector('[data-action="add-card"]');
    const column = root.querySelector('[data-column="offen"]');
    const counter = root.querySelector('[data-count="card"]');
    const maxCards = 8;

    const cards = () => stage.querySelectorAll('[data-comp="card"]');
    const updateCount = () => {
      counter.textContent = `×${cards().length}`;
      addButton.disabled = cards().length >= maxCards;
    };
    const highlight = (comp, on) => {
      root.querySelectorAll(`[data-comp="${comp}"]`).forEach((el) => el.classList.toggle('hl', on));
    };

    framesButton.addEventListener('click', () => {
      const on = stage.classList.toggle('frames-on');
      framesButton.setAttribute('aria-pressed', String(on));
      framesButton.textContent = on ? 'Rahmen ausblenden' : 'Rahmen anzeigen';
    });

    addButton.addEventListener('click', () => {
      const card = document.createElement('div');
      card.className = 'sim-comp sim-card';
      card.dataset.comp = 'card';
      card.innerHTML = `<span class="sim-label">TicketCard</span>#${cards().length + 4} Neues Ticket`;
      column.appendChild(card);
      updateCount();
    });

    // Hover und Fokus auf Baum oder Bild markieren die zugehörigen Stellen
    root.querySelectorAll('[data-comp]').forEach((el) => {
      const comp = el.dataset.comp;
      el.addEventListener('mouseover', (event) => {
        event.stopPropagation();
        root.querySelectorAll('.hl').forEach((h) => h.classList.remove('hl'));
        highlight(comp, true);
      });
      el.addEventListener('mouseleave', () => highlight(comp, false));
      if (el.tagName === 'BUTTON') {
        el.addEventListener('focus', () => highlight(comp, true));
        el.addEventListener('blur', () => highlight(comp, false));
      }
    });
    updateCount();
  },

  // --- Folie 20: Zwei Kopien laufen auseinander, ein Service nicht ---
  initWahrheit() {
    const root = document.getElementById('simWahrheit');
    if (!root) return;
    const board = root.querySelector('[data-view="board"]');
    const detail = root.querySelector('[data-view="detail"]');
    const note = root.querySelector('.sim-note');
    const radios = root.querySelectorAll('input[name="modus"]');

    const state = { copyBoard: 'offen', copyDetail: 'offen', service: 'offen' };
    const mode = () => root.querySelector('input[name="modus"]:checked').value;

    const render = () => {
      const copies = mode() === 'kopien';
      board.textContent = copies ? state.copyBoard : state.service;
      detail.textContent = copies ? state.copyDetail : state.service;
      root.classList.toggle('modus-kopien', copies);
      root.classList.toggle('modus-service', !copies);
      root.querySelector('[data-store="kopien"]').textContent = `Board: ${state.copyBoard} · Detail: ${state.copyDetail}`;
      root.querySelector('[data-store="service"]').textContent = `Service: ${state.service}`;
      if (copies && state.copyBoard !== state.copyDetail) {
        note.className = 'sim-note sim-note-warnung';
        note.textContent = `Zwei Wahrheiten: Das Board sagt „${state.copyBoard}“, die Detailansicht sagt „${state.copyDetail}“. Welche stimmt?`;
      } else if (copies) {
        note.className = 'sim-note';
        note.textContent = 'Beide Kopien stimmen im Moment überein. Ändere in einer Ansicht etwas.';
      } else {
        note.className = 'sim-note sim-note-ok';
        note.textContent = 'Es gibt nur einen Stand. Beide Ansichten lesen ihn und können nicht auseinanderlaufen.';
      }
    };

    root.querySelector('[data-action="set-board"]').addEventListener('click', () => {
      state.copyBoard = 'in Arbeit';
      state.service = 'in Arbeit';
      render();
    });
    root.querySelector('[data-action="set-detail"]').addEventListener('click', () => {
      state.copyDetail = 'erledigt';
      state.service = 'erledigt';
      render();
    });
    root.querySelector('[data-action="reset"]').addEventListener('click', () => {
      state.copyBoard = 'offen';
      state.copyDetail = 'offen';
      state.service = 'offen';
      render();
    });
    radios.forEach((radio) => radio.addEventListener('change', render));
    render();
  },
};

window.Simulationen = Simulationen;
