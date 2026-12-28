const talents = load("talents", {}),
  secrets = load("secrets", {});
const origins = [
  "Ren perdeu a irmã quando o primeiro selo cedeu. Agora guarda a última ponte de Íria.",
  "Lia abandonou a corte das raízes ao ouvir um pedido de socorro vindo de uma flecha partida.",
  "Pira aprendeu com os ferreiros do céu a chamar estrelas sem queimar as florestas.",
  "Yuki desertou dos Vigias do Gelo para libertar os nomes presos na neve.",
  "Hana recolhia as lembranças dos viajantes em sinos de vidro até um deles tocar sozinho.",
  "Aoi manteve a fronteira norte por três invernos, à espera de uma carta que nunca chegou.",
  "Mika segue rastros de pólvora azul desde a queda da Torre do Sal.",
  "Suzu esconde mapas das passagens geladas nas dobras dos leques.",
  "Rin abriu o livro sem capa e trocou sua sombra por uma única resposta.",
  "Noa herdou o escudo de uma cidade inteira que esqueceu o próprio nome.",
  "Emi criou alcateias de sonhos para encontrar as crianças perdidas de Íria.",
  "Kira caça os mensageiros do Eclipse para desfazer uma antiga dívida.",
  "Sora conduzia navios pelas rotas do vento antes de o céu se partir.",
  "Juno despertou os gigantes de argila ao tocar uma canção de ninar.",
  "Tomo ri antes de cada golpe: foi assim que quebrou o juramento do medo.",
  "Vivi busca um antídoto para o veneno que cristalizou sua vila.",
  "Nami carrega a última onda do mar suspenso numa concha de jade.",
  "Aurora renasce no mesmo amanhecer até conseguir salvar o bosque.",
  "Umbra cortou a ligação com a Ordem do Eclipse, mas ainda ouve seus sussurros.",
  "Celeste cataloga estrelas apagadas para devolver sua luz às famílias de Íria.",
  "Midas compra memórias esquecidas e as devolve sem cobrar dos antigos donos.",
  "Mira perseguiu o próprio reflexo até encontrar a porta da Dimensão Sombria.",
  "Noell construiu um coração de cobre para a fortaleza adormecida.",
  "Lyra enxerga futuros possíveis na fumaça das fogueiras extintas.",
  "Elena curou o primeiro sobrevivente da corrupção e jurou voltar pelo restante.",
  "Sigrid tece promessas na trança que trouxe da Cidade Celestial.",
  "Astraea mantém o tempo em movimento desde a primeira vigília sem fim.",
  "Vera descobriu que o gelo da cratera guarda vozes de séculos passados.",
  "Sylva protege a única semente que ainda reconhece a voz do primeiro cristal.",
  "Iris dança para revelar pontes que só existem sob o luar.",
  "Dalia deixou seu trono para pedir paz aos guardiões do Templo.",
  "Lilith fugiu do Abismo levando consigo o nome verdadeiro da Devoradora.",
  "Ossos não lembra da própria morte. Cada disparo devolve uma palavra de sua história.",
  "Eco ouviu uma segunda voz no cristal e passou a dividir o próprio corpo.",
  "Mimi copia gestos para guardar técnicas de mestres que a corrupção levou.",
  "Draka selou o último ovo de dragão no coração do vulcão.",
];
function portrait(k) {
  const p = document.createElement("button");
  p.className = "portrait";
  const hero = H[k];
  p.setAttribute("aria-label", hero ? hero.n : "#" + k);
  const image = document.createElement("span");
  if (k >= 40 && hero) {
    const rc = typeof getHeroRace === "function" ? getHeroRace(k) : null;
    image.style.background = `radial-gradient(circle at 35% 30%, ${hero.col}, #1e103c 80%)`;
    image.style.display = "inline-flex";
    image.style.alignItems = "center";
    image.style.justifyContent = "center";
    image.style.color = hero.divine ? "#ffe478" : "#fff";
    image.style.fontSize = "22px";
    image.textContent = (rc && rc.icon) || (hero.divine ? "✺" : "✦");
  } else {
    image.style.backgroundImage = `url(art/party${Math.floor(k / 12)}.webp)`;
    image.style.backgroundPosition = `${((k % 4) * 100) / 3}% ${Math.floor((k % 12) / 4) * 50}%`;
    if (k >= 36) {
      image.style.backgroundSize = "200% 200%";
      image.style.backgroundPosition =
        (k % 2) * 100 + "% " + Math.floor((k - 36) / 2) * 100 + "%";
    }
  }
  p.append(image, hero ? hero.n : "#" + k);
  return p;
}
function mastery(k) {
  const a = H[k],
    branch = talents[k] || 0;
  page(
    a.n + " · Talentos",
    origins[k] +
      "<br>" +
      EL[k % 5] +
      " · Nv " +
      lv(k) +
      " · " +
      (xp[k] || 0) +
      " EXP<br>Escolha um caminho a partir do nível 2. Troca livre.",
    [
      [
        (branch === 1 ? "✔ " : "") + "Pulso: +25% de carga",
        () => selectBranch(1),
        lv(k) < 2,
      ],
      [
        (branch === 2 ? "✔ " : "") + "Foco: −20% de recarga especial",
        () => selectBranch(2),
        lv(k) < 2,
      ],
      ["Nv 6 · Maestria: +2 de escudo por suprema", () => {}, true],
      ["Ficha", () => detail(k)],
    ],
  );
  function selectBranch(b) {
    talents[k] = b;
    keep("talents", talents);
    save();
    mastery(k);
  }
}
const chapters = stages;
stages = function () {
  chapters();
  const b = document.createElement("button");
  b.textContent = done ? "Santuário do Eco" : "Santuário · vença a Floresta";
  b.disabled = !done;
  b.onclick = ritual;
  M.lastChild.prepend(b);
};
MAPS.push([
  [-20, 380],
  [110, 380],
  [110, 90],
  [365, 90],
  [365, 335],
  [570, 335],
  [570, 160],
  [750, 160],
]);
NM.push("Santuário do Eco");
TH.push("#573fb066");
function ritual() {
  page(
    "Santuário do Eco",
    "Os cristais nasceram quando nove reinos dividiram a memória do mundo. A Ordem do Eclipse quer apagar o passado. Ren: “Protejam o que ainda lembramos.”<br>Desafio: 5 ondas, 5 de vida. Primeira vitória: Orvélia, Relíquia do Eco (+25% de dano para lutadoras) e 200 fragmentos, garantidos.",
    [
      [
        "Defender o santuário",
        () => {
          L = 10;
          M.style.display = "none";
          reset();
        },
      ],
      ["Campanha", stages],
    ],
  );
}
function sanctuaryReward() {
  if (secrets.ritual) return "O selo resistiu.";
  secrets.ritual = true;
  keep("secrets", secrets);
  cris += 200;
  bag.push({ t: 0, ty: 0, rk: 4, lv: 0, name: "Relíquia do Eco" });
  save();
  return "Relíquia do Eco e 200 fragmentos recebidos!" + recruit(37);
}
const codex = wiki;
wiki = function () {
  codex();
  M.children[1].insertAdjacentHTML(
    "beforeend",
    "<br><b>Segredos</b>: Aurora, Umbra e Celeste nos capítulos 1–3. Astraea na onda 100 do Infinito. Lilith e Ossos por vitória de campanha, conforme a dificuldade. Orvélia: Santuário do Eco. Seluneia: 5 chefes derrotados. Tavren: vencer o Reino dos Cristais com 15 ou mais de vida. Todos garantidos. Nenhum giro libera personagens.<br><b>Trajes</b>: níveis 2, 4 e 6. Em batalha, toque na unidade para usar seu especial ou suprema.",
  );
};
// IDs anexados: os índices 0–35 da v15 nunca mudam.
const recruits = [
  [
    "Nélion",
    0,
    85,
    "#ece4dc",
    "#158497",
    "5300",
    "Voto das marés",
    "Guardião paciente que forjou a própria espada com o sino da primeira ponte.",
  ],
  [
    "Orvélia",
    1,
    115,
    "#923926",
    "#ba732d",
    "4111",
    "Ritmo de cobre",
    "Relojoeira obstinada. Calculou a órbita de uma flecha capaz de atravessar o Eclipse.",
  ],
  [
    "Seluneia",
    4,
    120,
    "#c4abfc",
    "#9656c9",
    "1515",
    "Canto do regresso",
    "Curandeira curiosa. Toca os sinos dos desaparecidos até ouvir uma resposta.",
  ],
  [
    "Tavren",
    3,
    125,
    "#363777",
    "#5aa6cb",
    "2054",
    "Maré de vidro",
    "Cartógrafo irônico que congelou uma tempestade para estudar seus ventos.",
  ],
];
recruits.forEach(([n, ty, c, hair, col, code, s, story], i) => {
  const [r, d, cd] = B[ty];
  H.push({
    n,
    ty,
    c,
    hair,
    col,
    st: 0,
    r,
    d: d * 1.25,
    cd,
    air: ty > 0 && ty < 4,
    sp: 0,
    slow: ty === 3,
    b: 1.27,
    w: K[ty],
    s,
    sec: i === 0 ? 0 : 200,
    max: 5,
  });
  DS.push(story);
  LK.push(code);
  origins.push(story);
  NMS.push(s);
});
function recruit(id) {
  const name = H[id].n;
  if (found[name]) return "";
  found[name] = 1;
  save();
  return " · " + name + " entrou para a equipe!";
}
