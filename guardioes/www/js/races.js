// Guardiões do Cristal — Pira V10: Sistema de 12 Raças Jogáveis + Passivas Reais de Combate
var RACES = [
  {
    id: "celestial",
    name: "Celestiais",
    icon: "✦",
    color: "#ffd96b",
    accent: "#fff4c2",
    origin: "Cidadela do Alvorecer",
    lore: "Seres nascidos de fragmentos estelares puros que juraram vigiar os selos superiores de Íria.",
    traits: "Asas luminosas, olhos âmbar e runas douradas que flutuam sobre os ombros.",
    affinity: "Forte contra Trevas e Abissais · Vulnerável ao Vazio Corrompido",
    passiveName: "Luz Benevolente",
    passiveDesc: "+8% de dano base e +10% de recarga de Suprema.",
    synergyDesc: "2+ Celestiais em campo: +1 escudo (Ward) ao iniciar cada onda.",
    mods: { dmg: 0.08, cd: 0, range: 0, crit: 0, ult: 0.1, gold: 0, slow: 0 },
  },
  {
    id: "draconico",
    name: "Dracônicos",
    icon: "◈",
    color: "#ff6b42",
    accent: "#ffbf75",
    origin: "Cratera de Cinza Antiga",
    lore: "Descendentes dos antigos dragões guardiões, carregam chamas vivas no sangue e escamas indestrutíveis.",
    traits: "Chifres escarlates, aura térmica e olhar dourado intenso.",
    affinity: "Forte contra Natureza e Gelo · Resiste a queimaduras",
    passiveName: "Fúria de Escamas",
    passiveDesc: "+12% de dano contra chefes e +6% de dano geral.",
    synergyDesc: "2+ Dracônicos em campo: ataques aplicam brasa extra (+10% dano em área).",
    mods: { dmg: 0.06, bossDmg: 0.12, cd: 0, range: 0, crit: 0.04, ult: 0 },
  },
  {
    id: "vampirico",
    name: "Vampíricos",
    icon: "❖",
    color: "#e6396b",
    accent: "#ff8ab0",
    origin: "Corte do Luar Carmesim",
    lore: "Nobres imortais que trocaram o dia pelo pacto do eclipse, lutando para proteger o cristal da ruína total.",
    traits: "Palidez lunar, presas sutis, mantos rubros e olhos de rubi.",
    affinity: "Forte contra Feras e Espirituais · Sobressai à noite",
    passiveName: "Sede de Batalha",
    passiveDesc: "+6% de velocidade de ataque e +8% de chance de crítico.",
    synergyDesc: "2+ Vampíricos em campo: a cada 25 abates restaura +1 de vida do Cristal (máx. 20).",
    mods: { dmg: 0.04, cd: 0.06, range: 0, crit: 0.08, ult: 0 },
  },
  {
    id: "espiritual",
    name: "Espirituais",
    icon: "❂",
    color: "#7be8ff",
    accent: "#d6faff",
    origin: "Templo das Águas Quietais",
    lore: "Oráculos e ecos conscientes que caminham entre o plano físico e as memórias guardadas no Cristal.",
    traits: "Fitas translúcidas, caudas espectrais e sinos de cristal flutuantes.",
    affinity: "Forte contra Demônios · Imunes a medo espiritual",
    passiveName: "Sintonia Serena",
    passiveDesc: "+8% de alcance e +12% de recarga de Suprema.",
    synergyDesc: "2+ Espirituais em campo: +10% de EXP automática ao fim de cada onda.",
    mods: { dmg: 0.02, cd: 0, range: 0.08, crit: 0, ult: 0.12 },
  },
  {
    id: "demonio",
    name: "Demônios Ancestrais",
    icon: "⟁",
    color: "#b44aff",
    accent: "#f08cff",
    origin: "Bastilha do Véu Sombrio",
    lore: "Antigos senhores das cinzas que romperam com a Corrupção para lutar pela própria soberania.",
    traits: "Chifres curvos ornamentados, olhos incandescentes e selos violetas.",
    affinity: "Forte contra Celestiais e Construtos · Alto impacto bruto",
    passiveName: "Pacto Rubro",
    passiveDesc: "+14% de dano bruto em ataques básicos e especiais.",
    synergyDesc: "2+ Demônios Ancestrais em campo: +12% de dano contra alvos com menos de 40% de HP.",
    mods: { dmg: 0.14, cd: 0, range: 0, crit: 0, ult: 0 },
  },
  {
    id: "elemental",
    name: "Elementais",
    icon: "❋",
    color: "#4ed4ff",
    accent: "#b5f4ff",
    origin: "Fendas da Aurora",
    lore: "Personificações vivas do fogo, água, vento e gelo moldadas pelas grandes tempestades de Íria.",
    traits: "Pontas de cabelo incandescentes, anéis elementais e gemas pulsantes.",
    affinity: "Reações elementais amplificadas (+15% extra)",
    passiveName: "Ressonância Elemental",
    passiveDesc: "+6% de dano e +5% de alcance.",
    synergyDesc: "2+ Elementais em campo: +15% no dano das reações elementais.",
    mods: { dmg: 0.06, cd: 0, range: 0.05, crit: 0, ult: 0 },
  },
  {
    id: "fada",
    name: "Fadas Arcanas",
    icon: "✿",
    color: "#8fff8c",
    accent: "#d6ffd4",
    origin: "Corte das Raízes Vivas",
    lore: "Guardiãs élficas e feéricas ligadas às árvores primordiais e ao pulsar mágico do solo.",
    traits: "Orelhas alongadas, asas de luz vegetal e ornamentos botânicos.",
    affinity: "Forte contra Água e Abissais · Regeneração natural",
    passiveName: "Sopro da Clareira",
    passiveDesc: "+8% de velocidade de ataque e +10% de ouro gerado.",
    synergyDesc: "2+ Fadas Arcanas em campo: +20 de ouro bônus ao vencer cada onda.",
    mods: { dmg: 0.02, cd: 0.08, range: 0.03, crit: 0, ult: 0, gold: 0.1 },
  },
  {
    id: "construto",
    name: "Construtos Mágicos",
    icon: "⬡",
    color: "#f2c15a",
    accent: "#fff0bf",
    origin: "Oficina do Tempo",
    lore: "Autômatos arcanos e relojoarias conscientes forjados para guardar portais durante séculos.",
    traits: "Engrenagens douradas, núcleos de cristal expostos e placas rúnicas.",
    affinity: "Forte contra Veneno · Precisão cirúrgica",
    passiveName: "Engrenagem Precisa",
    passiveDesc: "+10% de alcance e +5% de chance de crítico.",
    synergyDesc: "2+ Construtos em campo: -10% de recarga nos especiais.",
    mods: { dmg: 0.03, cd: 0.04, range: 0.1, crit: 0.05, ult: 0 },
  },
  {
    id: "abissal",
    name: "Abissais",
    icon: "◐",
    color: "#7c5cff",
    accent: "#d2b8ff",
    origin: "Fosso da Lua Negra",
    lore: "Sobreviventes das profundezas dimensionais que aprenderam a dobrar as sombras a seu favor.",
    traits: "Halo de eclipse, tecidos noturnos e brilho ametista profundo.",
    affinity: "Forte contra Luz · Enfraquece armaduras inimigas",
    passiveName: "Véu do Eclipse",
    passiveDesc: "+9% de dano e lentidão sutil nos golpes (0.6s).",
    synergyDesc: "2+ Abissais em campo: ataques ignoram +4 pontos de armadura.",
    mods: { dmg: 0.09, cd: 0, range: 0, crit: 0.03, ult: 0, armorPen: 4 },
  },
  {
    id: "fera",
    name: "Feras Místicas",
    icon: "✧",
    color: "#ffaa4c",
    accent: "#ffe0b2",
    origin: "Ponte de Íria & Estepes",
    lore: "Guerreiras felinas, kitsune e sentinelas bestiais de reflexos prodigiosos e coragem indomável.",
    traits: "Orelhas e caudas expressivas, garras rúnicas e agilidade acrobática.",
    affinity: "Forte contra Arqueiros e inimigos rápidos",
    passiveName: "Instinto Ágil",
    passiveDesc: "+10% de velocidade de ataque e +6% de crítico.",
    synergyDesc: "2+ Feras Místicas em campo: +8% de dano extra contra inimigos velozes.",
    mods: { dmg: 0.03, cd: 0.1, range: 0, crit: 0.06, ult: 0 },
  },
  {
    id: "anjo_caido",
    name: "Anjos Caídos",
    icon: "☽",
    color: "#c88aff",
    accent: "#f5d6ff",
    origin: "Torre do Crepúsculo",
    lore: "Almas aladas que renunciaram ao dogma celeste para defender livremente os mortais de Íria.",
    traits: "Plumas negras e prateadas, auréolas partidas e lanças crepusculares.",
    affinity: "Equilíbrio entre Luz e Trevas · Dano crescente em combate",
    passiveName: "Asas Partidas",
    passiveDesc: "+10% de dano e +8% de velocidade de ataque.",
    synergyDesc: "2+ Anjos Caídos em campo: +15% de recarga de Suprema após usar especial.",
    mods: { dmg: 0.1, cd: 0.08, range: 0, crit: 0.04, ult: 0.06 },
  },
  {
    id: "dragao_astral",
    name: "Dragões Astrais",
    icon: "✺",
    color: "#99d4ff",
    accent: "#e2b8ff",
    origin: "Mar de Constelações",
    lore: "Entidades cósmicas cuja respiração acende constelações e dobra a gravidade em torno do Cristal.",
    traits: "Escamas estreladas, halos orbitais e caudas de nebulosa.",
    affinity: "Supremacia cósmica · Altíssimo dano em chefes e raids",
    passiveName: "Sopro Estelar",
    passiveDesc: "+10% de dano, +8% de alcance e +15% contra chefes de Raid.",
    synergyDesc: "2+ Dragões Astrais em campo: +20% de recarga de Suprema para todo o time.",
    mods: { dmg: 0.1, bossDmg: 0.15, cd: 0.04, range: 0.08, crit: 0.06, ult: 0.15 },
  },
];

var RACE_MAP = {};
RACES.forEach(function (r) { RACE_MAP[r.id] = r; });

// Mapeamento coerente dos 40 heróis originais (IDs 0–39 intactos!)
var HERO_RACE_MAP = {
  0: "fera",          // Ren (Neko espadachim)
  1: "fada",          // Lia (Elfa arqueira)
  2: "fada",          // Pira (Elfa forjadora de estrelas)
  3: "elemental",     // Yuki (Gelo)
  4: "espiritual",    // Hana (Sinos de vidro)
  5: "celestial",     // Aoi (Lanceira do norte)
  6: "fera",          // Mika (Pistoleira neko)
  7: "espiritual",    // Suzu (Oráculo kitsune)
  8: "abissal",       // Rin (Grimório sombrio)
  9: "construto",     // Noa (Escudeira ancestral)
  10: "espiritual",   // Emi (Invocadora)
  11: "demonio",      // Kira (Caçadora de chifres)
  12: "elemental",    // Sora (Vento)
  13: "construto",    // Juno (Golens de argila)
  14: "fera",         // Tomo
  15: "elemental",    // Vivi
  16: "elemental",    // Nami
  17: "celestial",    // Aurora
  18: "anjo_caido",   // Umbra
  19: "celestial",    // Celeste
  20: "fada",         // Midas
  21: "vampirico",    // Mira
  22: "construto",    // Noell
  23: "espiritual",   // Lyra
  24: "celestial",    // Elena
  25: "anjo_caido",   // Sigrid
  26: "dragao_astral",// Astraea
  27: "elemental",    // Vera
  28: "fada",         // Sylva
  29: "espiritual",   // Iris
  30: "fada",         // Dalia
  31: "demonio",      // Lilith
  32: "vampirico",    // Ossos
  33: "abissal",      // Eco
  34: "fera",         // Mimi
  35: "draconico",    // Draka
  36: "elemental",    // Nélion
  37: "construto",    // Orvélia
  38: "espiritual",   // Seluneia
  39: "abissal",      // Tavren
};

var raceXp = load("raceXp", {});

function getHeroRaceId(k) {
  if (typeof H !== "undefined" && H[k] && H[k].raceId) return H[k].raceId;
  return HERO_RACE_MAP[k] || RACES[k % RACES.length].id;
}

function getHeroRace(k) {
  return RACE_MAP[getHeroRaceId(k)] || RACES[0];
}

function getRaceLevel(raceId) {
  var xpVal = raceXp[raceId] || 0;
  return Math.min(10, 1 + Math.floor(Math.sqrt(xpVal / 60)));
}

function addRaceXp(raceId, amount) {
  if (!raceId || !amount) return;
  raceXp[raceId] = (raceXp[raceId] || 0) + amount;
  keep("raceXp", raceXp);
}

function getRaceBonus(k) {
  var r = getHeroRace(k);
  var rLv = getRaceLevel(r.id);
  var lvMult = 1 + (rLv - 1) * 0.08;
  var m = r.mods || {};
  return {
    dmg: (m.dmg || 0) * lvMult,
    bossDmg: (m.bossDmg || 0) * lvMult,
    cd: (m.cd || 0) * lvMult,
    range: (m.range || 0) * lvMult,
    crit: m.crit || 0,
    ult: (m.ult || 0) * lvMult,
    gold: (m.gold || 0) * lvMult,
    armorPen: m.armorPen || 0,
  };
}

function countRaceInField(raceId) {
  if (typeof S === "undefined" || !S || !S.T) return 0;
  var n = 0;
  for (var i = 0; i < S.T.length; i++) {
    var h = S.T[i];
    if (!h.clone && getHeroRaceId(h.k) === raceId) n++;
  }
  return n;
}

function activeRaceSynergies() {
  var counts = {};
  if (typeof S === "undefined" || !S || !S.T) return [];
  S.T.forEach(function (h) {
    if (h.clone) return;
    var rid = getHeroRaceId(h.k);
    counts[rid] = (counts[rid] || 0) + 1;
  });
  return Object.keys(counts)
    .filter(function (rid) { return counts[rid] >= 2; })
    .map(function (rid) { return { race: RACE_MAP[rid], count: counts[rid] }; });
}

window.RACES = RACES;
window.RACE_MAP = RACE_MAP;
window.getHeroRace = getHeroRace;
window.getHeroRaceId = getHeroRaceId;
window.getRaceLevel = getRaceLevel;
window.getRaceBonus = getRaceBonus;
window.addRaceXp = addRaceXp;
window.countRaceInField = countRaceInField;
window.activeRaceSynergies = activeRaceSynergies;
