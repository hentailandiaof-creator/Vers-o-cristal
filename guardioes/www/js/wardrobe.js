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
var mbCtx;
function ridge(base, amp, f1, f2, drift, col) {
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(-40, 460);
  for (var x = -40; x <= 840; x += 20) {
    var y =
      base -
      amp *
        (0.6 * Math.sin((x + drift) * f1) + 0.4 * Math.sin((x + drift) * f2 + 2));
    g.lineTo(x, y);
  }
  g.lineTo(840, 460);
  g.closePath();
  g.fill();
}
function floatIsle(x, y, r, ph, T) {
  var fy = Math.sin(T * 0.8 + ph) * 7;
  g.save();
  g.translate(x, y + fy);
  var fad = g.createLinearGradient(0, -8, 0, r * 1.3);
  fad.addColorStop(0, "#4a3a6a");
  fad.addColorStop(1, "#241a3c");
  g.fillStyle = fad;
  g.beginPath();
  g.moveTo(-r, 0);
  g.lineTo(r, 0);
  g.lineTo(r * 0.45, r * 0.9);
  g.lineTo(0, r * 1.25);
  g.lineTo(-r * 0.5, r * 0.8);
  g.closePath();
  g.fill();
  circ(-r * 0.4, -5, r * 0.28, "#3c8a5a");
  circ(r * 0.3, -7, r * 0.2, "#2f7a4e");
  g.save();
  g.rotate(Math.sin(T * 1.4 + ph) * 0.2);
  tri("#7fe8f0cc", [0, -r * 1.05, r * 0.2, -r * 0.3, -r * 0.2, -r * 0.3]);
  g.restore();
  g.restore();
}
function scene() {
  if (!mbCtx) mbCtx = document.getElementById("mb").getContext("2d");
  var o = g,
    T = performance.now() / 1000;
  g = mbCtx;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, 800, 450);
  var camX = Math.sin(T * 0.045) * 10,
    camY = Math.cos(T * 0.037) * 6,
    sky = g.createLinearGradient(0, 0, 0, 450);
  sky.addColorStop(0, "#070b22");
  sky.addColorStop(0.42, "#1a1a4e");
  sky.addColorStop(0.68, "#543a74");
  sky.addColorStop(0.86, "#b8625e");
  sky.addColorStop(1, "#e89a5e");
  g.fillStyle = sky;
  g.fillRect(0, 0, 800, 450);
  for (var i = 0; i < 70; i++) {
    g.globalAlpha = (0.25 + 0.75 * Math.abs(Math.sin(T * 1.8 + i))) * 0.9;
    g.fillStyle = i % 7 ? "#fff" : "#cfe6ff";
    g.fillRect((i * 137 + 13) % 800, (i * 71) % 200, 2, 2);
  }
  g.globalAlpha = 1;
  g.save();
  g.translate(camX * 0.25, camY * 0.25);
  var mg = g.createRadialGradient(450, 84, 8, 450, 84, 95);
  mg.addColorStop(0, "#fff6d8cc");
  mg.addColorStop(1, "rgba(255,246,216,0)");
  g.fillStyle = mg;
  g.fillRect(340, -20, 220, 220);
  circ(450, 84, 28, "#fdf4d2");
  g.fillStyle = "#e8dcbe";
  g.fillRect(442, 74, 5, 5);
  g.fillRect(458, 90, 4, 4);
  g.fillRect(448, 96, 3, 3);
  for (i = 0; i < 2; i++) {
    g.globalAlpha = 0.07 + 0.03 * Math.sin(T * 0.7 + i * 2);
    g.strokeStyle = i ? "#8fe8d8" : "#c88fe8";
    g.lineWidth = 26 - i * 8;
    g.lineCap = "round";
    g.beginPath();
    for (var x = -20; x <= 820; x += 40)
      g.lineTo(
        x,
        58 +
          i * 26 +
          Math.sin(x * 0.006 + T * (0.3 + i * 0.12) + i * 3) * 22,
      );
    g.stroke();
  }
  g.globalAlpha = 1;
  ridge(226, 32, 0.01, 0.027, T * 2.2, "#2c2a58");
  ridge(262, 44, 0.013, 0.036, T * 4.5, "#221f45");
  floatIsle(232, 138, 26, 1.3, T);
  floatIsle(540, 108, 18, 1.8, T);
  g.restore();
  g.save();
  g.translate(camX * 0.55, camY * 0.55);
  ridge(298, 55, 0.05, 0.11, T * 6, "#1a2440");
  var gr = g.createLinearGradient(0, 300, 0, 450);
  gr.addColorStop(0, "#2c4a44");
  gr.addColorStop(1, "#131f26");
  g.fillStyle = gr;
  g.fillRect(-20, 300, 840, 150);
  shadow(340, 352, 100);
  g.fillStyle = "#3a3450";
  g.beginPath();
  g.ellipse(340, 348, 122, 30, 0, 0, 7);
  g.fill();
  g.fillStyle = "#4a4268";
  g.beginPath();
  g.ellipse(340, 342, 112, 25, 0, 0, 7);
  g.fill();
  g.strokeStyle = "#2a2440";
  g.lineWidth = 2;
  for (i = 0; i < 5; i++) {
    g.beginPath();
    g.ellipse(340, 342, 20 + i * 22, 5 + i * 4, 0, 3.34, 6.1);
    g.stroke();
  }
  g.fillStyle = "#332c4c";
  g.beginPath();
  g.ellipse(340, 364, 88, 17, 0, 0, 7);
  g.fill();
  g.save();
  g.globalCompositeOperation = "screen";
  var beam = g.createLinearGradient(0, 20, 0, 310);
  beam.addColorStop(0, "rgba(120,240,255,0)");
  beam.addColorStop(1, "rgba(120,240,255,0.2)");
  g.fillStyle = beam;
  g.beginPath();
  g.moveTo(300, 312);
  g.lineTo(255, 20);
  g.lineTo(425, 20);
  g.lineTo(380, 312);
  g.closePath();
  g.fill();
  var glow = g.createRadialGradient(340, 340, 4, 340, 340, 135);
  glow.addColorStop(0, "rgba(110,230,255,0.32)");
  glow.addColorStop(1, "rgba(110,230,255,0)");
  g.fillStyle = glow;
  g.fillRect(190, 210, 300, 220);
  g.restore();
  g.save();
  g.translate(340, 306);
  g.scale(3.3, 3.3);
  crystal(0, 0);
  g.restore();
  var t = M.className == "det" ? [] : team();
  [
    [205, 396],
    [275, 404],
    [470, 396],
    [540, 404],
  ].forEach(function (p, n) {
    var k = t[n];
    if (k != null) {
      g.save();
      g.translate(p[0], p[1]);
      g.scale(2.2, 2.2);
      chibi({ k: k, x: 0, y: 0, l: 0 });
      g.restore();
    }
  });
  for (i = 0; i < 4; i++) {
    var wx = 860 - ((T * (26 + i * 7) + i * 260) % 980),
      wb = Math.abs(Math.sin(T * 7 + i)) * 4;
    g.globalAlpha = 0.85;
    mob({
      x: wx,
      y: 434 - wb,
      rad: 11,
      k: [0, 1, 7, 2][i],
      d: T * 60,
      hp: 1,
      max: 1,
    });
    g.globalAlpha = 1;
  }
  g.save();
  g.globalCompositeOperation = "screen";
  for (i = 0; i < 26; i++) {
    var u = (T * (5 + (i % 5) * 2) + i * 63) % 460,
      fx = (i * 149 + Math.sin(T * 0.6 + i) * 30) % 800,
      fy = 440 - u;
    g.globalAlpha = 0.5 * Math.max(0, 1 - u / 460);
    g.fillStyle = i % 3 ? "#ffe9a8" : "#a8f0ff";
    g.beginPath();
    g.arc(fx, fy, 2.4, 0, 7);
    g.fill();
  }
  g.restore();
  g.restore();
  g.fillStyle = "rgba(8,12,20,0.88)";
  g.beginPath();
  g.ellipse(-15, 455, 150, 55, -0.35, 0, 7);
  g.fill();
  g.beginPath();
  g.ellipse(800, 450, 130, 50, 0.3, 0, 7);
  g.fill();
  var vg = g.createRadialGradient(400, 210, 180, 400, 240, 490);
  vg.addColorStop(0, "rgba(5,3,16,0)");
  vg.addColorStop(1, "rgba(5,3,16,0.55)");
  g.fillStyle = vg;
  g.fillRect(0, 0, 800, 450);
  if (won)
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
  g = o;
}
