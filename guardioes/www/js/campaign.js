var CH = [
  [
    0,
    "Floresta Encantada",
    "O primeiro cristal começou a escurecer. Criaturas avançam entre as árvores.",
    "A floresta respira de novo, mas o fragmento aponta para o deserto.",
  ],
  [
    1,
    "Ruínas Antigas",
    "Sob a areia há inscrições sobre a Corrupção.",
    "As inscrições revelam um nome: o Devorador de Cristais.",
  ],
  [
    2,
    "Reino dos Cristais",
    "A geada noturna cerca o reino que forjou os cristais.",
    "A rainha entrega às Guardiãs o mapa das chamas.",
  ],
  [
    3,
    "Vulcão Mágico",
    "O Titã desperta no coração do vulcão.",
    "Entre as cinzas, um portal sombrio se abre.",
  ],
  [
    4,
    "Dimensão Sombria",
    "Aqui a Corrupção tem voz e promete poder.",
    "As Guardiãs recusam a oferta e encontram o Templo.",
  ],
  [
    5,
    "Templo Espiritual",
    "Os espíritos antigos testam quem merece a luz.",
    "A bênção do templo purifica o quarto selo.",
  ],
  [
    7,
    "Pântano Corrompido",
    "Os inimigos se regeneram nas águas envenenadas.",
    "A origem do veneno vem do castelo.",
  ],
  [
    8,
    "Castelo Abandonado",
    "Armaduras vazias guardam o trono esquecido.",
    "No trono há uma escada para o céu.",
  ],
  [
    9,
    "Cidade Celestial",
    "O último cristal. A Corrupção reúne todas as forças.",
    "O céu brilha outra vez. Guardiões do Cristal, vocês venceram.",
  ],
  [
    11,
    "Ponte das Raízes Antigas",
    "Sob os salgueiros ancestrais, Lia encontra o selo partido que ligava a floresta ao primeiro Cristal.",
    "As raízes voltam a pulsar em esmeralda — e revelam um mapa oculto rumo ao norte glacial.",
  ],
  [
    12,
    "Cidadela do Gelo Partido",
    "As prisões de memória dos Vigias do Gelo começam a derreter, liberando ecos proibidos da Primeira Era.",
    "Yuki silencia o guardião da geada; entre o gelo surge uma chama dracônica que não apaga.",
  ],
  [
    13,
    "Fornalha do Primeiro Dragão",
    "Nas profundezas vulcânicas, Ouroboros testa quem merece portar o fogo primordial sem sucumbir à corrupção.",
    "O coração da fornalha se inclina às Guardiãs. Resta apenas uma fenda acima da coroa do mundo.",
  ],
  [
    14,
    "Fenda da Coroa Quebrada",
    "O local onde o Primeiro Cristal se partiu em cinco cores. A verdade sobre a Corrupção aguarda no centro.",
    "A coroa ressoa em uníssono: a Corrupção não era um invasor, mas a memória esquecida da sexta Guardiã.",
  ],
];
CH.forEach(function (c) {
  NM[c[0]] = c[1];
});
function stages() {
  if (typeof setMusicTheme === "function") setMusicTheme("campaign");
  page(
    "Campanha",
    "Escolha um capítulo",
    CH.map(function (c, i) {
      var lock = i > done;
      return [
        (lock ? "🔒 " : i < done ? "✔ " : "") + (i + 1) + ". " + c[1],
        function () {
          chapter(i);
        },
        lock,
      ];
    }),
  );
}
function chapter(i) {
  var c = CH[i],
    d = cfg.dif || 0;
  page(
    "Capítulo " + (i + 1) + ": " + c[1],
    c[2] +
      "<br><br><b>Recompensas (" +
      DIF[d] +
      ")</b><br>Equipamentos: " +
      (d + 1) +
      " (100%) · Skin: " +
      d * 30 +
      "% · Lilith e Ossos: " +
      (6 + d * 8) +
      "% cada<br>Fragmentos: 10 por onda, +25 por chefe, +150 na primeira vitória",
    [
      [
        "⚔ Começar",
        function () {
          L = c[0];
          M.style.display = "none";
          reset();
          S.say = { t: 5, a: c[1], b: c[2] };
        },
      ],
      [
        "Dificuldade: " + DIF[d],
        function () {
          cfg.dif = (d + 1) % 4;
          save();
          chapter(i);
        },
      ],
      ["Capítulos", stages],
    ],
  );
}
var baseMenu = menu;
menu = function (t, x, b) {
  if (t == "Vitória!") {
    var i = CH.map(function (c) {
      return c[0];
    }).indexOf(L);
    if (i >= 0) {
      mis.w++;
      if (i + 1 == done && !mis.got["c" + i]) {
        mis.got["c" + i] = 1;
        cris += 150;
      }
      keep("mis", mis);
      keep("xp", xp);
      save();
      x = CH[i][3] + "<br>" + x;
    }
  }
  baseMenu(t, x, b);
};
function home() {
  won = false;
  inG = false;
  pay();
  keep("xp", xp);
  keep("mis", mis);
  menu(
    "✨ Guardiões do Cristal ✨",
    "💠 " +
      cris +
      " Fragmentos · Capítulos " +
      Math.min(done, 9) +
      "/9 · Recorde " +
      best +
      "<br><small>Gerado no Claude</small>",
    [
      ["⚔ Campanha", stages],
      [
        "∞ Infinito",
        function () {
          L = 6;
          M.style.display = "none";
          reset();
        },
      ],
      ["🎴 Equipe", squad],
      ["🎡 Roleta", roulette],
      ["💍 Inventário", gear],
      ["⬆ Melhorias", ups],
      ["📜 Missões", missions],
      ["👧 Coleção", album],
      ["📖 Enciclopédia", wiki],
      ["⚙ Configurações", config],
    ],
  );
}
