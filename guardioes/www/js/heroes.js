var LK =
    "0000 5401 1102 3302 2112 1007 4368 640d 2579 1580 501c 1141 4451 3329 0346 244f 3002 2512 053a 6151 541e 2004 0308 2149 2205 5011 1552 322f 1451 353d 2268 257a 0501 0304 4306 1571".split(
      " ",
    ),
  SPR = {};
function animFamily(k) {
  if (k === 35) return "dragao";
  if (k === 11 || k === 18 || k === 21 || k === 33) return "assassino";
  if (k === 0 || k === 6 || k === 7 || k === 34) return "neko";
  if (typeof H !== "undefined" && H[k] && H[k].ty === 6) return "invocador";
  var ty = typeof H !== "undefined" && H[k] ? H[k].ty : 0;
  if (ty === 1) return "arqueiro";
  if (ty === 2 || ty === 3 || ty === 4) return "mago";
  if (ty === 0) return "espadachim";
  return "corpo";
}
function spr(k, back) {
  var eqId = eqs[k] || 0,
    S0 = skin(k, eqId),
    cInfo = typeof customSkinInfo === "function" ? customSkinInfo(eqId) : null,
    isCustomSkin = !!cInfo && cInfo.heroId === k,
    key = k + "_" + !!back + "_" + eqId;
  if ((!S0 || isCustomSkin) && typeof customSpr === "function") {
    var cs = customSpr(k, eqId);
    if (cs) return cs;
  }
  if (SPR[key]) return SPR[key];
  var a = H[k],
    v = LK[k] || "0000",
    hs = S0 && eqs[k] > 100 ? (+v[0] + eqs[k] - 100) % 7 : +v[0],
    of = S0 ? S0[3] : +v[1],
    ac = S0 ? S0[4] : +v[2],
    wp = S0 && S0[5] != null ? S0[5] : parseInt(v[3], 16),
    c = document.createElement("canvas");
  c.width = 80;
  c.height = 104;
  var x = c.getContext("2d");
  x.scale(2, 2);
  var sk =
      k === 36
        ? "#925d48"
        : k == 32
          ? "#e8e4d0"
          : k == 21 || k == 22
            ? "#c98a63"
            : "#f6cfae",
    hc = S0 ? S0[1] : a.hair,
    cc = S0 ? S0[2] : a.col,
    dk = "#2a2038";
  function R(col, X, Y, w, h) {
    x.fillStyle = col;
    x.fillRect(X, Y, w, h);
  }
  function O(col, X, Y, rx, ry) {
    x.fillStyle = col;
    x.beginPath();
    x.ellipse(X, Y, rx, ry, 0, 0, 7);
    x.fill();
  }
  if (k == 31 || k == 35) {
    x.fillStyle = k == 31 ? "#5a1a60" : "#b02a18";
    [-1, 1].forEach(function (m) {
      x.beginPath();
      x.moveTo(20 + m * 4, 26);
      x.lineTo(20 + m * 19, 12);
      x.lineTo(20 + m * 17, 30);
      x.lineTo(20 + m * 14, 26);
      x.lineTo(20 + m * 12, 36);
      x.lineTo(20 + m * 8, 32);
      x.fill();
    });
    R(x.fillStyle, 27, 36, 8, 2);
    R(x.fillStyle, 34, 32, 2, 5);
    R(x.fillStyle, 33, 30, 4, 3);
  }
  if (ac == 8) {
    O(hc, 31, 38, 5, 8);
    O("#fff", 33, 32, 3, 3);
  }
  if (of == 5) {
    R("#7a1f3a", 11, 24, 18, 20);
    R("#7a1f3a", 9, 34, 22, 10);
  }
  if (hs == 1) {
    R(hc, 11, 10, 18, 30);
  }
  if (hs == 2) {
    R(hc, 11, 10, 18, 22);
    for (var i = 0; i < 5; i++) {
      O(hc, 11 + (i % 2), 18 + i * 5, 4, 4);
      O(hc, 29 - (i % 2), 18 + i * 5, 4, 4);
    }
  }
  if (hs == 3) {
    O(hc, 31, 10, 4, 4);
    R(hc, 30, 11, 5, 18);
  }
  if (hs == 4) {
    R(hc, 6, 13, 6, 20);
    R(hc, 28, 13, 6, 20);
  }
  if (hs == 6) O(hc, 20, 3, 5, 4);
  var legs = of == 3 || of == 0;
  R(legs ? dk : sk, 15, 38, 4, 10);
  R(legs ? dk : sk, 21, 38, 4, 10);
  R("#3a2a2a", 14, 46, 5, 4);
  R("#3a2a2a", 21, 46, 5, 4);
  R(cc, 14, 24, 12, 13);
  R(sk, 19, 23, 2, 2);
  R(cc, 10, 25, 4, 9);
  R(cc, 26, 25, 4, 9);
  R(sk, 10, 34, 4, 3);
  R(sk, 26, 34, 4, 3);
  if (of == 0) {
    R("#c9d2e0", 14, 24, 12, 5);
    R("#c9d2e0", 9, 24, 5, 4);
    R("#c9d2e0", 26, 24, 5, 4);
    R("#ffd05a", 14, 34, 12, 2);
    R(dk, 14, 36, 12, 4);
  }
  if (of == 1) {
    R(cc, 13, 35, 14, 7);
    R(cc, 12, 41, 16, 6);
    R("#ffd05a", 19, 25, 2, 21);
  }
  if (of == 2) {
    R("#f4f4f8", 13, 24, 4, 20);
    R("#f4f4f8", 23, 24, 4, 20);
    R("#f4f4f8", 9, 25, 5, 9);
    R("#f4f4f8", 26, 25, 5, 9);
    R(dk, 17, 36, 6, 4);
  }
  if (of == 3) {
    R(cc, 14, 36, 12, 5);
    R("#ffd05a", 18, 24, 1, 13);
    R(dk, 14, 34, 12, 2);
  }
  if (of == 4) {
    R(dk, 14, 33, 12, 2);
    R(cc, 13, 35, 14, 6);
  }
  if (of == 5) {
    R("#ffd05a", 14, 24, 12, 2);
    R(dk, 14, 36, 12, 6);
  }
  O(sk, 20, 15, 8, 8);
  if (a.st & 1) {
    R(sk, 8, 14, 4, 2);
    R(sk, 6, 12, 3, 2);
    R(sk, 28, 14, 4, 2);
    R(sk, 31, 12, 3, 2);
    R(sk, 4, 10, 3, 2);
    R(sk, 33, 10, 3, 2);
    R(sk, 3, 8, 2, 2);
    R(sk, 35, 8, 2, 2);
  }
  if (!back) {
    R("#fff", 15, 14, 3, 4);
    R("#fff", 22, 14, 3, 4);
    R(cc == "#eee" ? "#36a" : cc, 16, 15, 2, 3);
    R(cc == "#eee" ? "#36a" : cc, 22, 15, 2, 3);
    R("#e88", 14, 19, 2, 1);
    R("#e88", 24, 19, 2, 1);
    R("#a55", 19, 20, 2, 1);
    O(hc, 20, 9, 9, 5);
    R(hc, 11, 9, 3, 12);
    R(hc, 26, 9, 3, 12);
    R(hc, 14, 11, 5, 2);
    R(hc, 23, 11, 2, 3);
  } else O(hc, 20, 13, 9, 10);
  if (!back) {
    var e = k % 4;
    [15, 22].forEach(function (X) {
      R(dk, X, 13.5, 3, 0.5);
      R("#fff", X + 1.5, 15, 1, 1);
      R("#ffffffaa", X + 0.5, 17, 0.5, 0.5);
      if (e == 1) R(sk, X, 14, 3, 1);
      if (e == 2) R(dk, X - 0.5, 13, 1, 0.5);
      if (e == 3) R(dk, X, 18, 3, 0.5);
    });
    R(hc, 15, 12, 3, 0.5);
    R(hc, 22, 12, 3, 0.5);
    R(sk, 19, 20, 2, 1);
    var mo = k % 3;
    if (mo == 0) {
      R("#a44", 19, 20, 2, 0.5);
      R("#a44", 18.5, 19.5, 0.5, 0.5);
      R("#a44", 21, 19.5, 0.5, 0.5);
    }
    if (mo == 1) {
      R("#8a2a3a", 19, 20, 2, 1.5);
      R("#f9a", 19, 21, 2, 0.5);
    }
    if (mo == 2) R("#c45", 19.5, 20, 1, 0.5);
    if (k % 7 == 3) R(dk, 23, 20, 0.5, 0.5);
  }
  for (i = 0; i < 6; i++) R("#ffffff40", 12.5 + i * 3, 6.5 + (i % 2), 0.5, 4);
  for (i = 0; i < 4; i++) R("#00000035", 12 + i * 5, 9, 0.5, 5);
  var tm = k % 6,
    G2 = "#ffd86a";
  if (tm == 0) {
    R(G2, 14, 27, 12, 0.5);
    R(G2, 14, 29, 12, 0.5);
  }
  if (tm == 1) {
    R(G2, 19, 26, 2, 3);
    R("#fff", 19.5, 26.5, 1, 1);
  }
  if (tm == 2)
    for (i = 0; i < 5; i++) R("#fff", 14 + i * 2.3, 25 + i * 2, 2.5, 1.5);
  if (tm == 3) for (i = 0; i < 4; i++) R(G2, 21, 26 + i * 2.5, 1, 1);
  if (tm == 4) {
    R(G2, 9.5, 25, 5, 1);
    R(G2, 25.5, 25, 5, 1);
    R("#fff", 17, 24, 6, 1.5);
  }
  if (tm == 5) {
    R(dk, 14, 31, 12, 2);
    R(G2, 18.5, 31, 3, 2);
  }
  R("#ffffff55", 14.5, 24.5, 0.5, 12);
  R("#00000030", 19.8, 38, 0.5, 8);
  if (hs == 5) {
    for (i = 0; i < 5; i++) O(hc, 28, 19 + i * 4, 3, 3);
  }
  R("#ffffff55", 15, 6, 6, 1);
  if (k == 21) {
    R("#b0203a", 12, 20, 2, 14);
    R("#b0203a", 27, 18, 2, 12);
  }
  if (ac == 8) {
    [-1, 1].forEach(function (m) {
      x.fillStyle = hc;
      x.beginPath();
      x.moveTo(20 + m * 3, 7);
      x.lineTo(20 + m * 11, 0);
      x.lineTo(20 + m * 10, 11);
      x.fill();
      R("#fbc", 19 + m * 8, 4, 2, 4);
    });
  }
  if (ac == 1) {
    R("#ffd05a", 14, 4, 12, 3);
    R("#ffd05a", 14, 2, 2, 2);
    R("#ffd05a", 19, 1, 2, 3);
    R("#ffd05a", 24, 2, 2, 2);
  }
  if (ac == 2 && !back) {
    x.strokeStyle = dk;
    x.strokeRect(14.5, 13.5, 5, 5);
    x.strokeRect(21.5, 13.5, 5, 5);
    R(dk, 19, 15, 3, 1);
  }
  if (ac == 3) R("#ddd", 12, 14, 16, 4);
  if (ac == 4) {
    R(dk, 9, 6, 22, 3);
    R(a.col, 14, 0, 12, 7);
    R("#ffd05a", 14, 5, 12, 2);
  }
  if (ac == 5) {
    for (i = 0; i < 5; i++) {
      R("#ffd05a", 11 + i, 11 - i * 2, 3, 2);
      R("#ffd05a", 26 - i, 11 - i * 2, 3, 2);
    }
  }
  if (ac == 6) {
    R(dk, 13, 4, 14, 2);
    O("#4cf", 11, 14, 2, 4);
    O("#4cf", 29, 14, 2, 4);
  }
  if (ac == 7) {
    R("#eee", 11, 3, 3, 7);
    R("#eee", 26, 3, 3, 7);
  }
  var wc = document.createElement("canvas");
  wc.width = 80;
  wc.height = 104;
  var bx = x;
  x = wc.getContext("2d");
  x.scale(2, 2);
  var W = "#d8e2f0",
    B = "#8a5a32",
    G = "#ffd05a";
  if (wp == 0) {
    R(W, 33, 12, 3, 22);
    R(G, 30, 33, 9, 2);
    R(B, 33, 35, 3, 5);
  }
  if (wp == 1) {
    x.strokeStyle = B;
    x.lineWidth = 2;
    x.beginPath();
    x.arc(29, 30, 10, -1.3, 1.3);
    x.stroke();
    R(W, 32, 20, 1, 20);
  }
  if (wp == 2) {
    R(B, 33, 14, 2, 32);
    O(a.col, 34, 11, 4, 4);
    R("#fff", 33, 9, 1, 1);
  }
  if (wp == 3) {
    R("#aab", 33, 18, 3, 20);
    R("#aab", 30, 13, 3, 7);
    R("#aab", 36, 13, 3, 7);
    R("#aab", 30, 18, 9, 3);
  }
  if (wp == 4) {
    R(W, 11, 36, 3, 10);
    R(W, 27, 36, 3, 10);
    R(dk, 10, 34, 5, 3);
    R(dk, 26, 34, 5, 3);
  }
  if (wp == 5) {
    R("#dff", 32, 20, 5, 16);
    R("#4e8", 33, 27, 3, 8);
    R(W, 34, 13, 1, 7);
    R(dk, 31, 36, 7, 2);
  }
  if (wp == 6) {
    R(B, 32, 26, 3, 13);
    R(B, 37, 30, 3, 13);
    R("#999", 34, 25, 5, 1);
    R("#999", 38, 26, 1, 5);
  }
  if (wp == 7) {
    R(B, 34, 8, 2, 40);
    R(W, 32, 4, 6, 7);
    R(W, 34, 1, 2, 4);
  }
  if (wp == 8) {
    R(dk, 26, 29, 13, 4);
    R(dk, 28, 33, 3, 4);
    R("#777", 36, 27, 3, 2);
  }
  if (wp == 9) {
    R("#7a2a50", 29, 29, 10, 11);
    R("#fff", 30, 30, 8, 2);
    R(G, 33, 34, 3, 3);
  }
  if (wp == 10) {
    R(B, 34, 8, 2, 40);
    R(W, 24, 6, 12, 3);
    R(W, 22, 9, 5, 3);
  }
  if (wp == 11) {
    R(B, 33, 18, 3, 26);
    R("#889", 27, 11, 13, 9);
  }
  if (wp == 12) {
    O("#c9d2e0", 32, 32, 7, 9);
    O(a.col, 32, 32, 4, 6);
  }
  if (wp == 13) {
    x.fillStyle = a.col;
    x.beginPath();
    x.moveTo(31, 37);
    x.arc(31, 37, 11, -2.4, -0.2);
    x.fill();
    R(B, 30, 36, 3, 7);
  }
  if (wp == 14) {
    O("#c89a3a", 32, 37, 6, 7);
    R(B, 29, 29, 6, 3);
    R(G, 31, 35, 2, 5);
  }
  if (wp == 15) {
    O("#8f8", 33, 36, 5, 5);
    R("#dff", 31, 27, 4, 6);
    R(B, 31, 26, 4, 2);
  }
  var w2 = document.createElement("canvas");
  w2.width = 80;
  w2.height = 104;
  var z = w2.getContext("2d");
  z.scale(2, 2);
  z.drawImage(
    wc,
    -[5, 10, 5, 5, 0, 5, 5, 6, 2, 4, 5, 5, 3, 2, 3, 5][wp],
    0,
    40,
    52,
  );
  if (wp != 4) {
    z.fillStyle = sk;
    z.fillRect(27, 33, 4, 4);
  }
  wc = w2;
  x = bx;
  function ol(c) {
    var o = document.createElement("canvas");
    o.width = 84;
    o.height = 108;
    var y = o.getContext("2d");
    [
      [0, 2],
      [4, 2],
      [2, 0],
      [2, 4],
    ].forEach(function (d) {
      y.drawImage(c, d[0], d[1]);
    });
    y.globalCompositeOperation = "source-in";
    y.fillStyle = "#140c22";
    y.fillRect(0, 0, 84, 108);
    y.globalCompositeOperation = "source-over";
    y.drawImage(c, 2, 2);
    y.globalCompositeOperation = "source-atop";
    var q = y.createLinearGradient(16, 0, 68, 0);
    q.addColorStop(0, "rgba(255,255,255,.25)");
    q.addColorStop(0.5, "rgba(255,255,255,0)");
    q.addColorStop(1, "rgba(20,0,60,.38)");
    y.fillStyle = q;
    y.fillRect(0, 0, 84, 108);
    return o;
  }
  return (SPR[key] = { b: ol(c), w: ol(wc), wp: wp });
}
function chibi(h) {
  var a = H[h.k],
    T = performance.now() / 1000,
    k = h.k,
    x = h.x,
    y = h.y,
    p = S && h.anim != null ? (S.t - h.anim) / 0.35 : 2,
    on = p >= 0 && p < 1,
    s = on ? Math.sin(p * 3.1416) : 0,
    sp = spr(k, h.back),
    w = sp.wp,
    m = k % 6;
  var fam = animFamily(k),
    ang = h.q || 0,
    faceDir = Math.cos(ang) < 0 ? -1 : 1,
    dir = on ? faceDir : (S && S.sel === h ? 1 : (Math.sin(T * 0.4 + k) > 0.999 ? -1 : 1));
  if (h._selFx > 0) h._selFx = Math.max(0, h._selFx - 0.05);
  var selBounce = h._selFx > 0 ? Math.sin(h._selFx * Math.PI) * 9 : 0;
  var evoLv = typeof getHeroEvoLevel === "function" ? getHeroEvoLevel(k) : 0;
  // Living idle aura for custom/secret skins, evolutions, dragons & Divine heroes
  if (sp.secretId || fam === "dragao" || a.sec || a.divine || evoLv > 0) {
    g.save();
    var ag = g.createRadialGradient(x, y + 18, 4, x, y + 18, 34 + evoLv * 5 + Math.sin(T * 3.5 + k) * 4);
    var acol = a.divine
      ? "#ffd96b"
      : evoLv >= 3
        ? "#ffd86b"
        : evoLv === 2
          ? "#c985ff"
          : evoLv === 1
            ? "#68e2ff"
            : sp.secretId && typeof customSkinInfo === "function"
              ? (customSkinInfo(sp.secretId).accent || a.col)
              : (fam === "dragao" ? "#ff7a4a" : "#ffe66b");
    ag.addColorStop(0, typeof hexAlpha === "function" ? hexAlpha(acol, "66") : acol);
    ag.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = ag;
    g.beginPath();
    g.ellipse(x, y + 20, 34 + evoLv * 4, 14 + evoLv * 2, 0, 0, 7);
    g.fill();
    if (a.divine || evoLv >= 2) {
      g.strokeStyle = typeof hexAlpha === "function" ? hexAlpha(acol, "aa") : acol;
      g.lineWidth = a.divine ? 2.2 : 1.6;
      g.beginPath();
      g.ellipse(x, y + 22, 24 + evoLv * 3, 9 + evoLv, T * 1.4, 0, 7);
      g.stroke();
    }
    g.restore();
  }
  var isVict = typeof won !== "undefined" && won;
  var isDef = !!(S && S.over && S.hp <= 0 && !isVict);
  var ultP = h.ultFx != null && S ? (S.t - h.ultFx) / 0.95 : 2;
  var ultOn = ultP >= 0 && ultP < 1;
  var hurtP = h._hurtFx != null && S ? (S.t - h._hurtFx) / 0.36 : 2;
  var hurtOn = hurtP >= 0 && hurtP < 1;

  // Dramatic ascension pillar & shockwave ring exclusively for ULTIMATE
  if (ultOn) {
    g.save();
    var uSin = Math.sin(ultP * Math.PI);
    var beamGrad = g.createLinearGradient(x, y - 160, x, y + 30);
    beamGrad.addColorStop(0, "rgba(255,255,255,0)");
    beamGrad.addColorStop(0.55, typeof hexAlpha === "function" ? hexAlpha(a.col, "aa") : a.col);
    beamGrad.addColorStop(1, "#fff6c8ee");
    g.globalAlpha = uSin * 0.72;
    g.fillStyle = beamGrad;
    g.fillRect(x - 22 - ultP * 14, y - 140, 44 + ultP * 28, 172);
    g.strokeStyle = "#fff5b8";
    g.lineWidth = 3.5 * (1 - ultP) + 0.8;
    g.beginPath();
    g.ellipse(x, y + 24, 18 + ultP * 76, 8 + ultP * 28, 0, 0, 7);
    g.stroke();
    g.restore();
  }
  // Family-specific ground casting sigil during active attack or skill
  if ((on && (fam === "mago" || fam === "invocador" || fam === "dragao")) || (h.cast != null && S && S.t - h.cast < 0.65)) {
    g.save();
    var sigP = on ? p : Math.min(1, (S.t - h.cast) / 0.65);
    g.globalAlpha = Math.sin(sigP * Math.PI) * 0.85;
    g.strokeStyle = a.col;
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(x, y + 24, 24 + sigP * 14, 9 + sigP * 5, 0, 0, 7);
    g.stroke();
    g.setLineDash([5, 5]);
    g.beginPath();
    g.ellipse(x, y + 24, 18 + sigP * 9, 7 + sigP * 3, T * 3, 0, 7);
    g.stroke();
    g.setLineDash([]);
    g.restore();
  }
  // V16: Estado real de animação para spritesheets (idle, walk, attack, special, ult, hurt, victory, defeat)
  var hasCustomSkin = typeof eqs !== "undefined" && eqs && Number(eqs[k]) > 0;
  var sheetAnimState = "idle";
  var sheetAnimProg = 0;
  if (isDef) {
    sheetAnimState = "defeat";
  } else if (isVict) {
    sheetAnimState = "victory";
  } else if (ultOn) {
    sheetAnimState = "ult";
    sheetAnimProg = ultP;
  } else if (h.cast != null && S && S.t - h.cast < 0.55) {
    sheetAnimState = "special";
    sheetAnimProg = Math.max(0, Math.min(0.999, (S.t - h.cast) / 0.55));
  } else if (hurtOn) {
    sheetAnimState = "hurt";
    sheetAnimProg = hurtP;
  } else if (on) {
    sheetAnimState = (a.ty == 0 || fam === "neko" || fam === "assassino" || fam === "corpo") && p < 0.25 ? "walk" : "attack";
    sheetAnimProg = p;
  }
  var sheetFrame = (!hasCustomSkin && typeof getHeroSheetFrame === "function")
    ? getHeroSheetFrame(k, sheetAnimState, T, sheetAnimProg, k)
    : null;

  if (on && (a.ty == 0 || fam === "neko" || fam === "assassino" || fam === "corpo") && h.tx != null) {
    var dx = h.tx - x,
      dy = h.ty - y,
      d = Math.hypot(dx, dy) || 1,
      dashCurve = p < 0.22 ? -0.22 * (p / 0.22) : Math.sin(((p - 0.22) / 0.78) * Math.PI),
      r = Math.max(0, d - (fam === "assassino" ? 18 : 26)) * dashCurve;
    for (var i = 3; i > 0; i--) {
      if (dashCurve <= 0) break;
      g.globalAlpha = (fam === "assassino" ? 0.24 : 0.16) * (1 - i * 0.2);
      if (sheetFrame) {
        var stw = (sheetFrame.sw / sheetFrame.sh) * 64;
        g.drawImage(
          sheetFrame.img,
          sheetFrame.sx, sheetFrame.sy, sheetFrame.sw, sheetFrame.sh,
          x + (dx / d) * r * (1 - i * 0.22) - stw / 2,
          y + (dy / d) * r * (1 - i * 0.22) - 32,
          stw, 64,
        );
      } else if (sp.custom) {
        var tw = ((sp.b.naturalWidth || sp.b.width || 1024) / (sp.b.naturalHeight || sp.b.height || 1536)) * 64;
        g.drawImage(
          sp.b,
          x + (dx / d) * r * (1 - i * 0.22) - tw / 2,
          y + (dy / d) * r * (1 - i * 0.22) - 32,
          tw,
          64,
        );
      } else {
        g.drawImage(
          sp.b,
          x + (dx / d) * r * (1 - i * 0.22) - 23,
          y + (dy / d) * r * (1 - i * 0.22) - 31,
          46,
          59,
        );
      }
    }
    g.globalAlpha = 1;
    x += (dx / d) * r;
    y += (dy / d) * r;
  }
  g.save();
  g.imageSmoothingEnabled = !!(sp.custom || sheetFrame);
  var victHop = isVict ? Math.abs(Math.sin(T * 5.2 + k * 0.7)) * 11 : 0;
  var hurtShake = hurtOn ? Math.sin(hurtP * 38) * 5 * (1 - hurtP) : 0;
  g.translate(x + hurtShake, y + 28 - selBounce - victHop + (isDef ? 6 : 0));
  // Subtle living breathing + organic hair/cloak skew sway
  var breath = Math.sin(T * 3 + k) * (isDef ? 0.015 : 0.032);
  var sway = Math.sin(T * 2.1 + k * 1.4) * 0.028;
  g.scale(dir, (isDef ? 0.88 : 1) + breath);
  g.transform(1, 0, on ? 0 : sway, 1, 0, 0);
  if (isDef) {
    g.globalAlpha = 0.62;
    g.rotate(0.18 * (k % 2 ? 1 : -1));
  }
  if (isVict) {
    g.rotate(Math.sin(T * 5.2 + k * 0.7) * 0.08);
  }
  if (ultOn) {
    var uPop = Math.sin(ultP * Math.PI);
    g.translate(0, -24 * uPop);
    g.scale(1 + uPop * 0.24, 1 + uPop * 0.24);
  } else if (h.cast != null && S && S.t - h.cast < 0.55) {
    var cp = (S.t - h.cast) / 0.55;
    g.translate(0, -16 * Math.sin(cp * Math.PI));
    g.scale(1 + Math.sin(cp * Math.PI) * 0.14, 1 + Math.sin(cp * Math.PI) * 0.14);
    g.rotate(0.16 * Math.sin(cp * Math.PI));
  }
  if (h.stun > 0) g.rotate(Math.sin(T * 40) * 0.15);
  if (hurtOn) g.rotate(-0.18 * Math.sin(hurtP * Math.PI));
  if (on) {
    // 8-family animation choreography (anticipation -> strike -> follow-through)
    if (fam === "espadachim") {
      if (p < 0.24) { g.rotate(-0.28 * (p / 0.24)); g.translate(-4 * (p / 0.24), 2); }
      else { var sp2 = (p - 0.24) / 0.76; g.rotate(0.42 * Math.sin(sp2 * Math.PI)); g.translate(6 * Math.sin(sp2 * Math.PI), -5 * Math.sin(sp2 * Math.PI)); }
    } else if (fam === "assassino") {
      if (p < 0.2) { g.scale(1.12, 0.84); g.rotate(-0.22); }
      else { var ap = (p - 0.2) / 0.8; g.rotate(0.5 * Math.sin(ap * Math.PI)); g.translate(10 * Math.sin(ap * Math.PI), -8 * Math.sin(ap * Math.PI)); }
    } else if (fam === "arqueiro") {
      if (p < 0.32) { g.translate(-3 * (p / 0.32), 0); g.rotate(-0.12 * (p / 0.32)); }
      else { var rp = (p - 0.32) / 0.68; g.translate(-7 * (1 - rp) * Math.sin(rp * Math.PI), -2 * (1 - rp)); g.rotate(-0.18 * (1 - rp)); }
    } else if (fam === "mago") {
      g.translate(0, -8 * Math.sin(p * Math.PI));
      g.scale(1 + s * 0.08, 1 + s * 0.08);
    } else if (fam === "dragao") {
      g.translate(0, -12 * Math.sin(p * Math.PI));
      g.scale(1 + s * 0.16, 1 - s * 0.05);
      g.rotate(s * 0.14);
    } else if (fam === "neko") {
      g.translate(0, -Math.abs(Math.sin(p * 6.283)) * 11);
      g.rotate(s * 0.26);
    } else if (fam === "invocador") {
      g.translate(0, -7 * s);
      g.scale(1 + s * 0.1, 1 + s * 0.06);
    } else {
      if (m == 0) g.translate(0, -s * 11);
      if (m == 1) g.rotate(s * 0.3);
      if (m == 2) g.scale(1 + s * 0.22, 1 - s * 0.16);
      if (m == 3) g.scale(Math.cos(p * 6.283), 1);
      if (m == 4) g.translate(-s * 8, 0);
      if (m == 5) g.translate(0, -Math.abs(Math.sin(p * 6.283)) * 8);
    }
  }
  var hb = Math.sin(T * 2.6 + k * 1.7) * 2,
    cyc = (T + k * 1.3) % 5;
  if (!on && !isDef && !isVict) {
    g.rotate(Math.sin(T * 1.7 + k) * 0.04);
    if (cyc < 0.45 && (fam === "neko" || fam === "dragao" || fam === "assassino" || m === 0))
      g.translate(0, -Math.sin((cyc / 0.45) * Math.PI) * 5);
  }
  if (sheetFrame || sp.custom) {
    var dh = 64, dw;
    if (sheetFrame) {
      var ratio = sheetFrame.sw / Math.max(1, sheetFrame.sh);
      dw = Math.max(36, Math.min(92, ratio * dh));
      g.drawImage(
        sheetFrame.img,
        sheetFrame.sx, sheetFrame.sy, sheetFrame.sw, sheetFrame.sh,
        -dw / 2, -dh + 4, dw, dh,
      );
      if (typeof window !== "undefined") window._v16LastSheetDraw = (window._v16LastSheetDraw || 0) + 1;
    } else {
      var cw = sp.b.naturalWidth || sp.b.width || 1024,
        ch = sp.b.naturalHeight || sp.b.height || 1536;
      dw = (cw / ch) * dh;
      g.drawImage(sp.b, -dw / 2, -dh + 4, dw, dh);
    }
    // Damage crimson flash overlay on hurt/stun recoil
    if (hurtOn) {
      g.save();
      g.globalAlpha = 0.45 * (1 - hurtP);
      g.fillStyle = "#ff2b4a";
      g.beginPath();
      g.ellipse(0, -28, dw * 0.38, dh * 0.46, 0, 0, 7);
      g.fill();
      g.restore();
    }
    // Dynamic energy weapon/slash/cast overlay for custom high-res sprites so attacks ALWAYS look alive!
    if (on) {
      g.save();
      g.globalAlpha = Math.sin(p * Math.PI);
      if (fam === "assassino") {
        g.strokeStyle = "#f2caff";
        g.lineWidth = 3.5;
        g.beginPath();
        g.moveTo(-6, -48); g.lineTo(28, -14);
        g.moveTo(-4, -14); g.lineTo(28, -46);
        g.stroke();
        g.strokeStyle = a.col;
        g.lineWidth = 2;
        g.beginPath();
        g.arc(10, -28, 28, -1.3, 1.3);
        g.stroke();
      } else if (fam === "espadachim" || fam === "neko") {
        g.strokeStyle = "#fff8d6";
        g.shadowBlur = (typeof quality === "function" ? quality() : 2) > 0 ? 6 : 0;
        g.shadowColor = a.col;
        g.lineWidth = 4.5 * Math.sin(p * Math.PI) + 1;
        g.beginPath();
        g.arc(8, -26, 26, -1.6 + p * 2.1, -0.1 + p * 2.4);
        g.stroke();
        g.strokeStyle = a.col;
        g.lineWidth = 2.5;
        g.beginPath();
        g.arc(10, -26, 30, -1.8 + p * 2.1, -0.4 + p * 2.4);
        g.stroke();
      } else if (fam === "arqueiro") {
        g.strokeStyle = "#fff8d6";
        g.lineWidth = 2.5;
        g.beginPath();
        g.moveTo(14, -30);
        g.lineTo(36, -30);
        g.stroke();
        g.fillStyle = a.col;
        g.beginPath();
        g.arc(18, -30, 8 * Math.sin(p * Math.PI), 0, 7);
        g.fill();
      } else if (fam === "mago" || fam === "dragao" || fam === "invocador") {
        g.strokeStyle = fam === "dragao" ? "#ff9840" : a.col;
        g.lineWidth = 2.5;
        g.beginPath();
        g.arc(14, -34, 10 + p * 14, 0, 7);
        g.stroke();
        g.fillStyle = "#fff";
        g.beginPath();
        g.arc(14, -34, 5 * Math.sin(p * Math.PI), 0, 7);
        g.fill();
      }
      g.restore();
    }
  } else {
    g.drawImage(sp.b, 0, 48, 80, 56, -23, -32.8, 46, 32.8);
    g.drawImage(
      sp.b,
      0,
      0,
      80,
      50,
      -23 + Math.sin(T * 1.3 + k) * 0.8,
      -59 + hb * 0.7,
      46,
      27.4,
    );
  }
  if (!sp.custom && !h.back && (T * 0.9 + k * 0.37) % 3 < 0.13) {
    g.fillStyle = "#8a5a60";
    g.fillRect(-8, -59 + hb * 0.7 + 15.3, 4, 2);
    g.fillRect(7, -59 + hb * 0.7 + 15.3, 4, 2);
  }
  g.translate(10, -20);
  var rot = Math.sin(T * 2 + k) * 0.18,
    tx = 0,
    ty = 0;
  if (on) {
    if ([0, 3, 6, 10, 11].indexOf(w) >= 0) rot = -1.6 + p * 3.8;
    else if (w == 4 || w == 7) {
      tx = s * 16;
      rot = w == 7 ? s * 1.4 : s * 0.45;
    } else if (w == 1 || w == 8) {
      tx = -s * 7;
      rot = -s * 0.28;
    } else if (w == 13 || w == 12) {
      rot = p * 6.283;
    } else {
      ty = -s * 12;
      rot = s * 0.65;
      g.fillStyle = typeof hexAlpha === "function" ? hexAlpha(a.col, "88") : a.col;
      g.beginPath();
      g.arc(4, -18 - s * 11, Math.max(0, 10 * s), 0, 7);
      g.fill();
    }
  }
  g.translate(tx, ty);
  g.rotate(rot);
  if (!sp.custom && sp.w) g.drawImage(sp.w, -33, -39, 46, 59);
  g.restore();
  for (var j = 0; j < (cfg.low ? 0 : 5); j++) {
    var u = (T * 0.5 + j / 5 + k * 0.13) % 1;
    g.globalAlpha = 1 - u;
    g.fillStyle = j % 2 ? a.col : "#fff";
    g.fillRect(h.x + Math.sin(j * 2.5 + T + k) * 19, h.y + 24 - u * 48, 3, 3);
  }
  g.globalAlpha = 1;
  if (eqs[k] == 102) {
    g.strokeStyle = "#ffe66b";
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(h.x, h.y + 27, 22, 8, -T * 3, 0, 4.5);
    g.stroke();
  }
  if (h.fu) {
    g.strokeStyle = "#d9f";
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(h.x, h.y + 26, 20, 7, T * 3, 0, 5);
    g.stroke();
  }
  if (h.l) text("★".repeat(h.l), h.x, h.y + 38, 10, "#ffd05a");
  if (h.stun > 0) text("✱", x + Math.cos(T * 8) * 10, y - 32, 14, "#ff6");
}
