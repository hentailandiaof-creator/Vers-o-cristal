function reset() {
  won = false;
  pay();
  if (typeof window !== "undefined" && window.BattleVFX3D && window.BattleVFX3D.clear) {
    window.BattleVFX3D.clear();
  }
  W = L == 6 ? 1e9 : L === 10 ? 5 : 15;
  path = MAPS[L];
  cur = null;
  makeBg();
  paintTerrain();
  S = {
    hp: L === 10 ? 5 : 20,
    gold: 240 + (L % 6) * 40,
    wave: 0,
    T: [],
    E: [],
    F: [],
    M: [],
    q: [],
    t: 0,
    sel: null,
    pause: false,
    speed: 1,
    bless: 0,
    ward: 0,
    fast: 0,
    frost: 0,
    hitStop: 0,
    ultBanner: null,
    over: false,
    sn: 0,
    wait: 12,
    shake: 0,
    _uiDirty: true,
  };
  if (typeof deactivate3DStage === "function") deactivate3DStage();
  else if (typeof Pira3D !== "undefined" && Pira3D.setActive) Pira3D.setActive(false);
  C.style.transform = cfg.cam2
    ? "perspective(900px) rotateX(24deg) scale(.98)"
    : "";
  P.key = null;
  P._selKey = "";
  P._barKey = "";
  if (typeof setMusicTheme === "function") setMusicTheme(L === 6 ? "infinite" : "battle", true);
  if (typeof setPauseDuck === "function") setPauseDuck(false);
  ui();
}
function menu(t, x, bs) {
  if (typeof deactivate3DStage === "function") deactivate3DStage();
  else if (typeof Pira3D !== "undefined" && Pira3D.setActive) Pira3D.setActive(false);
  if (typeof window !== "undefined" && window.BattleVFX3D && window.BattleVFX3D.setActive) {
    window.BattleVFX3D.setActive(false);
  }
  M.style.display = "flex";
  M.className = "";
  M.innerHTML = "<h1>" + t + "</h1><div>" + x + "</div>";
  bs.forEach(function (b) {
    var e = document.createElement("button");
    e.textContent = b[0];
    e.disabled = !!b[2];
    e.onclick = function () {
      sound();
      b[1]();
    };
    M.appendChild(e);
  });
}
function page(t, x, items) {
  menu(t, x, []);
  var d = document.createElement("div");
  d.className = "grid";
  M.appendChild(d);
  items.concat([["⬅ Voltar", home]]).forEach(function (b) {
    var e = document.createElement("button");
    e.textContent = b[0];
    e.disabled = !!b[2];
    e.onclick = function () {
      sound();
      b[1]();
    };
    d.appendChild(e);
  });
}
function locked(a) {
  return a.sec == 99 ? best < 100 : a.sec == 200 ? !found[a.n] : a.sec > done;
}
function team() {
  return (cfg.team || [0, 1, 2, 3, 4, 20]).filter(function (k) {
    return !locked(H[k]);
  });
}
function home() {
  won = false;
  pay();
  if (typeof setMusicTheme === "function") setMusicTheme("menu", true);
  menu(
    "✨ Guardiões do Cristal ✨",
    "💎 " +
      cris +
      "   Recorde infinito: " +
      best +
      "<br><small>Gerado no Claude</small>",
    [
      ["⚔ Jogar", stages],
      ["🎴 Equipe", squad],
      ["🎡 Roleta", roulette],
      ["💍 Equipamentos", gear],
      ["⬆ Melhorias", ups],
      ["👧 Personagens", album],
      ["⚙ Configurações", config],
    ],
  );
}
var mb = document.getElementById("mb");
