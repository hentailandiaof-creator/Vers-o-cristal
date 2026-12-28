// Guardiões do Cristal — Pira V10: Artes verificadas em disco (zero 404s!)
// Preserva integralmente os originais ART[2], ART[8], ART[9] e as skins 201–203 / 301–303.
var ART = {
  0: "art/ren_c1_0.webp",
  1: "art/lia_c1_0.webp",
  2: "art/processed/pira_c2_0_transparent.webp",
  3: "art/yuki_c1_0.webp",
  4: "art/hana_c1_0.webp",
  5: "art/aoi_c1_0.webp",
  8: "art/processed/rin_c1_0_transparent.webp",
  9: "art/processed/noa_c2_0_transparent.webp",
  35: "art/draka_c1_0.webp",
  37: "art/orvelia_c1_0.webp",
  40: "art/v15/idle/hero_40.webp",
  41: "art/v15/idle/hero_41.webp",
  42: "art/v15/idle/hero_42.webp",
  43: "art/v15/idle/hero_43.webp",
  44: "art/v15/idle/hero_44.webp",
  45: "art/v15/idle/hero_45.webp",
  52: "art/div_aurelia_52.webp",
  53: "art/div_vaelor_53.webp",
  54: "art/div_chronia_54.webp",
  55: "art/div_astraios_55.webp",
  56: "art/div_solara_56.webp",
  57: "art/div_nyxara_57.webp",
  58: "art/div_vitalia_58.webp",
  59: "art/div_mortis_59.webp",
  60: "art/inf_aeternia_60.webp",
  61: "art/inf_vespera_61.webp",
  62: "art/inf_thalor_62.webp",
  63: "art/inf_calypso_63.webp",
  64: "art/inf_ouroboros_64.webp",
  65: "art/inf_sybilla_65.webp",
};

// Retratos 512×512 transparentes centralizados no rosto/busto para todas as 30 heroínas exclusivas
var PORTRAIT_ART = {
  0: "art/processed/ren_c1_0_port512.webp",
  1: "art/processed/lia_c1_0_port512.webp",
  2: "art/processed/pira_c2_0_port512.webp",
  3: "art/processed/yuki_c1_0_port512.webp",
  4: "art/processed/hana_c1_0_port512.webp",
  5: "art/processed/aoi_c1_0_port512.webp",
  8: "art/processed/rin_c1_0_port512.webp",
  9: "art/processed/noa_c2_0_port512.webp",
  35: "art/processed/draka_c1_0_port512.webp",
  37: "art/processed/orvelia_c1_0_port512.webp",
  40: "art/v15/portraits/hero_40_port.webp",
  41: "art/v15/portraits/hero_41_port.webp",
  42: "art/v15/portraits/hero_42_port.webp",
  43: "art/v15/portraits/hero_43_port.webp",
  44: "art/v15/portraits/hero_44_port.webp",
  45: "art/v15/portraits/hero_45_port.webp",
  52: "art/processed/div_aurelia_52_port512.webp",
  53: "art/processed/div_vaelor_53_port512.webp",
  54: "art/processed/div_chronia_54_port512.webp",
  55: "art/processed/div_astraios_55_port512.webp",
  56: "art/processed/div_solara_56_port512.webp",
  57: "art/processed/div_nyxara_57_port512.webp",
  58: "art/processed/div_vitalia_58_port512.webp",
  59: "art/processed/div_mortis_59_port512.webp",
  60: "art/processed/inf_aeternia_60_port512.webp",
  61: "art/processed/inf_vespera_61_port512.webp",
  62: "art/processed/inf_thalor_62_port512.webp",
  63: "art/processed/inf_calypso_63_port512.webp",
  64: "art/processed/inf_ouroboros_64_port512.webp",
  65: "art/processed/inf_sybilla_65_port512.webp",
};

// Retratos 512×512 transparentes para todas as 10 skins exclusivas
var SKIN_PORTRAIT_ART = {
  201: "art/processed/ren_secret_201_port512.webp",
  202: "art/processed/draka_secret_202_port512.webp",
  203: "art/processed/aoi_secret_203_port512.webp",
  301: "art/processed/yuki_alt_301_port512.webp",
  302: "art/processed/pira_alt_302_port512.webp",
  303: "art/processed/orvelia_alt_303_port512.webp",
  401: "art/processed/pira_bunny_401_port512.webp",
  402: "art/processed/ren_academy_402_port512.webp",
  415: "art/processed/pira_pirate_415_port512.webp",
  416: "art/processed/pira_astral_416_port512.webp",
};

var ART_META = {
  0: { name: "Ren", status: "nova", batch: 1 },
  1: { name: "Lia", status: "nova", batch: 1 },
  2: { name: "Pira", status: "referencia", batch: 0 },
  3: { name: "Yuki", status: "nova", batch: 1 },
  4: { name: "Hana", status: "nova", batch: 1 },
  5: { name: "Aoi", status: "nova", batch: 2 },
  8: { name: "Rin", status: "referencia", batch: 0 },
  9: { name: "Noa", status: "referencia", batch: 0 },
  35: { name: "Draka", status: "nova", batch: 2 },
  37: { name: "Orvélia", status: "nova", batch: 2 },
  40: { name: "Seraphine", status: "racial", batch: 14 },
  41: { name: "Ignis", status: "racial", batch: 14 },
  42: { name: "Carmilla", status: "racial", batch: 14 },
  43: { name: "Mizuki", status: "racial", batch: 14 },
  44: { name: "Malakor", status: "racial", batch: 14 },
  45: { name: "Tempesta", status: "racial", batch: 14 },
  52: { name: "Aurelia", status: "divina", batch: 11 },
  53: { name: "Vaelor", status: "divina", batch: 12 },
  54: { name: "Chronia", status: "divina", batch: 13 },
  55: { name: "Astraios", status: "divina", batch: 13 },
  56: { name: "Solara", status: "divina", batch: 13 },
  57: { name: "Nyxara", status: "divina", batch: 11 },
  58: { name: "Vitalia", status: "divina", batch: 13 },
  59: { name: "Mortis", status: "divina", batch: 13 },
  60: { name: "Aeternia", status: "infinito", batch: 11 },
  61: { name: "Vespera", status: "infinito", batch: 11 },
  62: { name: "Thalor", status: "infinito", batch: 12 },
  63: { name: "Calypso", status: "infinito", batch: 12 },
  64: { name: "Ouroboros", status: "infinito", batch: 12 },
  65: { name: "Sybilla", status: "infinito", batch: 12 },
};

var SECRET_SKINS = {
  201: {
    id: 201,
    heroId: 0,
    heroName: "Ren",
    name: "Valquíria do Eclipse Solar",
    title: "Edição Secreta · Luz & Eclipse",
    category: "Guerreira",
    src: "art/ren_secret_201.webp",
    baseSrc: "art/ren_c1_0.webp",
    accent: "#ffd86b",
    glow: "#ff6a4a",
  },
  202: {
    id: 202,
    heroId: 35,
    heroName: "Draka",
    name: "Imperatriz Dracônica Astral",
    title: "Edição Secreta · Chamas & Cosmos",
    category: "Temática Divina",
    src: "art/draka_secret_202.webp",
    baseSrc: "art/draka_c1_0.webp",
    accent: "#ff6bd6",
    glow: "#8b4cff",
  },
  203: {
    id: 203,
    heroId: 5,
    heroName: "Aoi",
    name: "Dama Real do Luar Carmesim",
    title: "Edição Secreta · Noite & Prata",
    category: "Elegante",
    src: "art/aoi_secret_203.webp",
    baseSrc: "art/aoi_c1_0.webp",
    accent: "#9be4ff",
    glow: "#e6395a",
  },
};

var ALT_SKINS = {
  301: {
    id: 301,
    heroId: 3,
    heroName: "Yuki",
    name: "Imperatriz do Crepúsculo Glacial",
    title: "Traje Cerimonial · Neve & Seda",
    category: "Cerimonial",
    rarity: "Lendária",
    src: "art/yuki_alt_301.webp",
    baseSrc: "art/yuki_c1_0.webp",
    accent: "#9ee8ff",
    glow: "#3a7bd5",
    desc: "Quimono imperial forrado em pele branca com leque de cristal glacial e cetro de geada.",
  },
  302: {
    id: 302,
    heroId: 2,
    heroName: "Pira",
    name: "Corsária das Brasas Rubras",
    title: "Traje Temático · Céus & Pólvora",
    category: "Fantasia",
    rarity: "Épica",
    src: "art/pira_alt_302.webp",
    baseSrc: "art/pira_c2_0.webp",
    accent: "#ff9b52",
    glow: "#b82538",
    desc: "Sobretudo carmesim de capitã celeste com frascos de rubi flamejante e pistola-cajado arcana.",
  },
  303: {
    id: 303,
    heroId: 37,
    heroName: "Orvélia",
    name: "Soberana Astral da Lua Negra",
    title: "Traje Gótico · Tempo & Constelações",
    category: "Mística",
    rarity: "Lendária",
    src: "art/orvelia_alt_303.webp",
    baseSrc: "art/orvelia_c1_0.webp",
    accent: "#d6a4ff",
    glow: "#4b247a",
    desc: "Vestido-armadura de relojoaria estelar com coroa lunar e besta astral com lanterna de âmbar.",
  },
  401: {
    id: 401,
    heroId: 2,
    heroName: "Pira",
    name: "Pira Coelhinha Estelar",
    title: "Edição Especial · Prismas & Nebulosa",
    category: "Coelhinha",
    rarity: "Lendária",
    src: "art/pira_bunny_401.webp",
    baseSrc: "art/pira_c2_0.webp",
    accent: "#d18cff",
    glow: "#6d32d6",
    fxStyle: "star_bunny",
    desc: "Traje de coelhinha estelar em veludo púrpura com filigrana dourada, cajado prismático de cristal arco-íris e singularidade orbital.",
  },
  402: {
    id: 402,
    heroId: 0,
    heroName: "Ren",
    name: "Ren Colegial de Íria",
    title: "Edição Especial · Academia Mágica",
    category: "Colegial",
    rarity: "Épica",
    src: "art/ren_academy_402.webp",
    baseSrc: "art/ren_c1_0.webp",
    accent: "#7ec8ff",
    glow: "#3448a8",
    fxStyle: "academy_duel",
    desc: "Uniforme azul-marinho do conselho estudantil da Academia de Íria com florete dourado e grimório rubi.",
  },
  415: {
    id: 415,
    heroId: 2,
    heroName: "Pira",
    name: "Capitã Pirata dos Mares Rubros",
    title: "Edição Especial · Fogo & Pólvora",
    category: "Pirata",
    rarity: "Lendária",
    src: "art/pira_pirate_415.webp",
    baseSrc: "art/pira_c2_0.webp",
    accent: "#ff8c42",
    glow: "#b81d2c",
    fxStyle: "pirate_fire",
    desc: "Casaco carmesim bordado a ouro, chapéu tricórnio, frascos de rubi e pistolas gêmeas com faíscas ígneas.",
  },
  416: {
    id: 416,
    heroId: 2,
    heroName: "Pira",
    name: "Elfa Astral Soberana",
    title: "Edição Especial · Ametista & Cosmos",
    category: "Élfica",
    rarity: "Mítica",
    src: "art/pira_astral_416.webp",
    baseSrc: "art/pira_c2_0.webp",
    accent: "#c985ff",
    glow: "#521a9e",
    fxStyle: "astral_violet",
    desc: "Vestes reais em obsidiana e púrpura com filigrana dourada, coroa de ametistas e cajado crescente astral.",
  },
};

var ALT_SKIN_LIST = [ALT_SKINS[301], ALT_SKINS[302], ALT_SKINS[303], ALT_SKINS[401], ALT_SKINS[402], ALT_SKINS[415], ALT_SKINS[416]];

// Recortes transparentes não destrutivos das 3 referências oficiais (originais intactos!)
var TRANSPARENT_REF_ART = {
  2: "art/processed/pira_c2_0_transparent.webp",
  8: "art/processed/rin_c1_0_transparent.webp",
  9: "art/processed/noa_c2_0_transparent.webp",
};

// Conceitos documentados para futuras ilustrações exclusivas (não exibidos como prontos)
var SKIN_CONCEPTS = {
  1: "Arcanista do Bosque Estelar",
  4: "Sacerdotisa do Lótus Lunar",
  6: "Pistoleira das Dunas Douradas",
  7: "Oráculo das Cerejeiras de Neve",
  8: "Grã-Alquimista da Chama Rubra",
  9: "Guardiã Real de Ônix",
  10: "Pastora dos Lobos de Aurora",
  11: "Sombra do Festival Carmesim",
  12: "Astrônoma do Trono de Vento",
  13: "Xamã dos Sinos de Jade",
};

function heroArtAudit() {
  var total = typeof H !== "undefined" ? H.length : 40;
  var fullBody = Object.keys(ART).map(Number).sort(function (a, b) { return a - b; });
  var legacy = [];
  for (var i = 0; i < total; i++) {
    if (!ART[i]) legacy.push(i);
  }
  return {
    total: total,
    fullBodyCount: fullBody.length,
    fullBodyIds: fullBody,
    legacyCount: legacy.length,
    legacyIds: legacy,
    secretSkinsCount: Object.keys(SECRET_SKINS).length,
    altSkinsCount: Object.keys(ALT_SKINS).length,
    bespokeSkinsTotal: Object.keys(SECRET_SKINS).length + Object.keys(ALT_SKINS).length,
  };
}

function customSkinInfo(skinId) {
  if (SECRET_SKINS[skinId]) return SECRET_SKINS[skinId];
  if (ALT_SKINS[skinId]) return ALT_SKINS[skinId];
  return null;
}

var SECRET_SKIN_LIST = [SECRET_SKINS[201], SECRET_SKINS[202], SECRET_SKINS[203]];
var ART_IMG = {};
var ART_SPR = {};
var SECRET_IMG = {};
var SECRET_SPR = {};
var TRANS_IMG = {};

function clearHeroSprCache(k) {
  if (typeof SPR !== "undefined") {
    Object.keys(SPR).forEach(function (sk) {
      if (sk.indexOf(k + "_") === 0) delete SPR[sk];
    });
  }
}

function makeCustomSpr(img, k, skinId) {
  return {
    b: img,
    w: null,
    wp: typeof LK !== "undefined" && LK[k] ? parseInt(LK[k][3], 16) : 0,
    custom: true,
    secretId: skinId || 0,
  };
}

// Fix Bug 2/4: refreshBattleBar agora marca o cache do HUD para atualização segura sem ReferenceError
function refreshBattleBar() {
  if (
    typeof S !== "undefined" &&
    S &&
    typeof P !== "undefined" &&
    P &&
    typeof ui === "function" &&
    typeof M !== "undefined" &&
    M.style.display === "none"
  ) {
    try {
      P._barKey = null;
      ui();
    } catch (e) {}
  }
}

function ensureSkinImg(skinId) {
  var sc = customSkinInfo(skinId);
  if (!sc || typeof Image === "undefined") return null;
  if (!SECRET_IMG[skinId]) {
    var img = new Image();
    img.decoding = "async";
    img.onload = function () {
      SECRET_SPR[skinId] = makeCustomSpr(img, sc.heroId, skinId);
      clearHeroSprCache(sc.heroId);
      refreshBattleBar();
    };
    img.onerror = function () {
      delete SECRET_IMG[skinId];
    };
    img.src = sc.src;
    SECRET_IMG[skinId] = img;
  }
  return SECRET_IMG[skinId];
}

function getV15AttackSheetSrc(heroId) {
  if (typeof V15_ATTACK_SHEETS === "undefined" || !V15_ATTACK_SHEETS) return "";
  var entry = V15_ATTACK_SHEETS[heroId];
  if (!entry) return "";
  if (typeof entry === "string") return entry;
  return entry.src || entry.url || "";
}

function ensureHeroArtImg(k) {
  if (typeof Image === "undefined") return null;
  var src = (typeof TRANSPARENT_REF_ART !== "undefined" && TRANSPARENT_REF_ART[k]) || ART[k];
  if (!src) return null;
  var cur = ART_IMG[k];
  if (cur && cur.dataset && cur.dataset.v15Src === src) return cur;
  if (cur && cur._v15Src === src) return cur;
  var img = new Image();
  img.decoding = "async";
  img._v15Src = src;
  img.onload = function () {
    ART_SPR[k] = makeCustomSpr(img, k, 0);
    clearHeroSprCache(k);
    if (typeof S !== "undefined" && S) S._uiDirty = true;
    refreshBattleBar();
  };
  img.onerror = function () {
    if (ART[k] && src !== ART[k]) {
      var fb = new Image();
      fb.decoding = "async";
      fb._v15Src = ART[k];
      fb.onload = function () {
        ART_SPR[k] = makeCustomSpr(fb, k, 0);
        clearHeroSprCache(k);
        if (typeof S !== "undefined" && S) S._uiDirty = true;
        refreshBattleBar();
      };
      fb.src = ART[k];
      ART_IMG[k] = fb;
    }
  };
  img.src = src;
  ART_IMG[k] = img;
  if (typeof TRANSPARENT_REF_ART !== "undefined" && TRANSPARENT_REF_ART[k]) {
    TRANS_IMG[k] = img;
  }
  return img;
}

function preloadEquippedAndDriveSkins() {
  if (typeof Image === "undefined") return;
  if (typeof eqs !== "undefined" && eqs) {
    Object.keys(eqs).forEach(function (hk) {
      var sid = eqs[hk];
      if (sid && customSkinInfo(sid)) ensureSkinImg(sid);
    });
  }
}

function reloadMiniatures() {
  if (typeof Image === "undefined") return;
  Object.keys(ART).forEach(function (key) {
    ensureHeroArtImg(+key);
  });
  preloadEquippedAndDriveSkins();
  if (typeof preloadAllAssignedSheets === "function") preloadAllAssignedSheets();
}

function initMiniatures() {
  reloadMiniatures();
}

function secretSpr(skinId) {
  var sc = customSkinInfo(skinId);
  if (!sc) return null;
  var img = ensureSkinImg(skinId);
  if (!img || !img.complete || !img.naturalWidth) return null;
  if (!SECRET_SPR[skinId] || SECRET_SPR[skinId].b !== img) {
    SECRET_SPR[skinId] = makeCustomSpr(img, sc.heroId, skinId);
  }
  return SECRET_SPR[skinId];
}

function customSpr(k, skinId) {
  var sc = skinId ? customSkinInfo(skinId) : null;
  if (sc && Number(sc.heroId) === Number(k)) {
    var ss = secretSpr(skinId);
    if (ss) return ss;
  }
  var img = ART_IMG[k] || ensureHeroArtImg(k);
  var desired = (typeof TRANSPARENT_REF_ART !== "undefined" && TRANSPARENT_REF_ART[k]) || ART[k];
  if (desired && (!img || (img._v15Src && img._v15Src !== desired))) {
    img = ensureHeroArtImg(k);
  }
  if (!img || !img.complete || !img.naturalWidth) return null;
  if (!ART_SPR[k] || ART_SPR[k].b !== img) {
    ART_SPR[k] = makeCustomSpr(img, k, 0);
  }
  return ART_SPR[k];
}

if (typeof window !== "undefined") {
  window.getV15AttackSheetSrc = getV15AttackSheetSrc;
  window.ensureHeroArtImg = ensureHeroArtImg;
  window.ensureSkinArtImg = ensureSkinImg;
  window.reloadMiniatures = reloadMiniatures;
  window.preloadEquippedAndDriveSkins = preloadEquippedAndDriveSkins;
}

initMiniatures();
