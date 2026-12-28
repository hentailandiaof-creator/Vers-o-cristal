// Guardiões do Cristal V15 — Rebirth: Inimigos e Chefes de Alta Fantasia (Zero Emojis / Zero Slimes Chibi)
(function () {
  var MOB_NAMES = [
    "thorn_stalker",
    "treant_shaman",
    "runic_golem",
    "shadow_gargoyle",
    "skeleton_vanguard",
    "swamp_drake",
    "ice_wraith",
    "magma_hound",
    "void_reaper",
    "crystal_sentinel",
    "storm_wyvern",
    "astral_weaver",
  ];
  var BOSS_NAMES = [
    "",
    "boss_devourer",
    "boss_swarm_empress",
    "boss_crimson_titan",
    "boss_eclipse_sovereign",
  ];

  var _mobImgs = {};
  var _bossImgs = {};

  MOB_NAMES.forEach(function (nm) {
    var im = new Image();
    im.src = "art/v15/enemies/" + nm + ".webp";
    _mobImgs[nm] = im;
  });
  for (var bi = 1; bi <= 4; bi++) {
    var bim = new Image();
    bim.src = "art/v15/bosses/" + BOSS_NAMES[bi] + ".webp";
    _bossImgs[bi] = bim;
  }

  // Elenco temático de monstros por bioma/fase
  var BIOME_MOB_POOL = {
    0: ["thorn_stalker", "treant_shaman", "runic_golem", "shadow_gargoyle", "skeleton_vanguard", "swamp_drake"],
    1: ["skeleton_vanguard", "runic_golem", "shadow_gargoyle", "storm_wyvern", "magma_hound", "crystal_sentinel"],
    2: ["ice_wraith", "crystal_sentinel", "storm_wyvern", "runic_golem", "astral_weaver", "shadow_gargoyle"],
    3: ["magma_hound", "skeleton_vanguard", "shadow_gargoyle", "storm_wyvern", "runic_golem", "void_reaper"],
    4: ["void_reaper", "astral_weaver", "shadow_gargoyle", "crystal_sentinel", "skeleton_vanguard", "ice_wraith"],
    5: ["crystal_sentinel", "astral_weaver", "treant_shaman", "storm_wyvern", "thorn_stalker", "ice_wraith"],
    6: ["void_reaper", "astral_weaver", "magma_hound", "ice_wraith", "crystal_sentinel", "storm_wyvern", "runic_golem", "shadow_gargoyle"],
    7: ["swamp_drake", "treant_shaman", "void_reaper", "thorn_stalker", "skeleton_vanguard", "shadow_gargoyle"],
    8: ["skeleton_vanguard", "runic_golem", "shadow_gargoyle", "void_reaper", "thorn_stalker", "astral_weaver"],
    9: ["crystal_sentinel", "storm_wyvern", "astral_weaver", "ice_wraith", "runic_golem", "shadow_gargoyle"],
    10: ["crystal_sentinel", "astral_weaver", "ice_wraith", "void_reaper", "storm_wyvern", "runic_golem"],
    11: ["thorn_stalker", "treant_shaman", "swamp_drake", "runic_golem", "shadow_gargoyle", "astral_weaver"],
    12: ["ice_wraith", "crystal_sentinel", "storm_wyvern", "void_reaper", "runic_golem", "astral_weaver"],
    13: ["magma_hound", "skeleton_vanguard", "storm_wyvern", "void_reaper", "runic_golem", "shadow_gargoyle"],
    14: ["void_reaper", "astral_weaver", "crystal_sentinel", "shadow_gargoyle", "storm_wyvern", "magma_hound"],
  };

  window.V15_MOB_IMGS = _mobImgs;
  window.V15_BOSS_IMGS = _bossImgs;
  window.V15_BIOME_MOB_POOL = BIOME_MOB_POOL;
  window.getV15MobSprite = function (stageL, k) {
    var pool = BIOME_MOB_POOL[stageL] || BIOME_MOB_POOL[0];
    var nm = pool[Math.abs(k || 0) % pool.length];
    return { name: nm, img: _mobImgs[nm] };
  };
  window.getV15BossSprite = function (bossId) {
    var id = Math.max(1, Math.min(4, Number(bossId) || 1));
    return _bossImgs[id];
  };
})();

function drawVectorCrown(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = "#ffd966";
  ctx.strokeStyle = "#4d2f00";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-8, 4);
  ctx.lineTo(-9, -4);
  ctx.lineTo(-4, 0);
  ctx.lineTo(0, -7);
  ctx.lineTo(4, 0);
  ctx.lineTo(9, -4);
  ctx.lineTo(8, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#fff6cc";
  ctx.beginPath();
  ctx.arc(0, -7, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawVectorWeakMark(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "#ff85e0";
  ctx.strokeStyle = "#2b0c2e";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.lineTo(-5, -4);
  ctx.lineTo(5, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function mob(e) {
  var r = Number.isFinite(e.rad) && e.rad > 0 ? e.rad : (e.boss ? 24 : 13);
  var t = S.t * 8.5 + (e.d || 0) / 10;
  var b = Math.sin(t);
  var k = e.k || 0;

  if (e._hpLast == null) {
    e._hpLast = e.hp;
    e._hpTrail = e.hp;
    e._hitFx = 0;
    e._kx = 0;
    e._ky = 0;
  }
  if (e.hp < e._hpLast - 0.01) e._hitFx = 1;
  e._hpLast = e.hp;
  e._hitFx = Math.max(0, e._hitFx - 0.14);
  e._hpTrail += (e.hp - e._hpTrail) * 0.12;
  e._kx = Number.isFinite(e._kx) ? e._kx * 0.72 : 0;
  e._ky = Number.isFinite(e._ky) ? e._ky * 0.72 : 0;

  var x = (Number.isFinite(e.x) ? e.x : 0) + e._kx;
  var y = (Number.isFinite(e.y) ? e.y : 0) + e._ky;

  // Detecta se é criatura voadora ou chefe majestoso
  var mobMeta = window.getV15MobSprite ? window.getV15MobSprite(typeof L !== "undefined" ? L : 0, k) : null;
  var mobName = mobMeta ? mobMeta.name : "";
  var isFly = mobName === "shadow_gargoyle" || mobName === "ice_wraith" || mobName === "storm_wyvern" || mobName === "astral_weaver" || e.boss === 2 || e.boss === 4;
  var lift = isFly ? Math.sin(t * 0.9) * 5.2 + 7 : Math.abs(b) * (e.boss ? 2.4 : 3.6);

  // Sombra radial ancorada no chão
  g.save();
  var shR = Math.max(9, (e.boss ? r * 1.55 : r * 1.24) - lift * 0.28);
  var sg = g.createRadialGradient(x, y + r + 2, 2, x, y + r + 2, shR);
  sg.addColorStop(0, "rgba(8,5,18,0.62)");
  sg.addColorStop(0.65, "rgba(12,8,24,0.28)");
  sg.addColorStop(1, "rgba(12,8,24,0)");
  g.fillStyle = sg;
  g.beginPath();
  g.ellipse(x, y + r + 2, shR, shR * 0.4, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();

  // Aura rúnica para chefes e monstros dourados
  if (e.boss) {
    g.save();
    var bp = 0.5 + 0.5 * Math.sin(S.t * 4);
    var bcol = e.boss === 1 ? "201,124,255" : e.boss === 2 ? "255,217,107" : e.boss === 3 ? "255,107,53" : "184,132,255";
    var bgA = g.createRadialGradient(x, y + r, 4, x, y + r, r * 2.1);
    bgA.addColorStop(0, "rgba(" + bcol + "," + (0.34 + bp * 0.16) + ")");
    bgA.addColorStop(1, "rgba(" + bcol + ",0)");
    g.fillStyle = bgA;
    g.beginPath();
    g.ellipse(x, y + r, r * 2.1, r * 0.78, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "rgba(" + bcol + "," + (0.62 + bp * 0.3) + ")";
    g.lineWidth = 2.2;
    g.setLineDash([8, 6]);
    g.beginPath();
    g.ellipse(x, y + r, r * 1.65, r * 0.62, S.t * 0.75, 0, Math.PI * 2);
    g.stroke();
    g.setLineDash([]);
    g.restore();
  } else if (e.gild) {
    g.save();
    var gp = 0.45 + 0.3 * Math.sin(S.t * 5 + (e.d || 0));
    g.strokeStyle = "rgba(255,216,74," + gp + ")";
    g.lineWidth = 2.2;
    g.beginPath();
    g.ellipse(x, y + r, r * 1.32, r * 0.48, 0, 0, Math.PI * 2);
    g.stroke();
    g.restore();
  }

  // Sprite principal de alta fantasia (nunca emoji, nunca slime genérico!)
  g.save();
  if (e._hitFx > 0.05) {
    g.filter = "brightness(" + (1 + e._hitFx * 0.85) + ")";
  }
  var spriteImg = null;
  if (e.boss && window.getV15BossSprite) {
    spriteImg = window.getV15BossSprite(e.boss);
  } else if (mobMeta && mobMeta.img) {
    spriteImg = mobMeta.img;
  }

  // Direção horizontal baseada no próximo ponto da rota
  var flip = false;
  if (typeof path !== "undefined" && path[e.i]) {
    if (path[e.i][0] < e.x - 1) flip = true;
  }

  if (spriteImg && spriteImg.complete && spriteImg.naturalWidth > 0) {
    var arrivalBoost = e.boss ? 28 * Math.max(0, 1 - (S.t - (e.arrival || 0))) : 0;
    var sz = e.boss ? (96 + arrivalBoost) : (k === 2 || k === 5 ? 58 : 50);
    var sx = 1 + (isFly ? Math.sin(t * 1.1) * 0.035 : (1 - Math.abs(b)) * 0.045);
    var sy = 1 - (isFly ? Math.sin(t * 1.1) * 0.035 : (1 - Math.abs(b)) * 0.04);
    g.translate(x, y - (e.boss ? 16 : 6) - lift);
    if (flip) g.scale(-1, 1);
    g.rotate(Math.sin(t * 0.8) * (e.boss ? 0.03 : 0.065));
    g.scale(sx, sy);
    g.drawImage(spriteImg, -sz / 2, -sz * 0.62, sz, sz);
  } else {
    // Fallback vetorial anguloso de criatura sombria (enquanto WebP carrega)
    g.translate(x, y - lift);
    g.fillStyle = e.boss ? "#4b1636" : "#2f2448";
    g.strokeStyle = e.boss ? "#ffd96b" : "#9c72e8";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(0, -r * 1.3);
    g.lineTo(r * 0.9, -r * 0.2);
    g.lineTo(r * 0.55, r * 0.85);
    g.lineTo(-r * 0.55, r * 0.85);
    g.lineTo(-r * 0.9, -r * 0.2);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = e.boss ? "#ff8844" : "#88f0ff";
    g.fillRect(-5, -r * 0.5, 3, 3);
    g.fillRect(2, -r * 0.5, 3, 3);
  }
  g.restore();

  // Efeitos de status (somente formas vetoriais limpas — ZERO Unicode/emoji!)
  if (e.freeze > 0 || e.slow > 0) {
    g.save();
    g.strokeStyle = e.freeze > 0 ? "rgba(170,245,255,0.88)" : "rgba(110,200,255,0.58)";
    g.lineWidth = e.freeze > 0 ? 2.6 : 1.8;
    g.beginPath();
    g.arc(x, y - 4, r + 9, 0, Math.PI * 2);
    g.stroke();
    g.restore();
  }
  if (e.weak > 0) drawVectorWeakMark(g, x + r, y - r - 2);
  if (e.el != null && typeof EC !== "undefined" && EC[e.el]) {
    g.save();
    g.fillStyle = EC[e.el];
    g.strokeStyle = "#160c24";
    g.lineWidth = 1.4;
    g.beginPath();
    g.arc(x + r, e.y + r + 9, 4, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.restore();
  }
  if (e.gild) {
    drawVectorCrown(g, x, y - r - (e.boss ? 42 : 24) - lift * 0.4, e.boss ? 1.15 : 0.9);
  }
  if (e.dot > 0) {
    g.save();
    g.fillStyle = "#7cf068";
    g.strokeStyle = "#160c24";
    g.lineWidth = 1;
    g.beginPath();
    g.arc(x - r + Math.sin(S.t * 6) * 2, y - r - ((S.t * 14) % 10), 3.2, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.restore();
  }
  if (e.shield) {
    g.save();
    g.strokeStyle = "rgba(120,255,255,0.84)";
    g.fillStyle = "rgba(100,235,255,0.12)";
    g.lineWidth = 2.6;
    g.beginPath();
    g.arc(x, y - 6, r + 17, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.strokeStyle = "#ffffffcc";
    g.lineWidth = 1.6;
    for (var i = 0; i < 3; i++) {
      g.beginPath();
      g.arc(x, y - 6, r + 17, S.t * 2.2 + i * 2.09, S.t * 2.2 + i * 2.09 + 0.75);
      g.stroke();
    }
    g.restore();
  }

  // Barra de vida estilizada de RPG com rastro de dano
  var bw = e.boss ? r * 2.8 : Math.max(32, r * 2.25);
  var bh = e.boss ? 8 : 5.5;
  var bx = e.x - bw / 2;
  var by = e.y + r + 6;
  var ratio = Math.max(0, Math.min(1, e.hp / Math.max(1, e.max)));
  var trail = Math.max(ratio, Math.min(1, e._hpTrail / Math.max(1, e.max)));
  g.save();
  g.fillStyle = "#120b20e8";
  g.beginPath();
  g.roundRect(bx - 1.5, by - 1.5, bw + 3, bh + 3, 4);
  g.fill();
  g.strokeStyle = e.boss ? "#f0c048" : "#6f5d96";
  g.lineWidth = e.boss ? 1.6 : 1;
  g.stroke();
  if (trail > ratio + 0.005) {
    g.fillStyle = "#ffe28acc";
    g.beginPath();
    g.roundRect(bx, by, bw * trail, bh, 3);
    g.fill();
  }
  if (ratio > 0) {
    var hg = g.createLinearGradient(bx, by, bx, by + bh);
    if (e.boss) {
      hg.addColorStop(0, "#ff7aa0");
      hg.addColorStop(0.5, "#d62958");
      hg.addColorStop(1, "#821232");
    } else if (ratio > 0.55) {
      hg.addColorStop(0, "#8ff59d");
      hg.addColorStop(1, "#259c4e");
    } else if (ratio > 0.25) {
      hg.addColorStop(0, "#ffe46b");
      hg.addColorStop(1, "#d98218");
    } else {
      hg.addColorStop(0, "#ff7b7b");
      hg.addColorStop(1, "#b81d2c");
    }
    g.fillStyle = hg;
    g.beginPath();
    g.roundRect(bx, by, bw * ratio, bh, 3);
    g.fill();
    g.fillStyle = "rgba(255,255,255,0.32)";
    g.fillRect(bx + 1, by + 0.8, Math.max(0, bw * ratio - 2), bh * 0.36);
  }
  g.restore();
}

// Part 9: Animações ricas de morte/dissolução para inimigos e chefes (sem sumiço brusco!)
function drawDyingMobs() {
  if (typeof S === "undefined" || !S || !S.dyingE || !S.dyingE.length) return;
  for (var i = 0; i < S.dyingE.length; i++) {
    var d = S.dyingE[i];
    var p = Math.max(0, Math.min(1, 1 - d.t / (d.dur || 0.45)));
    var alpha = Math.max(0, 1 - p * p);
    var spriteImg = null;
    if (d.boss && window.getV15BossSprite) {
      spriteImg = window.getV15BossSprite(d.boss);
    } else if (window.getV15MobSprite) {
      var mm = window.getV15MobSprite(typeof L !== "undefined" ? L : 0, d.k || 0);
      spriteImg = mm && mm.img;
    }
    g.save();
    g.globalAlpha = alpha;
    g.translate(d.x, d.y - p * (d.boss ? 28 : 14));
    g.rotate((d.dir || 1) * p * (d.boss ? 0.45 : 0.9));
    var sc = d.boss ? (1 + p * 0.25) : (1 - p * 0.65);
    g.scale(sc, sc);
    if (spriteImg && spriteImg.complete && spriteImg.naturalWidth > 0) {
      var sz = d.boss ? 96 : (d.k === 2 || d.k === 5 ? 58 : 50);
      g.drawImage(spriteImg, -sz / 2, -sz * 0.62, sz, sz);
    }
    // Halo de dissolução
    g.globalAlpha = alpha * 0.85;
    g.strokeStyle = d.boss ? "#ffd96b" : "#d6a4ff";
    g.lineWidth = d.boss ? 3.5 : 2;
    g.beginPath();
    g.arc(0, 0, (d.boss ? 34 : 14) + p * (d.boss ? 48 : 24), 0, Math.PI * 2);
    g.stroke();
    g.restore();
  }
}
window.drawDyingMobs = drawDyingMobs;
