var SK = [
    0,
    ["Gala Rubi", "#f4e0c0", "#c01838", 4, 1],
    ["Noite Estelar", "#c8c8ff", "#1a1a60", 5, 5],
    ["Verão", "#ffb060", "#20b0c0", 3, 4],
    ["Gélida", "#e8ffff", "#70b8ff", 1, 1],
    ["Aurora Dourada", "#fff0a0", "#e0a020", 5, 5],
    ["Abissal", "#401060", "#180820", 5, 7],
    ["Raposa Outonal", "#f08030", "#7a3018", 4, 8],
    ["Sakura", "#ffb0d0", "#c04080", 1, 5],
    ["Ciber Neon", "#30ffe0", "#202040", 3, 6],
    ["Bruxa Noturna", "#8040d0", "#281038", 5, 4],
    ["Pirata", "#a02820", "#1c2c50", 2, 4],
    ["Real Esmeralda", "#e0ffd0", "#108050", 1, 1],
  ],
  own = JSON.parse(localStorage.getItem("own") || "{}"),
  eqs = JSON.parse(localStorage.getItem("eqs") || "{}");
function give(k, n) {
  own[k] = own[k] || [];
  if (own[k].indexOf(n) < 0) own[k].push(n);
  eqs[k] = n;
  localStorage.setItem("own", JSON.stringify(own));
  localStorage.setItem("eqs", JSON.stringify(eqs));
}
function roll(first, len) {
  var l = H.map(function (a, k) {
    return k;
  }).filter(function (k) {
    return !locked(H[k]);
  });
  return [
    l[Math.floor(Math.random() * l.length)],
    first + Math.floor(Math.random() * len),
  ];
}
var RR = [
    "",
    "Comum",
    "Raro",
    "Épico",
    "Lendário",
    "Mítico",
    "Mítico",
    "Raro",
    "Épico",
    "Comum",
    "Raro",
    "Épico",
    "Lendário",
  ],
  CL = [
    "#888",
    "#9ab",
    "#49f",
    "#b6f",
    "#fc3",
    "#f46",
    "#f46",
    "#49f",
    "#b6f",
    "#9ab",
    "#49f",
    "#b6f",
    "#fc3",
  ];
function prev(k, n, hide, w) {
  var old = eqs[k];
  eqs[k] = n;
  var c = face(k, w, w, w / 60);
  eqs[k] = old;
  if (hide) {
    var x = c.getContext("2d");
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalCompositeOperation = "source-atop";
    x.fillStyle = "#0a0614";
    x.fillRect(0, 0, w, w);
  }
  return c;
}
function roulette(msg) {
  page(
    "Roleta de skins",
    "💎 " + cris + "<br>" + (msg || "Skins míticas só no modo infinito."),
    [["Girar (100 💎)", spin, cris < 100]],
  );
  var d = M.children[M.children.length - 1];
  for (var n = 1; n < 13; n++) {
    var ks = Object.keys(own).filter(function (k) {
        return own[k].indexOf(n) >= 0;
      }),
      b = document.createElement("div");
    b.style.cssText =
      "border:3px solid " +
      CL[n] +
      ";border-radius:8px;background:#3a2c6a;font-size:11px;width:84px";
    b.appendChild(prev(ks.length ? +ks[0] : 0, n, !ks.length, 64));
    b.insertAdjacentHTML(
      "beforeend",
      "<br>" +
        (ks.length ? SK[n][0] : "???") +
        '<br><b style="color:' +
        CL[n] +
        '">' +
        RR[n] +
        "</b>",
    );
    d.appendChild(b);
  }
}
function spin() {
  if (spinning) return;
  spinning = true;
  cris -= 100;
  save();
  var x = Math.random() * 100,
    n = [
      [3, 9],
      [2, 7, 10],
      [1, 8, 11],
      [4, 12],
    ][x < 40 ? 0 : x < 70 ? 1 : x < 92 ? 2 : 3],
    r0 = 0,
    r = [roll(1, 1)[0], (n = n[Math.floor(Math.random() * n.length)])],
    c = document.createElement("canvas"),
    t0 = performance.now(),
    list = [];
  for (var i = 0; i < 40; i++)
    list.push(
      i == 34
        ? n
        : [1, 2, 3, 4, 7, 8, 9, 10, 11, 12][Math.floor(Math.random() * 10)],
    );
  c.width = 420;
  c.height = 90;
  M.insertBefore(c, M.children[2]);
  (function sp() {
    var u = Math.min(1, (performance.now() - t0) / 4200),
      off = (1 - Math.pow(1 - u, 4)) * 34 * 80,
      o = g;
    g = c.getContext("2d");
    g.fillStyle = "#140c2a";
    g.fillRect(0, 0, 420, 90);
    list.forEach(function (v, i) {
      var X = 210 + i * 80 - off - 37;
      if (X < -80 || X > 420) return;
      g.fillStyle = CL[v];
      g.fillRect(X, 6, 74, 78);
      g.fillStyle = "#241a48";
      g.fillRect(X + 4, 10, 66, 70);
      text("?", X + 37, 52, 34, CL[v]);
      text(RR[v], X + 37, 74, 10);
    });
    line(210, 0, 210, 90, "#fff", 3);
    g = o;
    if (u < 1) {
      if (Math.floor(off / 80) != sp.n) {
        sp.n = Math.floor(off / 80);
        tone("tk", 900, 600, 0.04, "square", 0.05);
      }
      requestAnimationFrame(sp);
    } else {
      fanfare(4);
      setTimeout(function () {
        spinning = false;
        give(r[0], r[1]);
        roulette("✨ " + RR[n] + ": " + SK[n][0] + " para " + H[r[0]].n + "!");
      }, 1200);
    }
  })();
}
var spinning = false,
  DS =
    "Espadachim veterana, líder das Guardiãs.|Arqueira élfica de visão infalível.|Maga elfa que faz chover meteoros.|Ninja do gelo que atrasa o avanço.|Sacerdotisa que fortalece quem está perto.|Lanceira disciplinada do norte.|Atiradora fria e precisa.|Dançarina de leques gelados.|Estudiosa de grimórios proibidos.|Escudeira que segura a linha de frente.|Chama espíritos para lutar ao seu lado.|Arqueira de chifres e mira cruel.|Feiticeira do vento cortante.|Mestra dos golens de guerra.|Lutadora de nunchaku, rápida e alegre.|Alquimista curiosa de frascos instáveis.|Guardiã das marés e do frio.|Maga da alvorada.|Ceifadora silenciosa.|Sábia que guarda os livros celestes.|Mercadora que transforma batalha em ouro.|Assassina ágil de duas adagas.|Mecânica que lança suas engenhocas.|Vidente das sombras violetas.|Médica que mantém a equipe de pé.|Caçadora de longa trança dourada.|Soberana das estrelas.|Cientista de óculos e misturas geladas.|Patrulheira da floresta antiga.|Artista de leque e passos leves.|Rainha do enxame de fadas.|Súcubo feiticeira que domina as trevas.|Arqueira esqueleto desperta das masmorras.|Guerreira que cria clones de si mesma (45% do dano, mesma passiva).|Mímica que copia o ataque da aliada mais próxima.|Guerreira dragão que cospe fogo dos céus.".split(
      "|",
    ),
  KD = [
    "Corpo a corpo",
    "Ataque à distância",
    "Dano em área",
    "Reduz a velocidade",
    "Aumenta o dano dos aliados",
    "Gera ouro",
    "Invoca hordas pelo caminho",
  ];
var won = false;
function scene() {
  var o = g,
    T = performance.now() / 1000;
  g = mb.getContext("2d");
  var q = g.createLinearGradient(0, 0, 0, 450);
  q.addColorStop(0, "#0b0826");
  q.addColorStop(0.65, "#4a2478");
  q.addColorStop(1, "#d8648c");
  g.fillStyle = q;
  g.fillRect(0, 0, 800, 450);
  for (var i = 0; i < 90; i++) {
    g.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(T * 2 + i));
    g.fillStyle = "#fff";
    g.fillRect((i * 137 + T * 4) % 800, (i * 71) % 300, 2, 2);
  }
  g.globalAlpha = 1;
  var m = (T * 260) % 1600;
  line(800 - m, m / 3, 840 - m, m / 3 - 13, "#fff8", 2);
  circ(690, 70, 34, "#fff3c4");
  tri("#2b1a55", [-50, 450, 170, 250, 400, 450]);
  tri("#1c1040", [350, 450, 600, 230, 860, 450]);
  g.save();
  g.translate(110, 190);
  g.scale(2.2, 2.2);
  crystal(0, 0);
  g.restore();
  var t = M.className == "det" ? [] : team();
  [0, 1, 2, 3].forEach(function (n) {
    var k = t[n];
    if (k != null) {
      g.save();
      g.translate([70, 170, 630, 730][n], 385);
      g.scale(2, 2);
      chibi({ k: k, x: 0, y: 0, l: 0 });
      g.restore();
    }
  });
  if (won) {
    for (var n = 0; n < 6; n++) {
      var u = (T * 0.7 + n * 0.37) % 1,
        cx = ((n * 263 + Math.floor(T * 0.7 + n * 0.37) * 97) % 700) + 50,
        cy = 60 + ((n * 71) % 170),
        c = ["#ff6b8a", "#ffd05a", "#6ef", "#9f7"][n % 4];
      g.globalAlpha = 1 - u;
      for (var j = 0; j < 20; j++) {
        var q = j * 0.314;
        line(
          cx + Math.cos(q) * u * 60,
          cy + Math.sin(q) * u * 60,
          cx + Math.cos(q) * u * 85,
          cy + Math.sin(q) * u * 85 + u * 20,
          c,
          3,
        );
      }
      g.globalAlpha = 1;
    }
    team().forEach(function (k, n) {
      g.save();
      g.translate(90 + n * 124, 350 - Math.abs(Math.sin(T * 5 + n)) * 30);
      g.scale(1.6, 1.6);
      chibi({ k: k, x: 0, y: 0, l: 0 });
      g.restore();
    });
    for (n = 0; n < 60; n++) {
      g.fillStyle = ["#ff6b8a", "#ffd05a", "#6ef", "#9f7"][n % 4];
      g.fillRect(
        (n * 131 + Math.sin(T * 3 + n) * 20) % 800,
        (T * 90 + n * 53) % 450,
        6,
        10,
      );
    }
  }
  [0, 1, 2, 3].forEach(function (n) {
    var X = ((T * 40 + n * 230) % 920) - 60,
      b = Math.abs(Math.sin(T * 6 + n)) * 10;
    mob({
      x: X,
      y: 425 - b,
      rad: 13,
      k: [0, 1, 3, 6][n],
      d: T * 60,
      hp: 1,
      max: 1,
    });
  });
  for (i = 0; i < 30; i++) {
    g.fillStyle = i % 2 ? "#ffd8f0" : "#a8f0ff";
    g.fillRect(
      (i * 89 + Math.sin(T + i) * 30 + 800) % 800,
      450 - ((T * 25 + i * 47) % 470),
      3,
      3,
    );
  }
  g = o;
}
