const qualityNames = ["Baixa", "Média", "Alta"];
function quality() {
  return cfg.quality ?? (cfg.low ? 0 : 2);
}
function changeQuality() {
  cfg.quality = (quality() + 1) % 3;
  cfg.low = quality() === 0;
  save();
}
function hall() {
  if (mis.b >= 5 && !found.Seluneia) recruit(38);
  won = false;
  inG = false;
  S.over = true;
  pay();
  checkpoint();
  const start = () => chapter(Math.min(done, CH.length - 1));
  menu(
    "GUARDIÕES<small>DO CRISTAL</small>",
    `◆ ${cris} fragmentos　·　${done}/9 capítulos　·　∞ ${best}`,
    [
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
    ],
  );
  M.className = "hall";
  M.style.display = "grid";
  M.scrollTop = 0;
  M.querySelectorAll("button").forEach((button, n) => {
    button.style.animationDelay = Math.min(n * 45, 450) + "ms";
    if (n === 0) return;
    const icon = document.createElement("i");
    icon.className = "crest";
    icon.style.backgroundPosition =
      (((n - 1) % 4) * 100) / 3 + "% " + Math.floor((n - 1) / 4) * 50 + "%";
    button.prepend(icon);
  });
  for (let i = 0; i < [9, 18, 30][quality()]; i++) {
    const mote = document.createElement("i");
    mote.className = "dust";
    mote.style.cssText = `left:${(i * 31) % 53}vw;top:0;animation-delay:-${i * 0.773}s`;
    M.append(mote);
  }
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
    if (!b || b.disabled) return;
    sfx(1);
    fade.classList.remove("on");
    void fade.offsetWidth;
    fade.classList.add("on");
  },
  true,
);
(function menuFx() {
  const open = M.style.display !== "none";
  mb.style.display = open ? "block" : "none";
  if (open && S) scene();
  requestAnimationFrame(menuFx);
})();
function checkpoint() {
  keep("xp", xp);
  keep("mis", mis);
  save();
}
function suspendGame() {
  if (!S) return;
  if (!S.over) {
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
