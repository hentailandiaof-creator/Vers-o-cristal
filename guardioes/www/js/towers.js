// Guardiões do Cristal — Pira V10: HUD Lateral (#p) Estável, Sem Flicker e Fonte Única de Atributos
function btn(t, f, off) {
  var b = document.createElement("button");
  b.textContent = t;
  b.disabled = !!off;
  b.onclick = function () {
    f();
    if (typeof S !== "undefined" && S) S._uiDirty = true;
    ui();
  };
  P.appendChild(b);
  return b;
}

function free(p) {
  if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) return false;
  return (
    p.y > 52 &&
    p.x > 8 &&
    p.x < 792 &&
    path.every(function (b, i) {
      if (!i) return true;
      var a = path[i - 1],
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        len2 = dx * dx + dy * dy;
      if (!len2) return Math.hypot(p.x - a[0], p.y - a[1]) > 22;
      var t = Math.max(0, Math.min(1, ((p.x - a[0]) * dx + (p.y - a[1]) * dy) / len2));
      return Math.hypot(p.x - a[0] - t * dx, p.y - a[1] - t * dy) > 22;
    })
  );
}

// Constrói nós persistentes em #p (dock compacto de heroína selecionada) + controles flutuantes topo-direito
function syncAutoUpHudBtn() {
  var ab = document.getElementById("v15-tr-autoup");
  if (!ab) return;
  var on = typeof cfg !== "undefined" && cfg && !!cfg.autoUp;
  ab.classList.toggle("on", on);
  ab.textContent = on ? "⚡ Auto Up: ON" : "⚡ Auto Up";
  ab.setAttribute("aria-pressed", on ? "true" : "false");
}

function ensureTopRightControls() {
  var tr = document.getElementById("v15-battle-top-right");
  if (!tr) {
    tr = document.createElement("div");
    tr.id = "v15-battle-top-right";
    tr.className = "v15-battle-tr";
    tr.innerHTML =
      '<button type="button" id="v15-tr-autoup" class="v15-tr-btn autoup" title="Auto Upgrade">⚡ Auto Up</button>' +
      '<button type="button" id="v15-tr-speed" class="v15-tr-btn" title="Speed">1x</button>' +
      '<button type="button" id="v15-tr-next" class="v15-tr-btn gold" title="Next Wave">⏭ Próx. Onda</button>';
    document.body.appendChild(tr);
    tr.querySelector("#v15-tr-autoup").onclick = function () {
      if (typeof cfg !== "undefined" && cfg) {
        cfg.autoUp = cfg.autoUp ? 0 : 1;
        if (typeof save === "function") save();
        syncAutoUpHudBtn();
        if (typeof piraToast === "function") {
          piraToast(cfg.autoUp ? "Auto Upgrade ATIVADO" : "Auto Upgrade DESATIVADO");
        }
        if (typeof S !== "undefined" && S) S._uiDirty = true;
      }
    };
    tr.querySelector("#v15-tr-speed").onclick = function () {
      if (typeof S !== "undefined" && S) {
        S.speed = (S.speed % 3) + 1;
        S._uiDirty = true;
        ui();
      }
    };
    tr.querySelector("#v15-tr-next").onclick = function () {
      if (typeof next === "function") next();
      if (typeof S !== "undefined" && S) S._uiDirty = true;
      ui();
    };
  }
  syncAutoUpHudBtn();
  return tr;
}

function ensureHudShell() {
  ensureTopRightControls();
  if (P._init) return P._nodes;
  P.innerHTML = "";
  var nodes = {};

  nodes.syn = document.createElement("div");
  nodes.syn.className = "hud-synergy";
  nodes.syn.style.display = "none";
  P.appendChild(nodes.syn);

  nodes.selWrap = document.createElement("div");
  nodes.selWrap.className = "hud-sel v15-sel-dock";
  nodes.selWrap.style.display = "none";

  nodes.stat = document.createElement("div");
  nodes.stat.className = "st";
  nodes.selWrap.appendChild(nodes.stat);

  nodes.hotbar = document.createElement("div");
  nodes.hotbar.className = "v15-hotbar-skills";

  nodes.spec = document.createElement("button");
  nodes.spec.className = "ability v15-skill-btn spec";
  nodes.hotbar.appendChild(nodes.spec);

  nodes.ult = document.createElement("button");
  nodes.ult.className = "ability v15-skill-btn ult";
  nodes.hotbar.appendChild(nodes.ult);

  nodes.selWrap.appendChild(nodes.hotbar);

  nodes.actRow = document.createElement("div");
  nodes.actRow.className = "v15-sel-actions";

  nodes.fuse = document.createElement("button");
  nodes.fuse.className = "v15-sel-act";
  nodes.fuse.style.display = "none";
  nodes.actRow.appendChild(nodes.fuse);

  nodes.upg = document.createElement("button");
  nodes.upg.className = "v15-sel-act upg";
  nodes.upg.style.display = "none";
  nodes.actRow.appendChild(nodes.upg);

  nodes.sell = document.createElement("button");
  nodes.sell.className = "v15-sel-act sell";
  nodes.actRow.appendChild(nodes.sell);

  nodes.closeSel = document.createElement("button");
  nodes.closeSel.className = "v15-sel-act close";
  nodes.closeSel.textContent = "✕";
  nodes.closeSel.onclick = function () { if (typeof S !== "undefined" && S) S.sel = null; ui(); };
  nodes.actRow.appendChild(nodes.closeSel);

  nodes.selWrap.appendChild(nodes.actRow);

  P.appendChild(nodes.selWrap);
  P._nodes = nodes;
  P._init = true;
  return nodes;
}

function updateBattleBar() {
  var br = document.getElementById("bar");
  if (!br) return;
  var t = team();
  var barKey = t.map(function (k) { return k + ":" + (eqs[k] || 0); }).join("|");
  if (P._barKey !== barKey || br.children.length !== t.length) {
    P._barKey = barKey;
    br.innerHTML = "";
    t.forEach(function (k) {
      var a = H[k];
      if (!a) return;
      var e = document.createElement("div");
      e.className = "card" + (a.divine ? " is-divine" : "");
      e.dataset.k = String(k);
      e.appendChild(face(k, 56, 56, 0.85));
      var lbl = document.createElement("b");
      lbl.textContent = a.c;
      e.appendChild(lbl);
      e.onclick = function () {
        S.pick = S.pick === k ? null : k;
        S.sel = null;
        ui();
      };
      br.appendChild(e);
    });
  }
  for (var i = 0; i < br.children.length; i++) {
    var card = br.children[i];
    var k = +card.dataset.k;
    var a = H[k];
    if (!a) continue;
    card.classList.toggle("on", S.pick === k);
    card.classList.toggle("no", S.gold < a.c);
  }
}

function ui() {
  if (typeof S === "undefined" || !S) return;
  var nodes = ensureHudShell();
  var h = S.sel;
  var busy = !!(S.q.length || S.E.length);
  var inCombat = typeof M !== "undefined" && M && M.style.display === "none" && !S.over;

  var tr = document.getElementById("v15-battle-top-right");
  if (tr) {
    tr.style.display = inCombat ? "flex" : "none";
    var spdBtn = tr.querySelector("#v15-tr-speed");
    var nxtBtn = tr.querySelector("#v15-tr-next");
    if (spdBtn) spdBtn.textContent = S.speed + "x";
    if (nxtBtn) {
      nxtBtn.disabled = busy || S.wave >= W;
      nxtBtn.textContent = "⏭ " + (typeof t === "function" ? t("nextWave") : "Próx. Onda");
    }
  }

  updateBattleBar();

  // Sinergias raciais ativas no campo
  if (typeof activeRaceSynergies === "function") {
    var syns = activeRaceSynergies();
    var synKey = syns.map(function (s) { return s.race.id + s.count; }).join(",");
    if (nodes.syn._key !== synKey) {
      nodes.syn._key = synKey;
      if (syns.length) {
        nodes.syn.style.display = "flex";
        nodes.syn.innerHTML = syns.map(function (s) {
          return '<span style="border-color:' + s.race.color + '">' + s.race.icon + " " + s.race.name + " (" + s.count + ")</span>";
        }).join("");
      } else {
        nodes.syn.style.display = "none";
      }
    }
  }

  if (!h || !H[h.k] || !inCombat) {
    nodes.selWrap.style.display = "none";
    P.classList.remove("has-sel");
    P._selKey = "";
    return;
  }

  P.classList.add("has-sel");
  nodes.selWrap.style.display = "flex";
  h.b = nodes.spec;
  h.ult = h.clone ? null : nodes.ult;
  var a = H[h.k];
  var u = Math.round(a.c * h.l * 0.9);
  var statsNow = typeof getHeroCombatStats === "function" ? getHeroCombatStats(h.k, h.l, h.fu || 1) : null;
  var statsNext = h.l < a.max && typeof getHeroCombatStats === "function" ? getHeroCombatStats(h.k, h.l + 1, h.fu || 1) : null;
  var race = typeof getHeroRace === "function" ? getHeroRace(h.k) : null;
  var evoLv = typeof getHeroEvoLevel === "function" ? getHeroEvoLevel(h.k) : 0;

  var statKey = [h.k, h.l, h.fu || 1, h.sh, evoLv, Math.floor(S.gold / 5), S.T.length, S.pause].join("|");
  if (P._selKey !== statKey) {
    P._selKey = statKey;
    var dm = statsNow ? statsNow.dmg : Math.round(a.d * (1 + 0.7 * (h.l - 1)));
    var dmN = statsNext ? statsNext.dmg : 0;
    var rg = statsNow ? statsNow.range : a.r;
    var sp = statsNow ? statsNow.cd : a.cd;
    var dps = a.ty === 4 ? "Suporte" : a.ty === 5 ? "+" + (6 + 3 * h.l) + "🪙/3s" : Math.round(dm / Math.max(0.1, sp));
    var dpsN = a.ty < 4 && statsNext ? Math.round(dmN / Math.max(0.1, sp)) : 0;
    var R = function (n, v, w) {
      return "<div><span>" + n + "</span><b>" + v + (w ? " <i>› " + w + "</i>" : "") + "</b></div>";
    };
    nodes.stat.innerHTML =
      "<h4>" + a.n + " · Nv " + h.l + "/" + a.max + "</h4>" +
      (race ? '<div class="hud-race" style="color:' + race.color + '">' + race.icon + " " + race.name + (evoLv > 0 ? " · Evo " + evoLv : "") + (a.divine ? " · DIVINA" : "") + "</div>" : "") +
      (a.ty === 4 ? R("✦ Aura", "+" + Math.round((a.b + 0.1 * h.l - 1) * 100) + "% dano") : "") +
      (a.ty === 5 ? R("🪙 Renda", "+" + (6 + 3 * h.l) + "/3s") : R("⚔ Dano", dm, dmN)) +
      R("◎ Alcance", rg) +
      R("⏳ SPA", sp.toFixed(2) + "s") +
      R("✹ DPS", dps, dpsN) +
      R("◆ Ataque", h.sh != null ? SH[h.sh] : "Base");

    var o = S.T.filter(function (item) {
      return item !== h && !item.clone && near(item, h, 90);
    })[0];
    if (best >= 50 && o && a.ty < 4 && !h.fu) {
      nodes.fuse.style.display = "block";
      nodes.fuse.textContent = "Fundir com " + H[o.k].n;
      nodes.fuse.onclick = function () {
        h.fu = 1.3 + (H[o.k].d * (1 + 0.7 * (o.l - 1))) / (a.d || 1);
        h.paid += o.paid;
        var idx = S.T.indexOf(o);
        if (idx >= 0) S.T.splice(idx, 1);
        ui();
      };
    } else {
      nodes.fuse.style.display = "none";
    }

    if (h.l < a.max) {
      nodes.upg.style.display = "inline-flex";
      nodes.upg.textContent = (typeof t === "function" ? t("upgrade") : "Melhorar") + " " + u;
      nodes.upg.disabled = S.gold < u;
      nodes.upg.onclick = function () {
        if (S.gold < u || h.l >= a.max) return;
        S.gold -= u;
        h.paid += u;
        h.l++;
        h.sh = Math.floor(Math.random() * 4);
        S.F.push({ s: (typeof bi === "function" ? bi("Novo ataque: ", "New attack: ") : "Novo ataque: ") + SH[h.sh], x: h.x, y: h.y - 40, t: 1.4 });
        sfx(4);
        P._selKey = "";
        ui();
      };
    } else {
      nodes.upg.style.display = "none";
    }
    nodes.ult.style.display = h.clone ? "none" : "flex";
    nodes.sell.textContent = (typeof t === "function" ? t("sell") : "Vender") + " +" + Math.floor(h.paid * 0.6);
    nodes.sell.onclick = function () {
      S.gold += Math.floor(h.paid * 0.6);
      var idx = S.T.indexOf(h);
      if (idx >= 0) S.T.splice(idx, 1);
      S.sel = null;
      ui();
    };
  }

  nodes.spec.onclick = function () {
    if (h.sc > 0 || S.pause) return;
    special(h);
    P._hbKey = "";
  };
  nodes.ult.onclick = function () {
    if (!(h.charge >= 100) || S.pause || h.clone) return;
    ultimate(h);
    P._hbKey = "";
  };

  var elIcons = ["🔥", "🌿", "💧", "☀", "☽"];
  var elIco = elIcons[h.k % 5] || "✦";
  var sheetThumb = typeof getV15AttackSheetSrc === "function"
    ? getV15AttackSheetSrc(h.k)
    : ((typeof V15_ATTACK_SHEETS !== "undefined" && V15_ATTACK_SHEETS[h.k])
        ? (typeof V15_ATTACK_SHEETS[h.k] === "string" ? V15_ATTACK_SHEETS[h.k] : (V15_ATTACK_SHEETS[h.k].src || ""))
        : "");
  var scRem = Math.max(0, h.sc || 0);
  var specReady = scRem <= 0 && !S.pause;
  var chg = Math.max(0, Math.min(100, Math.floor(h.charge || 0)));
  var ultReady = chg >= 100 && !S.pause && !h.clone;

  nodes.spec.disabled = !specReady;
  nodes.spec.classList.toggle("ready", specReady);
  var hbKey = [h.k, Math.ceil(scRem), specReady ? 1 : 0, chg, ultReady ? 1 : 0, h.clone ? 1 : 0].join("|");
  if (P._hbKey !== hbKey) {
    P._hbKey = hbKey;
    var specPct = scRem > 0 ? Math.max(0, Math.min(100, (1 - scRem / 12) * 100)) : 100;
    nodes.spec.innerHTML =
      '<span class="v15-skill-ico">' + (sheetThumb ? '<img src="' + sheetThumb + '" alt="">' : elIco) + '</span>' +
      '<span class="v15-skill-txt"><b>' + a.s + '</b><small>' + (scRem > 0 ? "Recarga " + Math.ceil(scRem) + "s" : "Habilidade pronta") + '</small></span>' +
      '<span class="v15-skill-cd-fill" style="width:' + specPct + '%"></span>';

    if (!h.clone) {
      nodes.ult.innerHTML =
        '<span class="v15-skill-ico">' + (ultReady ? "✹" : "★") + '</span>' +
        '<span class="v15-skill-txt"><b>' + (a.ultName || "Suprema") + '</b><small>' + (ultReady ? "SUPREMA PRONTA!" : "Energia " + chg + "%") + '</small></span>' +
        '<span class="v15-skill-cd-fill" style="width:' + chg + '%"></span>';
    }
  }
  if (!h.clone) {
    nodes.ult.disabled = !ultReady;
    nodes.ult.classList.toggle("ready", ultReady);
  }
}

function getCanvasGamePoint(ev) {
  var rect = C.getBoundingClientRect();
  var cw = rect.width || C.clientWidth || 800;
  var ch = rect.height || C.clientHeight || 450;
  // Account for object-fit: contain letterboxing so tap/click hits the exact field spot!
  var targetAspect = 800 / 450;
  var boxAspect = cw / ch;
  var rw = cw, rh = ch, ox = 0, oy = 0;
  if (boxAspect > targetAspect) {
    rw = ch * targetAspect;
    ox = (cw - rw) * 0.5;
  } else {
    rh = cw / targetAspect;
    oy = (ch - rh) * 0.5;
  }
  var cx = (ev.clientX != null ? ev.clientX - rect.left : ev.offsetX) - ox;
  var cy = (ev.clientY != null ? ev.clientY - rect.top : ev.offsetY) - oy;
  return {
    x: Math.max(0, Math.min(800, (cx * 800) / (rw || 800))),
    y: Math.max(0, Math.min(450, (cy * 450) / (rh || 450))),
  };
}
window.getCanvasGamePoint = getCanvasGamePoint;

C.onclick = function (ev) {
  if (!S || S.over) return;
  var p = getCanvasGamePoint(ev);
  var t = S.T.filter(function (h) {
      return near(h, p, 26);
    })[0],
    k = S.pick;
  if (t) {
    S.sel = t;
    t._selFx = 1;
    if (typeof playUiSfx === "function") playUiSfx("select");
    S.pick = null;
  } else if (k != null && H[k]) {
    var a = H[k];
    if (!free(p))
      S.F.push({ s: "Não dá para colocar no caminho", x: p.x, y: p.y, t: 1 });
    else if (S.gold >= a.c && !S.pause) {
      S.gold -= a.c;
      S.sel = {
        x: p.x,
        y: p.y,
        k: k,
        l: 1,
        cd: a.ty === 5 ? 1.5 : 0, // Farm gera ouro rapidamente sem congelar no frame 0
        sc: 0,
        stun: 0,
        charge: 0,
        paid: a.c,
      };
      S.T.push(S.sel);
      S.pick = null;
      sfx(4);
    }
  } else {
    S.sel = null;
  }
  ui();
};
