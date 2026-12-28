var PITY_RARE_MAX = 50;
var SECRET_BASE_PCT = 0.5;

var TIER = [
  ["Comum", 74.0, [1, 9], "#9ab4cc"],
  ["Raro", 18.0, [2, 7, 10], "#4ea3ff"],
  ["Épico", 6.0, [3, 8, 11], "#c07aff"],
  ["Lendário", 1.5, [4, 12], "#ffd05a"],
  ["Secreta", 0.5, [201, 202, 203], "#ff5fa2"],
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

// 10-slot circular wheel mapping — each tier has dedicated slice positions
var WHEEL_SLOTS = [
  { tier: 0, label: "Comum", color: "#324968" },
  { tier: 1, label: "Raro", color: "#2167b8" },
  { tier: 0, label: "Comum", color: "#2a3e5a" },
  { tier: 2, label: "Épico", color: "#7938c7" },
  { tier: 0, label: "Comum", color: "#324968" },
  { tier: 4, label: "Secreta", color: "#c92b70" },
  { tier: 0, label: "Comum", color: "#2a3e5a" },
  { tier: 1, label: "Raro", color: "#2167b8" },
  { tier: 3, label: "Lendário", color: "#c99420" },
  { tier: 0, label: "Comum", color: "#324968" },
];

function drawWheel(cv, angle, highlightTier) {
  if (!cv) return;
  var ctx = cv.getContext("2d");
  var W = cv.width, H = cv.height;
  var cx = W / 2, cy = H / 2, R = Math.min(W, H) * 0.44;
  ctx.clearRect(0, 0, W, H);

  // Outer ambient glow
  var og = ctx.createRadialGradient(cx, cy, R * 0.65, cx, cy, R * 1.15);
  og.addColorStop(0, "rgba(255,216,107,0.18)");
  og.addColorStop(0.6, "rgba(192,122,255,0.16)");
  og.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = og;
  ctx.beginPath();
  ctx.arc(cx, cy, R * 1.15, 0, Math.PI * 2);
  ctx.fill();

  var n = WHEEL_SLOTS.length;
  var step = (Math.PI * 2) / n;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);

  for (var i = 0; i < n; i++) {
    var sl = WHEEL_SLOTS[i];
    var a0 = i * step - Math.PI / 2 - step / 2;
    var a1 = a0 + step;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, R, a0, a1);
    ctx.closePath();
    var grad = ctx.createRadialGradient(0, 0, R * 0.16, 0, 0, R);
    grad.addColorStop(0, "#141d38");
    grad.addColorStop(1, sl.color);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.lineWidth = highlightTier === sl.tier ? 3 : 1.5;
    ctx.strokeStyle = highlightTier === sl.tier ? "#fff3b8" : "rgba(255,224,150,0.45)";
    ctx.stroke();

    // Rim gem dot
    var am = a0 + step / 2;
    ctx.save();
    ctx.rotate(am);
    ctx.fillStyle = TIER[sl.tier][3];
    ctx.beginPath();
    ctx.arc(R * 0.87, 0, sl.tier === 4 ? 5.5 : 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = sl.tier >= 3 ? "#fff8d6" : "#eef6ff";
    ctx.font = (sl.tier === 4 ? "700 11px " : "600 10px ") + "system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillText(sl.label, R * 0.77, 0);
    ctx.restore();
  }

  // Ornate brass rim
  ctx.lineWidth = 5;
  ctx.strokeStyle = "#e3b868";
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "#fff1bd";
  ctx.beginPath();
  ctx.arc(0, 0, R - 5, 0, Math.PI * 2);
  ctx.stroke();

  // Center medallion
  var cg = ctx.createRadialGradient(-4, -5, 2, 0, 0, 26);
  cg.addColorStop(0, "#fff5c8");
  cg.addColorStop(0.5, "#d8a048");
  cg.addColorStop(1, "#5c3416");
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#2b160c";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#24122e";
  ctx.font = "bold 18px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("✦", 0, 1);

  ctx.restore();

  // Top pointer triangle
  ctx.fillStyle = "#ffd97d";
  ctx.strokeStyle = "#2b160c";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy - R + 12);
  ctx.lineTo(cx - 12, cy - R - 12);
  ctx.lineTo(cx + 12, cy - R - 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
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
  var jitter = (Math.random() - 0.5) * step * 0.4;
  return slotOffset + jitter;
}

function card(r, i) {
  var k = r[0], s = r[1], dup = r[2], refund = r[4] || 0;
  var isSec = typeof SECRET_SKINS !== "undefined" && !!SECRET_SKINS[s];
  var t = tierOf(s);
  var b = document.createElement("div");
  b.className = "rl-card" + (isSec ? " rl-secret-card" : "");
  b.style.borderColor = t[3];
  b.style.animationDelay = i * 0.09 + "s";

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
  var sName = isSec ? SECRET_SKINS[s].name : (SK[s] ? SK[s][0] : "Skin");
  var repText = dup ? " · rep +" + (refund || 30) : "";
  info.innerHTML =
    "<strong>" +
    H[k].n +
    "</strong><span>" +
    sName +
    '</span><em style="color:' +
    t[3] +
    '">' +
    t[0] +
    repText +
    "</em>";
  b.appendChild(info);

  if (isSec) {
    b.onclick = function () {
      showSecretReveal(SECRET_SKINS[s], dup, refund);
    };
  }
  return b;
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
    sc.name +
    '"></div>' +
    '<h2 class="sr-name">' +
    sc.name +
    "</h2>" +
    '<p class="sr-sub">' +
    sc.heroName +
    " · " +
    sc.title +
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

function roulette(res) {
  if (Array.isArray(res)) rlLastRes = res;
  if (typeof setMusicTheme === "function") setMusicTheme("summon");
  var rates = getRates(pityRare);
  var remaining = Math.max(0, PITY_RARE_MAX - pityRare);

  M.innerHTML = "";
  M.className = "rl-page";
  M.style.display = "flex";

  var shell = document.createElement("div");
  shell.className = "rl-shell";
  M.appendChild(shell);

  // Header
  var hdr = document.createElement("header");
  hdr.className = "rl-head";
  hdr.innerHTML =
    '<div><span class="rl-kicker">SANTUÁRIO DO DESTINO</span><h1>Roleta de Skins</h1></div>' +
    '<div class="rl-bal">◆ <b>' +
    cris +
    "</b> Fragmentos</div>";
  shell.appendChild(hdr);

  // Tabs
  var tabs = document.createElement("nav");
  tabs.className = "rl-tabs";
  [
    ["wheel", "Roleta"],
    ["secrets", "Skins Secretas"],
    ["history", "Histórico (" + hist.length + ")"],
  ].forEach(function (tb) {
    var b = document.createElement("button");
    b.textContent = tb[1];
    b.className = "rl-tab" + (rlTab === tb[0] ? " active" : "");
    b.disabled = rlBusy;
    b.onclick = function () {
      rlTab = tb[0];
      roulette(rlLastRes);
    };
    tabs.appendChild(b);
  });
  var backBtn = document.createElement("button");
  backBtn.textContent = "⬅ Voltar";
  backBtn.className = "rl-tab rl-back";
  backBtn.disabled = rlBusy;
  backBtn.onclick = home;
  tabs.appendChild(backBtn);
  shell.appendChild(tabs);

  var body = document.createElement("div");
  body.className = "rl-body";
  shell.appendChild(body);

  if (rlTab === "secrets") {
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
        sc.name +
        '"></div>' +
        '<div class="rl-sec-meta">' +
        '<span class="rl-sec-tag">Secreta · ' +
        SECRET_BASE_PCT.toFixed(1) +
        "% · ID " +
        sc.id +
        "</span>" +
        "<h3>" +
        sc.name +
        "</h3>" +
        "<p>" +
        sc.heroName +
        " · " +
        sc.title +
        "</p></div>";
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

  if (rlTab === "history") {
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

  // Wheel main view
  var layout = document.createElement("div");
  layout.className = "rl-layout";
  body.appendChild(layout);

  var left = document.createElement("section");
  left.className = "rl-wheel-col";
  var cv = document.createElement("canvas");
  cv.width = 300;
  cv.height = 300;
  cv.className = "rl-wheel";
  left.appendChild(cv);
  drawWheel(cv, rlAngle, -1);

  var actions = document.createElement("div");
  actions.className = "rl-actions";
  [
    ["1x · 100", 1, 100],
    ["5x · 450", 5, 450],
    ["10x · 850", 10, 850],
  ].forEach(function (o) {
    var b = document.createElement("button");
    b.textContent = o[0];
    b.className = o[1] === 10 ? "rl-spin-gold" : "rl-spin";
    b.disabled = rlBusy || cris < o[2];
    b.onclick = function () {
      spin(o[1], o[2], cv);
    };
    actions.appendChild(b);
  });
  left.appendChild(actions);
  layout.appendChild(left);

  // Right column: Pity & Odds table (single source of truth getRates(pityRare))
  var right = document.createElement("section");
  right.className = "rl-info-col";

  var pityPct = Math.min(100, (pityRare / (PITY_RARE_MAX - 1)) * 100);
  var pityBox = document.createElement("div");
  pityBox.className = "rl-pity-box";
  pityBox.innerHTML =
    '<div class="rl-pity-row"><span>Garantia Raro+</span><b>' +
    pityRare +
    " / " +
    PITY_RARE_MAX +
    "</b></div>" +
    '<div class="rl-pity-bar"><i style="width:' +
    pityPct.toFixed(1) +
    '%"></i></div>' +
    '<p class="rl-pity-note">' +
    (rates.guaranteed
      ? "Próximo giro: Raro, Épico ou Lendário 100% garantido!"
      : "Faltam " + remaining + " giro(s) para Raro+ garantido (chances sobem a cada falha).") +
    "</p>" +
    '<p class="rl-secret-note">Skin Secreta: taxa fixa independente de <b>' +
    rates.secret.toFixed(1) +
    "%</b> — não é garantida pelo pity Raro+.</p>";
  right.appendChild(pityBox);

  var odds = document.createElement("div");
  odds.className = "rl-odds";
  odds.innerHTML = "<h4>Probabilidades atuais (próximo giro)</h4>";
  TIER.forEach(function (t, i) {
    var row = document.createElement("div");
    row.className = "rl-odd-row";
    row.innerHTML =
      '<span><i style="background:' +
      t[3] +
      '"></i>' +
      t[0] +
      "</span><b>" +
      rates.list[i].toFixed(1) +
      "%</b>";
    odds.appendChild(row);
  });
  right.appendChild(odds);

  if (Array.isArray(rlLastRes) && rlLastRes.length) {
    var resWrap = document.createElement("div");
    resWrap.className = "rl-results";
    resWrap.innerHTML = "<h4>Último resultado</h4>";
    var resGrid = document.createElement("div");
    resGrid.className = "rl-results-grid";
    rlLastRes.forEach(function (r, i) {
      resGrid.appendChild(card(r, i));
    });
    resWrap.appendChild(resGrid);
    right.appendChild(resWrap);
  }

  layout.appendChild(right);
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
    if (secretHit && SECRET_SKINS[secretHit[1]]) {
      showSecretReveal(SECRET_SKINS[secretHit[1]], secretHit[2], secretHit[4]);
    }
    return;
  }

  rlBusy = true;
  M.querySelectorAll("button").forEach(function (b) {
    b.disabled = true;
  });

  var startA = rlAngle;
  var landingMod = targetAngleForTier(bestTier);
  var fullTurns = 4 * Math.PI * 2;
  var curMod = startA % (Math.PI * 2);
  var delta = fullTurns + (landingMod - curMod);
  while (delta < fullTurns) delta += Math.PI * 2;
  var duration = 1250;
  var t0 = performance.now();

  function tick(now) {
    var p = Math.min(1, (now - t0) / duration);
    var ease = 1 - Math.pow(1 - p, 3);
    rlAngle = startA + delta * ease;
    drawWheel(wheelCv, rlAngle, p >= 0.92 ? bestTier : -1);
    if (p < 1) {
      requestAnimationFrame(tick);
      return;
    }
    rlBusy = false;
    rlLastRes = out;
    roulette(out);
    if (secretHit && SECRET_SKINS[secretHit[1]]) {
      showSecretReveal(SECRET_SKINS[secretHit[1]], secretHit[2], secretHit[4]);
    }
  }
  requestAnimationFrame(tick);
}

window.getRates = getRates;
window.rollSingle = rollSingle;
window.showSecretReveal = showSecretReveal;
window.persistRoulette = persistRoulette;
