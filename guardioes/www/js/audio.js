// ===== GUARDIÕES DO CRISTAL — Class-Typed Combat & UI SFX =====
function note(f, f2, t0, d, type, v) {
  if (!AC || !MG) return;
  var o = AC.createOscillator(),
    a = AC.createGain();
  o.type = type;
  o.frequency.setValueAtTime(Math.max(30, f), t0);
  o.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t0 + d);
  a.gain.setValueAtTime(0.0001, t0);
  a.gain.linearRampToValueAtTime(v, t0 + 0.008);
  a.gain.exponentialRampToValueAtTime(0.0008, t0 + d);
  o.connect(a);
  a.connect(MG);
  o.start(t0);
  o.stop(t0 + d + 0.02);
}

function hiss(f, t0, d, v, qVal) {
  if (!AC || !MG) return;
  var len = Math.max(128, Math.ceil(AC.sampleRate * d));
  var b = AC.createBuffer(1, len, AC.sampleRate),
    x = b.getChannelData(0);
  for (var i = 0; i < x.length; i++)
    x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / x.length, 1.4);
  var s = AC.createBufferSource(),
    q = AC.createBiquadFilter(),
    a = AC.createGain();
  s.buffer = b;
  q.type = "bandpass";
  q.frequency.value = f;
  q.Q.value = qVal || 1.2;
  a.gain.value = v;
  s.connect(q);
  q.connect(a);
  a.connect(MG);
  s.start(t0);
}

// Distinct JRPG UI & Feedback Sound Effects
function playUiSfx(kind) {
  if (mute || !AC || cfg.sfx === 0) return;
  var n = AC.currentTime;
  if (n - (last_["ui_" + kind] || 0) < 0.07) return;
  last_["ui_" + kind] = n;
  switch (kind) {
    case "menu":
      note(660, 880, n, 0.07, "triangle", 0.055);
      break;
    case "select":
      note(587, 987, n, 0.09, "sine", 0.06);
      note(880, 1174, n + 0.035, 0.08, "triangle", 0.035);
      break;
    case "equip":
      note(440, 660, n, 0.08, "triangle", 0.06);
      note(880, 1320, n + 0.06, 0.14, "sine", 0.055);
      hiss(2400, n, 0.06, 0.03, 2.5);
      break;
    case "unlock":
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
        note(f, f * 1.02, n + i * 0.065, 0.24, "triangle", 0.065);
      });
      break;
    case "secret":
      [523.25, 659.25, 783.99, 987.77, 1318.5, 1567.98].forEach(function (f, i) {
        note(f, f * 1.01, n + i * 0.06, 0.48, i % 2 ? "sine" : "triangle", 0.075);
      });
      hiss(3200, n + 0.12, 0.55, 0.055, 2.0);
      break;
    case "hit":
      note(240, 72, n, 0.09, "triangle", 0.08);
      hiss(900, n, 0.06, 0.05, 1.0);
      break;
    case "dodge":
      note(920, 420, n, 0.11, "sine", 0.045);
      hiss(1800, n, 0.08, 0.04, 2.2);
      break;
    case "explosion":
      note(140, 36, n, 0.34, "sawtooth", 0.085);
      hiss(420, n, 0.32, 0.11, 0.8);
      break;
    case "sword":
      hiss(2100, n, 0.1, 0.08, 1.8);
      note(780, 190, n, 0.11, "sawtooth", 0.045);
      break;
    case "bow":
      note(520, 180, n, 0.08, "triangle", 0.05);
      hiss(2900, n + 0.02, 0.08, 0.055, 2.4);
      break;
    case "pistol":
      hiss(1300, n, 0.09, 0.11, 0.9);
      note(320, 58, n, 0.1, "square", 0.06);
      break;
    case "magic":
      note(620, 1280, n, 0.18, "sine", 0.055);
      note(930, 1860, n + 0.04, 0.16, "triangle", 0.035);
      hiss(3400, n, 0.16, 0.035, 3.0);
      break;
    case "summon":
      [392, 523.25, 659.25, 1046.5].forEach(function (f, i) {
        note(f, f * 1.15, n + i * 0.055, 0.3, "sine", 0.05);
      });
      break;
    case "victory":
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
        note(f, f, n + i * 0.08, 0.35, "triangle", 0.07);
      });
      break;
    case "defeat":
      [392, 349.23, 293.66, 220].forEach(function (f, i) {
        note(f, f * 0.96, n + i * 0.14, 0.38, "sine", 0.065);
      });
      break;
    case "crit":
      hiss(3000, n, 0.12, 0.09, 2.2);
      note(980, 320, n, 0.11, "sawtooth", 0.06);
      note(1480, 1980, n + 0.02, 0.09, "triangle", 0.05);
      break;
    case "evolve":
    case "transform":
      [392, 493.88, 587.33, 783.99, 1046.5, 1318.5].forEach(function (f, i) {
        note(f, f * 1.04, n + i * 0.075, 0.42, i % 2 ? "sine" : "triangle", 0.07);
      });
      hiss(2400, n + 0.18, 0.5, 0.05, 1.8);
      break;
    case "fusion":
      note(180, 960, n, 0.38, "sawtooth", 0.06);
      [523.25, 659.25, 783.99, 987.77, 1318.5, 1567.98].forEach(function (f, i) {
        note(f, f, n + 0.25 + i * 0.055, 0.45, "sine", 0.075);
      });
      hiss(3600, n + 0.25, 0.45, 0.07, 1.6);
      break;
    case "reward":
      [659.25, 880, 1046.5, 1318.5].forEach(function (f, i) {
        note(f, f, n + i * 0.06, 0.28, "triangle", 0.065);
      });
      break;
    case "raid_phase":
      note(110, 55, n, 0.45, "sawtooth", 0.095);
      hiss(800, n, 0.4, 0.09, 0.9);
      break;
  }
}

// Distinct attack SFX mapped by hero combat animation family & weapon
function hsfx(k, mode) {
  if (mute || !AC || cfg.sfx === 0) return;
  var n = AC.currentTime;
  var id = "h" + k + "_" + mode;
  if (n - (last_[id] || 0) < 0.11) return;
  last_[id] = n;

  var fam = typeof animFamily === "function" ? animFamily(k) : "corpo";
  var hero = typeof H !== "undefined" ? H[k] : null;
  var w = hero ? hero.w : "";
  var pitch = Math.pow(2, ((k % 9) - 4) / 24);
  var boost = mode === 2 ? 1.5 : mode === 1 ? 1.2 : 1;

  if (mode === 2) {
    // Ultimate crescendo layer
    hiss(1600, n, 0.42, 0.085, 1.4);
    note(180 * pitch, 60, n, 0.45, "triangle", 0.09);
  }

  if (w === "🔫" || k === 6 || k === 32) {
    hiss(1250 * pitch, n, 0.09, 0.09 * boost, 0.9);
    note(310 * pitch, 55, n, 0.11, "square", 0.055);
  } else if (fam === "espadachim" || fam === "neko") {
    hiss(2200 * pitch, n, 0.11, 0.075 * boost, 1.8);
    note(720 * pitch, 190 * pitch, n, 0.11, "sawtooth", 0.036 * boost);
    if (mode > 0) note(1080 * pitch, 340 * pitch, n + 0.04, 0.14, "triangle", 0.05);
  } else if (fam === "arqueiro") {
    note(540 * pitch, 190 * pitch, n, 0.075, "triangle", 0.05 * boost);
    hiss(2800 * pitch, n + 0.02, 0.085, 0.05 * boost, 2.3);
  } else if (fam === "dragao") {
    note(170 * pitch, 52, n, 0.24 * boost, "sawtooth", 0.06 * boost);
    hiss(520 * pitch, n, 0.28 * boost, 0.095 * boost, 0.85);
  } else if (fam === "mago") {
    note(620 * pitch, 1240 * pitch, n, 0.16, "sine", 0.048 * boost);
    note(930 * pitch, 1680 * pitch, n + 0.035, 0.14, "triangle", 0.03 * boost);
    hiss(3200, n, 0.12, 0.03, 2.8);
  } else if (fam === "invocador") {
    note(440 * pitch, 660 * pitch, n, 0.18, "sine", 0.048 * boost);
    note(660 * pitch, 880 * pitch, n + 0.05, 0.2, "triangle", 0.036 * boost);
  } else {
    note(280 * pitch, 95, n, 0.09, "triangle", 0.065 * boost);
    hiss(1100, n, 0.06, 0.045, 1.1);
  }
}
