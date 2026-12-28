// Guardiões do Cristal — Pira V13: Manifesto Oficial de Artes, Skins e Regra Anti-Repetição de Temas
// Registra com honestidade técnica o estado real de todos os 66 heróis e de todas as 23 skins catalogadas.
(function () {
  var BESPOKE_HERO_IDS = [
    0, 1, 2, 3, 4, 5, 8, 9, 35, 37,
    40, 41, 42, 43, 44, 45,
    52, 53, 54, 55, 56, 57, 58, 59,
    60, 61, 62, 63, 64, 65
  ];

  var PENDING_HERO_IDS = [
    6, 7, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25,
    26, 27, 28, 29, 30, 31, 32, 33, 34, 36, 38, 39,
    46, 47, 48, 49, 50, 51
  ];

  // Registro estrito de temas por heroína (nenhuma nova skin pode repetir tema já existente na mesma personagem)
  var SKIN_MANIFEST = [
    { id: 201, heroId: 0, hero: "Ren", name: "Valquíria do Eclipse Solar", theme: "Guerreira / Eclipse", file: "art/ren_secret_201.webp", portrait: "art/processed/ren_secret_201_port512.webp", status: "integrada_v10", note: "Batalha + Galeria + Roleta 0.5%" },
    { id: 402, heroId: 0, hero: "Ren", name: "Ren Colegial de Íria", theme: "Academia Mágica / Colegial", file: "art/ren_academy_402.webp", portrait: "art/processed/ren_academy_402_port512.webp", status: "integrada_v13", note: "Novo tema sem repetição (VFX academy_duel)" },
    { id: 202, heroId: 35, hero: "Draka", name: "Imperatriz Dracônica Astral", theme: "Fantasia Imperial / Astral", file: "art/draka_secret_202.webp", portrait: "art/processed/draka_secret_202_port512.webp", status: "integrada_v10", note: "Batalha + Galeria + Roleta 0.5%" },
    { id: 407, heroId: 35, hero: "Draka", name: "Draka Escama de Cinza", theme: "Racial / Vulcânica", file: null, portrait: null, status: "pendente", note: "Conceito distinto de Astral" },
    { id: 203, heroId: 5, hero: "Aoi", name: "Dama Real do Luar Carmesim", theme: "Baile / Elegante Lunar", file: "art/aoi_secret_203.webp", portrait: "art/processed/aoi_secret_203_port512.webp", status: "integrada_v10", note: "Batalha + Galeria + Roleta 0.5%" },
    { id: 405, heroId: 5, hero: "Aoi", name: "Aoi Tempestade de Verão", theme: "Verão / Litoral", file: null, portrait: null, status: "pendente", note: "Conceito distinto de Baile" },
    { id: 301, heroId: 3, hero: "Yuki", name: "Imperatriz do Crepúsculo Glacial", theme: "Cerimonial Imperial / Gelo", file: "art/yuki_alt_301.webp", portrait: "art/processed/yuki_alt_301_port512.webp", status: "integrada_v10", note: "Batalha + Galeria" },
    { id: 403, heroId: 3, hero: "Yuki", name: "Yuki Natal de Cristal", theme: "Festival Natalino", file: null, portrait: null, status: "pendente", note: "Conceito distinto de Cerimonial Imperial" },
    { id: 302, heroId: 2, hero: "Pira", name: "Corsária das Brasas Rubras", theme: "Pirata / Pólvora", file: "art/pira_alt_302.webp", portrait: "art/processed/pira_alt_302_port512.webp", status: "integrada_v10", note: "Histórico V10 — bloqueia novas skins pirata para Pira" },
    { id: 415, heroId: 2, hero: "Pira", name: "Capitã Pirata dos Mares Rubros", theme: "Pirata / Fogo", file: "art/pira_pirate_415.webp", portrait: "art/processed/pira_pirate_415_port512.webp", status: "integrada_v11", note: "Histórico V11 — registrado como duplicata temática antiga; preservada sem sobrescrever" },
    { id: 401, heroId: 2, hero: "Pira", name: "Pira Coelhinha Estelar", theme: "Coelhinha Estelar", file: "art/pira_bunny_401.webp", portrait: "art/processed/pira_bunny_401_port512.webp", status: "integrada_v12", note: "Bloqueia novas skins coelhinha para Pira (VFX star_bunny)" },
    { id: 416, heroId: 2, hero: "Pira", name: "Elfa Astral Soberana", theme: "Astral / Realeza Élfica", file: "art/pira_astral_416.webp", portrait: "art/processed/pira_astral_416_port512.webp", status: "integrada_v11", note: "Bloqueia novas skins astrals para Pira; próximos sugeridos: Idol / Steampunk / Samurai" },
    { id: 303, heroId: 37, hero: "Orvélia", name: "Soberana Astral da Lua Negra", theme: "Gótico / Relojoaria Lunar", file: "art/orvelia_alt_303.webp", portrait: "art/processed/orvelia_alt_303_port512.webp", status: "integrada_v10", note: "Batalha + Galeria" },
    { id: 410, heroId: 37, hero: "Orvélia", name: "Orvélia Fenda do Tempo", theme: "Ficção Científica Arcana", file: null, portrait: null, status: "pendente", note: "Conceito distinto de Gótico Lunar" },
    { id: 404, heroId: 8, hero: "Rin", name: "Rin Bruxa do Eclipse", theme: "Bruxa / Halloween", file: null, portrait: null, status: "pendente", note: "Novo tema para Rin" },
    { id: 406, heroId: 9, hero: "Noa", name: "Noa Égide Ancestral", theme: "Guerreira Ancestral", file: null, portrait: null, status: "pendente", note: "Novo tema para Noa" },
    { id: 408, heroId: 11, hero: "Kira", name: "Kira Caçadora Abissal", theme: "Abismo / Caçadora", file: null, portrait: null, status: "pendente", note: "Aguardando arte base de Kira (ID 11)" },
    { id: 409, heroId: 4, hero: "Hana", name: "Hana Gala Celestial", theme: "Baile / Gala Celestial", file: null, portrait: null, status: "pendente", note: "Novo tema para Hana" },
    { id: 411, heroId: 1, hero: "Lia", name: "Lia Cerimônia Élfica", theme: "Festival Floral / Cerimonial", file: null, portrait: null, status: "pendente", note: "Novo tema para Lia" },
    { id: 412, heroId: 52, hero: "Aurelia", name: "Aurelia Primordial Suprema", theme: "Divina Primordial", file: null, portrait: null, status: "pendente", note: "Arte base integrada na V11" },
    { id: 413, heroId: 53, hero: "Vaelor", name: "Vaelor Corrompida Rubra", theme: "Divina Corrompida", file: null, portrait: null, status: "pendente", note: "Arte base integrada na V12" },
    { id: 414, heroId: 55, hero: "Astraios", name: "Astraios Cósmica Despertada", theme: "Cósmica Despertada", file: null, portrait: null, status: "pendente", note: "Arte base integrada na V13" }
  ];

  // Próximos temas inéditos sugeridos para heroínas que já possuem skins
  var NEXT_UNIQUE_THEME_SUGGESTIONS = {
    0: ["Samurai Carmesim", "Festival Floral", "Steampunk Real"],
    2: ["Idol Arcana", "Festival das Lanternas", "Sereia de Coral", "Steampunk"],
    3: ["Academia de Inverno", "Caçadora de Dragões", "Baile de Máscaras"],
    5: ["Samurai das Águas", "Ficção Científica Arcana", "Floresta Feérica"],
    35: ["Maid de Batalha", "Deserto Dourado", "Festival de Verão"],
    37: ["Sereia Abissal", "Festival Floral", "Bruxa Relojoeira"]
  };

  function getUsedThemesByHero(heroId) {
    return SKIN_MANIFEST.filter(function (s) { return s.heroId === heroId; }).map(function (s) { return s.theme; });
  }

  function isThemeBlocked(heroId, theme) {
    var t = String(theme || "").toLowerCase();
    return getUsedThemesByHero(heroId).some(function (u) {
      var low = u.toLowerCase();
      return low.indexOf(t) >= 0 || t.indexOf(low.split("/")[0].trim()) >= 0;
    });
  }

  var manifestObj = {
    version: "14.0-pira",
    totalHeroes: 66,
    bespokeHeroesCount: BESPOKE_HERO_IDS.length,
    pendingHeroesCount: PENDING_HERO_IDS.length,
    bespokeHeroIds: BESPOKE_HERO_IDS,
    pendingHeroIds: PENDING_HERO_IDS,
    divinosStatus: "8/8 completos (IDs 52–59)",
    infinitoStatus: "6/6 completos (IDs 60–65)",
    originaisStatus: "10/40 completos (IDs 0,1,2,3,4,5,8,9,35,37)",
    raciaisStatus: "6/12 completos (IDs 40–45 prontos; 46–51 pendentes)",
    skinsBespokeCount: SKIN_MANIFEST.filter(function (s) { return !!s.file; }).length,
    skinsPendingCount: SKIN_MANIFEST.filter(function (s) { return !s.file; }).length,
    skinManifest: SKIN_MANIFEST,
    nextUniqueThemeSuggestions: NEXT_UNIQUE_THEME_SUGGESTIONS,
    getUsedThemesByHero: getUsedThemesByHero,
    isThemeBlocked: isThemeBlocked,
  };
  window.ART_MANIFEST_V13 = manifestObj;
  window.ART_MANIFEST_V14 = manifestObj;
})();
