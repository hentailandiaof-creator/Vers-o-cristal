var TIER = [
    ["Comum", 45, [1, 9], "#9ab"],
    ["Raro", 32, [2, 7, 10], "#49f"],
    ["Épico", 18, [3, 8, 11], "#b6f"],
    ["Lendário", 5, [4, 12], "#fc3"],
  ],
  hist = load("hist", []),
  pity = load("pity", 0);
function tierOf(n) {
  return (
    TIER.filter(function (t) {
      return t[2].indexOf(n) >= 0;
    })[0] || ["Mítico", 0, [], "#f46"]
  );
}
function card(r, i) {
  var t = tierOf(r[1]),
    b = document.createElement("div");
  b.style.cssText =
    "border:3px solid " +
    t[3] +
    ";border-radius:8px;background:#241a48;font-size:10px;width:92px;animation:pop .4s both;animation-delay:" +
    i * 0.18 +
    "s";
  b.appendChild(prev(r[0], r[1], false, 64));
  b.insertAdjacentHTML(
    "beforeend",
    "<br>" +
      H[r[0]].n +
      "<br>" +
      SK[r[1]][0] +
      '<br><b style="color:' +
      t[3] +
      '">' +
      t[0] +
      (r[2] ? " · repetida +30" : "") +
      "</b>",
  );
  return b;
}
function roulette(res) {
  var has = Array.isArray(res);
  page(
    "Roleta de Skins",
    "💠 " +
      cris +
      " Fragmentos · Comum 45% · Raro 32% · Épico 18% · Lendário 5% · Repetida +30<br>Épico ou melhor garantido em até " +
      (10 - pity) +
      " giros · Na garantia: 95% épico e 5% lendário",
    [
      [
        "1x (100)",
        function () {
          spin(1, 100);
        },
        cris < 100,
      ],
      [
        "5x (450)",
        function () {
          spin(5, 450);
        },
        cris < 450,
      ],
      [
        "10x (850)",
        function () {
          spin(10, 850);
        },
        cris < 850,
      ],
      [
        "Histórico",
        function () {
          roulette(hist.slice(-20).reverse());
        },
      ],
    ],
  );
  if (has) {
    var d = M.children[M.children.length - 1];
    res.forEach(function (r, i) {
      d.appendChild(card(r, i));
    });
  }
}
function spin(n, cost) {
  if (cris < cost) return;
  cris -= cost;
  var out = [];
  for (var i = 0; i < n; i++) {
    var x = Math.random() * 100,
      t = x < 45 ? 0 : x < 77 ? 1 : x < 95 ? 2 : 3;
    if (pity >= 9 && t < 2) t = 2;
    pity = t >= 2 ? 0 : pity + 1;
    var s = TIER[t][2][Math.floor(Math.random() * TIER[t][2].length)],
      k = roll(1, 1)[0],
      dup = (own[k] || []).indexOf(s) >= 0;
    if (dup) cris += 30;
    else give(k, s);
    out.push([k, s, dup ? 1 : 0]);
    mis.r++;
  }
  hist = hist.concat(out).slice(-30);
  keep("hist", hist);
  keep("pity", pity);
  keep("mis", mis);
  save();
  hsfx(n, 1);
  roulette(out);
}
