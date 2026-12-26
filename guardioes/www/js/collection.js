function stages() {
  page(
    "Fases",
    "Dificuldade maior = mais drops",
    [
      [
        "⚠ " + DIF[cfg.dif || 0],
        function () {
          cfg.dif = ((cfg.dif || 0) + 1) % 4;
          save();
          stages();
        },
      ],
    ].concat(
      NM.map(function (n, i) {
        var lock = i != 6 && (i < 6 ? i : i - 1) > done;
        return [
          (lock ? "🔒 " : "") + n,
          function () {
            L = i;
            M.style.display = "none";
            reset();
          },
          lock,
        ];
      }),
    ),
  );
}
function ups() {
  var vis = [];
  page(
    "Melhorias",
    "💎 " + cris + " · nível 3: rajada · nível 6: debuff · nível 9: atordoa",
    H.map(function (a, k) {
      var l = meta[k] || 1,
        c = 40 * l;
      if (locked(a)) return ["🔒 ???", home, true];
      return [
        a.n + " Nv" + l + (l < 10 ? " (" + c + "💎)" : " MÁX"),
        function () {
          cris -= c;
          meta[k] = l + 1;
          save();
          ups();
        },
        l >= 10 || cris < c || locked(a),
      ];
    }),
  );
}
function config() {
  page(
    "Configurações",
    'Música <input id="mv" type="range"><br>Golpes e vozes <input id="sv" type="range">',
    [
      ["mus", "Música", 1],
      ["sfx", "Efeitos", 1],
      ["voz", "Vozes", 1],
      ["cam2", "Câmera inclinada", 0],
      ["st", "Estatísticas", 1],
    ].map(function (o) {
      var on = cfg[o[0]] == null ? o[2] : cfg[o[0]];
      return [
        o[1] + ": " + (on ? "ligado" : "desligado"),
        function () {
          cfg[o[0]] = on ? 0 : 1;
          save();
          config();
        },
      ];
    }),
  );
  ["mv", "sv"].forEach(function (id) {
    var e = document.getElementById(id);
    e.value = (cfg[id] == null ? 1 : cfg[id]) * 100;
    e.oninput = function () {
      cfg[id] = e.value / 100;
      gains();
      save();
    };
  });
}
function face(k, w, ht, sc) {
  var c = document.createElement("canvas");
  c.width = w;
  c.height = ht;
  var o = g;
  g = c.getContext("2d");
  g.translate(w / 2, ht / 2 - 4);
  g.scale(sc, sc);
  chibi({ k: k, x: 0, y: 0, l: 0 });
  g = o;
  return c;
}
var slot = 0,
  inG = false;
function squad() {
  var t = team(),
    extra = inG
      ? [
          [
            "▶ Voltar à partida",
            function () {
              inG = false;
              M.style.display = "none";
              S.pick = null;
              P.key = null;
              ui();
            },
          ],
        ]
      : [];
  page(
    "Monte sua equipe",
    "1) Toque num dos 6 espaços. 2) Toque na heroína que vai nele.",
    extra,
  );
  var d = M.children[M.children.length - 1],
    row = document.createElement("div");
  row.style.cssText = "width:100%;display:flex;justify-content:center;gap:5px";
  d.appendChild(row);
  for (var n = 0; n < 6; n++)
    (function (n) {
      var c =
        t[n] != null
          ? face(t[n], 60, 60, 0.85)
          : document.createElement("canvas");
      if (t[n] == null) {
        c.width = 60;
        c.height = 60;
      }
      c.style.cssText =
        "border:3px solid " +
        (slot == n ? "#fff" : "#ffd05a66") +
        ";border-radius:10px;background:#000a";
      c.onclick = function () {
        slot = n;
        squad();
      };
      row.appendChild(c);
    })(n);
  H.forEach(function (a, k) {
    if (locked(a)) return;
    var c = face(k, 60, 60, 0.85);
    c.style.cssText =
      "border-radius:10px;background:" +
      (t.indexOf(k) < 0 ? "#0006" : "#2a7a4a");
    c.onclick = function () {
      var i = t.indexOf(k),
        n = Math.min(slot, t.length);
      if (i >= 0) {
        t[i] = t[n];
        t[n] = k;
        if (t[i] == null) t.splice(i, 1);
      } else t[n] = k;
      cfg.team = t.filter(function (v) {
        return v != null;
      });
      save();
      slot = (n + 1) % 6;
      squad();
    };
    d.appendChild(c);
  });
}
function album() {
  page("Personagens", "Toque para ver detalhes.", []);
  var d = M.children[M.children.length - 1] || M;
  TY.forEach(function (n, y) {
    var t = document.createElement("h3");
    t.style.width = "100%";
    t.textContent = n;
    d.appendChild(t);
    H.forEach(function (a, k) {
      if (a.ty != y) return;
      var c = locked(a) ? document.createElement("button") : portrait(k);
      if (locked(a)) {
        c.textContent = "🔒 ???";
        c.style.width = "70px";
      } else
        c.onclick = function () {
          detail(k);
        };
      d.appendChild(c);
    });
  });
}
function detail(k) {
  var a = H[k],
    an = 0,
    px = null,
    c = document.createElement("canvas");
  c.width = 200;
  c.height = 200;
  menu(
    a.n + " " + a.w,
    TY[a.ty] +
      " · Dano " +
      Math.round(a.d) +
      " · Alcance " +
      a.r +
      " · Ataques/s " +
      (1 / a.cd).toFixed(1) +
      "<br>Especial: " +
      a.s +
      " · Nível máx. " +
      a.max +
      "<br>" +
      DS[k] +
      " " +
      KD[a.ty] +
      "." +
      (a.ty < 4 ? "<br>" + TR[k % 6] : "") +
      "<br>Arraste para girar",
    [
      [
        "Skin " +
          (skinlist(k).indexOf(eqs[k] || 0) + 1) +
          "/" +
          skinlist(k).length +
          (lv(k) < 4 ? " (nv " + lv(k) + ")" : "") +
          ": " +
          (eqs[k] ? skin(k, eqs[k])[0] : "Original"),
        function () {
          var l = skinlist(k);
          eqs[k] = l[(l.indexOf(eqs[k] || 0) + 1) % l.length];
          localStorage.setItem("eqs", JSON.stringify(eqs));
          detail(k);
        },
      ],
      [
        "Talentos e história",
        function () {
          mastery(k);
        },
      ],
      [
        "🎽 Equipar",
        function () {
          equip(k);
        },
      ],
      ["⬅ Voltar", album],
    ],
  );
  M.insertBefore(c, M.children[2]);
  M.className = "det";
  M.style.display = "grid";
  var cx = c.getContext("2d"),
    auto = true;
  c.width = 600;
  c.height = 760;
  c.style.touchAction = "none";
  function r() {
    var t = performance.now() / 1000;
    illu(cx, k, auto ? Math.sin(t * 0.7) * 0.75 : an, t);
  }
  (function turn() {
    if (!c.isConnected) return;
    r();
    requestAnimationFrame(turn);
  })();
  c.onpointerdown = function (e) {
    px = e.clientX;
    auto = false;
    an = 0;
    c.setPointerCapture(e.pointerId);
  };
  c.onpointermove = function (e) {
    if (px != null) {
      an += (e.clientX - px) / 45;
      px = e.clientX;
    }
  };
  c.onpointerup = c.onpointercancel = function () {
    px = null;
  };
}
