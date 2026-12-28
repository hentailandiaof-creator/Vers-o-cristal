// ===== GUARDIÕES DO CRISTAL — Original Orchestral JRPG Soundtrack =====
// 100% original procedural Web Audio synthesis: layered strings pad, heroic brass/horn lead
// with vibrato, dual-formant atmospheric choir pad, crystal harp/celesta arpeggio, synthesized
// timpani/taiko + crisp noise snare/shaker percussion, and 16-bar evolving A/B harmonic form.
// Single-track switching (zero overlap), pause ducking, independent Music/SFX volume & mute.
var MU = null;
var MU_FILTER = null;
var MU_REVERB_SEND = null;
var curTheme = "menu";
var muStep = 0;
var muTimer = null;
var muPausedDuck = false;
var muLockUntil = 0;
var muNoiseBuf = null;
var muFanfareTimers = [];

var JRPG_THEMES = {
  // Twilight crystal citadel — serene choir, warm strings & shimmering harp
  menu: {
    label: "Santuário do Cristal (Menu)",
    bpm: 92,
    steps: 16,
    root: 261.63, // C4
    scale: [0, 2, 4, 7, 9, 12, 14, 16],
    leadA: [0, 2, 4, 6, 7, 6, 4, 2, 1, 3, 5, 4, 2, 0, -1, 0],
    leadB: [4, 5, 7, 6, 5, 4, 2, 4, 3, 5, 6, 7, 5, 4, 2, 0],
    bassA: [0, null, null, null, -3, null, null, null, -5, null, null, null, -1, null, 0, null],
    bassB: [-2, null, null, null, -5, null, null, null, -3, null, null, null, -4, null, -1, null],
    arp:   [0, 2, 4, 5, 4, 2, 0, 2, -3, 0, 2, 4, 2, 0, -3, 0],
    chordsA: [[0, 2, 4], [-3, 0, 2], [-5, -2, 0], [-1, 1, 3]],
    chordsB: [[-2, 0, 2], [-5, -3, 0], [-3, -1, 1], [-1, 2, 4]],
    inst: "harp_choir",
    perc: "none",
    cutoff: 2400,
    vol: 0.052,
    loop: true,
  },
  // Archive / Encyclopedia — celesta music-box, soft flute & gentle Dorian breeze
  encyclopedia: {
    label: "Arquivos Arcanos (Enciclopédia)",
    bpm: 84,
    steps: 16,
    root: 293.66, // D4
    scale: [0, 2, 3, 5, 7, 9, 10, 12],
    leadA: [4, null, 5, 4, 2, null, 0, 2, 3, null, 4, 3, 2, null, 0, null],
    leadB: [5, null, 7, 5, 4, null, 2, 3, 4, null, 2, 0, 2, null, null, null],
    bassA: [0, null, null, null, -2, null, null, null, -4, null, null, null, -2, null, null, null],
    bassB: [-1, null, null, null, -4, null, null, null, -2, null, null, null, -5, null, null, null],
    arp:   [0, 4, 7, 4, 2, 5, 7, 5, 0, 3, 5, 3, -2, 2, 4, 2],
    chordsA: [[0, 2, 4], [-2, 0, 2], [-4, -2, 0], [-2, 1, 3]],
    chordsB: [[-1, 1, 3], [-4, -2, 1], [-2, 0, 2], [-5, -2, 0]],
    inst: "celesta_choir",
    perc: "soft",
    cutoff: 2700,
    vol: 0.044,
    loop: true,
  },
  // Active Tower Defense Battle — heroic driving brass, soaring strings & war timpani
  battle: {
    label: "Marcha das Guardiãs (Batalha)",
    bpm: 132,
    steps: 16,
    root: 220.0, // A3
    scale: [0, 2, 3, 5, 7, 8, 10, 12],
    leadA: [0, 2, 4, 4, 5, 4, 2, 3, 4, 5, 7, 5, 4, 2, 0, 2],
    leadB: [4, 4, 5, 7, 8, 7, 5, 4, 5, 7, 5, 4, 2, 3, 4, 7],
    bassA: [0, 0, -5, -5, -4, -4, -2, -2, 0, 0, -5, -5, -2, -2, -1, 0],
    bassB: [-4, -4, -2, -2, 0, 0, -5, -5, -2, -2, -1, -1, -5, -4, -2, -1],
    arp:   [0, 4, 7, 4, 0, 4, 7, 4, -2, 2, 5, 2, -1, 2, 5, 7],
    chordsA: [[0, 2, 4], [-5, -3, 0], [-4, -2, 0], [-2, 0, 2]],
    chordsB: [[-4, -2, 1], [-2, 0, 2], [-1, 1, 3], [0, 2, 4]],
    inst: "brass_strings",
    perc: "battle",
    cutoff: 2150,
    vol: 0.048,
    loop: true,
  },
  // Boss Encounter — dramatic minor brass swells, urgent ostinato & thunderous taiko
  boss: {
    label: "Coração do Eclipse (Chefe)",
    bpm: 148,
    steps: 16,
    root: 164.81, // E3
    scale: [0, 1, 3, 5, 7, 8, 11, 12],
    leadA: [0, 0, 3, 1, 0, 4, 3, 1, 0, 3, 5, 6, 5, 4, 3, 1],
    leadB: [4, 4, 6, 5, 4, 7, 6, 5, 4, 3, 1, 3, 5, 4, 1, 0],
    bassA: [0, 0, 0, 7, 0, 0, 5, 3, 1, 1, 4, 1, 0, 0, -1, 0],
    bassB: [1, 1, 4, 1, 0, 0, 5, 3, -1, -1, 2, -1, 0, 3, 1, 0],
    arp:   [0, 3, 7, 10, 0, 3, 7, 12, 1, 5, 8, 5, 0, 3, 7, 6],
    chordsA: [[0, 2, 4], [0, 3, 5], [1, 3, 5], [-1, 2, 4]],
    chordsB: [[1, 3, 5], [0, 2, 4], [-1, 1, 4], [0, 3, 6]],
    inst: "boss_brass",
    perc: "boss",
    cutoff: 1750,
    vol: 0.04,
    loop: true,
  },
  // Summoning Sanctuary / Roulette — mystical chimes, rising celestial choir & harp
  summon: {
    label: "Santuário da Invocação (Roleta)",
    bpm: 108,
    steps: 16,
    root: 329.63, // E4
    scale: [0, 2, 4, 7, 9, 11, 12, 14],
    leadA: [0, 4, 7, 6, 4, 2, 4, null, 2, 5, 7, 6, 5, 4, 2, null],
    leadB: [7, 6, 5, 4, 2, 4, 5, 7, 6, 4, 2, 0, 2, 4, 7, null],
    bassA: [0, null, null, null, -5, null, null, null, -3, null, null, null, -1, null, null, null],
    bassB: [-3, null, null, null, -1, null, null, null, -5, null, null, null, 0, null, null, null],
    arp:   [0, 2, 4, 6, 7, 6, 4, 2, 1, 3, 5, 7, 5, 3, 1, 3],
    chordsA: [[0, 2, 4], [-5, -2, 0], [-3, -1, 1], [-1, 2, 4]],
    chordsB: [[-3, 0, 2], [-1, 1, 3], [-5, -2, 1], [0, 2, 4]],
    inst: "harp_choir",
    perc: "soft",
    cutoff: 3200,
    vol: 0.046,
    loop: true,
  },
  // Victory Fanfare — triumphant brass & timpani cadence (non-looping)
  victory: {
    label: "Fanfarra da Vitória",
    bpm: 136,
    steps: 8,
    root: 293.66, // D4
    scale: [0, 2, 4, 7, 9, 12, 14, 16],
    leadA: [0, 2, 4, 5, 4, 5, 7, 7],
    leadB: [0, 2, 4, 5, 4, 5, 7, 7],
    bassA: [0, null, 0, null, -5, null, 0, 0],
    bassB: [0, null, 0, null, -5, null, 0, 0],
    arp:   [0, 4, 5, 7, 4, 5, 7, 7],
    chordsA: [[0, 2, 4], [0, 2, 4]],
    chordsB: [[0, 2, 4], [0, 2, 4]],
    inst: "brass_strings",
    perc: "fanfare",
    cutoff: 3400,
    vol: 0.068,
    loop: false,
  },
  // Defeat Elegy — somber solo horn, strings & distant timpani
  defeat: {
    label: "Elegia do Cristal (Derrota)",
    bpm: 78,
    steps: 8,
    root: 220.0, // A3
    scale: [0, 2, 3, 5, 7, 8, 10, 12],
    leadA: [4, 3, 2, 1, 0, -1, -2, -5],
    leadB: [4, 3, 2, 1, 0, -1, -2, -5],
    bassA: [0, null, -2, null, -4, null, -5, -5],
    bassB: [0, null, -2, null, -4, null, -5, -5],
    arp:   [4, 2, 0, 2, -2, 0, -5, null],
    chordsA: [[0, 2, 4], [-5, -3, 0]],
    chordsB: [[0, 2, 4], [-5, -3, 0]],
    inst: "celesta_choir",
    perc: "elegy",
    cutoff: 1450,
    vol: 0.056,
    loop: false,
  },
  // Gallery 3D Shrine — serene crystal harp & ethereal strings
  gallery: {
    label: "Salão de Ametista (Galeria)",
    bpm: 88,
    steps: 16,
    root: 349.23, // F4
    scale: [0, 2, 4, 7, 9, 12, 14, 16],
    leadA: [0, null, 2, 4, 5, 4, 2, null, 4, null, 7, 6, 4, 2, 0, null],
    leadB: [7, null, 5, 4, 2, 4, 5, null, 4, 2, 0, 2, 4, 5, 7, null],
    bassA: [0, null, null, null, -3, null, null, null, -5, null, null, null, -2, null, null, null],
    bassB: [-3, null, null, null, -5, null, null, null, -2, null, null, null, 0, null, null, null],
    arp:   [0, 4, 7, 4, 2, 4, 5, 4, -3, 0, 2, 4, -2, 2, 4, 7],
    chordsA: [[0, 2, 4], [-3, 0, 2], [-5, -2, 0], [-2, 0, 2]],
    chordsB: [[-3, 0, 2], [-5, -2, 0], [-2, 1, 3], [0, 2, 4]],
    inst: "celesta_choir",
    perc: "soft",
    cutoff: 2900,
    vol: 0.044,
    loop: true,
  },
  // Offline Raids — driving minor orchestral tension with mystic choir
  raid: {
    label: "Cidadela em Ruínas (Raid)",
    bpm: 142,
    steps: 16,
    root: 196.0, // G3
    scale: [0, 1, 3, 5, 7, 8, 10, 12],
    leadA: [0, 3, 5, 7, 6, 5, 3, 1, 0, 2, 4, 5, 7, 5, 3, 0],
    leadB: [5, 7, 8, 7, 5, 3, 5, 6, 7, 6, 5, 3, 1, 3, 0, 0],
    bassA: [0, 0, 0, -2, -4, -4, -1, -1, 0, 0, 3, 3, -2, -2, -1, 0],
    bassB: [-4, -4, -2, -2, 0, 0, 5, 3, -1, -1, -4, -4, 0, 0, -1, 0],
    arp:   [0, 3, 7, 10, 0, 3, 7, 8, 1, 5, 8, 5, 0, 3, 7, 5],
    chordsA: [[0, 2, 4], [-4, -2, 1], [-2, 0, 2], [0, 2, 4]],
    chordsB: [[-4, -1, 1], [-2, 0, 2], [-1, 1, 3], [0, 3, 5]],
    inst: "boss_brass",
    perc: "boss",
    cutoff: 2050,
    vol: 0.045,
    loop: true,
  },
  // Infinite Mode — cosmic accelerating harp ostinato & soaring lead
  infinite: {
    label: "Ciclo Eterno (Infinito)",
    bpm: 126,
    steps: 16,
    root: 246.94, // B3
    scale: [0, 2, 3, 5, 7, 9, 10, 12],
    leadA: [0, 4, 7, 5, 4, 2, 3, 5, 7, 5, 4, 2, 0, 2, 3, 7],
    leadB: [7, 8, 7, 5, 4, 5, 7, 9, 7, 5, 3, 2, 0, 3, 5, 4],
    bassA: [0, null, 0, -2, -4, null, -4, -2, -5, null, -5, -3, -2, null, -1, 0],
    bassB: [-4, null, -2, 0, -5, null, -3, -1, 0, null, 2, 0, -2, -1, 0, null],
    arp:   [0, 2, 4, 7, 9, 7, 4, 2, -2, 0, 2, 5, 7, 5, 2, 0],
    chordsA: [[0, 2, 4], [-4, -2, 0], [-5, -3, -1], [-2, 0, 2]],
    chordsB: [[-4, -2, 0], [-5, -2, 0], [0, 2, 4], [-2, 0, 3]],
    inst: "harp_choir",
    perc: "battle",
    cutoff: 2650,
    vol: 0.048,
    loop: true,
  },
  // Opening prologue / title theme — luminous harp swell & twilight choir
  title: {
    label: "Prólogo de Íria (Abertura)",
    bpm: 76,
    steps: 16,
    root: 261.63, // C4
    scale: [0, 2, 4, 7, 9, 11, 12, 14],
    leadA: [0, null, 2, 4, 7, null, 5, 4, 2, null, 4, 2, 0, null, null, null],
    leadB: [4, null, 5, 7, 9, null, 7, 5, 4, null, 2, 0, 2, null, 0, null],
    bassA: [0, null, null, null, -3, null, null, null, -5, null, null, null, -1, null, null, null],
    bassB: [-3, null, null, null, -5, null, null, null, -2, null, null, null, 0, null, null, null],
    arp:   [0, 2, 4, 6, 4, 2, 0, 2, -3, 0, 2, 4, 2, 0, -3, 0],
    chordsA: [[0, 2, 4], [-3, 0, 2], [-5, -2, 0], [-1, 1, 3]],
    chordsB: [[-3, 0, 2], [-5, -3, 0], [-2, 0, 2], [0, 2, 4]],
    inst: "harp_choir",
    perc: "none",
    cutoff: 2200,
    vol: 0.048,
    loop: true,
  },
  // Royal Bazaar / Shop — playful warm pizzicato celesta & cozy mercantile bounce
  shop: {
    label: "Bazar das Relíquias (Loja)",
    bpm: 112,
    steps: 16,
    root: 349.23, // F4
    scale: [0, 2, 4, 5, 7, 9, 11, 12],
    leadA: [0, 2, 4, 5, 4, 2, 7, 4, 5, 4, 2, 0, 2, 4, 2, null],
    leadB: [4, 5, 7, 9, 7, 5, 4, 2, 5, 7, 4, 5, 2, 0, 4, null],
    bassA: [0, null, 4, null, -3, null, 0, null, -4, null, 0, null, -1, null, 2, null],
    bassB: [-3, null, 0, null, -5, null, -1, null, -4, null, 0, null, -1, null, 0, null],
    arp:   [0, 4, 2, 5, 4, 7, 5, 2, 0, 3, 2, 5, 4, 2, 0, 2],
    chordsA: [[0, 2, 4], [-3, -1, 2], [-4, -2, 0], [-1, 1, 3]],
    chordsB: [[-3, 0, 2], [-5, -2, 0], [-4, -1, 2], [-1, 2, 4]],
    inst: "celesta_choir",
    perc: "soft",
    cutoff: 3100,
    vol: 0.046,
    loop: true,
  },
  // Campaign War Map — noble marching strings & determined horn melody
  campaign: {
    label: "Crônicas de Guerra (Campanha)",
    bpm: 108,
    steps: 16,
    root: 246.94, // B3
    scale: [0, 2, 3, 5, 7, 9, 10, 12],
    leadA: [0, 2, 4, 2, 5, 4, 2, 0, 3, 5, 7, 5, 4, 2, 3, 0],
    leadB: [4, 5, 7, 5, 4, 3, 2, 4, 5, 7, 8, 7, 5, 4, 2, 0],
    bassA: [0, null, -2, null, -4, null, -2, null, -5, null, -3, null, -2, null, -1, 0],
    bassB: [-4, null, -2, null, 0, null, -2, null, -5, null, -4, null, -2, null, -1, 0],
    arp:   [0, 2, 4, 7, 4, 2, 0, 2, -2, 0, 3, 5, 3, 0, -2, 0],
    chordsA: [[0, 2, 4], [-4, -2, 0], [-5, -3, -1], [-2, 0, 2]],
    chordsB: [[-4, -2, 0], [0, 2, 4], [-5, -2, 0], [-2, 0, 3]],
    inst: "harp_choir",
    perc: "soft",
    cutoff: 2450,
    vol: 0.048,
    loop: true,
  },
  // Arsenal / Team / Inventory / Forge — crystalline forge cadence & poised rhythm
  arsenal: {
    label: "Forja do Santuário (Arsenal)",
    bpm: 98,
    steps: 16,
    root: 293.66, // D4
    scale: [0, 2, 4, 7, 9, 12, 14, 16],
    leadA: [0, 4, 2, 0, 4, 5, 4, null, 2, 5, 4, 2, 0, 2, 4, null],
    leadB: [5, 4, 2, 4, 7, 5, 4, null, 4, 2, 0, 2, 4, 5, 7, null],
    bassA: [0, null, null, 0, -3, null, null, -3, -5, null, null, -5, -1, null, 0, null],
    bassB: [-3, null, null, -3, -5, null, null, -5, -2, null, null, -2, -1, null, 0, null],
    arp:   [0, 2, 4, 7, 5, 4, 2, 0, -3, 0, 2, 4, 2, 0, -1, 0],
    chordsA: [[0, 2, 4], [-3, 0, 2], [-5, -2, 0], [-1, 1, 3]],
    chordsB: [[-3, 0, 2], [-5, -2, 0], [-2, 0, 2], [-1, 2, 4]],
    inst: "celesta_choir",
    perc: "soft",
    cutoff: 2600,
    vol: 0.045,
    loop: true,
  },
};

function semiFreq(root, scale, idx) {
  if (idx == null) return null;
  var len = scale.length;
  var oct = Math.floor(idx / len);
  var mod = ((idx % len) + len) % len;
  return root * Math.pow(2, (scale[mod] + oct * 12) / 12);
}

function gains() {
  if (!AC || !MG || !MU) return;
  var sv = cfg.sv == null ? 1 : cfg.sv;
  var mv = cfg.mv == null ? 1 : cfg.mv;
  var sfxOn = cfg.sfx === 0 ? 0 : 1;
  var musOn = cfg.mus === 0 ? 0 : 1;
  var duck = muPausedDuck ? 0.28 : 1;
  MG.gain.setTargetAtTime(mute ? 0 : sv * sfxOn, AC.currentTime, 0.04);
  MU.gain.setTargetAtTime(mute ? 0 : mv * musOn * duck, AC.currentTime, 0.08);
}

function setPauseDuck(on) {
  muPausedDuck = !!on;
  gains();
}

function getNoiseBuf() {
  if (!AC) return null;
  if (muNoiseBuf) return muNoiseBuf;
  var len = Math.floor(AC.sampleRate * 0.5);
  var buf = AC.createBuffer(1, len, AC.sampleRate);
  var d = buf.getChannelData(0);
  for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  muNoiseBuf = buf;
  return buf;
}

// Generic musical tone with optional vibrato
function muNote(freq, dur, wave, peak, vibHz, vibDepth) {
  if (!AC || !MU_FILTER || !freq || mute || cfg.mus === 0) return;
  var n = AC.currentTime;
  var o = AC.createOscillator();
  var a = AC.createGain();
  o.type = wave;
  o.frequency.setValueAtTime(freq, n);
  if (vibHz && vibDepth) {
    var lfo = AC.createOscillator();
    var lg = AC.createGain();
    lfo.frequency.value = vibHz;
    lg.gain.value = vibDepth;
    lfo.connect(lg);
    lg.connect(o.frequency);
    lfo.start(n);
    lfo.stop(n + dur + 0.04);
  }
  a.gain.setValueAtTime(0.0001, n);
  a.gain.linearRampToValueAtTime(peak, n + Math.min(0.04, dur * 0.18));
  a.gain.exponentialRampToValueAtTime(0.0008, n + dur);
  o.connect(a);
  a.connect(MU_FILTER);
  o.start(n);
  o.stop(n + dur + 0.04);
}

// Orchestral warm strings pad (detuned pair through gentle envelope)
function muStringsChord(freqs, dur, peak) {
  if (!AC || !MU_FILTER || mute || cfg.mus === 0) return;
  var n = AC.currentTime;
  freqs.forEach(function (f) {
    [-6, 6].forEach(function (cents) {
      var o = AC.createOscillator();
      var g = AC.createGain();
      o.type = cents < 0 ? "triangle" : "sawtooth";
      o.frequency.setValueAtTime(f, n);
      o.detune.value = cents;
      g.gain.setValueAtTime(0.0001, n);
      g.gain.linearRampToValueAtTime(peak * (cents < 0 ? 0.65 : 0.25), n + dur * 0.22);
      g.gain.setValueAtTime(peak * (cents < 0 ? 0.52 : 0.2), n + dur * 0.68);
      g.gain.exponentialRampToValueAtTime(0.0005, n + dur + 0.15);
      o.connect(g);
      g.connect(MU_FILTER);
      o.start(n);
      o.stop(n + dur + 0.18);
    });
  });
}

// Ethereal dual-formant vocal choir pad for sanctuary & menu
function muChoirChord(freqs, dur, peak) {
  if (!AC || !MU_FILTER || mute || cfg.mus === 0) return;
  var n = AC.currentTime;
  var f1 = AC.createBiquadFilter();
  f1.type = "bandpass";
  f1.frequency.value = 620;
  f1.Q.value = 2.6;
  var f2 = AC.createBiquadFilter();
  f2.type = "bandpass";
  f2.frequency.value = 1120;
  f2.Q.value = 3.2;
  var cg = AC.createGain();
  cg.gain.setValueAtTime(0.0001, n);
  cg.gain.linearRampToValueAtTime(peak, n + dur * 0.32);
  cg.gain.exponentialRampToValueAtTime(0.0005, n + dur + 0.25);
  f1.connect(cg);
  f2.connect(cg);
  cg.connect(MU_FILTER);
  freqs.forEach(function (f) {
    var o = AC.createOscillator();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(f, n);
    o.detune.value = (Math.random() - 0.5) * 8;
    o.connect(f1);
    o.connect(f2);
    o.start(n);
    o.stop(n + dur + 0.28);
  });
}

// Heroic brass horn lead (sawtooth + triangle with lowpass swell & vibrato)
function muBrass(freq, dur, peak) {
  if (!AC || !MU_FILTER || !freq || mute || cfg.mus === 0) return;
  var n = AC.currentTime;
  var bf = AC.createBiquadFilter();
  bf.type = "lowpass";
  bf.frequency.setValueAtTime(Math.max(420, freq * 1.4), n);
  bf.frequency.linearRampToValueAtTime(Math.min(4800, freq * 5.2), n + 0.08);
  bf.frequency.exponentialRampToValueAtTime(Math.max(480, freq * 2.1), n + dur);
  var bg = AC.createGain();
  bg.gain.setValueAtTime(0.0001, n);
  bg.gain.linearRampToValueAtTime(peak, n + 0.035);
  bg.gain.exponentialRampToValueAtTime(0.0008, n + dur);
  bf.connect(bg);
  bg.connect(MU_FILTER);
  var o1 = AC.createOscillator();
  var o2 = AC.createOscillator();
  o1.type = "sawtooth";
  o2.type = "triangle";
  o1.frequency.setValueAtTime(freq, n);
  o2.frequency.setValueAtTime(freq * 1.003, n);
  var lfo = AC.createOscillator();
  var lg = AC.createGain();
  lfo.frequency.value = 5.4;
  lg.gain.value = freq * 0.008;
  lfo.connect(lg);
  lg.connect(o1.frequency);
  lg.connect(o2.frequency);
  o1.connect(bf);
  o2.connect(bf);
  o1.start(n); o2.start(n); lfo.start(n);
  o1.stop(n + dur + 0.04); o2.stop(n + dur + 0.04); lfo.stop(n + dur + 0.04);
}

// Synthesized orchestral timpani / taiko drum
function muTimpani(freq, dur, peak) {
  if (!AC || !MU || mute || cfg.mus === 0) return;
  var n = AC.currentTime;
  var o = AC.createOscillator();
  var g = AC.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(freq * 1.55, n);
  o.frequency.exponentialRampToValueAtTime(Math.max(45, freq), n + 0.09);
  g.gain.setValueAtTime(peak, n);
  g.gain.exponentialRampToValueAtTime(0.0008, n + dur);
  o.connect(g);
  g.connect(MU);
  o.start(n);
  o.stop(n + dur + 0.03);
}

// Crisp orchestral snare / shaker pulse
function muShaker(dur, peak, cutoffHz) {
  if (!AC || !MU || mute || cfg.mus === 0) return;
  var buf = getNoiseBuf();
  if (!buf) return;
  var n = AC.currentTime;
  var src = AC.createBufferSource();
  src.buffer = buf;
  var fl = AC.createBiquadFilter();
  fl.type = "highpass";
  fl.frequency.value = cutoffHz || 2800;
  var g = AC.createGain();
  g.gain.setValueAtTime(peak, n);
  g.gain.exponentialRampToValueAtTime(0.0008, n + dur);
  src.connect(fl);
  fl.connect(g);
  g.connect(MU);
  src.start(n);
  src.stop(n + dur + 0.02);
}

function clearFanfareTimers() {
  if (muFanfareTimers.length) {
    muFanfareTimers.forEach(function (id) { clearTimeout(id); });
    muFanfareTimers = [];
  }
}

function stopMusic() {
  if (muTimer) {
    clearInterval(muTimer);
    muTimer = null;
  }
  clearFanfareTimers();
}

function runThemeScheduler() {
  stopMusic();
  var th = JRPG_THEMES[curTheme] || JRPG_THEMES.menu;
  var stepMs = Math.round(60000 / th.bpm / 2); // eighth notes
  if (MU_FILTER && AC) {
    MU_FILTER.frequency.setTargetAtTime(th.cutoff, AC.currentTime, 0.15);
  }
  muTimer = setInterval(function () {
    if (!AC || mute || cfg.mus === 0 || document.hidden || AC.state !== "running") return;
    var mapShift =
      curTheme === "battle" && typeof L !== "undefined"
        ? Math.pow(2, ((L % 6) - 1) / 12)
        : 1;
    var root = th.root * mapShift;
    var idx = muStep % th.steps;
    var sectionB = Math.floor(muStep / th.steps) % 2 === 1;
    var stepDur = stepMs / 1000;

    var leadArr = sectionB ? th.leadB : th.leadA;
    var bassArr = sectionB ? th.bassB : th.bassA;
    var chordArr = sectionB ? th.chordsB : th.chordsA;

    // Sustained orchestral strings & optional choir chord every 4 eighth notes
    if (idx % 4 === 0 && chordArr) {
      var cDef = chordArr[Math.floor(idx / 4) % chordArr.length];
      var cFreqs = cDef.map(function (d) { return semiFreq(root * 0.5, th.scale, d); }).filter(Boolean);
      if (cFreqs.length) {
        muStringsChord(cFreqs, stepDur * 4.2, th.vol * 0.34);
        if (th.inst === "harp_choir" || th.inst === "celesta_choir") {
          var choirFreqs = cDef.map(function (d) { return semiFreq(root, th.scale, d); }).filter(Boolean);
          muChoirChord(choirFreqs, stepDur * 4.4, th.vol * 0.42);
        }
      }
    }

    // Lead melody voice
    var lf = semiFreq(root, th.scale, leadArr[idx]);
    if (lf) {
      if (th.inst === "brass_strings" || th.inst === "boss_brass") {
        muBrass(lf, stepDur * 1.95, th.vol * 0.92);
      } else if (th.inst === "celesta_choir") {
        muNote(lf * 2, stepDur * 2.1, "sine", th.vol * 0.52, 4.2, lf * 0.006);
        muNote(lf, stepDur * 2.2, "triangle", th.vol * 0.45);
      } else {
        muNote(lf, stepDur * 2.1, "triangle", th.vol * 0.85, 4.8, lf * 0.005);
      }
    }

    // Deep orchestral bass / cello pulse
    var bf = semiFreq(root * 0.5, th.scale, bassArr[idx]);
    if (bf) muNote(bf, stepDur * 3.1, "triangle", th.vol * 1.2);

    // Sparkling crystal harp / ostinato arpeggio
    var af = semiFreq(root, th.scale, th.arp[idx]);
    if (af) {
      if (th.inst === "boss_brass") {
        muNote(af, stepDur * 0.95, "sawtooth", th.vol * 0.24);
      } else {
        muNote(af * 2, stepDur * 1.35, "sine", th.vol * 0.22);
      }
    }

    // Orchestral percussion layer
    if (th.perc === "battle") {
      if (idx % 4 === 0) muTimpani(root * 0.5, 0.28, th.vol * 1.85);
      if (idx % 4 === 2) muShaker(0.06, th.vol * 0.72, 2400);
      if (idx % 2 === 1) muShaker(0.03, th.vol * 0.28, 4800);
    } else if (th.perc === "boss") {
      if (idx % 2 === 0) muTimpani(root * 0.5 * (idx % 4 === 0 ? 1 : 1.12), 0.26, th.vol * 2.25);
      if (idx % 4 === 2 || idx === 15) muShaker(0.08, th.vol * 0.95, 1900);
    } else if (th.perc === "fanfare") {
      if (idx === 0 || idx === 4 || idx === 7) muTimpani(root * 0.5, 0.35, th.vol * 2.0);
      if (idx === 2 || idx === 6) muShaker(0.09, th.vol * 0.75, 2200);
    } else if (th.perc === "elegy") {
      if (idx === 0 || idx === 6) muTimpani(root * 0.38, 0.55, th.vol * 1.2);
    } else if (th.perc === "soft") {
      if (idx % 8 === 0) muShaker(0.05, th.vol * 0.18, 5200);
    }

    muStep++;
    if (!th.loop && muStep >= th.steps) {
      stopMusic();
    }
  }, stepMs);
}

function setMusicTheme(name, force) {
  if (!JRPG_THEMES[name]) return;
  var leavingStinger = curTheme === "victory" || curTheme === "defeat";
  // Never stay stuck in silence when returning from victory/defeat to menu/campaign/shop
  if (leavingStinger && name !== "victory" && name !== "defeat") {
    muLockUntil = 0;
  }
  if (!force && name === curTheme && muTimer) return;
  if (!force && name !== "victory" && name !== "defeat" && Date.now() < muLockUntil) return;
  // Don't replay the victory/defeat jingle twice back-to-back unless explicitly forced during battle end
  if (!force && (name === "victory" || name === "defeat") && curTheme === name) return;
  clearFanfareTimers();
  curTheme = name;
  muStep = 0;
  if (name === "victory" || name === "defeat") {
    muLockUntil = Date.now() + 3400;
  } else {
    muLockUntil = 0;
  }
  if (AC) {
    if (AC.state === "suspended" && !mute && !document.hidden) {
      try { AC.resume(); } catch (_) {}
    }
    runThemeScheduler();
  }
}

function tone(id, f, f2, d, type, v) {
  if (mute || !AC || cfg.sfx === 0) return;
  var n = AC.currentTime;
  if (n - (last_[id] || 0) < 0.08) return;
  last_[id] = n;
  var o = AC.createOscillator(),
    a = AC.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, n);
  o.frequency.exponentialRampToValueAtTime(Math.max(25, f2), n + d);
  a.gain.setValueAtTime(v, n);
  a.gain.exponentialRampToValueAtTime(0.0008, n + d);
  o.connect(a);
  a.connect(id == "mu" || id == "ba" ? MU : MG);
  o.start(n);
  o.stop(n + d + 0.02);
}

function sfx(y) {
  if (typeof playUiSfx === "function") {
    var map = ["hit", "menu", "explosion", "unlock", "victory"];
    if (map[y]) {
      playUiSfx(map[y]);
      return;
    }
  }
  var t = [
    [700, 120, 0.1, "sawtooth"],
    [900, 300, 0.08, "triangle"],
    [200, 40, 0.3, "square"],
    [1500, 2400, 0.12, "sine"],
    [500, 1000, 0.3, "sine"],
  ][y] || [600, 260, 0.08, "triangle"];
  tone(y, t[0], t[1], t[2], t[3], 0.06);
}

function fanfare(y) {
  clearFanfareTimers();
  if (y === 0) setMusicTheme("defeat", true);
  else if (y === 1) setMusicTheme("victory", true);
  [1, 1.25, 1.5, 2].forEach(function (m, i) {
    var tid = setTimeout(function () {
      tone(
        "f" + i,
        [220, 440, 160, 700, 520][y] * m,
        [440, 880, 80, 1400, 1040][y] * m,
        0.38,
        y == 2 ? "sawtooth" : "triangle",
        0.09,
      );
    }, i * 85);
    muFanfareTimers.push(tid);
  });
}

function sound() {
  if (mute || !window.AudioContext) return;
  if (AC) {
    if (AC.state !== "running") AC.resume();
    if (!muTimer) runThemeScheduler();
    return;
  }
  AC = new AudioContext();
  MG = AC.createGain();
  MG.connect(AC.destination);
  MU = AC.createGain();
  MU_FILTER = AC.createBiquadFilter();
  MU_FILTER.type = "lowpass";
  MU_FILTER.frequency.value = 2400;
  MU_FILTER.Q.value = 0.7;
  MU_FILTER.connect(MU);
  MU.connect(AC.destination);
  gains();
  runThemeScheduler();

  // Gentle ambient breeze bed (soft & unobtrusive)
  var b = AC.createBuffer(1, AC.sampleRate * 4, AC.sampleRate),
    d = b.getChannelData(0),
    v = 0;
  for (var i = 0; i < d.length; i++) {
    v = (v + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    d[i] = v * (1.1 + Math.sin((i / d.length) * 6.283) * 0.4);
  }
  var w = AC.createBufferSource(),
    a = AC.createGain();
  w.buffer = b;
  w.loop = true;
  a.gain.value = 0.03;
  w.connect(a);
  a.connect(MG);
  w.start();
}

document.addEventListener("visibilitychange", function () {
  if (!AC) return;
  if (document.hidden || mute) AC.suspend();
  else AC.resume();
});
