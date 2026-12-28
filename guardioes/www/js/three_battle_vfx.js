// Guardiões do Cristal V16 — Motor 3D de Efeitos de Combate com Object Pooling Real
// Zero alocação de Mesh/Material/Texture por frame, limite adaptativo para Android (POCO F3),
// descarte limpo e identidade visual diferenciada por personagem/arma/elemento.
import * as THREE from '../vendor/three/three.module.js';

const W = 800;
const H = 450;

const POOL_CAPS = {
  sphere: 48,
  octa: 84,
  tetra: 48,
  coin: 36,
  cone: 40,
  torus: 36,
  arc: 24,
  pillar: 8,
  bolt: 64,
  rune: 16,
};

const state = {
  ready: false,
  failed: false,
  active: false,
  softGl: false,
  renderer: null,
  scene: null,
  camera: null,
  canvas: null,
  effects: [],
  lastRectKey: '',
  geomCache: null,
  sharedRuneTex: null,
  pools: {},
  heroLastBurst: new Map(),
  heroProfiles: new Map(),
  stats: {
    allocCount: 0,
    reuseCount: 0,
    droppedCount: 0,
    peakActive: 0,
  },
};

function safeQuality() {
  try {
    return typeof window.quality === 'function' ? Math.max(0, Math.min(3, window.quality())) : 2;
  } catch (_) {
    return 2;
  }
}

function normalizeHex(c, fallback = '#9a6cff') {
  if (!c || typeof c !== 'string') return fallback;
  const s = c.trim();
  if (s[0] === '#' && s.length === 4) {
    return '#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3];
  }
  if (s[0] === '#' && s.length >= 7) return s.slice(0, 7);
  return fallback;
}

function getHeroProfile(heroId, fallbackColor) {
  const id = Number(heroId);
  const key = id + '|' + (fallbackColor || '');
  const cached = state.heroProfiles.get(key);
  if (cached) return cached;

  const h = (typeof window.H !== 'undefined' && window.H && window.H[id]) || null;
  const name = (h && h.n ? String(h.n) : '').toLowerCase();
  const ty = h ? Number(h.ty) : 0;
  const col = normalizeHex(fallbackColor || (h && h.col) || '#9a6cff');

  let prof;
  if (id === 20 || name === 'midas') {
    prof = { arch: 'gold', color: '#ffd952', accent: '#fff4b8', ty };
  } else if (['yuki', 'nami', 'mizuki', 'suzu', 'vera', 'sora'].includes(name)) {
    prof = { arch: 'ice', color: '#6ee2ff', accent: '#e0fbff', ty };
  } else if (['pira', 'draka', 'ignis', 'noell', 'rin', 'mika'].includes(name)) {
    prof = { arch: 'fire', color: '#ff7038', accent: '#ffd56b', ty };
  } else if (['tempesta', 'aurora'].includes(name)) {
    prof = { arch: 'electric', color: '#7be8ff', accent: '#fff3a0', ty };
  } else if (['seraphine', 'solara', 'aurelia', 'astraea', 'hana', 'elena', 'vitalia'].includes(name)) {
    prof = { arch: 'light', color: '#ffe388', accent: '#ffffff', ty };
  } else if (['nyxara', 'mortis', 'umbra', 'lilith', 'malakor', 'carmilla', 'vespera'].includes(name)) {
    prof = { arch: 'shadow', color: '#b56bff', accent: '#ff5c8a', ty };
  } else if (['chronia', 'sybilla', 'aeternia', 'calypso', 'ouroboros', 'thalor', 'orvélia'].includes(name)) {
    prof = { arch: 'arcane', color: col, accent: '#e7d2ff', ty };
  } else if (ty === 1) prof = { arch: 'arrow', color: col, accent: '#fff2cc', ty };
  else if (ty === 2) prof = { arch: 'arcane', color: col, accent: '#ffe4ff', ty };
  else if (ty === 3) prof = { arch: 'ice', color: col, accent: '#e4f8ff', ty };
  else if (ty === 4) prof = { arch: 'light', color: col, accent: '#fff7d4', ty };
  else if (ty === 5) prof = { arch: 'gold', color: '#ffd952', accent: '#fff5c8', ty };
  else if (ty === 6) prof = { arch: 'shadow', color: col, accent: '#d8b4ff', ty };
  else prof = { arch: 'blade', color: col, accent: '#ffffff', ty };

  state.heroProfiles.set(key, prof);
  return prof;
}

// UMA única textura rúnica branca reutilizável (tingida via material.color — zero leak de CanvasTexture!)
function getSharedRuneTexture() {
  if (state.sharedRuneTex) return state.sharedRuneTex;
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 256;
  const ctx = cv.getContext('2d');
  const cx = 128, cy = 128;

  const gr = ctx.createRadialGradient(cx, cy, 24, cx, cy, 122);
  gr.addColorStop(0, 'rgba(255,255,255,0)');
  gr.addColorStop(0.55, 'rgba(255,255,255,0.28)');
  gr.addColorStop(0.84, 'rgba(255,255,255,0.72)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gr;
  ctx.beginPath();
  ctx.arc(cx, cy, 122, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 102, 0, Math.PI * 2);
  ctx.stroke();

  ctx.setLineDash([12, 8]);
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(cx, cy, 86, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.lineWidth = 1.8;
  for (let pass = 0; pass < 2; pass++) {
    ctx.beginPath();
    for (let i = 0; i <= 3; i++) {
      const a = (i / 3) * Math.PI * 2 + (pass * Math.PI) / 3;
      const px = cx + Math.cos(a) * 76;
      const py = cy + Math.sin(a) * 76;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.stroke();
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 94, cy + Math.sin(a) * 94, i % 3 ? 2.5 : 4, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.needsUpdate = true;
  state.sharedRuneTex = tex;
  return tex;
}

function buildPools() {
  const mkMesh = (kind, geom) => {
    const isRune = kind === 'rune';
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      map: isRune ? getSharedRuneTexture() : null,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(geom, mat);
    m.visible = false;
    m.frustumCulled = false;
    m.userData._poolKind = kind;
    state.scene.add(m);
    state.stats.allocCount++;
    return m;
  };

  Object.keys(POOL_CAPS).forEach((kind) => {
    const cap = state.softGl ? Math.max(8, Math.ceil(POOL_CAPS[kind] * 0.6)) : POOL_CAPS[kind];
    const geom = kind === 'rune' ? state.geomCache.plane : state.geomCache[kind];
    const arr = [];
    for (let i = 0; i < cap; i++) arr.push(mkMesh(kind, geom));
    state.pools[kind] = arr;
  });
}

function acquire(kind, hex, opacity = 0.9) {
  const arr = state.pools[kind];
  if (!arr || !arr.length) {
    state.stats.droppedCount++;
    return null;
  }
  const m = arr.pop();
  m.visible = true;
  m.position.set(0, 0, 10);
  m.rotation.set(0, 0, 0);
  m.scale.set(1, 1, 1);
  m.material.color.set(normalizeHex(hex));
  m.material.opacity = opacity;
  state.stats.reuseCount++;
  return m;
}

function release(m) {
  if (!m) return;
  const kind = m.userData && m.userData._poolKind;
  m.visible = false;
  m.material.opacity = 0;
  if (kind && state.pools[kind]) state.pools[kind].push(m);
}

function init() {
  if (state.ready || state.failed || typeof document === 'undefined') return state.ready;
  try {
    const parent = document.getElementById('cv') || document.body;
    const canvas = document.createElement('canvas');
    canvas.id = 'v15-battle-vfx-canvas';
    canvas.style.cssText =
      'position:fixed;pointer-events:none;z-index:4;left:0;top:0;width:0;height:0;background:transparent;';
    parent.appendChild(canvas);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false, // desliga MSAA na camada VFX aditiva para fluidez no Android
      powerPreference: 'high-performance',
      premultipliedAlpha: true,
    });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));

    try {
      const gl = renderer.getContext();
      const dbg = gl && gl.getExtension('WEBGL_debug_renderer_info');
      const rName = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
      state.softGl = /swiftshader|llvmpipe|software/i.test(rName);
    } catch (_) {}

    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      state.active = false;
    });

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(0, W, 0, H, -300, 300);
    camera.position.z = 120;

    state.geomCache = {
      sphere: new THREE.SphereGeometry(1, 8, 6),
      octa: new THREE.OctahedronGeometry(1, 0),
      tetra: new THREE.TetrahedronGeometry(1, 0),
      cone: new THREE.ConeGeometry(1, 2.3, 5),
      coin: new THREE.CylinderGeometry(1, 1, 0.28, 10),
      arc: new THREE.RingGeometry(0.58, 1, 12, 1, -0.95, 1.9),
      torus: new THREE.TorusGeometry(1, 0.14, 6, 18),
      plane: new THREE.PlaneGeometry(2, 2),
      pillar: new THREE.CylinderGeometry(0.65, 1, 1, 10, 1, true),
      bolt: new THREE.BoxGeometry(1, 1, 1),
    };

    state.renderer = renderer;
    state.scene = scene;
    state.camera = camera;
    state.canvas = canvas;
    buildPools();
    state.ready = true;
    syncRect(true);
    return true;
  } catch (_) {
    state.failed = true;
    state.ready = false;
    return false;
  }
}

function getLetterboxedRect() {
  const c = document.getElementById('c');
  if (!c) return null;
  const r = c.getBoundingClientRect();
  const cw = r.width || 800;
  const ch = r.height || 450;
  if (cw < 4 || ch < 4) return null;
  const target = W / H;
  const box = cw / ch;
  let rw = cw, rh = ch, ox = 0, oy = 0;
  if (box > target) {
    rw = ch * target;
    ox = (cw - rw) * 0.5;
  } else {
    rh = cw / target;
    oy = (ch - rh) * 0.5;
  }
  return {
    left: Math.round(r.left + ox),
    top: Math.round(r.top + oy),
    width: Math.round(rw),
    height: Math.round(rh),
  };
}

function syncRect(force) {
  if (!state.ready || !state.canvas || !state.renderer) return;
  const rect = getLetterboxedRect();
  if (!rect) return;
  const key = `${rect.left}|${rect.top}|${rect.width}|${rect.height}|${state.active ? 1 : 0}`;
  if (!force && key === state.lastRectKey) return;
  state.lastRectKey = key;
  state.canvas.style.left = rect.left + 'px';
  state.canvas.style.top = rect.top + 'px';
  state.canvas.style.width = rect.width + 'px';
  state.canvas.style.height = rect.height + 'px';
  state.canvas.style.display = state.active ? 'block' : 'none';
  state.renderer.setSize(rect.width, rect.height, false);
}

function setActive(on) {
  if (on && !state.ready) init();
  state.active = !!on;
  if (!state.active) clear();
  if (state.canvas) state.canvas.style.display = state.active ? 'block' : 'none';
  syncRect(true);
}

function recycleEffect(eff) {
  if (!eff || !eff.meshes) return;
  for (let i = 0; i < eff.meshes.length; i++) release(eff.meshes[i]);
  eff.meshes.length = 0;
}

function pushEffect(meshes, dur, updateFn) {
  if (!meshes || !meshes.length) return;
  const q = safeQuality();
  const maxEff = state.softGl ? 22 : [18, 32, 48, 64][q];
  while (state.effects.length >= maxEff) {
    recycleEffect(state.effects.shift());
    state.stats.droppedCount++;
  }
  const eff = { meshes, age: 0, dur: Math.min(1.8, Math.max(0.08, dur)), update: updateFn };
  state.effects.push(eff);
  if (state.effects.length > state.stats.peakActive) state.stats.peakActive = state.effects.length;
}

function clear() {
  while (state.effects.length) recycleEffect(state.effects.pop());
  state.heroLastBurst.clear();
  if (state.ready && state.renderer && state.scene && state.camera) {
    state.renderer.render(state.scene, state.camera);
  }
}

function canSpawnBasic(heroId, minGapMs = 140) {
  if (typeof document !== 'undefined' && document.hidden) return false;
  if (typeof S !== 'undefined' && S && S.pause) return false;
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const prev = state.heroLastBurst.get(heroId) || 0;
  const gap = state.softGl ? minGapMs * 1.4 : minGapMs;
  if (now - prev < gap) return false;
  state.heroLastBurst.set(heroId, now);
  return true;
}

function inViewport(x, y) {
  return x >= -80 && x <= W + 80 && y >= -80 && y <= H + 80;
}

function spawnProjectile(x, y, tx, ty, heroId, color) {
  if (!inViewport(x, y) && !inViewport(tx, ty)) return;
  if (!canSpawnBasic('p_' + heroId, 130)) return;
  if (!state.active && !init()) return;
  setActive(true);
  const prof = getHeroProfile(heroId, color);
  const dist = Math.hypot(tx - x, ty - y) || 1;
  const ang = Math.atan2(ty - y, tx - x);
  const dur = Math.min(0.3, Math.max(0.11, dist / 640));

  const mainKind = prof.arch === 'gold' ? 'coin' : (prof.arch === 'fire' ? 'sphere' : (prof.arch === 'arrow' ? 'cone' : 'octa'));
  const main = acquire(mainKind, prof.arch === 'arrow' ? prof.accent : prof.color, 0.96);
  if (!main) return;
  const meshes = [main];
  const halo = safeQuality() >= 1 ? acquire(prof.arch === 'shadow' ? 'torus' : 'octa', prof.accent, 0.72) : null;
  if (halo) meshes.push(halo);

  if (prof.arch === 'gold') main.scale.set(6, 6, 6);
  else if (prof.arch === 'ice') main.scale.set(9, 4, 4);
  else if (prof.arch === 'arrow') main.scale.set(2.8, 8.5, 2.8);
  else main.scale.set(6.5, 6.5, 6.5);
  if (halo) halo.scale.set(prof.arch === 'shadow' ? 8.5 : 4.2, prof.arch === 'shadow' ? 8.5 : 4.2, 4);

  pushEffect(meshes, dur, (p) => {
    const arcLift = prof.arch === 'fire' || prof.arch === 'gold' ? Math.sin(p * Math.PI) * 18 : Math.sin(p * Math.PI) * 5;
    const cx = x + (tx - x) * p;
    const cy = y - 10 + (ty - y) * p - arcLift;
    const cz = 12 + Math.sin(p * Math.PI) * 12;
    main.position.set(cx, cy, cz);
    if (prof.arch === 'gold') {
      main.rotation.x = Math.PI * 0.5;
      main.rotation.z += 0.28;
    } else if (prof.arch === 'arrow') {
      main.rotation.z = ang - Math.PI * 0.5;
    } else {
      main.rotation.z = ang + (prof.arch === 'shadow' ? p * 8 : 0);
    }
    const fade = p > 0.74 ? (1 - p) / 0.26 : 1;
    main.material.opacity = fade * 0.96;
    if (halo) {
      halo.position.set(cx, cy, cz - 1);
      halo.rotation.z = -ang - p * 6;
      halo.material.opacity = fade * 0.65;
    }
  });
}

function spawnSlash(x, y, angle, heroId, color) {
  if (!inViewport(x, y)) return;
  if (!canSpawnBasic('s_' + heroId, 130)) return;
  if (!state.active && !init()) return;
  setActive(true);
  const prof = getHeroProfile(heroId, color);
  const main = acquire('arc', prof.color, 0.94);
  if (!main) return;
  const edge = acquire('arc', prof.accent, 0.96);
  const meshes = edge ? [main, edge] : [main];
  main.position.set(x, y - 6, 16);
  if (edge) edge.position.set(x, y - 6, 17);

  pushEffect(meshes, 0.23, (p) => {
    const s = 0.7 + p * 0.92;
    const rz = angle - 0.5 + p * 1.1;
    const a = 1 - p * p;
    main.scale.set(22 * s, 22 * s, 1);
    main.rotation.z = rz;
    main.material.opacity = a * 0.92;
    if (edge) {
      edge.scale.set(26 * s, 26 * s, 1);
      edge.rotation.z = rz + 0.08;
      edge.material.opacity = a;
    }
  });
}

function spawnLightning(x, y, tx, ty, color = '#7be8ff', bypassThrottle = false) {
  if (!inViewport(x, y) && !inViewport(tx, ty)) return;
  if (!bypassThrottle && !canSpawnBasic('l_' + Math.round(x / 40), 150)) return;
  if (!state.active && !init()) return;
  setActive(true);

  const segs = state.softGl ? 4 : 5;
  const dx = tx - x, dy = ty - y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  const meshes = [];
  let px = x, py = y;

  for (let i = 1; i <= segs; i++) {
    const t = i / segs;
    const jitter = i === segs ? 0 : (Math.random() - 0.5) * 24;
    const qx = x + dx * t + nx * jitter;
    const qy = y + dy * t + ny * jitter;
    const segLen = Math.hypot(qx - px, qy - py);
    const rz = Math.atan2(qy - py, qx - px);
    const outer = acquire('bolt', color, 0.92);
    if (outer) {
      outer.scale.set(segLen + 2, 4.2, 1);
      outer.position.set((px + qx) * 0.5, (py + qy) * 0.5, 21);
      outer.rotation.z = rz;
      meshes.push(outer);
    }
    const core = acquire('bolt', '#ffffff', 0.96);
    if (core) {
      core.scale.set(segLen + 2, 1.7, 1);
      core.position.set((px + qx) * 0.5, (py + qy) * 0.5, 22);
      core.rotation.z = rz;
      meshes.push(core);
    }
    px = qx;
    py = qy;
  }

  pushEffect(meshes, 0.19, (p) => {
    const flicker = p < 0.3 ? 1 : Math.max(0, (1 - p) * 1.15);
    for (let i = 0; i < meshes.length; i++) meshes[i].material.opacity = flicker;
  });
}

function spawnImpact(x, y, heroId, color, radius = 24, isCrit = false) {
  if (!inViewport(x, y)) return;
  if (!isCrit && !canSpawnBasic('i_' + heroId, 160)) return;
  if (!state.active && !init()) return;
  setActive(true);
  const prof = getHeroProfile(heroId, color);
  const meshes = [];
  const ring = acquire('torus', prof.color, 0.88);
  const flash = acquire('sphere', prof.accent, isCrit ? 0.9 : 0.68);
  if (ring) { ring.position.set(x, y, 10); meshes.push(ring); }
  if (flash) { flash.position.set(x, y, 11); meshes.push(flash); }

  const q = safeQuality();
  const shardCount = state.softGl ? 2 : isCrit ? 5 : [1, 2, 3, 5][q];
  const shardKind = prof.arch === 'gold' ? 'coin' : (prof.arch === 'ice' ? 'octa' : 'tetra');
  const shards = [];
  for (let i = 0; i < shardCount; i++) {
    const m = acquire(shardKind, i % 2 ? prof.accent : prof.color, 0.92);
    if (!m) break;
    const a = (i / shardCount) * Math.PI * 2 + Math.random() * 0.4;
    const sp = 26 + Math.random() * radius * 1.25;
    m.scale.setScalar(isCrit ? 5 : 3.5);
    m.position.set(x, y, 12);
    meshes.push(m);
    shards.push({ m, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 10 });
  }

  pushEffect(meshes, isCrit ? 0.42 : 0.3, (p) => {
    if (ring) {
      const rs = radius * (0.35 + p * 1.15);
      ring.scale.set(rs, rs * 0.46, 1);
      ring.material.opacity = (1 - p) * 0.88;
    }
    if (flash) {
      flash.scale.setScalar((isCrit ? 15 : 8.5) * (1 - p * 0.8));
      flash.material.opacity = (1 - p) * (isCrit ? 0.9 : 0.62);
    }
    for (let i = 0; i < shards.length; i++) {
      const sh = shards[i];
      sh.m.position.set(x + sh.vx * p, y + sh.vy * p + p * p * 26, 12 + p * 8);
      sh.m.rotation.z += 0.22;
      sh.m.material.opacity = 1 - p;
    }
  });
}

function spawnMagicCircle(x, y, radius = 48, color = '#c985ff', duration = 0.85) {
  if (!inViewport(x, y)) return;
  if (!state.active && !init()) return;
  setActive(true);
  const mesh = acquire('rune', color, 0.9);
  if (!mesh) return;
  mesh.position.set(x, y + 8, 2);
  mesh.scale.set(radius, radius * 0.48, 1);

  pushEffect([mesh], duration, (p) => {
    const env = p < 0.15 ? p / 0.15 : p > 0.72 ? (1 - p) / 0.28 : 1;
    mesh.material.opacity = Math.max(0, env * 0.9);
    mesh.rotation.z = p * Math.PI * 1.6;
    const sc = radius * (0.78 + Math.min(1, p * 3.5) * 0.3);
    mesh.scale.set(sc, sc * 0.48, 1);
  });
}

function spawnExplosion(x, y, radius = 56, heroId = 2, color = '#ff7b3b') {
  if (!inViewport(x, y)) return;
  if (!canSpawnBasic('e_' + heroId, 180)) return;
  if (!state.active && !init()) return;
  setActive(true);
  const prof = getHeroProfile(heroId, color);
  const meshes = [];
  const core = acquire('sphere', prof.accent, 0.88);
  const ring = acquire('torus', prof.color, 0.94);
  if (core) { core.position.set(x, y, 14); meshes.push(core); }
  if (ring) { ring.position.set(x, y, 15); meshes.push(ring); }

  const cnt = state.softGl ? 3 : Math.max(4, safeQuality() * 2 + 2);
  const embers = [];
  for (let i = 0; i < cnt; i++) {
    const m = acquire('octa', i % 2 ? prof.accent : prof.color, 0.92);
    if (!m) break;
    const a = (i / cnt) * Math.PI * 2;
    m.scale.setScalar(4.6);
    m.position.set(x, y, 16);
    meshes.push(m);
    embers.push({ m, vx: Math.cos(a) * radius * 1.35, vy: Math.sin(a) * radius * 0.9 - 14 });
  }

  pushEffect(meshes, 0.48, (p) => {
    if (core) {
      core.scale.setScalar(radius * (0.22 + p * 0.72));
      core.material.opacity = (1 - p) * 0.8;
    }
    if (ring) {
      ring.scale.set(radius * (0.25 + p * 1.18), radius * (0.14 + p * 0.56), 1);
      ring.material.opacity = (1 - p) * 0.92;
    }
    for (let i = 0; i < embers.length; i++) {
      const eb = embers[i];
      eb.m.position.set(x + eb.vx * p, y + eb.vy * p + p * p * 28, 16 + p * 12);
      eb.m.rotation.z += 0.24;
      eb.m.material.opacity = 1 - p;
    }
  });
}

function spawnUltimate(x, y, heroId, color) {
  if (!state.active && !init()) return;
  setActive(true);
  const prof = getHeroProfile(heroId, color);
  spawnMagicCircle(x, y + 6, 86, prof.color, 1.25);

  const meshes = [];
  const pillar = acquire('pillar', prof.color, 0.58);
  const ringA = acquire('torus', prof.accent, 0.95);
  const ringB = acquire('torus', prof.color, 0.88);
  if (pillar) { pillar.position.set(x, y - 85, 19); meshes.push(pillar); }
  if (ringA) { ringA.position.set(x, y, 20); meshes.push(ringA); }
  if (ringB) { ringB.position.set(x, y, 20); meshes.push(ringB); }

  if (prof.arch === 'electric') {
    const bolts = state.softGl ? 2 : 3;
    for (let i = 0; i < bolts; i++) {
      const ox = (i - 1) * 38;
      spawnLightning(x + ox, Math.max(0, y - 140), x + ox * 0.7, y + 10, prof.color, true);
    }
  }

  const cnt = state.softGl ? 5 : Math.min(10, 5 + safeQuality() * 2);
  const itemKind = prof.arch === 'gold' ? 'coin' : (prof.arch === 'fire' ? 'cone' : 'octa');
  const items = [];
  for (let i = 0; i < cnt; i++) {
    const m = acquire(itemKind, i % 2 ? prof.accent : prof.color, 0.95);
    if (!m) break;
    m.scale.setScalar(prof.arch === 'gold' ? 7 : 7.5);
    m.position.set(x, y, 22);
    meshes.push(m);
    items.push({ m, a: (i / cnt) * Math.PI * 2, speed: 56 + (i % 3) * 24, lift: prof.arch === 'gold' ? -90 : -40 });
  }

  pushEffect(meshes, 1.05, (p) => {
    const env = p < 0.16 ? p / 0.16 : 1 - (p - 0.16) / 0.84;
    if (pillar) {
      pillar.scale.set(22 + p * 36, 220, 22 + p * 36);
      pillar.material.opacity = Math.max(0, env * 0.52);
    }
    if (ringA) {
      ringA.scale.set(24 + p * 120, 12 + p * 54, 1);
      ringA.material.opacity = Math.max(0, (1 - p) * 0.94);
    }
    if (ringB) {
      ringB.scale.set(16 + Math.pow(p, 0.7) * 94, 9 + Math.pow(p, 0.7) * 42, 1);
      ringB.material.opacity = Math.max(0, (1 - p) * 0.82);
    }
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const rr = it.speed * p * 1.42;
      const spin = prof.arch === 'shadow' ? it.a + p * 5.0 : it.a + p * 2.0;
      it.m.position.set(
        x + Math.cos(spin) * rr,
        y + Math.sin(spin) * rr * 0.48 + it.lift * p + (prof.arch === 'gold' ? p * p * 124 : 0),
        22 + Math.sin(p * Math.PI) * 18,
      );
      it.m.rotation.z += 0.22;
      it.m.rotation.x += 0.14;
      it.m.material.opacity = Math.max(0, 1 - p);
    }
  });

  if (prof.arch === 'fire') spawnExplosion(x, y, 72, heroId, prof.color);
}

function step(dt) {
  if (!state.ready || !state.active) return;
  if (typeof document !== 'undefined' && document.hidden) return;
  syncRect(false);
  const cDt = Math.min(0.05, Math.max(0, dt || 0.016));
  for (let i = state.effects.length - 1; i >= 0; i--) {
    const eff = state.effects[i];
    eff.age += cDt;
    const p = eff.age / eff.dur;
    if (p >= 1) {
      recycleEffect(eff);
      state.effects.splice(i, 1);
    } else {
      eff.update(p);
    }
  }
  state.renderer.render(state.scene, state.camera);
}

function getPoolReport() {
  const available = {};
  Object.keys(state.pools).forEach((k) => { available[k] = state.pools[k].length; });
  return {
    ready: state.ready,
    active: state.active,
    softGl: state.softGl,
    activeEffects: state.effects.length,
    allocCount: state.stats.allocCount,
    reuseCount: state.stats.reuseCount,
    droppedCount: state.stats.droppedCount,
    peakActive: state.stats.peakActive,
    available,
    sharedRuneTexCount: state.sharedRuneTex ? 1 : 0,
  };
}

function disposeAll() {
  clear();
  Object.keys(state.pools).forEach((k) => {
    state.pools[k].forEach((m) => {
      if (state.scene) state.scene.remove(m);
      if (m.material) m.material.dispose();
    });
    state.pools[k].length = 0;
  });
  if (state.geomCache) {
    Object.values(state.geomCache).forEach((g) => g.dispose && g.dispose());
    state.geomCache = null;
  }
  if (state.sharedRuneTex) {
    state.sharedRuneTex.dispose();
    state.sharedRuneTex = null;
  }
  state.ready = false;
}

window.BattleVFX3D = {
  init,
  setActive,
  syncRect,
  clear,
  step,
  spawnProjectile,
  spawnSlash,
  spawnLightning,
  spawnImpact,
  spawnMagicCircle,
  spawnExplosion,
  spawnUltimate,
  disposeAll,
  getPoolReport,
  getStats: () => ({
    ready: state.ready,
    failed: state.failed,
    active: state.active,
    softGl: state.softGl,
    count: state.effects.length,
    allocCount: state.stats.allocCount,
    reuseCount: state.stats.reuseCount,
    peakActive: state.stats.peakActive,
  }),
};

window.addEventListener('resize', () => syncRect(true));
