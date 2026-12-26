function btn(t, f, off) {
  var b = document.createElement("button");
  b.textContent = t;
  b.disabled = !!off;
  b.onclick = function () {
    f();
    ui();
  };
  P.appendChild(b);
  return b;
}
function free(p) {
  return (
    p.y > 52 &&
    p.x > 8 &&
    p.x < 792 &&
    path.every(function (b, i) {
      if (!i) return true;
      var a = path[i - 1],
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        t = Math.max(
          0,
          Math.min(
            1,
            ((p.x - a[0]) * dx + (p.y - a[1]) * dy) / (dx * dx + dy * dy),
          ),
        );
      return Math.hypot(p.x - a[0] - t * dx, p.y - a[1] - t * dy) > 22;
    })
  );
}
function ui() {
  var h = S.sel,
    busy = S.q.length || S.E.length,
    key = [
      S.pick,
      h && h.x,
      h && h.y,
      h && h.k,
      h && h.l,
      S.pause,
      S.speed,
      mute,
      !!busy,
      H.map(function (a) {
        return +(S.gold >= a.c);
      }),
      h && h.fu,
      S.T.length,
      h && h.k != null && S.gold >= Math.round(H[h.k].c * h.l * 0.9),
    ].join();
  if (P.key == key) return;
  var sc = P.scrollTop;
  P.key = key;
  P.innerHTML = "";
  btn("Próxima onda", next, busy || S.wave >= W);
  btn(S.pause ? "Continuar" : "Pausar", function () {
    S.pause = !S.pause;
  });
  btn("Velocidade " + S.speed + "x", function () {
    S.speed = (S.speed % 3) + 1;
  });
  btn(mute ? "🔇 Som desligado" : "🔊 Som ligado", function () {
    mute = !mute;
    if (AC) mute ? AC.suspend() : AC.resume();
  });
  btn("Equipe", function () {
    inG = true;
    squad();
  });
  btn("Menu", function () {
    inG = false;
    S.over = true;
    C.style.transform = "";
    home();
  });
  var br = document.getElementById("bar");
  br.innerHTML = "";
  team().forEach(function (k) {
    var a = H[k],
      e = document.createElement("div");
    e.className =
      "card" + (S.pick === k ? " on" : "") + (S.gold < a.c ? " no" : "");
    e.appendChild(face(k, 56, 56, 0.85));
    var t = document.createElement("b");
    t.textContent = a.c;
    e.appendChild(t);
    e.onclick = function () {
      S.pick = S.pick === k ? null : k;
      S.sel = null;
      ui();
    };
    br.appendChild(e);
  });
  if (h) {
    var a = H[h.k],
      u = Math.round(a.c * h.l * 0.9);
    var ml = meta[h.k] || 1,
      dm = function (l) {
        return Math.round(
          a.d *
            (1 + 0.7 * (l - 1)) *
            (1 + 0.08 * (ml - 1)) *
            (1 + bonus(h.k, 0)) *
            power(h) *
            (h.fu || 1),
        );
      },
      rg = Math.round(a.r * (1 + bonus(h.k, 2))),
      sp = a.cd / (1 + bonus(h.k, 1)),
      nx = h.l < a.max,
      R = function (n, v, w) {
        return (
          "<div><span>" +
          n +
          "</span><b>" +
          v +
          (w ? " <i>› " + w + "</i>" : "") +
          "</b></div>"
        );
      };
    P.insertAdjacentHTML(
      "beforeend",
      '<div class="st"><h4>' +
        a.n +
        " · Nv " +
        h.l +
        "/" +
        a.max +
        "</h4>" +
        R("⚔ Dano", dm(h.l), nx && dm(h.l + 1)) +
        R("◎ Alcance", rg) +
        R("⏳ SPA", sp.toFixed(2) + "s") +
        R("★ Crítico", h.k % 6 == 0 ? "25%" : "-") +
        R(
          "✹ DPS",
          Math.round(dm(h.l) / sp),
          nx && Math.round(dm(h.l + 1) / sp),
        ) +
        R("◆ Ataque", h.sh != null ? SH[h.sh] : "Base") +
        "</div>",
    );
    var o = S.T.filter(function (o) {
      return o != h && near(o, h, 90);
    })[0];
    if (best >= 50 && o && a.ty < 4 && !h.fu)
      btn("Fundir com " + H[o.k].n, function () {
        h.fu = 1.3 + (H[o.k].d * (1 + 0.7 * (o.l - 1))) / (a.d || 1);
        h.paid += o.paid;
        S.T.splice(S.T.indexOf(o), 1);
      });
    if (h.l < a.max)
      btn(
        "Melhorar " + u,
        function () {
          S.gold -= u;
          h.paid += u;
          h.l++;
          h.sh = Math.floor(Math.random() * 4);
          S.F.push({
            s: "Novo ataque: " + SH[h.sh],
            x: h.x,
            y: h.y - 40,
            t: 1.4,
          });
          sfx(4);
        },
        S.gold < u,
      );
    h.b = btn(
      a.s,
      function () {
        special(h);
      },
      h.sc > 0 || S.pause,
    );
    h.b.className = "ability";
    if (!h.clone) {
      h.ult = btn(
        "Suprema",
        function () {
          ultimate(h);
        },
        true,
      );
      h.ult.className = "ability";
    }
    btn("Vender +" + Math.floor(h.paid * 0.6), function () {
      S.gold += Math.floor(h.paid * 0.6);
      S.T.splice(S.T.indexOf(h), 1);
      S.sel = null;
    });
  }
  P.scrollTop = sc;
}
C.onclick = function (ev) {
  var p = {
    x: (ev.offsetX * 800) / C.clientWidth,
    y: (ev.offsetY * 450) / C.clientHeight,
  };
  var t = S.T.filter(function (h) {
      return near(h, p, 26);
    })[0],
    k = S.pick;
  if (t) {
    S.sel = t;
    S.pick = null;
  } else if (k != null) {
    var a = H[k];
    if (!free(p))
      S.F.push({ s: "Não dá para colocar no caminho", x: p.x, y: p.y, t: 1 });
    else if (S.gold >= a.c && !S.pause) {
      S.gold -= a.c;
      S.sel = { x: p.x, y: p.y, k: k, l: 1, cd: 0, sc: 0, stun: 0, paid: a.c };
      S.T.push(S.sel);
      S.pick = null;
      sfx(4);
    }
  } else S.sel = null;
  ui();
  P.scrollTop = 0;
};
