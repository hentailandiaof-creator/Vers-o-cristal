var xp = load("xp", {}),
  mis = load("mis", { k: 0, b: 0, w: 0, r: 0, got: {} });
function lv(k) {
  return Math.min(20, 1 + Math.floor(Math.sqrt((xp[k] || 0) / 40)));
}
function power(h) {
  var t = H[h.k].ty,
    n = S.T.filter(function (o) {
      return H[o.k].ty == t && !o.clone;
    }).length;
  return (1 + 0.03 * (lv(h.k) - 1)) * (n >= 3 ? 1.15 : 1);
}
function gain(e) {
  mis.k++;
  var k = e.owner ?? cur;
  if (e.boss) {
    mis.b++;
    cris += 25;
    if (mis.b >= 5 && !found.Seluneia)
      S.say = { a: "Novo reforço", b: recruit(38), t: 5 };
    S.F.push({ s: "+25 Fragmentos", x: e.x, y: e.y - 40, t: 1.5 });
  }
  if (k == null) return;
  S.T.filter((h) => H[h.k].ty >= 4 && !h.clone).forEach((h) => {
    if (h.k !== k) xp[h.k] = (xp[h.k] || 0) + 1;
  });
  var o = lv(k);
  xp[k] = (xp[k] || 0) + (e.boss ? 60 : 3);
  if (lv(k) > o)
    S.F.push({
      s: H[k].n + " subiu para Nv " + lv(k) + "!",
      x: e.x,
      y: e.y - 55,
      t: 1.6,
    });
  if (mis.k % 10 == 0 || e.boss) {
    keep("xp", xp);
    keep("mis", mis);
    save();
  }
}
var baseHit = hit;
hit = function (e, d) {
  if (cur != null && !e.shield) {
    var el = cur % 5;
    if (e.mk != null && e.mk != el && e.mkt > S.t) {
      var p = [e.mk, el].sort().join("");
      d *= 1.4;
      S.F.push({
        s:
          {
            "01": "Combustão!",
            "02": "Vapor!",
            12: "Florescer!",
            34: "Reação arcana!",
          }[p] || "Ressonância!",
        x: e.x,
        y: e.y - 38,
        t: 0.8,
      });
      burst(e.x, e.y, EC[el], 12);
      e.mk = null;
    } else {
      e.mk = el;
      e.mkt = S.t + 2;
    }
  }
  baseHit(e, d);
};
var MS = [
  ["Derrote 100 inimigos", "k", 100, 80],
  ["Derrote 500 inimigos", "k", 500, 250],
  ["Derrote 2000 inimigos", "k", 2000, 600],
  ["Derrote 5 chefes", "b", 5, 150],
  ["Vença 3 capítulos", "w", 3, 200],
  ["Gire a roleta 10 vezes", "r", 10, 100],
];
function missions() {
  page(
    "Missões",
    "💠 " + cris + " Fragmentos",
    MS.map(function (m, i) {
      var v = Math.min(mis[m[1]], m[2]),
        got = mis.got[i];
      return [
        (got ? "✔ " : "") + m[0] + " (" + v + "/" + m[2] + ") +" + m[3],
        function () {
          mis.got[i] = 1;
          cris += m[3];
          keep("mis", mis);
          save();
          missions();
        },
        got || v < m[2],
      ];
    }),
  );
}
function wiki() {
  page(
    "Enciclopédia",
    "<b>Inimigos</b>: Slime, Lobo, Golem, Morcego (voa), Xamã (cura), Slime duplo (divide), Fantasma (imune a controle), Esqueleto (escudo), Escorpião (veloz).<br><b>Chefes</b>: Devoradora (regenera), Rainha do Enxame (invoca), Titã Carmesim (escudo e atordoa).<br><b>Elementos</b>: Fogo vence Planta, Planta vence Água, Água vence Fogo; Luz e Trevas se enfrentam.<br><b>Reações</b>: dois elementos diferentes no mesmo inimigo em 2s dão +40%.<br><b>Sinergia</b>: 3 heroínas da mesma classe dão +15% de dano.<br><b>Skins</b>: Traje no nível 2 da heroína, Ascensão no nível 4.",
    [],
  );
}
