function tint(c, f) {
  c = c.slice(1);
  if (c.length < 6) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
  var n = parseInt(c.slice(0, 6), 16);
  return (
    "rgb(" +
    [n >> 16, (n >> 8) & 255, n & 255]
      .map(function (v) {
        return Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f));
      })
      .join() +
    ")"
  );
}
function illu(x, k, an, T) {
  var a = H[k],
    S0 = skin(k, eqs[k]),
    v = LK[k],
    hs = S0 && eqs[k] > 100 ? (+v[0] + eqs[k] - 100) % 7 : +v[0],
    of = S0 ? S0[3] : +v[1],
    ac = S0 ? S0[4] : +v[2],
    wp = S0 && S0[5] != null ? S0[5] : parseInt(v[3], 16),
    hc = S0 ? S0[1] : a.hair,
    cc = S0 ? S0[2] : a.col,
    sk =
      k === 36
        ? "#925d48"
        : k == 32
          ? "#e8e4d0"
          : k == 21 || k == 22
            ? "#c98a63"
            : "#ffd9bd",
    turn = Math.sin(an),
    back = Math.cos(an) < 0,
    br = Math.sin(T * 2.2) * 2,
    sw = Math.sin(T * 1.6) * 3,
    dk = "#35294f",
    gold = "#ffcf55",
    INK = "#2a1636";
  x.setTransform(2, 0, 0, 2, 0, 0);
  x.clearRect(0, 0, 300, 380);
  x.lineJoin = x.lineCap = "round";
  function G(col, y0, y1) {
    if (col[0] != "#") return col;
    var g = x.createLinearGradient(110, y0, 200, y1);
    g.addColorStop(0, tint(col, 0.28));
    g.addColorStop(0.5, tint(col, 0));
    g.addColorStop(1, tint(col, -0.3));
    return g;
  }
  function P(d, col, y0, y1, nl) {
    var p = new Path2D(d);
    x.fillStyle = G(col, y0 || 0, y1 || 380);
    x.fill(p);
    if (!nl) {
      x.strokeStyle = INK;
      x.lineWidth = 2;
      x.stroke(p);
    }
  }
  function L(d, col, w) {
    x.strokeStyle = col;
    x.lineWidth = w;
    x.stroke(new Path2D(d));
  }
  function O(X, Y, rx, ry, col, nl) {
    x.beginPath();
    x.ellipse(X, Y, rx, ry, 0, 0, 7);
    x.fillStyle = G(col, Y - ry, Y + ry);
    x.fill();
    if (!nl) {
      x.strokeStyle = INK;
      x.lineWidth = 2;
      x.stroke();
    }
  }
  function lay(dep, fn, dy) {
    x.save();
    x.translate(turn * dep * (back ? -1 : 1), dy || 0);
    x.translate(150, 0);
    x.scale(1 - Math.abs(turn) * 0.14, 1);
    x.translate(-150, 0);
    fn();
    x.restore();
  }
  function both(fn) {
    fn();
    x.save();
    x.translate(300, 0);
    x.scale(-1, 1);
    fn();
    x.restore();
  }
  x.fillStyle = "#0005";
  x.beginPath();
  x.ellipse(150, 362, 72, 11, 0, 0, 7);
  x.fill();
  function wings() {
    if (k != 31 && k != 35) return;
    var w = k == 31 ? "#6a2478" : "#c03a20",
      f = Math.sin(T * 3) * 8;
    both(function () {
      P(
        "M138 210 Q90 " +
          (120 + f) +
          " 24 " +
          (128 + f) +
          " Q52 160 40 " +
          (204 + f) +
          " Q66 188 74 222 Q92 204 104 240 Q116 224 140 236Z",
        w,
        120,
        240,
      );
      L(
        "M136 212 Q86 " +
          (140 + f) +
          " 30 " +
          (132 + f) +
          " M128 218 L42 " +
          (200 + f) +
          " M130 224 L76 218",
        tint(w, 0.35),
        2,
      );
    });
  }
  function tail() {
    if (ac == 8) {
      P(
        "M165 270 C230 270 270 230 " +
          (252 + sw) +
          " 170 C300 215 280 310 170 292Z",
        hc,
        170,
        300,
      );
      P(
        "M" +
          (252 + sw) +
          " 170 C268 186 276 200 276 214 Q262 206 256 212 Q254 190 244 196Z",
        "#ffffff",
      );
    } else if (k == 31 || k == 35) {
      var t = k == 31 ? "#6a2478" : "#c03a20";
      L("M160 270 C220 300 250 290 " + (246 + sw) + " 236", INK, 11);
      L("M160 270 C220 300 250 290 " + (246 + sw) + " 236", t, 7);
      P(
        "M" +
          (246 + sw) +
          " 214 L" +
          (262 + sw) +
          " 242 L" +
          (246 + sw) +
          " 236 L" +
          (232 + sw) +
          " 242Z",
        t,
      );
    }
  }
  function backhair() {
    var s = sw;
    if (hs == 1 || (hs == 5 && back))
      P(
        "M90 110 C70 190 " +
          (84 + s) +
          " 250 " +
          (76 + s) +
          " 292 Q105 280 112 262 Q122 292 150 284 Q178 292 188 262 Q196 280 " +
          (224 + s) +
          " 292 C" +
          (216 + s) +
          " 250 230 190 210 110 Q150 50 90 110Z",
        hc,
        70,
        290,
      );
    if (hs == 2)
      P(
        "M90 105 C62 140 92 160 70 190 C52 225 " +
          (96 + s) +
          " 232 " +
          (84 + s) +
          " 268 Q118 262 120 236 Q150 270 180 236 Q182 262 " +
          (216 + s) +
          " 268 C" +
          (204 + s) +
          " 232 248 225 230 190 C208 160 238 140 210 105 Q150 45 90 105Z",
        hc,
        70,
        270,
      );
    if (hs == 3)
      P(
        "M178 76 C250 60 262 140 " +
          (240 + s) +
          " 200 Q" +
          (248 + s) +
          " 224 " +
          (226 + s) +
          " 248 C228 200 214 190 214 160 C212 124 200 108 176 104Z",
        hc,
        60,
        250,
      );
    if (hs == 4)
      both(function () {
        P(
          "M100 84 C44 80 34 150 " +
            (52 + s) +
            " 210 Q" +
            (40 + s) +
            " 240 " +
            (62 + s) +
            " 262 C68 220 84 210 82 170 C82 136 92 124 108 116Z",
          hc,
          80,
          260,
        );
      });
    if (hs == 6) {
      O(150, 52, 27, 24, hc);
      L("M132 52 Q150 34 168 50", tint(hc, 0.4), 3);
    }
    if (hs == 0 || hs == 6 || hs == 5)
      P(
        "M90 118 C84 160 96 178 110 180 L190 180 C204 178 216 160 210 118 Q150 40 90 118Z",
        hc,
        60,
        180,
      );
  }
  function cape() {
    if (of == 5)
      P(
        "M122 186 Q88 260 " +
          (70 + sw) +
          " 340 Q110 322 150 338 Q190 322 " +
          (230 + sw) +
          " 340 Q212 260 178 186Z",
        "#8a1f42",
        186,
        340,
      );
  }
  function legs() {
    var pants = of == 0 || of == 3;
    both(function () {
      P(
        "M129 268 Q126 305 132 340 L147 340 Q149 305 149 268Z",
        pants ? dk : sk,
        260,
        340,
      );
      P(
        "M129 318 L149 318 L148 346 Q150 360 134 360 Q116 361 118 353 Q122 346 130 343Z",
        "#5a3440",
        318,
        360,
      );
      L("M130 321 L148 321", gold, 4);
    });
  }
  function torso() {
    var y = br * 0.5;
    x.translate(0, y);
    P("M141 172 L159 172 L160 190 L140 190Z", sk, 170, 190, 1);
    P(
      "M123 188 Q150 178 177 188 Q180 215 169 235 Q175 252 178 264 L122 264 Q125 252 131 235 Q120 215 123 188Z",
      cc,
      180,
      265,
    );
    if (of == 1 || of == 4 || of == 5 || of == 2) {
      var h2 = of == 1 ? 326 : 298;
      P(
        "M129 238 Q108 290 " +
          (100 + sw) +
          " " +
          h2 +
          " Q125 " +
          (h2 + 10) +
          " 150 " +
          h2 +
          " Q175 " +
          (h2 + 10) +
          " " +
          (200 + sw) +
          " " +
          h2 +
          " Q192 290 171 238Z",
        cc,
        238,
        h2,
      );
      L(
        "M" +
          (104 + sw) +
          " " +
          (h2 - 6) +
          " Q125 " +
          (h2 + 4) +
          " 150 " +
          (h2 - 6) +
          " Q175 " +
          (h2 + 4) +
          " " +
          (196 + sw) +
          " " +
          (h2 - 6),
        gold,
        3,
      );
      L(
        "M136 248 L122 " + (h2 - 8) + " M164 248 L178 " + (h2 - 8),
        tint(cc, -0.35),
        2,
      );
    }
    if (of == 0) {
      P(
        "M128 188 Q150 180 172 188 L168 224 Q150 236 132 224Z",
        "#cfd8ea",
        180,
        236,
      );
      L("M150 186 L150 230", "#8a94b0", 2);
      both(function () {
        O(119, 194, 17, 12, "#cfd8ea");
        L("M106 194 Q119 184 134 192", gold, 3);
      });
      P(
        "M122 250 L178 250 L188 286 L164 280 L150 290 L136 280 L112 286Z",
        cc,
        250,
        290,
      );
    }
    if (of == 2) {
      both(function () {
        P(
          "M124 188 L143 186 L138 240 L126 310 L106 304 Q122 250 124 188Z",
          "#f6f6ff",
          186,
          310,
        );
      });
    }
    if (of == 3) {
      L("M150 190 L150 262", gold, 3);
      L("M132 196 L142 228 M168 196 L158 228", dk, 6);
    }
    if (!back) {
      P("M136 184 L150 204 L164 184 L150 190Z", "#fff8ee", 184, 204);
      O(150, 210, 6, 7, k % 2 ? "#60e0ff" : "#ff5a80");
    }
    P("M128 242 Q150 250 172 242 L173 254 Q150 263 127 254Z", dk, 240, 262);
    P("M143 245 L157 245 L157 259 L143 259Z", gold, 245, 259);
    x.translate(0, -y);
  }
  function arm(m) {
    var wm = m > 0;
    x.save();
    if (m < 0) {
      x.translate(300, 0);
      x.scale(-1, 1);
    }
    P(
      "M172 188 Q192 192 198 222 L" +
        (wm ? 212 : 204) +
        " 246 L" +
        (wm ? 199 : 190) +
        " 252 L180 226 Q170 210 166 198Z",
      cc,
      188,
      250,
    );
    P(
      "M" +
        (wm ? 198 : 189) +
        " 244 L" +
        (wm ? 213 : 205) +
        " 238 L" +
        (wm ? 217 : 209) +
        " 248 L" +
        (wm ? 202 : 193) +
        " 256Z",
      gold,
      238,
      256,
    );
    O(wm ? 213 : 204, 259, 9, 10, tint(sk, -0.03));
    x.restore();
  }
  function weapon() {
    x.save();
    x.translate(213, 259 + br * 0.5);
    x.rotate(Math.sin(T * 1.8) * 0.05);
    x.translate(-213, -259);
    var W = "#e4ecfa",
      Bn = "#8a5a32";
    if (wp == 0) {
      P("M208 244 L204 116 L213 94 L222 116 L218 244Z", W, 94, 244);
      L("M213 110 L213 236", "#8fa0c8", 2);
      P("M194 244 Q213 236 232 244 L228 252 L198 252Z", gold, 240, 252);
      P("M209 252 L217 252 L217 282 L209 282Z", Bn, 252, 282);
      O(213, 286, 6, 6, gold);
    } else if (wp == 1) {
      L("M206 172 Q262 210 214 259 Q262 308 206 346", INK, 11);
      L("M206 172 Q262 210 214 259 Q262 308 206 346", Bn, 7);
      L("M206 172 L206 346", "#eef", 1.5);
      O(214, 259, 5, 14, gold);
    } else if (wp == 4) {
      both(function () {
        P("M208 250 L206 190 L215 170 L220 250Z", W, 170, 250);
      });
    } else if (wp == 8) {
      P(
        "M186 248 L282 232 L286 246 L226 260 L232 288 L214 288 L210 262 L188 266Z",
        "#565a72",
        230,
        290,
      );
      L("M230 246 L280 238", "#7ff", 3);
    } else if (wp == 9) {
      P("M194 232 L240 238 L236 292 L190 284Z", "#8a2a5a", 232, 292);
      L("M198 236 L194 282", "#fff", 5);
      O(216, 262, 9, 9, gold);
    } else {
      P("M209 112 L217 112 L217 350 L209 350Z", Bn, 112, 350);
      if (wp == 7) {
        P("M213 58 Q232 90 222 116 L204 116 Q194 90 213 58Z", W, 58, 116);
        P("M204 116 L222 116 L232 150 L213 134 L196 148Z", cc, 116, 150);
      } else if (wp == 10) {
        P(
          "M213 112 C190 74 140 76 118 116 C152 100 186 106 210 134Z",
          W,
          76,
          134,
        );
      } else if (wp == 3) {
        P(
          "M198 120 L194 80 L206 92 L220 92 L232 80 L228 120 L218 128 L208 128Z",
          "#b8c0d4",
          80,
          128,
        );
      } else if (wp == 11) {
        P("M180 72 L246 72 L246 118 L180 118Z", "#9aa2ba", 72, 118);
        L("M192 76 L192 114 M234 76 L234 114", gold, 5);
      } else {
        var g = x.createRadialGradient(213, 96, 2, 213, 96, 34);
        g.addColorStop(0, "#fff");
        g.addColorStop(0.35, tint(cc, 0.2));
        g.addColorStop(1, "rgba(255,255,255,0)");
        x.fillStyle = g;
        x.beginPath();
        x.arc(213, 96, 34 + Math.sin(T * 4) * 3, 0, 7);
        x.fill();
        L("M213 120 Q182 104 196 76 M213 120 Q244 104 230 76", gold, 5);
        O(213, 96, 12, 14, cc);
      }
    }
    x.restore();
  }
  function ears() {
    if (a.st & 1)
      both(function () {
        P("M97 122 Q70 112 38 88 Q50 132 96 148Z", sk, 88, 148);
        L("M90 128 Q70 118 52 104", "#e89a90", 3);
      });
  }
  function head() {
    P(
      "M92 112 C92 50 208 50 208 112 C208 148 188 180 150 182 C112 180 92 148 92 112Z",
      sk,
      70,
      190,
    );
  }
  function face() {
    both(function () {
      var bl = (T + k) % 3.6 < 0.14;
      x.save();
      if (bl) {
        L("M108 134 Q122 142 136 134", INK, 4);
      } else {
        P(
          "M108 126 Q122 112 137 124 Q140 148 123 153 Q108 150 108 126Z",
          "#ffffff",
          112,
          153,
          1,
        );
        var e = x.createLinearGradient(0, 120, 0, 154);
        var ic =
          k == 32 ? "#402040" : cc == "#eee" || cc == "#ddd" ? "#4070c0" : cc;
        e.addColorStop(0, tint(ic, -0.6));
        e.addColorStop(0.55, tint(ic, 0));
        e.addColorStop(1, tint(ic, 0.6));
        x.fillStyle = e;
        x.beginPath();
        x.ellipse(123, 136, 11.5, 16, 0, 0, 7);
        x.fill();
        x.fillStyle = INK;
        x.beginPath();
        x.ellipse(123, 136, 5, 8, 0, 0, 7);
        x.fill();
        O(119, 129, 4.5, 5.5, "#ffffff", 1);
        O(128, 145, 2.5, 2.5, "#ffffff", 1);
        L("M105 127 Q120 108 140 123", INK, 5);
        L("M106 126 L100 122", INK, 3);
      }
      L("M108 108 Q122 101 136 107", tint(hc, -0.4), 3);
      x.fillStyle = "#ff708055";
      x.beginPath();
      x.ellipse(110, 157, 11, 6, 0, 0, 7);
      x.fill();
      x.restore();
    });
    L("M149 152 L152 156", "#d8907a", 2);
    if (k % 3 == 0) L("M141 165 Q150 172 159 165", "#a0344a", 3);
    else if (k % 3 == 1)
      P(
        "M142 164 Q150 166 158 164 Q154 176 150 175 Q145 174 142 164Z",
        "#a0344a",
        164,
        176,
      );
    else L("M144 167 Q150 170 156 167", "#a0344a", 3);
    if (ac == 2) {
      both(function () {
        L(
          "M104 122 Q122 112 141 122 Q143 150 123 156 Q104 154 104 122Z",
          "#2a2038",
          3,
        );
      });
      L("M141 130 Q150 126 159 130", "#2a2038", 3);
    }
    if (ac == 3) {
      P(
        "M92 120 Q150 110 208 120 L207 148 Q150 138 93 148Z",
        "#e8e8f4",
        110,
        148,
      );
    }
  }
  function bangs() {
    if (back) {
      P(
        "M88 118 C84 34 216 34 212 118 Q216 170 190 186 Q170 196 150 186 Q130 196 110 186 Q84 170 88 118Z",
        hc,
        40,
        195,
      );
      L(
        "M120 66 Q100 110 112 176 M150 58 L150 180 M180 66 Q200 110 188 176",
        tint(hc, -0.22),
        2,
      );
    } else {
      var m = k % 3,
        d =
          m == 0
            ? "M88 126 C80 34 220 34 212 126 Q200 118 196 100 Q188 114 178 116 Q180 98 172 86 Q164 108 140 118 Q146 102 142 92 Q128 114 108 118 Q112 104 110 98 Q98 112 88 126Z"
            : m == 1
              ? "M88 126 C78 34 222 34 212 126 Q204 104 192 98 L188 118 L174 100 L166 120 L150 100 L136 120 L126 100 L112 118 L108 98 Q96 106 88 126Z"
              : "M88 130 C74 30 226 30 212 130 Q200 92 164 82 Q158 108 100 122 Q94 126 88 130Z";
      P(d, hc, 40, 135);
      both(function () {
        if (hs != 0)
          P(
            "M92 104 Q80 150 " +
              (90 + sw * 0.5) +
              " 200 Q98 176 104 168 Q96 140 104 112Z",
            hc,
            100,
            200,
          );
      });
    }
    L("M108 76 Q130 56 160 60", tint(hc, 0.55), 7);
    L("M170 63 L184 72", tint(hc, 0.55), 5);
    if (hs == 5) {
      for (var i = 0; i < 6; i++)
        O(212 + i * 1.5 + sw * i * 0.15, 140 + i * 19, 12 - i * 0.8, 13, hc);
    }
  }
  function acc() {
    if (ac == 1 || ac == 5) {
      P(
        "M114 66 L110 34 L130 50 L150 22 L170 50 L190 34 L186 66 Q150 52 114 66Z",
        gold,
        22,
        66,
      );
      O(150, 50, 5, 6, "#ff4a6a");
      O(123, 55, 3, 3, "#60e0ff");
      O(177, 55, 3, 3, "#60e0ff");
    }
    if (ac == 4) {
      P("M70 80 Q150 52 230 80 Q150 100 70 80Z", dk, 55, 98);
      P(
        "M108 74 Q130 40 " + (190 + sw) + " 2 Q178 44 192 74 Q150 62 108 74Z",
        cc,
        2,
        76,
      );
      L("M112 70 Q150 58 190 70", gold, 6);
    }
    if (ac == 6) {
      L("M90 112 C90 34 210 34 210 112", dk, 9);
      both(function () {
        O(90, 128, 13, 21, "#40d0ff");
        O(90, 128, 6, 11, dk);
      });
    }
    if (ac == 7)
      both(function () {
        P("M114 70 Q76 56 78 16 Q92 46 134 56Z", "#5a2a44", 16, 70);
      });
    if (ac == 8)
      both(function () {
        P("M98 90 Q84 34 92 10 Q122 30 138 56Z", hc, 10, 90);
        P("M103 72 Q96 40 98 28 Q114 40 124 56Z", "#ffc0cc", 28, 72, 1);
      });
  }
  var hy = br;
  if (!back) {
    lay(-24, wings);
    lay(-20, tail);
    lay(-14, cape);
    lay(-10, backhair, hy);
    lay(0, legs);
    lay(2, function () {
      arm(-1);
    });
    lay(3, torso);
    lay(7, weapon);
    lay(8, function () {
      arm(1);
    });
    lay(
      9,
      function () {
        ears();
        head();
      },
      hy,
    );
    lay(20, face, hy);
    lay(16, bangs, hy);
    lay(13, acc, hy);
  } else {
    lay(14, weapon);
    lay(0, legs);
    lay(3, torso);
    lay(3, function () {
      arm(-1);
      arm(1);
    });
    lay(
      9,
      function () {
        ears();
        head();
      },
      hy,
    );
    lay(
      10,
      function () {
        backhair();
        bangs();
        acc();
      },
      hy,
    );
    lay(12, cape);
    lay(18, wings);
    lay(20, tail);
  }
}
