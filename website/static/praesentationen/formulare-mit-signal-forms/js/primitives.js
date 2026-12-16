/* eslint-env browser */
/* global Reveal, mermaid, CodeMirror */

const Presentation = {
  init() {
    this.initTimers();
    this.initConcepTests();
    this.initPresenterHelpers();
    this.initMermaid();
    this.initCodeBlocks();
    this.initTraceSteps();
    this.initPredictFields();
    this.initFragmentToggles();
  },

  // --- Fragment schaltet eine Klasse an einem anderen Element (z. B. Rahmen am Board) ---
  initFragmentToggles() {
    const apply = (fragment, on) => {
      const selector = fragment.dataset.toggleTarget;
      const className = fragment.dataset.toggleClass;
      if (!selector || !className) return;
      document.querySelectorAll(selector).forEach((target) => target.classList.toggle(className, on));
    };
    Reveal.on('fragmentshown', (event) => apply(event.fragment, true));
    Reveal.on('fragmenthidden', (event) => apply(event.fragment, false));
  },

  // --- Timer für Arbeitsauftrag-Slides ---
  initTimers() {
    Reveal.on('slidechanged', (event) => {
      const slide = event.currentSlide;
      const timerEl = slide.querySelector('.timer[data-duration]');
      if (!timerEl) return;
      const duration = parseInt(timerEl.dataset.duration, 10);
      this.startTimer(timerEl, duration);
    });
  },

  startTimer(el, seconds) {
    const endTime = Date.now() + seconds * 1000;
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
      const m = Math.floor(remaining / 60);
      const s = remaining % 60;
      el.textContent = `${m}:${s.toString().padStart(2, '0')}`;
      if (remaining > 0) {
        setTimeout(tick, 250);
      } else {
        el.classList.add('timer-done');
        el.textContent = '0:00';
      }
    };
    tick();
  },

  // --- ConcepTest — Auflösung via Fragment (reveal.js-nativ) ---
  initConcepTests() {},

  // --- Presenter-Helfer: Taste 'T' startet Timer neu ---
  initPresenterHelpers() {
    document.addEventListener('keydown', (e) => {
      if (e.key === 't' && !e.ctrlKey && !e.metaKey) {
        const slide = Reveal.getCurrentSlide();
        const timerEl = slide?.querySelector('.timer[data-duration]');
        if (timerEl) {
          const duration = parseInt(timerEl.dataset.duration, 10);
          this.startTimer(timerEl, duration);
        }
      }
    });
  },

  // --- Mermaid: Diagramme beim Slide-Wechsel rendern ---
  initMermaid() {
    if (!window.mermaid) return;
    // Erst rendern, wenn die Schrift geladen ist: Mermaid misst die Textbreite, und mit einer anderen Ersatzschrift werden die Kästen zu schmal.
    const fontsLoaded = Promise.all([
      document.fonts.load('400 18px "Source Sans Pro"'),
      document.fonts.load('600 18px "Source Sans Pro"'),
    ]).then(() => document.fonts.ready).catch(() => undefined);
    const renderNode = (node) => {
      node.setAttribute('data-rendered', 'true');
      fontsLoaded.then(() => mermaid.run({ nodes: [node] })).catch((err) => {
        console.error('Mermaid render failed:', err);
      });
    };
    Reveal.on('slidechanged', (event) => {
      event.currentSlide.querySelectorAll('.mermaid:not([data-rendered])').forEach(renderNode);
    });
    // Auch für erste Slide beim Load
    document.querySelectorAll('.mermaid:not([data-rendered])').forEach((node) => {
      if (node.closest('.present')) renderNode(node);
    });
  },

  // --- CodeMirror: Code-Blöcke initialisieren ---
  initCodeBlocks() {
    if (!window.CodeMirror) {
      console.warn('CodeMirror not loaded, falling back to <pre><code>');
      return;
    }
    document.querySelectorAll('.codeblock[data-lang]').forEach((node) => {
      const lang = node.dataset.lang;
      const editable = node.dataset.editable === 'true';
      const code = node.textContent.trim();
      node.textContent = '';
      const ta = document.createElement('textarea');
      ta.value = code;
      node.appendChild(ta);
      const editor = CodeMirror.fromTextArea(ta, {
        mode: this.codeMirrorMode(lang),
        lineNumbers: true,
        readOnly: !editable,
        theme: 'default',
        viewportMargin: Infinity,
      });
      this.editors.push(editor);
    });
    // Editoren in noch versteckten Folien haben keine Größe. Beim Anzeigen neu zeichnen.
    const refresh = () => {
      const slide = Reveal.getCurrentSlide();
      this.editors.forEach((editor) => {
        if (!slide || slide.contains(editor.getWrapperElement())) editor.refresh();
      });
    };
    Reveal.on('slidechanged', refresh);
    Reveal.on('fragmentshown', refresh);
    Reveal.on('ready', refresh);
  },

  editors: [],

  codeMirrorMode(lang) {
    const map = {
      python: 'python',
      java: 'text/x-java',
      javascript: 'javascript',
      js: 'javascript',
      typescript: 'text/typescript',
      ts: 'text/typescript',
      sql: 'sql',
      html: 'htmlmixed',
      css: 'css',
      xml: 'xml',
    };
    return map[lang] || 'text/plain';
  },

  // --- TraceSlide: Step-Highlighting via Reveal-Fragments ---
  initTraceSteps() {
    const mark = (slide, stepIdx) => {
      slide.querySelectorAll('.highlight-step').forEach((el) => {
        el.classList.toggle('active', parseInt(el.dataset.stepIndex, 10) === stepIdx);
      });
    };
    Reveal.on('fragmentshown', (event) => {
      const slide = event.fragment.closest('section');
      if (!slide?.classList.contains('slide-trace')) return;
      mark(slide, parseInt(event.fragment.dataset.stepIndex, 10));
    });
    // Beim Zurückblättern wieder den zuletzt gezeigten Schritt markieren
    Reveal.on('fragmenthidden', (event) => {
      const slide = event.fragment.closest('section');
      if (!slide?.classList.contains('slide-trace')) return;
      const shown = Array.from(slide.querySelectorAll('li.fragment.visible'));
      const last = shown.length ? parseInt(shown[shown.length - 1].dataset.stepIndex, 10) : 0;
      mark(slide, last);
    });
  },

  // --- PredictSlide: Eingabefeld-Verhalten (Focus via Taste 'F') ---
  initPredictFields() {
    document.addEventListener('keydown', (e) => {
      const slide = Reveal.getCurrentSlide();
      if (!slide?.classList.contains('slide-predict')) return;
      const field = slide.querySelector('.prediction-field[contenteditable]');
      if (e.key === 'f' && !e.ctrlKey && !e.metaKey && field) {
        field.focus();
      }
    });
  },
};

window.Presentation = Presentation;
