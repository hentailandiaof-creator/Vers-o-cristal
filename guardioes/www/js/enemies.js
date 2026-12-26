function mob(e) {
  var r = e.rad,
    t = S.t * 9 + e.d / 9,
    b = Math.sin(t),
    x = e.x,
    y = e.y,
    k = e.boss ? 8 + e.boss : e.k,
    I = "#160c24",
    i,
    j;
  function el(c, X, Y, a, d) {
    g.fillStyle = c;
    g.strokeStyle = I;
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(X, Y, a, d, 0, 0, 7);
    g.fill();
    g.stroke();
  }
  function box(c, X, Y, W, h) {
    g.fillStyle = c;
    g.fillRect(X, Y, W, h);
    g.strokeStyle = I;
    g.lineWidth = 2;
    g.strokeRect(X, Y, W, h);
  }
  function eye(X, Y, c) {
    el(c || "#ff5", X - 4, Y, 2.5, 3);
    el(c || "#ff5", X + 4, Y, 2.5, 3);
  }
  shadow(x, y + r, r);
  if (enemyAtlas.naturalWidth) {
    spriteAt(
      k,
      x,
      y - (e.boss ? 16 : 5) + b * 3,
      e.boss ? 83 + 35 * Math.max(0, 1 - (S.t - e.arrival)) : 43,
      t,
    );
  } else if (k == 0 || k == 5) {
    var c = k ? "#e0608a" : "#59c98a";
    el(c, x, y + 4 - b * 2, r + b * 2, r - 4 - b * 2);
    el("#fff6", x - 5, y - 2, 4, 2);
    eye(x, y + 2, "#fff");
    if (k == 5) el("#ff9ab8", x, y - 9 - b * 3, 6, 5);
  } else if (k == 1) {
    for (i = -1; i < 2; i += 2) {
      line(x + i * 8, y + 4, x + i * 8 + b * 6, y + 14, I, 4);
      line(x + i * 3, y + 4, x + i * 3 - b * 6, y + 14, I, 4);
    }
    line(x - 12, y, x - 22, y - 8 + b * 4, "#8a5a3a", 6);
    el("#b0764a", x, y, 15, 8);
    el("#c8905a", x + 11, y - 6, 8, 7);
    tri("#8a5a3a", [x + 6, y - 10, x + 8, y - 20, x + 12, y - 11]);
    eye(x + 12, y - 7);
  } else if (k == 2) {
    box("#77808e", x - 12, y - 10, 24, 20);
    box("#99a3b2", x - 8, y - 20, 16, 11);
    box("#666e7a", x - 20, y - 8 + b * 3, 8, 16);
    box("#666e7a", x + 12, y - 8 - b * 3, 8, 16);
    eye(x, y - 15, "#6ff");
    line(x - 6, y - 4, x + 3, y + 6, "#6ff", 2);
  } else if (k == 3) {
    y -= 14;
    var f = b * 9;
    tri("#4a2a70", [x - 6, y, x - 28, y - 10 - f, x - 18, y + 9]);
    tri("#4a2a70", [x + 6, y, x + 28, y - 10 - f, x + 18, y + 9]);
    el("#6a44a0", x, y, 9, 10);
    tri("#6a44a0", [x - 8, y - 5, x - 7, y - 17, x - 1, y - 9]);
    tri("#6a44a0", [x + 8, y - 5, x + 7, y - 17, x + 1, y - 9]);
    eye(x, y - 1, "#f55");
  } else if (k == 4) {
    box("#e8d8b8", x - 7, y - 2, 14, 14);
    el("#3aa860", x, y - 7, 16, 9);
    el("#cfe", x - 6, y - 9, 3, 2);
    el("#cfe", x + 5, y - 6, 3, 2);
    eye(x, y + 4, I);
    line(x + 13, y + 12, x + 15, y - 12, "#8a5a32", 3);
    el("#7f7", x + 15, y - 14, 4 + b, 4 + b);
  } else if (k == 6) {
    g.globalAlpha = 0.7;
    g.fillStyle = "#cfe8ff";
    g.beginPath();
    g.arc(x, y - 4, 12, 3.14, 6.28);
    for (i = 0; i <= 6; i++)
      g.lineTo(x + 12 - i * 4, y + 10 + (i % 2 ? 5 : 0) + b * 2);
    g.fill();
    eye(x, y - 4, I);
    el(I, x, y + 4, 3, 4);
    g.globalAlpha = 1;
  } else if (k == 7) {
    line(x - 4, y + 6, x - 5 - b * 3, y + 15, "#ddd", 3);
    line(x + 4, y + 6, x + 5 + b * 3, y + 15, "#ddd", 3);
    box("#d8d0c0", x - 6, y - 5, 12, 12);
    el("#eee6d4", x, y - 12, 9, 8);
    eye(x, y - 12, "#f33");
    el("#8a2a3a", x - 11, y + 1, 8, 11);
    el("#ffd05a", x - 11, y + 1, 3, 3);
    line(x + 10, y + 6, x + 16, y - 18, "#cdd", 3);
  } else if (k == 8) {
    for (i = -1; i < 2; i++) {
      line(x + i * 7, y, x + i * 11 - 6, y + 11 + b * i * 3, I, 3);
    }
    el("#d85a2a", x, y, 13, 8);
    el("#e8743a", x + 12, y - 2, 6, 5);
    line(x - 10, y - 2, x - 20, y - 14, "#d85a2a", 5);
    line(x - 20, y - 14, x - 8, y - 22 + b * 3, "#d85a2a", 4);
    el("#7f3", x - 7, y - 22 + b * 3, 3, 3);
    eye(x + 12, y - 3);
  } else if (k == 9) {
    for (i = 0; i < 4; i++) {
      j = Math.sin(t + i) * 5;
      for (var q = -1; q < 2; q += 2) {
        line(
          x + q * 12,
          y - 6 + i * 5,
          x + q * 30,
          y - 18 + i * 9 + j,
          "#3a1030",
          4,
        );
        line(
          x + q * 30,
          y - 18 + i * 9 + j,
          x + q * 36,
          y + 4 + i * 7 + j,
          "#3a1030",
          3,
        );
      }
    }
    el("#7a1f5c", x, y + 8, 22, 18);
    el("#9a2f70", x, y - 10, 15, 12);
    for (i = -1; i < 2; i++) eye(x + i * 8, y - 13 + Math.abs(i) * 4, "#f44");
    tri("#fc5", [x - 4, y, x, y + 15, x + 4, y]);
  } else if (k == 10) {
    y -= 10;
    el("#dff8", x - 24, y - 12 + b * 5, 18, 10);
    el("#dff8", x + 24, y - 12 + b * 5, 18, 10);
    el("#f2b830", x, y + 10, 17, 22);
    for (i = 0; i < 3; i++)
      line(x - 15, y + 6 + i * 9, x + 15, y + 6 + i * 9, I, 4);
    el("#3b2a8c", x, y - 15, 13, 12);
    eye(x, y - 15, "#f6f");
    tri("#ffd05a", [x - 10, y - 24, x, y - 42, x + 10, y - 24]);
    tri("#eee", [x - 3, y + 30, x, y + 40, x + 3, y + 30]);
  } else {
    box("#8c1c1c", x - 22, y - 14, 44, 34);
    box("#b0302a", x - 14, y - 32, 28, 20);
    for (i = -1; i < 2; i += 2) {
      tri("#eee", [x + i * 10, y - 30, x + i * 32, y - 48, x + i * 18, y - 24]);
      box("#701414", x + i * 30 - 7, y - 10 + i * b * 5, 14, 30);
    }
    eye(x, y - 23, "#ff0");
    line(x - 12, y - 6, x + 4, y + 16, "#fa0", 3);
    line(x + 10, y - 8, x - 2, y + 6, "#fa0", 3);
  }
  if (e.weak > 0) text("▼", x + r, y - r, 12, "#f9f");
  if (e.el != null) el(EC[e.el], x + r, e.y + r + 8, 4, 4);
  if (e.gild) text("💰", x, y - r - 10, 16);
  if (e.dot > 0) el("#7f4", x - r, y - r, 3, 4);
  if (e.shield) {
    g.strokeStyle = "#7ff";
    g.lineWidth = 3;
    g.beginPath();
    g.arc(x, y, r + 14, 0, 7);
    g.stroke();
  }
  var by = e.y + r + 6;
  g.fillStyle = I;
  g.fillRect(e.x - r, by, r * 2, 5);
  g.fillStyle = "#f55";
  g.fillRect(e.x - r, by, r * 2 * Math.max(0, e.hp / e.max), 5);
}
