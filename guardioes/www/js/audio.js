function note(f, f2, t0, d, type, v) {
  var o = AC.createOscillator(),
    a = AC.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t0);
  o.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t0 + d);
  a.gain.setValueAtTime(v, t0);
  a.gain.exponentialRampToValueAtTime(0.001, t0 + d);
  o.connect(a);
  a.connect(MG);
  o.start(t0);
  o.stop(t0 + d);
}
function hiss(f, t0, d, v) {
  var b = AC.createBuffer(1, Math.ceil(AC.sampleRate * d), AC.sampleRate),
    x = b.getChannelData(0);
  for (var i = 0; i < x.length; i++)
    x[i] = (Math.random() * 2 - 1) * (1 - i / x.length);
  var s = AC.createBufferSource(),
    q = AC.createBiquadFilter(),
    a = AC.createGain();
  s.buffer = b;
  q.type = "bandpass";
  q.frequency.value = f;
  a.gain.value = v;
  s.connect(q);
  q.connect(a);
  a.connect(MG);
  s.start(t0);
}
function hsfx(k, sp) {
  if (mute || !AC || cfg.sfx === 0) return;
  var n = AC.currentTime,
    id = "h" + k + "_" + sp;
  if (n - (last_[id] || 0) < 0.12) return;
  last_[id] = n;
  var f = 140 + k * 23,
    w = ["sine", "square", "triangle", "sawtooth"][k % 4],
    R = [1, 1.5, 0.75, 1.25, 2, 0.5, 1.33],
    G = [0.4, 2, 1, 1.6, 0.7][k % 5],
    N = sp ? 6 + (k % 4) : 1 + (k % 3),
    d = sp ? 0.16 + 0.02 * (k % 5) : 0.05 + 0.015 * (k % 4),
    gap = sp ? 0.07 + 0.01 * (k % 3) : d * 0.6,
    v = w == "square" || w == "sawtooth" ? 0.025 : 0.07;
  for (var i = 0; i < N; i++) {
    var p =
      f *
      R[(i * ((k % 5) + 1) + k) % 7] *
      (sp ? 1 + i * 0.12 * (k % 2 ? 1 : -0.5) : 1);
    note(p, p * G, n + i * gap, d, w, v * (sp ? 1.5 : 1));
  }
  if (k % 3 == 0 || sp)
    hiss(350 + k * 97, n, sp ? 0.5 : 0.07, sp ? 0.12 : 0.05);
}
// Cada voz combina contorno melódico, ritmo e timbre de sua classe.
const motif = [
  [1, 1.5, 2, 0.75],
  [1, 1.125, 1.68, 2.25],
  [1, 0.84, 1.33, 1.5],
  [2, 1.5, 1.25, 1],
  [1, 1.25, 1.5, 2],
  [2, 2.5, 3, 2.5],
  [1, 0.5, 0.67, 1.33],
];
const basicSynth = hsfx;
hsfx = function (k, mode) {
  if (!AC || mute || cfg.sfx === 0) return;
  const time = AC.currentTime,
    type = H[k].ty,
    row = motif[type],
    id = `voice-${k}-${mode}`;
  if (time - (last_[id] ?? -1) < 0.12) return;
  last_[id] = time;
  if (mode !== 2) basicSynth(k, mode);
  const f = 110 * Math.pow(2, (k % 17) / 12),
    beats = [2, 4, 9][mode],
    beat = [0.025, 0.08, 0.105][mode];
  for (let i = 0; i < beats; i++) {
    const n = (i * (1 + (k % 3)) + Math.floor(k / 4)) % 4,
      p = f * row[n] * (i >= 4 ? 2 : 1),
      t = time + beat * i + (i % 2 ? (k % 5) * 0.006 : 0);
    note(
      p,
      p * row[(n + 1) % 4],
      t,
      beat * 2.2,
      [
        "triangle",
        "sine",
        "sawtooth",
        "sine",
        "triangle",
        "square",
        "triangle",
      ][type],
      0.025,
    );
    if (mode === 2 && i % 3 === 0) {
      note(p / 2, p * 0.25, t, 0.43, "triangle", 0.08);
      hiss(260 + 100 * type + i * 80, t, 0.24, 0.08);
    }
  }
};
