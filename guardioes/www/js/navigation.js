function reset() {
  won = false;
  pay();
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
    q: [],
    t: 0,
    sel: null,
    pause: false,
    speed: 1,
    bless: 0,
    over: false,
    sn: 0,
    wait: 12,
    shake: 0,
  };
  C.style.transform = cfg.cam2
    ? "perspective(900px) rotateX(24deg) scale(.98)"
    : "";
  P.key = null;
  ui();
}
function menu(t, x, bs) {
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
