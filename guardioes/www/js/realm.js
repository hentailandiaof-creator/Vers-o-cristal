const qualityNames = ["Baixo", "Médio", "Alto", "Ultra"];
function quality() {
  var q = cfg.quality != null ? cfg.quality : (cfg.low ? 0 : 2);
  return Math.max(0, Math.min(3, q));
}
function changeQuality() {
  cfg.quality = (quality() + 1) % 4;
  cfg.low = quality() === 0;
  if (typeof Pira3D !== "undefined" && Pira3D.setQuality) Pira3D.setQuality(cfg.quality);
  save();
}

var hallSpotIdx = 0;

function hallSpotlights() {
  const list = [
    { id: 2, name: "Pira", tag: "Forjadora de Estrelas · Elfa", src: "art/processed/pira_c2_0_transparent.webp", glow: "#b87cff" },
    { id: 0, name: "Ren", tag: "Cavaleira do Cristal", src: "art/ren_c1_0.webp", glow: "#6ce4ff" },
    { id: 1, name: "Lia", tag: "Arqueira das Raízes", src: "art/lia_c1_0.webp", glow: "#8fff8c" },
    { id: 3, name: "Yuki", tag: "Desertora da Geada", src: "art/yuki_c1_0.webp", glow: "#7ce6ff" },
    { id: 4, name: "Hana", tag: "Sacerdotisa dos Sinos", src: "art/hana_c1_0.webp", glow: "#d8a8ff" },
    { id: 5, name: "Aoi", tag: "Lança Celeste", src: "art/aoi_c1_0.webp", glow: "#74b3ff" },
    { id: 8, name: "Rin", tag: "Estudiosa do Grimório", src: "art/processed/rin_c1_0_transparent.webp", glow: "#ff6ea0" },
    { id: 9, name: "Noa", tag: "Escudeira Ancestral", src: "art/processed/noa_c2_0_transparent.webp", glow: "#ffd96b" },
    { id: 35, name: "Draka", tag: "Chama Dracônica", src: "art/draka_c1_0.webp", glow: "#ff6a4a" },
    { id: 37, name: "Orvélia", tag: "Égide Imperial", src: "art/orvelia_c1_0.webp", glow: "#c47aff" },
  ];
  if (typeof ALT_SKIN_LIST !== "undefined") {
    ALT_SKIN_LIST.slice(0, 2).forEach((sc) => {
      list.push({
        name: sc.name,
        tag: sc.rarity + " · " + sc.heroName,
        src: sc.src,
        glow: sc.accent,
      });
    });
  }
  if (typeof SECRET_SKIN_LIST !== "undefined" && typeof own !== "undefined") {
    SECRET_SKIN_LIST.forEach((sc) => {
      if ((own[sc.heroId] || []).indexOf(sc.id) >= 0) {
        list.unshift({
          name: sc.name,
          tag: "Skin Secreta · " + sc.heroName,
          src: sc.src,
          glow: sc.accent,
        });
      }
    });
  }
  return list;
}

function hall() {
  if (mis.b >= 5 && !found.Seluneia) recruit(38);
  won = false;
  inG = false;
  if (typeof wasP !== "undefined") wasP = false;
  S.over = true;
  pay();
  checkpoint();
  if (typeof setMusicTheme === "function") setMusicTheme("menu");

  const start = () => chapter(Math.min(done, CH.length - 1));
  const items = [
    ["Jogar", start],
    ["Campanha", stages],
    [
      "Infinito",
      () => {
        L = 6;
        M.style.display = "none";
        reset();
      },
    ],
    ["Personagens", squad],
    ["Coleção", album],
    ["Inventário", gear],
    ["Roleta", roulette],
    ["Melhorias", ups],
    ["Missões", missions],
    ["Enciclopédia", wiki],
    ["Configurações", config],
  ];

  const q = quality();
  const spots = hallSpotlights();
  const curSpot = spots[hallSpotIdx % spots.length];
  const unlockedCount = typeof H !== "undefined" ? H.filter((a) => !locked(a)).length : 0;

  M.innerHTML = "";
  M.className = "hall";
  M.style.display = "grid";
  M.scrollTop = 0;

  // Ambient floating crystal shards & golden dust scaled by quality()
  const fx = document.createElement("div");
  fx.className = "hall-fx";
  const qIdx = Math.min(3, Math.max(0, q));
  const shardCount = [2, 4, 6, 8][qIdx];
  for (let i = 0; i < shardCount; i++) {
    const sh = document.createElement("i");
    sh.className = "crystal-shard";
    sh.style.cssText = `left:${6 + ((i * 17) % 46)}%;top:${14 + ((i * 21) % 62)}%;animation-delay:-${i * 1.1}s;transform:scale(${0.65 + (i % 3) * 0.25})`;
    fx.appendChild(sh);
  }
  const moteCount = [8, 16, 26, 36][qIdx];
  for (let i = 0; i < moteCount; i++) {
    const mote = document.createElement("i");
    mote.className = "dust";
    mote.style.cssText = `left:${(i * 31) % 94}vw;top:0;animation-delay:-${i * 0.773}s`;
    fx.appendChild(mote);
  }
  M.appendChild(fx);

  // Glassmorphic modern mobile RPG top status bar
  const topBar = document.createElement("header");
  topBar.className = "hall-topbar";
  topBar.innerHTML = `
    <div class="hall-brand">
      <span class="hall-crest-dot">◆</span>
      <div><strong>Guardiões do Cristal</strong><small>Edição Premium · ${unlockedCount}/${H.length} heroínas</small></div>
    </div>
    <div class="hall-currencies">
      <span class="hc-pill"><b>◆</b> ${cris}</span>
      <span class="hc-pill"><b>✦</b> ${done}/9</span>
      <span class="hc-pill"><b>∞</b> ${best}</span>
    </div>
  `;
  const audioBtn = document.createElement("button");
  audioBtn.type = "button";
  audioBtn.className = "hall-audio-btn";
  const isMusOn = cfg.mus !== 0 && !mute;
  audioBtn.textContent = isMusOn ? "♪ Som" : "✕ Mudo";
  audioBtn.title = "Ativar ou silenciar música";
  audioBtn.onclick = (e) => {
    e.stopPropagation();
    cfg.mus = cfg.mus === 0 ? 1 : 0;
    if (typeof sound === "function") sound();
    if (typeof gains === "function") gains();
    save();
    audioBtn.textContent = cfg.mus !== 0 && !mute ? "♪ Som" : "✕ Mudo";
  };
  topBar.appendChild(audioBtn);
  M.appendChild(topBar);

  // Left hero spotlight stage with glowing crystal pedestal & orbital rune ring
  const heroCol = document.createElement("div");
  heroCol.className = "hall-hero";
  heroCol.style.setProperty("--spot-glow", curSpot.glow);
  heroCol.innerHTML = `
    <div class="hall-halo"></div>
    <div class="hall-ring"></div>
    <div class="hall-pedestal"></div>
    <img class="hall-hero-img" src="${curSpot.src}" alt="${curSpot.name}">
    <div class="hall-spot-bar">
      <div><strong>${curSpot.name}</strong><span>${curSpot.tag}</span></div>
    </div>
  `;
  function applySpot(idx) {
    hallSpotIdx = (idx + spots.length) % spots.length;
    const next = spots[hallSpotIdx];
    heroCol.style.setProperty("--spot-glow", next.glow);
    const img = heroCol.querySelector(".hall-hero-img");
    img.style.opacity = "0";
    img.style.transform = "translateY(10px) scale(0.97)";
    setTimeout(() => {
      img.src = next.src;
      img.alt = next.name;
      img.style.opacity = "";
      img.style.transform = "";
    }, 110);
    heroCol.querySelector(".hall-spot-bar strong").textContent = next.name;
    heroCol.querySelector(".hall-spot-bar span").textContent = next.tag;
    heroCol.querySelectorAll(".hall-dot").forEach((d, di) => {
      d.classList.toggle("active", di === hallSpotIdx);
    });
  }
  const cycleBtn = document.createElement("button");
  cycleBtn.type = "button";
  cycleBtn.className = "hall-spot-btn";
  cycleBtn.textContent = "↻ Próxima";
  cycleBtn.onclick = () => applySpot(hallSpotIdx + 1);
  heroCol.querySelector(".hall-spot-bar").appendChild(cycleBtn);

  // Quick carousel dots
  const dots = document.createElement("div");
  dots.className = "hall-dots";
  spots.slice(0, 8).forEach((sp, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "hall-dot" + (i === hallSpotIdx % spots.length ? " active" : "");
    dot.setAttribute("aria-label", sp.name);
    dot.onclick = () => applySpot(i);
    dots.appendChild(dot);
  });
  heroCol.appendChild(dots);
  M.appendChild(heroCol);

  // Right modern glassmorphic command deck preserving all 11 actions
  const panel = document.createElement("div");
  panel.className = "hall-panel";

  const title = document.createElement("h1");
  title.innerHTML = "GUARDIÕES<small>DO CRISTAL</small>";
  panel.appendChild(title);

  const sub = document.createElement("div");
  sub.className = "hall-stats";
  sub.innerHTML = `<span>◆ ${cris} fragmentos</span><span>✦ ${done}/9 capítulos</span><span>∞ Recorde ${best}</span>`;
  panel.appendChild(sub);

  const grid = document.createElement("div");
  grid.className = "hall-actions";
  const subLabels = [
    "",
    "9 capítulos",
    "Sobrevivência",
    "Equipe & skins",
    "Álbum & galeria",
    "Relíquias",
    "Invocação",
    "Evoluir",
    "Recompensas",
    "Lore & skins",
    "Áudio & vídeo",
  ];
  items.forEach(([label, fn], n) => {
    const button = document.createElement("button");
    button.style.animationDelay = Math.min(n * 30, 320) + "ms";
    button.onclick = fn;
    if (n === 0) {
      button.className = "hall-play";
      button.innerHTML = `<span>${label}</span>`;
    } else {
      const icon = document.createElement("i");
      icon.className = "crest";
      icon.style.backgroundPosition =
        (((n - 1) % 4) * 100) / 3 + "% " + Math.floor((n - 1) / 4) * 50 + "%";
      const txt = document.createElement("span");
      txt.className = "ha-txt";
      txt.innerHTML = `<b>${label}</b><small>${subLabels[n] || ""}</small>`;
      button.append(icon, txt);
      if (label === "Roleta") button.classList.add("ha-accent-rose");
      if (label === "Enciclopédia") button.classList.add("ha-accent-cyan");
    }
    grid.appendChild(button);
  });
  panel.appendChild(grid);
  M.appendChild(panel);
}

window.home = hall;
const oldConfig = config;
config = function () {
  oldConfig();
  const q = document.createElement("button");
  q.textContent = "Gráficos: " + qualityNames[quality()];
  q.onclick = () => {
    changeQuality();
    config();
  };
  M.lastChild.prepend(q);
};
const fade = document.createElement("div");
fade.id = "fade";
document.body.appendChild(fade);
let hovBtn = null,
  hovT = 0;
M.addEventListener("pointerover", function (e) {
  const b = e.target.closest("button");
  if (!b || b === hovBtn) return;
  hovBtn = b;
  if (b.disabled) return;
  const n = performance.now();
  if (n - hovT > 90) {
    hovT = n;
    tone("hov", 920, 1180, 0.045, "sine", 0.018);
  }
});
M.addEventListener("pointerout", function (e) {
  if (e.target.closest("button") === hovBtn) hovBtn = null;
});
M.addEventListener(
  "click",
  function (e) {
    const b = e.target.closest("button");
    if (
      !b ||
      b.disabled ||
      b.classList.contains("hall-spot-btn") ||
      b.classList.contains("hall-dot") ||
      b.classList.contains("hall-audio-btn")
    )
      return;
    sfx(1);
    fade.classList.remove("on");
    void fade.offsetWidth;
    fade.classList.add("on");
  },
  true,
);
(function menuFx() {
  const open = M.style.display !== "none";
  const use3d = typeof Pira3D !== "undefined" && Pira3D.isActive && Pira3D.isActive();
  mb.style.display = open && !use3d ? "block" : "none";
  if (open && !use3d && S) scene();
  if (open) requestAnimationFrame(menuFx);
  else setTimeout(() => requestAnimationFrame(menuFx), 220);
})();
function checkpoint() {
  keep("xp", xp);
  keep("mis", mis);
  save();
}
function suspendGame() {
  if (!S) return;
  if (M.style.display === "none" && !S.over) {
    S.pause = true;
    wasP = true;
    ui();
  }
  AC?.suspend();
  checkpoint();
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) suspendGame();
  else if (!mute) AC?.resume();
});
window.addEventListener("pagehide", suspendGame);
if (!window.A && window.speechSynthesis)
  window.A = {
    say(text, pitch, volume) {
      const voice = new SpeechSynthesisUtterance(text);
      voice.lang = "pt-BR";
      voice.volume = volume;
      voice.pitch = pitch;
      speechSynthesis.cancel();
      speechSynthesis.speak(voice);
    },
  };
