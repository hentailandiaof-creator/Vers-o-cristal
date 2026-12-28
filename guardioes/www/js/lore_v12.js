// Guardiões do Cristal — Pira V12: Mitologia dos Cristais, 6 Capítulos Compartilhados e Lore Completo para 66 Heroínas

var CRYSTAL_MYTHOLOGY = {
  title: "A Mitologia dos Cinco Cristais & a Coroa Quebrada",
  subtitle: "Códice Sagrado de Íria — Atualizado com a verdade do Capítulo 13",
  pillars: [
    {
      id: "origin",
      title: "Origem do Primeiro Cristal",
      color: "#9ee8ff",
      body: "Antes das cidades flutuantes e das sete linhagens, existia apenas um único Núcleo Prismático suspenso no vazio. Seu pulsar separou o dia da noite, aqueceu a primeira floresta e ensinou o tempo a correr em ciclos serenos.",
    },
    {
      id: "creators",
      title: "As Seis Arquitetas",
      color: "#ffd96b",
      body: "Aurelia e mais cinco Guardiãs Primordiais dividiram o Núcleo em cinco Cristais menores para sustentar os continentes. O nome da sexta arquiteta foi arrancado das crônicas após ela discordar do selo eterno.",
    },
    {
      id: "types",
      title: "Os Cinco Tipos de Cristal",
      color: "#c985ff",
      body: "Cada cristal molda um elemento e um juramento: Rubi (Vontade e Fogo), Esmeralda (Vida e Raízes), Safira (Memória e Gelo), Âmbar (Luz e Tempo) e Ametista (Sombra e Dimensão).",
    },
    {
      id: "corruption",
      title: "A Natureza da Corrupção",
      color: "#ff6b9d",
      body: "A Corrupção não veio de outro planeta. Ela é o eco cristalizado das memórias dolorosas que os Vigias trancaram sob o lago glacial e sob as ruínas — alimentado pelo medo de esquecer quem amamos.",
    },
    {
      id: "revelation",
      title: "A Revelação Central",
      color: "#6bf0e8",
      body: "Na Fenda da Coroa Quebrada, o Devorador se revela como a própria voz esquecida da sexta Guardiã. Salvar Íria não exige destruir a sombra, mas lembrar o nome que todos tentaram apagar.",
    },
  ],
  crystalTypes: [
    { name: "Rubi da Chama", color: "#ff7448", domain: "Forjas & Vulcão", guardians: "Pira, Draka, Ouroboros" },
    { name: "Esmeralda das Raízes", color: "#6bffa8", domain: "Bosque Élfico", guardians: "Lia, Sylva, Hana" },
    { name: "Safira da Memória", color: "#5ed4ff", domain: "Glaciar & Mares", guardians: "Yuki, Aoi, Calypso" },
    { name: "Âmbar da Coroa", color: "#ffd96b", domain: "Cidadela Dourada", guardians: "Aurelia, Noa, Ren" },
    { name: "Ametista da Fenda", color: "#c985ff", domain: "Abismo & Infinito", guardians: "Rin, Vespera, Thalor, Sybilla" },
  ],
};

// 6 Capítulos Compartilhados com diálogos entre múltiplas heroínas
var SHARED_CHAPTERS = [
  {
    id: "ch_oath",
    title: "I. O Juramento da Ponte",
    tag: "Aliança",
    color: "#ffd96b",
    cast: [0, 1, 5],
    summary: "Na noite seguinte ao ataque à Ponte de Íria, Ren, Lia e Aoi selam o pacto dos Guardiões.",
    lines: [
      [0, "Ren", "Se o Primeiro Selo caiu porque lutamos separadas, então jamais deixarei uma vila sem resposta."],
      [1, "Lia", "A flecha que você enviou atravessou três fronteiras. Os anciãos fecharam os portões, mas eu não."],
      [5, "Aoi", "Minha carta real nunca chegou. Desta vez, não espero ordens da corte — minha alabarda marcha com vocês."],
    ],
  },
  {
    id: "ch_ember_frost",
    title: "II. Brasas sob a Neve",
    tag: "Rivalidade",
    color: "#7be0ff",
    cast: [2, 3, 4],
    summary: "Fogo e gelo colidem no acampamento até Hana revelar o que os sinos de vidro ouviram.",
    lines: [
      [2, "Pira", "Sua nevasca quase apagou minha fornalha portátil, Yuki!"],
      [3, "Yuki", "E suas estrelas quase derreteram a única rota intacta pelo lago glacial, Pira."],
      [4, "Hana", "Escutem... o sino antigo tocou outra vez. A chama e a geada vibram na mesma nota quando vocês confiam uma na outra."],
    ],
  },
  {
    id: "ch_no_shadow",
    title: "III. O Livro e o Escudo",
    tag: "Confiança",
    color: "#c985ff",
    cast: [8, 9, 37],
    summary: "Noa confronta o preço que Rin pagou na Biblioteca Proibida, enquanto Orvélia lê os ponteiros do Eclipse.",
    lines: [
      [9, "Noa", "Todo o conselho teme o que o seu tomo sussurra. Eu quero saber apenas uma coisa: você ainda está do nosso lado?"],
      [8, "Rin", "Perdi minha sombra para descobrir como salvar o nome da sua cidade, Noa. Não desperdice meu sacrifício."],
      [37, "Orvélia", "Os ponteiros concordam com Rin. O tempo do Eclipse parou de avançar desde que vocês uniram suas relíquias."],
    ],
  },
  {
    id: "ch_abyss_gate",
    title: "IV. Fendas do Infinito",
    tag: "Segredo",
    color: "#6bf0e8",
    cast: [60, 61, 62, 63],
    summary: "Os quatro sentinelas do Infinito debatem se os mortais suportarão conhecer a verdade do Ciclo Zero.",
    lines: [
      [60, "Aeternia", "Esta linha do tempo resistiu quinze ondas além das anteriores. Talvez não precisemos reiniciar tudo."],
      [61, "Vespera", "Cuidado com a esperança, irmã. Eu vi nove mundos queimarem acreditando exatamente nisso."],
      [62, "Thalor", "Minhas correntes seguram a fenda enquanto Calypso abrir o caminho pelas marés."],
      [63, "Calypso", "Então deixem as Guardiãs passarem. O mar astral sempre reconhece quem não teme o horizonte."],
    ],
  },
  {
    id: "ch_dragon_cycle",
    title: "V. Sangue e Espiral Ígnea",
    tag: "Fusão",
    color: "#ff7448",
    cast: [35, 64, 53],
    summary: "Na Fornalha do Primeiro Dragão, Draka encontra o híbrido Ouroboros e a divina Vaelor.",
    lines: [
      [35, "Draka", "Esse fogo... não queima a rocha, queima o próprio tempo! Quem é você?"],
      [64, "Ouroboros", "O que resta quando uma chama se recusa a morrer no final da era."],
      [53, "Vaelor", "Provem diante da Aurora Rubra que o poder dracônico serve à proteção — e não à vingança."],
    ],
  },
  {
    id: "ch_crown_truth",
    title: "VI. A Sexta Voz",
    tag: "Revelação",
    color: "#ff9ee6",
    cast: [52, 57, 65, 2],
    summary: "Aurelia, Nyxara, Sybilla e Pira ouvem o verdadeiro nome do Cristal diante da Coroa Quebrada.",
    lines: [
      [52, "Aurelia", "Ocultamos o erro das Arquitetas por mil anos. Não podemos mais pedir às mortais que paguem essa dívida."],
      [57, "Nyxara", "A escuridão nunca quis devorar o céu. Ela apenas queria ser lembrada."],
      [65, "Sybilla", "O espelho das eras finalmente mostra um futuro onde os cinco cristais cantam juntos."],
      [2, "Pira", "Então vamos forjar uma coroa nova — com lugar para todas nós."],
    ],
  },
];

// Garante lore individualizado e coerente para TODOS os 66 heróis (IDs 0–65)
(function ensureAll66HeroLore() {
  if (typeof H === "undefined" || typeof HERO_LORE === "undefined") return;
  for (var i = 0; i < H.length; i++) {
    var h = H[i];
    if (!h) continue;
    if (HERO_LORE[i]) continue;
    var race = typeof getHeroRace === "function" ? getHeroRace(i) : { name: "Guardiãs de Íria" };
    var roleNames = ["Espadachim", "Atiradora", "Maga de Área", "Controle", "Suporte", "Economia", "Invocadora"];
    var role = roleNames[h.ty] || "Guardiã";
    var rarity = h.divine ? "Divina" : h.infiniteExclusive ? "Mítica" : h.c >= 200 ? "Lendária" : h.c >= 140 ? "Épica" : "Rara";
    var allyA = (i + 1) % Math.min(10, H.length);
    var allyB = i % 5 === 0 ? 2 : 0;
    HERO_LORE[i] = {
      id: i,
      title: h.ultName || ("Guardiã de " + race.name),
      arch: race.name + " · " + role,
      origin: "Domínio de " + race.name,
      rarity: rarity,
      persona: "Determinada, fiel ao seu juramento e atenta ao pulsar do Cristal.",
      story: (typeof DS !== "undefined" && DS[i]) ||
        (h.n + " ergueu-se entre as fileiras de " + race.name + " quando o Primeiro Cristal rachou. Carrega sua técnica '" + (h.s || "Golpe Estelar") + "' para defender os caminhos de Íria contra a Corrupção."),
      goal: "Fortalecer a aliança entre " + race.name + " e a Cidadela Lunar.",
      fear: "Deixar uma única lembrança sagrada desaparecer no Eclipse.",
      crystal: "Sua energia ressoa com o núcleo do cristal correspondente ao seu elemento.",
      secret: "Conserva um pequeno estilhaço de cristal ligado aos capítulos finais da campanha.",
      rels: [
        [allyA, "Aliança", "Combate em sincronia tática nas linhas de frente."],
        [allyB, "Confiança", "Compartilha o mesmo juramento perante a Coroa Quebrada."],
      ],
      gear: {
        name: "Relíquia de " + h.n,
        slot: h.ty === 0 ? "Lâmina" : h.ty === 1 ? "Arco" : h.ty === 4 ? "Amuleto" : "Cajado",
        rarity: rarity,
        stat: "+20% Poder · +10% Alcance",
        desc: "Equipamento sagrado alinhado à essência de " + h.n + ".",
      },
    };
  }
})();

window.CRYSTAL_MYTHOLOGY = CRYSTAL_MYTHOLOGY;
window.SHARED_CHAPTERS = SHARED_CHAPTERS;
