// Guardiões do Cristal V15 — Rebirth: Loja Exclusiva (Arsenal dos Guardiões)
// Usa EXCLUSIVAMENTE as moedas existentes do Modo Infinito (infMats):
// eco_infinito, poeira_temporal, nucleo_vazio, essencia_eterna.
// Nenhum item cosmético/funcional/relíquia quebra o balanceamento.

var v15Shop = load("v15Shop", { owned: {}, equipped: {}, history: [] });
if (!v15Shop || typeof v15Shop !== "object") v15Shop = { owned: {}, equipped: {}, history: [] };
if (!v15Shop.owned || typeof v15Shop.owned !== "object") v15Shop.owned = {};
if (!v15Shop.equipped || typeof v15Shop.equipped !== "object") v15Shop.equipped = {};
if (!Array.isArray(v15Shop.history)) v15Shop.history = [];

// 18 equipamentos exclusivos compatíveis com heroínas específicas (3 categorias)
var V15_SHOP_ITEMS = [
  // ── COSMÉTICOS (sem alteração exagerada de combate; aura visual real) ──
  {
    id: "cos_manto_aurora_pira",
    name: "Manto de Aurora de Pira",
    cat: "Cosmético",
    rarity: "Épica",
    heroIds: [2],
    price: { eco_infinito: 3, poeira_temporal: 1 },
    icon: "✦",
    accent: "#ff9b54",
    stats: { visualAura: "aurora_dourada" },
    statLabel: "Aura dourada estelar + brilho sutil no palco",
    desc: "Tecido cerimonial fiado com ecos do horizonte para Pira. Realça a presença em batalha e na galeria.",
  },
  {
    id: "cos_diadema_lua_yuki",
    name: "Diadema de Cristal de Yuki",
    cat: "Cosmético",
    rarity: "Rara",
    heroIds: [3],
    price: { eco_infinito: 2, poeira_temporal: 1 },
    icon: "❄",
    accent: "#7ce8ff",
    stats: { visualAura: "geada_real" },
    statLabel: "Aura glacial luminosa + runas de neve",
    desc: "Coroa translúcida esculpida no gelo do ciclo eterno, exclusiva de Yuki.",
  },
  {
    id: "cos_selo_eclipse_rin",
    name: "Selo do Eclipse de Rin",
    cat: "Cosmético",
    rarity: "Épica",
    heroIds: [8],
    price: { eco_infinito: 3, nucleo_vazio: 1 },
    icon: "☾",
    accent: "#c57eff",
    stats: { visualAura: "eclipse_violeta" },
    statLabel: "Aura violeta arcana + círculo sombrio",
    desc: "Talismã gravado sob eclipse total para amplificar a assinatura visual de Rin.",
  },
  {
    id: "cos_asas_prisma_seraphine",
    name: "Véu de Prisma de Seraphine",
    cat: "Cosmético",
    rarity: "Lendária",
    heroIds: [40],
    price: { eco_infinito: 4, poeira_temporal: 2 },
    icon: "✧",
    accent: "#e2b8ff",
    stats: { visualAura: "prisma_celeste" },
    statLabel: "Aura prismática + partículas celestes",
    desc: "Véu luminoso das guardiãs antigas, criado especialmente para Seraphine.",
  },
  {
    id: "cos_halo_eterno_aurelia",
    name: "Halo Solar de Aurelia",
    cat: "Cosmético",
    rarity: "Mítica",
    heroIds: [52],
    price: { eco_infinito: 5, essencia_eterna: 1 },
    icon: "✹",
    accent: "#ffd86b",
    stats: { visualAura: "halo_divino" },
    statLabel: "Aura dourada divina + resplendor radial",
    desc: "Coroa solar suspensa forjada com Essência Eterna, exclusiva da Deusa Aurelia.",
  },
  {
    id: "cos_coroa_mares_calypso",
    name: "Coroa das Marés de Calypso",
    cat: "Cosmético",
    rarity: "Lendária",
    heroIds: [63],
    price: { eco_infinito: 4, nucleo_vazio: 1 },
    icon: "◈",
    accent: "#5ed4ff",
    stats: { visualAura: "mare_astral" },
    statLabel: "Aura de maré astral + reflexo safira",
    desc: "Ornamento real do Mar de Espelhos Astrais para Calypso.",
  },

  // ── FUNCIONAIS (bônus moderados e equilibrados) ──
  {
    id: "fun_lamina_fiel_ren",
    name: "Tachi Reforçada de Ren",
    cat: "Funcional",
    rarity: "Rara",
    heroIds: [0],
    price: { eco_infinito: 3, poeira_temporal: 1 },
    icon: "⚔",
    accent: "#ffd05a",
    stats: { dmg: 0.08, crit: 0.04 },
    statLabel: "+8% Dano · +4% Crítico",
    desc: "Lâmina temperada com poeira temporal que mantém a agilidade natural de Ren.",
  },
  {
    id: "fun_corda_silfide_lia",
    name: "Corda Sílfide de Lia",
    cat: "Funcional",
    rarity: "Rara",
    heroIds: [1],
    price: { eco_infinito: 3, poeira_temporal: 1 },
    icon: "➹",
    accent: "#72f09c",
    stats: { range: 0.08, cd: 0.06 },
    statLabel: "+8% Alcance · +6% Vel. Ataque",
    desc: "Fio élfico de alta tensão para flechas ainda mais precisas de Lia.",
  },
  {
    id: "fun_cajado_bruma_hana",
    name: "Sino Harmônico de Hana",
    cat: "Funcional",
    rarity: "Rara",
    heroIds: [4],
    price: { eco_infinito: 2, poeira_temporal: 1 },
    icon: "♪",
    accent: "#ffb5e0",
    stats: { range: 0.06, gold: 0.06 },
    statLabel: "+6% Alcance · +6% Ouro",
    desc: "Ressonância suave que amplia o alcance das bênçãos de Hana.",
  },
  {
    id: "fun_lanca_celeste_aoi",
    name: "Ponta de Vento de Aoi",
    cat: "Funcional",
    rarity: "Épica",
    heroIds: [5],
    price: { eco_infinito: 4, poeira_temporal: 2 },
    icon: "⟁",
    accent: "#5cd8ff",
    stats: { dmg: 0.07, armorPen: 8 },
    statLabel: "+7% Dano · +8 Perfuração",
    desc: "Engaste aerodinâmico feito sob medida para a lança de Aoi.",
  },
  {
    id: "fun_escudo_citadela_noa",
    name: "Brasão da Cidadela de Noa",
    cat: "Funcional",
    rarity: "Épica",
    heroIds: [9],
    price: { eco_infinito: 3, poeira_temporal: 2 },
    icon: "⛨",
    accent: "#e8c468",
    stats: { bossDmg: 0.09, cd: 0.05 },
    statLabel: "+9% vs Chefes · +5% Vel. Ataque",
    desc: "Placa ancestral gravada com runas de guarda exclusivas de Noa.",
  },
  {
    id: "fun_adaga_penumbra_kira",
    name: "Gume Silencioso de Kira",
    cat: "Funcional",
    rarity: "Épica",
    heroIds: [11],
    price: { eco_infinito: 4, nucleo_vazio: 1 },
    icon: "✦",
    accent: "#c985ff",
    stats: { dmg: 0.08, crit: 0.06 },
    statLabel: "+8% Dano · +6% Crítico",
    desc: "Adaga equilibrada com micro-fragmento do vazio, exclusiva de Kira.",
  },
  {
    id: "fun_luvas_brasas_ignis",
    name: "Manoplas de Brasa de Ignis",
    cat: "Funcional",
    rarity: "Épica",
    heroIds: [41],
    price: { eco_infinito: 4, poeira_temporal: 2 },
    icon: "🔥",
    accent: "#ff7442",
    stats: { dmg: 0.09, bossDmg: 0.06 },
    statLabel: "+9% Dano · +6% vs Chefes",
    desc: "Forjadas em magma cristalino para Ignis canalizar golpes firmes.",
  },

  // ── RELÍQUIAS ESPECIAIS (efeitos estratégicos moderados) ──
  {
    id: "rel_ampulheta_aeternia",
    name: "Ampulheta do Ciclo Zero",
    cat: "Relíquia",
    rarity: "Lendária",
    heroIds: [60],
    price: { eco_infinito: 5, poeira_temporal: 3, nucleo_vazio: 1 },
    icon: "⌛",
    accent: "#9fb5ff",
    stats: { cd: 0.08, ult: 0.12 },
    statLabel: "+8% Vel. Ataque · +12% Suprema",
    desc: "Relíquia do Horizonte Eterno exclusiva de Aeternia.",
  },
  {
    id: "rel_olho_abismo_vespera",
    name: "Orbe do Vazio Sereno",
    cat: "Relíquia",
    rarity: "Lendária",
    heroIds: [61],
    price: { eco_infinito: 5, nucleo_vazio: 2, poeira_temporal: 2 },
    icon: "◎",
    accent: "#b86bff",
    stats: { dmg: 0.07, armorPen: 12, ult: 0.08 },
    statLabel: "+7% Dano · +12 Perfuração · +8% Suprema",
    desc: "Estabiliza singularidades de Vespera sem sobrecarregar o campo.",
  },
  {
    id: "rel_coracao_draka",
    name: "Coração Rubro de Draka",
    cat: "Relíquia",
    rarity: "Lendária",
    heroIds: [35],
    price: { eco_infinito: 5, poeira_temporal: 2, nucleo_vazio: 1 },
    icon: "◆",
    accent: "#ff8c42",
    stats: { dmg: 0.09, bossDmg: 0.10 },
    statLabel: "+9% Dano · +10% vs Chefes",
    desc: "Gema térmica pulsante ressonante com a linhagem dracônica de Draka.",
  },
  {
    id: "rel_bussola_orvelia",
    name: "Bússola de Latão de Orvélia",
    cat: "Relíquia",
    rarity: "Lendária",
    heroIds: [37],
    price: { eco_infinito: 4, poeira_temporal: 2, nucleo_vazio: 1 },
    icon: "⌖",
    accent: "#88c8ff",
    stats: { range: 0.09, cd: 0.07, ult: 0.08 },
    statLabel: "+9% Alcance · +7% Vel. · +8% Suprema",
    desc: "Instrumento de precisão temporal exclusivo de Orvélia.",
  },
  {
    id: "rel_espelho_sybilla",
    name: "Espelho das Eras de Sybilla",
    cat: "Relíquia",
    rarity: "Mítica",
    heroIds: [65],
    price: { eco_infinito: 6, essencia_eterna: 1, nucleo_vazio: 1 },
    icon: "☼",
    accent: "#e8c8ff",
    stats: { range: 0.08, gold: 0.12, ult: 0.10 },
    statLabel: "+8% Alcance · +12% Ouro · +10% Suprema",
    desc: "Relíquia oracular exclusiva de Sybilla para sustentar longas incursões no Infinito.",
  },
  // ── ARTEFATOS, ACESSÓRIOS & PROGRESSÃO (Expansão V15) ──
  {
    id: "art_tomo_celeste_lyra",
    name: "Tomo Celeste de Lyra",
    cat: "Artefato",
    rarity: "Lendária",
    heroIds: [12],
    price: { eco_infinito: 4, poeira_temporal: 2 },
    icon: "❖",
    accent: "#9ad6ff",
    stats: { dmg: 0.08, range: 0.07, ult: 0.08 },
    statLabel: "+8% Dano · +7% Alcance · +8% Suprema",
    desc: "Artefato arcano preservado na biblioteca estelar para potencializar ataques à distância.",
  },
  {
    id: "acc_broche_lunar_luna",
    name: "Broche Lunar de Sombra",
    cat: "Acessório",
    rarity: "Épica",
    heroIds: [18],
    price: { eco_infinito: 3, nucleo_vazio: 1 },
    icon: "◈",
    accent: "#c88aff",
    stats: { crit: 0.07, cd: 0.06 },
    statLabel: "+7% Crítico · +6% Vel. Ataque",
    desc: "Acessório lapidado em obsidiana lunar que acelera a cadência de Umbra.",
  },
  {
    id: "acc_bracelete_draconico_tempesta",
    name: "Bracelete Safira de Tempesta",
    cat: "Acessório",
    rarity: "Lendária",
    heroIds: [45],
    price: { eco_infinito: 4, poeira_temporal: 2 },
    icon: "✧",
    accent: "#6ec4ff",
    stats: { dmg: 0.08, bossDmg: 0.08 },
    statLabel: "+8% Dano · +8% vs Chefes",
    desc: "Bracelete rúnico que equilibra chama e gelo dracônico.",
  },
  {
    id: "prg_selo_eco_ren",
    name: "Selo de Progressão da Citadela",
    cat: "Progressão",
    rarity: "Épica",
    heroIds: [0],
    price: { eco_infinito: 3, poeira_temporal: 1 },
    icon: "▲",
    accent: "#ffd86b",
    stats: { gold: 0.12, dmg: 0.05 },
    statLabel: "+12% Ouro · +5% Dano",
    desc: "Insignia tática que acelera sua economia inicial durante a campanha.",
  },
];

var V15_SHOP_MAP = {};
V15_SHOP_ITEMS.forEach(function (it) { V15_SHOP_MAP[it.id] = it; });

function canAffordShopPrice(price) {
  if (!price || typeof infMats === "undefined") return false;
  var keys = Object.keys(price);
  if (!keys.length) return false;
  return keys.every(function (mid) {
    var need = Number(price[mid]) || 0;
    return need >= 0 && (Number(infMats[mid]) || 0) >= need;
  });
}

function formatShopPrice(price) {
  return Object.keys(price || {}).map(function (mid) {
    var m = (typeof INF_MAT_MAP !== "undefined" && INF_MAT_MAP[mid]) || { icon: "•", name: mid, color: "#ffd875" };
    var have = (typeof infMats !== "undefined" && Number(infMats[mid])) || 0;
    var need = price[mid];
    var ok = have >= need;
    return '<span class="v15-price-chip ' + (ok ? "ok" : "no") + '" title="' + m.name + '">' +
      '<b style="color:' + m.color + '">' + m.icon + '</b> ' + need +
      '<small>/' + have + '</small></span>';
  }).join("");
}

function isShopItemOwned(itemId) {
  return !!v15Shop.owned[itemId];
}

function getHeroEquippedShopItem(heroId) {
  var id = v15Shop.equipped[heroId];
  return id && V15_SHOP_MAP[id] && v15Shop.owned[id] ? V15_SHOP_MAP[id] : null;
}

function getShopGearBonus(heroId) {
  var out = { dmg: 0, cd: 0, range: 0, crit: 0, ult: 0, gold: 0, bossDmg: 0, armorPen: 0, visualAura: "" };
  var it = getHeroEquippedShopItem(heroId);
  if (!it || !it.stats) return out;
  Object.keys(it.stats).forEach(function (k) {
    if (k === "visualAura") out.visualAura = it.stats[k];
    else if (typeof out[k] === "number") out[k] += it.stats[k];
  });
  return out;
}

function buyShopItem(itemId) {
  var it = V15_SHOP_MAP[itemId];
  if (!it) return { ok: false, reason: "Equipamento não encontrado." };
  if (isShopItemOwned(itemId)) return { ok: false, reason: "Você já possui este equipamento." };
  if (!canAffordShopPrice(it.price)) {
    return { ok: false, reason: "Moedas do Modo Infinito insuficientes." };
  }
  // Validação atômica antes da dedução — nunca deixa saldo negativo
  var priceKeys = Object.keys(it.price);
  for (var i = 0; i < priceKeys.length; i++) {
    var mid = priceKeys[i];
    if ((Number(infMats[mid]) || 0) - it.price[mid] < 0) {
      return { ok: false, reason: "Saldo insuficiente de " + ((INF_MAT_MAP[mid] && INF_MAT_MAP[mid].name) || mid) + "." };
    }
  }
  priceKeys.forEach(function (mid) {
    infMats[mid] = Math.max(0, (Number(infMats[mid]) || 0) - it.price[mid]);
  });
  v15Shop.owned[itemId] = Date.now();
  v15Shop.history.push({ id: itemId, name: it.name, ts: Date.now() });
  v15Shop.history = v15Shop.history.slice(-30);
  keep("infMats", infMats);
  keep("v15Shop", v15Shop);
  if (typeof save === "function") save();
  if (typeof pushV15Notif === "function") {
    pushV15Notif({
      id: "shop_" + itemId,
      cat: "Desbloqueios",
      title: "Equipamento adquirido: " + it.name,
      body: it.statLabel + " — compatível com " + it.heroIds.map(function (hid) { return H[hid] ? H[hid].n : "#" + hid; }).join(", ") + ".",
    });
  }
  if (typeof playUiSfx === "function") playUiSfx("reward");
  return { ok: true, item: it };
}

function equipShopItem(heroId, itemId) {
  var it = V15_SHOP_MAP[itemId];
  if (!it) return { ok: false, reason: "Equipamento inválido." };
  if (!isShopItemOwned(itemId)) return { ok: false, reason: "Compre este equipamento primeiro." };
  if (it.heroIds.indexOf(heroId) < 0) {
    return { ok: false, reason: "Este item é exclusivo para outra guardiã." };
  }
  if (typeof H !== "undefined" && H[heroId] && typeof locked === "function" && locked(H[heroId])) {
    return { ok: false, reason: "Desbloqueie a guardiã antes de equipar." };
  }
  v15Shop.equipped[heroId] = itemId;
  keep("v15Shop", v15Shop);
  if (typeof save === "function") save();
  return { ok: true, item: it };
}

function unequipShopItem(heroId) {
  if (!v15Shop.equipped[heroId]) return { ok: false };
  delete v15Shop.equipped[heroId];
  keep("v15Shop", v15Shop);
  if (typeof save === "function") save();
  return { ok: true };
}

var _v15ShopCat = "Todos";
var _v15ShopOwnedOnly = false;
var _v15ShopHeroFilter = -1;

function openShopHub(presetHeroId) {
  if (typeof setMusicTheme === "function") setMusicTheme("shop");
  if (typeof presetHeroId === "number" && presetHeroId >= 0) _v15ShopHeroFilter = presetHeroId;
  if (typeof setScreenClass === "function") setScreenClass("v15-screen v15-shop-screen");
  else { M.className = "v15-screen v15-shop-screen"; M.style.display = "block"; M.innerHTML = ""; }

  var wrap = document.createElement("div");
  wrap.className = "v15-panel-shell";
  M.appendChild(wrap);

  function renderShop() {
    var fragsNow = typeof getFragments === "function" ? getFragments() : 0;
    var curBalances = (typeof INF_MATERIALS !== "undefined" ? INF_MATERIALS : []).map(function (m) {
      return '<span class="v15-wallet-pill"><b style="color:' + m.color + '">' + m.icon + '</b> ' +
        '<span>' + m.name + '</span><strong>' + ((infMats && infMats[m.id]) || 0) + '</strong></span>';
    }).join("") +
      '<span class="v15-wallet-pill v15-frag-pill"><b style="color:#ff94df">◆</b> <span>' +
        (typeof t === "function" ? t("fragmentsLabel") : "Fragmentos") +
      '</span><strong id="v15-frag-bal">' + fragsNow + '</strong></span>';

    var isFragTab = _v15ShopCat === "Fragmentos";
    var isExclTab = _v15ShopCat === "Exclusivas";
    var tabs = [
      ["Todos", typeof t === "function" ? t("tabAll") : "Todos"],
      ["Exclusivas", typeof t === "function" ? t("tabExclusive") : "★ 3 Exclusivas"],
      ["Fragmentos", typeof t === "function" ? t("tabFragments") : "Fragmentos"],
      ["Cosmético", typeof t === "function" ? t("tabCosmetic") : "Cosméticos"],
      ["Funcional", typeof t === "function" ? t("tabFunctional") : "Equipamentos"],
      ["Relíquia", typeof t === "function" ? t("tabRelic") : "Relíquias"],
      ["Artefato", typeof t === "function" ? t("tabArtifact") : "Artefatos"],
      ["Acessório", typeof t === "function" ? t("tabAccessory") : "Acessórios"],
      ["Progressão", typeof t === "function" ? t("tabProgress") : "Progressão"],
    ];

    var gridHtml = "";
    if (isExclTab || isFragTab) {
      var pool = (typeof DRIVE_SKINS !== "undefined" ? DRIVE_SKINS : []);
      var skinList = isExclTab
        ? (typeof EXCLUSIVE_3_SKINS !== "undefined" ? EXCLUSIVE_3_SKINS : pool.filter(function (s) { return s.exclusiveShop; }))
        : pool;
      gridHtml = skinList.map(function (ds) {
        var hero = H[ds.heroId];
        var ownedSk = typeof own !== "undefined" && Array.isArray(own[ds.heroId]) && own[ds.heroId].indexOf(ds.id) >= 0;
        var canBuy = !ownedSk && fragsNow >= ds.fragPrice;
        var skTitle = typeof bi === "function" ? bi(ds.name, ds.nameEn) : ds.name;
        var skDesc = typeof bi === "function" ? bi(ds.desc, ds.descEn) : ds.desc;
        return '<article class="v15-shop-card v15-skin-shop-card ' + (ds.exclusiveShop ? "is-exclusive " : "") + (ownedSk ? "owned" : (canBuy ? "buyable" : "locked")) + '">' +
          '<div class="v15-ss-art" style="--acc:' + ds.accent + ';--glow:' + ds.glow + '">' +
            (ds.exclusiveShop ? '<span class="v15-excl-ribbon">★ EXCLUSIVA #' + ds.exclusiveOrder + '</span>' : '') +
            '<img src="' + ds.src + '" alt="' + skTitle + '" />' +
          '</div>' +
          '<div class="v15-shop-meta">' +
            '<span class="v15-rarity-tag" style="color:' + ds.accent + '">' + ds.rarity + ' · ' + (hero ? hero.n : "#" + ds.heroId) + '</span>' +
            '<h3>' + skTitle + '</h3>' +
          '</div>' +
          '<p class="v15-shop-desc">' + skDesc + '</p>' +
          '<div class="v15-shop-card-foot">' +
            (ownedSk
              ? '<span class="v15-owned-badge">✓ ' + (typeof t === "function" ? t("owned") : "Possuído") + '</span>'
              : '<span class="v15-price-chip ' + (canBuy ? "ok" : "no") + '"><b style="color:#ff94df">◆</b> ' + ds.fragPrice + '<small>/' + fragsNow + '</small></span>') +
            '<div class="v15-shop-actions">' +
              '<button type="button" class="v15-btn-ghost" data-skprev="' + ds.id + '">' + (typeof t === "function" ? t("preview") : "Prévia") + '</button>' +
              (ownedSk
                ? '<button type="button" class="v15-btn-gold" disabled>✓</button>'
                : '<button type="button" class="v15-btn-gold" data-skbuy="' + ds.id + '"' + (!canBuy ? " disabled" : "") + '>' + (canBuy ? (typeof t === "function" ? t("buy") : "Comprar") : (typeof bi === "function" ? bi("Saldo Insuf.", "Low Frags") : "Saldo Insuf.")) + '</button>') +
            '</div>' +
          '</div>' +
        '</article>';
      }).join("");
      if (isFragTab && Array.isArray(window.v15FragLog) && window.v15FragLog.length) {
        var logRows = window.v15FragLog.slice(-6).reverse().map(function (lr) {
          return '<div class="v15-frag-log-row"><b style="color:' + (lr.delta >= 0 ? "#7cf0a8" : "#ff94df") + '">' + (lr.delta >= 0 ? "+" : "") + lr.delta + ' ◆</b><span>' + lr.reason + '</span></div>';
        }).join("");
        gridHtml += '<div class="v15-frag-log-box"><h4>' + (typeof bi === "function" ? bi("Histórico de Fragmentos", "Fragment History") : "Histórico de Fragmentos") + '</h4>' + logRows + '</div>';
      }
    } else {
      var filtered = V15_SHOP_ITEMS.filter(function (it) {
        if (_v15ShopCat !== "Todos" && it.cat !== _v15ShopCat) return false;
        if (_v15ShopOwnedOnly && !isShopItemOwned(it.id)) return false;
        if (_v15ShopHeroFilter >= 0 && it.heroIds.indexOf(_v15ShopHeroFilter) < 0) return false;
        return true;
      });
      gridHtml = filtered.length ? filtered.map(function (it) {
        var owned = isShopItemOwned(it.id);
        var heroId = it.heroIds[0];
        var hero = H[heroId];
        var heroLocked = !hero || (typeof locked === "function" && locked(hero));
        var equipped = owned && v15Shop.equipped[heroId] === it.id;
        var affordable = canAffordShopPrice(it.price);
        var prevEq = getHeroEquippedShopItem(heroId);
        var port = (typeof getFacePortraitUrl === "function" ? getFacePortraitUrl(heroId) : "") ||
          (typeof PORTRAIT_ART !== "undefined" && PORTRAIT_ART[heroId]) || "";
        var stateCls = equipped ? "equipped" : (owned ? "owned" : (affordable ? "buyable" : "locked"));

        return '<article class="v15-shop-card ' + stateCls + '">' +
          '<div class="v15-shop-card-top">' +
            '<div class="v15-shop-icon" style="--acc:' + it.accent + '">' + it.icon + '</div>' +
            '<div class="v15-shop-meta">' +
              '<span class="v15-rarity-tag" style="color:' + it.accent + '">' + it.cat + ' · ' + it.rarity + '</span>' +
              '<h3>' + it.name + '</h3>' +
            '</div>' +
            '<div class="v15-shop-hero-badge" title="' + (hero ? hero.n : "") + '">' +
              (port ? '<img src="' + port + '" alt="' + (hero ? hero.n : "") + '">' : '') +
              '<span>' + (hero ? hero.n : "#" + heroId) + '</span>' +
            '</div>' +
          '</div>' +
          '<p class="v15-shop-desc">' + it.desc + '</p>' +
          '<div class="v15-shop-stat"><b>Efeito:</b> ' + it.statLabel + '</div>' +
          (prevEq && prevEq.id !== it.id && owned
            ? '<div class="v15-shop-cmp">Substitui: ' + prevEq.name + ' (' + prevEq.statLabel + ')</div>'
            : '') +
          '<div class="v15-shop-card-foot">' +
            (owned
              ? '<span class="v15-owned-badge">' + (equipped ? '✓ ' + (typeof t === "function" ? t("equipped") : "Equipado") + ' · ' + (hero ? hero.n : "") : (typeof t === "function" ? t("owned") : "No inventário")) + '</span>'
              : '<div class="v15-price-row">' + formatShopPrice(it.price) + '</div>') +
            '<div class="v15-shop-actions">' +
              (owned
                ? (equipped
                    ? '<button type="button" class="v15-btn-ghost" data-unequip="' + heroId + '">' + (typeof t === "function" ? t("unequip") : "Desequipar") + '</button>'
                    : '<button type="button" class="v15-btn-gold" data-equip="' + it.id + '" data-hero="' + heroId + '"' + (heroLocked ? " disabled" : "") + '>' + (heroLocked ? (typeof t === "function" ? t("locked") : "Bloqueada") : (typeof t === "function" ? t("equip") : "Equipar")) + '</button>')
                : '<button type="button" class="v15-btn-gold" data-buy="' + it.id + '"' + (!affordable ? " disabled" : "") + '>' + (affordable ? (typeof t === "function" ? t("buy") : "Comprar") : (typeof bi === "function" ? bi("Saldo Insuf.", "Low Funds") : "Saldo Insuf.")) + '</button>') +
            '</div>' +
          '</div>' +
        '</article>';
      }).join("") : '<div class="v15-empty-state">' + (typeof bi === "function" ? bi("Nenhum equipamento encontrado para este filtro.", "No items found for this filter.") : "Nenhum equipamento encontrado para este filtro.") + '</div>';
    }

    wrap.innerHTML =
      '<div class="v15-sub-header">' +
        '<div class="v15-sub-title-wrap">' +
          '<button type="button" class="v15-back-btn" id="v15-shop-back">← ' + (typeof t === "function" ? t("back") : "Lobby") + '</button>' +
          '<div><h2>' + (typeof t === "function" ? t("shopTitle") : "Arsenal dos Guardiões") + '</h2><p>' + (typeof t === "function" ? t("shopSub") : "Use moedas do Infinito e Fragmentos de Skin") + '</p></div>' +
        '</div>' +
        '<div class="v15-wallet-row">' + curBalances + '</div>' +
      '</div>' +
      '<div class="v15-filter-bar">' +
        tabs.map(function (c) {
          return '<button type="button" class="v15-tab-btn ' + (_v15ShopCat === c[0] ? "on" : "") + '" data-cat="' + c[0] + '">' + c[1] + '</button>';
        }).join("") +
        '<button type="button" class="v15-tab-btn ' + (_v15ShopOwnedOnly ? "on" : "") + '" id="v15-shop-owned-tgl">' + (typeof t === "function" ? t("inventory") : "Inventário") + ' (' + Object.keys(v15Shop.owned).length + ')</button>' +
        (_v15ShopHeroFilter >= 0
          ? '<button type="button" class="v15-tab-btn on" id="v15-shop-clear-hero">' + (H[_v15ShopHeroFilter] ? H[_v15ShopHeroFilter].n : "#" + _v15ShopHeroFilter) + ' ✕</button>'
          : '') +
      '</div>' +
      '<div class="v15-shop-grid">' + gridHtml + '</div>';

    wrap.querySelector("#v15-shop-back").onclick = function () {
      if (typeof home === "function") home();
    };
    wrap.querySelectorAll("[data-cat]").forEach(function (b) {
      b.onclick = function () { _v15ShopCat = b.getAttribute("data-cat"); renderShop(); };
    });
    var owBtn = wrap.querySelector("#v15-shop-owned-tgl");
    if (owBtn) owBtn.onclick = function () { _v15ShopOwnedOnly = !_v15ShopOwnedOnly; renderShop(); };
    var clrHero = wrap.querySelector("#v15-shop-clear-hero");
    if (clrHero) clrHero.onclick = function () { _v15ShopHeroFilter = -1; renderShop(); };

    wrap.querySelectorAll("[data-skprev]").forEach(function (b) {
      b.onclick = function () {
        var ds = window.DRIVE_SKIN_MAP && window.DRIVE_SKIN_MAP[Number(b.getAttribute("data-skprev"))];
        if (!ds) return;
        var old = document.getElementById("v15-shop-confirm");
        if (old) old.remove();
        var ov = document.createElement("div");
        ov.id = "v15-shop-confirm";
        ov.className = "v15-modal-backdrop";
        ov.innerHTML =
          '<div class="v15-modal-card" style="max-width:460px">' +
            '<h3>' + (typeof bi === "function" ? bi(ds.name, ds.nameEn) : ds.name) + '</h3>' +
            '<img src="' + ds.src + '" style="max-height:300px;max-width:100%;object-fit:contain;border-radius:10px;margin:6px auto;display:block;background:radial-gradient(circle,' + ds.glow + ',transparent 70%)" alt="" />' +
            '<p>' + (typeof bi === "function" ? bi(ds.desc, ds.descEn) : ds.desc) + '</p>' +
            '<div class="v15-modal-actions"><button type="button" class="v15-btn-gold" id="v15-prev-ok">' + (typeof t === "function" ? t("close") : "Fechar") + '</button></div>' +
          '</div>';
        document.body.appendChild(ov);
        ov.querySelector("#v15-prev-ok").onclick = function () { ov.remove(); };
      };
    });
    wrap.querySelectorAll("[data-skbuy]").forEach(function (b) {
      b.onclick = function () {
        var sid = Number(b.getAttribute("data-skbuy"));
        var ds = window.DRIVE_SKIN_MAP && window.DRIVE_SKIN_MAP[sid];
        if (!ds) return;
        var old = document.getElementById("v15-shop-confirm");
        if (old) old.remove();
        var ov = document.createElement("div");
        ov.id = "v15-shop-confirm";
        ov.className = "v15-modal-backdrop";
        ov.innerHTML =
          '<div class="v15-modal-card">' +
            '<h3>' + (typeof t === "function" ? t("buyConfirmTitle") : "Confirmar Compra") + '</h3>' +
            '<p class="v15-modal-item"><b>' + (typeof bi === "function" ? bi(ds.name, ds.nameEn) : ds.name) + '</b> (' + ds.rarity + ')</p>' +
            '<div class="v15-shop-stat">◆ ' + ds.fragPrice + ' ' + (typeof t === "function" ? t("fragmentsLabel") : "Fragmentos") + '</div>' +
            '<div class="v15-modal-actions">' +
              '<button type="button" class="v15-btn-ghost" id="v15-cfm-no">' + (typeof t === "function" ? t("cancel") : "Cancelar") + '</button>' +
              '<button type="button" class="v15-btn-gold" id="v15-cfm-yes">' + (typeof t === "function" ? t("confirm") : "Confirmar") + '</button>' +
            '</div>' +
          '</div>';
        document.body.appendChild(ov);
        ov.querySelector("#v15-cfm-no").onclick = function () { ov.remove(); };
        ov.querySelector("#v15-cfm-yes").onclick = function () {
          ov.remove();
          var res = typeof buySkinWithFragments === "function" ? buySkinWithFragments(sid) : { ok: false, reason: "Erro" };
          if (typeof piraToast === "function") piraToast(res.ok ? (ds.name + " ✓") : res.reason);
          renderShop();
        };
      };
    });

    wrap.querySelectorAll("[data-buy]").forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute("data-buy");
        var it = V15_SHOP_MAP[id];
        if (!it) return;
        showShopConfirmModal(it, function () {
          var res = buyShopItem(id);
          if (typeof piraToast === "function") {
            piraToast(res.ok ? ("Adquirido: " + res.item.name + "!") : res.reason);
          }
          renderShop();
        });
      };
    });
    wrap.querySelectorAll("[data-equip]").forEach(function (b) {
      b.onclick = function () {
        var res = equipShopItem(Number(b.getAttribute("data-hero")), b.getAttribute("data-equip"));
        if (typeof piraToast === "function") {
          piraToast(res.ok ? (res.item.name + " equipado!") : res.reason);
        }
        renderShop();
      };
    });
    wrap.querySelectorAll("[data-unequip]").forEach(function (b) {
      b.onclick = function () {
        unequipShopItem(Number(b.getAttribute("data-unequip")));
        if (typeof piraToast === "function") piraToast("Equipamento removido.");
        renderShop();
      };
    });
  }

  function showShopConfirmModal(it, onConfirm) {
    var old = document.getElementById("v15-shop-confirm");
    if (old) old.remove();
    var ov = document.createElement("div");
    ov.id = "v15-shop-confirm";
    ov.className = "v15-modal-backdrop";
    var hero = H[it.heroIds[0]];
    ov.innerHTML =
      '<div class="v15-modal-card">' +
        '<h3>Confirmar Aquisição</h3>' +
        '<p class="v15-modal-item"><b>' + it.name + '</b> (' + it.cat + ' · ' + it.rarity + ')</p>' +
        '<p>Compatível com: <b>' + (hero ? hero.n : "") + '</b></p>' +
        '<div class="v15-shop-stat">' + it.statLabel + '</div>' +
        '<div class="v15-price-row" style="justify-content:center;margin:10px 0">' + formatShopPrice(it.price) + '</div>' +
        '<div class="v15-modal-actions">' +
          '<button type="button" class="v15-btn-ghost" id="v15-cfm-no">Cancelar</button>' +
          '<button type="button" class="v15-btn-gold" id="v15-cfm-yes">Confirmar Compra</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(ov);
    ov.querySelector("#v15-cfm-no").onclick = function () { ov.remove(); };
    ov.querySelector("#v15-cfm-yes").onclick = function () { ov.remove(); onConfirm(); };
  }

  renderShop();
}

window.v15Shop = v15Shop;
window.V15_SHOP_ITEMS = V15_SHOP_ITEMS;
window.V15_SHOP_MAP = V15_SHOP_MAP;
window.isShopItemOwned = isShopItemOwned;
window.getHeroEquippedShopItem = getHeroEquippedShopItem;
window.getShopGearBonus = getShopGearBonus;
window.canAffordShopPrice = canAffordShopPrice;
window.buyShopItem = buyShopItem;
window.equipShopItem = equipShopItem;
window.unequipShopItem = unequipShopItem;
window.openShopHub = openShopHub;
