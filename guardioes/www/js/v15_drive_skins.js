// Guardiões do Cristal V15 — Rebirth: Novo Lote Oficial de 27 Skins do Google Drive (IDs 501–527)
// + Sistema Completo de Fragmentos para Skins Duplicadas + 3 Skins Exclusivas na Loja
(function () {
  var FRAG_VALUES = {
    Rara: 15,
    "Épica": 35,
    "Lendária": 75,
    "Mítica": 150,
  };

  // Mapeamento 100% verificado visualmente (27/27 arquivos de todas_as_skins.zip)
  var DRIVE_SKINS = [
    { id: 501, heroId: 60, name: "Ampulheta Cósmica", nameEn: "Cosmic Hourglass", rarity: "Mítica", category: "Mística", fragPrice: 420, accent: "#6aa8ff", glow: "#1d2a78", originFile: "02faa815.jpg", desc: "Traje estelar marinho e dourado com cajado de ampulheta cósmica.", descEn: "Starry navy-and-gold raiment with a cosmic hourglass staff." },
    { id: 502, heroId: 42, name: "Coelhinha Carmesim", nameEn: "Crimson Demon Bunny", rarity: "Lendária", category: "Coelhinha", fragPrice: 240, accent: "#ff4860", glow: "#3b0a18", originFile: "47597391.jpg", desc: "Chifres rubros, asas sombrias e lança de corações carmesins.", descEn: "Crimson horns, dark wings, and a heart-forged ruby spear." },
    { id: 503, heroId: 59, name: "Ceifadora Seráfica", nameEn: "Seraphic Reaper", rarity: "Mítica", category: "Temática Divina", fragPrice: 440, accent: "#c99bff", glow: "#4a2880", originFile: "5280eb8e.jpg", desc: "Asas angelicais alvas, auréola e foice ametista radiante.", descEn: "Snow-white angel wings, halo, and glowing amethyst scythe." },
    { id: 504, heroId: 43, name: "Coelha Glacial", nameEn: "Glacial Hare", rarity: "Épica", category: "Coelhinha", fragPrice: 140, accent: "#7ae0ff", glow: "#1a5c9e", originFile: "5ec15e5b.jpg", desc: "Orelhas de gelo cristalino, pele de neve e lança de safira.", descEn: "Crystalline frost ears, snow fur trim, and sapphire ice spear." },
    { id: 505, heroId: 28, name: "Flor da Noite", nameEn: "Nightbloom Dryad", rarity: "Épica", category: "Fantasia", fragPrice: 150, accent: "#7aff8c", glow: "#1d3d20", originFile: "607288aa.jpg", desc: "Asas de folhagem escura e cajado de lírio negro abissal.", descEn: "Dark leafy wings and an abyssal black-lily staff." },
    { id: 506, heroId: 41, name: "Valquíria de Magma e Gelo", nameEn: "Frostfire Valkyrie", rarity: "Lendária", category: "Guerreira", fragPrice: 250, accent: "#ff6638", glow: "#1c9bc4", originFile: "6134b428.jpg", desc: "Armadura escarlate dourada contrastada por machado em chamas.", descEn: "Crimson-gold plate paired with a blazing volcanic battleaxe." },
    { id: 507, heroId: 65, name: "Imperatriz do Leque Cristalino", nameEn: "Crystal Fan Empress", rarity: "Mítica", category: "Elegante", fragPrice: 430, accent: "#d9a3ff", glow: "#3b1b6e", originFile: "69d621b0.jpg", desc: "Quimono real violeta e ouro com leque de cristais púrpuras.", descEn: "Royal violet-and-gold kimono wielding a purple crystal fan." },
    { id: 508, heroId: 9, name: "Lâminas do Eclipse", nameEn: "Eclipse Blades", rarity: "Lendária", category: "Guerreira", fragPrice: 240, accent: "#b8c2d9", glow: "#181822", originFile: "7117109e.jpg", desc: "Armadura sombria pontiaguda com adagas gêmeas de obsidiana.", descEn: "Spiked obsidian armor with twin shadow-forged daggers." },
    { id: 509, heroId: 31, name: "Sacerdotisa da Coroa Violeta", nameEn: "Violet Crown Priestess", rarity: "Lendária", category: "Mística", fragPrice: 260, accent: "#c77dff", glow: "#6a3a9c", originFile: "736bab01.jpg", desc: "Chifres arcanos, auréola dourada e orbe violeta alado.", descEn: "Arcane horns, golden halo, and winged violet orb staff." },
    { id: 510, heroId: 54, name: "Soberana da Ampulheta Sombria", nameEn: "Shadow Hourglass Sovereign", rarity: "Mítica", category: "Mística", fragPrice: 420, accent: "#b86eff", glow: "#261042", originFile: "780eb405.jpg", desc: "Manto translúcido violeta com cajado de orbe e areia temporal.", descEn: "Translucent violet cloak with a time-sand orb staff." },
    { id: 511, heroId: 4, name: "Sino Gótico de Rubi", nameEn: "Gothic Ruby Chime", rarity: "Épica", category: "Elegante", fragPrice: 145, accent: "#ff72b6", glow: "#240d1e", originFile: "78b1e001.jpg", desc: "Vestido gótico rosa e preto com cajado de sino em coração.", descEn: "Pink-and-black gothic lace holding a heart-bell chime staff." },
    { id: 512, heroId: 1, name: "Guardiã das Raízes Negras", nameEn: "Darkroot Ranger", rarity: "Épica", category: "Fantasia", fragPrice: 140, accent: "#9be068", glow: "#1e2e16", originFile: "819e0013.jpg", desc: "Traje de vinhas vivas e arco retorcido da floresta ancestral.", descEn: "Living vine garbs and a gnarled bow of the ancient forest." },
    { id: 513, heroId: 5, name: "Paladina da Ametista", nameEn: "Amethyst Paladin", rarity: "Épica", category: "Guerreira", fragPrice: 155, accent: "#b280ff", glow: "#422c7a", originFile: "85f98d7e.jpg", desc: "Armadura alva e dourada com capa e gemas de ametista.", descEn: "White-and-gold plate adorned with amethyst cape crests." },
    { id: 514, heroId: 52, name: "Oráculo do Sol Dourado", nameEn: "Golden Sun Oracle", rarity: "Mítica", category: "Temática Divina", fragPrice: 450, accent: "#ffe394", glow: "#b88a28", originFile: "8cfdac7c.jpg", desc: "Véus celestiais, chifres dourados e cajado do sol alado.", descEn: "Celestial veils, gilded horns, and a winged sun staff." },
    {
      id: 515, heroId: 53, name: "Anjo Caído da Aurora", nameEn: "Fallen Dawn Seraph",
      rarity: "Mítica", category: "Temática Divina", fragPrice: 480, exclusiveShop: true, exclusiveOrder: 1,
      accent: "#ff5c72", glow: "#260812", originFile: "8e779839.jpg",
      desc: "Destaque Exclusivo #1 — Asas negro-carmesins, auréola estelar e lança da aurora caída.",
      descEn: "Exclusive Highlight #1 — Crimson-black wings, star halo, and fallen dawn spear."
    },
    { id: 516, heroId: 63, name: "Corsária do Horizonte Carmesim", nameEn: "Crimson Horizon Corsair", rarity: "Lendária", category: "Fantasia", fragPrice: 245, accent: "#ff5268", glow: "#450d1a", originFile: "95097361.jpg", desc: "Sobretudo escarlate dourado e chapéu tricórnio de capitã.", descEn: "Scarlet-gold captain's greatcoat and crested tricorn hat." },
    {
      id: 517, heroId: 35, name: "Imperatriz do Dragão de Gelo", nameEn: "Frost Dragon Empress",
      rarity: "Mítica", category: "Temática Racial", fragPrice: 520, exclusiveShop: true, exclusiveOrder: 2,
      accent: "#72d8ff", glow: "#103a78", originFile: "97378ec3.jpg",
      desc: "Destaque Exclusivo #2 — Espada colossal de cristal glacial acompanhada por um dragão de gelo.",
      descEn: "Exclusive Highlight #2 — Glacial crystal greatsword flanked by a coiled frost dragon."
    },
    { id: 518, heroId: 0, name: "Chapeuzinho da Lua Rubra", nameEn: "Crimson Hood Huntress", rarity: "Lendária", category: "Halloween", fragPrice: 230, accent: "#e8455a", glow: "#1a0c10", originFile: "bcbb9007.jpg", desc: "Capa encapuzada com pele de lobo e machado rúnico escarlate.", descEn: "Wolf-fur crimson cloak paired with a runic war-axe." },
    { id: 519, heroId: 57, name: "Serafim dos Espinhos Carmesins", nameEn: "Crimson Thorn Seraph", rarity: "Mítica", category: "Temática Divina", fragPrice: 460, accent: "#ff3b5e", glow: "#1c0512", originFile: "bfffea00.jpg", desc: "Auréola de espinhos rubros, asas negras e cetro da eclipse.", descEn: "Thorned crimson halo, dark wings, and eclipse scepter." },
    { id: 520, heroId: 47, name: "Arcanja da Alabarda Negra", nameEn: "Obsidian Halberd Archangel", rarity: "Lendária", category: "Guerreira", fragPrice: 270, accent: "#ffe08a", glow: "#201b24", originFile: "c7e766d8.jpg", desc: "Asas negras com filetes dourados e alabarda alva real.", descEn: "Gold-trimmed ebony wings wielding a royal ivory halberd." },
    { id: 521, heroId: 18, name: "Lanceira do Vazio Ametista", nameEn: "Amethyst Void Lancer", rarity: "Lendária", category: "Mística", fragPrice: 235, accent: "#b966ff", glow: "#1b0d30", originFile: "d069c817.jpg", desc: "Armadura escura facetada com lança de cristal do vazio.", descEn: "Faceted obsidian armor with a void-crystal spear." },
    { id: 522, heroId: 56, name: "Sacerdotisa do Eclipse Dourado", nameEn: "Golden Eclipse Priestess", rarity: "Mítica", category: "Cerimonial", fragPrice: 440, accent: "#ffd468", glow: "#6e4e18", originFile: "dbac3c1a.jpg", desc: "Sedas solares brancas e cajado crescente do sol e da lua.", descEn: "White solar silks and a crescent sun-and-moon staff." },
    { id: 523, heroId: 49, name: "Raposa do Inverno Sagrado", nameEn: "Sacred Winter Kitsune", rarity: "Lendária", category: "Cerimonial", fragPrice: 260, accent: "#88d8ff", glow: "#1f3e72", originFile: "ef92c897.jpg", desc: "Quimono branco-gelo com cajado de raposa e floco de neve.", descEn: "Frost-white kimono with a snow-fox crystal staff." },
    { id: 524, heroId: 2, name: "Almirante das Chamas Malditas", nameEn: "Cursed Flame Admiral", rarity: "Lendária", category: "Fantasia", fragPrice: 255, accent: "#ff6b35", glow: "#4a120a", originFile: "f900fad1.jpg", desc: "Pira em traje pirata flamejante com cajado de crânio ígneo (skin adicional preservando 302/415).", descEn: "Pira in blazing pirate regalia with a flaming skull staff (additional skin preserving 302/415)." },
    { id: 525, heroId: 45, name: "Lança de Safira e Fogo", nameEn: "Sapphire Flame Lancer", rarity: "Lendária", category: "Guerreira", fragPrice: 245, accent: "#ff7242", glow: "#1c4a9e", originFile: "f960b235.jpg", desc: "Lança de cristal azul envolta em labaredas dracônicas.", descEn: "Sapphire crystal lance wreathed in dragon flames." },
    { id: 526, heroId: 44, name: "Demônia da Geada Rubra", nameEn: "Crimson Frost Demon", rarity: "Lendária", category: "Temática Racial", fragPrice: 265, accent: "#5ed0ff", glow: "#8c1420", originFile: "fce08714.jpg", desc: "Chifres glaciais, pele escarlate e montante de gelo puro.", descEn: "Glacial horns, crimson skin, and a pure-ice greatsword." },
    {
      id: 527, heroId: 55, name: "Dragão Celestial de Safira", nameEn: "Sapphire Celestial Dragon",
      rarity: "Mítica", category: "Temática Divina", fragPrice: 500, exclusiveShop: true, exclusiveOrder: 3,
      accent: "#6ec4ff", glow: "#16388c", originFile: "fe203c15.jpg",
      desc: "Destaque Exclusivo #3 — Asas e cauda dracônicas de safira com cetro celestial cósmico.",
      descEn: "Exclusive Highlight #3 — Sapphire dragon wings and tail with a cosmic star scepter."
    },
  ];

  DRIVE_SKINS.forEach(function (s) {
    s.src = "art/v15/skins/skin_" + s.id + ".webp";
    s.portrait = "art/v15/skins/portraits/skin_" + s.id + "_port.webp";
    s.isBespoke = true;
    s.isDriveV15 = true;
    s.artStatus = "Arte Exclusiva Drive V15";
    s.hint = s.exclusiveShop
      ? "Exclusiva da Loja V15: troque por " + s.fragPrice + " Fragmentos de Skin."
      : "Adquira na Loja (aba Fragmentos) por " + s.fragPrice + " Fragmentos ou na Roleta.";
  });

  var DRIVE_SKIN_MAP = {};
  DRIVE_SKINS.forEach(function (s) { DRIVE_SKIN_MAP[s.id] = s; });

  var EXCLUSIVE_3_SKINS = DRIVE_SKINS.filter(function (s) { return s.exclusiveShop; })
    .sort(function (a, b) { return a.exclusiveOrder - b.exclusiveOrder; });

  // Register artwork in global SKIN_ART / SKIN_PORTRAIT_ART
  if (typeof window !== "undefined") {
    window.SKIN_ART = window.SKIN_ART || {};
    window.SKIN_PORTRAIT_ART = window.SKIN_PORTRAIT_ART || {};
    DRIVE_SKINS.forEach(function (s) {
      window.SKIN_ART[s.id] = s.src;
      window.SKIN_PORTRAIT_ART[s.id] = s.portrait;
    });
  }

  // Hook customSkinInfo so skins.js & 3D stage display every Drive skin accurately
  var _prevCustomSkinInfo = typeof window.customSkinInfo === "function" ? window.customSkinInfo : null;
  window.customSkinInfo = function (sid) {
    sid = Number(sid);
    if (DRIVE_SKIN_MAP[sid]) return DRIVE_SKIN_MAP[sid];
    return _prevCustomSkinInfo ? _prevCustomSkinInfo(sid) : null;
  };

  // Persistent fragment inventory & conversion log
  function ensureFragState() {
    if (typeof window.v15Fragments !== "number" || !Number.isFinite(window.v15Fragments)) {
      var raw = Number(localStorage.getItem("v15Fragments") || "0");
      window.v15Fragments = Number.isFinite(raw) && raw >= 0 ? Math.floor(raw) : 0;
    }
    if (!Array.isArray(window.v15FragLog)) {
      try { window.v15FragLog = JSON.parse(localStorage.getItem("v15FragLog") || "[]") || []; }
      catch (e) { window.v15FragLog = []; }
    }
  }
  function saveFragState() {
    ensureFragState();
    localStorage.setItem("v15Fragments", String(Math.max(0, Math.floor(window.v15Fragments))));
    localStorage.setItem("v15FragLog", JSON.stringify(window.v15FragLog.slice(-40)));
  }
  function getFragments() {
    ensureFragState();
    return window.v15Fragments;
  }
  function addFragments(amount, reason) {
    ensureFragState();
    var add = Math.max(0, Math.floor(Number(amount) || 0));
    if (!add) return window.v15Fragments;
    window.v15Fragments += add;
    window.v15FragLog.push({ ts: Date.now(), delta: add, reason: String(reason || "Recompensa") });
    saveFragState();
    return window.v15Fragments;
  }

  // Duplicate skin -> automatic Fragments conversion
  function grantSkinOrConvert(heroId, sid, rarity, source) {
    sid = Number(sid);
    heroId = Number(heroId);
    if (typeof own === "undefined") return { ok: false };
    own[heroId] = own[heroId] || [];
    var ds = DRIVE_SKIN_MAP[sid];
    var skName = ds ? ds.name : (typeof skin === "function" && skin(heroId, sid) ? skin(heroId, sid)[0] : ("Skin #" + sid));
    var rName = rarity || (ds ? ds.rarity : "Rara");

    if (own[heroId].indexOf(sid) >= 0) {
      var val = FRAG_VALUES[rName] || 20;
      addFragments(val, "Duplicata: " + skName + " (" + (source || "Roleta") + ")");
      if (typeof pushNotif === "function") {
        pushNotif("Recompensa", "Fragmentos Obtidos", skName + " já possuída — convertida em +" + val + " Fragmentos.");
      }
      return { ok: true, duplicate: true, fragments: val, total: getFragments(), name: skName };
    }
    own[heroId].push(sid);
    if (typeof keep === "function") keep("own", own);
    if (typeof save === "function") save();
    if (typeof pushNotif === "function") {
      pushNotif("Skins", "Nova Skin Desbloqueada!", skName + " agora está disponível na Galeria.");
    }
    return { ok: true, duplicate: false, skinId: sid, name: skName };
  }

  function buySkinWithFragments(sid) {
    sid = Number(sid);
    var ds = DRIVE_SKIN_MAP[sid];
    if (!ds) return { ok: false, reason: "Skin inválida." };
    if (typeof own !== "undefined" && Array.isArray(own[ds.heroId]) && own[ds.heroId].indexOf(sid) >= 0) {
      return { ok: false, reason: typeof t === "function" ? t("alreadyOwned") : "Você já possui esta skin." };
    }
    var bal = getFragments();
    if (bal < ds.fragPrice) {
      return { ok: false, reason: (typeof t === "function" ? t("insufficientFrag") : "Fragmentos insuficientes.") + " (" + bal + "/" + ds.fragPrice + ")" };
    }
    ensureFragState();
    window.v15Fragments = Math.max(0, bal - ds.fragPrice);
    window.v15FragLog.push({ ts: Date.now(), delta: -ds.fragPrice, reason: "Troca na Loja: " + ds.name });
    saveFragState();
    if (typeof own !== "undefined") {
      own[ds.heroId] = own[ds.heroId] || [];
      if (own[ds.heroId].indexOf(sid) < 0) own[ds.heroId].push(sid);
      if (typeof keep === "function") keep("own", own);
    }
    if (typeof save === "function") save();
    if (typeof pushNotif === "function") {
      pushNotif("Loja", "Skin Adquirida!", ds.name + " trocada por " + ds.fragPrice + " Fragmentos.");
    }
    return { ok: true, skin: ds, remaining: window.v15Fragments };
  }

  // Safely extend getAllHeroSkins & isSkinUnlocked & getSkinLockReason & getHeroSkinInfo
  var _prevIsUnlocked = window.isSkinUnlocked;
  window.isSkinUnlocked = function (k, sid) {
    sid = Number(sid) || 0;
    if (DRIVE_SKIN_MAP[sid]) {
      if (DRIVE_SKIN_MAP[sid].heroId !== Number(k)) return false;
      return typeof own !== "undefined" && Array.isArray(own[k]) && own[k].indexOf(sid) >= 0;
    }
    return _prevIsUnlocked ? _prevIsUnlocked(k, sid) : false;
  };

  var _prevReason = window.getSkinLockReason;
  window.getSkinLockReason = function (k, sid) {
    sid = Number(sid) || 0;
    if (DRIVE_SKIN_MAP[sid]) {
      if (window.isSkinUnlocked(k, sid)) return "";
      if (DRIVE_SKIN_MAP[sid].heroId !== Number(k)) return typeof t === "function" ? t("notCompatible") : "Esta skin pertence a outra guardiã.";
      return DRIVE_SKIN_MAP[sid].hint;
    }
    return _prevReason ? _prevReason(k, sid) : "";
  };

  var _prevAll = window.getAllHeroSkins;
  window.getAllHeroSkins = function (k) {
    var list = _prevAll ? _prevAll(k) : [];
    var have = {};
    list.forEach(function (item) { have[item.id] = 1; });
    DRIVE_SKINS.forEach(function (ds) {
      if (ds.heroId === Number(k) && !have[ds.id]) {
        var info = typeof window.getHeroSkinInfo === "function" ? window.getHeroSkinInfo(k, ds.id) : null;
        if (info) {
          info.src = ds.portrait || ds.src;
          info.fullSrc = ds.src;
          info.rarity = ds.rarity;
          info.fragPrice = ds.fragPrice;
          info.exclusiveShop = !!ds.exclusiveShop;
          info.desc = typeof bi === "function" ? bi(ds.desc, ds.descEn) : ds.desc;
          info.name = typeof bi === "function" ? bi(ds.name, ds.nameEn) : ds.name;
          list.push(info);
        }
      }
    });
    return list;
  };

  var _prevHeroSkinInfo = window.getHeroSkinInfo;
  window.getHeroSkinInfo = function (k, sid) {
    sid = Number(sid) || 0;
    var info = _prevHeroSkinInfo ? _prevHeroSkinInfo(k, sid) : null;
    var ds = DRIVE_SKIN_MAP[sid];
    if (info && ds) {
      info.name = typeof bi === "function" ? bi(ds.name, ds.nameEn) : ds.name;
      info.src = ds.portrait || ds.src;
      info.fullSrc = ds.src;
      info.artStatus = ds.artStatus;
      info.rarity = ds.rarity;
      info.category = ds.category;
      info.fragPrice = ds.fragPrice;
      info.exclusiveShop = !!ds.exclusiveShop;
      info.desc = typeof bi === "function" ? bi(ds.desc, ds.descEn) : ds.desc;
    }
    return info;
  };

  ensureFragState();

  window.DRIVE_SKINS = DRIVE_SKINS;
  window.DRIVE_SKIN_MAP = DRIVE_SKIN_MAP;
  window.EXCLUSIVE_3_SKINS = EXCLUSIVE_3_SKINS;
  window.FRAG_VALUES = FRAG_VALUES;
  window.getFragments = getFragments;
  window.addFragments = addFragments;
  window.grantSkinOrConvert = grantSkinOrConvert;
  window.buySkinWithFragments = buySkinWithFragments;
  if (typeof window.preloadEquippedAndDriveSkins === "function") {
    window.preloadEquippedAndDriveSkins();
  }
})();
