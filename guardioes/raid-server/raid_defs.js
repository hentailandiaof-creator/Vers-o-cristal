// Guardiões do Cristal V16 — Definições Compartilhadas dos 3 Chefes Exclusivos de Raid Online
// Usadas pelo servidor autoritativo (Node.js/Termux) — nenhum cliente pode forjar dano ou recompensa.

const RAID_BOSSES = {
  eclipse_archon: {
    id: "eclipse_archon",
    name: "Arconte do Eclipse Profundo",
    title: "Soberana da Sexta Fenda",
    sprite: "art/v15/bosses/boss_eclipse_sovereign.webp",
    color: "#b86bff",
    baseHp: 18000,
    attackDamage: 14,
    attackIntervalMs: 3200,
    minPlayers: 2,
    recommendedPlayers: 3,
    phases: [
      { phase: 1, hpPct: 1.0, name: "Coroa da Meia-Noite", telegraph: "Orbe do Vazio — prepare ataques sincronizados!" },
      { phase: 2, hpPct: 0.66, name: "Escudo Sincronizado", telegraph: "⚠ Escudo do Eclipse! 2+ jogadores precisam atacar juntos para quebrar!" },
      { phase: 3, hpPct: 0.33, name: "Colapso Astral", telegraph: "🔥 Pulso Aniquilador! Use Supremas em sequência!" },
    ],
    exclusiveRewards: {
      skin: { id: 901, heroId: 57, name: "Nyxara — Manto do Arconte", src: "art/v15/skins/skin_519.webp", bossName: "Arconte do Eclipse Profundo" },
      weapon: { id: "wp_eclipse_scepter", name: "Cetro da Fenda Negra", stat: "+18% Dano Arcano em Raid" },
      frame: { id: "frm_eclipse", name: "Moldura Eclipse Abissal" },
      title: { id: "ttl_eclipse_slayer", name: "Quebra-Eclipse" },
      emblem: { id: "emb_eclipse", name: "Emblema da Sexta Voz" },
      materials: { ess_sombra: 6, ess_cristal: 8 },
      fragments: 60,
    },
  },
  crimson_empress: {
    id: "crimson_empress",
    name: "Imperatriz da Tempestade Carmesim",
    title: "Soberana da Fornalha Alada",
    sprite: "art/v15/bosses/boss_crimson_titan.webp",
    color: "#ff5c42",
    baseHp: 22000,
    attackDamage: 18,
    attackIntervalMs: 2900,
    minPlayers: 2,
    recommendedPlayers: 4,
    phases: [
      { phase: 1, hpPct: 1.0, name: "Tempestade de Brasas", telegraph: "Chuva Ígnea iminente — mantenha a pressão!" },
      { phase: 2, hpPct: 0.65, name: "Marca do Sacrifício", telegraph: "⚠ Marca Rubra ativa! Ataque especial interrompe o carregamento!" },
      { phase: 3, hpPct: 0.30, name: "Investida Cruzada", telegraph: "🔥 Fúria Carmesim! Dano dobrado — finalizem rápido!" },
    ],
    exclusiveRewards: {
      skin: { id: 902, heroId: 41, name: "Ignis — Imperatriz Carmesim", src: "art/v15/skins/skin_506.webp", bossName: "Imperatriz da Tempestade Carmesim" },
      weapon: { id: "wp_crimson_halberd", name: "Alabarda da Tempestade Rubra", stat: "+20% Dano Crítico" },
      frame: { id: "frm_crimson", name: "Moldura Forja Carmesim" },
      title: { id: "ttl_storm_breaker", name: "Domador da Tormenta" },
      emblem: { id: "emb_crimson", name: "Emblema da Chama Eterna" },
      materials: { ess_fogo: 8, ess_dragao: 5 },
      fragments: 75,
    },
  },
  astral_colossus: {
    id: "astral_colossus",
    name: "Colosso Astral de Íria",
    title: "Guardião Primordial das Runas",
    sprite: "art/v15/bosses/boss_devourer.webp",
    color: "#6ad8ff",
    baseHp: 26000,
    attackDamage: 20,
    attackIntervalMs: 3000,
    minPlayers: 2,
    recommendedPlayers: 4,
    phases: [
      { phase: 1, hpPct: 1.0, name: "Prisma Orbital", telegraph: "Feixes Prismáticos giram sobre a arena!" },
      { phase: 2, hpPct: 0.68, name: "Terremoto Rúnico", telegraph: "⚠ Janela de Quebra Cooperativa! Disparem Especiais e Supremas!" },
      { phase: 3, hpPct: 0.35, name: "Ressonância Cósmica", telegraph: "🔥 Sobrecarga Astral! Sincronizem o golpe final!" },
    ],
    exclusiveRewards: {
      skin: { id: 903, heroId: 55, name: "Astraios — Guardião Prismático", src: "art/v15/skins/skin_527.webp", bossName: "Colosso Astral de Íria" },
      weapon: { id: "wp_astral_lance", name: "Lança do Prisma Eterno", stat: "+22% Dano de Suprema" },
      frame: { id: "frm_astral", name: "Moldura Colosso Astral" },
      title: { id: "ttl_prism_warden", name: "Guardião do Prisma" },
      emblem: { id: "emb_astral", name: "Emblema de Íria" },
      materials: { ess_luz: 8, ess_cosmos: 6 },
      fragments: 90,
    },
  },
};

function listRaidBosses() {
  return Object.values(RAID_BOSSES);
}

function getRaidBoss(id) {
  return RAID_BOSSES[String(id || "")] || RAID_BOSSES.eclipse_archon;
}

module.exports = { RAID_BOSSES, listRaidBosses, getRaidBoss };
