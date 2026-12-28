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
    'Música <input id="mv" type="range"><br>Efeitos sonoros <input id="sv" type="range">',
    [
      ["mus", "Música", 1],
      ["sfx", "Efeitos", 1],
      ["cam2", "Câmera inclinada", 0],
      ["st", "Estatísticas", 1],
      ["low", "Efeitos reduzidos", 0],
    ].map(function (o) {
      var on = cfg[o[0]] == null ? o[2] : cfg[o[0]];
      return [
        o[1] + ": " + (on ? "ligado" : "desligado"),
        function () {
          cfg[o[0]] = on ? 0 : 1;
          if (o[0] === "low") cfg.quality = cfg.low ? 0 : 2;
          if (typeof gains === "function") gains();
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
var _faceImgCache = {};
function getFacePortraitUrl(k) {
  var skId = (typeof eqs !== "undefined" && eqs[k]) || 0;
  if (skId && typeof SKIN_PORTRAIT_ART !== "undefined" && SKIN_PORTRAIT_ART[skId]) {
    return SKIN_PORTRAIT_ART[skId];
  }
  if (typeof PORTRAIT_ART !== "undefined" && PORTRAIT_ART[k]) {
    return PORTRAIT_ART[k];
  }
  if (typeof ART !== "undefined" && ART[k]) return ART[k];
  return "";
}
function face(k, w, ht, sc) {
  var c = document.createElement("canvas");
  c.width = w;
  c.height = ht;
  var ctx = c.getContext("2d");
  var url = getFacePortraitUrl(k);
  if (url) {
    var drawImg = function (img) {
      if (!img.naturalWidth || !img.naturalHeight) return;
      ctx.clearRect(0, 0, w, ht);
      var iw = img.naturalWidth, ih = img.naturalHeight;
      var s = Math.max(w / iw, ht / ih);
      var dw = iw * s, dh = ih * s;
      ctx.drawImage(img, (w - dw) / 2, (ht - dh) * 0.16, dw, dh);
    };
    if (_faceImgCache[url] && _faceImgCache[url].complete && _faceImgCache[url].naturalWidth) {
      drawImg(_faceImgCache[url]);
      return c;
    }
    var im = _faceImgCache[url];
    if (!im) {
      im = new Image();
      im.src = url;
      _faceImgCache[url] = im;
    }
    im.addEventListener("load", function () { drawImg(im); }, { once: true });
  }
  // Draw chibi fallback immediately until portrait loads (or for heroes without bespoke art yet)
  var o = g;
  g = ctx;
  g.save();
  g.translate(w / 2, ht / 2 - 4);
  g.scale(sc, sc);
  chibi({ k: k, x: 0, y: 0, l: 0 });
  g.restore();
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
              if (typeof S !== "undefined" && S) {
                S.pause = typeof wasP !== "undefined" ? !!wasP : false;
                S.pick = null;
              }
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
          var nextSid = l[(l.indexOf(eqs[k] || 0) + 1) % l.length];
          var res = typeof equipSkin === "function" ? equipSkin(k, nextSid) : { ok: false };
          if (!res.ok && typeof piraToast === "function") {
            piraToast(res.reason || "Skin bloqueada.");
          }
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
      [
        "📖 Enciclopédia",
        function () {
          if (typeof openEncyclopedia === "function") openEncyclopedia(k);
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
    var eqId = eqs[k] || 0;
    var ci = typeof customSkinInfo === "function" ? customSkinInfo(eqId) : null;
    var isCustomSkin = !!(ci && ci.heroId === k);
    var cs =
      (eqId === 0 || isCustomSkin) && typeof customSpr === "function"
        ? customSpr(k, eqId)
        : null;
    if (cs && cs.b && cs.b.naturalWidth) {
      cx.clearRect(0, 0, c.width, c.height);
      var gr = cx.createRadialGradient(300, 380, 40, 300, 380, 340);
      gr.addColorStop(0, isCustomSkin ? (typeof hexAlpha === "function" ? hexAlpha(ci.glow || ci.accent || "#44ccff", "55") : "rgba(68,204,255,0.33)") : "rgba(68,204,255,0.22)");
      gr.addColorStop(1, "rgba(8,14,35,0)");
      cx.fillStyle = gr;
      cx.fillRect(0, 0, c.width, c.height);
      var bob = Math.sin(t * 2.1) * 7;
      var tilt = auto ? Math.sin(t * 0.7) * 0.03 : an * 0.06;
      var cw = cs.b.naturalWidth,
        ch = cs.b.naturalHeight,
        scale = Math.min(540 / cw, 700 / ch),
        dw = cw * scale,
        dh = ch * scale;
      cx.save();
      cx.translate(300, 400 + bob);
      cx.rotate(tilt);
      cx.drawImage(cs.b, -dw / 2, -dh / 2, dw, dh);
      cx.restore();
      return;
    }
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
