// Guardiões do Cristal — Pira V10: Novos Heróis Raciais (IDs 40–51) & Categoria DIVINOS (IDs 52–59)
// Preserva integralmente os IDs originais 0–39!

var divFrags = load("divFrags", {});

var NEW_HEROES_SPEC = [
  // 12 Novos Personagens Originais — um representante inédito para cada uma das 12 Raças
  {
    id: 40, n: "Seraphine", ty: 4, c: 135, hair: "#ffe8a3", col: "#f7c948", lk: "1512", raceId: "celestial",
    title: "Portadora do Primeiro Raio", arch: "Celestial · Suporte", origin: "Cidadela do Alvorecer", rarity: "Épica",
    s: "Coro da Aurora", ult: "Ascensão Solar", unlock: { kind: "always" },
    story: "Guardiã dos vitrais sagrados que despertou com a luz do primeiro selo para abençoar a equipe.",
  },
  {
    id: 41, n: "Ignis", ty: 0, c: 145, hair: "#e84a2a", col: "#a8241c", lk: "2040", raceId: "draconico",
    title: "Lâmina de Magma Vivo", arch: "Dracônica · Lutadora", origin: "Cratera de Cinza Antiga", rarity: "Épica",
    s: "Corte de Basalto", ult: "Rugido da Cratera", unlock: { kind: "always" },
    story: "Guerreira de escamas incandescentes que tempera sua espada na lava do coração do vulcão.",
  },
  {
    id: 42, n: "Carmilla", ty: 0, c: 160, hair: "#2b162c", col: "#d12a5c", lk: "4451", raceId: "vampirico",
    title: "Condessa da Rosa Noturna", arch: "Vampírica · Lutadora", origin: "Corte do Luar Carmesim", rarity: "Épica",
    s: "Valsa Rubra", ult: "Banquete do Eclipse", unlock: { kind: "boss", need: 1 },
    story: "Nobre duelista do luar que se uniu às Guardiãs após a Corrupção ameaçar sua catedral.",
  },
  {
    id: 43, n: "Mizuki", ty: 3, c: 130, hair: "#a8f4ff", col: "#3c88b8", lk: "1105", raceId: "espiritual",
    title: "Sacerdotisa das Brumas", arch: "Espiritual · Controle", origin: "Templo das Águas Quietais", rarity: "Rara",
    s: "Selo de Espelhos", ult: "Réquiem Silencioso", unlock: { kind: "always" },
    story: "Espírito sereno capaz de aprisionar exércitos inteiros em reflexos de água lunar.",
  },
  {
    id: 44, n: "Malakor", ty: 2, c: 190, hair: "#3d1b54", col: "#9b30ff", lk: "5416", raceId: "demonio",
    title: "Soberana da Cinza Violeta", arch: "Demônio Ancestral · Maga", origin: "Bastilha do Véu Sombrio", rarity: "Lendária",
    s: "Chama Profana", ult: "Juízo das Cinzas", unlock: { kind: "raid", raidId: "ancestral" },
    story: "Antiga senhora das chamas sombrias que jurou destruir o falso senhor do Eclipse.",
  },
  {
    id: 45, n: "Tempesta", ty: 1, c: 150, hair: "#66d9ff", col: "#2578d4", lk: "3328", raceId: "elemental",
    title: "Arqueira do Relâmpago", arch: "Elemental · Atiradora", origin: "Fendas da Aurora", rarity: "Épica",
    s: "Flecha Fulminante", ult: "Tormenta Celeste", unlock: { kind: "always" },
    story: "Canaliza tempestades inteiras em flechas de plasma que rasgam o céu sobre os monstros.",
  },
  {
    id: 46, n: "Sylphira", ty: 5, c: 110, hair: "#88ff9c", col: "#35b864", lk: "2214", raceId: "fada",
    title: "Tessora de Orvalho", arch: "Fada Arcana · Economia", origin: "Corte das Raízes Vivas", rarity: "Rara",
    s: "Chuva de Pólen", ult: "Jardim Dourado", unlock: { kind: "always" },
    story: "Transforma orvalho mágico em ouro puro e fortalece as raízes defensivas ao redor do Cristal.",
  },
  {
    id: 47, n: "Valkyr-7", ty: 1, c: 170, hair: "#ffe0a3", col: "#c49438", lk: "0542", raceId: "construto",
    title: "Autômato da Hora Exata", arch: "Construto · Atiradora", origin: "Oficina do Tempo", rarity: "Épica",
    s: "Salva Rúnica", ult: "Sobrecarga Aeterna", unlock: { kind: "raid", raidId: "elemental" },
    story: "Relojoeiro-sentinela forjado em latão celeste para calcular a trajetória perfeita de cada tiro.",
  },
  {
    id: 48, n: "Thalassa", ty: 6, c: 185, hair: "#4a3378", col: "#7945e0", lk: "1457", raceId: "abissal",
    title: "Cantora das Fendas", arch: "Abissal · Invocadora", origin: "Fosso da Lua Negra", rarity: "Lendária",
    s: "Eco da Maré Negra", ult: "Procissão do Vazio", unlock: { kind: "raid", raidId: "abissal" },
    story: "Invoca sentinelas silenciosas nascidas do abismo profundo para marchar contra o inimigo.",
  },
  {
    id: 49, n: "Kitsune", ty: 1, c: 140, hair: "#ff9b48", col: "#ff5c38", lk: "6408", raceId: "fera",
    title: "Caçadora das Nove Lanternas", arch: "Fera Mística · Atiradora", origin: "Ponte de Íria & Estepes", rarity: "Épica",
    s: "Lanterna Feral", ult: "Dança das Nove Caudas", unlock: { kind: "always" },
    story: "Viajante veloz cujo disparo carrega o brilho protetor das lanternas de outono.",
  },
  {
    id: 50, n: "Caelum", ty: 0, c: 200, hair: "#d8c2ff", col: "#8548d4", lk: "0340", raceId: "anjo_caido",
    title: "Paladina das Penas Cinzas", arch: "Anjo Caído · Lutadora", origin: "Torre do Crepúsculo", rarity: "Lendária",
    s: "Lança do Ocaso", ult: "Queda Redentora", unlock: { kind: "raid", raidId: "celestial" },
    story: "Renunciou às correntes do céu antigo para proteger livremente quem luta no chão.",
  },
  {
    id: 51, n: "Nebula", ty: 2, c: 240, hair: "#9ee8ff", col: "#8a5eff", lk: "2572", raceId: "dragao_astral",
    title: "Vigia das Constelações", arch: "Dragão Astral · Maga", origin: "Mar de Constelações", rarity: "Lendária",
    s: "Órbita Estelar", ult: "Supernova Primordial", unlock: { kind: "raid", raidId: "draconica" },
    story: "Guardiã dracônica de asas feitas de nebulosa, desperta quando o céu sangra em violeta.",
  },

  // 8 PERSONAGENS DIVINOS RAROS (IDs 52–59) — obtidos principalmente via Raids Offline!
  {
    id: 52, n: "Aurelia", ty: 2, c: 280, hair: "#fff4c2", col: "#ffd24a", lk: "1512", raceId: "celestial",
    divine: true, divineDomain: "Criação", fragReq: 20,
    title: "Deusa da Criação Primordial", arch: "DIVINA · Criação", origin: "Núcleo do Primeiro Amanhecer", rarity: "Divina",
    s: "Gênese de Cristal", ult: "Fiat Lux Absoluto", unlock: { kind: "divine", raidId: "celestial" },
    story: "A primeira fagulha que moldou os cristais e deu forma aos nove reinos de Íria.",
  },
  {
    id: 53, n: "Vaelor", ty: 0, c: 290, hair: "#ff4858", col: "#b0183a", lk: "5400", raceId: "demonio",
    divine: true, divineDomain: "Destruição", fragReq: 20,
    title: "Soberana da Ruína Justa", arch: "DIVINA · Destruição", origin: "Forja do Último Selo", rarity: "Divina",
    s: "Fissura Rubra", ult: "Aniquilação do Eclipse", unlock: { kind: "divine", raidId: "ancestral" },
    story: "Encarnação da destruição necessária para que a Corrupção jamais renasça das cinzas.",
  },
  {
    id: 54, n: "Chronia", ty: 3, c: 270, hair: "#c9e8ff", col: "#5aa0ff", lk: "2252", raceId: "construto",
    divine: true, divineDomain: "Tempo", fragReq: 25,
    title: "Senhora do Relógio Eterno", arch: "DIVINA · Tempo", origin: "Torre Fora do Tempo", rarity: "Divina",
    s: "Pausa Temporal", ult: "Reversão do Destino", unlock: { kind: "divine", raidId: "dimensional" },
    story: "Tece passado, presente e futuro para impedir que o instante da queda se concretize.",
  },
  {
    id: 55, n: "Astraios", ty: 2, c: 300, hair: "#9bd6ff", col: "#7c4dff", lk: "2572", raceId: "dragao_astral",
    divine: true, divineDomain: "Espaço", fragReq: 25,
    title: "Imperatriz das Galáxias", arch: "DIVINA · Espaço", origin: "Trono das Órbitas", rarity: "Divina",
    s: "Dobra Dimensional", ult: "Colapso de Estrelas", unlock: { kind: "divine", raidId: "dimensional" },
    story: "Dobra o próprio tecido espacial para arremessar constelações inteiras contra os chefes.",
  },
  {
    id: 56, n: "Solara", ty: 1, c: 265, hair: "#ffe070", col: "#ff9b2a", lk: "1511", raceId: "celestial",
    divine: true, divineDomain: "Luz Eterna", fragReq: 20,
    title: "Matriarca da Luz Eterna", arch: "DIVINA · Luz", origin: "Coroa do Sol Alto", rarity: "Divina",
    s: "Alvorada Perfurante", ult: "Juízo Solar Supremo", unlock: { kind: "divine", raidId: "elemental" },
    story: "Sustenta o véu de luz que impede a noite eterna de devorar os reinos mortais.",
  },
  {
    id: 57, n: "Nyxara", ty: 2, c: 275, hair: "#5c2f9e", col: "#2a124d", lk: "1452", raceId: "abissal",
    divine: true, divineDomain: "Sombras Absolutas", fragReq: 20,
    title: "Imperatriz das Sombras Puras", arch: "DIVINA · Sombras", origin: "Coração da Noite Sem Fim", rarity: "Divina",
    s: "Coroa do Eclipse", ult: "Silêncio Abissal", unlock: { kind: "divine", raidId: "abissal" },
    story: "Não representa o mal, mas o descanso profundo que devora a corrupção pela raiz.",
  },
  {
    id: 58, n: "Vitalia", ty: 4, c: 255, hair: "#a8ffba", col: "#36d97c", lk: "2112", raceId: "fada",
    divine: true, divineDomain: "Vida & Renascimento", fragReq: 18,
    title: "Guardiã da Seiva Eterna", arch: "DIVINA · Vida", origin: "Árvore do Mundo", rarity: "Divina",
    s: "Sopro da Origem", ult: "Primavera Imortal", unlock: { kind: "divine", raidId: "divina" },
    story: "Seu canto faz cristais trincados se regenerarem e renova a esperança de todas as guardiãs.",
  },
  {
    id: 59, n: "Mortis", ty: 6, c: 285, hair: "#e8e4ff", col: "#8c4aff", lk: "1580", raceId: "anjo_caido",
    divine: true, divineDomain: "Morte & Juízo", fragReq: 30,
    title: "Árbitra do Último Portal", arch: "DIVINA · Morte", origin: "Fronteira dos Ecos", rarity: "Divina",
    s: "Sentença Astral", ult: "Coro dos Imortais", unlock: { kind: "divine", raidId: "divina" },
    story: "Convoca ecos dos antigos guardiões caídos para uma última marcha gloriosa pelo Cristal.",
  },
];

function registerNewHeroes() {
  if (typeof H === "undefined" || typeof B === "undefined") return;
  NEW_HEROES_SPEC.forEach(function (spec) {
    if (H[spec.id]) return;
    var b = B[spec.ty];
    // V15 Balance Fix: escala o dano pelo custo real da unidade (evita Divinas/Raciais mais fracas que heróis baratos)
    var refCosts = [60, 80, 110, 90, 100, 80, 130];
    var refCost = refCosts[spec.ty] || 90;
    var costScale = Math.pow(spec.c / refCost, 1.06);
    var tierMult = spec.divine ? 1.04 : 0.98;
    var cdMult = spec.divine ? 0.90 : 0.96;
    H[spec.id] = {
      id: spec.id,
      n: spec.n,
      ty: spec.ty,
      c: spec.c,
      hair: spec.hair,
      col: spec.col,
      st: spec.raceId === "fada" ? 1 : 0,
      r: Math.round(b[0] * (spec.divine ? 1.12 : 1.04)),
      d: Math.round(b[1] * costScale * tierMult),
      cd: Math.max(0.28, b[2] * cdMult),
      air: spec.ty > 0 && spec.ty < 4,
      sp: spec.ty === 2 ? (spec.divine ? 84 : 70) : 0,
      slow: spec.ty === 3,
      b: spec.divine ? 1.48 : 1.28,
      w: K[spec.ty],
      s: spec.s,
      ultName: spec.ult,
      sec: spec.unlock.kind === "always" ? 0 : 300,
      unlock: spec.unlock,
      raceId: spec.raceId,
      divine: !!spec.divine,
      divineDomain: spec.divineDomain || "",
      fragReq: spec.fragReq || 0,
      max: spec.divine ? 7 : 5,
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
        persona: spec.divine
          ? "Presença divina de domínio " + spec.divineDomain + ", convocada por relíquias de Raid."
          : "Representante original da linhagem " + (RACE_MAP[spec.raceId] ? RACE_MAP[spec.raceId].name : spec.raceId) + ".",
        story: spec.story,
        goal: spec.divine ? "Restaurar o equilíbrio primordial de Íria." : "Honrar sua linhagem protegendo o Cristal.",
        fear: "Que a Corrupção apague o nome de seu povo.",
        crystal: spec.divine ? "Ressonância direta com o núcleo central da Cidadela." : "Afinidade natural com os estilhaços elementais.",
        secret: spec.divine ? "Desbloqueável com " + spec.fragReq + " Fragmentos Divinos em Raids Offline." : "Possui passiva racial e evoluções permanentes.",
        rels: [[2, "Aliança", "Pira reconhece sua energia no Santuário."], [0, "Respeito", "Ren confia em sua força na linha de frente."]],
        gear: {
          name: spec.divine ? "Relíquia de " + spec.divineDomain : "Insígnia de " + spec.n,
          slot: spec.ty === 0 ? "Espada" : spec.ty === 1 ? "Arco" : "Cajado",
          rarity: spec.rarity,
          stat: spec.divine ? "+32% Dano · +18% Suprema" : "+22% Dano · +10% Alcance",
          desc: spec.divine ? "Artefato forjado no próprio núcleo das Raids Divinas." : "Símbolo oficial da sua raça em Íria.",
        },
      };
    }
  });
}

function isHeroUnlockedPira(a) {
  if (!a) return false;
  if (a.sec === 300 && a.unlock) {
    if (a.unlock.kind === "always") return true;
    if (a.unlock.kind === "boss") return (typeof mis !== "undefined" && (mis.b || 0) >= (a.unlock.need || 1)) || !!found[a.n];
    if (a.unlock.kind === "raid") {
      return !!found[a.n] || (typeof raidData !== "undefined" && raidData.wins && (raidData.wins[a.unlock.raidId] || 0) > 0);
    }
    if (a.unlock.kind === "divine") {
      return !!found[a.n] || (divFrags[a.id] || 0) >= (a.fragReq || 20);
    }
  }
  return a.sec == 99 ? best >= 100 : a.sec == 200 ? !!found[a.n] : a.sec <= done;
}

function unlockText(a) {
  if (!a || !a.unlock) return "Campanha";
  if (a.unlock.kind === "boss") return "Derrote " + a.unlock.need + " chefe(s)";
  if (a.unlock.kind === "raid") return "Vença a Raid " + a.unlock.raidId;
  if (a.unlock.kind === "divine") {
    var cur = divFrags[a.id] || 0;
    return "Fragmentos Divinos: " + cur + "/" + (a.fragReq || 20) + " (Raids Offline)";
  }
  return "Desbloqueada";
}

function addDivineFrags(heroId, qty) {
  if (!qty) return;
  divFrags[heroId] = (divFrags[heroId] || 0) + qty;
  keep("divFrags", divFrags);
  var h = typeof H !== "undefined" ? H[heroId] : null;
  if (h && h.divine && divFrags[heroId] >= (h.fragReq || 20) && !found[h.n]) {
    found[h.n] = 1;
    if (typeof save === "function") save();
    return h.n + " DESPERTADA!";
  }
  return "";
}

function getDivineHeroes() {
  return (typeof H !== "undefined" ? H : []).filter(function (h) { return h && h.divine; });
}

registerNewHeroes();

// Sobrescreve locked() mantendo compatibilidade 100% com heróis 0–39
window.locked = function (a) {
  return !isHeroUnlockedPira(a);
};

window.NEW_HEROES_SPEC = NEW_HEROES_SPEC;
window.addDivineFrags = addDivineFrags;
window.getDivineHeroes = getDivineHeroes;
window.unlockText = unlockText;
