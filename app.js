(() => {
  "use strict";

  /* ------------------------------------------------------------------ *
   *  Théorie
   * ------------------------------------------------------------------ */
  const LETTERS = ["Do", "Ré", "Mi", "Fa", "Sol", "La", "Si"];
  const NATURAL_PC = [0, 2, 4, 5, 7, 9, 11];
  const ACC = { "-2": "♭♭", "-1": "♭", "0": "", "1": "♯", "2": "♯♯" };

  // Orthographe des 12 notes de départ (lettre + altération)
  const ROOTS = [
    { pc: 0, l: 0, a: 0 },  { pc: 1, l: 1, a: -1 }, { pc: 2, l: 1, a: 0 },
    { pc: 3, l: 2, a: -1 }, { pc: 4, l: 2, a: 0 },  { pc: 5, l: 3, a: 0 },
    { pc: 6, l: 3, a: 1 },  { pc: 7, l: 4, a: 0 },  { pc: 8, l: 5, a: -1 },
    { pc: 9, l: 5, a: 0 },  { pc: 10, l: 6, a: -1 }, { pc: 11, l: 6, a: 0 },
  ];

  // Noms affichés sur les boutons / touches (par classe de hauteur)
  const PC_LABEL = [
    ["Do"], ["Do♯", "Ré♭"], ["Ré"], ["Ré♯", "Mi♭"], ["Mi"], ["Fa"],
    ["Fa♯", "Sol♭"], ["Sol"], ["Sol♯", "La♭"], ["La"], ["La♯", "Si♭"], ["Si"],
  ];
  const IS_BLACK = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0].map(Boolean);

  const INTERVALS = [
    { id: "2m", name: "seconde mineure",  short: "2de min",  num: 2, semis: 1 },
    { id: "2M", name: "seconde majeure",  short: "2de maj",  num: 2, semis: 2 },
    { id: "3m", name: "tierce mineure",   short: "3ce min",  num: 3, semis: 3 },
    { id: "3M", name: "tierce majeure",   short: "3ce maj",  num: 3, semis: 4 },
    { id: "4d", name: "quarte diminuée",  short: "4te dim",  num: 4, semis: 4 },
    { id: "4J", name: "quarte juste",     short: "4te juste", num: 4, semis: 5, juste: true },
    { id: "4A", name: "quarte augmentée", short: "4te aug",  num: 4, semis: 6 },
    { id: "5d", name: "quinte diminuée",  short: "5te dim",  num: 5, semis: 6 },
    { id: "5J", name: "quinte juste",     short: "5te juste", num: 5, semis: 7, juste: true },
    { id: "5A", name: "quinte augmentée", short: "5te aug",  num: 5, semis: 8 },
    { id: "6m", name: "sixte mineure",    short: "6te min",  num: 6, semis: 8 },
    { id: "6M", name: "sixte majeure",    short: "6te maj",  num: 6, semis: 9 },
    { id: "7m", name: "septième mineure", short: "7e min",   num: 7, semis: 10 },
    { id: "7M", name: "septième majeure", short: "7e maj",   num: 7, semis: 11 },
  ];
  const IV = Object.fromEntries(INTERVALS.map(i => [i.id, i]));
  const IV_7D = { id: "7d", name: "septième diminuée", short: "7e dim", num: 7, semis: 9 };

  // Accords : intervalles comptés depuis la fondamentale
  const CHORDS = [
    { id: "M",    name: "majeur",                 short: "Majeur",          sym: "",       steps: [IV["3M"], IV["5J"]], group: "triad" },
    { id: "m",    name: "mineur",                 short: "Mineur",          sym: "m",      steps: [IV["3m"], IV["5J"]], group: "triad" },
    { id: "dim",  name: "diminué",                short: "Diminué",         sym: "°",      steps: [IV["3m"], IV["5d"]], group: "triad" },
    { id: "aug",  name: "augmenté",               short: "Augmenté",        sym: "+",      steps: [IV["3M"], IV["5A"]], group: "triad" },
    { id: "7",    name: "septième de dominante",  short: "7 de dominante",  sym: "7",      steps: [IV["3M"], IV["5J"], IV["7m"]] },
    { id: "maj7", name: "septième majeure",       short: "7 majeure",       sym: "maj7",   steps: [IV["3M"], IV["5J"], IV["7M"]] },
    { id: "m7",   name: "mineur septième",        short: "Mineur 7",        sym: "m7",     steps: [IV["3m"], IV["5J"], IV["7m"]] },
    { id: "m7b5", name: "demi-diminué",           short: "Demi-diminué",    sym: "m7♭5",   steps: [IV["3m"], IV["5d"], IV["7m"]] },
    { id: "dim7", name: "septième diminuée",      short: "7 diminuée",      sym: "°7",     steps: [IV["3m"], IV["5d"], IV_7D] },
    { id: "sus2", name: "sus2",                   short: "Sus2",            sym: "sus2",   steps: [IV["2M"], IV["5J"]], group: "other" },
    { id: "sus4", name: "sus4",                   short: "Sus4",            sym: "sus4",   steps: [IV["4J"], IV["5J"]], group: "other" },
    { id: "6",    name: "sixte",                  short: "Sixte (6)",       sym: "6",      steps: [IV["3M"], IV["5J"], IV["6M"]], group: "other" },
  ];
  CHORDS.forEach(c => { if (!c.group) c.group = "seventh"; c.rel = [0, ...c.steps.map(st => st.semis)]; });
  const NEW_CHORDS = ["sus2", "sus4", "6"]; // ajoutés après coup : activés aussi pour ceux qui avaient déjà des réglages

  // Positions : quelle note de l'accord est à la basse
  const INVS = [
    { id: "i0", name: "position fondamentale", short: "Fondamentale",     bass: "la fondamentale à la basse", hint: "la fondamentale à la basse" },
    { id: "i1", name: "1er renversement",      short: "1er renversement", bass: "la tierce à la basse",    hint: "2e note à la basse (tierce, ou 2de / 4te des sus)" },
    { id: "i2", name: "2e renversement",       short: "2e renversement",  bass: "la quinte à la basse",    hint: "la quinte à la basse" },
    { id: "i3", name: "3e renversement",       short: "3e renversement",  bass: "la septième à la basse",  hint: "4e note à la basse (7e, ou 6te)" },
  ];

  // quelle note est à la basse, pour cet accord : « la tierce », « la quarte », « la sixte »…
  const bassOf = (ch, inv) => inv === 0 ? "la fondamentale à la basse" : `la ${ch.steps[inv - 1].name.split(" ")[0]} à la basse`;
  // ensemble de notes + basse pour un accord, une fondamentale et une position
  function shape(ch, rootPc, inv) {
    const pcs = ch.rel.map(x => (rootPc + x) % 12);
    return { bass: pcs[inv], set: [...pcs].sort((a, b) => a - b).join(",") };
  }
  // (accord, position) donne-t-il exactement ces notes avec cette basse, sur une fondamentale quelconque ?
  function sameSound(ch, inv, target) {
    if (inv >= ch.rel.length) return false;
    const root = ((target.bass - ch.rel[inv]) % 12 + 12) % 12;
    const sh = shape(ch, root, inv);
    return sh.bass === target.bass && sh.set === target.set;
  }

  const spell = (l, a) => LETTERS[l] + ACC[a];
  // les altérations passent par une police de symboles (la police du site ne les a pas)
  const fmt = name => String(name).replace(/[♯♭]+/g, m => `<span class="acc">${m}</span>`);

  // dir = 1 (montant) ou -1 (descendant)
  function spellInterval(root, iv, dir = 1) {
    const letter = ((root.l + dir * (iv.num - 1)) % 7 + 7) % 7;
    const pc = ((root.pc + dir * iv.semis) % 12 + 12) % 12;
    let acc = pc - NATURAL_PC[letter];
    acc = ((acc + 6) % 12 + 12) % 12 - 6; // ramène dans [-6, 5]
    return { pc, name: spell(letter, acc) };
  }

  function tonesText(semis) {
    const t = Math.floor(semis / 2);
    const half = semis % 2 === 1;
    if (t === 0) return "un demi-ton";
    return `${t} ton${t > 1 ? "s" : ""}${half ? " et demi" : ""}`;
  }
  // « Do mineur », « Fa♯ demi-diminué »…
  const chordName = (rootName, ch) => `${rootName} ${ch.name}`;
  const chordSym = (rootName, ch) => rootName + (/^(maj|sus)/.test(ch.sym) ? " " : "") + ch.sym;

  /* ------------------------------------------------------------------ *
   *  Stockage (facultatif)
   * ------------------------------------------------------------------ */
  const store = {
    get(k, d) { try { const v = localStorage.getItem("musickyk:" + k) ?? localStorage.getItem("kyk:" + k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem("musickyk:" + k, JSON.stringify(v)); } catch { /* ignore */ } },
  };

  // Les données du navigateur sont partagées par tous les sites *.github.io du même compte :
  // on ne leur fait pas confiance et on ne garde que des valeurs connues.
  const IV_IDS = INTERVALS.map(i => i.id);
  const CH_IDS = CHORDS.map(c => c.id);
  const INV_IDS = INVS.map(i => i.id);
  const MODE_IDS = ["note", "name", "ear"];
  const BUCKETS = [...MODE_IDS, ...MODE_IDS.map(m => "ch-" + m)];
  function loadSettings() {
    const raw = store.get("settings", {});
    const s = { topic: "iv", intervals: IV_IDS.slice(), chords: CH_IDS.slice(), roots: ROOTS.map(r => r.pc), sound: true, auto: false, mode: "note", dir: "up", focus: false, inv: false };
    if (!raw || typeof raw !== "object") return s;
    if (Array.isArray(raw.intervals)) s.intervals = IV_IDS.filter(id => raw.intervals.includes(id));
    if (Array.isArray(raw.chords)) {
      const want = raw.chv >= 2 ? raw.chords : raw.chords.concat(NEW_CHORDS);
      s.chords = CH_IDS.filter(id => want.includes(id));
    }
    s.chv = 2;
    if (Array.isArray(raw.roots)) s.roots = ROOTS.map(r => r.pc).filter(pc => raw.roots.includes(pc));
    if (typeof raw.sound === "boolean") s.sound = raw.sound;
    if (typeof raw.auto === "boolean") s.auto = raw.auto;
    if (typeof raw.focus === "boolean") s.focus = raw.focus;
    if (typeof raw.inv === "boolean") s.inv = raw.inv;
    if (MODE_IDS.includes(raw.mode)) s.mode = raw.mode;
    if (["up", "down", "both"].includes(raw.dir)) s.dir = raw.dir;
    if (["iv", "ch"].includes(raw.topic)) s.topic = raw.topic;
    return s;
  }
  const RECENT = 20;
  function emptyBuckets() { return Object.fromEntries(BUCKETS.map(b => [b, {}])); }
  function loadStats() {
    const raw = store.get("stats", {});
    const n = v => (Number.isSafeInteger(v) && v >= 0 ? v : 0);
    const s = { score: n(raw && raw.score), total: n(raw && raw.total), streak: n(raw && raw.streak), best: n(raw && raw.best), byMode: emptyBuckets() };
    if (s.score > s.total) s.score = s.total;
    // détail par mode et par élément : { n, ok, last: [1,0,1…] (20 dernières réponses) }
    const bm = raw && raw.byMode;
    BUCKETS.forEach(bk => {
      const src = bm && typeof bm === "object" ? bm[bk] : null;
      if (!src || typeof src !== "object") return;
      (bk.startsWith("ch-") ? [...CH_IDS, ...INV_IDS] : IV_IDS).forEach(id => {
        const e = src[id];
        if (!e || typeof e !== "object") return;
        const last = Array.isArray(e.last) ? e.last.filter(x => x === 0 || x === 1).slice(-RECENT) : [];
        const tot = n(e.n), ok = Math.min(n(e.ok), tot);
        if (tot) s.byMode[bk][id] = { n: tot, ok, last };
      });
    });
    return s;
  }
  const settings = loadSettings();
  const stats = loadStats();
  const isCh = () => settings.topic === "ch";
  const bucket = () => (isCh() ? "ch-" : "") + settings.mode;

  /* ------------------------------------------------------------------ *
   *  Audio (petit synthé type piano)
   * ------------------------------------------------------------------ */
  let ctx = null;
  function audio() {
    // les navigateurs refusent le son avant une première interaction de l'utilisateur
    if (!ctx && navigator.userActivation && !navigator.userActivation.hasBeenActive) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  function playNote(midi, delay = 0, dur = 1.6, vel = 0.32) {
    if (!settings.sound) return;
    const ac = audio(); if (!ac) return;
    const t = ac.currentTime + delay;
    const f = 440 * Math.pow(2, (midi - 69) / 12);
    const out = ac.createGain();
    const lp = ac.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.setValueAtTime(f * 6, t); lp.frequency.exponentialRampToValueAtTime(f * 1.5, t + dur);
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(vel, t + 0.008);
    out.gain.exponentialRampToValueAtTime(vel * 0.35, t + 0.25);
    out.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    lp.connect(out).connect(ac.destination);
    [[1, "triangle", 1], [2, "sine", 0.35], [3, "sine", 0.12], [4.01, "sine", 0.05]].forEach(([mult, type, g]) => {
      const o = ac.createOscillator(); const og = ac.createGain();
      o.type = type; o.frequency.value = f * mult; og.gain.value = g;
      o.connect(og).connect(lp); o.start(t); o.stop(t + dur + 0.05);
    });
  }

  /* ------------------------------------------------------------------ *
   *  DOM
   * ------------------------------------------------------------------ */
  const $ = s => document.querySelector(s);
  const els = {
    question: $("#question"), eyebrow: $("#q-eyebrow"), feedback: $("#feedback"),
    next: $("#btn-next"), listen: $("#btn-listen"), check: $("#btn-check"), piano: $("#piano"), semis: $("#semis"),
    answers: $("#answers"), answersIv: $("#answers-iv"), listenLabel: $("#listen-label"),
    chipsIv: $("#chips-intervals"), chipsCh: $("#chips-chords"), chipsRoots: $("#chips-roots"),
    setIv: $("#set-intervals"), setCh: $("#set-chords"), dirs: $("#dir-row"), invRow: $("#inv-row"),
    summary: $("#settings-summary"), weakList: $("#weak-list"), weakSummary: $("#weak-summary"), weakMode: $("#weak-mode"),
    focus: $("#opt-focus"), cheat: $("#cheat"), cheatTitle: $("#cheat-title"), sound: $("#opt-sound"), auto: $("#opt-auto"),
    score: $("#stat-score"), acc: $("#stat-acc"), streak: $("#stat-streak"),
  };

  // Piano : 2 octaves, Do4 (60) → Si5 (83)
  const LOW = 60, HIGH = 83;
  const keyEls = new Map();
  (function buildPiano() {
    const inner = document.createElement("div");
    inner.className = "keys";
    const whites = [];
    for (let m = LOW; m <= HIGH; m++) if (!IS_BLACK[m % 12]) whites.push(m);
    const ww = 100 / whites.length;
    let wi = 0;
    for (let m = LOW; m <= HIGH; m++) {
      const pc = m % 12;
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.midi = m;
      b.setAttribute("aria-label", PC_LABEL[pc].join(" / "));
      const name = document.createElement("span");
      name.className = "kname";
      b.appendChild(name);
      if (IS_BLACK[pc]) {
        b.className = "key black";
        const bw = ww * 0.6;
        b.style.left = `calc(${wi * ww}% - ${bw / 2}%)`;
        b.style.width = `${bw}%`;
      } else {
        b.className = "key white" + (pc === 0 ? " c" : "");
        wi++;
        if (m === HIGH) b.classList.add("last");
      }
      keyEls.set(m, b);
      inner.appendChild(b);
    }
    els.piano.appendChild(inner);
    resetKeyNames();
  })();

  function resetKeyNames() {
    keyEls.forEach((k, m) => {
      k.querySelector(".kname").textContent = m % 12 === 0 ? "Do" : "";
    });
  }

  // Boutons de réponse (notes)
  const ansEls = [];
  for (let pc = 0; pc < 12; pc++) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "ans" + (IS_BLACK[pc] ? " blackish" : "");
    b.dataset.pc = pc;
    b.innerHTML = `<span>${fmt(PC_LABEL[pc][0])}</span>` + (PC_LABEL[pc][1] ? `<small>${fmt(PC_LABEL[pc][1])}</small>` : "");
    b.addEventListener("click", () => notePressed(pc, null));
    ansEls.push(b);
    els.answers.appendChild(b);
  }

  // Aide-mémoire
  function renderCheat() {
    if (isCh()) {
      els.cheatTitle.textContent = "Formules";
      els.cheat.innerHTML = "<tbody>" + CHORDS.map(ch =>
        `<tr><td>${cap(ch.name)}</td><td class="f">${ch.steps.map(s => s.short).join(" · ")}</td></tr>`).join("")
        + INVS.map(v => `<tr><td>${cap(v.name)}</td><td class="f">${v.hint}</td></tr>`).join("") + "</tbody>";
    } else {
      els.cheatTitle.textContent = "Demi-tons";
      els.cheat.innerHTML = "<tbody>" + INTERVALS.map(iv =>
        `<tr><td>${cap(iv.name)}</td><td>${iv.semis}</td></tr>`).join("") + "</tbody>";
    }
  }

  /* ------------------------------------------------------------------ *
   *  Réglages
   * ------------------------------------------------------------------ */
  function chip(label, pressed, onToggle) {
    const c = document.createElement("button");
    c.type = "button"; c.className = "chip"; c.textContent = label;
    c.setAttribute("aria-pressed", String(pressed));
    c.addEventListener("click", () => {
      const now = c.getAttribute("aria-pressed") !== "true";
      c.setAttribute("aria-pressed", String(now));
      onToggle(now);
    });
    return c;
  }
  function renderChips() {
    els.chipsIv.innerHTML = ""; els.chipsCh.innerHTML = ""; els.chipsRoots.innerHTML = "";
    INTERVALS.forEach(iv => els.chipsIv.appendChild(chip(cap(iv.name), settings.intervals.includes(iv.id), on => {
      settings.intervals = on ? [...settings.intervals, iv.id] : settings.intervals.filter(x => x !== iv.id);
      saveSettings();
    })));
    CHORDS.forEach(ch => els.chipsCh.appendChild(chip(cap(ch.name), settings.chords.includes(ch.id), on => {
      settings.chords = on ? [...settings.chords, ch.id] : settings.chords.filter(x => x !== ch.id);
      saveSettings();
    })));
    ROOTS.forEach(r => els.chipsRoots.appendChild(chip(spell(r.l, r.a), settings.roots.includes(r.pc), on => {
      settings.roots = on ? [...settings.roots, r.pc] : settings.roots.filter(x => x !== r.pc);
      saveSettings();
    })));
  }
  const plural = (n, w) => `${n} ${w}${n > 1 ? "s" : ""}`;
  function saveSettings() {
    store.set("settings", settings);
    const what = isCh() ? plural(settings.chords.length, "accord") : plural(settings.intervals.length, "intervalle");
    els.summary.textContent = `${what} · ${plural(settings.roots.length, "note")}`;
  }
  document.querySelectorAll("[data-preset]").forEach(b => b.addEventListener("click", () => {
    const p = b.dataset.preset;
    settings.intervals = p === "all" ? INTERVALS.map(i => i.id) : p === "asked" ? INTERVALS.filter(i => !i.juste).map(i => i.id) : [];
    renderChips(); saveSettings();
  }));
  document.querySelectorAll("[data-chords]").forEach(b => b.addEventListener("click", () => {
    const p = b.dataset.chords;
    settings.chords = p === "all" ? CH_IDS.slice() : CHORDS.filter(c => c.group === { triads: "triad", sevenths: "seventh", other: "other" }[p]).map(c => c.id);
    renderChips(); saveSettings();
  }));
  document.querySelectorAll("[data-roots]").forEach(b => b.addEventListener("click", () => {
    settings.roots = b.dataset.roots === "all" ? ROOTS.map(r => r.pc) : ROOTS.filter(r => r.a === 0).map(r => r.pc);
    renderChips(); saveSettings();
  }));
  els.sound.checked = settings.sound;
  els.auto.checked = settings.auto;
  els.sound.addEventListener("change", () => { settings.sound = els.sound.checked; saveSettings(); });
  els.auto.addEventListener("change", () => { settings.auto = els.auto.checked; saveSettings(); });
  els.focus.checked = settings.focus;
  els.focus.addEventListener("change", () => { settings.focus = els.focus.checked; saveSettings(); });
  $("#btn-reset").addEventListener("click", () => {
    Object.assign(stats, { score: 0, total: 0, streak: 0, best: 0, byMode: emptyBuckets() });
    store.set("stats", stats); renderStats(); renderWeak();
  });

  /* ------------------------------------------------------------------ *
   *  Thèmes et modes
   * ------------------------------------------------------------------ */
  const MODES = {
    iv: {
      note: { label: "Trouver la note", listen: "Écouter", hint: "Réponds avec les cases ou directement sur le clavier." },
      name: { label: "Nommer l’intervalle", listen: "Écouter", hint: "" },
      ear:  { label: "À l’oreille", listen: "Réécouter", hint: "" },
    },
    ch: {
      note: { label: "Construire l’accord", listen: "Écouter", hint: "Choisis les notes (cases ou clavier), puis valide." },
      name: { label: "Nommer l’accord", listen: "Écouter", hint: "" },
      ear:  { label: "À l’oreille", listen: "Réécouter", hint: "" },
    },
  };
  const modeInfo = () => MODES[settings.topic][settings.mode];
  const modeBtns = document.querySelectorAll("[data-mode]");
  const topicBtns = document.querySelectorAll("[data-topic]");
  function renderModes() {
    topicBtns.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.topic === settings.topic)));
    modeBtns.forEach((b, i) => {
      b.setAttribute("aria-pressed", String(b.dataset.mode === settings.mode));
      b.innerHTML = `<span class="n">${i + 1}</span>${MODES[settings.topic][b.dataset.mode].label}`;
    });
    els.listenLabel.textContent = modeInfo().listen;
    els.answers.hidden = settings.mode !== "note";
    els.answersIv.hidden = settings.mode === "note";
    syncButtons();
    els.dirs.hidden = isCh();
    els.invRow.hidden = !isCh();
    invBtns.forEach(b => b.setAttribute("aria-pressed", String((b.dataset.inv === "1") === settings.inv)));
    MODES.ch.note.hint = settings.inv ? "Commence par la note la plus grave (la basse), puis les autres. Ensuite, valide." : "Choisis les notes (cases ou clavier), puis valide.";
    els.setIv.hidden = isCh();
    els.setCh.hidden = !isCh();
    renderCheat();
  }
  // « Valider » sert à construire un accord, et à donner accord + position quand les renversements sont actifs
  const needsCheck = () => isCh() && (settings.mode === "note" || settings.inv);
  function syncButtons() {
    els.check.hidden = !needsCheck() || answered;
    els.next.hidden = needsCheck() && !answered;
  }
  const invBtns = document.querySelectorAll("[data-inv]");
  invBtns.forEach(b => b.addEventListener("click", () => {
    const on = b.dataset.inv === "1";
    if (settings.inv === on) return;
    settings.inv = on; restart();
  }));
  const dirBtns = document.querySelectorAll("[data-dir]");
  function renderDirs() { dirBtns.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.dir === settings.dir))); }
  dirBtns.forEach(b => b.addEventListener("click", () => {
    if (settings.dir === b.dataset.dir) return;
    settings.dir = b.dataset.dir; saveSettings(); renderDirs();
    newQuestion();
  }));
  function restart() { saveSettings(); renderModes(); renderWeak(); current = null; qNum = 0; newQuestion(); }
  modeBtns.forEach(b => b.addEventListener("click", () => {
    if (settings.mode === b.dataset.mode) return;
    settings.mode = b.dataset.mode; restart();
  }));
  topicBtns.forEach(b => b.addEventListener("click", () => {
    if (settings.topic === b.dataset.topic) return;
    settings.topic = b.dataset.topic; restart();
  }));

  /* ------------------------------------------------------------------ *
   *  Quiz
   * ------------------------------------------------------------------ */
  let current = null;
  let answered = false;
  let qNum = 0;
  let autoTimer = null;
  let optBtns = [];
  let picked = [];          // notes choisies, dans l'ordre (mode « construire l'accord »)
  let sel = { type: null, inv: null };  // choix en cours (nommer / oreille avec renversements)

  const deOf = name => /^[AEIOUYÉ]/i.test(name) ? "d’" : "de ";

  // Intervalle : mélodique puis harmonique. Accord : arpège puis plaqué.
  function playCurrent(delay = 0.05, animate = true) {
    const notes = (current.voiced || current.notes).map(n => n.midi);
    const step = isCh() ? 0.32 : 0.55;
    notes.forEach((m, i) => {
      playNote(m, delay + i * step, 1.1);
      if (animate) setTimeout(() => pulse(m), (delay + i * step) * 1000);
    });
    const t = delay + notes.length * step + 0.1;
    notes.forEach(m => playNote(m, t, 1.9, isCh() ? 0.2 : 0.24));
  }

  function makeBtn(o, onClick, parent) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "ans";
    b.innerHTML = `<span>${fmt(o.label)}</span>` + (o.sub ? `<small>${o.sub}</small>` : "");
    b.addEventListener("click", () => onClick(o, b));
    b._opt = o;
    parent.appendChild(b);
    return b;
  }
  function buildOptionButtons(items) {
    els.answersIv.innerHTML = "";
    els.answersIv.className = "answer-grid iv-grid";
    let options;
    if (isCh()) {
      options = items.map(ch => ({ ch, label: ch.short, sub: ch.steps.map(s => s.short).join(" · "), test: x => x.id === ch.id }));
    } else if (settings.mode === "ear") {
      // même nombre de demi-tons = même son : un seul bouton
      const bySemis = new Map();
      items.forEach(iv => { if (!bySemis.has(iv.semis)) bySemis.set(iv.semis, []); bySemis.get(iv.semis).push(iv); });
      options = [...bySemis.entries()].sort((a, b) => a[0] - b[0]).map(([semis, list]) => ({
        label: list.length > 1 ? list.map(i => cap(i.short)).join(" / ") : cap(list[0].name),
        sub: list.length > 1 ? "même son" : `${semis} demi-ton${semis > 1 ? "s" : ""}`,
        test: iv => iv.semis === semis,
      }));
    } else {
      options = items.map(iv => ({ label: cap(iv.name), sub: "", test: x => x.id === iv.id }));
    }
    // en « nommer l'accord » la formule donnerait la réponse : on ne l'affiche qu'à l'oreille
    if (isCh() && settings.mode === "name") options.forEach(o => { o.sub = ""; });
    invOptBtns = [];
    if (isCh() && settings.inv) {
      // deux questions : quel accord, et dans quelle position
      els.answersIv.className = "answer-stack";
      const h1 = document.createElement("p"); h1.className = "opt-h"; h1.textContent = "Accord";
      const g1 = document.createElement("div"); g1.className = "answer-grid iv-grid";
      const h2 = document.createElement("p"); h2.className = "opt-h"; h2.textContent = "Position";
      const g2 = document.createElement("div"); g2.className = "answer-grid inv-grid";
      els.answersIv.append(h1, g1, h2, g2);
      optBtns = options.map(o => makeBtn(o, pickType, g1));
      const max = Math.max(...items.map(ch => ch.steps.length + 1));
      invOptBtns = INVS.slice(0, max).map((v, i) => makeBtn({ label: v.short, sub: v.hint, inv: i }, pickInv, g2));
      updateCheck();
      return;
    }
    optBtns = options.map(o => makeBtn(o, answerOption, els.answersIv));
  }
  let invOptBtns = [];
  function pickType(o, b) {
    if (answered) return;
    sel.type = o; optBtns.forEach(x => x.classList.toggle("picked", x === b)); updateCheck();
  }
  function pickInv(o, b) {
    if (answered) return;
    sel.inv = o.inv; invOptBtns.forEach(x => x.classList.toggle("picked", x === b)); updateCheck();
  }

  function noQuestion(msg) {
    els.question.textContent = msg;
    els.feedback.textContent = ""; els.feedback.className = "feedback";
    ansEls.forEach(b => b.disabled = true);
    els.answersIv.innerHTML = "";
    els.next.disabled = false; els.check.disabled = true;
    current = null; answered = true; syncButtons(); clearPiano();
  }

  function newQuestion() {
    clearTimeout(autoTimer);
    const items = isCh() ? CHORDS.filter(c => settings.chords.includes(c.id)) : INTERVALS.filter(i => settings.intervals.includes(i.id));
    const roots = ROOTS.filter(r => settings.roots.includes(r.pc));
    if (!items.length || !roots.length) {
      return noQuestion(isCh() ? "Aucun accord ou aucune note choisis. Voir les réglages plus bas." : "Aucun intervalle ou aucune note choisis. Voir les réglages plus bas.");
    }
    let root, item, tries = 0;
    do {
      root = roots[Math.floor(Math.random() * roots.length)];
      item = settings.focus ? pickWeighted(items) : items[Math.floor(Math.random() * items.length)];
    } while (current && tries++ < 20 && (items.length * roots.length > 1) && current.root === root && current.item === item);

    const rootName = spell(root.l, root.a);
    if (isCh()) {
      // notes dans l'ordre de l'accord (fondamentale, tierce, quinte, septième)
      const notes = [{ pc: root.pc, name: rootName }]
        .concat(item.steps.map(st => { const t = spellInterval(root, st, 1); return { pc: t.pc, name: t.name }; }));
      const inv = settings.inv ? Math.floor(Math.random() * notes.length) : 0;
      // disposition serrée en partant de la basse
      const voiced = notes.slice(inv).concat(notes.slice(0, inv));
      let prev = null;
      voiced.forEach(n => {
        n.midi = prev === null ? LOW + n.pc : prev.midi + (((n.pc - prev.pc) % 12 + 12) % 12 || 12);
        prev = n;
      });
      const bass = voiced[0];
      const title = chordName(rootName, item) + (settings.inv ? `, ${INVS[inv].name}` : "");
      const sym = chordSym(rootName, item) + (inv ? `/${bass.name}` : "");
      current = { root, item, rootName, rootMidi: notes[0].midi, notes, voiced, inv, bass, title, sym };
    } else {
      const dir = settings.dir === "down" ? -1 : settings.dir === "both" ? (Math.random() < 0.5 ? 1 : -1) : 1;
      const target = spellInterval(root, item, dir);
      // montant : départ dans l'octave du bas ; descendant : départ dans l'octave du haut
      const rootMidi = LOW + root.pc + (dir < 0 ? 12 : 0);
      const targetMidi = rootMidi + dir * item.semis;
      current = {
        root, item, dir, target, rootName, rootMidi, targetMidi,
        notes: [{ midi: rootMidi, pc: root.pc, name: rootName }, { midi: targetMidi, pc: target.pc, name: target.name }],
        ivName: item.name + (dir < 0 ? " descendante" : ""),
      };
    }
    answered = false;
    picked = [];
    sel = { type: null, inv: null };
    syncButtons();
    qNum++;

    els.eyebrow.textContent = String(qNum).padStart(2, "0");
    els.feedback.className = "feedback";
    els.feedback.textContent = modeInfo().hint;
    els.semis.innerHTML = "";
    els.next.disabled = true;
    clearPiano();

    const m = settings.mode;
    if (isCh()) {
      if (m === "note") {
        els.question.innerHTML = `Construis l’accord <span class="int">${fmt(current.title)}</span> ?`;
        ansEls.forEach(b => { b.disabled = false; b.classList.remove("correct", "incorrect", "picked"); });
        if (!settings.inv) {
          // sans renversement, la fondamentale est donnée
          ansEls[root.pc].disabled = true;
          mark(current.rootMidi, "root", rootName);
          playNote(current.rootMidi, 0.02, 1.2);
        }
        updateCheck();
      } else if (m === "name") {
        if (settings.inv) {
          // notes de la basse vers l'aigu, sans dire laquelle est la fondamentale
          els.question.innerHTML = `${current.voiced.map(n => `<span class="nt t">${fmt(n.name)}</span>`).join(", ")} : quel accord, dans quelle position ?`;
          buildOptionButtons(items);
          current.voiced.forEach(n => mark(n.midi, "target", n.name));
        } else {
          els.question.innerHTML = `${current.notes.map(n => `<span class="nt${n.midi === current.rootMidi ? "" : " t"}">${fmt(n.name)}</span>`).join(", ")} : quel accord ?`;
          buildOptionButtons(items);
          current.notes.forEach((n, i) => mark(n.midi, i ? "target" : "root", n.name));
        }
        playCurrent();
      } else {
        els.question.innerHTML = settings.inv ? `Quel accord entends-tu, dans quelle position ?` : `Quel accord entends-tu ?`;
        buildOptionButtons(items);
        playCurrent(0.1, false);
      }
      return;
    }

    if (m === "note") {
      els.question.innerHTML = `La <span class="int">${current.ivName}</span> ${deOf(rootName)}<span class="nt">${fmt(rootName)}</span> ?`;
      ansEls.forEach(b => { b.disabled = false; b.classList.remove("correct", "incorrect", "picked"); });
      mark(current.rootMidi, "root", rootName);
      playNote(current.rootMidi, 0.02, 1.2);
    } else if (m === "name") {
      els.question.innerHTML = `De <span class="nt">${fmt(rootName)}</span> à <span class="nt t">${fmt(current.target.name)}</span>${current.dir < 0 ? " en descendant" : ""}, quel intervalle ?`;
      buildOptionButtons(items);
      mark(current.rootMidi, "root", rootName);
      mark(current.targetMidi, "target", current.target.name);
      playCurrent();
    } else {
      els.question.innerHTML = `Quel intervalle entends-tu ?`;
      buildOptionButtons(items);
      playCurrent(0.1, false);
    }
  }

  function clearPiano() {
    keyEls.forEach(k => k.classList.remove("root", "target", "wrong", "between", "press", "picked"));
    resetKeyNames();
  }
  function mark(midi, cls, label) {
    const k = keyEls.get(midi); if (!k) return;
    k.classList.add(cls);
    if (label) k.querySelector(".kname").innerHTML = fmt(label);
  }
  function unmark(midi, cls) {
    const k = keyEls.get(midi); if (!k) return;
    k.classList.remove(cls);
    if (!k.classList.contains("root")) k.querySelector(".kname").textContent = midi % 12 === 0 ? "Do" : "";
  }
  function pulse(midi) {
    const k = keyEls.get(midi); if (!k) return;
    k.classList.add("press");
    clearTimeout(k._t); k._t = setTimeout(() => k.classList.remove("press"), 160);
  }

  function record(id, ok) {
    const tab = stats.byMode[bucket()];
    const e = tab[id] || (tab[id] = { n: 0, ok: 0, last: [] });
    e.n++; if (ok) e.ok++;
    e.last.push(ok ? 1 : 0); if (e.last.length > RECENT) e.last.shift();
  }
  function score(ok, parts) {
    answered = true;
    clearTimeout(autoTimer);
    stats.total++;
    if (ok) { stats.score++; stats.streak++; stats.best = Math.max(stats.best, stats.streak); }
    else stats.streak = 0;
    if (parts) { record(current.item.id, parts.type); record(INVS[current.inv].id, parts.inv); }
    else record(current.item.id, ok);
    store.set("stats", stats);
    renderStats(ok);
    renderWeak();
  }

  function revealPiano() {
    if (isCh()) {
      const { notes, voiced, item, sym, inv } = current;
      notes.forEach((n, i) => { unmark(n.midi, "picked"); mark(n.midi, i ? "target" : "root", n.name); });
      const pos = settings.inv ? ` · ${INVS[inv].name}, ${bassOf(item, inv)}` : "";
      els.semis.innerHTML = `<b>${fmt(sym)}</b> : ${voiced.map(n => fmt(n.name)).join(" · ")} <span class="soft">(${item.steps.map(s => s.name).join(", ")}${pos})</span>`;
      return;
    }
    const { rootMidi, targetMidi, rootName, target, item, dir } = current;
    for (let m = Math.min(rootMidi, targetMidi) + 1; m < Math.max(rootMidi, targetMidi); m++) mark(m, "between");
    mark(rootMidi, "root", rootName);
    mark(targetMidi, "target", target.name);
    els.semis.innerHTML = `${fmt(rootName)} à ${fmt(target.name)}, en ${dir < 0 ? "descendant" : "montant"} : <b>${item.semis} demi-ton${item.semis > 1 ? "s" : ""}</b> (${tonesText(item.semis)})`;
  }

  function finish(ok, html) {
    els.feedback.className = "feedback " + (ok ? "ok" : "ko");
    els.feedback.innerHTML = html;
    els.next.disabled = false;
    els.check.disabled = true;
    syncButtons();
    if (ok && settings.auto) autoTimer = setTimeout(newQuestion, 2800);
  }
  const tag = ok => `<span class="tag">${ok ? "Juste" : "Faux"}</span>`;

  // Note choisie (cases ou clavier)
  function notePressed(pc, clickedMidi) {
    if (!current || answered || settings.mode !== "note") return;
    if (isCh()) return togglePick(pc);
    answerNote(pc, clickedMidi);
  }

  // Intervalles, mode « trouver la note »
  function answerNote(pc, clickedMidi) {
    const ok = pc === current.target.pc;
    const { root, target, rootName, rootMidi, targetMidi } = current;
    score(ok);

    ansEls.forEach(b => b.disabled = true);
    ansEls[target.pc].classList.add("correct");
    if (!ok) ansEls[pc].classList.add("incorrect");

    revealPiano();
    if (!ok) {
      let wm = clickedMidi;
      if (wm == null) {
        const d = current.dir > 0 ? (pc - root.pc + 12) % 12 : (root.pc - pc + 12) % 12;
        wm = rootMidi + current.dir * (d || 12);
      }
      if (wm !== rootMidi && wm !== targetMidi) mark(wm, "wrong", PC_LABEL[pc][0]);
    }

    const sameKey = PC_LABEL[target.pc].includes(target.name) ? "" : ` <span class="soft">Même touche que ${PC_LABEL[target.pc].map(fmt).join(" / ")}.</span>`;
    const sentence = `${cap(current.ivName)} ${deOf(rootName)}${fmt(rootName)} : <b>${fmt(target.name)}</b>.${sameKey}`;
    finish(ok, ok ? tag(true) + sentence : `${tag(false)}Tu as mis ${PC_LABEL[pc].map(fmt).join(" / ")}. ${sentence}`);
    playCurrent();
  }

  // Accords, mode « construire » : on coche les notes puis on valide
  // Sans renversement : la fondamentale est posée, on ajoute les autres notes au-dessus.
  // Avec renversements : la première note choisie est la basse, les suivantes se placent au-dessus.
  function pickMidi(pc, order) {
    const base = settings.inv ? order[0] : current.root.pc;
    const baseMidi = LOW + base;
    return baseMidi + ((pc - base + 12) % 12);
  }
  const needed = () => (settings.inv ? current.notes.length : current.notes.length - 1);
  function drawPicks() {
    keyEls.forEach((k, m) => { if (k.classList.contains("picked")) unmark(m, "picked"); });
    ansEls.forEach(b => b.classList.remove("picked"));
    picked.forEach((pc, i) => {
      ansEls[pc].classList.add("picked");
      mark(pickMidi(pc, picked), "picked", PC_LABEL[pc][0] + (settings.inv && i === 0 ? " ↓" : ""));
    });
  }
  function togglePick(pc) {
    if (!settings.inv && pc === current.root.pc) return;
    const i = picked.indexOf(pc);
    if (i >= 0) picked.splice(i, 1);
    else {
      if (picked.length >= needed()) return;
      picked.push(pc);
      playNote(pickMidi(pc, picked), 0, 0.9);
    }
    drawPicks();
    updateCheck();
  }
  function updateCheck() {
    if (!current) return;
    if (settings.mode === "note") {
      const n = needed();
      els.check.disabled = picked.length !== n;
      els.check.textContent = picked.length === n ? "Valider" : `Valider (${picked.length}/${n})`;
    } else {
      const done = sel.type !== null && sel.inv !== null;
      els.check.disabled = !done;
      els.check.textContent = "Valider";
    }
  }
  function checkChord() {
    if (!current || answered || !isCh()) return;
    if (settings.mode !== "note") return checkNamed();
    if (picked.length !== needed()) return;
    const want = new Set(current.notes.map(n => n.pc));
    const wrong = picked.filter(pc => !want.has(pc));
    const typeOk = wrong.length === 0;
    const bassOk = !settings.inv || picked[0] === current.bass.pc;
    const ok = typeOk && bassOk;
    const order = picked.slice();
    score(ok, settings.inv ? { type: typeOk, inv: ok } : null);
    ansEls.forEach(b => { b.disabled = true; b.classList.remove("picked"); });
    keyEls.forEach((k, m) => { if (k.classList.contains("picked")) unmark(m, "picked"); });
    current.notes.slice(settings.inv ? 0 : 1).forEach(n => ansEls[n.pc].classList.add("correct"));
    wrong.forEach(pc => ansEls[pc].classList.add("incorrect"));
    revealPiano();
    wrong.forEach(pc => { const m = pickMidi(pc, order); if (!current.voiced.some(n => n.midi === m)) mark(m, "wrong", PC_LABEL[pc][0]); });
    const list = current.voiced.map(n => `<b>${fmt(n.name)}</b>`).join(", ");
    let msg = `${fmt(cap(current.title))} : ${list}.`;
    if (!typeOk) msg += ` <span class="soft">En trop : ${wrong.map(pc => PC_LABEL[pc].map(fmt).join(" / ")).join(", ")}.</span>`;
    else if (!bassOk) msg += ` <span class="soft">Les bonnes notes, mais la basse doit être ${fmt(current.bass.name)} (${bassOf(current.item, current.inv)}).</span>`;
    finish(ok, tag(ok) + msg);
    playCurrent();
  }
  // Nommer / oreille avec renversements : accord + position
  function checkNamed() {
    if (sel.type === null || sel.inv === null) return;
    // mêmes notes, même basse = même accord (ex. Do6 et Lam7 au 1er renversement) : les deux lectures sont justes
    const target = shape(current.item, current.root.pc, current.inv);
    const alt = sameSound(sel.type.ch, sel.inv, target) && !(sel.type.test(current.item) && sel.inv === current.inv);
    const ok = alt || (sel.type.test(current.item) && sel.inv === current.inv);
    const typeOk = ok || sel.type.test(current.item);
    const invOk = ok || sel.inv === current.inv;
    score(ok, { type: typeOk, inv: invOk });
    optBtns.forEach(b => { b.disabled = true; b.classList.remove("picked"); if (b._opt.test(current.item) || (ok && b._opt === sel.type)) b.classList.add("correct"); else if (b._opt === sel.type) b.classList.add("incorrect"); });
    invOptBtns.forEach(b => { b.disabled = true; b.classList.remove("picked"); if (b._opt.inv === current.inv || (ok && b._opt.inv === sel.inv)) b.classList.add("correct"); else if (b._opt.inv === sel.inv) b.classList.add("incorrect"); });
    revealPiano();
    let msg = `${current.voiced.map(n => fmt(n.name)).join(", ")} : <b>${fmt(current.title)}</b> <span class="soft">(${fmt(current.sym)})</span>.`;
    if (alt) {
      const r = ((target.bass - sel.type.ch.rel[sel.inv]) % 12 + 12) % 12;
      const rn = spell(ROOTS[r].l, ROOTS[r].a);
      msg += ` <span class="soft">Ta lecture aussi est juste : mêmes notes que ${fmt(chordName(rn, sel.type.ch))}, ${INVS[sel.inv].name}.</span>`;
    } else if (typeOk && !invOk) msg += ` <span class="soft">Bon accord, mauvaise position : ${bassOf(current.item, current.inv)}.</span>`;
    else if (!typeOk && invOk) msg += ` <span class="soft">Bonne position, mauvais accord.</span>`;
    finish(ok, tag(ok) + msg);
    playCurrent();
  }
  els.check.addEventListener("click", checkChord);

  // Modes « nommer » et « à l'oreille » (intervalles et accords)
  function answerOption(opt, btn) {
    if (!current || answered) return;
    const ok = opt.test(current.item);
    score(ok);
    optBtns.forEach(b => {
      b.disabled = true;
      if (b._opt.test(current.item)) b.classList.add("correct");
    });
    if (!ok) btn.classList.add("incorrect");
    revealPiano();
    let sentence;
    if (isCh()) {
      sentence = `${current.notes.map(n => fmt(n.name)).join(", ")} : <b>${fmt(current.title)}</b> <span class="soft">(${fmt(current.sym)})</span>.`;
    } else {
      const { item, rootName, target } = current;
      sentence = `${fmt(rootName)} à ${fmt(target.name)} : <b>${current.ivName}</b>.`;
      if (settings.mode === "ear") {
        const twins = INTERVALS.filter(i => i.semis === item.semis && i !== item);
        if (twins.length) sentence += ` <span class="soft">Même son : ${twins.map(t => t.name).join(", ")}.</span>`;
      }
    }
    finish(ok, tag(ok) + sentence);
    playCurrent();
  }

  /* ---------- Points faibles ---------- */
  // taux de réussite récent (20 dernières réponses) ; null si jamais joué
  function rateOf(id) {
    const e = stats.byMode[bucket()][id];
    if (!e || !e.last.length) return null;
    return e.last.reduce((a, b) => a + b, 0) / e.last.length;
  }
  // plus un élément est raté, plus il revient souvent ; jamais joué = un peu favorisé
  function pickWeighted(items) {
    const w = items.map(it => { const r = rateOf(it.id); return r === null ? 2 : 1 + 8 * (1 - r); });
    let x = Math.random() * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < items.length; i++) { x -= w[i]; if (x <= 0) return items[i]; }
    return items[items.length - 1];
  }
  function renderWeak() {
    const all = isCh() ? (settings.inv ? [...CHORDS, ...INVS] : CHORDS) : INTERVALS;
    const rows = all.map(it => ({ it, e: stats.byMode[bucket()][it.id], r: rateOf(it.id) }));
    const played = rows.filter(x => x.r !== null).sort((a, b) => a.r - b.r || b.e.n - a.e.n);
    const unplayed = rows.filter(x => x.r === null);
    const weak = played.filter(x => x.r < 0.7 && x.e.last.length >= 3);
    els.weakSummary.textContent = played.length
      ? (weak.length ? `${weak.length} à revoir` : "rien à signaler")
      : "pas encore de données";
    els.weakMode.textContent = `${isCh() ? "Accords" : "Intervalles"}, ${modeInfo().label}`;
    if (!played.length) {
      els.weakList.innerHTML = `<p class="weak-empty">Réponds à quelques questions dans ce mode : les ${isCh() ? "accords" : "intervalles"} les plus ratés s’afficheront ici, du pire au meilleur.</p>`;
      return;
    }
    els.weakList.innerHTML = played.map(({ it, e, r }) => {
      const pct = Math.round(r * 100);
      const lvl = e.last.length < 3 ? "few" : r < 0.5 ? "bad" : r < 0.7 ? "mid" : r < 0.9 ? "ok" : "top";
      const dots = e.last.slice(-10).map(x => `<i class="${x ? "y" : "n"}"></i>`).join("");
      return `<li class="${lvl}"><span class="wn">${cap(it.name)}</span>`
        + `<span class="wbar"><b data-w="${pct}"></b></span>`
        + `<span class="wp">${pct}%</span>`
        + `<span class="wd" title="10 dernières réponses">${dots}</span>`
        + `<span class="wc">${e.ok}/${e.n}</span></li>`;
    }).join("") + (unplayed.length
      ? `<li class="none"><span class="wn">Pas encore joués</span><span class="wrest">${unplayed.map(x => x.it.short).join(", ")}</span></li>`
      : "");
    // largeur posée via le DOM : la CSP interdit les attributs style dans le HTML
    els.weakList.querySelectorAll("[data-w]").forEach(b => { b.style.width = b.dataset.w + "%"; });
  }

  function renderStats(ok) {
    els.score.textContent = stats.score;
    els.acc.textContent = stats.total ? Math.round(100 * stats.score / stats.total) + "%" : "–";
    els.streak.textContent = stats.streak;
    els.streak.title = `Record : ${stats.best}`;
    if (ok) { els.streak.classList.remove("hit"); void els.streak.offsetWidth; els.streak.classList.add("hit"); }
  }

  // Clic sur le piano : répond (mode note) ou joue simplement la note
  function pressKey(m) {
    if (current && !answered && settings.mode === "note") notePressed(m % 12, m);
    else { playNote(m, 0, 1.2); pulse(m); }
  }
  els.piano.addEventListener("pointerdown", e => {
    const k = e.target.closest(".key"); if (!k) return;
    pressKey(+k.dataset.midi);
  });
  els.piano.addEventListener("keydown", e => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const k = e.target.closest(".key"); if (!k) return;
    e.preventDefault(); pressKey(+k.dataset.midi);
  });

  els.next.addEventListener("click", newQuestion);
  els.listen.addEventListener("click", () => {
    if (!current) return;
    if (settings.mode === "note" && !answered) { playNote(current.rootMidi, 0, 1.2); pulse(current.rootMidi); }
    else if (settings.mode === "ear" && !answered) playCurrent(0, false);
    else playCurrent(0);
  });
  document.addEventListener("keydown", e => {
    if (e.key !== "Enter" || e.target.closest("button, input, summary")) return;
    if (!els.check.hidden && !els.check.disabled) { e.preventDefault(); checkChord(); }
    else if (!els.next.disabled) { e.preventDefault(); newQuestion(); }
  });

  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  /* ------------------------------------------------------------------ */
  renderChips();
  saveSettings();
  renderModes();
  renderDirs();
  renderStats();
  renderWeak();
  newQuestion();

  /* ------------------------------------------------------------------ *
   *  Détection de nouvelle version → bandeau « Actualiser »
   *  On compare l'empreinte des fichiers du site au chargement et
   *  périodiquement (toutes les 5 min et au retour sur l'onglet).
   * ------------------------------------------------------------------ */
  const WATCHED = ["index.html", "app.js", "style.css"];
  const bar = $("#update-bar");
  let baseline = null, dismissedAt = null, checking = false;

  async function fingerprint() {
    if (!window.crypto || !crypto.subtle || location.protocol === "file:") return null;
    const parts = await Promise.all(WATCHED.map(f =>
      // cache:"reload" va chercher la version en ligne ET met à jour le cache du navigateur,
      // pour que « Actualiser » charge bien les nouveaux fichiers.
      fetch(f, { cache: "reload", credentials: "same-origin" }).then(r => (r.ok ? r.text() : Promise.reject(r.status)))));
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(parts.join("\u0000")));
    return Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, "0")).join("");
  }
  async function checkUpdate() {
    if (checking || document.hidden) return;
    checking = true;
    try {
      const fp = await fingerprint();
      if (!fp) return;
      if (!baseline) baseline = fp;
      else if (fp !== baseline && fp !== dismissedAt) bar.hidden = false;
      if (fp !== baseline) bar.dataset.fp = fp;
    } catch { /* hors ligne : on réessaiera */ }
    finally { checking = false; }
  }
  $("#btn-update").addEventListener("click", () => location.reload());
  $("#btn-update-close").addEventListener("click", () => { bar.hidden = true; dismissedAt = bar.dataset.fp || null; });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) checkUpdate(); });
  window.addEventListener("online", checkUpdate);
  setInterval(checkUpdate, 5 * 60 * 1000);
  checkUpdate();
})();
