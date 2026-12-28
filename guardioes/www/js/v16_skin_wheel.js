// Guardiões do Cristal V16 — Roda Orbital de Skins Unificada (Integrada Diretamente na Galeria & Ficha)
// Substitui a grade antiga (.pg-skin-grid) por uma verdadeira órbita circular premium:
//  - Personagem/skin em destaque central com moldura ornamentada por raridade
//  - Demais skins distribuídas em círculo (cos/sin) sobre anéis orbitais SVG giratórios
//  - Partículas discretas GPU-friendly, animações suaves, prévia real de spritesheet
//  - Prévia livre de skins bloqueadas SEM equipar + botão real para o local de obtenção
//  - Zero recarga, zero salto de posição e responsivo para celular (landscape & portrait)
(function () {
  var RARITY_MAP = {
    Comum: { key: "comum", acc: "#9cc0e8", edge: "#5c7da8", glow: "rgba(116, 168, 224, 0.42)", badgeBg: "rgba(68, 102, 148, 0.9)" },
    Rara: { key: "rara", acc: "#5ec0ff", edge: "#2474d6", glow: "rgba(62, 164, 255, 0.52)", badgeBg: "rgba(28, 92, 182, 0.92)" },
    "Épica": { key: "epica", acc: "#cf82ff", edge: "#7b34d8", glow: "rgba(182, 92, 255, 0.58)", badgeBg: "rgba(104, 42, 186, 0.94)" },
    "Lendária": { key: "lendaria", acc: "#ffdc6b", edge: "#c78618", glow: "rgba(255, 202, 74, 0.65)", badgeBg: "linear-gradient(90deg, #b87414, #ffd86b)" },
    "Mítica": { key: "mitica", acc: "#ff66a8", edge: "#b81d5e", glow: "rgba(255, 76, 148, 0.66)", badgeBg: "linear-gradient(90deg, #98144a, #ff66a8)" },
    Divina: { key: "divina", acc: "#fff3b0", edge: "#e2b238", glow: "rgba(255, 232, 128, 0.78)", badgeBg: "linear-gradient(90deg, #c9921e, #fff3b0)" },
    Secreta: { key: "secreta", acc: "#ff5c7c", edge: "#9e143c", glow: "rgba(255, 64, 112, 0.72)", badgeBg: "linear-gradient(90deg, #7a0f30, #ff5c7c)" },
    "Raid Exclusiva": { key: "raid", acc: "#ff5e48", edge: "#9e1818", glow: "rgba(255, 72, 52, 0.72)", badgeBg: "linear-gradient(90deg, #8a1018, #ff7048)" },
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function resolveRarity(sk, hero) {
    if (sk.isRaidExclusive) return "Raid Exclusiva";
    var sid = Number(sk.id) || 0;
    if (sk.rarity && RARITY_MAP[sk.rarity]) return sk.rarity;
    if (typeof SECRET_SKINS !== "undefined" && SECRET_SKINS[sid]) return "Secreta";
    if (hero && hero.divine && sid === 0) return "Divina";
    if (sid === 103) return "Lendária";
    if (sid === 102) return "Épica";
    if (sid === 101) return "Rara";
    if (sid === 0) return "Comum";
    if (sid >= 500) return "Lendária";
    if (sid >= 300) return "Épica";
    if (sid >= 200) return "Secreta";
    return "Rara";
  }

  // Sempre prioriza arte completa oficial (fullSrc / ART / ALT / SECRET / DRIVE), nunca placeholder!
  function resolveFullArt(heroId, sk) {
    var sid = Number(sk.id) || 0;
    if (sk.fullSrc) return sk.fullSrc;
    if (sid > 0 && typeof customSkinInfo === "function") {
      var ci = customSkinInfo(sid);
      if (ci && ci.src) return ci.src;
    }
    if (sid > 0 && typeof SKIN_ART !== "undefined" && SKIN_ART[sid]) return SKIN_ART[sid];
    if (sid === 0) {
      if (typeof TRANSPARENT_REF_ART !== "undefined" && TRANSPARENT_REF_ART[heroId]) return TRANSPARENT_REF_ART[heroId];
      if (typeof ART !== "undefined" && ART[heroId]) return ART[heroId];
    }
    if (sk.src) return sk.src;
    if (typeof getHeroDisplayArt === "function") return getHeroDisplayArt(heroId, sid) || "";
    return "";
  }

  function resolveThumbArt(heroId, sk) {
    var full = resolveFullArt(heroId, sk);
    if (full) return full;
    if (sk.src) return sk.src;
    if (typeof getHeroThumbArt === "function") return getHeroThumbArt(heroId, sk.id) || "";
    return "";
  }

  function resolveObtainAction(sk) {
    if (sk.unlocked) return null;
    if (sk.isRaidExclusive) {
      return {
        label: "⚔ Ir para Raid Online",
        go: function () {
          if (typeof openRaidOnlineHub === "function") openRaidOnlineHub();
          else if (typeof openRaidsHub === "function") openRaidsHub();
        },
      };
    }
    var sid = Number(sk.id) || 0;
    var hint = String(sk.hint || "").toLowerCase();
    if (sk.isDriveV15 || sid >= 500 || hint.indexOf("fragmento") >= 0 || hint.indexOf("loja") >= 0) {
      return {
        label: "🛍 Obter na Loja",
        go: function () {
          if (typeof openV15Shop === "function") openV15Shop("skins");
          else if (typeof shop === "function") shop();
        },
      };
    }
    if (sid >= 200 && sid < 300 || (sid >= 1 && sid <= 12) || hint.indexOf("roleta") >= 0) {
      return {
        label: "✧ Ir para a Roleta",
        go: function () {
          if (typeof roulette === "function") roulette();
        },
      };
    }
    return null;
  }

  function collectSkins(heroId) {
    var k = Number(heroId);
    var hero = (typeof H !== "undefined" && H[k]) ? H[k] : { n: "Guardiã" };
    var list = [];
    if (typeof getAllHeroSkins === "function") {
      list = getAllHeroSkins(k).slice();
    }
    if (!list.length) {
      list = [{
        id: 0,
        heroId: k,
        name: "Original",
        unlocked: true,
        equipped: ((typeof eqs !== "undefined" && Number(eqs[k])) || 0) === 0,
        state: ((typeof eqs !== "undefined" && Number(eqs[k])) || 0) === 0 ? "equipped" : "unlocked",
        src: (typeof ART !== "undefined" && ART[k]) || "",
        desc: "Aparência original oficial da Guardiã.",
        artStatus: "Arte Oficial",
      }];
    }
    // Inclui skins exclusivas de Raid Online (bloqueadas até conquista validada pelo servidor!)
    if (typeof window.V16_RAID_EXCLUSIVE_SKINS === "object" && window.V16_RAID_EXCLUSIVE_SKINS) {
      Object.keys(window.V16_RAID_EXCLUSIVE_SKINS).forEach(function (rk) {
        var rsk = window.V16_RAID_EXCLUSIVE_SKINS[rk];
        if (Number(rsk.heroId) === k && !list.some(function (x) { return Number(x.id) === Number(rsk.id); })) {
          var owned = typeof window.hasRaidReward === "function" && window.hasRaidReward("skin", rsk.id);
          var eqNow = typeof eqs !== "undefined" && Number(eqs[k]) === Number(rsk.id);
          list.push({
            id: rsk.id,
            heroId: k,
            name: rsk.name,
            rarity: "Raid Exclusiva",
            state: eqNow ? "equipped" : (owned ? "unlocked" : "locked"),
            unlocked: !!owned,
            equipped: !!eqNow,
            src: rsk.src,
            fullSrc: rsk.src,
            desc: rsk.desc,
            hint: "Recompensa exclusiva de Raid Online: derrote " + rsk.bossName + ".",
            artStatus: "Exclusiva de Raid",
            isRaidExclusive: true,
          });
        }
      });
    }
    // Enriquecer com raridade, arte completa oficial e paleta
    return list.map(function (sk) {
      var rar = resolveRarity(sk, hero);
      var pal = RARITY_MAP[rar] || RARITY_MAP["Épica"];
      var fullArt = resolveFullArt(k, sk);
      var thumbArt = resolveThumbArt(k, sk);
      return Object.assign({}, sk, {
        rarity: rar,
        rarKey: pal.key,
        pal: pal,
        fullArt: fullArt,
        thumbArt: thumbArt,
      });
    });
  }

  // Monta a Roda Orbital diretamente dentro de containerEl (inline na Galeria real ou Ficha real!)
  function mountSkinWheel(containerEl, heroId, opts) {
    if (!containerEl) return null;
    opts = opts || {};
    // Limpa instância anterior no mesmo host
    if (containerEl._v16Wheel && typeof containerEl._v16Wheel.destroy === "function") {
      containerEl._v16Wheel.destroy();
    }

    var k = Number(heroId);
    var hero = (typeof H !== "undefined" && H[k]) ? H[k] : { n: "Guardiã" };
    var skins = collectSkins(k);
    var idx = 0;
    if (opts.initialSkinId != null) {
      var f = skins.findIndex(function (s) { return Number(s.id) === Number(opts.initialSkinId); });
      if (f >= 0) idx = f;
    } else {
      var eqi = skins.findIndex(function (s) { return s.equipped; });
      if (eqi >= 0) idx = eqi;
    }

    var sheetAnimOn = false;
    var rafId = null;
    var orbitSpin = 0;
    var destroyed = false;

    containerEl.innerHTML = "";
    var root = document.createElement("div");
    root.className = "v16-orb-root" + (opts.compact ? " is-compact" : "");
    containerEl.appendChild(root);

    // Partículas discretas (14 estrelas leves GPU-only)
    var sparksHtml = "";
    for (var sp = 0; sp < 14; sp++) {
      var leftP = ((sp * 37 + 11) % 94) + 3;
      var topP = ((sp * 53 + 7) % 88) + 6;
      var delayP = ((sp * 0.45) % 4).toFixed(2);
      var durP = (3.4 + (sp % 4) * 0.9).toFixed(2);
      var szP = sp % 3 === 0 ? 4 : 2.5;
      sparksHtml += '<i class="v16-orb-spark" style="left:' + leftP + '%;top:' + topP + '%;width:' + szP + 'px;height:' + szP + 'px;animation-delay:' + delayP + 's;animation-duration:' + durP + 's"></i>';
    }

    root.innerHTML =
      '<div class="v16-orb-bg">' + sparksHtml + '</div>' +
      '<div class="v16-orb-top">' +
        '<div class="v16-orb-title">' +
          '<span class="v16-orb-kicker">✦ RODA ORBITAL DE SKINS</span>' +
          '<div class="v16-orb-hero-row">' +
            (typeof opts.onPrevHero === "function" ? '<button type="button" class="v16-orb-hero-step" id="v16-orb-hprev" aria-label="Heroína anterior">◀</button>' : '') +
            '<h3>' + esc(hero.n) + ' <small id="v16-orb-count"></small></h3>' +
            (typeof opts.onNextHero === "function" ? '<button type="button" class="v16-orb-hero-step" id="v16-orb-hnext" aria-label="Próxima heroína">▶</button>' : '') +
          '</div>' +
        '</div>' +
        '<div class="v16-orb-tools" id="v16-orb-tools"></div>' +
      '</div>' +
      '<div class="v16-orb-main">' +
        '<div class="v16-orb-arena" id="v16-orb-arena">' +
          '<svg class="v16-orb-rings" viewBox="0 0 500 500" aria-hidden="true">' +
            '<circle class="ring-outer" cx="250" cy="250" r="228" />' +
            '<circle class="ring-dash" cx="250" cy="250" r="196" />' +
            '<circle class="ring-inner" cx="250" cy="250" r="126" />' +
            '<path class="ring-arc" d="M 250 22 A 228 228 0 0 1 478 250" />' +
            '<path class="ring-arc rev" d="M 250 478 A 228 228 0 0 1 22 250" />' +
          '</svg>' +
          '<div class="v16-orb-glow" id="v16-orb-glow"></div>' +
          '<button type="button" class="v16-orb-nav prev" id="v16-orb-prev" aria-label="Skin anterior">‹</button>' +
          '<div class="v16-orb-nodes" id="v16-orb-nodes"></div>' +
          '<div class="v16-orb-center" id="v16-orb-center"></div>' +
          '<button type="button" class="v16-orb-nav next" id="v16-orb-next" aria-label="Próxima skin">›</button>' +
        '</div>' +
        '<aside class="v16-orb-panel" id="v16-orb-panel"></aside>' +
      '</div>';

    var arenaEl = root.querySelector("#v16-orb-arena");
    var nodesEl = root.querySelector("#v16-orb-nodes");
    var centerEl = root.querySelector("#v16-orb-center");
    var panelEl = root.querySelector("#v16-orb-panel");
    var toolsEl = root.querySelector("#v16-orb-tools");
    var countEl = root.querySelector("#v16-orb-count");
    var ringsSvg = root.querySelector(".v16-orb-rings");

    function stopSheetLoop() {
      if (rafId != null) { cancelAnimationFrame(rafId); rafId = null; }
    }

    function computeRadii() {
      var aw = arenaEl.clientWidth || (opts.compact ? 260 : 520);
      var ah = arenaEl.clientHeight || (opts.compact ? 260 : 340);
      var minDim = Math.min(aw, ah);
      var isNarrow = aw < 340 || ah < 250;
      var rx = Math.max(88, Math.min(aw * 0.39, minDim * 0.44 + (aw > ah ? 36 : 0)));
      var ry = Math.max(76, Math.min(ah * 0.37, minDim * 0.40));
      return { rx: rx, ry: ry, isNarrow: isNarrow, aw: aw, ah: ah };
    }

    function layoutNodes() {
      var n = skins.length;
      var r = computeRadii();
      var nodeBtns = nodesEl.querySelectorAll(".v16-orb-node");
      var visibleOthers = n - 1;
      nodeBtns.forEach(function (btn) {
        var i = Number(btn.dataset.idx);
        if (i === idx) {
          btn.classList.add("is-active");
          btn.style.opacity = "0";
          btn.style.visibility = "hidden";
          btn.style.pointerEvents = "none";
          btn.style.transform = "translate(-50%, -50%) scale(0.4)";
          btn.setAttribute("aria-hidden", "true");
          return;
        }
        btn.classList.remove("is-active");
        btn.style.visibility = "visible";
        btn.removeAttribute("aria-hidden");
        // Distribuir todas as outras skins ao redor do círculo real (360°!)
        var stepOrder = i > idx ? i - idx - 1 : i + (n - idx - 1);
        var frac = visibleOthers <= 1 ? 0.5 : (stepOrder + 0.5) / visibleOthers;
        // Evitar empilhar exatamente no topo/base onde ficam badges — arco amplo 360°
        var angle = -Math.PI / 2 + frac * Math.PI * 2;
        if (visibleOthers === 1) angle = 0; // à direita
        if (visibleOthers === 2) angle = stepOrder === 0 ? Math.PI : 0; // esquerda e direita
        if (visibleOthers === 3) angle = [-Math.PI * 0.78, Math.PI * 0.78, 0][stepOrder];

        var x = Math.cos(angle) * r.rx;
        var y = Math.sin(angle) * r.ry;
        var depthScale = r.isNarrow ? 0.86 : (0.94 + Math.sin(angle) * 0.08);
        btn.style.opacity = "1";
        btn.style.pointerEvents = "auto";
        btn.style.zIndex = String(10 + Math.round((Math.sin(angle) + 1) * 5));
        btn.style.transform = "translate(calc(-50% + " + Math.round(x) + "px), calc(-50% + " + Math.round(y) + "px)) scale(" + depthScale.toFixed(2) + ")";
      });
    }

    function renderCenterAndPanel() {
      stopSheetLoop();
      var cur = skins[idx] || skins[0];
      var pal = cur.pal || RARITY_MAP["Épica"];
      var hasSheet = Number(cur.id) === 0 && typeof getHeroSheetData === "function" && !!getHeroSheetData(k);

      root.style.setProperty("--orb-acc", pal.acc);
      root.style.setProperty("--orb-edge", pal.edge);
      root.style.setProperty("--orb-glow", pal.glow);
      root.dataset.rarity = cur.rarKey;

      countEl.textContent = "· " + (idx + 1) + " / " + skins.length + " skins";

      // Tools (Spritesheet animado + Fechar opcional se for modal)
      toolsEl.innerHTML =
        (hasSheet
          ? '<button type="button" class="v16-orb-chip ' + (sheetAnimOn ? "on" : "") + '" id="v16-orb-anim">' +
              (sheetAnimOn ? "✦ Animando Sheet" : "✦ Animar Sheet") + '</button>'
          : "") +
        (opts.showClose
          ? '<button type="button" class="v16-orb-chip" id="v16-orb-close">✕ Fechar</button>'
          : "");
      var animBtn = toolsEl.querySelector("#v16-orb-anim");
      if (animBtn) animBtn.onclick = function () { sheetAnimOn = !sheetAnimOn; renderCenterAndPanel(); };
      var closeBtn = toolsEl.querySelector("#v16-orb-close");
      if (closeBtn) closeBtn.onclick = function () { if (typeof opts.onClose === "function") opts.onClose(); };

      // Centro em grande destaque com moldura de raridade + status inequívoco
      var statusBadge = cur.equipped
        ? '<span class="v16-orb-badge equipped">✓ EQUIPADA</span>'
        : cur.unlocked
          ? '<span class="v16-orb-badge unlocked">★ ADQUIRIDA</span>'
          : '<span class="v16-orb-badge locked">🔒 BLOQUEADA</span>';

      centerEl.className = "v16-orb-center rar-" + cur.rarKey + " st-" + cur.state + " is-popping";
      centerEl.innerHTML =
        '<div class="v16-orb-frame"></div>' +
        statusBadge +
        '<span class="v16-orb-rar-pill" style="background:' + pal.badgeBg + '">' + esc(cur.rarity) + '</span>' +
        (sheetAnimOn && hasSheet
          ? '<canvas id="v16-orb-sheet-cv" width="260" height="260"></canvas>'
          : (cur.fullArt
              ? '<img class="v16-orb-hero-img" src="' + cur.fullArt + '" alt="' + esc(cur.name) + '">'
              : '<div class="v16-orb-hero-fb" style="background:' + (cur.glow || "#5a32a8") + '">' + esc(hero.n.slice(0, 1)) + '</div>')) +
        '<div class="v16-orb-center-name">' + esc(cur.name) + '</div>';

      // Re-dispara micro-animação suave
      requestAnimationFrame(function () {
        if (!destroyed) centerEl.classList.remove("is-popping");
      });

      // Painel de detalhes + botão de equipar ou como obter
      var obtain = resolveObtainAction(cur);
      var stateText = cur.equipped ? "Em uso na batalha e galeria" : (cur.unlocked ? "Pronta para equipar" : "Bloqueada — prévia livre");
      panelEl.innerHTML =
        '<div class="v16-orb-p-head">' +
          '<span class="v16-orb-rar-tag" style="color:' + pal.acc + ';border-color:' + pal.acc + '">' + esc(cur.rarity) + '</span>' +
          '<span class="v16-orb-art-tag">' + esc(cur.artStatus || "Arte Oficial") + '</span>' +
        '</div>' +
        '<h4>' + esc(cur.name) + '</h4>' +
        '<p class="v16-orb-desc">' + esc(cur.desc || "Visual especial oficial da Guardiã — preserva todas as artes e animações.") + '</p>' +
        '<div class="v16-orb-status-box st-' + cur.state + '">' +
          '<b>' + (cur.equipped ? "✓ EQUIPADA" : (cur.unlocked ? "★ ADQUIRIDA" : "🔒 BLOQUEADA")) + '</b>' +
          '<span>' + esc(cur.unlocked ? stateText : (cur.hint || "Desbloqueie esta skin para equipá-la.")) + '</span>' +
        '</div>' +
        '<div class="v16-orb-btns">' +
          (!cur.unlocked
            ? '<button type="button" class="v16-orb-btn locked" disabled>🔒 Bloqueada (Não Equipável)</button>' +
              (obtain ? '<button type="button" class="v16-orb-btn gold" id="v16-orb-obtain">' + esc(obtain.label) + '</button>' : "")
            : cur.equipped
              ? '<button type="button" class="v16-orb-btn active" disabled>✓ Skin Equipada</button>'
              : '<button type="button" class="v16-orb-btn gold" id="v16-orb-equip">✦ Equipar Skin</button>') +
        '</div>';

      var eqBtn = panelEl.querySelector("#v16-orb-equip");
      if (eqBtn) {
        eqBtn.onclick = function () {
          if (!cur.unlocked) return;
          if (cur.isRaidExclusive) {
            if (typeof eqs !== "undefined") eqs[k] = cur.id;
            if (typeof keep === "function") keep("eqs", eqs);
            if (typeof save === "function") save();
            if (typeof preloadEquippedAndDriveSkins === "function") preloadEquippedAndDriveSkins();
            if (typeof clearHeroSprCache === "function") clearHeroSprCache(k);
            if (typeof piraToast === "function") piraToast("Skin equipada: " + cur.name + "!");
          } else {
            var res = typeof equipSkin === "function" ? equipSkin(k, cur.id) : { ok: false, reason: "Erro" };
            if (typeof piraToast === "function") piraToast(res.ok ? ("Skin equipada: " + res.name + "!") : res.reason);
          }
          skins = collectSkins(k);
          rebuildNodes();
          renderCenterAndPanel();
          layoutNodes();
          if (typeof opts.onEquip === "function") opts.onEquip(cur.id);
        };
      }
      var obtBtn = panelEl.querySelector("#v16-orb-obtain");
      if (obtBtn && obtain) {
        obtBtn.onclick = function () {
          if (typeof opts.onNavigateAway === "function") opts.onNavigateAway();
          obtain.go();
        };
      }

      if (typeof opts.onPreview === "function") {
        opts.onPreview(cur.id);
      }

      // Loop de animação real da spritesheet no centro
      if (sheetAnimOn && hasSheet) {
        var cv = centerEl.querySelector("#v16-orb-sheet-cv");
        if (cv) {
          var ctx = cv.getContext("2d");
          var t0 = performance.now();
          var states = ["idle", "attack", "special", "ult"];
          var loop = function (now) {
            if (destroyed || !document.body.contains(cv)) return;
            var sec = (now - t0) / 1000;
            var st = states[Math.floor(sec / 1.8) % states.length];
            var prog = (sec % 1.8) / 1.8;
            var fr = getHeroSheetFrame(k, st, sec, prog, k);
            ctx.clearRect(0, 0, cv.width, cv.height);
            if (fr) {
              var sc = Math.min(205 / fr.sw, 195 / fr.sh);
              var dw = fr.sw * sc, dh = fr.sh * sc;
              ctx.drawImage(fr.img, fr.sx, fr.sy, fr.sw, fr.sh, (cv.width - dw) / 2, (cv.height - dh) / 2 - 8, dw, dh);
              ctx.fillStyle = "rgba(255, 240, 180, 0.92)";
              ctx.font = "bold 11px system-ui, sans-serif";
              ctx.textAlign = "center";
              ctx.fillText(st.toUpperCase(), cv.width / 2, 232);
            }
            rafId = requestAnimationFrame(loop);
          };
          rafId = requestAnimationFrame(loop);
        }
      }
    }

    function rebuildNodes() {
      nodesEl.innerHTML = "";
      skins.forEach(function (sk, i) {
        var pal = sk.pal || RARITY_MAP["Épica"];
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "v16-orb-node rar-" + sk.rarKey + " st-" + sk.state + (i === idx ? " is-active" : "");
        btn.dataset.idx = String(i);
        btn.style.setProperty("--n-acc", pal.acc);
        btn.style.setProperty("--n-edge", pal.edge);
        btn.style.setProperty("--n-glow", pal.glow);
        btn.title = sk.name + " (" + sk.rarity + ")";
        var tag = sk.equipped ? "✓" : (sk.unlocked ? "★" : "🔒");
        var tagCls = sk.equipped ? "eq" : (sk.unlocked ? "un" : "lk");
        btn.innerHTML =
          '<span class="v16-n-st ' + tagCls + '">' + tag + '</span>' +
          (sk.thumbArt
            ? '<img src="' + sk.thumbArt + '" alt="' + esc(sk.name) + '">'
            : '<i class="v16-n-fb" style="background:' + (sk.glow || "#623aa2") + '">' + esc((sk.name || "?").slice(0, 1)) + '</i>') +
          '<span class="v16-n-lbl">' + esc(sk.name) + '</span>';
        btn.onclick = function () {
          selectIndex(i);
        };
        nodesEl.appendChild(btn);
      });
    }

    function selectIndex(newIdx) {
      var n = skins.length;
      if (!n) return;
      var wrapped = ((newIdx % n) + n) % n;
      var dir = wrapped === idx ? 0 : (wrapped > idx ? 1 : -1);
      idx = wrapped;
      orbitSpin += dir * (360 / Math.max(3, n));
      if (ringsSvg) {
        ringsSvg.style.transform = "translate(-50%, -50%) rotate(" + orbitSpin.toFixed(1) + "deg)";
      }
      nodesEl.querySelectorAll(".v16-orb-node").forEach(function (b) {
        b.classList.toggle("is-active", Number(b.dataset.idx) === idx);
      });
      renderCenterAndPanel();
      layoutNodes();
    }

    root.querySelector("#v16-orb-prev").onclick = function () { selectIndex(idx - 1); };
    root.querySelector("#v16-orb-next").onclick = function () { selectIndex(idx + 1); };
    var hpBtn = root.querySelector("#v16-orb-hprev");
    if (hpBtn) hpBtn.onclick = function () { opts.onPrevHero(); };
    var hnBtn = root.querySelector("#v16-orb-hnext");
    if (hnBtn) hnBtn.onclick = function () { opts.onNextHero(); };

    var onResize = function () {
      if (destroyed) return;
      if (typeof document !== "undefined" && document.body && !document.body.contains(root)) {
        api.destroy();
        return;
      }
      layoutNodes();
    };
    window.addEventListener("resize", onResize);

    rebuildNodes();
    renderCenterAndPanel();
    layoutNodes();
    // Re-calcula após primeiro paint para medidas reais exatas em celular
    requestAnimationFrame(function () { if (!destroyed) layoutNodes(); });

    var api = {
      selectSkinId: function (sid) {
        var found = skins.findIndex(function (s) { return Number(s.id) === Number(sid); });
        if (found >= 0) selectIndex(found);
      },
      refresh: function () {
        skins = collectSkins(k);
        if (idx >= skins.length) idx = 0;
        rebuildNodes();
        renderCenterAndPanel();
        layoutNodes();
      },
      destroy: function () {
        destroyed = true;
        stopSheetLoop();
        window.removeEventListener("resize", onResize);
        if (containerEl._v16Wheel === api) delete containerEl._v16Wheel;
      },
    };
    containerEl._v16Wheel = api;
    return api;
  }

  // Alias fino usando O MESMO componente (zero código duplicado!)
  function openSkinWheel(heroId, initialSkinId, onEquipped) {
    var old = document.getElementById("v16-skin-wheel");
    if (old) old.remove();
    var ov = document.createElement("div");
    ov.id = "v16-skin-wheel";
    ov.className = "v16-orb-modal-wrap";
    document.body.appendChild(ov);
    var inst = mountSkinWheel(ov, heroId, {
      initialSkinId: initialSkinId,
      showClose: true,
      onClose: function () {
        if (inst) inst.destroy();
        ov.remove();
      },
      onNavigateAway: function () {
        if (inst) inst.destroy();
        ov.remove();
      },
      onEquip: onEquipped,
    });
    return {
      close: function () { if (inst) inst.destroy(); ov.remove(); },
      refresh: function () { if (inst) inst.refresh(); },
    };
  }

  window.mountSkinWheel = mountSkinWheel;
  window.openSkinWheel = openSkinWheel;
})();
