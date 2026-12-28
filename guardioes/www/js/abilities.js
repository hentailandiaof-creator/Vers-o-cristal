function hit(e, d) {
  if (!e || e.shield || !Number.isFinite(d)) return;
  d =
    Math.max(
      1,
      d *
        (0.85 + Math.random() * 0.3) *
        (cur == null || e.el == null
          ? 1
          : ADV[cur % 5] == e.el
            ? 1.5
            : ADV[e.el] == cur % 5
              ? 0.7
              : 1) -
        (Number.isFinite(e.arm) ? e.arm : 0),
    ) * (e.weak > 0 ? 1.3 : 1);
  if (!Number.isFinite(d)) return;
  e.owner = cur;
  e.hp -= d;
  S.F.push({
    x: e.x + Math.random() * 20 - 10,
    y: e.y - 22,
    s: d >= 1000 ? (d / 1000).toFixed(1) + "K" : Math.round(d),
    t: 0.7,
    big: 1,
  });
}
function near(a, b, r) {
  return Math.hypot(a.x - b.x, a.y - b.y) <= r;
}
function buff(h) {
  var m = 1;
  S.T.forEach(function (o) {
    var a = H[o.k];
    if (a.ty == 4 && near(o, h, a.r)) m = Math.max(m, a.b + 0.1 * o.l);
  });
  return m * power(h);
}
function st(h) {
  var a = H[h.k];
  if (h.k != 34) return a;
  var b = null,
    bd = 1e9;
  S.T.forEach(function (o) {
    var d = Math.hypot(o.x - h.x, o.y - h.y);
    if (o != h && o.k != 34 && H[o.k].ty < 4 && d < bd) {
      bd = d;
      b = H[o.k];
    }
  });
  return b
    ? {
        n: a.n,
        ty: b.ty,
        r: b.r,
        d: b.d * 0.8,
        cd: b.cd,
        air: b.air,
        sp: b.sp,
        slow: b.slow,
        col: b.col,
        s: a.s,
      }
    : a;
}
function foes(h) {
  var a = st(h);
  return S.E.filter(function (e) {
    return (
      e.hp > 0 && near(h, e, a.r * (1 + bonus(h.k, 2))) && (e.k != 3 || a.air)
    );
  }).sort(function (x, y) {
    return y.d - x.d;
  });
}
function fx(x, y, r, col) {
  S.F.push({ x: x, y: y, r: r, col: col, t: 0.4 });
}
function special(h) {
  var a = H[h.k],
    p = power(h) * a.d * (1 + 0.7 * (h.l - 1));
  if (h.sc > 0 || S.pause) return;
  var f = foes(h);
  if (a.ty < 2 && !f.length) {
    S.F.push({ s: "Sem alvo no alcance", t: 1, x: h.x, y: h.y - 32 });
    return;
  }
  h.anim = S.t;
  h.q = 0;
  h.cast = S.t;
  if (h.k === 36) S.ward = Math.max(2, S.ward || 0);
  if (h.k === 37) f.slice(1, 4).forEach((e) => hit(e, p * 3));
  if (h.k === 38) S.hp = Math.min(20, S.hp + 3);
  if (h.k === 39) S.frost = 9;
  cur = h.k;
  hsfx(h.k, 1);
  if (cfg.voz !== 0 && !mute && window.A) {
    try {
      A.say(
        [
          ["Sem piedade!", "Sinta a lâmina!", "Abram caminho!", "Rápida demais pra você!", "Daqui ninguém passa!"],
          ["Na mira!", "Um disparo, uma queda!", "Não vai escapar!", "Peguei você!", "Chuva de disparos!"],
          ["Queimem!", "Que o céu desabe!", "Poder total!", "Sumam daqui!", "Explosão arcana!"],
          ["Congelem!", "Devagarinho aí!", "O tempo é meu!", "Nem um passo!", "Inverno chegou!"],
          ["Força, meninas!", "Estou com vocês!", "Luz, nos proteja!", "Levantem-se!", "Juntas vencemos!"],
          ["Hora de lucrar!", "Ouro caindo!", "Essa é por minha conta!", "Cofre cheio!", "Ka-ching!"],
          ["Venham, amigos!", "Ao ataque, tropa!", "Levantem!", "Minha horda!", "Cerquem todos!"],
        ][a.ty][Math.floor(Math.random() * 5)],
        0.75 + (h.k % 9) * 0.08 + Math.random() * 0.15,
        cfg.sv == null ? 1 : cfg.sv,
      );
    } catch (_) {}
  }
  var activeUltFx = S.F.filter(function (o) { return o.fx != null && o.fx >= 100; }).length;
  if (activeUltFx < 2) {
    S.F.push({
      fx: { 2: 2, 3: 3, 9: 7, 1: 8, 18: 9, 16: 10, 17: 11 }[h.k] || 100 + h.k,
      x: h.x,
      y: h.y,
      c: a.col || "#9a5cff",
      ty: a.ty,
      el: h.k % 5,
      dur: { 2: 1, 3: 1, 9: 1, 1: 1, 18: 1, 16: 1, 17: 1 }[h.k] ? 1.8 : 1.45,
      t: { 2: 1, 3: 1, 9: 1, 1: 1, 18: 1, 16: 1, 17: 1 }[h.k] ? 1.8 : 1.45,
    });
  }
  S.shake = cfg.shake === 0 ? 0 : Math.min(0.28, (S.shake || 0) + 0.18);
  S.ultBanner = {
    heroId: h.k,
    hero: a.n,
    name: a.s || a.ultName || "Especial",
    col: a.col || "#9a5cff",
    t: 0.75,
    dur: 0.75,
  };
  p *= (1 + 0.08 * ((meta[h.k] || 1) - 1)) * (h.fu || 1);
  if (a.ty == 6) {
    for (var n = 0; n < 8; n++) minion(h, p, n * 16);
  } else if (a.ty == 5) S.gold += 80 * h.l;
  else if (a.ty == 4) {
    S.bless = 5;
    S.hp = Math.min(20, S.hp + 2);
  } else if (a.ty == 3) {
    S.E.forEach(function (e) {
      e.freeze = e.boss ? 1.5 : 3;
    });
  } else if (a.ty == 2) {
    S.E.forEach(function (e) {
      hit(e, p * 5);
    });
  } else {
    if (!f.length) return;
    if (a.ty == 0)
      f.forEach(function (e) {
        hit(e, p * 6);
      });
    else
      hit(
        f.sort(function (x, y) {
          return y.hp - x.hp;
        })[0],
        p * 9,
      );
  }
  h.sc = talents[h.k] === 2 ? 16 : 20;
  burst(h.x, h.y, a.col, 18);
  S.E.slice(0, 12).forEach(function (e) {
    burst(e.x, e.y, a.col, 4);
  });
  fx(h.x, h.y, a.ty == 2 || a.ty == 3 ? 380 : a.r, a.col);
  S.F.push({ x: h.x, y: h.y - 40, s: (a.s || "Especial") + "!", t: 1.05 });
  S._uiDirty = true;
}
var NMS =
  "Lâmina Rubra|Chuva de Flechas|Chuva de Meteoros|Nevasca Real|Hino da Aurora|Dragão de Aço|Bombardeio|Dança dos Leques|Grimório Sombrio|Chuva de Espadas|Lobos Espectrais|Flecha Maldita|Ciclone|Marcha dos Golens|Correntes Loucas|Frascos Voláteis|Tempestade de Raios|Pilares Sagrados|Buraco Negro|Constelação|Cofre Celeste|Mil Adagas|Engenhocas|Véu Violeta|Cura Milagrosa|Trança Solar|Supernova|Zero Absoluto|Raízes Antigas|Leque Lunar|Enxame Feérico|Beijo do Abismo|Ossada Infernal|Eco Infinito|Reflexo Perfeito|Sopro do Dragão|Égide de Cristal|Lâmina do Eclipse|Manto Lunar|Maré do Abismo".split(
    "|",
  );
H.forEach(function (a, k) {
  if (NMS[k]) a.s = NMS[k];
});
// Anime-grade ultimate choreography (ZERO shadowed Unicode fillText stalls — pure fast vector geometry!)
function drawSigilRing(cx, cy, rx, ry, rot, col, sides) {
  g.save();
  g.translate(cx, cy);
  g.scale(1, ry / Math.max(1, rx));
  g.rotate(rot);
  g.strokeStyle = col;
  g.lineWidth = 2.4;
  g.beginPath();
  g.arc(0, 0, rx, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  for (var i = 0; i <= sides; i++) {
    var a = (i / sides) * Math.PI * 2;
    var px = Math.cos(a) * rx * 0.86, py = Math.sin(a) * rx * 0.86;
    if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
  }
  g.stroke();
  g.beginPath();
  g.arc(0, 0, rx * 0.56, 0, Math.PI * 2);
  g.stroke();
  g.restore();
}
function drawStar4(x, y, r, col) {
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(x, y - r); g.lineTo(x + r * 0.28, y - r * 0.28);
  g.lineTo(x + r, y); g.lineTo(x + r * 0.28, y + r * 0.28);
  g.lineTo(x, y + r); g.lineTo(x - r * 0.28, y + r * 0.28);
  g.lineTo(x - r, y); g.lineTo(x - r * 0.28, y - r * 0.28);
  g.closePath();
  g.fill();
}
function proc(f) {
  var n = f.fx - 100;
  var dur = f.dur || 1.45;
  var p = Math.max(0, Math.min(1, 1 - f.t / dur));
  var c = f.c || "#9a5cff";
  var hero = typeof H !== "undefined" ? H[n] : null;
  var ty = f.ty != null ? f.ty : (hero ? hero.ty : 0);
  var qLv = typeof quality === "function" ? quality() : 2;
  var count = [10, 16, 24, 30][Math.min(3, Math.max(0, qLv))];
  var env = p < 0.16 ? p / 0.16 : p > 0.78 ? (1 - p) / 0.22 : 1;

  g.save();
  // Explicitly disable expensive Canvas shadowBlur inside particle loops (fixes Android WebView freeze!)
  g.shadowBlur = 0;

  // Dramatic soft anime backdrop tint
  g.globalAlpha = 0.26 * env;
  g.fillStyle = ty === 4 ? "#1d1038" : ty === 5 ? "#2e1e06" : ty === 3 ? "#0c223c" : "#120622";
  g.fillRect(0, 0, 800, 450);

  // Phase 1: Anticipation glowing rune circle & light pillar centered on caster
  g.globalAlpha = Math.max(0, env * 0.9);
  var sides = 3 + (n % 5);
  var ringR = 34 + p * (ty === 4 ? 128 : 96);
  drawSigilRing(f.x, f.y + 18, ringR, ringR * 0.38, p * 2.6, c, sides);
  drawSigilRing(f.x, f.y + 18, ringR * 0.72, ringR * 0.28, -p * 3.2, "#fff5cc", sides);

  var beamW = (26 + Math.sin(p * Math.PI) * 34) * (hero && hero.divine ? 1.4 : 1);
  var bgGrad = g.createLinearGradient(f.x - beamW, 0, f.x + beamW, 0);
  bgGrad.addColorStop(0, "rgba(255,255,255,0)");
  bgGrad.addColorStop(0.5, c);
  bgGrad.addColorStop(1, "rgba(255,255,255,0)");
  g.globalAlpha = Math.sin(p * Math.PI) * 0.55;
  g.fillStyle = bgGrad;
  g.fillRect(f.x - beamW, 0, beamW * 2, f.y + 28);

  // Phase 2: Class-specific anime impact choreography
  g.globalAlpha = env;
  if (ty === 4) {
    // Support: radiant sanctuary cross-waves + rising healing lotus petals + protective golden dome
    var domeR = 30 + p * 175;
    g.strokeStyle = "#fff5c8";
    g.lineWidth = 3.2 * (1 - p * 0.5);
    g.beginPath();
    g.ellipse(f.x, f.y + 12, domeR, domeR * 0.42, 0, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = c;
    g.lineWidth = 2;
    g.beginPath();
    g.arc(f.x, f.y + 6, domeR * 0.62, Math.PI, Math.PI * 2);
    g.stroke();
    for (var i = 0; i < count; i++) {
      var ang = (i / count) * Math.PI * 2 + p * 2.2;
      var rr = 28 + ((i * 23 + p * 140) % 150);
      var px = f.x + Math.cos(ang) * rr;
      var py = f.y - p * 95 + Math.sin(ang) * rr * 0.36;
      drawStar4(px, py, 5 + (i % 3) * 2.5, i % 2 ? "#fff6c2" : c);
    }
    // Gentle ally blessing rings without allocating any timers or loops on S.E
    if (S && S.T) {
      for (var ti = 0; ti < Math.min(8, S.T.length); ti++) {
        var al = S.T[ti];
        if (!al) continue;
        g.strokeStyle = "#ffe98c";
        g.lineWidth = 2;
        g.beginPath();
        g.ellipse(al.x, al.y + 20, 18 + p * 22, 7 + p * 9, 0, 0, Math.PI * 2);
        g.stroke();
      }
    }
  } else if (ty === 5) {
    // Economy: golden coin arcs & radiant treasure crest
    for (var i = 0; i < count; i++) {
      var ang = (i / count) * Math.PI * 2;
      var rr = 20 + p * (70 + (i % 4) * 24);
      var gx = f.x + Math.cos(ang) * rr;
      var gy = f.y - Math.sin(p * Math.PI) * (50 + (i % 5) * 18) + Math.sin(ang) * rr * 0.28;
      g.fillStyle = "#ffd95c";
      g.beginPath();
      g.ellipse(gx, gy, 5.5, 6.5, p * 6 + i, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "#fff8d6";
      g.lineWidth = 1.4;
      g.stroke();
    }
  } else if (ty === 0) {
    // Melee / Warrior: dramatic crescent blade slashes radiating outward
    for (var s = 0; s < 3; s++) {
      var sp = Math.max(0, Math.min(1, p * 1.4 - s * 0.18));
      if (sp <= 0 || sp >= 1) continue;
      g.strokeStyle = s === 1 ? "#fff" : c;
      g.lineWidth = (10 - s * 2.5) * (1 - sp * 0.7);
      g.lineCap = "round";
      g.beginPath();
      g.arc(f.x, f.y, 48 + sp * 115 + s * 16, -1.2 + s * 2.1 + sp * 1.8, 0.9 + s * 2.1 + sp * 1.8);
      g.stroke();
    }
    for (var i = 0; i < count; i++) {
      var ang = (i / count) * Math.PI * 2 + p * 3.1;
      var rr = 40 + p * 160;
      drawStar4(f.x + Math.cos(ang) * rr, f.y + Math.sin(ang) * rr * 0.52, 4 + (i % 3) * 2, i % 2 ? "#fff" : c);
    }
  } else if (ty === 1) {
    // Archer: volley of crystalline speed streaks raining diagonally
    for (var i = 0; i < count; i++) {
      var sx = 40 + ((i * 137) % 720);
      var sy = ((p * 520 + i * 53) % 480) - 30;
      g.strokeStyle = i % 2 ? c : "#fff";
      g.lineWidth = 2.8;
      g.beginPath();
      g.moveTo(sx - 26, sy - 38);
      g.lineTo(sx, sy);
      g.stroke();
      drawStar4(sx, sy, 4, "#fff6c2");
    }
  } else if (ty === 3) {
    // Control / Frost / Time: concentric crystal clock/snowflake rings & shards
    drawSigilRing(400, 225, 45 + p * 230, (45 + p * 230) * 0.55, p * 1.9, c, 6);
    drawSigilRing(400, 225, 30 + p * 140, (30 + p * 140) * 0.55, -p * 2.4, "#e6f9ff", 8);
    for (var i = 0; i < count; i++) {
      var ang = (i / count) * Math.PI * 2 + p * 1.4;
      var rr = 55 + p * 190 * (0.4 + (i % 3) * 0.3);
      drawStar4(400 + Math.cos(ang) * rr, 225 + Math.sin(ang) * rr * 0.54, 5 + (i % 2) * 3, i % 2 ? "#fff" : c);
    }
  } else {
    // Mage / Summoner / Divine: celestial impact burst + shockwaves on active foes
    g.strokeStyle = c;
    g.lineWidth = 4 * (1 - p * 0.6);
    g.beginPath();
    g.ellipse(400, 225, 40 + p * 290, 22 + p * 150, 0, 0, Math.PI * 2);
    g.stroke();
    var targetList = S && S.E && S.E.length ? S.E : [{ x: 400, y: 225 }];
    for (var i = 0; i < count; i++) {
      var tgt = targetList[i % targetList.length];
      var ang = (i / count) * Math.PI * 2 + p * 3.5;
      var rr = (1 - p) * 90 + (i % 4) * 14;
      drawStar4(tgt.x + Math.cos(ang) * rr, tgt.y + Math.sin(ang) * rr * 0.55, 5 + (i % 3) * 2.2, i % 3 === 0 ? "#fff6c8" : c);
    }
  }
  g.restore();
}
var TR = [
  "Crítico: 25% de chance de dano x2,5",
  "Corrente: o golpe salta para mais 2 inimigos",
  "Perfuração: acerta quem está atrás do alvo",
  "Golpe duplo: um segundo acerto com 60%",
  "Execução: dano dobrado em alvos quase mortos",
  "Impacto: chance de atordoar",
];
var EL = ["Fogo", "Planta", "Água", "Luz", "Trevas"],
  EC = ["#ff6a30", "#5fd060", "#40a0ff", "#ffe060", "#b060f0"],
  ADV = [1, 2, 0, 4, 3],
  cur = null,
  DIF = ["Normal", "Difícil", "Pesadelo", "Abismo"],
  SH = ["Linha", "Rajada", "Círculo", "Área"];
function shape(h, e, d) {
  var a = H[h.k],
    R = a.r + 50,
    q = Math.atan2(e.y - h.y, e.x - h.x),
    t = h.sh,
    hits = [[e.x, e.y]];
  S.E.forEach(function (o) {
    if (o == e) return;
    var dx = o.x - h.x,
      dy = o.y - h.y,
      D = Math.hypot(dx, dy),
      da = Math.atan2(
        Math.sin(Math.atan2(dy, dx) - q),
        Math.cos(Math.atan2(dy, dx) - q),
      );
    if (
      t == 0
        ? D < R && Math.abs(da) < 1.57 && D * Math.abs(Math.sin(da)) < 22
        : t == 1
          ? D < R && Math.abs(da) < 0.55
          : t == 2
            ? D < 95
            : near(o, e, 75)
    ) {
      hit(o, d * 0.55);
      hits.push([o.x, o.y]);
    }
  });
  S.F.push({
    p: hits,
    sh: t,
    x: t == 3 ? e.x : h.x,
    y: t == 3 ? e.y : h.y,
    q: q,
    r: t == 2 ? 95 : t == 3 ? 75 : R,
    c: EC[h.k % 5],
    t: 0.4,
  });
}
function sfxd(f) {
  var u = 1 - f.t / 0.4,
    i;
  g.save();
  g.globalAlpha = Math.min(1, f.t * 4);
  g.shadowBlur = 20;
  g.shadowColor = f.c;
  if (f.sh == 1) {
    f.p.forEach(function (p, n) {
      var v = Math.min(1, u * 1.6),
        bx = f.x + (p[0] - f.x) * v,
        by = f.y + (p[1] - f.y) * v + Math.sin(v * 3.14) * (n % 2 ? -30 : 30),
        a = Math.atan2(p[1] - f.y, p[0] - f.x);
      g.lineCap = "round";
      g.strokeStyle = f.c;
      g.lineWidth = 7;
      g.beginPath();
      g.arc(bx, by, 13, a - 1.3, a + 1.3);
      g.stroke();
      g.strokeStyle = "#fff";
      g.lineWidth = 2;
      g.stroke();
      if (v == 1) {
        g.beginPath();
        g.arc(p[0], p[1], 6 + (u - 0.6) * 55, 0, 7);
        g.stroke();
      }
    });
    g.restore();
    return;
  }
  var X = f.x + Math.cos(f.q) * f.r,
    Y = f.y + Math.sin(f.q) * f.r;
  if (f.sh == 0) {
    line(f.x, f.y, X, Y, f.c, 22 * (1 - u) + 4);
    line(f.x, f.y, X, Y, "#fff", 7 * (1 - u) + 1);
  } else {
    g.fillStyle = f.c + "66";
    g.strokeStyle = "#fff";
    g.lineWidth = 3;
    g.beginPath();
    g.arc(f.x, f.y, f.r * (0.2 + u * 0.8), 0, 7);
    g.fill();
    g.stroke();
  }
  for (i = 0; i < 16; i++) {
    var an = f.sh == 0 ? f.q : i * 0.393 + u,
      rr =
        f.sh == 0
          ? f.r * ((i / 16 + u) % 1)
          : f.r * (0.2 + u * 0.8) * (0.6 + (i % 3) * 0.2);
    text(
      "✦",
      f.x + Math.cos(an) * rr,
      f.y + Math.sin(an) * rr + Math.sin(i + u * 9) * 7,
      10 + (i % 3) * 4,
      i % 2 ? "#fff" : f.c,
    );
  }
  g.restore();
}
function zap(a, b, c) {
  S.F.push({ l: [a.x, a.y, b.x, b.y], c: c, t: 0.18 });
}
function trait(h, e, d) {
  var t = h.k % 6;
  if (t == 0 && Math.random() < 0.25) {
    hit(e, d * 1.5);
    S.F.push({ s: "CRÍTICO!", x: e.x, y: e.y - 34, t: 0.7 });
  }
  if (t == 1) {
    var last = e;
    S.E.filter(function (o) {
      return o != e && o.hp > 0 && near(o, e, 80);
    })
      .slice(0, 2)
      .forEach(function (o) {
        hit(o, d * 0.5);
        zap(last, o, "#aef");
        last = o;
      });
  }
  if (t == 2) {
    var ux = e.x - h.x,
      uy = e.y - h.y,
      L2 = Math.hypot(ux, uy) || 1;
    S.E.forEach(function (o) {
      var px = o.x - e.x,
        py = o.y - e.y,
        f = (px * ux + py * uy) / L2;
      if (o != e && f > 0 && f < 90 && Math.abs(px * uy - py * ux) / L2 < 18)
        hit(o, d * 0.7);
    });
    zap(e, { x: e.x + (ux / L2) * 90, y: e.y + (uy / L2) * 90 }, "#fe8");
  }
  if (t == 3) {
    hit(e, d * 0.6);
    burst(e.x, e.y, "#fff", 5);
  }
  if (t == 4 && e.hp < e.max * 0.35) {
    hit(e, d);
    burst(e.x, e.y, "#f44", 10);
  }
  if (t == 5 && !e.boss && Math.random() < 0.2) e.freeze = 0.6;
}
function minion(h, d, off) {
  var i = path.length - 1;
  (S.M || (S.M = [])).push({
    x: path[i][0] + off * 0.3,
    y: path[i][1],
    i: i - 1,
    dmg: d * 1.4,
    hp: 3,
    cd: 0,
    k: h.k,
    c: H[h.k].col,
    w: off / 400,
  });
}
function minions(dt) {
  S.M = (S.M || []).filter(function (m) {
    if ((m.w -= dt) > 0) return true;
    m.cd -= dt;
    var e = S.E.filter(function (o) {
      return o.hp > 0 && near(o, m, o.rad + 10);
    })[0];
    if (e) {
      if (m.cd <= 0) {
        m.cd = 0.5;
        m.hp--;
        cur = m.k;
        hit(e, m.dmg);
        burst(e.x, e.y, m.c, 5);
      }
    } else {
      var p = path[m.i],
        dx = p[0] - m.x,
        dy = p[1] - m.y,
        l = Math.hypot(dx, dy),
        v = 65 * dt;
      if (l <= v) {
        m.i--;
      } else {
        m.x += (dx / l) * v;
        m.y += (dy / l) * v;
      }
    }
    return m.hp > 0 && m.i >= 0;
  });
}
function mdraw(T) {
  (S.M || []).forEach(function (m) {
    if (m.w > 0) return;
    var b = Math.abs(Math.sin(T * 10 + m.x / 9)) * 3,
      x = m.x,
      y = m.y - b,
      t = m.k % 3;
    shadow(x, m.y + 8, 8);
    spriteAt([1, 2, 6][t], x, y, 30, T * 7);
  });
}
