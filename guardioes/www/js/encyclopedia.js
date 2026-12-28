// Guardiões do Cristal — Lote 4: Enciclopédia Visual Interativa Premium

var encTab = "overview";
var encHero = 0;
var encFilterClass = "all";
var encFilterElem = "all";
var encFilterState = "all";
var encSearch = "";

function heroArtSrc(k, skinId) {
  var id = skinId != null ? skinId : (eqs[k] || 0);
  if (typeof customSkinInfo === "function") {
    var ci = customSkinInfo(id);
    if (ci && ci.heroId === k) return ci.src;
  }
  if (typeof TRANSPARENT_REF_ART !== "undefined" && TRANSPARENT_REF_ART[k]) {
    return TRANSPARENT_REF_ART[k];
  }
  if (typeof ART !== "undefined" && ART[k]) return ART[k];
  return null;
}

function encCardPortrait(k, isLocked) {
  var hero = H[k];
  var src = !isLocked ? heroArtSrc(k, eqs[k] || 0) : null;
  if (src) {
    return '<img class="enc-c-img" src="' + src + '" alt="' + hero.n + '" loading="lazy">';
  }
  if (isLocked) {
    return '<div class="enc-c-lock">?</div>';
  }
  if (k >= 40 && hero) {
    var rc = typeof getHeroRace === "function" ? getHeroRace(k) : null;
    var ic = (rc && rc.icon) || (hero.divine ? "✺" : "✦");
    return (
      '<div class="enc-c-crest" style="background:radial-gradient(circle at 35% 30%,' +
      hero.col +
      ",#1b0e38 82%);color:" +
      (hero.divine ? "#ffe478" : "#fff") +
      '">' +
      ic +
      "</div>"
    );
  }
  var bg = "art/party" + Math.floor(k / 12) + ".webp";
  var pos =
    k >= 36
      ? (k % 2) * 100 + "% " + Math.floor((k - 36) / 2) * 100 + "%"
      : ((k % 4) * 100) / 3 + "% " + Math.floor((k % 12) / 4) * 50 + "%";
  var sz = k >= 36 ? "200% 200%" : "400% 300%";
  return (
    '<div class="enc-c-atlas" style="background-image:url(' +
    bg +
    ");background-size:" +
    sz +
    ";background-position:" +
    pos +
    '"></div>'
  );
}

function openEncyclopedia(heroId, tab) {
  if (heroId != null) {
    encHero = heroId;
    encTab = tab || "overview";
    encDetail(heroId);
    return;
  }
  if (typeof setMusicTheme === "function") setMusicTheme("encyclopedia");
  if (typeof playUiSfx === "function") playUiSfx("menu");

  M.innerHTML = "";
  M.className = "enc-page";
  M.style.display = "flex";

  var shell = document.createElement("div");
  shell.className = "enc-shell";
  M.appendChild(shell);

  var unlockedCount = H.filter(function (a) { return !locked(a); }).length;

  var hdr = document.createElement("header");
  hdr.className = "enc-head";
  hdr.innerHTML =
    '<div><span class="enc-kicker">ARQUIVOS DO SANTUÁRIO</span><h1>Enciclopédia</h1>' +
    '<p class="enc-sub">' + unlockedCount + "/" + H.length + " guardiãs descobertas · Linhagens, histórias, relações e equipamentos</p></div>";
  var skinHubBtn = document.createElement("button");
  skinHubBtn.textContent = "✦ Matriz de Skins (40)";
  skinHubBtn.className = "enc-back-btn enc-skin-hub-btn";
  skinHubBtn.onclick = function () { openSkinHub(); };
  var back = document.createElement("button");
  back.textContent = "⬅ Voltar ao Menu";
  back.className = "enc-back-btn";
  back.onclick = function () {
    if (typeof setMusicTheme === "function") setMusicTheme("menu");
    home();
  };
  var hBtns = document.createElement("div");
  hBtns.className = "enc-head-btns";
  hBtns.append(skinHubBtn, back);
  hdr.appendChild(hBtns);
  shell.appendChild(hdr);

  // Filters bar
  var controls = document.createElement("div");
  controls.className = "enc-filters";
  var search = document.createElement("input");
  search.type = "search";
  search.placeholder = "Buscar por nome, título ou arquétipo...";
  search.value = encSearch;
  search.oninput = function () {
    encSearch = search.value;
    renderGrid();
  };
  controls.appendChild(search);

  function addSelect(val, options, onChange) {
    var sel = document.createElement("select");
    options.forEach(function (o) {
      var op = document.createElement("option");
      op.value = o[0];
      op.textContent = o[1];
      if (String(val) === String(o[0])) op.selected = true;
      sel.appendChild(op);
    });
    sel.onchange = function () { onChange(sel.value); renderGrid(); };
    controls.appendChild(sel);
  }

  addSelect(
    encFilterClass,
    [["all", "Todas as classes"]].concat(TY.map(function (t, i) { return [String(i), t]; })),
    function (v) { encFilterClass = v; },
  );
  addSelect(
    encFilterElem,
    [["all", "Todos os elementos"]].concat(EL.map(function (e, i) { return [String(i), e]; })),
    function (v) { encFilterElem = v; },
  );
  addSelect(
    encFilterState,
    [["all", "Todas"], ["unlocked", "Desbloqueadas"], ["locked", "Não descobertas"]],
    function (v) { encFilterState = v; },
  );
  shell.appendChild(controls);

  var gridWrap = document.createElement("div");
  gridWrap.className = "enc-grid-wrap";
  shell.appendChild(gridWrap);

  function renderGrid() {
    gridWrap.innerHTML = "";
    var q = encSearch.trim().toLowerCase();
    var count = 0;
    H.forEach(function (a, k) {
      var isLock = locked(a);
      var lore = getHeroLore(k);
      if (encFilterClass !== "all" && String(a.ty) !== encFilterClass) return;
      if (encFilterElem !== "all" && String(k % 5) !== encFilterElem) return;
      if (encFilterState === "unlocked" && isLock) return;
      if (encFilterState === "locked" && !isLock) return;
      if (q) {
        var hay = isLock
          ? "bloqueada desconhecida"
          : (a.n + " " + lore.title + " " + lore.arch + " " + lore.origin).toLowerCase();
        if (hay.indexOf(q) < 0) return;
      }
      count++;
      var card = document.createElement("button");
      card.className = "enc-card" + (isLock ? " is-locked" : "");
      card.setAttribute("data-hero-id", String(k));
      card.innerHTML =
        '<div class="enc-c-frame">' +
        encCardPortrait(k, isLock) +
        "</div>" +
        '<div class="enc-c-meta">' +
        '<span class="enc-rar r-' +
        (isLock ? "lock" : lore.rarity.toLowerCase().replace(/[^a-z]/g, "")) +
        '">' +
        (isLock ? "Bloqueada" : lore.rarity) +
        "</span>" +
        "<strong>" + (isLock ? "???" : a.n) + "</strong>" +
        "<small>" + (isLock ? "Ainda não descoberta" : lore.arch) + "</small></div>";
      card.onclick = function () {
        if (isLock) return;
        if (typeof playUiSfx === "function") playUiSfx("select");
        encHero = k;
        encTab = "overview";
        encDetail(k);
      };
      gridWrap.appendChild(card);
    });
    if (!count) {
      gridWrap.innerHTML = '<p class="enc-empty">Nenhuma personagem corresponde aos filtros atuais.</p>';
    }
  }
  renderGrid();
}

function encDetail(k) {
  var a = H[k];
  var isLock = locked(a);
  if (isLock) {
    openEncyclopedia();
    return;
  }
  var lore = getHeroLore(k);
  var src = heroArtSrc(k, eqs[k] || 0);
  var fam = typeof animFamily === "function" ? animFamily(k) : "espadachim";

  if (typeof setMusicTheme === "function") setMusicTheme("encyclopedia");

  M.innerHTML = "";
  M.className = "enc-page enc-detail-mode";
  M.style.display = "flex";

  var shell = document.createElement("div");
  shell.className = "enc-d-shell";
  M.appendChild(shell);

  // Top nav bar
  var top = document.createElement("div");
  top.className = "enc-d-top";
  var bBack = document.createElement("button");
  bBack.textContent = "⬅ Lista";
  bBack.onclick = function () { openEncyclopedia(); };
  var bPrev = document.createElement("button");
  bPrev.textContent = "◀ Anterior";
  bPrev.onclick = function () {
    for (var i = 1; i <= H.length; i++) {
      var prev = (k - i + H.length) % H.length;
      if (!locked(H[prev])) { encDetail(prev); return; }
    }
  };
  var bNext = document.createElement("button");
  bNext.textContent = "Próxima ▶";
  bNext.onclick = function () {
    for (var i = 1; i <= H.length; i++) {
      var nxt = (k + i) % H.length;
      if (!locked(H[nxt])) { encDetail(nxt); return; }
    }
  };
  top.append(bBack, bPrev, bNext);
  shell.appendChild(top);

  // Main split: Transparent full-body art left + 6-tab sheet right
  var split = document.createElement("div");
  split.className = "enc-d-split";
  shell.appendChild(split);

  var stage = document.createElement("div");
  stage.className = "enc-d-stage";
  stage.style.setProperty("--hero-accent", a.col || "#6ce4ff");
  stage.innerHTML = '<div class="enc-d-halo"></div>';
  if (src) {
    stage.innerHTML += '<img class="enc-d-art" src="' + src + '" alt="' + a.n + '">';
  } else {
    var cv = document.createElement("canvas");
    cv.width = 400; cv.height = 540;
    cv.className = "enc-d-canvas";
    stage.appendChild(cv);
    var cx = cv.getContext("2d");
    (function drawP() {
      if (!cv.isConnected) return;
      var t = performance.now() / 1000;
      if (typeof illu === "function") illu(cx, k, Math.sin(t * 0.7) * 0.35, t);
      requestAnimationFrame(drawP);
    })();
  }
  split.appendChild(stage);

  var right = document.createElement("div");
  right.className = "enc-d-right";
  right.innerHTML =
    '<div class="enc-d-header">' +
    '<span class="enc-rar r-' + lore.rarity.toLowerCase().replace(/[^a-z]/g, "") + '">' + lore.rarity + "</span>" +
    '<span class="enc-tag">' + EL[k % 5] + " · " + lore.origin + "</span>" +
    "<h1>" + a.n + "</h1>" +
    '<p class="enc-d-title">' + lore.title + " · " + lore.arch + "</p></div>";

  // 6 organized tabs
  var tabBar = document.createElement("div");
  tabBar.className = "enc-tabs";
  var tabDefs = [
    ["overview", "Visão Geral"],
    ["story", "História"],
    ["relations", "Relações"],
    ["combat", "Combate"],
    ["gear", "Equipamentos"],
    ["skins", "Skins"],
  ];
  tabDefs.forEach(function (td) {
    var tb = document.createElement("button");
    tb.textContent = td[1];
    tb.className = encTab === td[0] ? "active" : "";
    tb.onclick = function () {
      encTab = td[0];
      if (typeof playUiSfx === "function") playUiSfx("menu");
      encDetail(k);
    };
    tabBar.appendChild(tb);
  });
  right.appendChild(tabBar);

  var panel = document.createElement("div");
  panel.className = "enc-panel";
  if (encTab === "overview") {
    panel.innerHTML =
      '<p class="enc-lead">' + lore.persona + "</p>" +
      '<div class="enc-kv">' +
      "<div><span>Classe</span><b>" + TY[a.ty] + "</b></div>" +
      "<div><span>Elemento</span><b>" + EL[k % 5] + "</b></div>" +
      "<div><span>Estilo de combate</span><b>" + fam + "</b></div>" +
      "<div><span>Nível atual</span><b>Nv " + lv(k) + " (Meta " + (meta[k] || 1) + ")</b></div>" +
      "<div><span>Especial</span><b>" + a.s + "</b></div>" +
      "<div><span>Origem</span><b>" + lore.origin + "</b></div></div>" +
      '<div class="enc-callout"><b>Ligação com o Cristal:</b> ' + lore.crystal + "</div>";
  } else if (encTab === "story") {
    panel.innerHTML =
      "<h3>Crônica Pessoal</h3><p>" + lore.story + "</p>" +
      '<div class="enc-story-grid">' +
      "<div><strong>Objetivo</strong><p>" + lore.goal + "</p></div>" +
      "<div><strong>Temor</strong><p>" + lore.fear + "</p></div>" +
      "<div><strong>Segredo</strong><p>" + lore.secret + "</p></div></div>";
  } else if (encTab === "relations") {
    if (!lore.rels.length) {
      panel.innerHTML = "<p>Ainda formando novos laços no Santuário do Cristal.</p>";
    } else {
      lore.rels.forEach(function (rel) {
        var tk = rel[0], kind = rel[1], desc = rel[2];
        var tLock = !H[tk] || locked(H[tk]);
        var row = document.createElement("div");
        row.className = "enc-rel";
        row.innerHTML =
          '<div><span class="enc-rel-kind">' + kind + "</span><strong>" +
          (tLock ? "Personagem misteriosa" : H[tk].n) +
          "</strong><p>" + (tLock ? "Desbloqueie esta guardiã para revelar os detalhes do laço." : desc) + "</p></div>";
        if (!tLock) {
          var go = document.createElement("button");
          go.textContent = "Ver ficha";
          go.onclick = function () { encDetail(tk); };
          row.appendChild(go);
        }
        panel.appendChild(row);
      });
    }
  } else if (encTab === "combat") {
    panel.innerHTML =
      '<div class="enc-kv">' +
      "<div><span>Dano base</span><b>" + Math.round(a.d) + "</b></div>" +
      "<div><span>Alcance</span><b>" + a.r + " px</b></div>" +
      "<div><span>Ataques / seg</span><b>" + (1 / a.cd).toFixed(2) + "</b></div>" +
      "<div><span>Custo em ouro</span><b>" + a.c + "</b></div>" +
      "<div><span>Nível máx. em fase</span><b>" + a.max + "</b></div>" +
      "<div><span>Família de animação</span><b>" + fam + "</b></div></div>" +
      '<div class="enc-callout"><b>Habilidade Especial:</b> ' + a.s + "<br>" +
      "<b>Traço de classe:</b> " + (KD[a.ty] || "") + "</div>" +
      '<p class="enc-note">Golpes usam coreografia própria (preparação, ataque, rastro/projétil, impacto e recuo) preservando integralmente os atributos originais.</p>';
  } else if (encTab === "gear") {
    var gr = lore.gear;
    panel.innerHTML =
      '<div class="enc-gear-card">' +
      '<span class="enc-rar r-' + gr.rarity.toLowerCase().replace(/[^a-z]/g, "") + '">' + gr.rarity + " · " + gr.slot + "</span>" +
      "<h3>" + gr.name + "</h3>" +
      '<p class="enc-gear-stat">' + gr.stat + "</p>" +
      "<p>" + gr.desc + "</p></div>";
    var eqBtn = document.createElement("button");
    eqBtn.className = "enc-action-btn";
    eqBtn.textContent = "🎽 Abrir Equipamentos de " + a.n;
    eqBtn.onclick = function () { equip(k); };
    panel.appendChild(eqBtn);
  } else if (encTab === "skins") {
    var sgrid = document.createElement("div");
    sgrid.className = "enc-skin-grid";
    // Base + any matching custom secret/alternate skins
    var entries = [{ id: 0, name: "Original", tag: "Arte Base", src: heroArtSrc(k, 0), owned: true }];
    if (typeof SECRET_SKIN_LIST !== "undefined") {
      SECRET_SKIN_LIST.forEach(function (sc) {
        if (sc.heroId === k) entries.push({ id: sc.id, name: sc.name, tag: "Secreta · ID " + sc.id, src: sc.src, owned: (own[k] || []).indexOf(sc.id) >= 0 });
      });
    }
    if (typeof ALT_SKIN_LIST !== "undefined") {
      ALT_SKIN_LIST.forEach(function (sc) {
        if (sc.heroId === k) entries.push({ id: sc.id, name: sc.name, tag: sc.rarity + " · ID " + sc.id, src: sc.src, owned: true });
      });
    }
    entries.forEach(function (en) {
      var eqNow = (eqs[k] || 0) === en.id;
      var sc = document.createElement("div");
      sc.className = "enc-skin-card" + (eqNow ? " is-eq" : "");
      sc.innerHTML =
        (en.src ? '<img src="' + en.src + '" alt="' + en.name + '">' : '<div class="enc-c-lock">★</div>') +
        "<strong>" + en.name + "</strong><small>" + en.tag + "</small>";
      var b = document.createElement("button");
      b.textContent = eqNow ? "✓ Equipada" : en.owned ? "Equipar" : "Bloqueada";
      b.disabled = !en.owned || eqNow;
      b.onclick = function () {
        if (en.id !== 0 && (own[k] || []).indexOf(en.id) < 0) give(k, en.id);
        eqs[k] = en.id;
        keep("eqs", eqs);
        if (typeof clearHeroSprCache === "function") clearHeroSprCache(k);
        if (typeof playUiSfx === "function") playUiSfx("equip");
        save();
        encDetail(k);
      };
      sc.appendChild(b);
      sgrid.appendChild(sc);
    });
    panel.appendChild(sgrid);
  }
  right.appendChild(panel);
  split.appendChild(right);
}

// Organized 40-hero Skin Matrix & Art Status Audit
function openSkinHub() {
  if (typeof setMusicTheme === "function") setMusicTheme("encyclopedia");
  var audit = typeof heroArtAudit === "function" ? heroArtAudit() : { total: H.length, fullBodyCount: 0, legacyCount: H.length, bespokeSkinsTotal: 0 };

  M.innerHTML = "";
  M.className = "enc-page skin-hub-page";
  M.style.display = "flex";

  var shell = document.createElement("div");
  shell.className = "enc-shell";
  M.appendChild(shell);

  var hdr = document.createElement("header");
  hdr.className = "enc-head";
  hdr.innerHTML =
    '<div><span class="enc-kicker">ATELIÊ DO CRISTAL · AUDITORIA DE 40 HEROÍNAS</span><h1>Matriz de Skins</h1>' +
    '<p class="enc-sub">' + audit.fullBodyCount + "/" + audit.total + " artes corpo inteiro · " +
    audit.bespokeSkinsTotal + " skins exclusivas (3 secretas + 5 alternativas) · Paletas 1–12 e níveis 101–103 para todo o elenco</p></div>";
  var back = document.createElement("button");
  back.textContent = "⬅ Enciclopédia";
  back.className = "enc-back-btn";
  back.onclick = function () { openEncyclopedia(); };
  hdr.appendChild(back);
  shell.appendChild(hdr);

  var grid = document.createElement("div");
  grid.className = "skin-hub-grid";
  H.forEach(function (a, k) {
    var hasFull = typeof ART !== "undefined" && !!ART[k];
    var sec = typeof SECRET_SKIN_LIST !== "undefined" ? SECRET_SKIN_LIST.filter(function (s) { return s.heroId === k; }) : [];
    var alt = typeof ALT_SKIN_LIST !== "undefined" ? ALT_SKIN_LIST.filter(function (s) { return s.heroId === k; }) : [];
    var concept = typeof SKIN_CONCEPTS !== "undefined" && SKIN_CONCEPTS[k] ? SKIN_CONCEPTS[k] : null;
    var card = document.createElement("div");
    card.className = "sh-card" + (sec.length || alt.length ? " has-bespoke" : "");
    var badges = [];
    if (sec.length) badges.push('<span class="sh-badge b-sec">Secreta ' + sec[0].id + '</span>');
    if (alt.length) badges.push('<span class="sh-badge b-alt">Alt ' + alt[0].id + '</span>');
    badges.push('<span class="sh-badge b-lvl">Nv 101–103</span>');
    badges.push('<span class="sh-badge b-pal">Paletas 1–12</span>');
    var src = heroArtSrc(k, alt.length ? alt[0].id : (sec.length ? sec[0].id : 0));
    var artHtml = src
      ? '<img src="' + src + '" alt="' + a.n + '" loading="lazy">'
      : encCardPortrait(k, false);
    card.innerHTML =
      '<div class="sh-art">' + artHtml + '</div>' +
      '<div class="sh-info">' +
      '<strong>#' + k + ' ' + a.n + '</strong>' +
      '<small class="' + (hasFull ? 'sh-ok' : 'sh-pend') + '">' + (hasFull ? 'Arte corpo inteiro' : 'Retrato atlas (pendente)') + '</small>' +
      '<div class="sh-badges">' + badges.join('') + '</div>' +
      (concept && !alt.length ? '<p class="sh-plan">Proposta: ' + concept + '</p>' : '') +
      '</div>';
    if (!locked(a)) {
      card.onclick = function () { encDetail(k, "skins"); };
      card.style.cursor = "pointer";
    }
    grid.appendChild(card);
  });
  shell.appendChild(grid);
}

// Override legacy text-only wiki() cleanly while keeping old reference intact
var legacyWiki = typeof wiki === "function" ? wiki : null;
window.wiki = function () {
  openEncyclopedia();
};
