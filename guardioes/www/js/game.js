var C = document.getElementById("c"),
  g = C.getContext("2d"),
  P = document.getElementById("p"),
  M = document.getElementById("m");
var path = [
  [-20, 80],
  [180, 80],
  [180, 330],
  [370, 330],
  [370, 120],
  [560, 120],
  [560, 360],
  [750, 360],
];
var slots = [
  [90, 150],
  [260, 80],
  [110, 270],
  [260, 240],
  [280, 390],
  [450, 270],
  [450, 60],
  [470, 400],
  [640, 180],
  [650, 290],
  [90, 30],
  [640, 60],
];
var B = [
    [80, 30, 0.45],
    [200, 34, 0.8],
    [135, 22, 1.1],
    [125, 11, 0.6],
    [140, 0, 1],
    [0, 0, 3],
    [150, 20, 3.5],
  ],
  K = ["⚔", "🏹", "🔥", "❄", "✚", "💰", "🐾"],
  SP = [
    "Giro de lâminas",
    "Disparo perfurante",
    "Meteoro",
    "Nevasca",
    "Bênção",
    "Chuva de ouro",
    "Horda",
  ];
function hex6(c) {
  if (!c || typeof c !== "string") return "#9988ff";
  var s = c.trim();
  if (s[0] === "#" && s.length === 4) {
    return "#" + s[1] + s[1] + s[2] + s[2] + s[3] + s[3];
  }
  if (s[0] === "#" && s.length >= 7) return s.slice(0, 7);
  return s;
}
function hexAlpha(c, aHex) {
  var s = hex6(c);
  if (s[0] === "#" && s.length === 7) return s + (aHex || "ff");
  return s;
}
if (typeof window !== "undefined") {
  window.hex6 = hex6;
  window.hexAlpha = hexAlpha;
}
var H =
  "Ren,0,60,c33,e8455a,8;Lia,1,80,fd6,3fbf6f,1;Pira,2,110,6f9e4c,5b2d8e,1;Yuki,3,90,eef,45c4ee,0;Hana,4,100,fac,d69cff,0;Aoi,0,75,36c,247,0;Mika,1,100,f73,a52,8;Suzu,3,70,9df,368,8;Rin,2,130,222,b22,4;Noa,0,120,ddd,333,4;Emi,6,130,fd8,fff,1;Kira,1,140,a4f,213,2;Sora,3,135,7cf,fff,2;Juno,6,160,f48,624,2;Tomo,0,150,850,776,0;Vivi,1,170,3b8,164,1;Nami,3,180,26a,0aa,1;Aurora,2,240,ffe,fb3,6;Umbra,0,230,627,112,13;Celeste,1,260,bdf,54c,7;Midas,5,80,fc4,a80,1;Mira,0,160,312,a1283c,32;Noell,2,140,643,c43,0;Lyra,3,170,326,63a,32;Elena,4,150,fd7,eee,32;Sigrid,1,190,ec8,375,64;Astraea,2,400,dff,238,36;Vera,3,130,822,eee,48;Sylva,1,175,5cc,274,33;Iris,3,200,ccd,334,32;Dalia,6,190,db6,556,32;Lilith,2,240,f5a,618,1;Ossos,1,220,ddd,445,0;Eco,0,200,9ef,368,0;Mimi,0,220,fa0,b4c,0;Draka,2,350,e33,813,0"
    .split(";")
    .map(function (t, i) {
      var v = t.split(","),
        y = +v[1],
        c = +v[2],
        m = Math.pow(c / [60, 80, 110, 90, 100, 80, 100][y], 1.1),
        b = B[y];
      return {
        n: v[0],
        ty: y,
        c: c,
        hair: hex6("#" + v[3]),
        col: hex6("#" + v[4]),
        st: +v[5],
        r: b[0],
        d: b[1] * m,
        cd: b[2],
        air: y > 0 && y < 4,
        sp: y == 2 ? 65 : 0,
        slow: y == 3,
        b: 1.1 + m * 0.08,
        w: K[y],
        s: SP[y],
        sec:
          i == 31 || i == 32
            ? 200
            : i == 26
              ? 99
              : i > 16 && i < 20
                ? i - 16
                : 0,
        max: i == 26 ? 7 : 3 + (i % 3),
      };
    });
var inv = JSON.parse(localStorage.getItem("inv") || "[0,0,0]"),
  eq = JSON.parse(localStorage.getItem("eq") || "{}"),
  W = 15,
  meta = JSON.parse(localStorage.getItem("meta") || "{}"),
  cris = +localStorage.getItem("cris") || 0,
  best = +localStorage.getItem("best") || 0,
  cfg = JSON.parse(localStorage.getItem("cfg") || '{"mus":1,"sfx":1,"cam":1}'),
  mi = 0,
  GL =
    "🌙 🍃 🔥 ❄ ✨ 🌸 ☄ 🧊 💥 🦇 🌞 🔪 🌠 🫧 🔨 🎵 🌿 🕊 🌀 💫 🪙 🗡 🔧 🔮 💉 🍂 🌌 🧪".split(
      " ",
    ),
  TY = [
    "Lutadoras",
    "Atiradoras",
    "Magas de área",
    "Controle",
    "Suporte",
    "Economia",
    "Invocadoras",
  ],
  MG,
  L = 0,
  done = +localStorage.getItem("fases") || 0,
  mute = false,
  AC,
  last_ = {};
var MAPS = [
  [
    [-20, 80],
    [180, 80],
    [180, 330],
    [370, 330],
    [370, 120],
    [560, 120],
    [560, 360],
    [750, 360],
  ],
  [
    [-20, 380],
    [140, 380],
    [140, 100],
    [320, 100],
    [320, 300],
    [520, 300],
    [520, 80],
    [750, 80],
  ],
  [
    [-20, 220],
    [120, 220],
    [120, 70],
    [420, 70],
    [420, 390],
    [230, 390],
    [230, 210],
    [620, 210],
    [620, 390],
    [750, 390],
  ],
  [
    [-20, 60],
    [680, 60],
    [680, 200],
    [100, 200],
    [100, 380],
    [750, 380],
  ],
  [
    [-20, 400],
    [200, 60],
    [400, 400],
    [600, 60],
    [750, 300],
  ],
  [
    [-20, 230],
    [220, 230],
    [220, 100],
    [560, 100],
    [560, 360],
    [220, 360],
    [220, 260],
    [750, 260],
  ],
  [
    [-20, 90],
    [650, 90],
    [650, 230],
    [150, 230],
    [150, 370],
    [750, 370],
  ],
  [
    [-20, 400],
    [130, 400],
    [130, 90],
    [300, 90],
    [300, 400],
    [470, 400],
    [470, 90],
    [640, 90],
    [640, 300],
    [750, 300],
  ],
  [
    [-20, 100],
    [700, 100],
    [700, 400],
    [100, 400],
    [100, 250],
    [750, 250],
  ],
  [
    [-20, 250],
    [150, 100],
    [300, 380],
    [450, 100],
    [600, 380],
    [750, 200],
  ],
  [
    [-20, 225],
    [180, 225],
    [280, 110],
    [480, 110],
    [580, 340],
    [750, 340],
  ],
  // 11: Ponte das Raízes Antigas
  [
    [-20, 120],
    [190, 120],
    [190, 360],
    [380, 360],
    [380, 80],
    [590, 80],
    [590, 300],
    [750, 300],
  ],
  // 12: Cidadela do Gelo Partido
  [
    [-20, 360],
    [140, 360],
    [140, 90],
    [360, 90],
    [360, 260],
    [540, 260],
    [540, 100],
    [670, 100],
    [670, 360],
    [750, 360],
  ],
  // 13: Fornalha do Primeiro Dragão
  [
    [-20, 85],
    [260, 85],
    [260, 210],
    [100, 210],
    [100, 370],
    [480, 370],
    [480, 140],
    [680, 140],
    [680, 340],
    [750, 340],
  ],
  // 14: Fenda da Coroa Quebrada
  [
    [-20, 240],
    [150, 90],
    [320, 380],
    [470, 100],
    [600, 340],
    [750, 220],
  ],
];
var NM = [
    "Bosque",
    "Deserto",
    "Noite gelada",
    "Vulcão",
    "Abismo",
    "Jardim rosa",
    "Infinito",
    "Pântano venenoso",
    "Ruínas antigas",
    "Reino das nuvens",
    "Santuário Sagrado",
    "Ponte das Raízes Antigas",
    "Cidadela do Gelo Partido",
    "Fornalha do Primeiro Dragão",
    "Fenda da Coroa Quebrada",
  ],
  TH = [
    "",
    "#d99a3c99",
    "#3c5ad9bb",
    "#c0301099",
    "#5a1a9acc",
    "#ff7ac099",
    "#20a0a0aa",
    "#4a7a10bb",
    "#b09060bb",
    "#80c0ffbb",
    "#9b5effaa",
    "#1f7d4aaa",
    "#3878c8bb",
    "#d93818bb",
    "#7c24b8cc",
  ];
function save() {
  localStorage.setItem("bag", JSON.stringify(bag));
  localStorage.setItem("eqp", JSON.stringify(eqp));
  localStorage.setItem("ore", ore);
  localStorage.setItem("found", JSON.stringify(found));
  localStorage.setItem("meta", JSON.stringify(meta));
  localStorage.setItem("cris", cris);
  localStorage.setItem("cfg", JSON.stringify(cfg));
  localStorage.setItem("best", best);
  snapshot();
}
function pay() {
  if (S && S.wave && !S.paid) {
    S.paid = 1;
    cris += S.wave * 10;
    save();
  }
}
