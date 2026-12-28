// Guardiões do Cristal — Pira V10: Sistema de Raids 100% Offline com Chefes Multi-Fase
var RAIDS = [
  {
    id: "elemental",
    name: "Raid Elemental",
    bossName: "Titã da Tormenta",
    icon: "❋",
    mapIdx: 2,
    waves: 3,
    hpBase: 4200,
    color: "#4ed4ff",
    aura: "#9ee8ff",
    desc: "Domine gelo, raio e chamas contra o Titã que altera suas fases elementais.",
    rewards: { cris: 120, ore: 20, mats: { nucleo_elemental: 3, cristal_ancestral: 6 }, divFrags: [56, 4] },
    unlockSkinId: 405,
    heroUnlock: 47,
  },
  {
    id: "ancestral",
    name: "Raid Ancestral",
    bossName: "Colosso do Primeiro Selo",
    icon: "◆",
    mapIdx: 8,
    waves: 3,
    hpBase: 5600,
    color: "#ffd05a",
    aura: "#ffeaa8",
    desc: "Um guardião de pedra rúnica que ergue barreiras físicas e invoca ecos antigos.",
    rewards: { cris: 150, ore: 25, mats: { cristal_ancestral: 10, reliquia_eclipse: 1 }, divFrags: [53, 5] },
    unlockSkinId: 406,
    heroUnlock: 44,
  },
  {
    id: "draconica",
    name: "Raid Dracônica",
    bossName: "Bahamut de Cinza",
    icon: "◈",
    mapIdx: 3,
    waves: 3,
    hpBase: 7200,
    color: "#ff6b42",
    aura: "#ffb86c",
    desc: "Dragão ancião de três fúrias: chamas, escamas blindadas e rugido estonteante.",
    rewards: { cris: 180, ore: 30, mats: { coracao_dragao: 3, essencia_astral: 2 }, divFrags: [51, 5] },
    unlockSkinId: 407,
    heroUnlock: 51,
  },
  {
    id: "abissal",
    name: "Raid Abissal",
    bossName: "Leviatã do Vazio",
    icon: "◐",
    mapIdx: 4,
    waves: 4,
    hpBase: 8600,
    color: "#9a4dff",
    aura: "#e09cff",
    desc: "Criatura das profundezas sombrias que alterna invisibilidade, escudo e enxames.",
    rewards: { cris: 210, ore: 35, mats: { reliquia_eclipse: 3, frag_dimensional: 1 }, divFrags: [57, 5] },
    unlockSkinId: 408,
    heroUnlock: 48,
  },
  {
    id: "celestial",
    name: "Raid Celestial",
    bossName: "Serafim da Ruptura",
    icon: "✦",
    mapIdx: 9,
    waves: 4,
    hpBase: 10200,
    color: "#ffe478",
    aura: "#ffffff",
    desc: "Anjo de seis asas corrompido pela dúvida; exige velocidade e reação elemental.",
    rewards: { cris: 240, ore: 40, mats: { essencia_astral: 4, nucleo_divino: 1 }, divFrags: [52, 6] },
    unlockSkinId: 409,
    heroUnlock: 50,
  },
  {
    id: "dimensional",
    name: "Raid Dimensional",
    bossName: "Arquiteto das Fendas",
    icon: "⬡",
    mapIdx: 10,
    waves: 4,
    hpBase: 12000,
    color: "#7c8cff",
    aura: "#b8f4ff",
    desc: "Distorce o tempo e acelera ondas inteiras enquanto teletransporta lacaios.",
    rewards: { cris: 280, ore: 50, mats: { frag_dimensional: 3, nucleo_divino: 1 }, divFrags: [54, 6] },
    unlockSkinId: 410,
    heroUnlock: null,
  },
  {
    id: "divina",
    name: "Raid Divina",
    bossName: "Soberano da Coroa Partida",
    icon: "✺",
    mapIdx: 5,
    waves: 5,
    hpBase: 16500,
    color: "#ff66cc",
    aura: "#ffd96b",
    desc: "O desafio supremo offline: três fases cósmicas valendo Núcleos e Fragmentos Divinos.",
    rewards: { cris: 400, ore: 75, mats: { nucleo_divino: 3, frag_dimensional: 3, reliquia_eclipse: 2 }, divFrags: [58, 8] },
    unlockSkinId: 412,
    heroUnlock: null,
  },
];

var RAID_DIFFS = [
  { name: "Normal", hpMult: 1, rewMult: 1 },
  { name: "Heróica", hpMult: 1.85, rewMult: 1.6 },
  { name: "Suprema", hpMult: 3.1, rewMult: 2.4 },
];

var raidData = load("raidData", { wins: {}, bestTime: {}, bestDmg: {}, history: [], unlockedDiff: {} });

function getRaidById(id) {
  return RAIDS.find(function (r) { return r.id === id; }) || RAIDS[0];
}

function getRaidUnlockedDiff(raidId) {
  return Math.min(2, raidData.unlockedDiff[raidId] || 0);
}

function startRaid(raidId, diffIdx) {
  var r = getRaidById(raidId);
  var d = Math.max(0, Math.min(getRaidUnlockedDiff(raidId), diffIdx || 0));
  L = r.mapIdx;
  if (typeof Pira3D !== "undefined" && Pira3D.setActive) Pira3D.setActive(false);
  M.style.display = "none";
  reset();
  W = r.waves;
  S.gold = 480 + d * 140;
  S.hp = 20;
  S.raid = { id: r.id, diff: d, tStart: 0, phase: 1, totalDmg: 0, def: r };
  S.say = { t: 4.5, a: r.name + " · " + RAID_DIFFS[d].name, b: "Chefe: " + r.bossName + " (3 fases) — Offline!" };
  if (typeof setMusicTheme === "function") setMusicTheme("raid", true);
  // Spawn immediate first vanguard so battle feels lively right away
  next();
  // Guarantee boss spawns on final wave or early preview on wave 1 for short raids
  if (typeof ui === "function") ui();
}

function spawnRaidBoss(raidState) {
  var r = raidState.def;
  var diff = RAID_DIFFS[raidState.diff || 0];
  var e = spawn(2, 3);
  e.raidBoss = true;
  e.raidId = r.id;
  e.raidName = r.bossName;
  e.raidColor = r.color;
  e.raidAura = r.aura;
  e.max = e.hp = Math.round(r.hpBase * diff.hpMult);
  e.v = 20 + raidState.diff * 4;
  e.rad = 28;
  e.phase = 1;
  e.shield = false;
  e.gold = 250;
  e.arrival = S.t;
  S.say = { t: 4, a: "⚠ " + r.bossName, b: "Fase 1 — Desperte as Supremas das Guardiãs!" };
  if (typeof playUiSfx === "function") playUiSfx("explosion");
  return e;
}

function updateRaidBossPhase(e) {
  if (!e || !e.raidBoss || !S || !S.raid) return;
  var ratio = e.hp / e.max;
  var newPhase = ratio <= 0.30 ? 3 : ratio <= 0.65 ? 2 : 1;
  if (newPhase !== e.phase) {
    e.phase = newPhase;
    S.raid.phase = newPhase;
    if (newPhase === 2) {
      e.v *= 1.25;
      e.shield = true;
      setTimeout(function () { if (e && e.hp > 0) e.shield = false; }, 2200);
      S.say = { t: 3.5, a: "Fase 2: " + e.raidName, b: "Fúria elevada! Escudo temporário e velocidade +25%!" };
      burst(e.x, e.y, e.raidColor || "#ff80ff", 28);
      // Spawn 2 minions on phase 2
      for (var i = 0; i < 2; i++) {
        var m = spawn(1);
        m.x = e.x - 16 - i * 16;
        m.y = e.y;
        m.i = e.i;
        m.d = Math.max(0, e.d - 16 - i * 16);
      }
    } else if (newPhase === 3) {
      e.v *= 1.2;
      S.shake = 0.5;
      S.say = { t: 3.5, a: "Fase Final: " + e.raidName, b: "Poder máximo! Derrube o chefe antes do Cristal cair!" };
      burst(e.x, e.y, "#ffd96b", 36);
      S.T.forEach(function (h) { h.stun = Math.max(h.stun || 0, 1.0); h._hurtFx = S.t; });
    }
    if (typeof playUiSfx === "function") playUiSfx("raid_phase");
  }
}

function completeRaidVictory() {
  if (!S || !S.raid) return { summary: "" };
  var r = S.raid.def;
  var d = S.raid.diff || 0;
  var mult = RAID_DIFFS[d].rewMult;
  var gainedCris = Math.round(r.rewards.cris * mult);
  var gainedOre = Math.round(r.rewards.ore * mult);
  cris += gainedCris;
  ore += gainedOre;
  var lines = ["+" + gainedCris + " Fragmentos", "+" + gainedOre + " Minério"];

  if (typeof addMaterial === "function" && r.rewards.mats) {
    Object.keys(r.rewards.mats).forEach(function (mid) {
      var q = Math.max(1, Math.round(r.rewards.mats[mid] * mult));
      addMaterial(mid, q);
      lines.push("+" + q + " " + (MAT_MAP[mid] ? MAT_MAP[mid].name : mid));
    });
  }

  // Divine fragments (guaranteed!)
  if (typeof addDivineFrags === "function" && r.rewards.divFrags) {
    var dfId = r.rewards.divFrags[0];
    var dfQty = Math.max(1, Math.round(r.rewards.divFrags[1] * mult));
    var unlockMsg = addDivineFrags(dfId, dfQty);
    lines.push("+" + dfQty + " Frag. Divinos (" + (H[dfId] ? H[dfId].n : "#" + dfId) + ")");
    if (unlockMsg) lines.push("✦ " + unlockMsg);
  }
  // Extra random Divine fragment for Astraios / Mortis on Divina
  if (r.id === "divina" && typeof addDivineFrags === "function") {
    addDivineFrags(55, 4);
    addDivineFrags(59, 4);
    lines.push("+4 Frag. Astraios · +4 Frag. Mortis");
  }

  // Guaranteed Hero Unlock tied to raid
  if (r.heroUnlock != null && H[r.heroUnlock] && !found[H[r.heroUnlock].n]) {
    found[H[r.heroUnlock].n] = 1;
    lines.push("★ Nova Guardiã: " + H[r.heroUnlock].n + "!");
  }

  // Rare Relic Gear Drop
  bag.push({
    t: Math.floor(Math.random() * 3),
    ty: Math.floor(Math.random() * 7),
    rk: d >= 2 ? 4 : d >= 1 ? 3 : 2,
    lv: d,
    name: "Relíquia " + r.name.replace("Raid ", ""),
  });
  lines.push("+1 Relíquia de Raid");

  // Record history & unlock next difficulty
  var elapsed = Math.max(1, Math.round(S.t || 1));
  raidData.wins[r.id] = (raidData.wins[r.id] || 0) + 1;
  if (!raidData.bestTime[r.id] || elapsed < raidData.bestTime[r.id]) raidData.bestTime[r.id] = elapsed;
  if ((raidData.unlockedDiff[r.id] || 0) <= d && d < 2) {
    raidData.unlockedDiff[r.id] = d + 1;
    lines.push("Nova dificuldade liberada: " + RAID_DIFFS[d + 1].name);
  }
  raidData.history = (raidData.history || []).concat([{
    id: r.id,
    name: r.name,
    diff: RAID_DIFFS[d].name,
    time: elapsed,
    ts: Date.now(),
  }]).slice(-25);
  keep("raidData", raidData);

  if (typeof checkSecretSkinTriggers === "function") {
    var skinMsg = checkSecretSkinTriggers("raid", r.id, d);
    if (skinMsg) lines.push(skinMsg);
  }

  save();
  return { summary: lines.join("<br>") };
}

window.RAIDS = RAIDS;
window.RAID_DIFFS = RAID_DIFFS;
window.startRaid = startRaid;
window.spawnRaidBoss = spawnRaidBoss;
window.updateRaidBossPhase = updateRaidBossPhase;
window.completeRaidVictory = completeRaidVictory;
window.getRaidUnlockedDiff = getRaidUnlockedDiff;
