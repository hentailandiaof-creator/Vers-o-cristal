function draw() {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(bg, 0, 0);
  if (S.shake > 0) {
    S.shake -= 0.016;
    g.translate(Math.random() * 8 - 4, Math.random() * 8 - 4);
  }
  var T = performance.now() / 1000,
    Z = path[path.length - 1];
  var nt = (1 - Math.cos(S.t / 18)) / 2;
  g.fillStyle = "rgba(12,10,60," + nt * 0.5 + ")";
  g.fillRect(0, 0, 800, 450);
  if (nt > 0.4)
    path.forEach(function (p) {
      var q = g.createRadialGradient(p[0], p[1], 2, p[0], p[1], 60);
      q.addColorStop(0, "rgba(255,200,90,.35)");
      q.addColorStop(1, "rgba(255,200,90,0)");
      g.fillStyle = q;
      g.fillRect(p[0] - 60, p[1] - 60, 120, 120);
    });
  var sg = g.createLinearGradient(0, 0, 0, 48);
  sg.addColorStop(0, nt > 0.5 ? "#0a0a30" : "#4a9ae0");
  sg.addColorStop(1, nt > 0.5 ? "rgba(40,30,90,.5)" : "rgba(255,200,150,.55)");
  g.fillStyle = sg;
  g.fillRect(0, 0, 800, 48);
  if (nt > 0.5)
    for (var st = 0; st < 40; st++) {
      g.fillStyle = "#fff";
      g.fillRect((st * 97) % 800, (st * 31) % 40, 2, 2);
    }
  var u = (S.t / 113 + 0.25) % 1,
    sx = ((u * 2) % 1) * 800,
    sy = 44 - Math.sin(((u * 2) % 1) * 3.1416) * 26;
  circ(sx, sy, u < 0.5 ? 13 : 11, u < 0.5 ? "#ffd84a" : "#e8ecff");
  if (u >= 0.5) {
    g.fillStyle = "#0a0a30";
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
  g.save();
  g.shadowBlur = 20;
  g.shadowColor = "#c6f";
  for (var i = 0; i < 3; i++) {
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
  for (var i = 0; i < 25; i++) {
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
    ][L];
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
    if (S.bless > 0) text("✨", h.x - 20, h.y - 12, 14);
    chibi(h);
  });
  S.E.forEach(mob);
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
      g.strokeStyle = f.col;
      g.lineWidth = 4;
      g.beginPath();
      if (f.r) g.arc(f.x, f.y, f.r * (1 - f.t), 0, 7);
      else {
      }
      g.stroke();
    }
  });
  if (cfg.st !== 0)
    S.T.forEach(function (h) {
      var a = H[h.k];
      if (a.ty < 4)
        text(
          "⚔" +
            Math.round(
              a.d *
                (1 + 0.7 * (h.l - 1)) *
                (1 + 0.08 * ((meta[h.k] || 1) - 1)) *
                (h.fu || 1),
            ) +
            " ◎" +
            a.r +
            " ⚡" +
            (1 / a.cd).toFixed(1),
          h.x,
          h.y - 30,
          9,
          "#cff",
        );
    });
  if (S.say && S.say.t > 0) {
    S.say.t -= 0.016;
    g.fillStyle = "#160f30e6";
    g.fillRect(90, 370, 620, 66);
    text(S.say.a, 400, 395, 16, "#ff9a9a");
    text(S.say.b, 400, 422, 15, "#fff");
  }
  text(
    "❤ " +
      Math.max(0, S.hp) +
      (S.ward ? "  🛡 " + S.ward : "") +
      "   🪙 " +
      S.gold +
      "   Onda " +
      S.wave +
      (L == 6 ? "" : "/" + W) +
      (!S.q.length && !S.E.length && S.wave < W
        ? "   próxima em " + Math.max(1, Math.ceil(S.wait)) + "s"
        : ""),
    400,
    24,
    18,
  );
  if (S.pause) text("Pausado", 400, 230, 40);
}
