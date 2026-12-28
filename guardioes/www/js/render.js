function draw() {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(bg, 0, 0);
  if (S.shake > 0) {
    S.shake -= 0.016;
    if (cfg.shake !== 0) g.translate(Math.random() * 7 - 3.5, Math.random() * 7 - 3.5);
  }
  var T = performance.now() / 1000,
    Z = path[path.length - 1];
  // Ciclo gradual de iluminação em 5 períodos: Amanhecer -> Dia -> Entardecer -> Noite -> Eclipse
  var lpMode = typeof lightPeriod !== "undefined" ? lightPeriod : "auto";
  var lpPhase = lpMode === "auto" ? (S.t / 24) % 5 : { amanhecer: 0, dia: 1, entardecer: 2, noite: 3, eclipse: 4 }[lpMode] || 0;
  var lpColors = [
    ["rgba(255,170,120,.14)", "#2b285c", "rgba(255,190,130,.58)", 0.15],
    ["rgba(255,245,210,.06)", "#3d8ee0", "rgba(255,230,190,.42)", 0.0],
    ["rgba(255,120,70,.18)", "#542a6b", "rgba(255,140,80,.60)", 0.25],
    ["rgba(14,18,68,.38)", "#0a0d38", "rgba(60,44,120,.50)", 0.85],
    ["rgba(48,12,72,.44)", "#140424", "rgba(180,70,220,.48)", 0.95],
  ];
  var li0 = Math.floor(lpPhase) % 5, li1 = (li0 + 1) % 5;
  var nt = lpColors[li0][3] * (1 - (lpPhase - Math.floor(lpPhase))) + lpColors[li1][3] * (lpPhase - Math.floor(lpPhase));
  g.fillStyle = lpColors[li0][0];
  g.fillRect(0, 0, 800, 450);
  if (nt > 0.35)
    path.forEach(function (p) {
      var q = g.createRadialGradient(p[0], p[1], 2, p[0], p[1], 62);
      q.addColorStop(0, lpMode === "eclipse" ? "rgba(210,120,255,.32)" : "rgba(255,205,95,.36)");
      q.addColorStop(1, "rgba(255,200,90,0)");
      g.fillStyle = q;
      g.fillRect(p[0] - 62, p[1] - 62, 124, 124);
    });
  var sg = g.createLinearGradient(0, 0, 0, 48);
  sg.addColorStop(0, lpColors[li0][1]);
  sg.addColorStop(1, lpColors[li0][2]);
  g.fillStyle = sg;
  g.fillRect(0, 0, 800, 48);
  if (nt > 0.45)
    for (var st = 0; st < 40; st++) {
      g.fillStyle = st % 5 === 0 ? "#cceeff" : "#fff";
      g.fillRect((st * 97) % 800, (st * 31) % 40, 2, 2);
    }
  var u = (lpPhase / 5 + 0.1) % 1,
    sx = ((u * 1.4) % 1) * 760 + 20,
    sy = 42 - Math.sin(((u * 1.4) % 1) * 3.1416) * 24;
  var isEclipse = li0 === 4;
  circ(sx, sy, isEclipse ? 13 : (nt > 0.5 ? 11 : 13), isEclipse ? "#1a0628" : (nt > 0.5 ? "#e8ecff" : "#ffd84a"));
  if (isEclipse) {
    g.strokeStyle = "#f09bff";
    g.lineWidth = 3;
    g.beginPath();
    g.arc(sx, sy, 14, 0, 7);
    g.stroke();
  } else if (nt > 0.5) {
    g.fillStyle = lpColors[li0][1];
    g.beginPath();
    g.arc(sx + 5, sy - 3, 9, 0, 7);
    g.fill();
  }
  for (st = 0; st < 4; st++) {
    var cx = ((st * 230 + T * 9) % 900) - 50;
    g.fillStyle = nt > 0.5 ? "#fff2" : "#fff8";
    g.beginPath();
    g.ellipse(cx, 14 + st * 6, 34, 8, 0, 0, 7);
    g.fill();
  }
  var qLv = typeof quality === "function" ? quality() : 2;
  g.save();
  g.shadowBlur = qLv > 0 ? 18 : 0;
  g.shadowColor = "#c6f";
  for (var i = 0; i < (qLv === 0 ? 1 : 3); i++) {
    g.strokeStyle = "#d9a0ff";
    g.lineWidth = 3;
    g.beginPath();
    g.arc(12, path[0][1], 10 + i * 8, T * 3 + i, T * 3 + i + 4.5);
    g.stroke();
  }
  g.shadowColor = "#6ef";
  g.fillStyle = "#6ef4";
  g.beginPath();
  g.arc(765, Z[1] - 2, 30 + Math.sin(T * 3) * 4, 0, 7);
  g.fill();
  g.restore();
  crystal(765, Z[1]);
  var moteMax = [8, 16, 26, 40][Math.min(3, Math.max(0, qLv))];
  for (var i = 0; i < moteMax; i++) {
    var q = (i * 97 + T * (L == 2 ? 25 : 12)) % 800,
      u = (i * 53 + T * (L == 2 ? 30 : 8)) % 450;
    g.fillStyle = [
      "#dfa9",
      "#fd9a",
      "#fffc",
      "#f84c",
      "#c8fc",
      "#fbdc",
      "#aff9",
      "#9f4c",
      "#ed9a",
      "#fffd",
      "#caff",
      "#8effc4",
      "#bfeaff",
      "#ff9c54",
      "#e09cff",
    ][L] || "#caff";
    g.fillRect(q, u + Math.sin(T + i) * 9, 3, 3);
  }
  var h = S.sel;
  if (h) {
    g.fillStyle = "#ffffff30";
    g.beginPath();
    g.arc(h.x, h.y, h.k != null ? H[h.k].r : 18, 0, 7);
    g.fill();
  }
  trees.forEach(function (t) {
    tree(t, T);
  });
  mdraw(T);
  S.T.forEach(function (h) {
    if (H[h.k].ty == 4) {
      g.strokeStyle = "#d69cff88";
      g.lineWidth = 2;
      g.beginPath();
      g.arc(h.x, h.y + 8, 20 + ((T * 30) % 30), 0, 7);
      g.stroke();
    }
    if (S.bless > 0) {
      g.save();
      g.translate(h.x - 18, h.y - 14);
      g.fillStyle = "#fff5b8";
      g.beginPath();
      g.moveTo(0, -6); g.lineTo(2, -2); g.lineTo(6, 0); g.lineTo(2, 2);
      g.lineTo(0, 6); g.lineTo(-2, 2); g.lineTo(-6, 0); g.lineTo(-2, -2);
      g.closePath();
      g.fill();
      g.restore();
    }
    chibi(h);
  });
  S.E.forEach(mob);
  if (typeof drawDyingMobs === "function") drawDyingMobs();
  var vfxCap = [36, 80, 140, 220][Math.min(3, Math.max(0, qLv))];
  if (S.F.length > vfxCap) S.F.splice(0, S.F.length - vfxCap);
  S.F.forEach(function (f) {
    if (f.fallen) {
      g.save();
      g.globalAlpha = Math.min(1, f.t);
      spriteAt(8 + f.fallen, f.x, f.y - 60 * (1 - f.t), 80 * f.t, 8 * f.t);
      g.restore();
    } else if (f.sh != null) sfxd(f);
    else if (f.l) {
      var q = f.l,
        mx = (q[0] + q[2]) / 2 + (Math.random() - 0.5) * 24,
        my = (q[1] + q[3]) / 2 + (Math.random() - 0.5) * 24;
      line(q[0], q[1], mx, my, f.c, 3);
      line(mx, my, q[2], q[3], f.c, 3);
    } else if (f.fx != null) vfx(f);
    else if (f.p) {
      var q = 0.45 - f.t;
      g.fillStyle = f.p;
      g.fillRect(f.x + f.vx * q, f.y + f.vy * q, 4, 4);
    } else if (f.a != null) shot(f);
    else if (f.s != null)
      text(
        f.s,
        f.x,
        f.y - (1 - Math.min(1, f.t)) * 26,
        f.big ? 18 : 14,
        f.big ? "#fff" : "#ffe66b",
      );
    else {
      g.save();
      var rDur = f.dur || 1;
      var rp = 1 - Math.max(0, f.t / rDur);
      g.globalAlpha = Math.max(0, 1 - rp);
      g.strokeStyle = f.col || "#fff";
      g.lineWidth = 4 * (1 - rp * 0.65);
      g.beginPath();
      if (f.r) g.arc(f.x, f.y, f.r * (0.25 + rp * 0.85), 0, 7);
      g.stroke();
      g.restore();
    }
  });
  if (cfg.st !== 0)
    S.T.forEach(function (h) {
      var a = H[h.k];
      if (a && a.ty < 4) {
        var cs = typeof getHeroCombatStats === "function" ? getHeroCombatStats(h.k, h.l, h.fu || 1) : { dmg: a.d, range: a.r, cd: a.cd };
        text(
          "⚔" + cs.dmg + " ◎" + cs.range + " ⚡" + (1 / cs.cd).toFixed(1),
          h.x,
          h.y - 30,
          9,
          "#cff",
        );
      }
    });
  // Cut-in rápido de Suprema (≤ 0.85s, sem travar a leitura do combate!)
  if (S.ultBanner && S.ultBanner.t > 0) {
    S.ultBanner.t -= 0.016;
    var bp = Math.min(1, S.ultBanner.t / (S.ultBanner.dur || 0.85));
    var bAlpha = bp < 0.2 ? bp / 0.2 : bp > 0.8 ? (1 - bp) / 0.2 : 1;
    g.save();
    g.globalAlpha = Math.max(0, bAlpha * 0.92);
    var bx = (1 - Math.min(1, (1 - bp) * 5)) * 120;
    var ultBg = g.createLinearGradient(0, 118, 800, 178);
    ultBg.addColorStop(0, "rgba(18,8,44,0)");
    ultBg.addColorStop(0.25, "rgba(26,10,64,0.92)");
    ultBg.addColorStop(0.75, S.ultBanner.col || "#9a5cff");
    ultBg.addColorStop(1, "rgba(18,8,44,0)");
    g.fillStyle = ultBg;
    g.fillRect(bx, 118, 800 - bx, 56);
    g.strokeStyle = "#ffd96b";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(0, 118); g.lineTo(800, 118);
    g.moveTo(0, 174); g.lineTo(800, 174);
    g.stroke();
    var cutImg = null;
    if (S.ultBanner.heroId != null && typeof V15_ATTACK_SHEETS !== "undefined" && V15_ATTACK_SHEETS[S.ultBanner.heroId]) {
      window._v15CutCache = window._v15CutCache || {};
      var cu = typeof getV15AttackSheetSrc === "function"
        ? getV15AttackSheetSrc(S.ultBanner.heroId)
        : (typeof V15_ATTACK_SHEETS[S.ultBanner.heroId] === "string"
            ? V15_ATTACK_SHEETS[S.ultBanner.heroId]
            : (V15_ATTACK_SHEETS[S.ultBanner.heroId].src || ""));
      if (cu) {
        if (!window._v15CutCache[cu]) {
          var ci = new Image();
          ci.src = cu;
          window._v15CutCache[cu] = ci;
        }
        var cim = window._v15CutCache[cu];
        if (cim.complete && cim.naturalWidth > 0) cutImg = cim;
      }
    }
    if (cutImg) {
      g.save();
      g.beginPath();
      g.rect(bx + 16, 120, 108, 52);
      g.clip();
      var sw = cutImg.naturalWidth, sh = cutImg.naturalHeight;
      var sc = Math.max(108 / sw, 52 / sh);
      g.drawImage(cutImg, bx + 16, 120 - (sh * sc - 52) * 0.2, sw * sc, sh * sc);
      g.restore();
    }
    text("✦ " + S.ultBanner.hero + " · " + S.ultBanner.name + "!", cutImg ? 430 : 400, 152, 22, "#fff7d4");
    g.restore();
  }
  if (S.say && S.say.t > 0) {
    S.say.t -= 0.016;
    g.save();
    g.font = "bold 13px system-ui, sans-serif";
    var swA = g.measureText(String(S.say.a || "")).width;
    g.font = "12.5px system-ui, sans-serif";
    var swB = g.measureText(String(S.say.b || "")).width;
    var bw = Math.min(480, Math.max(240, Math.max(swA, swB) + 34));
    var bxSay = 400 - bw / 2;
    g.fillStyle = "rgba(18, 10, 38, 0.88)";
    g.strokeStyle = "rgba(230, 191, 106, 0.62)";
    g.lineWidth = 1.4;
    g.beginPath();
    g.roundRect(bxSay, 336, bw, 46, 12);
    g.fill();
    g.stroke();
    text(S.say.a, 400, 353, 12.5, "#ffd08a");
    text(S.say.b, 400, 370, 12, "#f8f4ff");
    g.restore();
  }
  // Pílula superior minimalista (Vida / Escudo / Ouro / Onda)
  var waveLbl = typeof t === "function" ? t("wave") : "Onda";
  var nextHint = (!S.q.length && !S.E.length && S.wave < W)
    ? ("  ·  " + Math.max(1, Math.ceil(S.wait)) + "s")
    : "";
  var hudStr =
    "♥ " + Math.max(0, S.hp) +
    (S.ward ? "   ◆ " + S.ward : "") +
    "   ● " + S.gold +
    "   " + waveLbl + " " + S.wave + (L == 6 ? "" : "/" + W) + nextHint;
  g.save();
  g.font = "bold 14px system-ui, sans-serif";
  var hw = Math.max(240, g.measureText(hudStr).width + 36);
  g.fillStyle = "rgba(16, 8, 34, 0.72)";
  g.strokeStyle = "rgba(230, 191, 106, 0.55)";
  g.lineWidth = 1.4;
  g.beginPath();
  g.roundRect(400 - hw / 2, 7, hw, 28, 14);
  g.fill();
  g.stroke();
  g.fillStyle = "#fff5d8";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(hudStr, 400, 21.5);
  g.restore();
  if (S.pause) {
    g.save();
    g.fillStyle = "rgba(8, 4, 20, 0.45)";
    g.fillRect(0, 0, 800, 450);
    text(typeof t === "function" ? t("paused") : "Pausado", 400, 225, 38, "#ffe7a0");
    g.restore();
  }
}
