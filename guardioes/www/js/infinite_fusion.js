// Guardiões do Cristal — Pira V11: Modo Infinito Exclusivo + Fusão & Criação Segura de Personagens
// NENHUM herói exclusivo do Infinito entra na roleta convencional.
// Preserva integralmente IDs 0–39 (originais), 40–51 (raciais) e 52–59 (Divinos).

var infData = load("infData", { bestWave: 0, runs: 0, bossesDefeated: 0, claimedMilestones: {}, createdHistory: [] });
var infMats = load("infMats", {
  eco_infinito: 6,
  poeira_temporal: 4,
  nucleo_vazio: 2,
  essencia_eterna: 1,
});
var fusionData = load("fusionData", { count: 0, createdIds: {}, history: [] });

var INF_MATERIALS = [
  { id: "eco_infinito", name: "Eco do Infinito", icon: "∞", color: "#6bf0e8", desc: "Obtido a cada 5 ondas no Modo Infinito." },
  { id: "poeira_temporal", name: "Poeira Temporal", icon: "⌛", color: "#ffd96b", desc: "Derrubada por sentinelas e chefes temporais (onda 10+)." },
  { id: "nucleo_vazio", name: "Núcleo do Vazio", icon: "◎", color: "#b86bff", desc: "Relíquia abissal obtida ao vencer chefes da onda 20+." },
  { id: "essencia_eterna", name: "Essência Eterna", icon: "✹", color: "#ff99e0", desc: "Concentrado supremo conquistado em marcos profundos do Infinito." },
];

var INF_MAT_MAP = {};
INF_MATERIALS.forEach(function (m) { INF_MAT_MAP[m.id] = m; });

// 6 Personagens Exclusivos do Modo Infinito (IDs 60–65)
var INFINITE_HEROES_SPEC = [
  {
    id: 60, n: "Aeternia", ty: 2, c: 260, hair: "#9fb5ff", col: "#3d66d4", lk: "1512", raceId: "dragao_astral",
    title: "Guardiã do Infinito", arch: "Infinito · Maga Temporal", origin: "Ampulheta do Ciclo Zero", rarity: "Mítica",
    s: "Corte da Ampulheta", ult: "Horizonte Eterno", infiniteExclusive: true, unlockWave: 15,
    story: "Forjada fora do tempo para vigiar o ciclo sem fim das ondas infinitas. Sua glaive cristalina corta tanto espaço quanto memória.",
    fxStyle: "hourglass_cosmic",
  },
  {
    id: 61, n: "Vespera", ty: 2, c: 275, hair: "#8842d9", col: "#2a124a", lk: "1457", raceId: "abissal",
    title: "Devoradora de Dimensões", arch: "Infinito · Maga do Vazio", origin: "Fenda entre Realidades", rarity: "Mítica",
    s: "Singularidade Púrpura", ult: "Colapso do Horizonte", infiniteExclusive: true, unlockWave: 25,
    story: "Sobreviveu ao colapso de nove mundos e agora dobra micro-portais negros ao redor das mãos para devorar exércitos inteiros.",
    fxStyle: "void_portal",
  },
  {
    id: 62, n: "Thalor", ty: 3, c: 250, hair: "#68f0e2", col: "#228b94", lk: "0542", raceId: "construto",
    title: "Sentinela do Vazio", arch: "Infinito · Controle", origin: "Bastilha das Correntes Eternas", rarity: "Lendária",
    s: "Âncora Dimensional", ult: "Prisão do Eco", infiniteExclusive: true, unlockWave: 35,
    story: "Autômato colossal de cristal líquido capaz de imobilizar hordas inteiras entre dois instantes.",
    fxStyle: "void_chain",
  },
  {
    id: 63, n: "Calypso", ty: 1, c: 245, hair: "#5ed4ff", col: "#1f78c4", lk: "3328", raceId: "elemental",
    title: "Imperatriz das Mil Ondas", arch: "Infinito · Atiradora", origin: "Mar de Espelhos Astrais", rarity: "Lendária",
    s: "Torrente Celeste", ult: "Marejada Sem Fim", infiniteExclusive: true, unlockWave: 45,
    story: "Dispara lanças de maré cósmica que atravessam múltiplos inimigos sem perder velocidade.",
    fxStyle: "astral_tide",
  },
  {
    id: 64, n: "Ouroboros", ty: 0, c: 295, hair: "#ff9b42", col: "#c4382a", lk: "2040", raceId: "draconico",
    title: "Dragão do Ciclo Eterno", arch: "Fusão Secreta · Lutadora", origin: "Fornalha do Infinito", rarity: "Mítica",
    s: "Espiral Ígnea", ult: "Renascimento da Chama", infiniteExclusive: true, secretFusion: true,
    story: "Unidade híbrida nascida da fusão entre chamas dracônicas e ecos temporais. Queima e retarda ao mesmo tempo.",
    fxStyle: "dragon_cycle",
  },
  {
    id: 65, n: "Sybilla", ty: 4, c: 240, hair: "#e8c8ff", col: "#8a48d9", lk: "2112", raceId: "espiritual",
    title: "Oráculo da Eternidade", arch: "Fusão Secreta · Suporte", origin: "Espelho das Eras", rarity: "Mítica",
    s: "Bênção do Ciclo", ult: "Aurora Sem Fim", infiniteExclusive: true, secretFusion: true,
    story: "Entidade híbrida espiritual que restaura escudos, acelera recargas e amplia o ganho de ouro em ondas profundas.",
    fxStyle: "eternal_oracle",
  },
];

// 6 Receitas Reais de Fusão & Criação (seguras, com prévia clara e confirmação explícita!)
var FUSION_RECIPES = [
  {
    id: "fuse_aeternia",
    resultId: 60,
    name: "Invocar Aeternia (Guardiã do Infinito)",
    secret: false,
    catalysts: [2, 37], // Pira + Orvélia (devem estar desbloqueadas; NÃO são apagadas!)
    costCris: 180,
    costInfMats: { eco_infinito: 4, poeira_temporal: 3 },
    costMats: { essencia_astral: 2 },
    desc: "Une a luz estelar de Pira com a relojoaria de Orvélia para despertar a Guardiã do Infinito.",
  },
  {
    id: "fuse_vespera",
    resultId: 61,
    name: "Invocar Vespera (Devoradora de Dimensões)",
    secret: false,
    catalysts: [8, 48], // Rin + Thalassa (ou desbloqueia via Infinito onda 25!)
    altCatalysts: [8, 5],
    costCris: 220,
    costInfMats: { eco_infinito: 5, nucleo_vazio: 2 },
    costMats: { reliquia_eclipse: 1 },
    desc: "Combina magia sombria e fendas dimensionais para materializar a Devoradora de Dimensões.",
  },
  {
    id: "fuse_thalor",
    resultId: 62,
    name: "Forjar Thalor (Sentinela do Vazio)",
    secret: false,
    catalysts: [9, 3], // Noa + Yuki
    costCris: 200,
    costInfMats: { eco_infinito: 4, poeira_temporal: 2 },
    costMats: { cristal_ancestral: 6 },
    desc: "Funde o escudo ancestral com gelo eterno para criar o Sentinela do Vazio.",
  },
  {
    id: "fuse_calypso",
    resultId: 63,
    name: "Forjar Calypso (Imperatriz das Mil Ondas)",
    secret: false,
    catalysts: [1, 5], // Lia + Aoi
    costCris: 210,
    costInfMats: { eco_infinito: 5, poeira_temporal: 2 },
    costMats: { nucleo_elemental: 3 },
    desc: "Combina precisão élfica e lança celeste em uma atiradora de marés astrais.",
  },
  {
    id: "fuse_ouroboros",
    resultId: 64,
    name: "Fusão Secreta: Ouroboros",
    secret: true,
    catalysts: [35, 60], // Draka + Aeternia
    costCris: 320,
    costInfMats: { eco_infinito: 8, poeira_temporal: 4, essencia_eterna: 1 },
    costMats: { coracao_dragao: 2 },
    desc: "Híbrido secreto que funde o coração de Draka com o tempo de Aeternia.",
  },
  {
    id: "fuse_sybilla",
    resultId: 65,
    name: "Fusão Secreta: Sybilla",
    secret: true,
    catalysts: [4, 61], // Hana + Vespera
    costCris: 300,
    costInfMats: { eco_infinito: 8, nucleo_vazio: 3, essencia_eterna: 1 },
    costMats: { essencia_astral: 3 },
    desc: "Híbrido secreto nascido do encontro entre os sinos de Hana e os portais de Vespera.",
  },
];

var INF_MILESTONES = [
  { wave: 5, label: "Onda 5", cris: 60, infMats: { eco_infinito: 2 } },
  { wave: 10, label: "Onda 10 (1º Chefe Infinito)", cris: 100, infMats: { eco_infinito: 3, poeira_temporal: 2 } },
  { wave: 15, label: "Onda 15 (Desperta Aeternia)", cris: 140, infMats: { eco_infinito: 4, poeira_temporal: 2 }, heroId: 60 },
  { wave: 25, label: "Onda 25 (Desperta Vespera)", cris: 200, infMats: { eco_infinito: 5, nucleo_vazio: 2 }, heroId: 61 },
  { wave: 35, label: "Onda 35 (Desperta Thalor)", cris: 260, infMats: { eco_infinito: 6, nucleo_vazio: 3, essencia_eterna: 1 }, heroId: 62 },
  { wave: 45, label: "Onda 45 (Desperta Calypso)", cris: 320, infMats: { eco_infinito: 8, essencia_eterna: 2 }, heroId: 63 },
];

var INF_BOSS_NAMES = [
  "Vigilante do Ciclo",
  "Arquiteto do Abismo Infinito",
  "Soberano do Tempo Partido",
  "Devoradora das Estrelas Frias",
];

function registerInfiniteHeroes() {
  if (typeof H === "undefined" || typeof B === "undefined") return;
  INFINITE_HEROES_SPEC.forEach(function (spec) {
    if (H[spec.id]) return;
    var b = B[spec.ty];
    // V15 Balance Fix: escala o dano pelo custo real da unidade mantendo progressão saudável
    var refCosts = [60, 80, 110, 90, 100, 80, 130];
    var refCost = refCosts[spec.ty] || 90;
    var costScale = Math.pow(spec.c / refCost, 1.06);
    var tierMult = spec.secretFusion ? 1.10 : 1.07;
    H[spec.id] = {
      id: spec.id,
      n: spec.n,
      ty: spec.ty,
      c: spec.c,
      hair: spec.hair,
      col: spec.col,
      st: 0,
      r: Math.round(b[0] * 1.16),
      d: Math.round(b[1] * costScale * tierMult),
      cd: Math.max(0.24, b[2] * 0.86),
      air: spec.ty > 0 && spec.ty < 4,
      sp: spec.ty === 2 ? 88 : 0,
      slow: spec.ty === 3,
      b: 1.48,
      w: K[spec.ty],
      s: spec.s,
      ultName: spec.ult,
      sec: 400, // exclusivo do Modo Infinito / Fusão (fora da roleta convencional!)
      raceId: spec.raceId,
      infiniteExclusive: true,
      secretFusion: !!spec.secretFusion,
      unlockWave: spec.unlockWave || 0,
      fxStyle: spec.fxStyle,
      max: 7,
    };
    DS[spec.id] = spec.story;
    LK[spec.id] = spec.lk;
    origins[spec.id] = spec.story;
    NMS[spec.id] = spec.s;
    if (typeof HERO_RACE_MAP !== "undefined") HERO_RACE_MAP[spec.id] = spec.raceId;
    if (typeof HERO_LORE !== "undefined") {
      HERO_LORE[spec.id] = {
        id: spec.id,
        title: spec.title,
        arch: spec.arch,
        origin: spec.origin,
        rarity: spec.rarity,
        persona: spec.secretFusion
          ? "Entidade híbrida criada apenas pela Fusão Secreta do Modo Infinito."
          : "Guardiã exclusiva obtida por marcos do Modo Infinito ou Fusão.",
        story: spec.story,
        goal: "Romper o ciclo eterno e proteger o núcleo do Cristal.",
        fear: "Que o tempo congele sobre Íria para sempre.",
        crystal: "Canaliza energia do próprio horizonte infinito.",
        secret: spec.secretFusion
          ? "Disponível apenas através de Fusão Secreta no Modo Infinito."
          : "Alcance a Onda " + spec.unlockWave + " no Infinito ou execute sua receita de Fusão.",
        rels: [[2, "Ressonância", "Pira percebe o eco temporal ao redor dela."], [52, "Equilíbrio", "Aurelia reconhece seu poder acima das eras."]],
        gear: {
          name: "Relíquia de " + spec.n,
          slot: spec.ty === 0 ? "Lâmina" : spec.ty === 1 ? "Arco" : "Cajado",
          rarity: spec.rarity,
          stat: "+36% Dano · +22% Suprema",
          desc: "Forjada com fragmentos temporais do Modo Infinito.",
        },
      };
    }
  });
}

function addInfMaterial(id, qty) {
  if (!INF_MAT_MAP[id] || !qty) return;
  infMats[id] = Math.max(0, (infMats[id] || 0) + qty);
  keep("infMats", infMats);
}

function recordInfiniteProgress(wave, isBoss) {
  if (wave > (infData.bestWave || 0)) {
    infData.bestWave = wave;
    best = Math.max(best || 0, wave);
  }
  if (isBoss) {
    infData.bossesDefeated = (infData.bossesDefeated || 0) + 1;
    addInfMaterial("poeira_temporal", 2);
    if (wave >= 20) addInfMaterial("nucleo_vazio", 2);
    if (wave >= 30) addInfMaterial("essencia_eterna", 1);
  }
  if (wave > 0 && wave % 5 === 0) {
    addInfMaterial("eco_infinito", 2 + Math.floor(wave / 15));
  }
  keep("infData", infData);
}

function canClaimMilestone(ms) {
  if (infData.claimedMilestones[ms.wave]) return false;
  return Math.max(infData.bestWave || 0, best || 0) >= ms.wave;
}

function claimInfiniteMilestone(wave) {
  var ms = INF_MILESTONES.find(function (m) { return m.wave === wave; });
  if (!ms || !canClaimMilestone(ms)) return { ok: false, reason: "Marco indisponível" };
  infData.claimedMilestones[wave] = 1;
  cris += ms.cris || 0;
  Object.keys(ms.infMats || {}).forEach(function (mid) {
    addInfMaterial(mid, ms.infMats[mid]);
  });
  var msg = "+" + ms.cris + " Fragmentos";
  if (ms.heroId && H[ms.heroId] && !found[H[ms.heroId].n]) {
    found[H[ms.heroId].n] = 1;
    msg += " · ★ Nova Guardiã: " + H[ms.heroId].n + "!";
  }
  keep("infData", infData);
  keep("found", found);
  save();
  if (typeof playUiSfx === "function") playUiSfx("reward");
  return { ok: true, msg: msg };
}

function checkFusionRecipe(recipe) {
  if (!recipe) return { ok: false, reason: "Receita inválida" };
  var resHero = H[recipe.resultId];
  if (resHero && found[resHero.n]) return { ok: false, reason: "Personagem já obtida" };
  var cats = recipe.catalysts || [];
  var catsOk = cats.every(function (cid) { return H[cid] && !locked(H[cid]); });
  if (!catsOk && recipe.altCatalysts) {
    catsOk = recipe.altCatalysts.every(function (cid) { return H[cid] && !locked(H[cid]); });
    if (catsOk) cats = recipe.altCatalysts;
  }
  if (!catsOk) return { ok: false, reason: "Desbloqueie as guardiãs catalisadoras" };
  if (cris < (recipe.costCris || 0)) return { ok: false, reason: "Fragmentos insuficientes" };
  for (var mid in (recipe.costInfMats || {})) {
    if ((infMats[mid] || 0) < recipe.costInfMats[mid]) {
      return { ok: false, reason: "Faltam " + INF_MAT_MAP[mid].name };
    }
  }
  for (var mm in (recipe.costMats || {})) {
    if ((mats[mm] || 0) < recipe.costMats[mm]) {
      return { ok: false, reason: "Faltam " + (MAT_MAP[mm] ? MAT_MAP[mm].name : mm) };
    }
  }
  return { ok: true, catalystsUsed: cats, reason: "" };
}

// Execução transacional segura: só consome recursos se TODAS as validações passarem!
function executeFusionRecipe(recipeId) {
  var recipe = FUSION_RECIPES.find(function (r) { return r.id === recipeId; });
  var check = checkFusionRecipe(recipe);
  if (!check.ok) return check;
  var resHero = H[recipe.resultId];
  if (!resHero) return { ok: false, reason: "Unidade destino indisponível" };

  // Dedução atômica após validação completa
  cris -= recipe.costCris || 0;
  Object.keys(recipe.costInfMats || {}).forEach(function (mid) {
    infMats[mid] = Math.max(0, (infMats[mid] || 0) - recipe.costInfMats[mid]);
  });
  Object.keys(recipe.costMats || {}).forEach(function (mm) {
    mats[mm] = Math.max(0, (mats[mm] || 0) - recipe.costMats[mm]);
  });

  // Registra como unidade REAL permanente (catalisadoras são preservadas!)
  found[resHero.n] = 1;
  fusionData.count = (fusionData.count || 0) + 1;
  fusionData.createdIds[resHero.id] = 1;
  fusionData.history = (fusionData.history || []).concat([{
    id: recipe.id,
    resultId: resHero.id,
    name: resHero.n,
    ts: Date.now(),
  }]).slice(-25);

  keep("infMats", infMats);
  keep("mats", mats);
  keep("found", found);
  keep("fusionData", fusionData);
  save();
  if (typeof clearHeroSprCache === "function") clearHeroSprCache(resHero.id);
  if (typeof playUiSfx === "function") playUiSfx("fusion");
  return { ok: true, hero: resHero };
}

function getInfiniteHeroes() {
  return (typeof H !== "undefined" ? H : []).filter(function (h) { return h && h.infiniteExclusive; });
}

registerInfiniteHeroes();

// Encadeia locked() para incluir IDs 60–65 (sec === 400) preservando 0–59!
var prevLockedFn = window.locked;
window.locked = function (a) {
  if (!a) return true;
  if (a.sec === 400 && a.infiniteExclusive) {
    if (found[a.n] || (fusionData.createdIds && fusionData.createdIds[a.id])) return false;
    if (!a.secretFusion && a.unlockWave && Math.max(infData.bestWave || 0, best || 0) >= a.unlockWave) return false;
    return true;
  }
  return prevLockedFn ? prevLockedFn(a) : false;
};

var prevUnlockTextFn = window.unlockText;
window.unlockText = function (a) {
  if (a && a.infiniteExclusive) {
    if (a.secretFusion) return "Fusão Secreta no Modo Infinito";
    return "Onda " + a.unlockWave + " no Modo Infinito ou Fusão";
  }
  return prevUnlockTextFn ? prevUnlockTextFn(a) : "Campanha";
};

window.INFINITE_HEROES_SPEC = INFINITE_HEROES_SPEC;
window.INF_MATERIALS = INF_MATERIALS;
window.INF_MAT_MAP = INF_MAT_MAP;
window.FUSION_RECIPES = FUSION_RECIPES;
window.INF_MILESTONES = INF_MILESTONES;
window.INF_BOSS_NAMES = INF_BOSS_NAMES;
window.infData = infData;
window.infMats = infMats;
window.fusionData = fusionData;
window.addInfMaterial = addInfMaterial;
window.recordInfiniteProgress = recordInfiniteProgress;
window.canClaimMilestone = canClaimMilestone;
window.claimInfiniteMilestone = claimInfiniteMilestone;
window.checkFusionRecipe = checkFusionRecipe;
window.executeFusionRecipe = executeFusionRecipe;
window.getInfiniteHeroes = getInfiniteHeroes;
