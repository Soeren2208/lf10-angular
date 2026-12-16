/* eslint-env browser */
/* Die Werkbank: ein nachgestelltes Formular mit Modell, Regeln und Fehlern.
   Das Verhalten entspricht dem in Angular 22.3 nachgemessenen (siehe context.md):
   - model() ist nach jedem Zeichen aktuell, dirty wird beim Tippen true, touched beim Verlassen des Feldes
   - model.set von außen ändert weder dirty noch touched, reset setzt beides zurück
   - validate-Regeln rechnen neu, wenn sich ein gelesenes Signal ändert (value() oder shows())
   - leere Felder prüfen nur required; Zahlenfelder liefern null, wenn sie leer sind */

const norm = (text) => String(text).trim().toLowerCase();

/** Die Regeln, die die Werkbank kennt. `fails` ist wahr, wenn die Regel verletzt ist. */
const RULES = {
  required: { kind: 'required', message: 'Der Titel darf nicht leer sein.', fails: (v) => v === '' || v === null },
  taken: {
    kind: 'taken',
    message: 'Diesen Titel gibt es schon.',
    fails: (v, ctx) => v !== '' && ctx.shows.some((show) => norm(show) === norm(v)),
  },
  min: { kind: 'min', message: 'Nur Serien ab 1950.', fails: (v) => v !== null && v < 1950 },
  max: { kind: 'max', message: 'Höchstens 2030.', fails: (v) => v !== null && v > 2030 },
};

const STEP_MS = 2500; // so lange bleibt ein Schritt stehen, bevor der nächste kommt
const PAUSE_MS = 1500; // so lange muss beim Tippen Ruhe sein, bevor der Ablauf beginnt

/** Zeigt Schritte nacheinander. Tippen startet nicht bei jedem Zeichen neu, sonst blinkt es nur. */
const taktgeber = (light, say) => {
  let timer = 0;
  let warten = null;
  let liste = [];
  let i = 0;
  let laeuft = false;

  const halt = () => {
    clearTimeout(timer);
    warten = null;
    laeuft = false;
  };
  // Nach dem letzten Schritt läuft die Uhr noch einmal: was jetzt dazukommt, verdrängt ihn nicht sofort
  const weiter = () => {
    if (i >= liste.length) {
      laeuft = false;
      return;
    }
    const step = liste[i];
    light(step.keys);
    say(`${i + 1}/${liste.length}  ${step.text}`, i === liste.length - 1 ? step.kind ?? '' : '');
    i += 1;
    timer = setTimeout(weiter, STEP_MS);
  };
  const jetzt = (steps, kind = '') => {
    halt();
    liste = steps.map((step, n) => (n === steps.length - 1 ? { ...step, kind } : step));
    i = 0;
    laeuft = true;
    weiter();
  };

  return {
    halt,
    jetzt,
    nachPause(start) {
      halt();
      light([]);
      say('Du tippst … Sobald du kurz innehältst, geht es Schritt für Schritt los.');
      warten = start;
      timer = setTimeout(() => {
        warten = null;
        start();
      }, PAUSE_MS);
    },
    /** Hängt einen Schritt an, ohne den laufenden Ablauf abzubrechen (Feld verlassen). */
    dazu(step) {
      if (warten) {
        const start = warten;
        clearTimeout(timer);
        warten = null;
        start();
      }
      if (laeuft) liste.push(step);
      else jetzt([step]);
    },
  };
};

const fmt = (value) => (typeof value === 'string' ? `'${value}'` : String(value));

const Werkbank = {
  /** Baut die Werkbank in das Element mit der angegebenen id. */
  mount(id, cfg) {
    const root = document.getElementById(id);
    if (!root) return;
    const fields = cfg.fields.map((f) => ({ rules: [], ...f }));
    const first = fields[0];
    const initial = () => Object.fromEntries(fields.map((f) => [f.name, 'initial' in f ? f.initial : '']));
    const state = { values: initial(), dirty: {}, touched: {}, shows: [...(cfg.shows ?? [])], lostAdded: false };

    // --- Gerüst ---
    const mid = root.querySelector('.wb-mid');
    const formPanel = root.querySelector('.wb-form');
    const controls = document.createElement('div');
    controls.className = 'wb-controls';
    const note = document.createElement('div');
    note.className = 'sim-note';
    note.setAttribute('aria-live', 'polite');
    root.append(controls, note);

    const out = (name) => root.querySelector(`[data-out="${name}"]`);
    const rulesOf = (f) => f.rules.map((r) => RULES[r]);
    const ctx = () => ({ shows: state.shows });
    const failing = (f) => rulesOf(f).filter((rule) => rule.fails(state.values[f.name], ctx()));
    const visible = (f) => Boolean(state.touched[f.name] || state.dirty[f.name]);
    const anyInvalid = () => fields.some((f) => failing(f).length > 0);

    // --- Mitte: das Schaubild ---
    const detailed = !cfg.compact;
    const hasRules = fields.some((f) => f.rules.length);
    if (detailed) {
      const n = first.name;
      mid.innerHTML = `
        ${cfg.shows ? `<div class="wb-node" data-k="shows"><b>shows()</b> <span data-out="shows"></span></div><div class="wb-gap"></div>` : ''}
        <div class="wb-node" data-k="input input-${n}"><b>&lt;input&gt;</b> zeigt <span data-out="input"></span></div>
        <div class="wb-arrow" data-k="a-in a-in-${n}"><span>⇅</span> formField</div>
        <div class="wb-node wb-node-form" data-k="form form-${n}">
          <b>showForm.${n}</b>
          <div>value() <span data-out="value"></span></div>
          <div>dirty() <span data-out="dirty"></span> · touched() <span data-out="touched"></span></div>
          ${hasRules ? `<div data-k="rules rules-${n}">Regeln: <span data-out="rules"></span></div><div data-k="errors errors-${n}">errors(): <span data-out="errors"></span></div>` : ''}
        </div>
        <div class="wb-arrow" data-k="a-model"><span>⇅</span> liest und schreibt</div>
        <div class="wb-node" data-k="model"><b>model()</b> <span data-out="model"></span></div>`;
    } else {
      mid.innerHTML = `${fields
        .map(
          (f) => `<div class="wb-node wb-node-compact" data-k="form form-${f.name} rules-${f.name} errors-${f.name} input-${f.name} a-in-${f.name}">
            <b>showForm.${f.name}</b> <span data-out="value-${f.name}"></span><br />errors(): <span data-out="errors-${f.name}"></span></div>`,
        )
        .join('')}
        <div class="wb-node" data-k="form-invalid"><b>showForm().invalid()</b> <span data-out="invalid"></span></div>
        <div class="wb-arrow" data-k="a-model"><span>⇅</span></div>
        <div class="wb-node" data-k="model"><b>model()</b> <span data-out="model"></span></div>`;
    }

    // --- Rechts: das Formular ---
    formPanel.innerHTML = `${fields
      .map((f) => {
        const input =
          f.type === 'select'
            ? `<select data-field="${f.name}" id="${id}-${f.name}">${f.options.map((o) => `<option value="${o}">${o}</option>`).join('')}</select>`
            : `<input data-field="${f.name}" id="${id}-${f.name}" type="${f.type}" placeholder="${f.placeholder ?? ''}" autocomplete="off" />`;
        return `<div class="wb-fieldrow"><label for="${id}-${f.name}">${f.label}</label>${input}
          <div class="wb-errors" data-k="tmpl tmpl-${f.name}" data-errors="${f.name}"></div></div>`;
      })
      .join('')}${cfg.button ? `<button type="button" class="wb-submit" data-k="button" data-submit>Anlegen</button>` : ''}`;

    // --- Anzeige ---
    const render = (forceInputs) => {
      if (detailed) {
        const f = first;
        out('input').textContent = fmt(state.values[f.name]);
        out('value').textContent = fmt(state.values[f.name]);
        out('dirty').textContent = Boolean(state.dirty[f.name]);
        out('touched').textContent = Boolean(state.touched[f.name]);
        if (hasRules) {
          const fails = failing(f).map((r) => r.kind);
          out('rules').innerHTML = f.rules
            .map((r) => `<span class="${fails.includes(RULES[r].kind) ? 'wb-fail' : 'wb-pass'}">${RULES[r].kind} ${fails.includes(RULES[r].kind) ? '✗' : '✓'}</span>`)
            .join(' ');
          out('errors').textContent = fails.length ? `[ ${fails.map((k) => `{ kind: '${k}' }`).join(', ')} ]` : '[ ]';
        }
        if (cfg.shows) out('shows').textContent = `[ ${state.shows.map(fmt).join(', ')} ]`;
      } else {
        fields.forEach((f) => {
          const fails = failing(f).map((r) => r.kind);
          out(`value-${f.name}`).textContent = fmt(state.values[f.name]);
          out(`errors-${f.name}`).textContent = fails.length ? `[ ${fails.join(', ')} ]` : '[ ]';
        });
        out('invalid').textContent = anyInvalid();
      }
      out('model').textContent = `{ ${fields.map((f) => `${f.name}: ${fmt(state.values[f.name])}`).join(', ')} }`;

      fields.forEach((f) => {
        const input = formPanel.querySelector(`[data-field="${f.name}"]`);
        if (forceInputs || document.activeElement !== input) input.value = state.values[f.name] === null ? '' : state.values[f.name];
        const box = formPanel.querySelector(`[data-errors="${f.name}"]`);
        const list = visible(f) && cfg.errorsInTemplate ? failing(f) : [];
        box.replaceChildren(
          ...list.map((rule) => {
            const div = document.createElement('div');
            div.textContent = rule.message;
            return div;
          }),
        );
      });
      const submit = formPanel.querySelector('[data-submit]');
      if (submit) submit.disabled = anyInvalid();
    };

    // --- Schrittweise Anzeige: was passiert nacheinander? ---
    const light = (keys) => {
      root.querySelectorAll('.lit').forEach((el) => el.classList.remove('lit'));
      root.querySelectorAll('[data-k]').forEach((el) => {
        const tokens = el.dataset.k.split(/\s+/);
        if (keys.some((k) => tokens.includes(k))) el.classList.add('lit');
      });
    };
    const say = (text, kind = '') => {
      note.className = `sim-note ${kind}`;
      note.textContent = text;
    };
    const takt = taktgeber(light, say);
    const play = takt.jetzt;

    const typingSteps = (f) => {
      const fails = failing(f);
      const steps = [
        { keys: [`input-${f.name}`, `h-input-${f.name}`], text: 'Das <input> meldet den neuen Text, bei jedem Zeichen.' },
        { keys: [`a-in-${f.name}`, `form-${f.name}`], text: `[formField] gibt ihn an showForm.${f.name} weiter.` },
        { keys: ['a-model', 'model', 'c-model'], text: `Der Text steht sofort in model().${f.name}, nicht erst beim Absenden.` },
      ];
      if (f.rules.length) {
        const reads = f.rules.includes('taken') ? 'value() und shows()' : 'value()';
        steps.push({
          keys: [`rules-${f.name}`, ...f.rules.map((r) => `c-rule-${r}`)],
          text: `Jede Regel hat ${reads} gelesen und rechnet neu.`,
        });
        steps.push({
          keys: [`errors-${f.name}`],
          text: fails.length ? `errors() enthält jetzt: ${fails.map((r) => r.kind).join(', ')}.` : 'errors() ist leer: Alle Regeln sind erfüllt.',
        });
      }
      if (cfg.errorsInTemplate) {
        steps.push({
          keys: [`tmpl-${f.name}`, `h-errors-${f.name}`, 'button', 'h-button'],
          text: fails.length
            ? 'Das Template schreibt die message der Fehler unter das Feld. Der Button ist gesperrt.'
            : 'Keine Meldung. Der Button ist frei, wenn auch alle anderen Felder stimmen.',
        });
      }
      if (!detailed) steps.push({ keys: ['form-invalid'], text: `showForm().invalid() ist ${anyInvalid()}: Ein Fehler in irgendeinem Feld genügt.` });
      return steps;
    };

    // --- Eingaben ---
    fields.forEach((f) => {
      const input = formPanel.querySelector(`[data-field="${f.name}"]`);
      const read = () => {
        if (f.type === 'number') return input.value === '' ? null : Number(input.value);
        return input.value;
      };
      const onChange = () => {
        state.values[f.name] = read();
        state.dirty[f.name] = true;
        render(false);
        takt.nachPause(() => play(typingSteps(f), failing(f).length ? 'sim-note-warnung' : 'sim-note-ok'));
      };
      input.addEventListener('input', onChange);
      input.addEventListener('change', () => f.type === 'select' && onChange());
      input.addEventListener('blur', () => {
        if (state.touched[f.name]) return;
        state.touched[f.name] = true;
        render(false);
        takt.dazu({ keys: [`form-${f.name}`], text: 'Du hast das Feld verlassen: touched() ist jetzt true.' });
      });
    });
    const submit = formPanel.querySelector('[data-submit]');
    if (submit) {
      submit.addEventListener('click', () => {
        takt.halt();
        say('Das wäre der Klick auf „Anlegen“. Was danach geschieht, zeigt Teil 3.');
      });
    }

    // --- Knöpfe ---
    const addButton = (label, action, handler) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.action = action;
      b.innerHTML = label;
      b.addEventListener('click', handler);
      controls.append(b);
      return b;
    };
    (cfg.controls ?? []).forEach((c) => {
      if (c === 'set') {
        addButton(`<code>this.model.set({ ${first.name}: 'Dune' })</code>`, 'set', () => {
          state.values[first.name] = 'Dune';
          render(true);
          play(
            [
              { keys: ['c-set'], text: 'Der Code setzt das Modell von außen.' },
              { keys: ['model', 'a-model', 'c-model'], text: `model().${first.name} ist jetzt 'Dune'.` },
              { keys: [`form-${first.name}`, `a-in-${first.name}`], text: `showForm.${first.name} sieht den neuen Wert. dirty() und touched() ändern sich dabei nicht.` },
              { keys: [`input-${first.name}`], text: 'Das <input> zeigt „Dune“, ohne dass jemand getippt hat.' },
            ],
            'sim-note-ok',
          );
        });
      }
      if (c === 'addShow') {
        const b = addButton('Die Serie „Lost“ kommt in die Liste <code>shows()</code>', 'addShow', () => {
          if (state.lostAdded) return;
          state.lostAdded = true;
          state.shows = [...state.shows, 'Lost'];
          b.disabled = true;
          render(false);
          const fails = failing(first);
          play(
            [
              { keys: ['shows', 'c-shows'], text: 'shows() hat sich geändert: Die Liste enthält jetzt „Lost“.' },
              { keys: [`rules-${first.name}`, 'c-rule-taken'], text: 'Die Regel taken hat shows() gelesen und rechnet neu, ohne dass jemand tippt.' },
              { keys: [`errors-${first.name}`], text: fails.length ? 'errors() enthält jetzt taken.' : 'errors() bleibt, wie es war: Der getippte Titel passt zu keiner Serie.' },
              { keys: [`tmpl-${first.name}`, `h-errors-${first.name}`], text: fails.length ? 'Die Meldung erscheint, obwohl niemand getippt hat.' : 'Tippe zuerst „lost“ und lege „Lost“ danach in die Liste: Der Fehler erscheint von selbst.' },
            ],
            fails.length ? 'sim-note-warnung' : '',
          );
        });
      }
    });
    addButton('Zurücksetzen', 'reset', () => {
      state.values = initial();
      state.dirty = {};
      state.touched = {};
      state.shows = [...(cfg.shows ?? [])];
      state.lostAdded = false;
      controls.querySelectorAll('[data-action="addShow"]').forEach((b) => (b.disabled = false));
      render(true);
      play([{ keys: ['c-reset'], text: 'reset: Modell, dirty() und touched() sind wieder wie am Anfang.' }]);
    });

    render(true);
    say(cfg.intro ?? 'Tippe in das Formular und schau, was links und in der Mitte passiert.');
  },
};

/** Im Eingabefeld hört Reveal nicht auf Tasten: Enter/Esc verlässt das Feld, der Presenter-Klicker blättert weiter. */
const tastenImFeld = (input) =>
  input.addEventListener('keydown', (event) => {
    if (!['Enter', 'Escape', 'PageDown', 'PageUp'].includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    input.blur();
    if (event.key === 'PageDown') Reveal.next();
    if (event.key === 'PageUp') Reveal.prev();
  });

/** Folie 8: leeres Pflichtfeld. Erst vermuten, dann zeigt sich: der Fehler ist da, die Meldung wartet. */
const Leerfeld = {
  mount(id) {
    const root = document.getElementById(id);
    if (!root) return;
    const slide = root.closest('section');
    const input = root.querySelector('input');
    const button = root.querySelector('.wb-submit');
    const box = root.querySelector('.wb-errors');
    const out = (name) => root.querySelector(`[data-out="${name}"]`);
    const note = root.querySelector('.p2-hinweis');
    const unlock = slide.querySelector('.p2-frei');
    const required = RULES.required;
    let open = false;
    let dirty = false;
    let touched = false;

    const fails = () => required.fails(input.value);
    const light = (keys) => {
      root.querySelectorAll('[data-k]').forEach((el) => el.classList.toggle('lit', keys.includes(el.dataset.k)));
    };
    const say = (text, kind = '') => {
      note.className = `p2-hinweis sim-note ${kind}`;
      note.textContent = text;
    };
    const render = () => {
      root.classList.toggle('zu', !open);
      input.disabled = !open;
      button.disabled = !open || fails();
      button.textContent = open ? 'Anlegen' : 'Anlegen ?';
      out('value').textContent = fmt(input.value);
      out('dirty').textContent = dirty;
      out('touched').textContent = touched;
      out('errors').textContent = !open ? '?' : fails() ? '[ required ]' : '[ ]';
      const zeigen = open && fails() && (dirty || touched);
      box.textContent = !open ? 'Meldung: ?' : zeigen ? required.message : '';
    };
    const takt = taktgeber(light, say);
    const setOpen = (next) => {
      if (next === open) return;
      open = next;
      takt.halt();
      input.value = '';
      dirty = false;
      touched = false;
      render();
      light(open ? ['errors', 'h-button', 'button', 'c-rule'] : []);
      if (open) say('Button gesperrt, keine Meldung. errors() enthält schon required, die Meldung wartet auf touched() oder dirty().', 'sim-note-warnung');
      else say('Erst vermuten.');
    };

    input.addEventListener('input', () => {
      dirty = true;
      render();
      takt.nachPause(() => takt.jetzt(
        [
          { keys: ['h-input', 'verbindung', 'c-model', 'value'], text: 'Der Text kommt über formField an und steht im Modell.' },
          { keys: ['c-rule', 'errors'], text: fails() ? 'required prüft neu: errors() enthält required.' : 'required prüft neu: errors() ist leer.' },
          { keys: ['h-if', 'dirty'], text: 'dirty() ist true: Das Template darf Meldungen zeigen.' },
          { keys: ['h-for', 'tmpl', 'h-button', 'button'], text: fails() ? 'Die Meldung erscheint, der Button ist gesperrt.' : 'Keine Meldung, der Button ist frei.' },
        ],
        fails() ? 'sim-note-warnung' : 'sim-note-ok',
      ));
    });
    input.addEventListener('blur', () => {
      if (!open || touched) return;
      touched = true;
      render();
      takt.dazu({ keys: ['touched', 'h-if', ...(fails() ? ['tmpl'] : [])], text: fails() ? 'Feld verlassen: touched() ist true, jetzt steht die Meldung da.' : 'Feld verlassen: touched() ist true.' });
    });
    tastenImFeld(input);

    const sync = () => setOpen(unlock.classList.contains('visible'));
    ['ready', 'slidechanged', 'fragmentshown', 'fragmenthidden'].forEach((name) => Reveal.on(name, sync));
    render();
    sync();
  },
};

/** Folie 11: drei Regeln am selben Feld. errors() ist eine Liste, die Schleife geht sie Zettel für Zettel durch. */
const Zettelliste = {
  mount(id) {
    const root = document.getElementById(id);
    if (!root) return;
    const slide = root.closest('section');
    const input = root.querySelector('input');
    const button = root.querySelector('.wb-submit');
    const liste = root.querySelector('[data-out="liste"]');
    const seite = root.querySelector('[data-out="seite"]');
    const note = root.querySelector('.p2-hinweis');
    // minLength und pattern prüfen ein leeres Feld nicht, die Reihenfolge ist die der Regeln
    const regeln = [
      { key: 'r-required', kind: 'required', message: 'Der Titel darf nicht leer sein.', fails: (v) => v === '' },
      { key: 'r-min', kind: 'minLength', message: 'Mindestens 2 Zeichen.', fails: (v) => v !== '' && v.length < 2 },
      { key: 'r-pattern', kind: 'pattern', message: 'Beginnt groß oder mit Ziffer.', fails: (v) => v !== '' && !/^[A-ZÄÖÜ0-9]/.test(v) },
    ];
    // Schritt 0 vermuten, 1 Liste, 2 und 3 Schleifendurchgänge, 4 ausprobieren
    const hinweise = [
      'Erst vermuten.',
      'errors() ist eine Liste. Für x liegen darin zwei Zettel.',
      '1. Durchgang: error ist der erste Zettel. Seine message kommt auf die Seite.',
      '2. Durchgang: error ist der zweite Zettel. Die Liste ist zu Ende, die Schleife hört auf.',
      'Jetzt du: leer, x, xy, Xy.',
    ];
    let step = -1;

    const say = (text, kind = '') => {
      note.className = `p2-hinweis sim-note ${kind}`;
      note.textContent = text;
    };
    const render = () => {
      const errors = regeln.filter((r) => r.fails(input.value));
      const aktiv = step === 2 || step === 3 ? step - 2 : -1;
      const geschrieben = step < 2 ? 0 : step === 2 ? 1 : errors.length;
      liste.innerHTML = step === 0
        ? '?'
        : errors.map((r, i) => `<div class="zettel${i === aktiv ? ' lit' : ''}"><b>kind</b><span>'${r.kind}'</span><b>message</b><span>'${r.message}'</span></div>`).join('') || '[ ]';
      seite.innerHTML = step === 0
        ? '?'
        : errors.slice(0, geschrieben).map((r, i) => `<div class="wb-errors${i === aktiv ? ' lit' : ''}">${r.message}</div>`).join('');
      button.disabled = step < 4 || errors.length > 0;

      const lit = aktiv >= 0 ? [errors[aktiv].key, 'for'] : step === 1 || step === 4 ? errors.map((r) => r.key) : [];
      root.querySelectorAll('pre [data-k]').forEach((el) => el.classList.toggle('lit', lit.includes(el.dataset.k)));
      return errors.length;
    };
    const setStep = (next) => {
      if (next === step) return;
      step = next;
      input.value = step === 0 ? '' : 'x';
      input.disabled = step < 4;
      render();
      say(hinweise[step]);
    };

    input.addEventListener('input', () => {
      const anzahl = render();
      if (anzahl === 0) say('Kein Zettel: Die Schleife schreibt nichts, der Button ist frei.', 'sim-note-ok');
      else if (anzahl === 1) say('Ein Zettel, ein Durchgang. Der Button ist gesperrt.', 'sim-note-warnung');
      else say(`${anzahl} Zettel, ${anzahl} Durchgänge. Der Button ist gesperrt.`, 'sim-note-warnung');
    });
    tastenImFeld(input);

    const sync = () => setStep(slide.querySelectorAll('.p11-schritt.visible').length);
    ['ready', 'slidechanged', 'fragmentshown', 'fragmenthidden'].forEach((name) => Reveal.on(name, sync));
    sync();
  },
};

/** Folie 2: erst vermuten (Feld gesperrt), dann tippen und dem Modell zusehen. */
const Vorhersage = {
  mount(id) {
    const root = document.getElementById(id);
    if (!root) return;
    const slide = root.closest('section');
    const input = root.querySelector('input');
    const button = root.querySelector('.wb-submit');
    const out = (name) => root.querySelector(`[data-out="${name}"]`);
    const note = root.querySelector('.p2-hinweis');
    const unlock = slide.querySelector('.p2-frei');
    const history = [];
    let open = false;
    let timer = 0;

    const say = (text, kind = '') => {
      note.className = `p2-hinweis sim-note ${kind}`;
      note.textContent = text;
    };
    const flash = () => {
      const lit = root.querySelectorAll('[data-k]');
      lit.forEach((el) => el.classList.add('lit'));
      clearTimeout(timer);
      timer = setTimeout(() => lit.forEach((el) => el.classList.remove('lit')), STEP_MS);
    };
    const render = () => {
      out('title').textContent = fmt(input.value);
      out('verlauf').textContent = history.slice(-6).map(fmt).join(' → ');
    };
    const setOpen = (next) => {
      if (next === open) return;
      open = next;
      input.disabled = !open;
      button.disabled = !open;
      if (!open) {
        input.value = '';
        history.length = 0;
        root.querySelectorAll('.lit').forEach((el) => el.classList.remove('lit'));
      }
      say(open ? 'Jetzt ausprobieren: Ins Feld klicken und „Dune“ tippen.' : 'Erst vermuten: A, B oder C?');
      render();
    };

    input.addEventListener('input', () => {
      history.push(input.value);
      render();
      flash();
      say('Mit diesem Zeichen hat sich model() schon geändert.', 'sim-note-ok');
    });
    input.addEventListener('blur', () => {
      if (history.length) say('Feld verlassen: Im Modell ändert sich nichts, der Text war schon da.', 'sim-note-ok');
    });
    button.addEventListener('click', () => say('Klick auf „Anlegen“: Im Modell ändert sich nichts, der Text war schon da.', 'sim-note-ok'));
    tastenImFeld(input);

    const sync = () => setOpen(unlock.classList.contains('visible'));
    ['ready', 'slidechanged', 'fragmentshown', 'fragmenthidden'].forEach((name) => Reveal.on(name, sync));
    sync();
    render();
  },
};

const Simulationen = {
  init() {
    Vorhersage.mount('p2');
    Leerfeld.mount('p8');
    Zettelliste.mount('p11');

    // Werkbank 1: zwei Richtungen
    Werkbank.mount('wb2', {
      fields: [{ name: 'title', type: 'text', label: 'Titel', placeholder: 'Hier den Titel der Serie eingeben' }],
      controls: ['set'],
      intro: 'Tippe etwas, oder drücke den Knopf: Der Code ändert das Modell, und das Feld folgt.',
    });
    // Werkbank 2: eigene Regel mit shows()
    Werkbank.mount('wb4', {
      fields: [{ name: 'title', type: 'text', label: 'Titel', placeholder: 'Hier den Titel der Serie eingeben', rules: ['required', 'taken'] }],
      shows: ['Dark', 'Dune'],
      errorsInTemplate: true,
      button: true,
      controls: ['addShow'],
      intro: 'Es gibt „Dark“ und „Dune“. Tippe „dark“. Dann tippe „lost“ und drücke den Knopf.',
    });
    // Werkbank 3: mehrere Felder
    Werkbank.mount('wb5', {
      fields: [
        { name: 'title', type: 'text', label: 'Titel', placeholder: 'Titel der Serie', rules: ['required', 'taken'] },
        { name: 'year', type: 'number', label: 'Startjahr', placeholder: 'z. B. 2016', initial: null, rules: ['min', 'max'] },
        { name: 'genre', type: 'select', label: 'Genre', options: ['drama', 'komödie', 'doku'], initial: 'drama' },
      ],
      shows: ['Dark', 'Dune'],
      compact: true,
      errorsInTemplate: true,
      button: true,
      controls: [],
      intro: 'Drei Felder, ein Modell. Trage das Jahr 1900 ein, dann „dark“ als Titel.',
    });
  },
};

window.Werkbank = Werkbank;
window.Simulationen = Simulationen;
