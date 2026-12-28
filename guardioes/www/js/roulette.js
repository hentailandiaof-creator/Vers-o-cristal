var PITY_RARE_MAX = 50;
var SECRET_BASE_PCT = 0.5;

var TIER = [
  ["Comum", 74.0, [1, 9], "#b8c9e0"],
  ["Raro", 18.0, [2, 7, 10], "#4ea8ff"],
  ["Épico", 6.0, [3, 8, 11], "#cf7bff"],
  ["Lendário", 1.5, [4, 12], "#ffd05a"],
  ["Secreta", 0.5, [201, 202, 203], "#ff4f6d"],
];

var hist = load("hist", []);
var pityRare = load("pityRare", load("pity", 0));
var pitySecret = load("pitySecret", 0);
var pityTotal = load("pityTotal", hist.length);
var pity = pityRare; // backward-compatibility alias

var rlTab = "wheel";
var rlBusy = false;
var rlAngle = 0;
var rlLastRes = null;
var rlAmbRaf = null;
var rlSectorImgs = {};
var rlActiveCanvas = null;

// 5 setores premium em ordem horária a partir do topo (-PI/2):
// Comum (0) -> Raro (1) -> Épico (2) -> Secreto (4) -> Lendário (3)
var WHEEL_SLOTS = [
  {
    tier: 0,
    label: "Comum",
    art: "art/v15/skins/portraits/skin_523_port.webp",
    cIn: "#1e2a42",
    cMid: "#5b6d8a",
    cOut: "#d3e0f2",
    rim: "#eef5ff",
    glow: "rgba(200, 222, 255, 0.55)",
    textCol: "#f5f9ff",
    gemCol: "#dce9ff",
    focusY: 0.34,
  },
  {
    tier: 1,
    label: "Raro",
    art: "art/v15/skins/portraits/skin_527_port.webp",
    cIn: "#071f54",
    cMid: "#1b6de0",
    cOut: "#66c7ff",
    rim: "#74d4ff",
    glow: "rgba(62, 174, 255, 0.7)",
    textCol: "#e8f8ff",
    gemCol: "#68d8ff",
    focusY: 0.34,
  },
  {
    tier: 2,
    label: "Épico",
    art: "art/v15/skins/portraits/skin_511_port.webp",
    cIn: "#2c0d4e",
    cMid: "#8f2fc4",
    cOut: "#ee78d8",
    rim: "#e898ff",
    glow: "rgba(218, 96, 255, 0.72)",
    textCol: "#fff0ff",
    gemCol: "#ea88ff",
    focusY: 0.33,
  },
  {
    tier: 4,
    label: "Secreto",
    art: "art/v15/skins/portraits/skin_519_port.webp",
    cIn: "#1c040b",
    cMid: "#821222",
    cOut: "#f02c48",
    rim: "#ff5c76",
    glow: "rgba(255, 58, 86, 0.8)",
    textCol: "#ffe6ea",
    gemCol: "#ff4866",
    focusY: 0.34,
  },
  {
    tier: 3,
    label: "Lendário",
    art: "art/v15/skins/portraits/skin_522_port.webp",
    cIn: "#452404",
    cMid: "#c98314",
    cOut: "#ffe57a",
    rim: "#fff0a8",
    glow: "rgba(255, 212, 82, 0.85)",
    textCol: "#fff9db",
    gemCol: "#ffe46b",
    focusY: 0.34,
  },
];

function rlEsc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

function rlFmtNum(n) {
  var v = Math.floor(Number(n) || 0);
  try { return v.toLocaleString("pt-BR"); }
  catch (e) { return String(v); }
}

function ensureSectorImages() {
  if (typeof Image === "undefined") return;
  WHEEL_SLOTS.forEach(function (sl) {
    if (rlSectorImgs[sl.art]) return;
    var im = new Image();
    im.onload = function () {
      im._rlLoaded = true;
      if (rlActiveCanvas && !rlBusy && typeof document !== "undefined" && document.body && document.body.contains(rlActiveCanvas)) {
        drawWheel(rlActiveCanvas, rlAngle, -1, performance.now() / 1000, 0);
      }
    };
    im.onerror = function () { im._rlErr = true; };
    im.src = sl.art;
    rlSectorImgs[sl.art] = im;
  });
}

function stopRlAmbLoop() {
  if (rlAmbRaf != null) {
    cancelAnimationFrame(rlAmbRaf);
    rlAmbRaf = null;
  }
}

function getRates(count) {
  var c = Math.max(0, Math.floor(count || 0));
  var guaranteed = c >= PITY_RARE_MAX - 1;
  var secret = SECRET_BASE_PCT;
  if (guaranteed) {
    return {
      common: 0.0,
      rare: 72.0,
      epic: 22.5,
      legend: 5.0,
      secret: secret,
      guaranteed: true,
      list: [0.0, 72.0, 22.5, 5.0, secret],
    };
  }
  var boost = Math.min(74.0, +(c * 1.5).toFixed(2));
  var common = Math.max(0, +(74.0 - boost).toFixed(2));
  var rare = +(18.0 + boost * 0.7).toFixed(2);
  var epic = +(6.0 + boost * 0.22).toFixed(2);
  var legend = +(100.0 - secret - common - rare - epic).toFixed(2);
  if (legend < 1.5) {
    var diff = +(1.5 - legend).toFixed(2);
    rare = Math.max(0, +(rare - diff).toFixed(2));
    legend = 1.5;
  }
  return {
    common: common,
    rare: rare,
    epic: epic,
    legend: legend,
    secret: secret,
    guaranteed: false,
    list: [common, rare, epic, legend, secret],
  };
}

function tierOf(n) {
  if (typeof SECRET_SKINS !== "undefined" && SECRET_SKINS[n]) return TIER[4];
  return (
    TIER.filter(function (t) {
      return t[2].indexOf(n) >= 0;
    })[0] || ["Mítico", 0, [], "#f46"]
  );
}

function persistRoulette() {
  pity = pityRare;
  keep("hist", hist);
  keep("pity", pityRare);
  keep("pityRare", pityRare);
  keep("pitySecret", pitySecret);
  keep("pityTotal", pityTotal);
  keep("mis", mis);
  save();
}

function pickSecretSkin() {
  var list = typeof SECRET_SKIN_LIST !== "undefined" ? SECRET_SKIN_LIST : [];
  if (!list.length) return { id: 201, heroId: 0 };
  var unowned = list.filter(function (sc) {
    return (own[sc.heroId] || []).indexOf(sc.id) < 0;
  });
  var pool = unowned.length ? unowned : list;
  return pool[Math.floor(Math.random() * pool.length)];
}

function rollSingle(forcedRoll) {
  var rates = getRates(pityRare);
  var x = forcedRoll != null ? forcedRoll : Math.random() * 100;
  var t = 0;
  // Exact contiguous buckets matching getRates(pityRare):
  // [0, secret) => Secreta (0.5%, fixed & strictly independent of Rare pity)
  // [secret, secret + legend) => Lendário
  // [.., + epic) => Épico
  // [.., + rare) => Raro
  // remainder => Comum
  var sEdge = rates.secret;
  var lEdge = sEdge + rates.legend;
  var eEdge = lEdge + rates.epic;
  var rEdge = eEdge + rates.rare;

  if (x < sEdge) t = 4;
  else if (x < lEdge) t = 3;
  else if (x < eEdge) t = 2;
  else if (x < rEdge) t = 1;
  else t = 0;

  if (rates.guaranteed && t === 0) t = 1;

  var k, s, dup, refund = 0;
  if (t === 4) {
    var sec = pickSecretSkin();
    k = sec.heroId;
    s = sec.id;
    if (typeof grantSkinOrConvert === "function") {
      var grSec = grantSkinOrConvert(k, s, "Mítica", "Roleta");
      dup = !!grSec.duplicate;
      if (dup) {
        refund = grSec.fragments || 150;
        cris += 200;
      }
    } else {
      dup = (own[k] || []).indexOf(s) >= 0;
      if (dup) {
        refund = 200;
        cris += refund;
      } else {
        give(k, s);
      }
    }
    pitySecret = 0;
    // Rare pity remains strictly separate from Secret drops
    pityRare = Math.min(PITY_RARE_MAX - 1, pityRare + 1);
  } else {
    s = TIER[t][2][Math.floor(Math.random() * TIER[t][2].length)];
    k = roll(1, 1)[0];
    var rarMap = ["Rara", "Rara", "Épica", "Lendária"];
    if (typeof grantSkinOrConvert === "function") {
      var grStd = grantSkinOrConvert(k, s, rarMap[t] || "Rara", "Roleta");
      dup = !!grStd.duplicate;
      if (dup) {
        refund = grStd.fragments || (t === 3 ? 75 : t === 2 ? 35 : 15);
        cris += (t === 3 ? 80 : t === 2 ? 50 : 30);
      }
    } else {
      dup = (own[k] || []).indexOf(s) >= 0;
      if (dup) {
        refund = t === 3 ? 80 : t === 2 ? 50 : 30;
        cris += refund;
      } else {
        give(k, s);
      }
    }
    pitySecret++;
    if (t >= 1) pityRare = 0;
    else pityRare = Math.min(PITY_RARE_MAX - 1, pityRare + 1);
  }

  pityTotal++;
  mis.r = (mis.r || 0) + 1;
  // Entry: [heroId, skinId, dupFlag, tierIndex, refund]
  return [k, s, dup ? 1 : 0, t, refund];
}

function drawDiamond(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.lineTo(x + r * 0.78, y);
  ctx.lineTo(x, y + r);
  ctx.lineTo(x - r * 0.78, y);
  ctx.closePath();
}

function drawCenterCrystal(ctx, timeSec, pulseAmt) {
  var t = timeSec || 0;
  var pulse = 0.5 + 0.5 * Math.sin(t * 2.8);
  var extra = Math.max(0, pulseAmt || 0);

  // Halo energético atrás do medalhão
  var hGrad = ctx.createRadialGradient(0, 0, 18, 0, 0, 74 + pulse * 10 + extra * 18);
  hGrad.addColorStop(0, "rgba(255, 232, 148, 0.75)");
  hGrad.addColorStop(0.45, "rgba(186, 98, 255, 0.55)");
  hGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = hGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 74 + pulse * 10 + extra * 18, 0, Math.PI * 2);
  ctx.fill();

  // Coroa solar dourada de 8 pontas (gira suavemente)
  ctx.save();
  ctx.rotate(t * 0.28);
  for (var i = 0; i < 8; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 4);
    var spikeLen = i % 2 === 0 ? 64 : 52;
    var sg = ctx.createLinearGradient(0, -spikeLen, 0, -28);
    sg.addColorStop(0, "#fff8cf");
    sg.addColorStop(0.45, "#f0b438");
    sg.addColorStop(1, "#7c4610");
    ctx.fillStyle = sg;
    ctx.strokeStyle = "#2b1306";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -spikeLen);
    ctx.lineTo(11, -30);
    ctx.lineTo(-11, -30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // Moldura circular dourada biselada
  var rOuter = 48;
  var rimG = ctx.createRadialGradient(-10, -12, 8, 0, 0, rOuter);
  rimG.addColorStop(0, "#fff9dc");
  rimG.addColorStop(0.45, "#e6b042");
  rimG.addColorStop(0.85, "#874e12");
  rimG.addColorStop(1, "#3d1e07");
  ctx.fillStyle = rimG;
  ctx.beginPath();
  ctx.arc(0, 0, rOuter, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#fff1b8";
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Leito ametista profundo
  var wellG = ctx.createRadialGradient(0, -6, 4, 0, 0, 39);
  wellG.addColorStop(0, "#682aa8");
  wellG.addColorStop(0.65, "#280f4a");
  wellG.addColorStop(1, "#120624");
  ctx.fillStyle = wellG;
  ctx.beginPath();
  ctx.arc(0, 0, 39, 0, Math.PI * 2);
  ctx.fill();

  // Cristal lapidado central animado
  var cScale = 1 + pulse * 0.05 + extra * 0.14;
  ctx.save();
  ctx.scale(cScale, cScale);
  ctx.shadowColor = "rgba(218, 128, 255, 0.95)";
  ctx.shadowBlur = 18 + pulse * 8;

  // Silhueta octogonal/hexagonal do cristal
  var pts = [
    [0, -31],
    [18, -14],
    [22, 6],
    [0, 30],
    [-22, 6],
    [-18, -14],
  ];
  ctx.beginPath();
  pts.forEach(function (pt, idx) {
    if (idx === 0) ctx.moveTo(pt[0], pt[1]);
    else ctx.lineTo(pt[0], pt[1]);
  });
  ctx.closePath();
  var cg = ctx.createLinearGradient(-18, -28, 20, 26);
  cg.addColorStop(0, "#ffffff");
  cg.addColorStop(0.28, "#d4b0ff");
  cg.addColorStop(0.6, "#8c46ff");
  cg.addColorStop(1, "#3b0c82");
  ctx.fillStyle = cg;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(255, 240, 255, 0.85)";
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Facetas internas brilhantes
  ctx.beginPath();
  ctx.moveTo(0, -31); ctx.lineTo(0, -4); ctx.lineTo(-18, -14); ctx.closePath();
  ctx.fillStyle = "rgba(255, 255, 255, 0.68)";
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, -31); ctx.lineTo(18, -14); ctx.lineTo(0, -4); ctx.closePath();
  ctx.fillStyle = "rgba(182, 226, 255, 0.55)";
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-22, 6); ctx.lineTo(-18, -14); ctx.lineTo(0, -4); ctx.closePath();
  ctx.fillStyle = "rgba(168, 92, 255, 0.45)";
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, 30); ctx.lineTo(-22, 6); ctx.lineTo(0, -4); ctx.closePath();
  ctx.fillStyle = "rgba(92, 22, 168, 0.6)";
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, 30); ctx.lineTo(0, -4); ctx.lineTo(22, 6); ctx.closePath();
  ctx.fillStyle = "rgba(222, 128, 255, 0.52)";
  ctx.fill();

  // Reflexo cintilante que desliza pelo cristal
  var glintX = Math.sin(t * 2.1) * 9;
  var glintY = -12 + Math.cos(t * 1.7) * 5;
  ctx.fillStyle = "rgba(255, 255, 255, " + (0.65 + pulse * 0.35).toFixed(2) + ")";
  ctx.beginPath();
  ctx.moveTo(glintX, glintY - 9);
  ctx.lineTo(glintX + 2.5, glintY - 2.5);
  ctx.lineTo(glintX + 9, glintY);
  ctx.lineTo(glintX + 2.5, glintY + 2.5);
  ctx.lineTo(glintX, glintY + 9);
  ctx.lineTo(glintX - 2.5, glintY + 2.5);
  ctx.lineTo(glintX - 9, glintY);
  ctx.lineTo(glintX - 2.5, glintY - 2.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawWheel(cv, angle, highlightTier, timeSec, pointerRecoil) {
  if (!cv) return;
  var ctx = cv.getContext("2d");
  if (!ctx) return;
  var W = cv.width, H = cv.height;
  var cx = W / 2, cy = H / 2;
  var R = Math.min(W, H) * 0.41;
  var t = timeSec != null ? timeSec : 0;
  var recoil = pointerRecoil || 0;
  ctx.clearRect(0, 0, W, H);

  // Halo cósmico externo violeta-dourado
  var og = ctx.createRadialGradient(cx, cy, R * 0.72, cx, cy, R * 1.2);
  og.addColorStop(0, "rgba(255, 218, 128, 0.25)");
  og.addColorStop(0.52, "rgba(182, 82, 255, 0.36)");
  og.addColorStop(0.8, "rgba(88, 168, 255, 0.14)");
  og.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = og;
  ctx.beginPath();
  ctx.arc(cx, cy, R * 1.2, 0, Math.PI * 2);
  ctx.fill();

  var n = WHEEL_SLOTS.length;
  var step = (Math.PI * 2) / n;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);

  // Sombra profunda sob o aro dourado
  ctx.fillStyle = "rgba(8, 3, 20, 0.9)";
  ctx.beginPath();
  ctx.arc(0, 0, R + 18, 0, Math.PI * 2);
  ctx.fill();

  // Setores de raridade com arte anime real + iluminação elemental
  for (var i = 0; i < n; i++) {
    var sl = WHEEL_SLOTS[i];
    var a0 = i * step - Math.PI / 2 - step / 2;
    var a1 = a0 + step;
    var am = a0 + step / 2;
    var isWin = highlightTier === sl.tier;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, R, a0, a1);
    ctx.closePath();
    ctx.clip();

    // Gradiente radial elemental rico
    var gx = Math.cos(am) * R * 0.58;
    var gy = Math.sin(am) * R * 0.58;
    var wg = ctx.createRadialGradient(gx, gy, R * 0.08, 0, 0, R * 1.08);
    wg.addColorStop(0, isWin ? "#fff8d8" : sl.cOut);
    wg.addColorStop(0.48, sl.cMid);
    wg.addColorStop(1, sl.cIn);
    ctx.fillStyle = wg;
    ctx.fillRect(-R, -R, R * 2, R * 2);

    // Raios sutis de cristalização no fundo do setor
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 1.4;
    for (var ray = -2; ray <= 2; ray++) {
      var ra = am + ray * 0.19;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(ra) * R, Math.sin(ra) * R);
      ctx.stroke();
    }

    // Retrato anime oficial recortado dentro da fatia (sempre ereto e legível!)
    var im = rlSectorImgs[sl.art];
    if (im && im._rlLoaded && im.naturalWidth > 0 && im.naturalHeight > 0) {
      var dist = R * 0.59;
      var ix = Math.cos(am) * dist;
      var iy = Math.sin(am) * dist;
      ctx.save();
      ctx.translate(ix, iy);
      ctx.rotate(-angle);
      var drawSize = R * 0.68;
      var aspect = im.naturalWidth / im.naturalHeight;
      var dw = aspect >= 1 ? drawSize : drawSize * aspect;
      var dh = aspect >= 1 ? drawSize / aspect : drawSize;
      ctx.shadowColor = sl.glow;
      ctx.shadowBlur = isWin ? 20 : 10;
      ctx.drawImage(im, -dw / 2, -dh * (sl.focusY || 0.34) + 6, dw, dh);
      ctx.shadowBlur = 0;
      ctx.restore();
    }

    // Vinheta luminosa na borda externa do setor
    var edgeG = ctx.createRadialGradient(0, 0, R * 0.72, 0, 0, R);
    edgeG.addColorStop(0, "rgba(0,0,0,0)");
    edgeG.addColorStop(1, isWin ? "rgba(255,242,175,0.5)" : "rgba(0,0,0,0.32)");
    ctx.fillStyle = edgeG;
    ctx.beginPath();
    ctx.arc(0, 0, R, a0, a1);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();

    // Brilho dourado de contorno quando vence
    if (isWin) {
      ctx.strokeStyle = "#fff8ca";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, R - 3, a0, a1);
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();

    // Etiqueta de raridade ereta com losango luminoso e contraste nítido
    ctx.save();
    var lx = Math.cos(am) * (R * 0.84);
    var ly = Math.sin(am) * (R * 0.84);
    ctx.translate(lx, ly);
    ctx.rotate(-angle);
    ctx.font = "800 17px Georgia, serif";
    var tw = ctx.measureText(sl.label).width;
    var pw = tw + 30;
    var ph = 24;
    ctx.fillStyle = isWin ? "rgba(56, 30, 6, 0.88)" : "rgba(12, 5, 28, 0.76)";
    ctx.strokeStyle = isWin ? "#fff5bd" : sl.rim;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-pw / 2 + 8, -ph / 2);
    ctx.lineTo(pw / 2 - 8, -ph / 2);
    ctx.quadraticCurveTo(pw / 2, -ph / 2, pw / 2, 0);
    ctx.quadraticCurveTo(pw / 2, ph / 2, pw / 2 - 8, ph / 2);
    ctx.lineTo(-pw / 2 + 8, ph / 2);
    ctx.quadraticCurveTo(-pw / 2, ph / 2, -pw / 2, 0);
    ctx.quadraticCurveTo(-pw / 2, -ph / 2, -pw / 2 + 8, -ph / 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Pequeno losango brilhante à esquerda do nome
    drawDiamond(ctx, -pw / 2 + 12, 0, 4.8);
    ctx.fillStyle = sl.gemCol;
    ctx.fill();

    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = isWin ? "#fffbe0" : sl.textCol;
    ctx.fillText(sl.label, -pw / 2 + 21, 1);
    ctx.restore();
  }

  // Divisórias douradas biseladas duplas entre os 5 setores
  for (var d = 0; d < n; d++) {
    var da = d * step - Math.PI / 2 - step / 2;
    ctx.save();
    ctx.rotate(da);
    var dg = ctx.createLinearGradient(0, -5, 0, 5);
    dg.addColorStop(0, "#fff8cf");
    dg.addColorStop(0.5, "#e2a634");
    dg.addColorStop(1, "#5c3008");
    ctx.fillStyle = dg;
    ctx.strokeStyle = "#261104";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -4.5);
    ctx.lineTo(R + 3, -3.5);
    ctx.lineTo(R + 3, 3.5);
    ctx.lineTo(0, 4.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Aro externo ornamentado em ouro maciço + trilha de runas mágicas
  ctx.lineWidth = 18;
  var outerGold = ctx.createLinearGradient(-R, -R, R, R);
  outerGold.addColorStop(0, "#fff5c2");
  outerGold.addColorStop(0.25, "#e0a232");
  outerGold.addColorStop(0.5, "#7c460e");
  outerGold.addColorStop(0.75, "#f7cb60");
  outerGold.addColorStop(1, "#5e320a");
  ctx.strokeStyle = outerGold;
  ctx.beginPath();
  ctx.arc(0, 0, R + 7, 0, Math.PI * 2);
  ctx.stroke();

  // Canaleta escura interna com inscrições rúnicas douradas
  ctx.lineWidth = 6;
  ctx.strokeStyle = "#200c36";
  ctx.beginPath();
  ctx.arc(0, 0, R + 7, 0, Math.PI * 2);
  ctx.stroke();

  ctx.save();
  ctx.strokeStyle = "rgba(255, 228, 148, 0.72)";
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 9, 1.5, 9]);
  ctx.beginPath();
  ctx.arc(0, 0, R + 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Filetes brilhantes interno e externo
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = "#fff6cf";
  ctx.beginPath();
  ctx.arc(0, 0, R + 15.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "#ffe9a0";
  ctx.beginPath();
  ctx.arc(0, 0, R - 1.5, 0, Math.PI * 2);
  ctx.stroke();

  // 20 cravos de pérola e 4 gemas de diamante cardeais
  for (var p = 0; p < 20; p++) {
    var pa = (p / 20) * Math.PI * 2;
    var px = Math.cos(pa) * (R + 7);
    var py = Math.sin(pa) * (R + 7);
    var isCard = p % 5 === 0;
    if (isCard) {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(pa + Math.PI / 2);
      drawDiamond(ctx, 0, 0, 9.5);
      var dgGem = ctx.createLinearGradient(-6, -8, 6, 8);
      dgGem.addColorStop(0, "#ffffff");
      dgGem.addColorStop(0.5, "#74d4ff");
      dgGem.addColorStop(1, "#2a5cd8");
      ctx.fillStyle = dgGem;
      ctx.fill();
      ctx.strokeStyle = "#fff4c6";
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.fillStyle = p % 2 === 0 ? "#fff6cc" : "#d8a8ff";
      ctx.beginPath();
      ctx.arc(px, py, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();

  // Medalhão central animado com cristal (mantém brilho suave)
  ctx.save();
  ctx.translate(cx, cy);
  drawCenterCrystal(ctx, t, highlightTier >= 0 ? 1 : 0);
  ctx.restore();

  // Ponteiro supremo dourado facetado no topo (com leve recuo físico ao girar!)
  ctx.save();
  ctx.translate(cx, cy - R - 10);
  ctx.rotate(recoil);
  ctx.shadowColor = "rgba(255, 224, 128, 0.9)";
  ctx.shadowBlur = 14;
  var ptrG = ctx.createLinearGradient(0, -28, 0, 32);
  ptrG.addColorStop(0, "#fffbe0");
  ptrG.addColorStop(0.45, "#f5be44");
  ptrG.addColorStop(1, "#9a540e");
  ctx.fillStyle = ptrG;
  ctx.strokeStyle = "#2b1306";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, 32);
  ctx.lineTo(-18, -6);
  ctx.lineTo(0, -28);
  ctx.lineTo(18, -6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Faceta clara esquerda
  ctx.beginPath();
  ctx.moveTo(0, 30);
  ctx.lineTo(-16, -6);
  ctx.lineTo(0, -25);
  ctx.closePath();
  ctx.fillStyle = "rgba(255, 255, 232, 0.35)";
  ctx.fill();

  // Gema central do ponteiro
  drawDiamond(ctx, 0, -5, 7);
  ctx.fillStyle = "#fff6cf";
  ctx.fill();
  ctx.strokeStyle = "#8a520c";
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
}

function targetAngleForTier(tierIdx) {
  var idxs = [];
  for (var i = 0; i < WHEEL_SLOTS.length; i++) {
    if (WHEEL_SLOTS[i].tier === tierIdx) idxs.push(i);
  }
  var pick = idxs[Math.floor(Math.random() * idxs.length)] || 0;
  var step = (Math.PI * 2) / WHEEL_SLOTS.length;
  // Pointer is at top (-PI/2), slot i center is at i*step - PI/2 when angle=0
  var slotOffset = -pick * step;
  var jitter = (Math.random() - 0.5) * step * 0.34;
  return slotOffset + jitter;
}

function card(r, i) {
  var k = r[0], s = r[1], dup = r[2], refund = r[4] || 0;
  var isSec = typeof SECRET_SKINS !== "undefined" && !!SECRET_SKINS[s];
  var t = tierOf(s);
  var b = document.createElement("div");
  b.className = "rl-card" + (isSec ? " rl-secret-card" : "");
  b.style.borderColor = t[3];
  b.style.setProperty("--rl-card-c", t[3]);
  b.style.animationDelay = i * 0.06 + "s";

  if (isSec) {
    var im = document.createElement("img");
    im.src = SECRET_SKINS[s].src;
    im.alt = SECRET_SKINS[s].name;
    im.className = "rl-card-art";
    b.appendChild(im);
  } else {
    b.appendChild(prev(k, s, false, 64));
  }

  var info = document.createElement("div");
  info.className = "rl-card-info";
  var sName = isSec ? SECRET_SKINS[s].name : (typeof SK !== "undefined" && SK[s] ? SK[s][0] : "Skin");
  var repText = dup ? " · rep +" + (refund || 30) : "";
  info.innerHTML =
    "<strong>" + rlEsc(H[k] ? H[k].n : "Guardiã") + "</strong>" +
    "<span>" + rlEsc(sName) + "</span>" +
    '<em style="color:' + t[3] + '">' + rlEsc(t[0] + repText) + "</em>";
  b.appendChild(info);

  if (isSec) {
    b.onclick = function () {
      showSecretReveal(SECRET_SKINS[s], dup, refund);
    };
  }
  return b;
}

function showSpinResultModal(out, count) {
  var old = document.getElementById("rl-spin-modal");
  if (old) old.remove();
  var ov = document.createElement("div");
  ov.id = "rl-spin-modal";
  ov.className = "rl-res-modal";

  var box = document.createElement("div");
  box.className = "rl-res-box";
  box.innerHTML =
    '<div class="rl-res-head">' +
      '<span class="rl-kicker">✦ RECOMPENSAS DO SANTUÁRIO ✦</span>' +
      '<h3>' + (count === 1 ? "Resultado do Giro" : "Resultados (" + count + "x)") + '</h3>' +
    '</div>';

  var grid = document.createElement("div");
  grid.className = "rl-res-grid";
  out.forEach(function (r, i) {
    grid.appendChild(card(r, i));
  });
  box.appendChild(grid);

  var foot = document.createElement("div");
  foot.className = "rl-res-foot";
  var okBtn = document.createElement("button");
  okBtn.type = "button";
  okBtn.className = "rl-btn-gold";
  okBtn.textContent = "✦ Continuar";
  okBtn.onclick = function () { ov.remove(); };
  foot.appendChild(okBtn);
  box.appendChild(foot);

  ov.appendChild(box);
  ov.onclick = function (e) { if (e.target === ov) ov.remove(); };
  document.body.appendChild(ov);
}

function showSecretReveal(sc, dup, refund) {
  if (typeof playUiSfx === "function") playUiSfx("secret");
  var old = document.getElementById("secret-reveal");
  if (old) old.remove();
  var ov = document.createElement("div");
  ov.id = "secret-reveal";
  ov.innerHTML =
    '<div class="sr-card" style="--sr-accent:' +
    sc.accent +
    ";--sr-glow:" +
    sc.glow +
    '">' +
    '<div class="sr-kicker">✦ SKIN SECRETA DESBLOQUEADA ✦</div>' +
    '<div class="sr-stage"><div class="sr-halo"></div><img src="' +
    sc.src +
    '" alt="' +
    rlEsc(sc.name) +
    '"></div>' +
    '<h2 class="sr-name">' +
    rlEsc(sc.name) +
    "</h2>" +
    '<p class="sr-sub">' +
    rlEsc(sc.heroName) +
    " · " +
    rlEsc(sc.title) +
    (dup ? " · Repetida (+" + (refund || 200) + " Fragmentos)" : " · Adicionada à coleção") +
    "</p>" +
    '<div class="sr-actions">' +
    '<button id="sr-equip" class="sr-btn-gold">Equipar agora</button>' +
    '<button id="sr-close" class="sr-btn-ghost">Continuar</button>' +
    "</div></div>";
  document.body.appendChild(ov);
  document.getElementById("sr-equip").onclick = function () {
    if ((own[sc.heroId] || []).indexOf(sc.id) < 0) give(sc.heroId, sc.id);
    eqs[sc.heroId] = sc.id;
    keep("eqs", eqs);
    if (typeof clearHeroSprCache === "function") clearHeroSprCache(sc.heroId);
    save();
    ov.remove();
    roulette(rlLastRes);
  };
  document.getElementById("sr-close").onclick = function () {
    ov.remove();
  };
}

function openShopForFragments() {
  stopRlAmbLoop();
  if (typeof openShopHub === "function") openShopHub();
  else if (typeof home === "function") home();
}

function roulette(res) {
  stopRlAmbLoop();
  ensureSectorImages();
  if (Array.isArray(res)) rlLastRes = res;
  if (typeof setMusicTheme === "function") setMusicTheme("summon");
  var rates = getRates(pityRare);
  var remaining = Math.max(0, PITY_RARE_MAX - pityRare);

  M.innerHTML = "";
  M.className = "rl-page rl-v16";
  M.style.display = "flex";

  // Fundo temático do Santuário de Cristal + partículas flutuantes
  var bg = document.createElement("div");
  bg.className = "rl-v16-bg";
  var sparks = "";
  for (var sp = 0; sp < 18; sp++) {
    var lp = ((sp * 37 + 9) % 94) + 3;
    var tp = ((sp * 49 + 11) % 88) + 6;
    var dl = ((sp * 0.42) % 4.5).toFixed(2);
    var dr = (3.6 + (sp % 5) * 0.8).toFixed(2);
    var sz = sp % 3 === 0 ? 4.5 : 2.8;
    sparks += '<i class="rl-spark" style="left:' + lp + '%;top:' + tp + '%;width:' + sz + 'px;height:' + sz + 'px;animation-delay:' + dl + 's;animation-duration:' + dr + 's"></i>';
  }
  bg.innerHTML = '<div class="rl-v16-vignette"></div>' + sparks;
  M.appendChild(bg);

  var shell = document.createElement("div");
  shell.className = "rl-shell";
  M.appendChild(shell);

  // Barra superior compacta + Faixa Ornamental "Roleta de Skins"
  var hdr = document.createElement("header");
  hdr.className = "rl-v16-head";
  hdr.innerHTML =
    '<div class="rl-v16-nav-left">' +
      '<button type="button" class="rl-v16-back" id="rl-btn-back" aria-label="Voltar">←</button>' +
      '<div class="rl-v16-tabs">' +
        '<button type="button" data-rt="wheel" class="rl-v16-tab' + (rlTab === "wheel" ? " active" : "") + '">Roleta</button>' +
        '<button type="button" data-rt="secrets" class="rl-v16-tab' + (rlTab === "secrets" ? " active" : "") + '">Secretas</button>' +
        '<button type="button" data-rt="history" class="rl-v16-tab' + (rlTab === "history" ? " active" : "") + '">Histórico (' + hist.length + ')</button>' +
      '</div>' +
    '</div>' +
    '<div class="rl-v16-banner">' +
      '<span class="rl-v16-banner-kicker">✦ SANTUÁRIO DO DESTINO ✦</span>' +
      '<h1>Roleta de Skins</h1>' +
      '<p>Gire a roleta e conquiste skins incríveis!</p>' +
    '</div>' +
    '<div class="rl-v16-head-bal" id="rl-top-frag">' +
      '<span class="rl-gem-ico">◆</span><b>' + rlFmtNum(cris) + '</b>' +
      '<button type="button" class="rl-plus-mini" id="rl-top-plus" title="Obter Fragmentos">+</button>' +
    '</div>';
  shell.appendChild(hdr);

  hdr.querySelector("#rl-btn-back").disabled = rlBusy;
  hdr.querySelector("#rl-btn-back").onclick = function () {
    stopRlAmbLoop();
    home();
  };
  hdr.querySelector("#rl-top-plus").onclick = openShopForFragments;
  hdr.querySelectorAll("[data-rt]").forEach(function (tb) {
    tb.disabled = rlBusy;
    tb.onclick = function () {
      rlTab = tb.dataset.rt;
      roulette(rlLastRes);
    };
  });

  var body = document.createElement("div");
  body.className = "rl-body";
  shell.appendChild(body);

  // Aba: Skins Secretas
  if (rlTab === "secrets") {
    rlActiveCanvas = null;
    var sgrid = document.createElement("div");
    sgrid.className = "rl-secrets-grid";
    (typeof SECRET_SKIN_LIST !== "undefined" ? SECRET_SKIN_LIST : []).forEach(function (sc) {
      var owned = (own[sc.heroId] || []).indexOf(sc.id) >= 0;
      var equipped = eqs[sc.heroId] === sc.id;
      var c = document.createElement("article");
      c.className = "rl-sec-tile" + (owned ? " owned" : "");
      c.style.setProperty("--sc-acc", sc.accent);
      c.innerHTML =
        '<div class="rl-sec-imgwrap"><img src="' +
        sc.src +
        '" alt="' +
        rlEsc(sc.name) +
        '"></div>' +
        '<div class="rl-sec-meta">' +
        '<span class="rl-sec-tag">Secreta · ' +
        SECRET_BASE_PCT.toFixed(1) +
        "% · ID " +
        sc.id +
        "</span>" +
        "<h3>" + rlEsc(sc.name) + "</h3>" +
        "<p>" + rlEsc(sc.heroName) + " · " + rlEsc(sc.title) + "</p></div>";
      var btnWrap = document.createElement("div");
      btnWrap.className = "rl-sec-btns";
      var eqBtn = document.createElement("button");
      eqBtn.textContent = equipped ? "✓ Equipada" : owned ? "Equipar" : "Bloqueada";
      eqBtn.disabled = !owned || equipped;
      eqBtn.onclick = function () {
        eqs[sc.heroId] = sc.id;
        keep("eqs", eqs);
        if (typeof clearHeroSprCache === "function") clearHeroSprCache(sc.heroId);
        save();
        roulette(rlLastRes);
      };
      btnWrap.appendChild(eqBtn);
      var viewBtn = document.createElement("button");
      viewBtn.textContent = "Ver arte";
      viewBtn.className = "rl-sec-view";
      viewBtn.onclick = function () {
        showSecretReveal(sc, false, 0);
      };
      btnWrap.appendChild(viewBtn);
      c.appendChild(btnWrap);
      sgrid.appendChild(c);
    });
    body.appendChild(sgrid);
    return;
  }

  // Aba: Histórico
  if (rlTab === "history") {
    rlActiveCanvas = null;
    var hWrap = document.createElement("div");
    hWrap.className = "rl-history";
    if (!hist.length) {
      hWrap.innerHTML = '<p class="rl-empty">Nenhum giro registrado ainda.</p>';
    } else {
      hist
        .slice(-24)
        .reverse()
        .forEach(function (r, i) {
          hWrap.appendChild(card(r, i));
        });
    }
    body.appendChild(hWrap);
    return;
  }

  // ===== TELA PRINCIPAL: ROLETA DE SKINS PREMIUM (3 ZONAS) =====
  var stage = document.createElement("div");
  stage.className = "rl-v16-stage";
  body.appendChild(stage);

  // Zona Esquerda: Guardiã em destaque + botão Ver Histórico
  var heroineCol = document.createElement("div");
  heroineCol.className = "rl-v16-heroine";
  heroineCol.innerHTML =
    '<img class="rl-v16-hostess" src="art/v15/skins/skin_510.webp" alt="Soberana do Santuário">' +
    '<button type="button" class="rl-v16-hist-btn" id="rl-open-hist">' +
      '<span>🎁</span> Ver Histórico' +
    '</button>';
  stage.appendChild(heroineCol);
  heroineCol.querySelector("#rl-open-hist").disabled = rlBusy;
  heroineCol.querySelector("#rl-open-hist").onclick = function () {
    rlTab = "history";
    roulette(rlLastRes);
  };

  // Zona Central: Roleta Ornamental 5 Setores + Aura Giratória + Botões 1x / 5x / 10x
  var centerCol = document.createElement("section");
  centerCol.className = "rl-v16-center";

  var wheelWrap = document.createElement("div");
  wheelWrap.className = "rl-v16-wheel-wrap";
  wheelWrap.innerHTML =
    '<div class="rl-v16-aura"></div>' +
    '<svg class="rl-v16-orbit-svg" viewBox="0 0 600 600" aria-hidden="true">' +
      '<circle cx="300" cy="300" r="286" class="rl-orb-ring1" />' +
      '<circle cx="300" cy="300" r="270" class="rl-orb-ring2" />' +
      '<path d="M 300 14 A 286 286 0 0 1 586 300" class="rl-orb-arc" />' +
      '<path d="M 300 586 A 286 286 0 0 1 14 300" class="rl-orb-arc rev" />' +
    '</svg>';

  var cv = document.createElement("canvas");
  cv.width = 560;
  cv.height = 560;
  cv.className = "rl-wheel rl-v16-canvas";
  cv.id = "rl-wheel-canvas";
  wheelWrap.appendChild(cv);
  centerCol.appendChild(wheelWrap);

  rlActiveCanvas = cv;
  drawWheel(cv, rlAngle, -1, performance.now() / 1000, 0);

  // Botões ornamentados de giro: 1x (100), 5x (450 · -10%), 10x (850 · -15%)
  var actions = document.createElement("div");
  actions.className = "rl-actions rl-v16-actions";
  [
    { label: "1x", n: 1, cost: 100, badge: "" },
    { label: "5x", n: 5, cost: 450, badge: "-10%" },
    { label: "10x", n: 10, cost: 850, badge: "-15%" },
  ].forEach(function (o) {
    var b = document.createElement("button");
    b.type = "button";
    b.dataset.spin = String(o.n);
    b.className = "rl-v16-spin-btn" + (o.n === 10 ? " is-best" : "");
    b.disabled = rlBusy || cris < o.cost;
    b.innerHTML =
      (o.badge ? '<span class="rl-disc-tag">' + o.badge + '</span>' : "") +
      '<strong>' + o.label + '</strong>' +
      '<span class="rl-cost"><i class="rl-gem-ico">◆</i> ' + o.cost + '</span>';
    b.onclick = function () {
      spin(o.n, o.cost, cv);
    };
    actions.appendChild(b);
  });
  centerCol.appendChild(actions);
  stage.appendChild(centerCol);

  // Zona Direita: Fragmentos + Probabilidades Atuais + Garantia Raro+ + Obter Fragmentos
  var right = document.createElement("aside");
  right.className = "rl-info-col rl-v16-right";

  // 1. Card Seus Fragmentos
  var fragCard = document.createElement("div");
  fragCard.className = "rl-v16-card rl-v16-frag-card";
  fragCard.innerHTML =
    '<div class="rl-frag-crystal" aria-hidden="true">❖</div>' +
    '<div class="rl-frag-meta">' +
      '<span>Seus Fragmentos</span>' +
      '<b id="rl-frag-val">' + rlFmtNum(cris) + '</b>' +
    '</div>' +
    '<button type="button" class="rl-frag-plus" id="rl-frag-add" title="Obter mais fragmentos">+</button>';
  fragCard.querySelector("#rl-frag-add").onclick = openShopForFragments;
  right.appendChild(fragCard);

  // 2. Card Probabilidades Atuais (fonte única: getRates(pityRare))
  var odds = document.createElement("div");
  odds.className = "rl-v16-card rl-odds";
  odds.innerHTML = "<h4>Probabilidades Atuais</h4>";
  var displayLabels = ["Comum", "Raro", "Épico", "Lendário", "Secreto"];
  TIER.forEach(function (t, i) {
    var row = document.createElement("div");
    row.className = "rl-odd-row";
    row.innerHTML =
      '<span><i class="rl-odd-gem" style="background:' + t[3] + ';box-shadow:0 0 8px ' + t[3] + '"></i>' +
      displayLabels[i] + "</span><b>" +
      rates.list[i].toFixed(1) + "%</b>";
    odds.appendChild(row);
  });
  right.appendChild(odds);

  // 3. Card Garantia Raro+
  var pityPct = Math.min(100, (pityRare / (PITY_RARE_MAX - 1)) * 100);
  var pityBox = document.createElement("div");
  pityBox.className = "rl-v16-card rl-pity-box";
  pityBox.innerHTML =
    '<div class="rl-pity-row"><span>★ Garantia Raro+</span><b>' +
      pityRare + " / " + PITY_RARE_MAX +
    "</b></div>" +
    '<div class="rl-pity-bar"><i style="width:' + pityPct.toFixed(1) + '%"></i></div>' +
    '<p class="rl-pity-note">' +
      (rates.guaranteed
        ? "Próximo giro: Raro, Épico ou Lendário 100% garantido!"
        : "Faltam " + remaining + " giro(s) para Raro+ garantido (chances sobem a cada falha).") +
    "</p>" +
    '<p class="rl-secret-note">Skin Secreta: taxa fixa independente de <b>' +
      rates.secret.toFixed(1) + "%</b>.</p>";
  right.appendChild(pityBox);

  // 4. Botão Obtenha mais Fragmentos
  var getFragBtn = document.createElement("button");
  getFragBtn.type = "button";
  getFragBtn.className = "rl-v16-get-frag";
  getFragBtn.innerHTML = '<span class="rl-gf-ico">❖</span><span>Obtenha mais<br><b>Fragmentos</b></span>';
  getFragBtn.onclick = openShopForFragments;
  right.appendChild(getFragBtn);

  stage.appendChild(right);

  // Faixa compacta de Último Resultado (visível após girar!)
  if (Array.isArray(rlLastRes) && rlLastRes.length) {
    var resWrap = document.createElement("div");
    resWrap.className = "rl-v16-last-res";
    resWrap.innerHTML = "<h4>Último Resultado</h4>";
    var resGrid = document.createElement("div");
    resGrid.className = "rl-results-grid";
    rlLastRes.forEach(function (r, i) {
      resGrid.appendChild(card(r, i));
    });
    resWrap.appendChild(resGrid);
    body.appendChild(resWrap);
  }

  // Loop ambiente suave para o cristal central e reflexos (pausa se sair da tela!)
  var startAmbient = function () {
    var loop = function (now) {
      if (rlTab !== "wheel" || !cv || (typeof document !== "undefined" && document.body && !document.body.contains(cv))) {
        rlAmbRaf = null;
        return;
      }
      if (!rlBusy) {
        drawWheel(cv, rlAngle, -1, now / 1000, 0);
      }
      rlAmbRaf = requestAnimationFrame(loop);
    };
    rlAmbRaf = requestAnimationFrame(loop);
  };
  startAmbient();
}

function spin(n, cost, wheelCv) {
  if (rlBusy || cris < cost) return;
  cris -= cost;
  var out = [];
  var bestTier = 0;
  var secretHit = null;
  for (var i = 0; i < n; i++) {
    var entry = rollSingle();
    out.push(entry);
    if (entry[3] > bestTier) bestTier = entry[3];
    if (entry[3] === 4 && !secretHit) secretHit = entry;
  }
  hist = hist.concat(out).slice(-40);
  persistRoulette();
  if (typeof hsfx === "function") hsfx(n, 1);

  if (!wheelCv) {
    rlLastRes = out;
    roulette(out);
    if (secretHit && typeof SECRET_SKINS !== "undefined" && SECRET_SKINS[secretHit[1]]) {
      showSecretReveal(SECRET_SKINS[secretHit[1]], secretHit[2], secretHit[4]);
    } else {
      showSpinResultModal(out, n);
    }
    return;
  }

  rlBusy = true;
  M.querySelectorAll("button").forEach(function (b) {
    b.disabled = true;
  });

  var startA = rlAngle;
  var landingMod = targetAngleForTier(bestTier);
  var fullTurns = 5 * Math.PI * 2;
  var curMod = startA % (Math.PI * 2);
  var delta = fullTurns + (landingMod - curMod);
  while (delta < fullTurns) delta += Math.PI * 2;
  var duration = 1750;
  var t0 = performance.now();
  var sectorStep = (Math.PI * 2) / WHEEL_SLOTS.length;
  var lastTickIdx = Math.floor((startA + Math.PI / 2) / sectorStep);

  function tick(now) {
    var p = Math.min(1, (now - t0) / duration);
    // Ease-out quartic para desaceleração cinematográfica suave
    var ease = 1 - Math.pow(1 - p, 4);
    rlAngle = startA + delta * ease;
    var curIdx = Math.floor((rlAngle + Math.PI / 2) / sectorStep);
    var recoil = 0;
    if (curIdx !== lastTickIdx) {
      lastTickIdx = curIdx;
      recoil = -0.22 * (1 - p * 0.5);
    } else {
      recoil = Math.sin(p * Math.PI * 16) * 0.03 * (1 - p);
    }
    drawWheel(wheelCv, rlAngle, p >= 0.88 ? bestTier : -1, now / 1000, recoil);
    if (p < 1) {
      requestAnimationFrame(tick);
      return;
    }
    rlBusy = false;
    rlLastRes = out;
    roulette(out);
    if (secretHit && typeof SECRET_SKINS !== "undefined" && SECRET_SKINS[secretHit[1]]) {
      showSecretReveal(SECRET_SKINS[secretHit[1]], secretHit[2], secretHit[4]);
    } else {
      showSpinResultModal(out, n);
    }
  }
  requestAnimationFrame(tick);
}

window.getRates = getRates;
window.rollSingle = rollSingle;
window.showSecretReveal = showSecretReveal;
window.showSpinResultModal = showSpinResultModal;
window.persistRoulette = persistRoulette;
window.drawWheel = drawWheel;
window.WHEEL_SLOTS = WHEEL_SLOTS;
