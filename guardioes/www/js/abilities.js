function hit(e, d) {
  if (e.shield) return;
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
        e.arm,
    ) * (e.weak > 0 ? 1.3 : 1);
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
  if (cfg.voz !== 0 && !mute && window.A)
    A.say(
      [
        [
          "Sem piedade!",
          "Sinta a lâmina!",
          "Abram caminho!",
          "Rápida demais pra você!",
          "Daqui ninguém passa!",
        ],
        [
          "Na mira!",
          "Um disparo, uma queda!",
          "Não vai escapar!",
          "Peguei você!",
          "Chuva de disparos!",
        ],
        [
          "Queimem!",
          "Que o céu desabe!",
          "Poder total!",
          "Sumam daqui!",
          "Explosão arcana!",
        ],
        [
          "Congelem!",
          "Devagarinho aí!",
          "O tempo é meu!",
          "Nem um passo!",
          "Inverno chegou!",
        ],
        [
          "Força, meninas!",
          "Estou com vocês!",
          "Luz, nos proteja!",
          "Levantem-se!",
          "Juntas vencemos!",
        ],
        [
          "Hora de lucrar!",
          "Ouro caindo!",
          "Essa é por minha conta!",
          "Cofre cheio!",
          "Ka-ching!",
        ],
        [
          "Venham, amigos!",
          "Ao ataque, tropa!",
          "Levantem!",
          "Minha horda!",
          "Cerquem todos!",
        ],
      ][a.ty][Math.floor(Math.random() * 5)],
      0.75 + (h.k % 9) * 0.08 + Math.random() * 0.15,
      cfg.sv == null ? 1 : cfg.sv,
    );
  S.F.push({
    fx: { 2: 2, 3: 3, 9: 7, 1: 8, 18: 9, 16: 10, 17: 11 }[h.k] || 100 + h.k,
    x: h.x,
    y: h.y,
    c: a.col,
    t: { 2: 1, 3: 1, 9: 1, 1: 1, 18: 1, 16: 1, 17: 1 }[h.k] ? 2.4 : 2,
  });
  S.shake = 0.4;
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
  burst(h.x, h.y, a.col, 30);
  S.E.forEach(function (e) {
    burst(e.x, e.y, a.col, 8);
  });
  fx(h.x, h.y, a.ty == 2 || a.ty == 3 ? 600 : a.r, a.col);
  S.F.push({ x: h.x, y: h.y - 40, s: a.s + "!", t: 1.2 });
  ui();
}
var NMS =
  "Lâmina Rubra|Chuva de Flechas|Chuva de Meteoros|Nevasca Real|Hino da Aurora|Dragão de Aço|Bombardeio|Dança dos Leques|Grimório Sombrio|Chuva de Espadas|Lobos Espectrais|Flecha Maldita|Ciclone|Marcha dos Golens|Correntes Loucas|Frascos Voláteis|Tempestade de Raios|Pilares Sagrados|Buraco Negro|Constelação|Cofre Celeste|Mil Adagas|Engenhocas|Véu Violeta|Cura Milagrosa|Trança Solar|Supernova|Zero Absoluto|Raízes Antigas|Leque Lunar|Enxame Feérico|Beijo do Abismo|Ossada Infernal|Eco Infinito|Reflexo Perfeito|Sopro do Dragão".split(
    "|",
  );
H.forEach(function (a, k) {
  a.s = NMS[k];
});
function proc(f) {
  var n = f.fx - 100,
    t = 2 - f.t,
    sh = n % 12,
    pt = n % 7,
    c = f.c,
    i,
    N = [18, 34, 56][quality()];
  g.fillStyle = "rgba(15,0,35,.25)";
  g.fillRect(0, 0, 800, 450);
  g.shadowBlur = 12;
  g.shadowColor = c;
  for (i = 0; i < N; i++) {
    var x,
      y,
      q = (i * 6.283) / N,
      r;
    if (pt == 0) {
      x = ((i * 173) % 780) + 10;
      y = ((t * 430 + i * 61) % 520) - 40;
    } else if (pt == 1) {
      q = i * 0.45 + t * 4;
      r = (i * 7 + t * 130) % 390;
      x = f.x + Math.cos(q) * r;
      y = f.y + Math.sin(q) * r * 0.7;
    } else if (pt == 2) {
      x = t * 620 - (i % 9) * 26;
      y = ((i * 47) % 420) + 20 + Math.sin(t * 7 + i) * 22;
    } else if (pt == 3) {
      r = t * 260 + (i % 4) * 42 - 90;
      if (r < 0) continue;
      x = f.x + Math.cos(q * 3) * r;
      y = f.y + Math.sin(q * 3) * r * 0.7;
    } else if (pt == 4) {
      q = (i % 4) * 1.571 + 0.785;
      r = (i * 13 + t * 380) % 460;
      x = f.x + Math.cos(q) * r;
      y = f.y + Math.sin(q) * r * 0.6;
    } else if (pt == 5) {
      var e = S.E[i % (S.E.length || 1)] || {
        x: 100 + ((i * 83) % 600),
        y: 80 + ((i * 59) % 300),
      };
      r = Math.max(0, 1 - (t * 1.4 - (i % 5) * 0.12)) * 210;
      x = e.x + Math.cos(q * 5) * r;
      y = e.y + Math.sin(q * 5) * r;
    } else {
      q += t * 3 * (i % 2 ? 1 : -1);
      r = (i % 2 ? 90 : 170) + Math.sin(t * 5) * 35;
      x = f.x + Math.cos(q) * r;
      y = f.y + Math.sin(q) * r * 0.6;
    }
    var z = t * 8 + i,
      co = Math.cos(z),
      si = Math.sin(z);
    if (sh == 0) {
      line(x, y - 20, x, y + 12, "#fff", 5);
      line(x - 8, y + 2, x + 8, y + 2, c, 4);
    } else if (sh == 1) {
      line(x - co * 14, y - si * 14, x + co * 14, y + si * 14, c, 3);
      circ(x + co * 14, y + si * 14, 3, "#fff");
    } else if (sh == 2) {
      circ(x, y, 9, c);
      circ(x - 3, y - 3, 3, "#fff");
    } else if (sh == 3) ribbon(x, y, z, c);
    else if (sh == 4) {
      line(x, y - 18, x + 8, y, c, 5);
      line(x + 8, y, x - 6, y + 4, "#fff", 4);
      line(x - 6, y + 4, x + 3, y + 18, c, 4);
    } else if (sh == 5) {
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(x, y, 10, 4, z, 0, 7);
      g.fill();
    } else if (sh == 6) {
      circ(x, y, 8, "#eee");
      g.fillStyle = "#201030";
      g.fillRect(x - 5, y - 2, 3, 4);
      g.fillRect(x + 2, y - 2, 3, 4);
    } else if (sh == 7) text("★", x, y, 20, i % 2 ? c : "#ffe66b");
    else if (sh == 8) {
      g.strokeStyle = c;
      g.lineWidth = 3;
      g.beginPath();
      g.arc(x, y, 5 + (i % 4) * 3, 0, 7);
      g.stroke();
    } else if (sh == 9) {
      circ(x, y, 9, "#ff6a20");
      circ(x + co * 3, y - 7, 5, "#ffa030");
      circ(x, y + 2, 5, "#ffe66b");
    } else if (sh == 10) {
      g.strokeStyle = c;
      g.lineWidth = 5;
      g.beginPath();
      g.arc(x, y, 13, z, z + 2.4);
      g.stroke();
    } else text("✚", x, y, 17, i % 2 ? c : "#fff");
  }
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
