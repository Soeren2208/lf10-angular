/* eslint-env browser */
/* global Reveal */

// Drei Simulationen: Kästen ziehen, Hinein/heraus/drinnen, Vom Klick zur Anzeige.
// Alles läuft nur auf Klick, nichts auf Zeit.

/* ---------- Kästen ziehen ---------- */

const KAESTEN = {
  'k-menu': {
    ziele: ['section', 'card', 'stepper'],
    ja: {
      section: 'Ja: MenuSection. Überschrift mit ihren Gerichten, und das Muster wiederholt sich: Pizza und Salate.',
      card: 'Ja: DishCard. Jedes Gericht sieht gleich aus. Ein Kasten, viermal benutzt.',
      stepper: 'Ja: QuantityStepper. Er hat eine eigene Aufgabe (eine Zahl einstellen) und kommt überall gleich vor.',
    },
    nein: {
      view: 'Das ist die ganze Seite: MenuView. Die hast du schon durch die Adresse.',
      nav: 'Keine neue Komponente nötig: Die Navigation gehört zu App und kommt nur dort vor.',
      name: 'Zu fein: Der Name ist eine Zeile HTML ohne eigene Aufgabe.',
      price: 'Zu fein: Der Preis ist nur ein Wert, den die Karte anzeigt.',
      allergen: 'Zu fein: Ein @for in der Karte genügt. Erst wenn die Schildchen eine eigene Aufgabe bekommen, lohnt sich ein Kasten.',
      button: 'Zu fein: Ein einzelner Knopf ist ein normales <button> in der Karte.',
    },
  },
  'k-cart': {
    ziele: ['row', 'stepper', 'form'],
    ja: {
      row: 'Ja: CartRow. Jede Zeile der Bestellung sieht gleich aus.',
      stepper: 'Ja, und den gibt es schon: derselbe QuantityStepper wie auf der Speisekarte.',
      form: 'Ja: OrderForm. Es kommt nur einmal vor, hat aber eine eigene Aufgabe: den Namen prüfen und abschicken.',
    },
    nein: {
      view: 'Das ist die ganze Seite: CartView. Die hast du schon durch die Adresse.',
      nav: 'Die Navigation gehört zu App, auch auf dieser Seite.',
      heading: 'Zu fein: eine Überschrift.',
      name: 'Zu fein: Der Name ist ein Wert, den die Zeile anzeigt.',
      total: 'Zu fein: Die Summe ist eine Zeile Text, die CartView einfach anzeigt.',
      button: 'Zu fein: Ein einzelner Knopf ist ein normales <button> in der Zeile.',
    },
  },
};

const Kaesten = {
  mount(id) {
    const root = document.getElementById(id);
    if (!root) return;
    const cfg = KAESTEN[id];
    const skizze = root.querySelector('.klickbar');
    const text = root.querySelector('[data-out="text"]');
    const start = text.textContent;
    const gefunden = new Set();

    const say = (message, art) => {
      text.textContent = message;
      text.classList.toggle('sim-note-ok', art === 'ok');
      text.classList.toggle('sim-note-warnung', art === 'warnung');
    };
    const zeige = (k) => {
      gefunden.add(k);
      root.querySelectorAll(`.klickbar [data-k="${k}"], [data-n="${k}"]`).forEach((el) => el.classList.add('gefunden'));
    };
    const stand = () => (gefunden.size === cfg.ziele.length ? ' Alle drei gefunden.' : ` (${gefunden.size} von ${cfg.ziele.length})`);

    const waehle = (el) => {
      const k = el.dataset.k;
      skizze.querySelectorAll('.nein').forEach((other) => other.classList.remove('nein'));
      if (cfg.ja[k]) {
        zeige(k);
        say(cfg.ja[k] + stand(), 'ok');
      } else {
        el.classList.add('nein');
        say(cfg.nein[k], 'warnung');
      }
    };

    skizze.addEventListener('click', (event) => {
      const el = event.target.closest('[data-k]');
      if (el) waehle(el);
    });
    skizze.querySelectorAll('[data-k]').forEach((el) => {
      el.tabIndex = 0;
      el.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        event.stopPropagation();
        waehle(el);
      });
    });
    root.querySelector('[data-act="alle"]').addEventListener('click', () => {
      skizze.querySelectorAll('.nein').forEach((el) => el.classList.remove('nein'));
      cfg.ziele.forEach(zeige);
      say('Alle drei Kästen sind eingezeichnet.', 'ok');
    });
    root.querySelector('[data-act="neu"]').addEventListener('click', () => {
      gefunden.clear();
      root.querySelectorAll('.klickbar .komp, [data-n]').forEach((el) => el.classList.remove('gefunden', 'nein'));
      skizze.querySelectorAll('.nein').forEach((el) => el.classList.remove('nein'));
      say(start);
    });
  },
};

/* ---------- Hinein, heraus: eine Komponente, eine Frage nach der anderen ---------- */

const KARTEN = {
  DishCard: [
    { was: 'Das Gericht, das die Karte zeigt', ziel: 'rein', zeile: 'dish',
      richtig: 'Ohne das Gericht kann sich die Karte nicht zeichnen. Sie bekommt es von ihrer Mutter.',
      tipp: { drin: 'Die Karte weiß von selbst nicht, welches Gericht sie zeigt. Jemand muss es ihr geben.' } },
    { was: 'Die Anzahl, die man vor dem Hinzufügen einstellt', ziel: 'drin', zeile: 'quantity',
      richtig: 'Bis zum Hinzufügen muss außen niemand davon wissen. Die Karte merkt sich die Zahl in einem Signal.',
      tipp: { rein: 'Die Mutter weiß die Anzahl nicht. Die Karte beginnt selbst bei 1.', raus: 'Noch nicht: Solange nur eingestellt wird, muss außen niemand davon wissen.' } },
    { was: '„Ich will das, und zwar 2 Stück.“', ziel: 'raus', zeile: 'add',
      richtig: 'Die Mutter muss davon erfahren. Gemeldet wird nur die Anzahl: Welches Gericht es ist, weiß sie.',
      tipp: { drin: 'Die Karte kann selbst nichts bestellen. Außen muss jemand davon erfahren.' } },
    { was: 'Das Gericht in die Bestellung legen', ziel: 'fremd', zeile: 'menu',
      richtig: 'Die Karte meldet nur den Wunsch. Das Ablegen übernimmt die Seite, MenuView.',
      tipp: { raus: 'Den Wunsch melden: ja. Das Ablegen selbst ist eine andere Arbeit.', drin: 'Die Bestellung gehört nicht einer einzelnen Karte.' } },
  ],
  CartRow: [
    { was: 'Die Bestellzeile: Gericht und Anzahl', ziel: 'rein', zeile: 'line',
      richtig: 'Gericht und Anzahl stehen in der Bestellung. Die Zeile bekommt beides von CartView.',
      tipp: { drin: 'Die Zeile denkt sich die Angaben nicht aus. Jemand muss sie ihr geben.' } },
    { was: '„Die Anzahl soll jetzt 3 sein.“', ziel: 'raus', zeile: 'change',
      richtig: 'Die Zeile reicht die Meldung des Mengenwählers an ihre Mutter weiter.',
      tipp: { drin: 'Anders als bei der Karte: Die Anzahl steht schon in der Bestellung. Das muss außen jemand erfahren.' } },
    { was: 'Die neue Anzahl speichern', ziel: 'fremd', zeile: 'save',
      richtig: 'Speichern ist Arbeit des CartService. CartView sagt ihm Bescheid.',
      tipp: { drin: 'Dann hätten Zeile und Service je eine Anzahl. Summe und Navigation blieben alt.', raus: 'Den Wunsch melden: ja. Gespeichert wird woanders.' } },
    { was: '„Diese Zeile soll weg.“', ziel: 'raus', zeile: 'remove',
      richtig: 'Gemeldet wird ohne Wert: Welche Zeile es ist, weiß CartView.',
      tipp: { drin: 'Eine Zeile kann sich nicht selbst aus der Bestellung löschen.' } },
    { was: 'Die Summe aller Zeilen', ziel: 'fremd', zeile: 'sum',
      richtig: 'Eine Zeile kennt nur sich. Die Summe zeigt CartView an.',
      tipp: { rein: 'Die Zeile zeigt die Summe nicht an, sie braucht sie also nicht.', drin: 'Die Zeile kennt die anderen Zeilen nicht.' } },
  ],
};

const Rollen = {
  mount(id, komponente) {
    const root = document.getElementById(id);
    if (!root) return;
    const karten = KARTEN[komponente];
    const out = (name) => root.querySelector(`[data-out="${name}"]`);
    const weiter = root.querySelector('[data-act="weiter"]');
    const ziele = [...root.querySelectorAll('[data-ziel]')];
    const oeffne = (key) => root.querySelector(`[data-zeile="${key}"]`)?.classList.add('offen');
    let index = 0;

    const say = (message, art) => {
      const note = out('text');
      note.textContent = message;
      note.classList.toggle('sim-note-ok', art === 'ok');
      note.classList.toggle('sim-note-warnung', art === 'warnung');
    };
    const zeige = () => {
      out('was').textContent = karten[index].was;
      out('stand').textContent = `${index + 1} von ${karten.length}`;
      ziele.forEach((button) => (button.disabled = false));
      weiter.disabled = true;
      say('Was macht die Komponente damit?');
    };

    ziele.forEach((button) =>
      button.addEventListener('click', () => {
        const karte = karten[index];
        const ziel = button.dataset.ziel;
        if (ziel !== karte.ziel) {
          say(karte.tipp[ziel] ?? 'Noch nicht. Geh die Fragen oben der Reihe nach durch.', 'warnung');
          return;
        }
        oeffne(karte.zeile);
        const letzte = index === karten.length - 1;
        if (letzte) oeffne('fertig');
        ziele.forEach((other) => (other.disabled = true));
        weiter.disabled = letzte;
        say(karte.richtig, 'ok');
      }),
    );
    weiter.addEventListener('click', () => {
      index = Math.min(index + 1, karten.length - 1);
      zeige();
    });
    root.querySelector('[data-act="neu"]').addEventListener('click', () => {
      index = 0;
      root.querySelectorAll('[data-zeile]').forEach((el) => el.classList.remove('offen'));
      zeige();
    });
    zeige();
  },
};

/* ---------- Vom Klick zur Anzeige ---------- */

// Jeder Schritt beschreibt den ganzen Zustand, damit Zurückblättern genauso funktioniert wie Vorblättern.
const SCHRITTE = [
  { nr: 'Ausgangslage', datei: 'noch nichts geklickt', code: ' ', lit: [], quantity: 1, shown: 1, count: 0,
    text: 'Gleich klickt jemand bei Margherita auf + und dann auf „Hinzufügen“.' },
  { nr: '1 · Klick auf +', datei: 'quantity-stepper.html', code: '(click)="valueChange.emit(value() + 1)"', lit: ['stepper'], quantity: 1, shown: 1, count: 0,
    text: 'Der Mengenwähler meldet: Gewünscht ist 2. Er selbst zeigt noch 1.' },
  { nr: '2 · Die Karte merkt sich die Zahl', datei: 'dish-card.html', code: '(valueChange)="quantity.set($event)"', lit: ['card'], quantity: 2, shown: 1, count: 0,
    text: 'DishCard hört zu und setzt ihr eigenes Signal auf 2.' },
  { nr: '3 · Die Zahl geht wieder hinunter', datei: 'dish-card.html', code: '[value]="quantity()"', lit: ['stepper'], quantity: 2, shown: 2, count: 0,
    text: 'Über den Eingang bekommt der Mengenwähler die 2. Außerhalb der Karte hat niemand etwas erfahren.' },
  { nr: '4 · Klick auf „Hinzufügen“', datei: 'dish-card.html', code: '(click)="add.emit(quantity())"', lit: ['card'], quantity: 2, shown: 2, count: 0,
    text: 'Die Karte meldet nach oben: 2 Stück.' },
  { nr: '5 · Die Sektion ergänzt das Gericht', datei: 'menu-section.html', code: '(add)="add.emit({ dish, quantity: $event })"', lit: ['section'], quantity: 2, shown: 2, count: 0,
    text: 'MenuSection weiß, welche Karte gemeldet hat, und reicht Gericht und Anzahl weiter.' },
  { nr: '6 · Die Seite ruft den Service', datei: 'menu-view.ts', code: 'this.cart.add(line.dish, line.quantity);', lit: ['view', 'service'], quantity: 2, shown: 2, count: 0,
    text: 'Erst MenuView kennt den CartService. In menu-view.html steht dazu (add)="addToCart($event)".' },
  { nr: '7 · Die Anzeige folgt von selbst', datei: 'app.html', code: 'Bestellung ({{ cart.count() }})', lit: ['service', 'app'], quantity: 2, shown: 2, count: 2,
    text: 'count rechnet sich neu, und App zeigt 2. Niemand hat App etwas geschickt: Sie liest das Signal.' },
];

const Ablauf = {
  mount(id) {
    const root = document.getElementById(id);
    if (!root) return;
    const section = root.closest('section');
    const out = (name) => root.querySelector(`[data-out="${name}"]`);
    const zurueck = root.querySelector('[data-act="zurueck"]');
    const weiter = root.querySelector('[data-act="weiter"]');

    const render = () => {
      const i = section.querySelectorAll('.fragment.schritt.visible').length;
      const s = SCHRITTE[i];
      for (const name of ['nr', 'datei', 'code', 'text', 'quantity', 'shown', 'count']) out(name).textContent = s[name];
      out('lines').textContent = s.lit.includes('service') || s.count ? '2 × Margherita' : 'noch leer';
      root.querySelectorAll('[data-g]').forEach((el) => el.classList.toggle('lit', s.lit.includes(el.dataset.g)));
      zurueck.disabled = i === 0;
      weiter.disabled = i === SCHRITTE.length - 1;
    };

    // Die Schritte sind Fragmente: Pfeiltasten, Presenter und die beiden Knöpfe tun dasselbe.
    zurueck.addEventListener('click', () => Reveal.prevFragment());
    weiter.addEventListener('click', () => Reveal.nextFragment());
    Reveal.on('fragmentshown', render);
    Reveal.on('fragmenthidden', render);
    Reveal.on('slidechanged', render);
    Reveal.on('ready', render);
    render();
  },
};

const Simulationen = {
  init() {
    Kaesten.mount('k-menu');
    Kaesten.mount('k-cart');
    Rollen.mount('rolle-karte', 'DishCard');
    Rollen.mount('rolle-zeile', 'CartRow');
    Ablauf.mount('ablauf');
  },
};
