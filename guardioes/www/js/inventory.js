var RK = ["D", "C", "B", "A", "S"],
  RC = ["#999", "#4c8", "#49f", "#b6f", "#fc3"],
  IT = ["Espada", "Botas", "Lente"],
  IS = ["dano", "ataque", "alcance"],
  bag = JSON.parse(localStorage.getItem("bag") || "[]"),
  eqp = JSON.parse(localStorage.getItem("eqp") || "{}"),
  ore = +localStorage.getItem("ore") || 0,
  found = JSON.parse(localStorage.getItem("found") || "{}");
function val(it) {
  return 0.05 + it.rk * 0.05 + it.lv * 0.03;
}
function bonus(k, t) {
  var it = bag[eqp[k]];
  return it && it.t == t ? val(it) : 0;
}
function loot(df) {
  var rk = Math.min(
    4,
    Math.floor(Math.random() * 2.5) + Math.floor(Math.random() * (df + 1)),
  );
  bag.push({
    t: Math.floor(Math.random() * 3),
    ty: Math.floor(Math.random() * 7),
    rk: rk,
    lv: 0,
  });
  ore += 8 + df * 6;
  save();
}
function gear() {
  if (typeof setMusicTheme === "function") setMusicTheme("arsenal");
  page(
    "Equipamentos",
    "Minério: " +
      ore +
      "<br>Toque numa heroína para equipar, ou num item para melhorar.",
    team().map(function (k) {
      return [
        "🎽 Equipar " + H[k].n,
        function () {
          equip(k);
        },
      ];
    }),
  );
  var d = M.children[M.children.length - 1];
  bag.forEach(function (it, i) {
    var e = document.createElement("button"),
      o = Object.keys(eqp).filter(function (k) {
        return eqp[k] == i;
      })[0];
    e.innerHTML =
      '<b style="color:' +
      RC[it.rk] +
      '">' +
      RK[it.rk] +
      "</b> " +
      (it.name || ["⚔", "👢", "🔍"][it.t]) +
      " +" +
      it.lv +
      "<br><small>" +
      TY[it.ty] +
      (o != null ? " · " + H[o].n : "") +
      "</small>";
    e.style.cssText =
      "width:105px!important;height:62px;border:4px solid " +
      RC[it.rk] +
      ";background:#241a48!important;color:#fff;animation:none";
    e.onclick = function () {
      item(i);
    };
    d.appendChild(e);
  });
}
function item(i) {
  var it = bag[i],
    o = Object.keys(eqp).filter(function (k) {
      return eqp[k] == i;
    })[0],
    c = 10 * (it.lv + 1),
    l = H.map(function (a, k) {
      return k;
    }).filter(function (k) {
      return H[k].ty == it.ty && !locked(H[k]);
    });
  page(
    (it.name || IT[it.t]) + " " + RK[it.rk] + " +" + it.lv,
    "+" +
      Math.round(val(it) * 100) +
      "% de " +
      IS[it.t] +
      "<br>" +
      TY[it.ty] +
      " · Minério: " +
      ore,
    [
      [
        "Em: " + (o != null ? H[o].n : "ninguém"),
        function () {
          var n = l[l.indexOf(+o) + 1];
          if (o != null) delete eqp[o];
          if (n != null) eqp[n] = i;
          save();
          item(i);
        },
      ],
      [
        "Melhorar (" + c + " minério)",
        function () {
          ore -= c;
          it.lv++;
          save();
          item(i);
        },
        ore < c || it.lv >= 10,
      ],
      ["Outros itens", gear],
    ],
  );
}
function equip(k) {
  var l = [];
  bag.forEach(function (it, i) {
    if (it.ty == H[k].ty) {
      var o = Object.keys(eqp).filter(function (q) {
        return eqp[q] == i;
      })[0];
      l.push([
        (eqp[k] == i ? "✔ " : "") +
          (it.name || IT[it.t]) +
          " " +
          RK[it.rk] +
          " +" +
          it.lv +
          " (+" +
          Math.round(val(it) * 100) +
          "% " +
          IS[it.t] +
          ")" +
          (o != null && o != k ? " · em " + H[o].n : ""),
        function () {
          if (o != null) delete eqp[o];
          if (o != k) eqp[k] = i;
          save();
          equip(k);
        },
      ]);
    }
  });
  page(
    "Equipar " + H[k].n,
    l.length
      ? "Toque para colocar ou tirar."
      : "Sem itens para " + TY[H[k].ty] + ". Vença fases para ganhar.",
    l.concat([
      [
        "Ver heroína",
        function () {
          detail(k);
        },
      ],
    ]),
  );
}
if (!bag.length) {
  [0, 1, 2, 3, 4].forEach(function (ty) {
    bag.push({ t: ty % 3, ty: ty, rk: 0, lv: 0 });
  });
}
