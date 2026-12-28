// Guardiões do Cristal V15 — Rebirth: 7 Arenas Pintadas Exclusivas por Região (sem reutilizar 1 mapa verde tingido!)
var bg = document.createElement("canvas");
bg.width = 800;
bg.height = 450;

var V15_STAGE_BACKDROPS = {
  0: "art/v15/stages/stage_forest.webp",
  1: "art/v15/stages/stage_ruins_desert.webp",
  2: "art/v15/stages/stage_frost.webp",
  3: "art/v15/stages/stage_volcano.webp",
  4: "art/v15/stages/stage_abyss.webp",
  5: "art/v15/stages/stage_sanctuary.webp",
  6: "art/v15/stages/stage_abyss.webp",
  7: "art/v15/stages/stage_swamp.webp",
  8: "art/v15/stages/stage_ruins_desert.webp",
  9: "art/v15/stages/stage_sanctuary.webp",
  10: "art/v15/stages/stage_sanctuary.webp",
  11: "art/v15/stages/stage_forest.webp",
  12: "art/v15/stages/stage_frost.webp",
  13: "art/v15/stages/stage_volcano.webp",
  14: "art/v15/stages/stage_abyss.webp",
};

var _stageImgCache = {};
function getStageBackdropUrl(stageL) {
  return V15_STAGE_BACKDROPS[stageL] || "art/v15/stages/stage_forest.webp";
}

function getStageBackdropImg(stageL, onLoadCb) {
  var url = getStageBackdropUrl(stageL);
  if (!_stageImgCache[url]) {
    var im = new Image();
    im.onload = function () {
      if (typeof onLoadCb === "function") onLoadCb();
      else if (typeof makeBg === "function") makeBg();
    };
    im.src = url;
    _stageImgCache[url] = im;
  }
  return _stageImgCache[url];
}

function makeBg() {
  trees = [];
  var ctx = bg.getContext("2d");
  var stageL = typeof L !== "undefined" ? L : 0;
  var img = getStageBackdropImg(stageL, function () {
    if (typeof L !== "undefined" && L === stageL) makeBg();
  });

  if (img && img.complete && img.naturalWidth > 0) {
    // Cover-fit mantendo proporção da pintura regional
    var iw = img.naturalWidth, ih = img.naturalHeight;
    var sc = Math.max(800 / iw, 450 / ih);
    var dw = iw * sc, dh = ih * sc;
    ctx.drawImage(img, (800 - dw) / 2, (450 - dh) / 2, dw, dh);
  } else {
    var gr = ctx.createLinearGradient(0, 0, 800, 450);
    gr.addColorStop(0, "#241942");
    gr.addColorStop(1, "#100822");
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, 800, 450);
  }

  // Paleta tática da estrada por bioma (preservando legibilidade absoluta sobre a arte pintada)
  var roadPal = [
    ["rgba(20,40,26,0.58)", "#6f5637", "#d8be89", "#8ea67c"], // 0 floresta
    ["rgba(72,48,22,0.55)", "#8d6839", "#e6c481", "#c9aa76"], // 1 ruínas/deserto
    ["rgba(16,38,68,0.58)", "#426a99", "#b7e1ff", "#7fa8d4"], // 2 glacial
    ["rgba(38,14,14,0.68)", "#54221c", "#a34a35", "#ff8440"], // 3 vulcão
    ["rgba(22,10,48,0.65)", "#44206e", "#8e5fd1", "#c799ff"], // 4 abismo
    ["rgba(64,34,58,0.48)", "#8c5c7a", "#f0d4e4", "#ffd96b"], // 5 santuário
    ["rgba(14,22,52,0.62)", "#2d4c85", "#7ea8f0", "#7cf0ff"], // 6 infinito
    ["rgba(20,34,14,0.65)", "#445424", "#8a9f4e", "#b5ff6b"], // 7 pântano
    ["rgba(54,42,26,0.58)", "#785d3c", "#d6be90", "#bba278"], // 8 castelo/ruínas
    ["rgba(40,58,88,0.48)", "#7a95bd", "#e0edff", "#ffd96b"], // 9 cidade celestial
    ["rgba(32,20,62,0.55)", "#583c8a", "#bda3f0", "#ffd96b"], // 10 santuário do eco
  ];
  var rp = roadPal[stageL <= 10 ? stageL : { 11: 0, 12: 2, 13: 3, 14: 4 }[stageL] || 0] || roadPal[0];

  if (typeof path !== "undefined" && path.length > 1) {
    ctx.save();
    ctx.lineJoin = ctx.lineCap = "round";
    [
      [rp[0], 46],
      [rp[1], 38],
      [rp[2], 30],
    ].forEach(function (layer) {
      ctx.strokeStyle = layer[0];
      ctx.lineWidth = layer[1];
      ctx.beginPath();
      path.forEach(function (p, idx) {
        ctx[idx ? "lineTo" : "moveTo"](p[0], p[1]);
      });
      ctx.stroke();
    });
    // Pedras e runas discretas nas bordas da estrada
    var r = 13;
    function R(m) { r = (r * 16807) % 2147483647; return r % m; }
    for (var i = 1; i < path.length; i++) {
      var a0 = path[i - 1], a1 = path[i];
      var len = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]);
      if (!len) continue;
      var ux = (a1[0] - a0[0]) / len, uy = (a1[1] - a0[1]) / len;
      for (var j = 10; j < len; j += 24) {
        var sd = (j % 48 < 24) ? 1 : -1;
        ctx.fillStyle = rp[3];
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        ctx.arc(a0[0] + ux * j - uy * sd * 21, a0[1] + uy * j + ux * sd * 21, 2 + R(2), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }
}

window.V15_STAGE_BACKDROPS = V15_STAGE_BACKDROPS;
window.getStageBackdropUrl = getStageBackdropUrl;
