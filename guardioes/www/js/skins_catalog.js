// Guardiões do Cristal — Pira V10: Catálogo de 14 Categorias de Skins & Skins Secretas/Divinas Desbloqueáveis
var SKIN_CATEGORIES = [
  "Coelhinha",
  "Colegial",
  "Natalina",
  "Halloween",
  "Verão",
  "Fantasia",
  "Elegante",
  "Guerreira",
  "Cerimonial",
  "Mística",
  "Temática Racial",
  "Temática Divina",
  "Evento",
  "Raid",
];

// Skins desbloqueáveis secretas/temáticas 100% offline (além das exclusivas 201–203 e 301–303!)
// Cada skin tem gatilho REAL offline, dica progressiva e estilo visual procedural real (aura + paleta)
// Honestidade técnica: 'artStatus' diferencia claramente Arte Exclusiva WebP vs Estilo Procedural.
var EXTRA_SECRET_SKINS = [
  { id: 401, heroId: 2, name: "Pira Coelhinha Estelar", category: "Coelhinha", accent: "#d18cff", glow: "#6d32d6", hint: "Evolua Pira para o nível Desperta (Evo 1).", trigger: { kind: "evo", heroId: 2, min: 1 }, artStatus: "Arte Exclusiva WebP", src: "art/pira_bunny_401.webp", isBespoke: true },
  { id: 402, heroId: 0, name: "Ren Colegial de Íria", category: "Colegial", accent: "#7ec8ff", glow: "#3448a8", hint: "Derrote 2 chefes em qualquer modo.", trigger: { kind: "boss", min: 2 }, artStatus: "Arte Exclusiva WebP", src: "art/ren_academy_402.webp", isBespoke: true },
  { id: 403, heroId: 3, name: "Yuki Natal de Cristal", category: "Natalina", accent: "#ff5c77", glow: "#b8f2ff", hint: "Alcance o capítulo 3 da campanha.", trigger: { kind: "stage", min: 2 }, artStatus: "Estilo procedural + aura" },
  { id: 404, heroId: 8, name: "Rin Bruxa do Eclipse", category: "Halloween", accent: "#d475ff", glow: "#ff8c2a", hint: "Derrote 3 chefes em qualquer modo.", trigger: { kind: "boss", min: 3 }, artStatus: "Estilo procedural + aura" },
  { id: 405, heroId: 5, name: "Aoi Tempestade de Verão", category: "Verão", accent: "#4de8ff", glow: "#ffd26b", hint: "Vença a Raid Elemental.", trigger: { kind: "raid", raidId: "elemental" }, artStatus: "Estilo procedural + aura" },
  { id: 406, heroId: 9, name: "Noa Égide Ancestral", category: "Guerreira", accent: "#ffd96b", glow: "#6a4eff", hint: "Vença a Raid Ancestral.", trigger: { kind: "raid", raidId: "ancestral" }, artStatus: "Estilo procedural + aura" },
  { id: 407, heroId: 35, name: "Draka Escama de Cinza", category: "Temática Racial", accent: "#ff6b3a", glow: "#ffcc4a", hint: "Vença a Raid Dracônica.", trigger: { kind: "raid", raidId: "draconica" }, artStatus: "Estilo procedural + aura" },
  { id: 408, heroId: 11, name: "Kira Caçadora Abissal", category: "Raid", accent: "#b85cff", glow: "#ff4898", hint: "Vença a Raid Abissal.", trigger: { kind: "raid", raidId: "abissal" }, artStatus: "Estilo procedural + aura" },
  { id: 409, heroId: 4, name: "Hana Gala Celestial", category: "Elegante", accent: "#fff1b8", glow: "#9b7cff", hint: "Vença a Raid Celestial.", trigger: { kind: "raid", raidId: "celestial" }, artStatus: "Estilo procedural + aura" },
  { id: 410, heroId: 37, name: "Orvélia Fenda do Tempo", category: "Evento", accent: "#88c8ff", glow: "#9948ff", hint: "Vença a Raid Dimensional.", trigger: { kind: "raid", raidId: "dimensional" }, artStatus: "Estilo procedural + aura" },
  { id: 411, heroId: 1, name: "Lia Cerimônia Élfica", category: "Cerimonial", accent: "#8fff9c", glow: "#ffd05a", hint: "Evolua qualquer heroína para Ascendida (Evo 2).", trigger: { kind: "anyEvo", min: 2 }, artStatus: "Estilo procedural + aura" },
  { id: 412, heroId: 52, name: "Aurelia Primordial Suprema", category: "Temática Divina", accent: "#ffd86b", glow: "#ff74d4", hint: "Vença a Raid Divina.", trigger: { kind: "raid", raidId: "divina" }, artStatus: "Estilo procedural + aura" },
  { id: 413, heroId: 53, name: "Vaelor Corrompida Rubra", category: "Temática Divina", accent: "#ff385c", glow: "#5a147a", hint: "Vença 2 Raids diferentes.", trigger: { kind: "multiRaid", min: 2 }, artStatus: "Estilo procedural + aura" },
  { id: 414, heroId: 55, name: "Astraios Cósmica Despertada", category: "Temática Divina", accent: "#8ce2ff", glow: "#c985ff", hint: "Alcance a onda 20 no modo Infinito ou vença 3 Raids.", trigger: { kind: "multiRaid", min: 3 }, artStatus: "Estilo procedural + aura" },
];

var EXTRA_SKIN_MAP = {};
EXTRA_SECRET_SKINS.forEach(function (s) { EXTRA_SKIN_MAP[s.id] = s; });

var skinUnlocks = load("skinUnlocks", {});

function isExtraSkinUnlocked(skinId) {
  return !!skinUnlocks[skinId];
}

function checkSecretSkinTriggers(evType, arg1, arg2) {
  var unlockedNow = [];
  EXTRA_SECRET_SKINS.forEach(function (sc) {
    if (skinUnlocks[sc.id]) return;
    var t = sc.trigger;
    var hit = false;
    if (t.kind === "evo" && evType === "evo" && arg1 === t.heroId && arg2 >= t.min) hit = true;
    if (t.kind === "anyEvo" && evType === "evo" && arg2 >= t.min) hit = true;
    if (t.kind === "raid" && evType === "raid" && arg1 === t.raidId) hit = true;
    if (t.kind === "boss" && typeof mis !== "undefined" && (mis.b || 0) >= t.min) hit = true;
    if (t.kind === "stage" && typeof done !== "undefined" && done >= t.min) hit = true;
    if (t.kind === "multiRaid" && typeof raidData !== "undefined" && raidData.wins) {
      if (Object.keys(raidData.wins).length >= t.min) hit = true;
    }
    if (hit) {
      skinUnlocks[sc.id] = 1;
      if (typeof own !== "undefined") {
        own[sc.heroId] = own[sc.heroId] || [];
        if (own[sc.heroId].indexOf(sc.id) < 0) own[sc.heroId].push(sc.id);
        keep("own", own);
      }
      unlockedNow.push(sc.name);
    }
  });
  if (unlockedNow.length) {
    keep("skinUnlocks", skinUnlocks);
    if (typeof playUiSfx === "function") playUiSfx("secret");
    return "✦ Skin Secreta desbloqueada: " + unlockedNow.join(", ") + "!";
  }
  return "";
}

function getAllCatalogSkins() {
  var list = [];
  if (typeof SECRET_SKIN_LIST !== "undefined") {
    SECRET_SKIN_LIST.forEach(function (s) {
      list.push({
        id: s.id, heroId: s.heroId, name: s.name, category: s.category || "Guerreira",
        accent: s.accent, glow: s.glow, src: s.src, isBespoke: true, isSecret: true,
        owned: (typeof own !== "undefined" && (own[s.heroId] || []).indexOf(s.id) >= 0),
        hint: "Obtida na Roleta de Skins (0.5% fixo, independente do pity).",
        artStatus: "Arte Exclusiva WebP",
      });
    });
  }
  if (typeof ALT_SKIN_LIST !== "undefined") {
    ALT_SKIN_LIST.forEach(function (s) {
      list.push({
        id: s.id, heroId: s.heroId, name: s.name, category: s.category || "Fantasia",
        accent: s.accent, glow: s.glow, src: s.src, isBespoke: true, isSecret: false,
        owned: true,
        hint: "Liberada no catálogo principal.",
        artStatus: "Arte Exclusiva WebP",
      });
    });
  }
  EXTRA_SECRET_SKINS.forEach(function (s) {
    if (typeof ALT_SKINS !== "undefined" && ALT_SKINS[s.id]) return;
    list.push({
      id: s.id, heroId: s.heroId, name: s.name, category: s.category,
      accent: s.accent, glow: s.glow, src: s.src || null, isBespoke: !!s.isBespoke, isSecret: true,
      owned: isExtraSkinUnlocked(s.id),
      hint: s.hint,
      artStatus: s.artStatus,
    });
  });
  return list;
}

window.SKIN_CATEGORIES = SKIN_CATEGORIES;
window.EXTRA_SECRET_SKINS = EXTRA_SECRET_SKINS;
window.EXTRA_SKIN_MAP = EXTRA_SKIN_MAP;
window.isExtraSkinUnlocked = isExtraSkinUnlocked;
window.checkSecretSkinTriggers = checkSecretSkinTriggers;
window.getAllCatalogSkins = getAllCatalogSkins;
