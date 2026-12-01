(() => {
  "use strict";

  /* ------------------------------------------------------------------ *
   *  Écran d'ouverture (une fois par session)
   * ------------------------------------------------------------------ */
  (function splash() {
    const el = document.getElementById("splash");
    if (!el) return;
    let seen = false;
    try { seen = sessionStorage.getItem("solfege:splash") === "1"; sessionStorage.setItem("solfege:splash", "1"); } catch { /* ignore */ }
    const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (seen || reduce) { el.remove(); return; }
    document.body.classList.add("intro");
    let done = false;
    const close = () => {
      if (done) return; done = true;
      el.classList.add("out");
      document.body.classList.remove("intro");
      setTimeout(() => el.remove(), 700);
    };
    el.addEventListener("click", close);
    setTimeout(close, 2600);
  })();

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

  // Intervalles : simples (jusqu'à l'octave) et redoublés (au-delà)
  const INTERVALS = [
    { id: "2m",  name: "seconde mineure",    short: "2de min",   num: 2,  semis: 1,  fam: "simple" },
    { id: "2M",  name: "seconde majeure",    short: "2de maj",   num: 2,  semis: 2,  fam: "simple" },
    { id: "2A",  name: "seconde augmentée",  short: "2de aug",   num: 2,  semis: 3,  fam: "simple" },
    { id: "3d",  name: "tierce diminuée",    short: "3ce dim",   num: 3,  semis: 2,  fam: "simple" },
    { id: "3m",  name: "tierce mineure",     short: "3ce min",   num: 3,  semis: 3,  fam: "simple" },
    { id: "3M",  name: "tierce majeure",     short: "3ce maj",   num: 3,  semis: 4,  fam: "simple" },
    { id: "3A",  name: "tierce augmentée",   short: "3ce aug",   num: 3,  semis: 5,  fam: "simple" },
    { id: "4d",  name: "quarte diminuée",    short: "4te dim",   num: 4,  semis: 4,  fam: "simple" },
    { id: "4J",  name: "quarte juste",       short: "4te juste", num: 4,  semis: 5,  fam: "simple", juste: true },
    { id: "4A",  name: "quarte augmentée",   short: "4te aug",   num: 4,  semis: 6,  fam: "simple" },
    { id: "5d",  name: "quinte diminuée",    short: "5te dim",   num: 5,  semis: 6,  fam: "simple" },
    { id: "5J",  name: "quinte juste",       short: "5te juste", num: 5,  semis: 7,  fam: "simple", juste: true },
    { id: "5A",  name: "quinte augmentée",   short: "5te aug",   num: 5,  semis: 8,  fam: "simple" },
    { id: "6d",  name: "sixte diminuée",     short: "6te dim",   num: 6,  semis: 7,  fam: "simple" },
    { id: "6m",  name: "sixte mineure",      short: "6te min",   num: 6,  semis: 8,  fam: "simple" },
    { id: "6M",  name: "sixte majeure",      short: "6te maj",   num: 6,  semis: 9,  fam: "simple" },
    { id: "6A",  name: "sixte augmentée",    short: "6te aug",   num: 6,  semis: 10, fam: "simple" },
    { id: "7d",  name: "septième diminuée",  short: "7e dim",    num: 7,  semis: 9,  fam: "simple" },
    { id: "7m",  name: "septième mineure",   short: "7e min",    num: 7,  semis: 10, fam: "simple" },
    { id: "7M",  name: "septième majeure",   short: "7e maj",    num: 7,  semis: 11, fam: "simple" },
    { id: "8J",  name: "octave",             short: "8ve",       num: 8,  semis: 12, fam: "simple", juste: true },
    { id: "9m",  name: "neuvième mineure",   short: "9e min",    num: 9,  semis: 13, fam: "compound" },
    { id: "9M",  name: "neuvième majeure",   short: "9e maj",    num: 9,  semis: 14, fam: "compound" },
    { id: "9A",  name: "neuvième augmentée", short: "9e aug",    num: 9,  semis: 15, fam: "compound" },
    { id: "10m", name: "dixième mineure",    short: "10e min",   num: 10, semis: 15, fam: "compound" },
    { id: "10M", name: "dixième majeure",    short: "10e maj",   num: 10, semis: 16, fam: "compound" },
    { id: "11J", name: "onzième juste",      short: "11e juste", num: 11, semis: 17, fam: "compound", juste: true },
    { id: "11A", name: "onzième augmentée",  short: "11e aug",   num: 11, semis: 18, fam: "compound" },
    { id: "12J", name: "douzième juste",     short: "12e juste", num: 12, semis: 19, fam: "compound", juste: true },
    { id: "13m", name: "treizième mineure",  short: "13e min",   num: 13, semis: 20, fam: "compound" },
    { id: "13M", name: "treizième majeure",  short: "13e maj",   num: 13, semis: 21, fam: "compound" },
  ];
  const IV = Object.fromEntries(INTERVALS.map(i => [i.id, i]));
  const IV_FAMS = [["simple", "Simples (jusqu’à l’octave)"], ["compound", "Redoublés (au-delà de l’octave)"]];
  // les 14 intervalles du début : ceux qui étaient déjà là avant l'ajout des autres
  const FIRST_IVS = ["2m", "2M", "3m", "3M", "4d", "4J", "4A", "5d", "5J", "5A", "6m", "6M", "7m", "7M"];

  // Accords : intervalles comptés depuis la fondamentale
  const C = (id, name, short, sym, ivs, group) => ({ id, name, short, sym, steps: ivs.map(k => IV[k]), group });
  const CHORDS = [
    // Triades et dérivés
    C("M",       "majeur",                              "Majeur",          "",        ["3M", "5J"], "triad"),
    C("m",       "mineur",                              "Mineur",          "m",       ["3m", "5J"], "triad"),
    C("dim",     "diminué",                             "Diminué",         "°",       ["3m", "5d"], "triad"),
    C("aug",     "augmenté",                            "Augmenté",        "+",       ["3M", "5A"], "triad"),
    C("b5",      "majeur quinte diminuée",              "Majeur ♭5",       "(♭5)",    ["3M", "5d"], "triad"),
    C("5",       "quinte (power chord)",                "Quinte (5)",      "5",       ["5J"], "triad"),
    // Suspendus
    C("sus2",    "sus2",                                "Sus2",            "sus2",    ["2M", "5J"], "sus"),
    C("sus4",    "sus4",                                "Sus4",            "sus4",    ["4J", "5J"], "sus"),
    C("7sus4",   "septième sus4",                       "7sus4",           "7sus4",   ["4J", "5J", "7m"], "sus"),
    C("9sus4",   "neuvième sus4",                       "9sus4",           "9sus4",   ["4J", "5J", "7m", "9M"], "sus"),
    C("13sus4",  "treizième sus4",                      "13sus4",          "13sus4",  ["4J", "5J", "7m", "9M", "13M"], "sus"),
    // Sixtes et notes ajoutées
    C("6",       "sixte",                               "Sixte (6)",       "6",       ["3M", "5J", "6M"], "sixth"),
    C("m6",      "mineur sixte",                        "Mineur 6",        "m6",      ["3m", "5J", "6M"], "sixth"),
    C("69",      "six-neuf",                            "6/9",             "6/9",     ["3M", "5J", "6M", "9M"], "sixth"),
    C("m69",     "mineur six-neuf",                     "Mineur 6/9",      "m6/9",    ["3m", "5J", "6M", "9M"], "sixth"),
    C("add9",    "add9",                                "Add9",            "add9",    ["3M", "5J", "9M"], "sixth"),
    C("madd9",   "mineur add9",                         "Mineur add9",     "m(add9)", ["3m", "5J", "9M"], "sixth"),
    C("add11",   "add11",                               "Add11",           "add11",   ["3M", "5J", "11J"], "sixth"),
    // Septièmes
    C("7",       "septième de dominante",               "7 de dominante",  "7",       ["3M", "5J", "7m"], "seventh"),
    C("maj7",    "septième majeure",                    "7 majeure",       "maj7",    ["3M", "5J", "7M"], "seventh"),
    C("m7",      "mineur septième",                     "Mineur 7",        "m7",      ["3m", "5J", "7m"], "seventh"),
    C("mMaj7",   "mineur septième majeure",             "Mineur maj7",     "m(maj7)", ["3m", "5J", "7M"], "seventh"),
    C("m7b5",    "demi-diminué",                        "Demi-diminué",    "m7♭5",    ["3m", "5d", "7m"], "seventh"),
    C("dim7",    "septième diminuée",                   "7 diminuée",      "°7",      ["3m", "5d", "7d"], "seventh"),
    C("dimMaj7", "diminué septième majeure",            "Diminué maj7",    "°(maj7)", ["3m", "5d", "7M"], "seventh"),
    C("7s5",     "septième quinte augmentée",           "7♯5",             "7♯5",     ["3M", "5A", "7m"], "seventh"),
    C("maj7s5",  "septième majeure quinte augmentée",   "maj7♯5",          "maj7♯5",  ["3M", "5A", "7M"], "seventh"),
    C("7b5",     "septième quinte diminuée",            "7♭5",             "7♭5",     ["3M", "5d", "7m"], "seventh"),
    // Neuvièmes
    C("9",       "neuvième de dominante",               "9 de dominante",  "9",       ["3M", "5J", "7m", "9M"], "ninth"),
    C("maj9",    "neuvième majeure",                    "9 majeure",       "maj9",    ["3M", "5J", "7M", "9M"], "ninth"),
    C("m9",      "mineur neuvième",                     "Mineur 9",        "m9",      ["3m", "5J", "7m", "9M"], "ninth"),
    C("mMaj9",   "mineur neuvième majeure",             "Mineur maj9",     "m(maj9)", ["3m", "5J", "7M", "9M"], "ninth"),
    C("m7b9",    "mineur septième neuvième mineure",    "m7♭9",            "m7♭9",    ["3m", "5J", "7m", "9m"], "ninth"),
    // Altérés (dominantes)
    C("7b9",     "septième neuvième mineure",           "7♭9",             "7♭9",     ["3M", "5J", "7m", "9m"], "alt"),
    C("7s9",     "septième neuvième augmentée",         "7♯9",             "7♯9",     ["3M", "5J", "7m", "9A"], "alt"),
    C("7s11",    "septième onzième augmentée",          "7♯11",            "7♯11",    ["3M", "5J", "7m", "11A"], "alt"),
    C("7b13",    "septième treizième mineure",          "7♭13",            "7♭13",    ["3M", "5J", "7m", "13m"], "alt"),
    C("9s5",     "neuvième quinte augmentée",           "9♯5",             "9♯5",     ["3M", "5A", "7m", "9M"], "alt"),
    C("9b5",     "neuvième quinte diminuée",            "9♭5",             "9♭5",     ["3M", "5d", "7m", "9M"], "alt"),
    C("7s5b9",   "septième ♯5 ♭9",                      "7♯5♭9",           "7♯5♭9",   ["3M", "5A", "7m", "9m"], "alt"),
    C("7s5s9",   "septième ♯5 ♯9",                      "7♯5♯9",           "7♯5♯9",   ["3M", "5A", "7m", "9A"], "alt"),
    C("7b5b9",   "septième ♭5 ♭9",                      "7♭5♭9",           "7♭5♭9",   ["3M", "5d", "7m", "9m"], "alt"),
    C("7b5s9",   "septième ♭5 ♯9",                      "7♭5♯9",           "7♭5♯9",   ["3M", "5d", "7m", "9A"], "alt"),
    C("maj7s11", "septième majeure onzième augmentée",  "maj7♯11",         "maj7♯11", ["3M", "5J", "7M", "11A"], "alt"),
    // Onzièmes et treizièmes (13e : sans la 11e, comme on les joue d'habitude)
    C("11",      "onzième de dominante",                "11 de dominante", "11",      ["3M", "5J", "7m", "9M", "11J"], "ext"),
    C("m11",     "mineur onzième",                      "Mineur 11",       "m11",     ["3m", "5J", "7m", "9M", "11J"], "ext"),
    C("maj9s11", "neuvième majeure onzième augmentée",  "maj9♯11",         "maj9♯11", ["3M", "5J", "7M", "9M", "11A"], "ext"),
    C("13",      "treizième de dominante",              "13 de dominante", "13",      ["3M", "5J", "7m", "9M", "13M"], "ext"),
    C("maj13",   "treizième majeure",                   "13 majeure",      "maj13",   ["3M", "5J", "7M", "9M", "13M"], "ext"),
    C("m13",     "mineur treizième",                    "Mineur 13",       "m13",     ["3m", "5J", "7m", "9M", "13M"], "ext"),
    C("13b9",    "treizième neuvième mineure",          "13♭9",            "13♭9",    ["3M", "5J", "7m", "9m", "13M"], "ext"),
    C("13s11",   "treizième onzième augmentée",         "13♯11",           "13♯11",   ["3M", "5J", "7m", "9M", "11A", "13M"], "ext"),
  ];
  CHORDS.forEach(c => { c.rel = [0, ...c.steps.map(st => st.semis)]; });
  const CH_FAMS = [
    ["triad", "Triades"], ["sus", "Suspendus"], ["sixth", "Sixtes et notes ajoutées"], ["seventh", "Septièmes"],
    ["ninth", "Neuvièmes"], ["alt", "Altérés"], ["ext", "Onzièmes et treizièmes"],
  ];
  // accords ajoutés après coup : activés aussi pour ceux qui avaient déjà des réglages (par version)
  const NEW_CHORDS = {
    2: ["sus2", "sus4", "6"], 3: ["m6", "9", "maj9", "m9"], 4: ["11", "m11", "13", "maj13", "m13"], 5: ["7b9", "7s9"],
    6: ["b5", "5", "7sus4", "9sus4", "13sus4", "69", "m69", "add9", "madd9", "add11", "mMaj7", "dimMaj7", "7s5", "maj7s5", "7b5",
        "mMaj9", "m7b9", "7s11", "7b13", "9s5", "9b5", "7s5b9", "7s5s9", "7b5b9", "7b5s9", "maj7s11", "maj9s11", "13b9", "13s11"],
  };
  const CHV = 6;
  // pareil pour les intervalles ajoutés
  const NEW_IVS = { 2: ["2A", "3d", "3A", "6d", "6A", "7d", "8J", "9m", "9M", "9A", "10m", "10M", "11J", "11A", "12J", "13m", "13M"] };
  const IVV = 2;
  // renversables jusqu'à 5 notes (neuvièmes : jusqu'au 4e renversement) ;
  // les 11e et 13e (6 notes) restent en position fondamentale
  const invertible = ch => ch.rel.length <= 5;

  // Positions : quelle note de l'accord est à la basse
  const INVS = [
    { id: "i0", name: "position fondamentale", short: "Fondamentale",     hint: "la fondamentale à la basse" },
    { id: "i1", name: "1er renversement",      short: "1er renversement", hint: "2e note à la basse (tierce, ou 2de / 4te des sus)" },
    { id: "i2", name: "2e renversement",       short: "2e renversement",  hint: "la quinte à la basse" },
    { id: "i3", name: "3e renversement",       short: "3e renversement",  hint: "4e note à la basse (7e, ou 6te)" },
    { id: "i4", name: "4e renversement",       short: "4e renversement",  hint: "la neuvième à la basse" },
  ];

  // quelle note est à la basse, pour cet accord : « la tierce », « la quarte », « la sixte »…
  const bassOf = (ch, inv) => inv === 0 ? "la fondamentale à la basse" : `la ${ch.steps[inv - 1].name.split(" ")[0]} à la basse`;
  // ensemble de notes + basse pour un accord, une fondamentale et une position
  function shape(ch, rootPc, inv) {
    const pcs = ch.rel.map(x => (rootPc + x) % 12);
    return { bass: pcs[inv], set: [...new Set(pcs)].sort((a, b) => a - b).join(",") };
  }
  // (accord, position) donne-t-il exactement ces notes avec cette basse, sur une fondamentale quelconque ?
  function sameSound(ch, inv, target) {
    if (inv >= ch.rel.length || (inv > 0 && !invertible(ch))) return false;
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
  const chordSym = (rootName, ch) => rootName + (/^(maj|sus|add)/.test(ch.sym) ? " " : "") + ch.sym;
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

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
    const s = {
      topic: "iv", intervals: IV_IDS.slice(), chords: CH_IDS.slice(), roots: ROOTS.map(r => r.pc),
      sound: true, auto: false, mode: "note", dir: "up", focus: false, inv: false, confirm: true, names: true, chv: CHV, ivv: IVV,
    };
    if (!raw || typeof raw !== "object") return s;
    if (Array.isArray(raw.intervals)) {
      const v = Number.isSafeInteger(raw.ivv) ? raw.ivv : 1;
      let want = raw.intervals.slice();
      Object.keys(NEW_IVS).forEach(k => { if (v < +k) want = want.concat(NEW_IVS[k]); });
      s.intervals = IV_IDS.filter(id => want.includes(id));
    }
    if (Array.isArray(raw.chords)) {
      const v = Number.isSafeInteger(raw.chv) ? raw.chv : 1;
      let want = raw.chords.slice();
      Object.keys(NEW_CHORDS).forEach(k => { if (v < +k) want = want.concat(NEW_CHORDS[k]); });
      s.chords = CH_IDS.filter(id => want.includes(id));
    }
    if (Array.isArray(raw.roots)) s.roots = ROOTS.map(r => r.pc).filter(pc => raw.roots.includes(pc));
    ["sound", "auto", "focus", "inv", "confirm", "names"].forEach(k => { if (typeof raw[k] === "boolean") s[k] = raw[k]; });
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
    question: $("#question"), eyebrow: $("#q-eyebrow"), qmode: $("#q-mode"), instr: $("#instr"), feedback: $("#feedback"),
    next: $("#btn-next"), listen: $("#btn-listen"), check: $("#btn-check"), piano: $("#piano"), semis: $("#semis"),
    answers: $("#answers"), answersIv: $("#answers-iv"), listenLabel: $("#listen-label"),
    chipsIv: $("#chips-intervals"), chipsCh: $("#chips-chords"), chipsRoots: $("#chips-roots"),
    setIv: $("#set-intervals"), setCh: $("#set-chords"), dirs: $("#dir-row"), invRow: $("#inv-row"),
    summary: $("#settings-summary"), weakList: $("#weak-list"), weakSummary: $("#weak-summary"), weakMode: $("#weak-mode"),
    focus: $("#opt-focus"), cheat: $("#cheat"), cheatTitle: $("#cheat-title"), sound: $("#opt-sound"), auto: $("#opt-auto"),
    confirm: $("#opt-confirm"), names: $("#opt-names"),
    score: $("#stat-score"), acc: $("#stat-acc"), streak: $("#stat-streak"),
  };

  /* ------------------------------------------------------------------ *
   *  Clavier : 4 octaves, mais on n'en voit qu'environ une, en grand.
   *  Il glisse tout seul pour cadrer les notes de la question.
   * ------------------------------------------------------------------ */
  const LOW = 48, HIGH = 95;      // Do3 → Si6
  const BASE = 60;                // les questions partent de l'octave de Do4
  const keyEls = new Map();
  const WHITES = [];
  for (let m = LOW; m <= HIGH; m++) if (!IS_BLACK[m % 12]) WHITES.push(m);
  // index de la touche blanche à gauche (ou sous) une note, et à droite (ou sous)
  const whiteLeft = m => WHITES.indexOf(IS_BLACK[m % 12] ? m - 1 : m);
  const whiteRight = m => WHITES.indexOf(IS_BLACK[m % 12] ? m + 1 : m);
  const keysEl = document.createElement("div");
  keysEl.className = "keys";
  (function buildPiano() {
    const ww = 100 / WHITES.length;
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
        const bw = ww * 0.64;
        b.style.left = `calc(${wi * ww}% - ${bw / 2}%)`;
        b.style.width = `${bw}%`;
      } else {
        b.className = "key white" + (pc === 0 ? " c" : "");
        wi++;
      }
      keyEls.set(m, b);
      keysEl.appendChild(b);
    }
    els.piano.appendChild(keysEl);
  })();

  // nombre de touches blanches visibles : environ une octave, en grand (au moins 8)
  let view = 8, shown = 8, frameLo = BASE, frameHi = BASE + 11;
  function viewCount() {
    const w = els.piano.clientWidth || 360;
    return Math.max(8, Math.min(15, Math.round(w / 60)));
  }
  // cadre le clavier pour montrer les notes de lo à hi
  function frame(lo, hi, animate = true) {
    frameLo = lo; frameHi = hi;
    const wl = whiteLeft(Math.max(LOW, lo)), wh = whiteRight(Math.min(HIGH, hi));
    // si les notes ne tiennent pas (neuvièmes), on montre quelques touches de plus
    const v = Math.max(view, wh - wl + 1);
    keysEl.classList.toggle("still", !animate);
    if (v !== shown) { shown = v; keysEl.style.width = `${(WHITES.length / v) * 100}%`; }
    let start = Math.round((wl + wh + 1 - v) / 2);
    start = Math.min(start, wl);
    start = Math.max(start, wh - v + 1);
    start = Math.max(0, Math.min(WHITES.length - v, start));
    keysEl.style.transform = `translateX(${(-start / WHITES.length) * 100}%)`;
  }
  function layout() {
    view = viewCount(); shown = 0;
    frame(frameLo, frameHi, false);
  }
  window.addEventListener("resize", layout);

  function resetKeyNames() {
    keyEls.forEach((k, m) => {
      const pc = m % 12;
      k.querySelector(".kname").textContent = settings.names ? (IS_BLACK[pc] ? "" : PC_LABEL[pc][0]) : (pc === 0 ? "Do" : "");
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
    const head = t => `<tr class="grp"><td colspan="2">${t}</td></tr>`;
    if (isCh()) {
      els.cheatTitle.textContent = "Formules";
      els.cheat.innerHTML = "<tbody>" + CH_FAMS.map(([g, t]) => head(t) + CHORDS.filter(c => c.group === g).map(ch =>
        `<tr><td>${fmt(cap(ch.name))}</td><td class="f">${ch.steps.map(s => s.short).join(" · ")}</td></tr>`).join("")).join("")
        + head("Positions") + INVS.map(v => `<tr><td>${cap(v.name)}</td><td class="f">${v.hint}</td></tr>`).join("") + "</tbody>";
    } else {
      els.cheatTitle.textContent = "Demi-tons";
      els.cheat.innerHTML = "<tbody>" + IV_FAMS.map(([f, t]) => head(t) + INTERVALS.filter(i => i.fam === f).map(iv =>
        `<tr><td>${cap(iv.name)}</td><td>${iv.semis}</td></tr>`).join("")).join("") + "</tbody>";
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
  function chipGroup(parent, title, list, key) {
    const h = document.createElement("p"); h.className = "chip-h"; h.textContent = title;
    const box = document.createElement("div"); box.className = "chips";
    list.forEach(it => {
      // accords : nom court (« maj7♯5 »), le nom complet s'affiche au survol
      const c = chip(key === "chords" ? it.short : cap(it.name), settings[key].includes(it.id), on => {
        settings[key] = on ? [...settings[key], it.id] : settings[key].filter(x => x !== it.id);
        saveSettings();
      });
      if (key === "chords") c.title = cap(it.name);
      box.appendChild(c);
    });
    parent.append(h, box);
  }
  function renderChips() {
    els.chipsIv.innerHTML = ""; els.chipsCh.innerHTML = ""; els.chipsRoots.innerHTML = "";
    IV_FAMS.forEach(([f, t]) => chipGroup(els.chipsIv, t, INTERVALS.filter(i => i.fam === f), "intervals"));
    CH_FAMS.forEach(([g, t]) => chipGroup(els.chipsCh, t, CHORDS.filter(c => c.group === g), "chords"));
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
    settings.intervals =
      p === "all" ? IV_IDS.slice()
      : p === "first" ? FIRST_IVS.slice()
      : p === "simple" ? INTERVALS.filter(i => i.fam === "simple").map(i => i.id)
      : p === "compound" ? INTERVALS.filter(i => i.fam === "compound").map(i => i.id)
      : p === "asked" ? INTERVALS.filter(i => !i.juste).map(i => i.id) : [];
    renderChips(); saveSettings();
  }));
  document.querySelectorAll("[data-chords]").forEach(b => b.addEventListener("click", () => {
    const p = b.dataset.chords;
    const base = ["M", "m", "dim", "aug", "7", "maj7", "m7", "m7b5", "dim7"];
    settings.chords = p === "all" ? CH_IDS.slice() : p === "base" ? base.slice() : CHORDS.filter(c => c.group === p).map(c => c.id);
    renderChips(); saveSettings();
  }));
  document.querySelectorAll("[data-roots]").forEach(b => b.addEventListener("click", () => {
    settings.roots = b.dataset.roots === "all" ? ROOTS.map(r => r.pc) : ROOTS.filter(r => r.a === 0).map(r => r.pc);
    renderChips(); saveSettings();
  }));
  function bindCheck(el, key, after) {
    el.checked = settings[key];
    el.addEventListener("change", () => { settings[key] = el.checked; saveSettings(); if (after) after(); });
  }
  bindCheck(els.sound, "sound");
  bindCheck(els.auto, "auto");
  bindCheck(els.focus, "focus");
  bindCheck(els.confirm, "confirm", () => restart());
  bindCheck(els.names, "names", () => { resetKeyNames(); redrawMarks(); });
  $("#btn-reset").addEventListener("click", () => {
    if (!confirm("Remettre tous les scores à zéro ? Pense à faire une sauvegarde avant si tu veux les garder.")) return;
    Object.assign(stats, { score: 0, total: 0, streak: 0, best: 0, byMode: emptyBuckets() });
    store.set("stats", stats); renderStats(); renderWeak();
  });

  /* ------------------------------------------------------------------ *
   *  Sauvegarde : export / import des scores et réglages
   *  (fichier .json, ou code texte à copier-coller, pratique sur téléphone)
   * ------------------------------------------------------------------ */
  const SAVE_PREFIX = "SOLFEGE1:";
  const MAX_IMPORT = 500000; // caractères : une vraie sauvegarde fait quelques Ko
  const saveMsg = $("#save-msg");
  const say = (text, bad) => { saveMsg.textContent = text; saveMsg.classList.toggle("bad", !!bad); };
  const backup = () => ({ app: "solfege", v: 1, date: new Date().toISOString(), settings, stats });
  function toB64(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = "";
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }
  function fromB64(b64) {
    const bin = atob(b64.replace(/\s+/g, ""));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  const today = () => new Date().toISOString().slice(0, 10);

  $("#btn-export-file").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(backup(), null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `solfege-scores-${today()}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    say("Fichier téléchargé. Garde-le de côté, puis utilise « Importer un fichier » sur l’autre appareil.");
  });
  $("#btn-export-code").addEventListener("click", async () => {
    const code = SAVE_PREFIX + toB64(JSON.stringify(backup()));
    try {
      await navigator.clipboard.writeText(code);
      say("Code copié. Colle-le où tu veux (message, notes…), puis « Coller un code » sur l’autre appareil.");
    } catch {
      // presse-papiers refusé : on affiche le code pour le copier à la main
      importBox.hidden = false; importText.value = code; importText.select();
      say("Copie automatique impossible : le code est affiché ci-dessus, copie-le à la main.");
    }
  });

  const importBox = $("#import-box"), importText = $("#import-text");
  $("#btn-import-code").addEventListener("click", () => { importBox.hidden = false; importText.value = ""; importText.focus(); say(""); });
  $("#btn-import-cancel").addEventListener("click", () => { importBox.hidden = true; say(""); });
  $("#btn-import-go").addEventListener("click", () => restoreFrom(importText.value));
  $("#import-file").addEventListener("change", e => {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!f) return;
    if (f.size > MAX_IMPORT) return say("Ce fichier est trop gros pour être une sauvegarde de Solfège.", true);
    const r = new FileReader();
    r.onload = () => restoreFrom(String(r.result));
    r.onerror = () => say("Impossible de lire ce fichier.", true);
    r.readAsText(f);
  });

  function restoreFrom(text) {
    text = String(text || "").trim();
    if (!text) return say("Rien à importer.", true);
    if (text.length > MAX_IMPORT) return say("C’est trop long pour être une sauvegarde de Solfège.", true);
    let data;
    try {
      data = JSON.parse(text.startsWith(SAVE_PREFIX) ? fromB64(text.slice(SAVE_PREFIX.length)) : text);
    } catch { return say("Ce n’est pas une sauvegarde valide (code incomplet ou mal copié ?).", true); }
    if (!data || data.app !== "solfege" || typeof data.settings !== "object" || typeof data.stats !== "object" || !data.settings || !data.stats) {
      return say("Ce n’est pas une sauvegarde de Solfège.", true);
    }
    const d = new Date(data.date);
    const when = isNaN(d) ? "" : ` du ${d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}`;
    const n = Number.isSafeInteger(data.stats.total) ? data.stats.total : 0;
    if (!confirm(`Remplacer tes scores et réglages actuels par la sauvegarde${when} (${n} réponse${n > 1 ? "s" : ""}) ?`)) return;
    // on enregistre tel quel : au rechargement, tout est revérifié (seules les valeurs connues sont gardées)
    store.set("settings", data.settings);
    store.set("stats", data.stats);
    try { sessionStorage.setItem("solfege:splash", "1"); } catch { /* ignore */ }
    location.reload();
  }

  /* ------------------------------------------------------------------ *
   *  Thèmes et modes
   * ------------------------------------------------------------------ */
  const MODES = {
    iv: {
      note: { label: "Trouver la note",     desc: "On te donne l’intervalle, tu trouves la note.", listen: "Note de départ" },
      name: { label: "Nommer l’intervalle", desc: "On te montre deux notes, tu nommes l’intervalle.", listen: "Écouter" },
      ear:  { label: "À l’oreille",         desc: "Tu écoutes et tu reconnais l’intervalle.", listen: "Réécouter" },
    },
    ch: {
      note: { label: "Construire l’accord", desc: "On te donne l’accord, tu choisis ses notes.", listen: "Écouter" },
      name: { label: "Nommer l’accord",     desc: "On te montre les notes, tu nommes l’accord.", listen: "Écouter" },
      ear:  { label: "À l’oreille",         desc: "Tu écoutes et tu reconnais l’accord.", listen: "Réécouter" },
    },
  };
  const modeInfo = () => MODES[settings.topic][settings.mode];
  function hint() {
    const m = settings.mode;
    if (!isCh()) {
      if (m === "note") return settings.confirm
        ? "Touche la note sur le clavier ou dans la grille, puis Valider. (Ou touche-la deux fois.)"
        : "Touche la note sur le clavier ou dans la grille.";
      return m === "name" ? "Choisis l’intervalle dans la liste." : "Écoute, puis choisis l’intervalle. Tu peux réécouter.";
    }
    if (m === "note") return settings.inv
      ? "Choisis d’abord la note la plus grave (la basse), puis les autres, et Valider."
      : "La fondamentale est déjà allumée. Ajoute les autres notes, puis Valider.";
    const what = settings.inv ? "l’accord et sa position, puis Valider" : "l’accord dans la liste";
    return m === "name" ? `Choisis ${what}.` : `Écoute, puis choisis ${what}.`;
  }
  const modeBtns = document.querySelectorAll("[data-mode]");
  const topicBtns = document.querySelectorAll("[data-topic]");
  const invBtns = document.querySelectorAll("[data-inv]");
  const dirBtns = document.querySelectorAll("[data-dir]");
  function renderModes() {
    topicBtns.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.topic === settings.topic)));
    modeBtns.forEach((b, i) => {
      const mi = MODES[settings.topic][b.dataset.mode];
      b.setAttribute("aria-pressed", String(b.dataset.mode === settings.mode));
      b.innerHTML = `<span class="n">${i + 1}</span><b>${mi.label}</b><small>${mi.desc}</small>`;
    });
    els.qmode.textContent = `${isCh() ? "Accords" : "Intervalles"} · ${modeInfo().label}`;
    els.listenLabel.textContent = modeInfo().listen;
    els.answers.hidden = settings.mode !== "note";
    els.answersIv.hidden = settings.mode === "note";
    els.dirs.hidden = isCh();
    els.invRow.hidden = !isCh();
    invBtns.forEach(b => b.setAttribute("aria-pressed", String((b.dataset.inv === "1") === settings.inv)));
    dirBtns.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.dir === settings.dir)));
    els.setIv.hidden = isCh();
    els.setCh.hidden = !isCh();
    syncButtons();
    renderCheat();
  }
  // « Valider » : construire un accord, donner accord + position, ou confirmer la note choisie
  const needsCheck = () => isCh() ? (settings.mode === "note" || settings.inv) : (settings.mode === "note" && settings.confirm);
  function syncButtons() {
    els.check.hidden = !needsCheck() || answered;
    els.next.hidden = needsCheck() && !answered;
  }
  invBtns.forEach(b => b.addEventListener("click", () => {
    const on = b.dataset.inv === "1";
    if (settings.inv === on) return;
    settings.inv = on; restart();
  }));
  dirBtns.forEach(b => b.addEventListener("click", () => {
    if (settings.dir === b.dataset.dir) return;
    settings.dir = b.dataset.dir; restart();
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
  let invOptBtns = [];
  let picked = [];          // notes choisies, dans l'ordre (construire un accord)
  let choice = null;        // note choisie avant validation (trouver la note)
  let sel = { type: null, inv: null };  // choix en cours (nommer / oreille avec renversements)

  const deOf = name => /^[AEIOUYÉ]/i.test(name) ? "d’" : "de ";
  const laOf = name => /^[aeiouyéèêh]/i.test(name) ? "L’" : "La ";

  // Intervalle : mélodique puis harmonique. Accord : arpège puis plaqué.
  function playCurrent(delay = 0.05, animate = true) {
    const notes = (current.voiced || current.notes).map(n => n.midi);
    const step = isCh() ? 0.3 : 0.55;
    notes.forEach((m, i) => {
      playNote(m, delay + i * step, 1.1);
      if (animate) setTimeout(() => pulse(m), (delay + i * step) * 1000);
    });
    const t = delay + notes.length * step + 0.1;
    notes.forEach(m => playNote(m, t, 1.9, isCh() ? 0.18 : 0.24));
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
      options = items.map(ch => ({ ch, fam: ch.group, label: ch.short, sub: settings.mode === "ear" ? ch.steps.map(s => s.short).join(" · ") : "", test: x => x.id === ch.id }));
    } else if (settings.mode === "ear") {
      // même nombre de demi-tons = même son : un seul bouton
      const bySemis = new Map();
      items.forEach(iv => { if (!bySemis.has(iv.semis)) bySemis.set(iv.semis, []); bySemis.get(iv.semis).push(iv); });
      options = [...bySemis.entries()].sort((a, b) => a[0] - b[0]).map(([semis, list]) => ({
        label: list.length > 1 ? list.map(i => cap(i.short)).join(" / ") : cap(list[0].name),
        sub: list.length > 1 ? "même son" : `${semis} demi-ton${semis > 1 ? "s" : ""}`,
        fam: semis > 12 ? "compound" : "simple",
        test: iv => iv.semis === semis,
      }));
    } else {
      options = items.map(iv => ({ fam: iv.fam, label: cap(iv.name), sub: "", test: x => x.id === iv.id }));
    }
    const fams = isCh() ? CH_FAMS : IV_FAMS;
    // beaucoup de choix : on les range par familles, avec un titre
    const grouped = options.length > 10 && new Set(options.map(o => o.fam)).size > 1;
    function fill(parent, onClick) {
      if (!grouped) return options.map(o => makeBtn(o, onClick, parent));
      parent.className = "answer-stack";
      const out = [];
      fams.forEach(([f, t]) => {
        const list = options.filter(o => o.fam === f);
        if (!list.length) return;
        const h = document.createElement("p"); h.className = "opt-h sub"; h.textContent = t;
        const g = document.createElement("div"); g.className = "answer-grid iv-grid";
        parent.append(h, g);
        list.forEach(o => out.push(makeBtn(o, onClick, g)));
      });
      return out;
    }
    invOptBtns = [];
    if (isCh() && settings.inv) {
      // deux questions : quel accord, et dans quelle position
      els.answersIv.className = "answer-stack";
      const h1 = document.createElement("p"); h1.className = "opt-h"; h1.textContent = "Accord";
      const g1 = document.createElement("div"); g1.className = "answer-grid iv-grid";
      const g1box = document.createElement("div");
      const h2 = document.createElement("p"); h2.className = "opt-h"; h2.textContent = "Position";
      const g2 = document.createElement("div"); g2.className = "answer-grid inv-grid";
      els.answersIv.append(h1, g1box, h2, g2);
      if (grouped) optBtns = fill(g1box, pickType);
      else { g1box.appendChild(g1); optBtns = options.map(o => makeBtn(o, pickType, g1)); }
      const inv = items.filter(invertible);
      const max = inv.length ? Math.max(...inv.map(ch => ch.rel.length)) : 1;
      invOptBtns = INVS.slice(0, max).map((v, i) => makeBtn({ label: v.short, sub: v.hint, inv: i }, pickInv, g2));
      updateCheck();
      return;
    }
    optBtns = fill(els.answersIv, answerOption);
  }
  function pickType(o, b) {
    if (answered) return;
    sel.type = o; optBtns.forEach(x => x.classList.toggle("picked", x === b)); updateCheck();
  }
  function pickInv(o, b) {
    if (answered) return;
    sel.inv = o.inv; invOptBtns.forEach(x => x.classList.toggle("picked", x === b)); updateCheck();
  }

  function setInstr(text) { els.instr.textContent = text; els.instr.hidden = !text; }
  function noQuestion(msg) {
    els.question.textContent = msg;
    setInstr(""); els.feedback.hidden = true;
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
    // quelques intervalles rares ne s'écrivent pas sur certaines notes (il faudrait un triple bémol) : on les évite
    const writable = (r, it, d) => isCh() || !/undefined/.test(spellInterval(r, it, d).name);
    let root, item, dir = 1, tries = 0;
    do {
      root = roots[Math.floor(Math.random() * roots.length)];
      item = settings.focus ? pickWeighted(items) : items[Math.floor(Math.random() * items.length)];
      dir = settings.dir === "down" ? -1 : settings.dir === "both" ? (Math.random() < 0.5 ? 1 : -1) : 1;
    } while (tries++ < 40 && (!writable(root, item, dir)
      || (current && (items.length * roots.length > 1) && current.root === root && current.item === item)));
    if (!writable(root, item, dir)) return noQuestion("Ces intervalles ne s’écrivent pas sur ces notes de départ. Ajoute d’autres notes dans les réglages.");

    const rootName = spell(root.l, root.a);
    if (isCh()) {
      // notes dans l'ordre de l'accord (fondamentale, tierce, quinte, septième, neuvième)
      const notes = [{ pc: root.pc, name: rootName }]
        .concat(item.steps.map(st => { const t = spellInterval(root, st, 1); return { pc: t.pc, name: t.name, semis: st.semis }; }));
      const inv = settings.inv && invertible(item) ? Math.floor(Math.random() * notes.length) : 0;
      // fondamentale : chaque note à son intervalle réel (la neuvième passe l'octave) ;
      // renversement : disposition serrée en partant de la basse
      let voiced;
      if (inv === 0) {
        voiced = notes.slice();
        voiced.forEach(n => { n.midi = BASE + root.pc + (n.semis || 0); });
      } else {
        // la basse, puis les autres notes dans l'ordre, serrées dans l'octave au-dessus d'elle
        const bassN = notes[inv];
        const up = n => ((n.pc - bassN.pc) % 12 + 12) % 12;
        voiced = [bassN, ...notes.filter(n => n !== bassN).sort((a, b) => up(a) - up(b))];
        voiced.forEach(n => { n.midi = BASE + bassN.pc + up(n); });
      }
      const bass = voiced[0];
      const title = chordName(rootName, item) + (settings.inv ? `, ${INVS[inv].name}` : "");
      const sym = chordSym(rootName, item) + (inv ? `/${bass.name}` : "");
      current = { root, item, rootName, rootMidi: notes[0].midi, notes, voiced, inv, bass, title, sym };
    } else {
      const target = spellInterval(root, item, dir);
      // montant : départ dans l'octave de Do4 ; descendant : une octave au-dessus
      const rootMidi = BASE + root.pc + (dir < 0 ? 12 : 0);
      const targetMidi = rootMidi + dir * item.semis;
      current = {
        root, item, dir, target, rootName, rootMidi, targetMidi,
        notes: [{ midi: rootMidi, pc: root.pc, name: rootName }, { midi: targetMidi, pc: target.pc, name: target.name }],
        ivName: item.name + (dir < 0 ? " descendante" : ""),
      };
    }
    answered = false;
    picked = []; choice = null;
    sel = { type: null, inv: null };
    syncButtons();
    qNum++;

    els.eyebrow.textContent = `Question ${qNum}`;
    els.feedback.hidden = true; els.feedback.className = "feedback";
    setInstr(hint());
    els.semis.innerHTML = "";
    els.next.disabled = true;
    clearPiano();
    ansEls.forEach(b => { b.disabled = false; b.classList.remove("correct", "incorrect", "picked"); });

    const m = settings.mode;
    const { rootMidi } = current;
    if (isCh()) {
      const lo = Math.min(...current.voiced.map(n => n.midi)), hi = Math.max(...current.voiced.map(n => n.midi));
      if (m === "note") {
        els.question.innerHTML = `Construis l’accord <span class="int">${fmt(current.title)}</span> ?`;
        frame(rootMidi, rootMidi + 11);
        if (!settings.inv) {
          // sans renversement, la fondamentale est donnée
          ansEls[root.pc].disabled = true;
          mark(rootMidi, "root", rootName);
          playNote(rootMidi, 0.02, 1.2);
        }
        updateCheck();
      } else if (m === "name") {
        frame(lo, hi);
        if (settings.inv) {
          // notes de la basse vers l'aigu, sans dire laquelle est la fondamentale
          els.question.innerHTML = `${current.voiced.map(n => `<span class="nt t">${fmt(n.name)}</span>`).join(", ")} : quel accord${current.item && settings.inv ? ", dans quelle position" : ""} ?`;
          buildOptionButtons(items);
          current.voiced.forEach(n => mark(n.midi, "target", n.name));
        } else {
          els.question.innerHTML = `${current.notes.map((n, i) => `<span class="nt${i ? " t" : ""}">${fmt(n.name)}</span>`).join(", ")} : quel accord ?`;
          buildOptionButtons(items);
          current.notes.forEach((n, i) => mark(n.midi, i ? "target" : "root", n.name));
        }
        playCurrent();
      } else {
        frame(lo, hi);
        els.question.innerHTML = settings.inv ? `Quel accord entends-tu, dans quelle position ?` : `Quel accord entends-tu ?`;
        buildOptionButtons(items);
        playCurrent(0.1, false);
      }
      return;
    }

    if (m === "note") {
      els.question.innerHTML = `${laOf(current.ivName)}<span class="int">${current.ivName}</span> ${deOf(rootName)}<span class="nt">${fmt(rootName)}</span> ?`;
      frame(dir > 0 ? rootMidi : rootMidi - 11, dir > 0 ? rootMidi + 11 : rootMidi);
      mark(rootMidi, "root", rootName);
      updateCheck();
      playNote(rootMidi, 0.02, 1.2);
    } else if (m === "name") {
      els.question.innerHTML = `De <span class="nt">${fmt(rootName)}</span> à <span class="nt t">${fmt(current.target.name)}</span>${dir < 0 ? " en descendant" : ""}, quel intervalle ?`;
      frame(Math.min(rootMidi, current.targetMidi), Math.max(rootMidi, current.targetMidi));
      buildOptionButtons(items);
      mark(rootMidi, "root", rootName);
      mark(current.targetMidi, "target", current.target.name);
      playCurrent();
    } else {
      els.question.innerHTML = `Quel intervalle entends-tu ?`;
      frame(Math.min(rootMidi, current.targetMidi), Math.max(rootMidi, current.targetMidi));
      buildOptionButtons(items);
      playCurrent(0.1, false);
    }
  }

  /* ---------- Marquage des touches ---------- */
  const MARKS = ["root", "target", "wrong", "between", "picked"];
  let marks = new Map(); // midi -> { cls, label }
  function clearPiano() {
    marks = new Map();
    keyEls.forEach(k => k.classList.remove(...MARKS, "press"));
    resetKeyNames();
  }
  function paint(midi) {
    const k = keyEls.get(midi); if (!k) return;
    const mk = marks.get(midi) || [];
    k.classList.remove(...MARKS);
    mk.forEach(x => k.classList.add(x.cls));
    const lab = [...mk].reverse().find(x => x.label);
    const pc = midi % 12;
    if (lab) k.querySelector(".kname").innerHTML = fmt(lab.label);
    else k.querySelector(".kname").textContent = settings.names ? (IS_BLACK[pc] ? "" : PC_LABEL[pc][0]) : (pc === 0 ? "Do" : "");
  }
  const COLORS = ["root", "target", "wrong", "picked"];
  function mark(midi, cls, label) {
    // une seule couleur par touche (la dernière posée l'emporte)
    const mk = (marks.get(midi) || []).filter(x => x.cls !== cls && !(COLORS.includes(cls) && COLORS.includes(x.cls)));
    mk.push({ cls, label });
    marks.set(midi, mk); paint(midi);
  }
  function unmark(midi, cls) {
    marks.set(midi, (marks.get(midi) || []).filter(x => x.cls !== cls)); paint(midi);
  }
  function unmarkAll(cls) { [...marks.keys()].forEach(m => unmark(m, cls)); }
  function redrawMarks() { keyEls.forEach((k, m) => paint(m)); }
  function pulse(midi) {
    const k = keyEls.get(midi); if (!k) return;
    k.classList.add("press");
    clearTimeout(k._t); k._t = setTimeout(() => k.classList.remove("press"), 170);
  }

  /* ---------- Score ---------- */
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
    if (parts) { record(current.item.id, parts.type); if (invertible(current.item)) record(INVS[current.inv].id, parts.inv); }
    else record(current.item.id, ok);
    store.set("stats", stats);
    renderStats(ok);
    renderWeak();
  }

  // montre la réponse sur le clavier ; extra = autres touches à garder dans le cadre (erreurs)
  function revealPiano(extra = []) {
    unmarkAll("picked");
    if (isCh()) {
      const { notes, voiced, item, sym, inv } = current;
      notes.forEach((n, i) => mark(n.midi, i ? "target" : "root", n.name));
      const all = voiced.map(n => n.midi).concat(extra);
      frame(Math.min(...all), Math.max(...all));
      const pos = settings.inv && invertible(item) ? ` · ${INVS[inv].name}, ${bassOf(item, inv)}` : "";
      els.semis.innerHTML = `<b>${fmt(sym)}</b> : ${voiced.map(n => fmt(n.name)).join(" · ")} <span class="soft">(${item.steps.map(s => s.name).join(", ")}${pos})</span>`;
      return;
    }
    const { rootMidi, targetMidi, rootName, target, item, dir } = current;
    for (let m = Math.min(rootMidi, targetMidi) + 1; m < Math.max(rootMidi, targetMidi); m++) mark(m, "between");
    mark(rootMidi, "root", rootName);
    mark(targetMidi, "target", target.name);
    const all = [rootMidi, targetMidi, ...extra];
    frame(Math.min(...all), Math.max(...all));
    els.semis.innerHTML = `${fmt(rootName)} à ${fmt(target.name)}, en ${dir < 0 ? "descendant" : "montant"} : <b>${item.semis} demi-ton${item.semis > 1 ? "s" : ""}</b> (${tonesText(item.semis)})`;
  }

  function finish(ok, html) {
    els.feedback.className = "feedback " + (ok ? "ok" : "ko");
    els.feedback.innerHTML = html;
    els.feedback.hidden = false;
    setInstr("");
    els.next.disabled = false;
    els.check.disabled = true;
    syncButtons();
    if (ok && settings.auto) autoTimer = setTimeout(newQuestion, 2800);
  }
  const tag = ok => `<span class="tag">${ok ? "Juste !" : "Pas tout à fait"}</span>`;

  /* ---------- Trouver la note (intervalles) ---------- */
  // touche où afficher une note choisie dans la grille : dans le sens de l'intervalle
  function noteMidi(pc) {
    const { root, rootMidi, dir } = current;
    const d = dir > 0 ? (pc - root.pc + 12) % 12 : (root.pc - pc + 12) % 12;
    return rootMidi + dir * (d || 12);
  }
  function notePressed(pc, clickedMidi) {
    if (!current || answered || settings.mode !== "note") return;
    if (isCh()) return togglePick(pc);
    if (!settings.confirm) return answerNote(pc, clickedMidi);
    // deuxième touche sur la même note = validation
    if (choice && choice.pc === pc) return answerNote(pc, choice.midi);
    if (choice) unmark(choice.midi, "picked");
    ansEls.forEach(b => b.classList.toggle("picked", +b.dataset.pc === pc));
    const midi = clickedMidi != null && clickedMidi !== current.rootMidi ? clickedMidi : noteMidi(pc);
    choice = { pc, midi };
    mark(midi, "picked", PC_LABEL[pc][0]);
    playNote(midi, 0, 0.9);
    updateCheck();
  }
  function answerNote(pc, clickedMidi) {
    const ok = pc === current.target.pc;
    const { target, rootName, rootMidi, targetMidi } = current;
    score(ok);
    ansEls.forEach(b => { b.disabled = true; b.classList.remove("picked"); });
    ansEls[target.pc].classList.add("correct");
    if (!ok) ansEls[pc].classList.add("incorrect");
    const wm = clickedMidi != null ? clickedMidi : noteMidi(pc);
    revealPiano(ok ? [] : [wm]);
    if (!ok && wm !== rootMidi && wm !== targetMidi) mark(wm, "wrong", PC_LABEL[pc][0]);

    const sameKey = PC_LABEL[target.pc].includes(target.name) ? "" : ` <span class="soft">Même touche que ${PC_LABEL[target.pc].map(fmt).join(" / ")}.</span>`;
    const sentence = `${cap(current.ivName)} ${deOf(rootName)}${fmt(rootName)} : <b>${fmt(target.name)}</b>.${sameKey}`;
    finish(ok, ok ? tag(true) + sentence : `${tag(false)}Tu as mis ${PC_LABEL[pc].map(fmt).join(" / ")}. ${sentence}`);
    playCurrent();
  }

  /* ---------- Construire l'accord ---------- */
  // Les notes choisies s'affichent dans l'octave de la fondamentale (au-dessus d'elle).
  // Avec renversements, la première choisie est la basse (marquée « basse »).
  const pickMidi = pc => current.rootMidi + ((pc - current.root.pc + 12) % 12);
  const needed = () => (settings.inv ? current.notes.length : current.notes.length - 1);
  function drawPicks() {
    unmarkAll("picked");
    ansEls.forEach(b => b.classList.remove("picked"));
    picked.forEach((pc, i) => {
      ansEls[pc].classList.add("picked");
      mark(pickMidi(pc), "picked", PC_LABEL[pc][0] + (settings.inv && i === 0 ? " · basse" : ""));
    });
  }
  function togglePick(pc) {
    if (!settings.inv && pc === current.root.pc) return;
    const i = picked.indexOf(pc);
    if (i >= 0) picked.splice(i, 1);
    else {
      if (picked.length >= needed()) return;
      picked.push(pc);
      playNote(pickMidi(pc), 0, 0.9);
    }
    drawPicks();
    updateCheck();
  }
  function updateCheck() {
    if (!current) return;
    if (!isCh()) { els.check.disabled = !choice; els.check.textContent = "Valider"; return; }
    if (settings.mode === "note") {
      const n = needed();
      els.check.disabled = picked.length !== n;
      els.check.textContent = picked.length === n ? "Valider" : `Valider (${picked.length}/${n})`;
    } else {
      els.check.disabled = !(sel.type !== null && sel.inv !== null);
      els.check.textContent = "Valider";
    }
  }
  function check() {
    if (!current || answered) return;
    if (!isCh()) { if (choice) answerNote(choice.pc, choice.midi); return; }
    if (settings.mode !== "note") return checkNamed();
    if (picked.length !== needed()) return;
    const want = new Set(current.notes.map(n => n.pc));
    const wrong = picked.filter(pc => !want.has(pc));
    const typeOk = wrong.length === 0;
    const bassOk = !settings.inv || picked[0] === current.bass.pc;
    const ok = typeOk && bassOk;
    score(ok, settings.inv ? { type: typeOk, inv: ok } : null);
    ansEls.forEach(b => { b.disabled = true; b.classList.remove("picked"); });
    current.notes.slice(settings.inv ? 0 : 1).forEach(n => ansEls[n.pc].classList.add("correct"));
    wrong.forEach(pc => ansEls[pc].classList.add("incorrect"));
    // les erreurs s'affichent au-dessus de la basse, à côté de l'accord
    const b = current.bass;
    const wrongMidi = wrong.map(pc => b.midi + ((pc - b.pc + 12) % 12)).filter(m => !current.voiced.some(n => n.midi === m));
    revealPiano(wrongMidi);
    wrong.forEach((pc, i) => { if (wrongMidi[i] != null) mark(b.midi + ((pc - b.pc + 12) % 12), "wrong", PC_LABEL[pc][0]); });
    const list = current.voiced.map(n => `<b>${fmt(n.name)}</b>`).join(", ");
    let msg = `${fmt(cap(current.title))} : ${list}.`;
    if (!typeOk) msg += ` <span class="soft">En trop : ${wrong.map(pc => PC_LABEL[pc].map(fmt).join(" / ")).join(", ")}.</span>`;
    else if (!bassOk) msg += ` <span class="soft">Les bonnes notes, mais la basse doit être ${fmt(current.bass.name)} (${bassOf(current.item, current.inv)}).</span>`;
    finish(ok, tag(ok) + msg);
    playCurrent();
  }
  els.check.addEventListener("click", check);

  // Nommer / oreille avec renversements : accord + position
  function checkNamed() {
    if (sel.type === null || sel.inv === null) return;
    // mêmes notes, même basse = même accord (ex. Do6 et Lam7 au 1er renversement) : les deux lectures sont justes
    const target = shape(current.item, current.root.pc, current.inv);
    const exact = sel.type.test(current.item) && sel.inv === current.inv;
    const alt = !exact && sameSound(sel.type.ch, sel.inv, target);
    const ok = exact || alt;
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

  // Modes « nommer » et « à l'oreille » sans deuxième question
  function answerOption(opt, btn) {
    if (!current || answered) return;
    const alt = isCh() && !opt.test(current.item) && sameSound(opt.ch, current.inv, shape(current.item, current.root.pc, current.inv));
    const ok = opt.test(current.item) || alt;
    score(ok);
    optBtns.forEach(b => {
      b.disabled = true;
      if (b._opt.test(current.item) || (alt && b === btn)) b.classList.add("correct");
    });
    if (!ok) btn.classList.add("incorrect");
    revealPiano();
    let sentence;
    if (isCh()) {
      sentence = `${current.notes.map(n => fmt(n.name)).join(", ")} : <b>${fmt(current.title)}</b> <span class="soft">(${fmt(current.sym)})</span>.`;
      if (alt) sentence += ` <span class="soft">Ta lecture aussi est juste : mêmes notes, même basse.</span>`;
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

  // Touche du clavier : « click » ne part que sur un vrai tapotement, pas quand on fait défiler la page
  els.piano.addEventListener("click", e => {
    const k = e.target.closest(".key"); if (!k) return;
    const m = +k.dataset.midi;
    pulse(m);
    if (current && !answered && settings.mode === "note") notePressed(m % 12, m);
    else playNote(m, 0, 1.2);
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
    if (!els.check.hidden && !els.check.disabled) { e.preventDefault(); check(); }
    else if (!els.next.disabled && !els.next.hidden) { e.preventDefault(); newQuestion(); }
  });

  /* ------------------------------------------------------------------ */
  renderChips();
  saveSettings();
  layout();
  renderModes();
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
