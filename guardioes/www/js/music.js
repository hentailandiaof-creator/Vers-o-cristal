var MU;
function gains() {
  if (MG) {
    MG.gain.value = cfg.sv == null ? 1 : cfg.sv;
    MU.gain.value = cfg.mv == null ? 1 : cfg.mv;
  }
}
setInterval(function () {
  if (!AC || mute || cfg.mus === 0 || document.hidden) return;
  var m = M.style.display != "none",
    i = m ? 0 : (L % 10) + 1,
    song = [
      "0 7 12 16 14 12 7 4",
      "0 4 7 9 7 4 2 4",
      "0 1 5 7 8 7 5 1",
      "0 3 7 10 12 10 7 3",
      "0 0 6 7 0 0 10 6",
      "0 3 5 6 7 10 7 5",
      "0 4 7 11 12 11 7 4",
      "0 7 3 10 5 12 7 15",
      "0 1 3 1 6 5 3 1",
      "0 2 7 9 7 2 0 -5",
      "0 7 12 19 16 12 14 11",
    ][i].split(" "),
    n = +song[mi % 8] + (mi % 32 > 15 ? 5 : 0),
    f =
      [262, 220, 247, 196, 175, 147, 294, 165, 139, 196, 330][i] *
      Math.pow(2, n / 12),
    o = cfg.sfx;
  if (i && [2, 6].indexOf(i) >= 0 && mi % 2) {
    mi++;
    return;
  }
  cfg.sfx = 1;
  last_.mu = last_.ba = 0;
  tone(
    "mu",
    f,
    f,
    m ? 0.7 : 0.3,
    [
      "triangle",
      "triangle",
      "sine",
      "square",
      "sawtooth",
      "triangle",
      "sine",
      "square",
      "triangle",
      "square",
      "sine",
    ][i],
    i == 3 || i == 4 || i == 7 ? 0.025 : 0.06,
  );
  if (mi % 4 == 0) tone("ba", f / 2, f / 2, 0.8, "sine", 0.09);
  cfg.sfx = o;
  mi++;
}, 260);
function tone(id, f, f2, d, type, v) {
  if (mute || !AC || !cfg.sfx) return;
  var n = AC.currentTime;
  if (n - (last_[id] || 0) < 0.09) return;
  last_[id] = n;
  var o = AC.createOscillator(),
    a = AC.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, n);
  o.frequency.exponentialRampToValueAtTime(f2, n + d);
  a.gain.setValueAtTime(v, n);
  a.gain.exponentialRampToValueAtTime(0.001, n + d);
  o.connect(a);
  a.connect(id == "mu" || id == "ba" ? MU : MG);
  o.start(n);
  o.stop(n + d);
}
function sfx(y) {
  var t = [
    [700, 120, 0.1, "sawtooth"],
    [900, 300, 0.08, "triangle"],
    [200, 40, 0.3, "square"],
    [1500, 2400, 0.12, "sine"],
    [500, 1000, 0.3, "sine"],
  ][y];
  tone(y, t[0], t[1], t[2], t[3], 0.06);
}
function fanfare(y) {
  [1, 1.25, 1.5, 2].forEach(function (m, i) {
    setTimeout(function () {
      tone(
        "f" + i,
        [220, 440, 160, 700, 520][y] * m,
        [440, 880, 80, 1400, 1040][y] * m,
        0.4,
        y == 2 ? "sawtooth" : "triangle",
        0.12,
      );
    }, i * 90);
  });
}
function sound() {
  if (mute || !window.AudioContext) return;
  if (AC) {
    AC.resume();
    return;
  }
  AC = new AudioContext();
  MG = AC.createGain();
  MG.connect(AC.destination);
  MU = AC.createGain();
  MU.connect(AC.destination);
  gains();
  var b = AC.createBuffer(1, AC.sampleRate * 4, AC.sampleRate),
    d = b.getChannelData(0),
    v = 0;
  for (var i = 0; i < d.length; i++) {
    v = (v + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    d[i] = v * (1.5 + Math.sin((i / d.length) * 6.283));
  }
  var w = AC.createBufferSource(),
    a = AC.createGain();
  w.buffer = b;
  w.loop = true;
  a.gain.value = 0.08;
  w.connect(a);
  a.connect(MG);
  w.start();
  setInterval(function () {
    if (L < 2 && !document.hidden) {
      tone("bird", 2200 + Math.random() * 900, 3200, 0.12, "sine", 0.025);
    }
  }, 3500);
}
document.addEventListener("visibilitychange", function () {
  if (AC) document.hidden || mute ? AC.suspend() : AC.resume();
});
