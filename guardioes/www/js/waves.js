function spawn(k, boss) {
  var w = S.wave,
    h =
      40 *
      Math.pow(1.17, Math.min(w - 1, 14)) *
      Math.pow(1.045, Math.max(0, w - 15)),
    e = {
      x: -20,
      y: path[0][1],
      i: 1,
      d: 0,
      slow: 0,
      freeze: 0,
      k: k,
      v: 45,
      arm: 0,
      t: 0,
      rad: 13,
      gold: 8 + (w >> 1),
    };
  if (k == 1) {
    h *= 0.6;
    e.v = 80;
  }
  if (k == 2) {
    h *= 1.8;
    e.v = 32;
    e.arm = 6;
  }
  if (k == 3) {
    h *= 0.8;
    e.v = 55;
  }
  h *= [1, 1.25, 1.55, 1.7, 1.9, 2.1, 1, 2.3, 2.5, 2.8, 1.25][L];
  if (k == 4) {
    h *= 1.3;
    e.v = 38;
  }
  if (k == 5) {
    h *= 1.4;
    e.v = 40;
    e.rad = 16;
  }
  if (k == 6) {
    h *= 0.9;
    e.v = 60;
  }
  if (k == 7) {
    h *= 1.5;
    e.v = 40;
    e.arm = 4;
  }
  if (k == 8) {
    h *= 0.8;
    e.v = 70;
  }
  e.el = Math.floor(Math.random() * 5);
  h *= [1, 1.6, 2.4, 3.5][cfg.dif || 0];
  if (L == 8) e.arm += 5;
  if (L == 9) e.v *= 1.18;
  if (boss) {
    e.arrival = S.t;
    h = [900, 2500, 5500][boss - 1] * Math.pow(1.05, Math.max(0, w - 15));
    e.boss = boss;
    e.v = 28;
    e.rad = 24;
    e.gold = 100;
  }
  e.hp = e.max = h;
  S.E.push(e);
  return e;
}
function next() {
  if (S.pause || S.q.length || S.E.length || S.wave >= W || S.over) return;
  var w = ++S.wave;
  if (Math.random() < 0.12) {
    var z = Math.floor(Math.random() * 3);
    if (z == 0) {
      S.q.push([1, 0, 1]);
      S.say = {
        t: 4,
        a: "Evento secreto: Ladrão Dourado",
        b: "Derrote-o antes que fuja!",
      };
    }
    if (z == 1) {
      ore += 15;
      S.say = {
        t: 4,
        a: "Evento secreto: Veio de minério",
        b: "+15 minério para os equipamentos.",
      };
    }
    if (z == 2) {
      S.hp = Math.min(20, S.hp + 5);
      S.say = {
        t: 4,
        a: "Evento secreto: Fonte sagrada",
        b: "O cristal recuperou 5 de vida.",
      };
    }
    save();
  }
  if (L == 6 && w % 25 == 0) {
    var r = roll(5, 2);
    give(r[0], r[1]);
  }
  if (L == 6 && w % 10 == 0) {
    loot(cfg.dif || 0);
  }
  if (w % 4 == 0) {
    var ev = Math.floor(Math.random() * 4);
    if (ev == 0) S.gold += 120;
    if (ev == 1) S.fast = 15;
    if (ev == 2) S.bless = 12;
    if (ev == 3) S.frost = 12;
    S.say = {
      t: 4,
      a: "Evento: " + ["Chuva de ouro", "Eclipse", "Bênção lunar", "Geada"][ev],
      b: [
        "Você ganhou 120 de ouro.",
        "Os inimigos estão mais rápidos!",
        "Suas heroínas atacam em dobro.",
        "Os inimigos estão lentos.",
      ][ev],
    };
  }
  if (w % 5 == 0) {
    var i3 = (w / 5 - 1) % 3,
      t0 = S.T[0] ? H[S.T[0].k].n : "Ren";
    S.say = {
      t: 4,
      a: [
        "Devoradora: Esse cristal tem um cheiro delicioso...",
        "Rainha do Enxame: Meus filhos, avancem!",
        "Titã Carmesim: Ajoelhem-se, pequenas guardiãs!",
      ][i3],
      b:
        t0 +
        ": " +
        [
          "Vai ter que passar por nós primeiro!",
          "Foquem na grandona, os pequenos depois!",
          "Guardiãs não se ajoelham. Ataquem!",
        ][i3],
    };
  }
  if (L == 6 && w > best) {
    best = w;
    save();
    if (w == 100)
      S.say = {
        t: 6,
        a: "Segredo liberado!",
        b: "Astraea entrou para as Guardiãs.",
      };
  }
  for (var i = 0; i < Math.min(30, 8 + w); i++) {
    var pool = [
        [0, 1, 7, 2, 3],
        [0, 1, 3, 8, 2, 4, 5],
        [0, 6, 1, 7, 2, 8, 3, 4, 5],
      ][Math.min(L, 2)],
      k = pool[i % Math.min(pool.length, 1 + Math.ceil(w / 2))];
    S.q.push([k]);
  }
  if (w % 5 == 0) S.q.push([0, ((w / 5 - 1) % 3) + 1]);
  S.sn = 0;
  S.wait = 5;
  ui();
}
