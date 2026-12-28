// Guardiões do Cristal — Pira V10: Materiais Coletáveis & Evoluções Funcionais Permanentes
var MATERIALS = [
  { id: "cristal_ancestral", name: "Fragmento de Cristal Ancestral", icon: "◆", color: "#9ee8ff", desc: "Estilhaço luminoso obtido em fases da campanha e ondas infinitas." },
  { id: "nucleo_elemental", name: "Núcleo Elemental", icon: "❋", color: "#58d4ff", desc: "Condensado de energia pura derrubado por chefes e Raid Elemental." },
  { id: "essencia_astral", name: "Essência Astral", icon: "✧", color: "#c99bff", desc: "Pó de nebulosa colhido em Raids Celestiais e Dimensionais." },
  { id: "coracao_dragao", name: "Coração de Dragão", icon: "◈", color: "#ff7448", desc: "Gema ardente de chefes da Raid Dracônica e vulcão." },
  { id: "reliquia_eclipse", name: "Relíquia do Eclipse", icon: "☽", color: "#f05cb0", desc: "Artefato raro da Raid Abissal e desafios de dificuldade alta." },
  { id: "frag_dimensional", name: "Fragmento Dimensional", icon: "⬡", color: "#7f8bff", desc: "Fio de espaço-tempo recolhido na Raid Dimensional." },
  { id: "nucleo_divino", name: "Núcleo Divino", icon: "✺", color: "#ffd96b", desc: "Essência suprema da Raid Divina — desperta evoluções míticas e Divinos." },
];

var MAT_MAP = {};
MATERIALS.forEach(function (m) { MAT_MAP[m.id] = m; });

var mats = load("mats", {
  cristal_ancestral: 12,
  nucleo_elemental: 4,
  essencia_astral: 2,
  coracao_dragao: 1,
  reliquia_eclipse: 1,
  frag_dimensional: 0,
  nucleo_divino: 0,
});
var evo = load("evo", {}); // { [heroId]: 0|1|2|3 }

var EVO_TIERS = [
  { lv: 0, name: "Forma Base", color: "#b5c6e6", dmg: 0, range: 0, cd: 0, ult: 0, spAdd: 0, perk: "Atributos originais preservados." },
  { lv: 1, name: "Desperta", color: "#68e2ff", dmg: 0.18, range: 0.08, cd: 0.08, ult: 0.12, spAdd: 10, perk: "Aura cristalina + aumento real de dano, alcance e recarga." },
  { lv: 2, name: "Ascendida", color: "#c985ff", dmg: 0.38, range: 0.14, cd: 0.15, ult: 0.25, spAdd: 22, perk: "Pulso arcano amplificado (expande área/efeito e adiciona +1 escudo por Suprema)." },
  { lv: 3, name: "Forma Mítica", color: "#ffd86b", dmg: 0.65, range: 0.22, cd: 0.22, ult: 0.4, spAdd: 36, perk: "Despertar supremo: halo dourado orbital, recarga acelerada e impacto explosivo." },
];

function getEvoCost(nextTier, isDivine) {
  var mult = isDivine ? 2 : 1;
  if (nextTier === 1) {
    return { cris: 80 * mult, cristal_ancestral: 6 * mult, nucleo_elemental: 2 * mult };
  }
  if (nextTier === 2) {
    return { cris: 180 * mult, cristal_ancestral: 12 * mult, essencia_astral: 4 * mult, coracao_dragao: 2 * mult, reliquia_eclipse: 1 * mult };
  }
  return { cris: 360 * mult, cristal_ancestral: 20 * mult, frag_dimensional: 4 * mult, nucleo_divino: 2 * mult, reliquia_eclipse: 3 * mult };
}

function getHeroEvoLevel(k) {
  return Math.max(0, Math.min(3, evo[k] || 0));
}

function getEvoBonus(k) {
  var lvE = getHeroEvoLevel(k);
  return EVO_TIERS[lvE] || EVO_TIERS[0];
}

function addMaterial(matId, qty) {
  if (!MAT_MAP[matId] || !qty) return;
  mats[matId] = Math.max(0, (mats[matId] || 0) + qty);
  keep("mats", mats);
}

function canEvolveHero(k) {
  var curLv = getHeroEvoLevel(k);
  if (curLv >= 3) return { ok: false, reason: "Evolução máxima atingida", cost: {} };
  var h = typeof H !== "undefined" ? H[k] : null;
  var cost = getEvoCost(curLv + 1, !!(h && h.divine));
  if (typeof cris !== "undefined" && cris < (cost.cris || 0)) {
    return { ok: false, reason: "Fragmentos insuficientes", cost: cost };
  }
  for (var mId in cost) {
    if (mId === "cris") continue;
    if ((mats[mId] || 0) < cost[mId]) {
      return { ok: false, reason: "Faltam " + MAT_MAP[mId].name, cost: cost };
    }
  }
  return { ok: true, reason: "", cost: cost };
}

function evolveHero(k) {
  var check = canEvolveHero(k);
  if (!check.ok) return check;
  var cost = check.cost;
  if (cost.cris) cris -= cost.cris;
  for (var mId in cost) {
    if (mId === "cris") continue;
    mats[mId] = Math.max(0, (mats[mId] || 0) - cost[mId]);
  }
  var nextLv = getHeroEvoLevel(k) + 1;
  evo[k] = nextLv;
  keep("mats", mats);
  keep("evo", evo);
  if (typeof skinUnlocks !== "undefined" && typeof checkSecretSkinTriggers === "function") {
    checkSecretSkinTriggers("evo", k, nextLv);
  }
  if (typeof save === "function") save();
  if (typeof clearHeroSprCache === "function") clearHeroSprCache(k);
  if (typeof playUiSfx === "function") playUiSfx("evolve");
  return { ok: true, level: nextLv, tier: EVO_TIERS[nextLv] };
}

function grantStageMaterials(stageIdx, isBoss, diff) {
  var d = (diff || 0) + 1;
  var drops = [];
  if (isBoss) {
    addMaterial("cristal_ancestral", 2 * d);
    drops.push(["cristal_ancestral", 2 * d]);
    addMaterial("nucleo_elemental", 1);
    drops.push(["nucleo_elemental", 1]);
    if (stageIdx >= 3) {
      addMaterial("coracao_dragao", 1);
      drops.push(["coracao_dragao", 1]);
    }
    if (stageIdx >= 5 || d >= 2) {
      addMaterial("essencia_astral", 1);
      drops.push(["essencia_astral", 1]);
    }
    if (stageIdx >= 7 || d >= 3) {
      addMaterial("reliquia_eclipse", 1);
      drops.push(["reliquia_eclipse", 1]);
    }
  } else {
    addMaterial("cristal_ancestral", 3 * d);
    drops.push(["cristal_ancestral", 3 * d]);
    addMaterial("nucleo_elemental", 1 * d);
    drops.push(["nucleo_elemental", 1 * d]);
  }
  keep("mats", mats);
  return drops;
}

window.MATERIALS = MATERIALS;
window.MAT_MAP = MAT_MAP;
window.EVO_TIERS = EVO_TIERS;
window.getHeroEvoLevel = getHeroEvoLevel;
window.getEvoBonus = getEvoBonus;
window.getEvoCost = getEvoCost;
window.canEvolveHero = canEvolveHero;
window.evolveHero = evolveHero;
window.addMaterial = addMaterial;
window.grantStageMaterials = grantStageMaterials;
