// V15 Rebirth: enemy/boss sprites are preloaded in js/enemies.js (art/v15/enemies & art/v15/bosses)
let terrain;
const BIOME_STYLE = [
  { edge: "#203d22", dirt: "#7d5b3b", inner: "#b89062", stone: "#8a9285", stoneHi: "#bac2b2", bush: ["#1e522c", "#2f7d40", "#65b864"], flower: ["#ffe066", "#ff9ebb", "#ffffff"], ruin: "#8e948c", glow: "#e6f5b0" }, // 0 Bosque
  { edge: "#7b5627", dirt: "#a67438", inner: "#deb16c", stone: "#c19a66", stoneHi: "#edd09f", bush: ["#6e6b28", "#9a8f34", "#d6be5a"], flower: ["#ffd27a", "#f4a261", "#fff2d1"], ruin: "#c9aa7c", glow: "#ffe8a3" }, // 1 Deserto
  { edge: "#1d385c", dirt: "#435d82", inner: "#88a9cc", stone: "#6f86a6", stoneHi: "#c7dcf2", bush: ["#2b5575", "#4c81a6", "#cbe9ff"], flower: ["#9ce8ff", "#d8f4ff", "#b8c7ff"], ruin: "#7c94b4", glow: "#c2f0ff" }, // 2 Noite gelada
  { edge: "#3e1612", dirt: "#5c2722", inner: "#8f4335", stone: "#52464a", stoneHi: "#8f7572", bush: ["#4a1914", "#8a2d1b", "#ef6c2c"], flower: ["#ff7833", "#ffcc4d", "#ff4f33"], ruin: "#5e4c4f", glow: "#ff9b42" }, // 3 Vulcão
  { edge: "#231242", dirt: "#432269", inner: "#6c4299", stone: "#544175", stoneHi: "#9a7cc4", bush: ["#2c1554", "#552d8c", "#a370e6"], flower: ["#d49eff", "#8be9fd", "#ff79c6"], ruin: "#655085", glow: "#d7a8ff" }, // 4 Abismo
  { edge: "#612c4e", dirt: "#965475", inner: "#d99eb6", stone: "#b59ca8", stoneHi: "#f0dce5", bush: ["#8c2f5d", "#cc5c8f", "#ffb3d4"], flower: ["#ffc2de", "#fff0f6", "#ffe082"], ruin: "#c7b2bd", glow: "#ffd6e9" }, // 5 Jardim rosa
  { edge: "#12424a", dirt: "#286b73", inner: "#5baeb3", stone: "#4a7d87", stoneHi: "#9bd8de", bush: ["#0f5457", "#238a85", "#6be8d4"], flower: ["#99fff0", "#ffe880", "#ffffff"], ruin: "#61939c", glow: "#a8fff2" }, // 6 Infinito
  { edge: "#293d14", dirt: "#4c5c26", inner: "#7a8f42", stone: "#616e4c", stoneHi: "#9fad7f", bush: ["#284210", "#4d7019", "#98cc3d"], flower: ["#c2ff5c", "#d8b4ff", "#ffe57f"], ruin: "#6c7858", glow: "#b8ff6b" }, // 7 Pântano venenoso
  { edge: "#4a3e28", dirt: "#786240", inner: "#b89f72", stone: "#8a7d66", stoneHi: "#c9bba2", bush: ["#4d4c2a", "#787342", "#bdb36f"], flower: ["#f7d67e", "#9ad9b8", "#fff3cc"], ruin: "#9e9078", glow: "#ffe9a8" }, // 8 Ruínas antigas
  { edge: "#42618c", dirt: "#6d8fb8", inner: "#b2cceb", stone: "#8da7c7", stoneHi: "#eef6ff", bush: ["#5c7da8", "#94b4db", "#e8f3ff"], flower: ["#fff5b8", "#c2ebff", "#ffffff"], ruin: "#b0c3db", glow: "#f0f9ff" }, // 9 Reino das nuvens
  { edge: "#2b1d52", dirt: "#513780", inner: "#8c6ec0", stone: "#695a94", stoneHi: "#b8a6e6", bush: ["#351e66", "#623d9e", "#b58cff"], flower: ["#a8e8ff", "#ffd670", "#f2a8ff"], ruin: "#8372ab", glow: "#d4b8ff" }, // 10 Santuário do Eco
];

function makeRng(seed) {
  let s = (seed + 1) * 0x9e3779b1 >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function distToSeg(px, py, ax, ay, bx, by) {
  const vx = bx - ax, vy = by - ay;
  const wx = px - ax, wy = py - ay;
  const c1 = wx * vx + wy * vy;
  if (c1 <= 0) return Math.hypot(px - ax, py - ay);
  const c2 = vx * vx + vy * vy;
  if (c2 <= c1) return Math.hypot(px - bx, py - by);
  const t = c1 / c2;
  return Math.hypot(px - (ax + t * vx), py - (ay + t * vy));
}

function distToPath(px, py, pts) {
  let best = 1e9;
  for (let i = 1; i < pts.length; i++) {
    const d = distToSeg(px, py, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]);
    if (d < best) best = d;
  }
  return best;
}

function buildSmoothPath(pts, maxRadius) {
  const out = [];
  if (!pts.length) return out;
  out.push([pts[0][0], pts[0][1]]);
  for (let i = 1; i < pts.length - 1; i++) {
    const p0 = pts[i - 1], p1 = pts[i], p2 = pts[i + 1];
    const d1 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
    const d2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const r = Math.min(maxRadius, d1 * 0.42, d2 * 0.42);
    const s1x = p1[0] - ((p1[0] - p0[0]) / (d1 || 1)) * r;
    const s1y = p1[1] - ((p1[1] - p0[1]) / (d1 || 1)) * r;
    const s2x = p1[0] + ((p2[0] - p1[0]) / (d2 || 1)) * r;
    const s2y = p1[1] + ((p2[1] - p1[1]) / (d2 || 1)) * r;
    const steps = 10;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps, u = 1 - t;
      out.push([
        u * u * s1x + 2 * u * t * p1[0] + t * t * s2x,
        u * u * s1y + 2 * u * t * p1[1] + t * t * s2y,
      ]);
    }
  }
  const last = pts[pts.length - 1];
  out.push([last[0], last[1]]);
  return out;
}

function sampleCurve(curve, step) {
  const samples = [];
  let acc = 0;
  for (let i = 1; i < curve.length; i++) {
    const [ax, ay] = curve[i - 1], [bx, by] = curve[i];
    const len = Math.hypot(bx - ax, by - ay);
    if (!len) continue;
    const ang = Math.atan2(by - ay, bx - ax);
    while (acc <= len) {
      const t = acc / len;
      samples.push({ x: ax + (bx - ax) * t, y: ay + (by - ay) * t, ang });
      acc += step;
    }
    acc -= len;
  }
  return samples;
}

function traceCurve(ctx, curve) {
  ctx.beginPath();
  curve.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
}

function drawRock(ctx, x, y, r, st, rng) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "rgba(10,8,20,0.34)";
  ctx.beginPath();
  ctx.ellipse(2, r * 0.42, r * 1.15, r * 0.48, 0, 0, Math.PI * 2);
  ctx.fill();
  const pts = [];
  const sides = 7;
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * Math.PI * 2;
    const rad = r * (0.78 + rng() * 0.34);
    pts.push([Math.cos(a) * rad * 1.12, Math.sin(a) * rad * 0.72]);
  }
  ctx.beginPath();
  pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
  ctx.closePath();
  const rg = ctx.createLinearGradient(-r, -r, r, r);
  rg.addColorStop(0, st.stoneHi);
  rg.addColorStop(0.55, st.stone);
  rg.addColorStop(1, "#2a2736");
  ctx.fillStyle = rg;
  ctx.fill();
  ctx.strokeStyle = "#18142288";
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.beginPath();
  ctx.ellipse(-r * 0.28, -r * 0.22, r * 0.42, r * 0.2, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawShrub(ctx, x, y, r, st, rng) {
  ctx.save();
  ctx.translate(x, y);
  // Grounded ambient occlusion shadow
  const shg = ctx.createRadialGradient(1, r * 0.36, 1, 1, r * 0.36, r * 1.35);
  shg.addColorStop(0, "rgba(8,10,16,0.34)");
  shg.addColorStop(1, "rgba(8,10,16,0)");
  ctx.fillStyle = shg;
  ctx.beginPath();
  ctx.ellipse(1, r * 0.38, r * 1.32, r * 0.48, 0, 0, Math.PI * 2);
  ctx.fill();

  // Outer fern / leaf blades for an organic botanical silhouette
  for (let i = 0; i < 6; i++) {
    const a = Math.PI + (i / 5) * Math.PI + (rng() - 0.5) * 0.28;
    const len = r * (0.95 + rng() * 0.35);
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = i % 2 === 0 ? st.bush[0] : st.bush[1];
    ctx.beginPath();
    ctx.moveTo(0, -2.5);
    ctx.quadraticCurveTo(len * 0.55, -5.2, len, 0);
    ctx.quadraticCurveTo(len * 0.55, 4.8, 0, 2.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Layered shaded foliage lobes (back to front, matte painter gradients)
  const puffs = [
    [-r * 0.52, r * 0.02, r * 0.58, 0],
    [r * 0.5, r * 0.06, r * 0.54, 0],
    [0, -r * 0.12, r * 0.68, 0],
    [-r * 0.28, -r * 0.22, r * 0.48, 1],
    [r * 0.28, -r * 0.2, r * 0.45, 1],
    [0, -r * 0.32, r * 0.38, 2],
  ];
  for (const [px, py, pr, ci] of puffs) {
    const fg = ctx.createRadialGradient(px - pr * 0.28, py - pr * 0.32, pr * 0.08, px, py, pr);
    fg.addColorStop(0, st.bush[Math.min(2, ci + 1)]);
    fg.addColorStop(0.65, st.bush[ci]);
    fg.addColorStop(1, "rgba(18,22,18,0.82)");
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.ellipse(px, py, pr * 1.12, pr * 0.78, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Subtle contour along lower skirt
  ctx.strokeStyle = "rgba(18,16,22,0.28)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(0, r * 0.08, r * 0.96, r * 0.42, 0, 0.12, Math.PI - 0.12);
  ctx.stroke();

  // Tiny clustered wildflowers (avoid oversized eye-like circles)
  const clusters = 1 + Math.floor(rng() * 2);
  for (let i = 0; i < clusters; i++) {
    const fx = (rng() - 0.5) * r * 1.05;
    const fy = -r * 0.05 - rng() * r * 0.35;
    const col = st.flower[Math.floor(rng() * st.flower.length)];
    ctx.fillStyle = col;
    ctx.globalAlpha = 0.85;
    for (let p = 0; p < 3; p++) {
      ctx.beginPath();
      ctx.arc(fx + (p - 1) * 1.6, fy + (p % 2) * 1.2, 1.05, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawRuin(ctx, x, y, s, st, rng) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "rgba(10,8,20,0.32)";
  ctx.beginPath();
  ctx.ellipse(4, 10 * s, 18 * s, 7 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  const pg = ctx.createLinearGradient(-10 * s, 0, 10 * s, 0);
  pg.addColorStop(0, st.stoneHi);
  pg.addColorStop(0.6, st.ruin);
  pg.addColorStop(1, "#352e3c");
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.moveTo(-10 * s, 8 * s);
  ctx.lineTo(-8 * s, -22 * s);
  ctx.lineTo(-3 * s, -18 * s);
  ctx.lineTo(2 * s, -26 * s);
  ctx.lineTo(8 * s, -20 * s);
  ctx.lineTo(10 * s, 8 * s);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#1c182499";
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = st.stoneHi;
  ctx.fillRect(-12 * s, 5 * s, 24 * s, 5 * s);
  ctx.strokeRect(-12 * s, 5 * s, 24 * s, 5 * s);
  ctx.fillStyle = st.bush[1];
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(-8 * s + i * 5 * s + rng() * 2, 6 * s - rng() * 8 * s, 3 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function paintTerrain() {
  const id = L,
    artMap = { 11: 0, 12: 2, 13: 3, 14: 4 },
    texId = artMap[id] != null ? artMap[id] : id <= 10 ? id : id % 10,
    canvas = bg.getContext("2d");
  const v15StageUrl = (typeof getStageBackdropUrl === "function")
    ? getStageBackdropUrl(id)
    : `art/${texId}.webp`;
  terrain = new Image();
  terrain.onload = () => {
    if (id !== L) return;
    const st = BIOME_STYLE[id] || BIOME_STYLE[texId] || BIOME_STYLE[0];
    const rng = makeRng(id * 97 + 13);
    const curve = buildSmoothPath(path, 38);
    canvas.save();
    // Cover-fit para preservar proporção cinematográfica das arenas pintadas V15
    const iw = terrain.naturalWidth || 800, ih = terrain.naturalHeight || 450;
    const sc = Math.max(800 / iw, 450 / ih);
    const dw = iw * sc, dh = ih * sc;
    canvas.drawImage(terrain, (800 - dw) / 2, (450 - dh) / 2, dw, dh);

    // Subtle atmospheric lighting glaze for richer RPG depth
    const light = canvas.createRadialGradient(260, 120, 40, 400, 240, 560);
    light.addColorStop(0, "rgba(255,248,215,0.10)");
    light.addColorStop(0.55, "rgba(0,0,0,0)");
    light.addColorStop(1, "rgba(10,12,28,0.24)");
    canvas.fillStyle = light;
    canvas.fillRect(0, 0, 800, 450);

    // Natural terrain micro-details (grass blades, pebbles, flowers) outside the path
    for (let i = 0; i < 160; i++) {
      const px = rng() * 800, py = 46 + rng() * 394;
      if (distToPath(px, py, path) < 30) continue;
      const gCol = st.bush[i % 3];
      canvas.strokeStyle = typeof hexAlpha === "function" ? hexAlpha(gCol, "cc") : gCol;
      canvas.lineWidth = 1.4;
      canvas.beginPath();
      canvas.moveTo(px, py);
      canvas.quadraticCurveTo(px - 2, py - 5, px - 3 - rng() * 2, py - 7 - rng() * 4);
      canvas.moveTo(px + 2, py);
      canvas.quadraticCurveTo(px + 4, py - 5, px + 5 + rng() * 2, py - 6 - rng() * 4);
      canvas.stroke();
      if (rng() < 0.24) {
        canvas.fillStyle = st.flower[Math.floor(rng() * st.flower.length)];
        canvas.beginPath();
        canvas.arc(px + (rng() - 0.5) * 6, py - 4 - rng() * 4, 1.5 + rng() * 1.1, 0, Math.PI * 2);
        canvas.fill();
      }
    }

    // Soft smooth curved fantasy trail (preserving exact waypoint geometry)
    canvas.lineJoin = canvas.lineCap = "round";
    for (const [width, color] of [
      [58, "rgba(12,10,18,0.22)"],
      [50, typeof hexAlpha === "function" ? hexAlpha(st.edge, "99") : st.edge],
      [44, "rgba(22,16,24,0.48)"],
      [39, typeof hexAlpha === "function" ? hexAlpha(st.dirt, "e6") : st.dirt],
      [32, typeof hexAlpha === "function" ? hexAlpha(st.inner, "dc") : st.inner],
      [22, "rgba(255,244,218,0.20)"],
    ]) {
      traceCurve(canvas, curve);
      canvas.lineWidth = width;
      canvas.strokeStyle = color;
      canvas.stroke();
    }

    // Edge border stones & irregular inner flagstones along the smooth path
    const edgeSamples = sampleCurve(curve, 14);
    for (const sp of edgeSamples) {
      const nx = -Math.sin(sp.ang), ny = Math.cos(sp.ang);
      for (const side of [-1, 1]) {
        if (rng() < 0.16) continue;
        const off = 20.5 + (rng() - 0.5) * 4;
        const rx = sp.x + nx * side * off;
        const ry = sp.y + ny * side * off;
        const rw = 4.5 + rng() * 4.5, rh = 3.2 + rng() * 2.8;
        canvas.save();
        canvas.translate(rx, ry);
        canvas.rotate(sp.ang + (rng() - 0.5) * 0.5);
        canvas.fillStyle = "rgba(12,10,18,0.38)";
        canvas.beginPath();
        canvas.ellipse(0.8, 1.4, rw, rh, 0, 0, Math.PI * 2);
        canvas.fill();
        canvas.fillStyle = rng() < 0.4 ? st.stoneHi : st.stone;
        canvas.beginPath();
        canvas.ellipse(0, 0, rw, rh, 0, 0, Math.PI * 2);
        canvas.fill();
        canvas.strokeStyle = "rgba(20,16,26,0.45)";
        canvas.lineWidth = 0.8;
        canvas.stroke();
        canvas.restore();
      }
      // Stepping flagstones inside the trail
      if (rng() < 0.62) {
        const lat = (rng() - 0.5) * 16;
        const sx = sp.x + nx * lat, sy = sp.y + ny * lat;
        const sw = 5 + rng() * 5.5, sh = 3.4 + rng() * 3;
        canvas.save();
        canvas.translate(sx, sy);
        canvas.rotate(sp.ang + (rng() - 0.5) * 0.7);
        canvas.fillStyle = rng() < 0.5 ? "rgba(255,248,230,0.22)" : "rgba(40,28,24,0.16)";
        canvas.beginPath();
        canvas.roundRect(-sw, -sh, sw * 2, sh * 2, 3);
        canvas.fill();
        canvas.strokeStyle = "rgba(35,24,18,0.22)";
        canvas.lineWidth = 0.7;
        canvas.stroke();
        canvas.restore();
      }
    }

    // Fine pebble grain & subtle glowing center trail dots
    const centerSamples = sampleCurve(curve, 22);
    for (const sp of centerSamples) {
      canvas.fillStyle = typeof hexAlpha === "function" ? hexAlpha(st.glow, "88") : st.glow;
      canvas.beginPath();
      canvas.arc(sp.x, sp.y, 1.6, 0, Math.PI * 2);
      canvas.fill();
    }
    for (let i = 0; i < 120; i++) {
      const sp = edgeSamples[Math.floor(rng() * edgeSamples.length)];
      if (!sp) break;
      const nx = -Math.sin(sp.ang), ny = Math.cos(sp.ang);
      const lat = (rng() - 0.5) * 32;
      canvas.fillStyle = rng() < 0.5 ? "rgba(255,245,220,0.30)" : "rgba(30,20,16,0.25)";
      canvas.beginPath();
      canvas.arc(sp.x + nx * lat, sp.y + ny * lat, 0.9 + rng() * 1.4, 0, Math.PI * 2);
      canvas.fill();
    }

    // Environmental props (ruins, boulders, flowering bushes) placed cleanly off path and slots
    const freeSpot = (x, y, pad) => {
      if (x < 34 || x > 740 || y < 62 || y > 426) return false;
      if (distToPath(x, y, path) < pad) return false;
      if (typeof slots !== "undefined") {
        for (const [sx, sy] of slots) if (Math.hypot(x - sx, y - sy) < 42) return false;
      }
      return true;
    };

    const placed = [];
    const tryAdd = (kind, minGap, pad) => {
      for (let t = 0; t < 24; t++) {
        const x = 40 + rng() * 690, y = 68 + rng() * 355;
        if (!freeSpot(x, y, pad)) continue;
        if (placed.some((p) => Math.hypot(p.x - x, p.y - y) < minGap)) continue;
        placed.push({ x, y, kind });
        return { x, y };
      }
      return null;
    };

    for (let i = 0; i < 3; i++) {
      const p = tryAdd("ruin", 120, 56);
      if (p) drawRuin(canvas, p.x, p.y, 0.72 + rng() * 0.3, st, rng);
    }
    for (let i = 0; i < 7; i++) {
      const p = tryAdd("rock", 56, 44);
      if (p) drawRock(canvas, p.x, p.y, 8 + rng() * 7, st, rng);
    }
    for (let i = 0; i < 9; i++) {
      const p = tryAdd("shrub", 48, 42);
      if (p) drawShrub(canvas, p.x, p.y, 9 + rng() * 6, st, rng);
    }

    // Dynamic layered trees (animated in scenery.js)
    trees = [];
    for (let i = 0; i < 5; i++) {
      const p = tryAdd("tree", 85, 52);
      if (p) trees.push([p.x, p.y]);
    }

    canvas.restore();
  };
  terrain.src = v15StageUrl;
}
function spriteAt(id, x, y, size, phase) {
  let img = null;
  if (id >= 9 && id <= 12 && typeof window.getV15BossSprite === "function") {
    img = window.getV15BossSprite(id - 8);
  } else if (typeof window.getV15MobSprite === "function") {
    const m = window.getV15MobSprite(typeof L !== "undefined" ? L : 0, id);
    img = m ? m.img : null;
  }
  if (!img || !img.complete || !img.naturalWidth) return;
  g.save();
  g.translate(x, y);
  g.rotate(Math.sin(phase) * 0.06);
  g.scale(1, 1 + 0.04 * Math.sin(phase));
  g.drawImage(img, -size / 2, -size * 0.62, size, size);
  g.restore();
}
function bossBar() {
  const e = S.E.find((e) => e.boss);
  if (!e) return;
  g.save();
  g.fillStyle = "rgba(18, 9, 34, 0.88)";
  g.beginPath();
  g.roundRect(190, 42, 420, 22, 8);
  g.fill();
  g.strokeStyle = e.raidBoss ? (e.raidColor || "#ffd96b") : "rgba(230, 191, 106, 0.72)";
  g.lineWidth = 1.6;
  g.stroke();
  const fillW = Math.max(0, 416 * Math.max(0, e.hp / Math.max(1, e.max)));
  g.fillStyle = e.raidBoss ? (e.raidColor || "#d62988") : "#c92852";
  g.beginPath();
  g.roundRect(192, 44, fillW, 18, 6);
  g.fill();
  // 3-phase markers for Raid bosses
  if (e.raidBoss) {
    g.fillStyle = "#fff8d6cc";
    g.fillRect(192 + 416 * 0.65, 44, 2, 18);
    g.fillRect(192 + 416 * 0.30, 44, 2, 18);
  }
  let v15Name = "";
  if (typeof V15_BOSS_DATA !== "undefined" && V15_BOSS_DATA[e.boss]) {
    const bd = V15_BOSS_DATA[e.boss];
    v15Name = typeof bi === "function" ? bi(bd.namePt, bd.nameEn) : bd.namePt;
  }
  const bossTitle = e.raidBoss
    ? e.raidName + " · " + (typeof bi === "function" ? bi("Fase ", "Phase ") : "Fase ") + (e.phase || 1) + "/3"
    : (v15Name || ["", "Devorador", "Rainha do Enxame", "Titã Carmesim", "Soberana do Eclipse"][e.boss]);
  text(bossTitle + " · " + Math.ceil(e.hp), 400, 58, 12.5, "#fff7df");
  g.restore();
}
function ribbon(x, y, angle, color) {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(-14, 4);
  g.bezierCurveTo(-4, -14, 4, 11, 14, -5);
  g.strokeStyle = color;
  g.lineWidth = 5;
  g.stroke();
  g.strokeStyle = "#fff";
  g.lineWidth = 1.5;
  g.stroke();
  g.restore();
}
function ultimate(h) {
  if (!S || S.pause || S.over || !h || !(h.charge >= 100)) return;
  const a = H[h.k];
  if (!a) return;
  cur = h.k;
  h.charge = 0;
  h.anim = S.t;
  h.q = 0;
  h.cast = S.t;
  h.ultFx = S.t;
  if (a.ty === 4) {
    S.hp = Math.min(20, (S.hp || 0) + 6);
    S.ward = Math.min(12, Math.max(S.ward || 0, 0) + 4);
    S.bless = Math.max(S.bless || 0, 4.5);
  } else if (a.ty === 5) {
    S.gold += 160 + (h.l || 1) * 25;
    S.ward = Math.min(12, (S.ward || 0) + 2);
  } else if (a.ty === 6) {
    for (let i = 0; i < 8; i++) minion(h, a.d * h.l * 2, i * 12);
  } else {
    S.E.slice().forEach(function (e) {
      if (!e || e.hp <= 0) return;
      hit(e, a.d * power(h) * (h.l + 3) * (a.ty === 3 ? 2.6 : 1.6));
      if (a.ty === 3) e.freeze = e.boss ? 2 : 4;
    });
  }
  if (lv(h.k) >= 6 && talents[h.k]) S.ward = Math.min(12, (S.ward || 0) + 2);
  if (typeof getHeroEvoLevel === "function" && getHeroEvoLevel(h.k) >= 2) S.ward = Math.min(12, (S.ward || 0) + 1);
  if (typeof getHeroEvoLevel === "function" && getHeroEvoLevel(h.k) >= 3) {
    S.F.push({ r: 160, col: "#ffd86b", x: h.x, y: h.y, t: 0.7, dur: 0.7 });
  }
  var activeUltFx = S.F.filter(function (o) { return o.fx != null && o.fx >= 100; }).length;
  if (activeUltFx < 2) {
    S.F.push({ fx: 100 + h.k, x: h.x, y: h.y, c: a.col || EC[h.k % 5], ty: a.ty, el: h.k % 5, dur: 1.5, t: 1.5 });
  }
  S.F.push({ s: (a.divine ? "✦ DIVINA · " : "Suprema · ") + (a.ultName || a.n), x: 400, y: 122, big: 1, t: 1.3 });
  S.ultBanner = {
    hero: a.n,
    name: a.ultName || a.s || "Suprema",
    col: a.col || EC[h.k % 5],
    t: 0.85,
    dur: 0.85,
  };
  hsfx(h.k, 2);
  S._uiDirty = true;
}
function charge(dt) {
  for (const h of S.T)
    if (!h.clone && H[h.k]) {
      const rStats = typeof getHeroCombatStats === "function" ? getHeroCombatStats(h.k, h.l, 1) : null;
      const uMult = rStats ? rStats.ultMult : 1;
      h.charge = Math.min(
        100,
        (h.charge || 0) +
          (S.E.length ? dt * (talents[h.k] === 1 ? 3.75 : 3) * uMult : 0),
      );
    }
}
function cooldown() {
  const h = S.sel;
  if (!h) return;
  if (h.b) {
    const specTxt = h.b.querySelector(".v15-skill-txt small");
    const specFill = h.b.querySelector(".v15-skill-cd-fill");
    const specReady = !(h.sc > 0) && !S.pause;
    if (specTxt) {
      specTxt.textContent = h.sc > 0 ? "Recarga · " + Math.ceil(h.sc) + "s" : "Pronta para usar";
      if (specFill) {
        const pct = h.sc > 0 ? Math.max(0, Math.min(100, (1 - h.sc / 10) * 100)) : 100;
        specFill.style.width = pct + "%";
      }
      h.b.classList.toggle("ready", specReady);
    } else {
      h.b.textContent = H[h.k].s + (h.sc > 0 ? " · " + Math.ceil(h.sc) + "s" : "");
    }
    h.b.disabled = h.sc > 0 || S.pause;
  }
  if (h.ult) {
    const ch = Math.floor(h.charge || 0);
    const ultTxt = h.ult.querySelector(".v15-skill-txt small");
    const ultFill = h.ult.querySelector(".v15-skill-cd-fill");
    const ultReady = ch >= 100 && !S.pause;
    if (ultTxt) {
      ultTxt.textContent = ch >= 100 ? "ENERGIA 100% · PRONTA!" : "Energia · " + ch + "%";
      if (ultFill) ultFill.style.width = Math.max(0, Math.min(100, ch)) + "%";
      h.ult.classList.toggle("ready", ultReady);
    } else {
      h.ult.textContent = "Suprema · " + ch + "%";
    }
    h.ult.disabled = !(h.charge >= 100) || S.pause;
  }
}
