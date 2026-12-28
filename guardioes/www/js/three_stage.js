// Guardiões do Cristal — Pira V10: Motor 3D Real Offline (Three.js + RoomEnvironment)
// Renderiza o Santuário Lunar de Cristal Ametista fiel às 4 referências visuais enviadas:
// - Cidadela de cristal violeta sob lua cheia e aurora
// - Pedestal rúnico circular elevado com anéis orbitais luminosos
// - Cristais facetados translúcidos flutuantes (MeshPhysicalMaterial + IBL)
// - Pétalas/motes flutuantes via InstancedMesh (1 draw call)
// - Personagem exibida como plano 2.5D em camadas de alta resolução dentro do espaço 3D real
//   (nota técnica honesta: não são malhas .glb/.vrm esqueléticas; o modo 3D|2D permite alternar).
import * as THREE from '../vendor/three/three.module.js';
import { RoomEnvironment } from '../vendor/three/jsm/environments/RoomEnvironment.js';

const Pira3D = (() => {
  let container = null;
  let renderer = null;
  let scene = null;
  let camera = null;
  let pmrem = null;
  let envRT = null;
  let rafId = 0;
  let active = false;
  let mode3d = true;
  let isSoftwareGl = false;
  let qualityLv = 2; // 0 Baixo, 1 Médio, 2 Alto, 3 Ultra

  // Scene hierarchy groups
  let shrineGroup = null;
  let heroGroup = null;
  let heroMesh = null;
  let heroShadow = null;
  let heroHalo = null;
  let runeOuter = null;
  let runeInner = null;
  let floatCrystals = [];
  let motesMesh = null;
  let motesData = [];
  let citadelGroup = null;
  let arenaPropsGroup = null;
  let arenaAnimObjs = [];
  let keyLight = null;
  let rimLight = null;
  let fillLight = null;

  // Texture cache (avoids VRAM churn when switching heroes/skins)
  const texLoader = new THREE.TextureLoader();
  const texCache = new Map();
  let curTexKey = '';
  let curHeroInfo = null;

  // Orbit / Zoom / Camera preset targets
  const targetOrbit = { yaw: 0, pitch: 0.06, dist: 5.6, targetY: 1.55 };
  const curOrbit = { yaw: 0, pitch: 0.06, dist: 5.6, targetY: 1.55 };
  let presetName = 'lobby';
  let dragging = false;
  let lastPtrX = 0;
  let lastPtrY = 0;
  let pinchDist = 0;

  // Animation preview state
  let animState = 'Idle';
  let animTimer = 0;
  let reactBounce = 0;
  let lastTime = 0;
  let clockT = 0;

  const PRESETS = {
    lobby:   { yaw: 0.0,   pitch: 0.06, dist: 5.8, targetY: 1.62, offsetX: -0.05 },
    gallery: { yaw: 0.0,   pitch: 0.06, dist: 6.0, targetY: 1.68, offsetX: 0.0 },
    closeup: { yaw: 0.08,  pitch: 0.10, dist: 3.1, targetY: 2.25, offsetX: 0.0 },
    evo:     { yaw: -0.22, pitch: 0.12, dist: 4.5, targetY: 1.65, offsetX: 0.0 },
    raid:    { yaw: 0.25,  pitch: 0.14, dist: 5.9, targetY: 1.50, offsetX: 0.0 },
  };

  // 9 Arenas temáticas com paleta real de neblina, céu, luz e cristais
  const ARENA_THEMES = [
    { id: 'citadel',   name: 'Cidadela Lunar',     fog: 0x1b0e3e, skyTop: '#07061c', skyMid: '#34196b', skyBot: '#55288d', crystal: 0xb866ff, accent: 0x6ce4ff, key: 0xfff0d4, fill: 0x7be0ff, rim: 0xd475ff, mote: 0xe6c8ff },
    { id: 'forest',    name: 'Bosque Élfico',      fog: 0x102822, skyTop: '#061a14', skyMid: '#184b36', skyBot: '#2e6f4a', crystal: 0x6bffa8, accent: 0xd6ff8a, key: 0xfff7d6, fill: 0x7ef7c2, rim: 0x56d97e, mote: 0xcfffe0 },
    { id: 'frost',     name: 'Glaciar Eterno',     fog: 0x162b4a, skyTop: '#081429', skyMid: '#1c4478', skyBot: '#4c86ba', crystal: 0x9cebff, accent: 0xe6f9ff, key: 0xf2faff, fill: 0x6bd4ff, rim: 0x74b2ff, mote: 0xffffff },
    { id: 'volcano',   name: 'Fornalha Rubra',     fog: 0x2c1112, skyTop: '#16060a', skyMid: '#59161a', skyBot: '#a3321e', crystal: 0xff6b38, accent: 0xffc65c, key: 0xffddb0, fill: 0xff8042, rim: 0xff3b2f, mote: 0xffaa55 },
    { id: 'celestial', name: 'Santuário Dourado',  fog: 0x241d42, skyTop: '#141132', skyMid: '#3c2d73', skyBot: '#8b643b', crystal: 0xffdc78, accent: 0xfff4cc, key: 0xfff8e0, fill: 0xc8c2ff, rim: 0xffbe55, mote: 0xfff0b3 },
    { id: 'abyss',     name: 'Fenda Abissal',      fog: 0x120621, skyTop: '#04010a', skyMid: '#240a42', skyBot: '#47126e', crystal: 0xc24dff, accent: 0xff4ea3, key: 0xe2c7ff, fill: 0x8042ff, rim: 0xff3ca6, mote: 0xd999ff },
    { id: 'ruins',     name: 'Ruínas Antigas',     fog: 0x221a30, skyTop: '#0c0917', skyMid: '#33284f', skyBot: '#614a6b', crystal: 0xd1b3ff, accent: 0xf2c97d, key: 0xffebd0, fill: 0xa694d4, rim: 0xe0aa5e, mote: 0xf5deb3 },
    { id: 'astral',    name: 'Horizonte Astral',   fog: 0x101438, skyTop: '#04051a', skyMid: '#1c246b', skyBot: '#5e2b8f', crystal: 0x7a9cff, accent: 0x6bf0ff, key: 0xe8f0ff, fill: 0x62e5ff, rim: 0xa866ff, mote: 0xa8ecff },
    { id: 'divine',    name: 'Coroa Divina',       fog: 0x2b1740, skyTop: '#120721', skyMid: '#4c1e6e', skyBot: '#944a75', crystal: 0xff9ee6, accent: 0xffe484, key: 0xfff4d6, fill: 0xff9be0, rim: 0xffd05a, mote: 0xfff3ba },
  ];

  // 5 Ciclos graduais de iluminação (sem comprometer visibilidade da heroína!)
  const LIGHT_PERIODS = [
    { id: 'amanhecer',  name: 'Amanhecer',  keyI: 1.75, fillI: 0.95, rimI: 3.6, hemiI: 1.15, exp: 1.06, tint: 0xffd0b0 },
    { id: 'dia',        name: 'Dia',        keyI: 2.15, fillI: 1.10, rimI: 3.2, hemiI: 1.32, exp: 1.14, tint: 0xfff6e8 },
    { id: 'entardecer', name: 'Entardecer', keyI: 1.85, fillI: 0.88, rimI: 4.5, hemiI: 1.08, exp: 1.04, tint: 0xff9e68 },
    { id: 'noite',      name: 'Noite',      keyI: 1.55, fillI: 1.05, rimI: 4.8, hemiI: 1.05, exp: 1.00, tint: 0xc2d4ff },
    { id: 'eclipse',    name: 'Eclipse',    keyI: 1.40, fillI: 0.90, rimI: 5.8, hemiI: 0.96, exp: 0.96, tint: 0xd088ff },
  ];

  let curArenaId = 'citadel';
  let curLightMode = 'auto'; // 'auto' ou um id de LIGHT_PERIODS
  let hemiLight = null;
  let floorMesh = null;
  let curSkyTex = null;

  function detectSoftwareGl(gl) {
    try {
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      const name = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(name);
    } catch {
      return false;
    }
  }

  function makeSkyTexture(arena) {
    const a = arena || ARENA_THEMES[0];
    const cv = document.createElement('canvas');
    cv.width = 512;
    cv.height = 512;
    const ctx = cv.getContext('2d');
    const gr = ctx.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0.0, a.skyTop);
    gr.addColorStop(0.32, '#170f3f');
    gr.addColorStop(0.60, a.skyMid);
    gr.addColorStop(0.84, a.skyBot);
    gr.addColorStop(1.0, a.skyTop);
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle moonlit nebula glow
    const moonGlow = ctx.createRadialGradient(256, 128, 18, 256, 128, 195);
    moonGlow.addColorStop(0, 'rgba(235,224,255,0.68)');
    moonGlow.addColorStop(0.35, 'rgba(165,120,255,0.28)');
    moonGlow.addColorStop(1, 'rgba(20,10,55,0)');
    ctx.fillStyle = moonGlow;
    ctx.fillRect(0, 0, 512, 340);

    // Soft aurora ribbons
    ctx.strokeStyle = 'rgba(128,224,255,0.16)';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(0, 175);
    ctx.bezierCurveTo(150, 120, 320, 235, 512, 150);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(226,132,255,0.18)';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(0, 220);
    ctx.bezierCurveTo(180, 155, 340, 260, 512, 190);
    ctx.stroke();

    // Stars
    for (let i = 0; i < 140; i++) {
      const sx = (i * 173 + 29) % 512;
      const sy = (i * 97 + 13) % 310;
      const r = i % 11 === 0 ? 1.8 : 0.9;
      ctx.fillStyle = i % 5 === 0 ? '#cceeff' : '#fff5e6';
      ctx.globalAlpha = 0.35 + (i % 7) * 0.09;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeRuneTexture(primaryHex, accentHex, dashed) {
    const cv = document.createElement('canvas');
    cv.width = 512;
    cv.height = 512;
    const ctx = cv.getContext('2d');
    const c = 256;
    ctx.clearRect(0, 0, 512, 512);

    const _ha = (h, a) => {
      const s = String(h || '#9988ff').trim();
      const base = (s[0] === '#' && s.length === 4) ? '#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3] : (s[0] === '#' && s.length >= 7 ? s.slice(0, 7) : s);
      return base[0] === '#' && base.length === 7 ? base + a : base;
    };
    const glow = ctx.createRadialGradient(c, c, 90, c, c, 248);
    glow.addColorStop(0, 'rgba(130,90,255,0.0)');
    glow.addColorStop(0.65, _ha(primaryHex, '40'));
    glow.addColorStop(0.86, _ha(accentHex, '77'));
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(c, c, 248, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 4;
    if (dashed) ctx.setLineDash([18, 12]);
    ctx.beginPath();
    ctx.arc(c, c, 212, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = primaryHex;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(c, c, 178, 0, Math.PI * 2);
    ctx.stroke();

    // 12-point rune ticks
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.strokeStyle = i % 3 === 0 ? '#fff6d6' : accentHex;
      ctx.lineWidth = i % 3 === 0 ? 3.5 : 2;
      ctx.beginPath();
      ctx.moveTo(c + Math.cos(a) * 178, c + Math.sin(a) * 178);
      ctx.lineTo(c + Math.cos(a) * 212, c + Math.sin(a) * 212);
      ctx.stroke();
      if (i % 2 === 0) {
        ctx.fillStyle = '#fff5cc';
        ctx.beginPath();
        ctx.arc(c + Math.cos(a) * 195, c + Math.sin(a) * 195, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Inner sacred star polygon
    ctx.strokeStyle = _ha(accentHex, 'aa');
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const x = c + Math.cos(a) * 155;
      const y = c + Math.sin(a) * 155;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();

    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeFallbackHeroTexture(heroInfo) {
    const cv = document.createElement('canvas');
    cv.width = 512;
    cv.height = 768;
    const ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, 512, 768);
    const col = (heroInfo && heroInfo.color) || '#9b7cff';
    const hair = (heroInfo && heroInfo.hair) || '#e6dcff';
    const name = (heroInfo && heroInfo.name) || 'Guardiã';

    // Elegant luminous silhouette emblem card when hero uses atlas/canvas fallback
    const gr = ctx.createRadialGradient(256, 360, 20, 256, 360, 220);
    const _c6 = (typeof col === 'string' && col[0] === '#' && col.length === 4)
      ? '#' + col[1] + col[1] + col[2] + col[2] + col[3] + col[3]
      : (typeof col === 'string' && col[0] === '#' && col.length >= 7 ? col.slice(0, 7) : '#9b7cff');
    gr.addColorStop(0, _c6 + 'bb');
    gr.addColorStop(0.55, '#3b1c7a88');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.ellipse(256, 370, 210, 310, 0, 0, Math.PI * 2);
    ctx.fill();

    // Stylized crystal diamond crest
    ctx.save();
    ctx.translate(256, 340);
    ctx.fillStyle = hair;
    ctx.strokeStyle = '#ffd96b';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, -185);
    ctx.lineTo(120, -20);
    ctx.lineTo(0, 220);
    ctx.lineTo(-120, -20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1b0f38';
    ctx.beginPath();
    ctx.arc(0, -10, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff5d0';
    ctx.font = 'bold 72px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText((heroInfo && heroInfo.icon) || '✦', 0, -6);
    ctx.restore();

    ctx.fillStyle = '#fff3d2';
    ctx.font = 'bold 42px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(name, 256, 650);

    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function buildCrystalCitadel() {
    const g = new THREE.Group();
    const stoneMat = new THREE.MeshStandardMaterial({
      color: 0x241645,
      roughness: 0.72,
      metalness: 0.25,
    });
    const spireMat = new THREE.MeshPhysicalMaterial({
      color: 0x8a5eff,
      emissive: 0x3b1894,
      emissiveIntensity: 0.55,
      roughness: 0.14,
      metalness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity: 0.88,
    });
    const cyanSpireMat = new THREE.MeshPhysicalMaterial({
      color: 0x6ce4ff,
      emissive: 0x1b6aa8,
      emissiveIntensity: 0.45,
      roughness: 0.12,
      metalness: 0.1,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.85,
    });

    // Floating moon disc high in the back
    const moon = new THREE.Mesh(
      new THREE.CircleGeometry(3.2, 48),
      new THREE.MeshBasicMaterial({ color: 0xf4ecff })
    );
    moon.position.set(0.4, 5.2, -16.5);
    g.add(moon);

    const moonHalo = new THREE.Mesh(
      new THREE.RingGeometry(3.3, 4.7, 48),
      new THREE.MeshBasicMaterial({ color: 0xb788ff, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
    );
    moonHalo.position.set(0.4, 5.2, -16.6);
    g.add(moonHalo);

    // Floating stone island base
    const base = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 2.1, 3.0, 10), stoneMat);
    base.position.set(0, -1.6, -12.5);
    g.add(base);

    // Central crystal citadel spire
    const mainSpire = new THREE.Mesh(new THREE.ConeGeometry(1.05, 6.4, 6), cyanSpireMat);
    mainSpire.position.set(0, 2.6, -12.5);
    g.add(mainSpire);

    const mainBase = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.5, 2.4, 8), stoneMat);
    mainBase.position.set(0, -0.1, -12.5);
    g.add(mainBase);

    // Flanking amethyst towers
    const towerSpecs = [
      [-2.8, 1.4, -12.8, 0.72, 4.4],
      [2.8, 1.6, -12.6, 0.75, 4.6],
      [-4.6, 0.6, -13.2, 0.52, 3.2],
      [4.5, 0.8, -13.0, 0.55, 3.4],
      [-1.5, 1.9, -11.9, 0.45, 3.8],
      [1.5, 1.8, -11.9, 0.45, 3.6],
    ];
    towerSpecs.forEach(([x, y, z, r, h], idx) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.75, r * 0.9, h * 0.48, 6), stoneMat);
      col.position.set(x, y - h * 0.28, z);
      g.add(col);
      const top = new THREE.Mesh(new THREE.ConeGeometry(r * 0.7, h * 0.65, 6), idx % 2 ? cyanSpireMat : spireMat);
      top.position.set(x, y + h * 0.24, z);
      g.add(top);
    });

    // Orbital glowing energy halo around citadel
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(4.2, 0.045, 8, 72),
      new THREE.MeshBasicMaterial({ color: 0xcca0ff, transparent: true, opacity: 0.5 })
    );
    halo.position.set(0, 2.7, -12.5);
    halo.rotation.set(Math.PI * 0.42, 0.18, 0.22);
    halo.name = 'citadelHalo';
    g.add(halo);

    return g;
  }

  function buildShrineScene() {
    shrineGroup = new THREE.Group();

    const daisMat = new THREE.MeshStandardMaterial({
      color: 0x221442,
      roughness: 0.38,
      metalness: 0.52,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0xdab268,
      roughness: 0.25,
      metalness: 0.85,
    });

    // Multi-tiered circular pedestal dais
    const step1 = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 2.95, 0.26, 48), daisMat);
    step1.position.y = -0.24;
    step1.receiveShadow = true;
    shrineGroup.add(step1);

    const step2 = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.25, 0.20, 48), daisMat);
    step2.position.y = -0.06;
    step2.receiveShadow = true;
    shrineGroup.add(step2);

    const brassRim = new THREE.Mesh(new THREE.TorusGeometry(2.06, 0.032, 12, 64), trimMat);
    brassRim.rotation.x = Math.PI / 2;
    brassRim.position.y = 0.04;
    shrineGroup.add(brassRim);

    const brassOuter = new THREE.Mesh(new THREE.TorusGeometry(2.68, 0.025, 10, 64), trimMat);
    brassOuter.rotation.x = Math.PI / 2;
    brassOuter.position.y = -0.11;
    shrineGroup.add(brassOuter);

    floorMesh = new THREE.Mesh(
      new THREE.CircleGeometry(22, 48),
      new THREE.MeshStandardMaterial({
        color: 0x130a2b,
        roughness: 0.28,
        metalness: 0.65,
      })
    );
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -0.37;
    floorMesh.receiveShadow = true;
    shrineGroup.add(floorMesh);

    // Glowing dual orbital rune rings on the dais
    runeOuter = new THREE.Mesh(
      new THREE.PlaneGeometry(4.6, 4.6),
      new THREE.MeshBasicMaterial({
        map: makeRuneTexture('#9b5eff', '#7be8ff', true),
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    runeOuter.rotation.x = -Math.PI / 2;
    runeOuter.position.y = 0.06;
    shrineGroup.add(runeOuter);

    runeInner = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 3.2),
      new THREE.MeshBasicMaterial({
        map: makeRuneTexture('#ffd05a', '#df8cff', false),
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    runeInner.rotation.x = -Math.PI / 2;
    runeInner.position.y = 0.075;
    shrineGroup.add(runeInner);

    // Floating faceted amethyst & cyan crystals framing the hero
    floatCrystals = [];
    const shardGeo = new THREE.OctahedronGeometry(0.24, 0);
    const shardPositions = [
      [-2.35, 1.4, -0.8, 0.9, 0xb866ff],
      [2.45, 1.9, -0.9, 1.1, 0x6ce4ff],
      [-2.9, 2.7, -2.0, 1.25, 0x9952ff],
      [3.0, 0.95, -1.6, 0.85, 0xd88cff],
      [-1.75, 0.75, 0.95, 0.65, 0x8ef0ff],
      [1.95, 2.85, -2.4, 1.3, 0xb866ff],
      [-3.5, 1.65, -3.4, 1.5, 0x7a42ff],
      [3.65, 2.15, -3.2, 1.45, 0x5cd8ff],
    ];
    shardPositions.forEach(([x, y, z, s, col], i) => {
      const mat = new THREE.MeshPhysicalMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.42,
        roughness: 0.12,
        metalness: 0.12,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.88,
      });
      const mesh = new THREE.Mesh(shardGeo, mat);
      mesh.position.set(x, y, z);
      mesh.scale.set(0.62 * s, 1.65 * s, 0.62 * s);
      shrineGroup.add(mesh);
      floatCrystals.push({ mesh, baseY: y, phase: i * 0.93, speed: 0.9 + (i % 3) * 0.25 });
    });

    // Peripheral stone crystal pillars
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x26184a, roughness: 0.62, metalness: 0.35 });
    [[-4.2, -3.8], [4.2, -3.8], [-5.2, -1.2], [5.2, -1.2]].forEach(([px, pz]) => {
      const pg = new THREE.Group();
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 2.6, 6), pillarMat);
      shaft.position.y = 0.9;
      pg.add(shaft);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.18, 0.86), pillarMat);
      cap.position.y = 2.25;
      pg.add(cap);
      const gem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.22, 0),
        new THREE.MeshBasicMaterial({ color: 0xd09cff })
      );
      gem.position.y = 2.65;
      gem.scale.set(0.65, 1.4, 0.65);
      pg.add(gem);
      pg.position.set(px, -0.35, pz);
      shrineGroup.add(pg);
    });

    // Hero anchor group (2.5D layered cutout rig inside real 3D space)
    heroGroup = new THREE.Group();
    heroGroup.position.set(0, 0.08, 0);

    heroShadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.95, 32),
      new THREE.MeshBasicMaterial({ color: 0x05020f, transparent: true, opacity: 0.45, depthWrite: false })
    );
    heroShadow.rotation.x = -Math.PI / 2;
    heroShadow.position.y = 0.02;
    heroGroup.add(heroShadow);

    heroHalo = new THREE.Mesh(
      new THREE.RingGeometry(1.18, 1.32, 48),
      new THREE.MeshBasicMaterial({
        color: 0xc985ff,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    heroHalo.position.set(0, 1.85, -0.25);
    heroGroup.add(heroHalo);

    heroMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.35, 3.3),
      new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.04, side: THREE.DoubleSide })
    );
    heroMesh.position.set(0, 1.66, 0);
    heroGroup.add(heroMesh);
    shrineGroup.add(heroGroup);

    // Instanced drifting crystal/sakura motes (single draw call!)
    const moteCount = isSoftwareGl ? 36 : 90;
    const moteGeo = new THREE.OctahedronGeometry(0.055, 0);
    const moteMat = new THREE.MeshBasicMaterial({
      color: 0xe6c8ff,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    motesMesh = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
    motesData = [];
    const dummy = new THREE.Object3D();
    for (let i = 0; i < moteCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 1.6 + Math.random() * 5.2;
      const y = Math.random() * 4.5;
      motesData.push({ a, r, y, sp: 0.12 + Math.random() * 0.28, vy: 0.18 + Math.random() * 0.24, s: 0.5 + Math.random() * 0.9 });
      dummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      dummy.updateMatrix();
      motesMesh.setMatrixAt(i, dummy.matrix);
    }
    shrineGroup.add(motesMesh);

    scene.add(shrineGroup);
    citadelGroup = buildCrystalCitadel();
    scene.add(citadelGroup);
    arenaPropsGroup = new THREE.Group();
    scene.add(arenaPropsGroup);
  }

  function clearGroup(grp) {
    while (grp.children.length > 0) {
      const obj = grp.children.pop();
      obj.traverse((ch) => {
        if (ch.geometry) ch.geometry.dispose();
        if (ch.material) {
          const ms = Array.isArray(ch.material) ? ch.material : [ch.material];
          ms.forEach((m) => m && m.dispose && m.dispose());
        }
      });
    }
  }

  // Constrói arquitetura 3D ÚNICA para cada uma das 9 arenas (não é troca simples de cor!)
  function buildArenaArchitecture(arena) {
    if (!arenaPropsGroup) return;
    clearGroup(arenaPropsGroup);
    arenaAnimObjs = [];
    const id = arena.id;
    const g = arenaPropsGroup;

    // Mostra ou esconde a cidadela padrão conforme a arena
    if (citadelGroup) citadelGroup.visible = (id === 'citadel');

    if (id === 'citadel') {
      // Arcos góticos flutuantes + pilares translúcidos extra
      const archMat = new THREE.MeshStandardMaterial({ color: 0x321c5e, roughness: 0.45, metalness: 0.55 });
      const glowMat = new THREE.MeshBasicMaterial({ color: 0xcaa0ff, transparent: true, opacity: 0.6 });
      [-5.6, 5.6].forEach((sx, idx) => {
        const arch = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.16, 10, 28, Math.PI), archMat);
        arch.position.set(sx, 0.2, -5.8);
        arch.rotation.y = idx ? -0.35 : 0.35;
        g.add(arch);
        const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), glowMat);
        orb.position.set(sx, 2.5, -5.8);
        g.add(orb);
        arenaAnimObjs.push({ mesh: orb, kind: 'float', baseY: 2.5, phase: idx * 2.1, speed: 1.5 });
      });
    } else if (id === 'forest') {
      // Bosque Élfico: árvores antigas retorcidas, copas esmeraldas, lanternas de fada e ponte de pedra musgosa
      const barkMat = new THREE.MeshStandardMaterial({ color: 0x3c2718, roughness: 0.92, metalness: 0.05 });
      const leafMat1 = new THREE.MeshStandardMaterial({ color: 0x1f6b45, emissive: 0x0a2e1d, emissiveIntensity: 0.45, roughness: 0.68 });
      const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x45c47a, emissive: 0x145232, emissiveIntensity: 0.35, roughness: 0.58 });
      const lanternMat = new THREE.MeshBasicMaterial({ color: 0xe6ff99 });
      [[-4.8, -4.5, 1.2], [4.9, -4.2, 1.15], [-6.8, -8.2, 1.55], [6.5, -8.5, 1.48], [-1.8, -10.5, 1.85], [2.4, -10.8, 1.7]].forEach(([tx, tz, s], idx) => {
        const tree = new THREE.Group();
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * s, 0.48 * s, 3.6 * s, 7), barkMat);
        trunk.position.y = 1.6 * s;
        tree.add(trunk);
        for (let b = 0; b < 3; b++) {
          const canopy = new THREE.Mesh(new THREE.DodecahedronGeometry((1.25 - b * 0.2) * s, 0), b % 2 ? leafMat2 : leafMat1);
          canopy.position.set((b - 1) * 0.55 * s, (3.4 + b * 0.55) * s, (b % 2 ? 0.3 : -0.25) * s);
          tree.add(canopy);
        }
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), lanternMat);
        lamp.position.set(0.55 * s, 2.2 * s, 0.4 * s);
        tree.add(lamp);
        arenaAnimObjs.push({ mesh: lamp, kind: 'float', baseY: 2.2 * s, phase: idx * 1.3, speed: 2.2 });
        tree.position.set(tx, -0.35, tz);
        g.add(tree);
      });
      const stoneArch = new THREE.Mesh(
        new THREE.TorusGeometry(4.8, 0.42, 8, 32, Math.PI),
        new THREE.MeshStandardMaterial({ color: 0x3b4d3e, roughness: 0.85 })
      );
      stoneArch.position.set(0, -0.4, -8.2);
      g.add(stoneArch);
    } else if (id === 'frost') {
      // Glaciar Eterno: picos de gelo translúcidos serrilhados + arco congelado + coroa boreal
      const iceMat = new THREE.MeshPhysicalMaterial({ color: 0xa6ecff, emissive: 0x20609a, emissiveIntensity: 0.42, roughness: 0.08, metalness: 0.1, clearcoat: 1.0, transparent: true, opacity: 0.82 });
      const snowMat = new THREE.MeshStandardMaterial({ color: 0xdff5ff, roughness: 0.72 });
      [[-5.5, -5.5, 1.3, 6.2], [-3.2, -9.2, 1.8, 7.8], [0, -11.8, 2.4, 9.5], [3.5, -9.0, 1.7, 7.4], [5.8, -5.8, 1.4, 5.9], [-7.5, -9.5, 1.9, 6.5], [7.6, -9.8, 2.0, 6.8]].forEach(([x, z, r, h], idx) => {
        const peak = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5), idx % 2 ? iceMat : snowMat);
        peak.position.set(x, h * 0.42 - 0.5, z);
        peak.rotation.y = idx * 0.8;
        g.add(peak);
      });
      const frostGate = new THREE.Mesh(new THREE.TorusGeometry(3.8, 0.28, 6, 20, Math.PI), iceMat);
      frostGate.position.set(0, -0.2, -6.5);
      g.add(frostGate);
      const aurora = new THREE.Mesh(new THREE.TorusGeometry(8.5, 0.18, 8, 48, Math.PI * 0.7), new THREE.MeshBasicMaterial({ color: 0x7affeb, transparent: true, opacity: 0.35 }));
      aurora.position.set(0, 5.2, -11);
      aurora.rotation.set(0.3, 0, Math.PI * 0.15);
      g.add(aurora);
      arenaAnimObjs.push({ mesh: aurora, kind: 'sway', baseRotZ: Math.PI * 0.15, speed: 0.5 });
    } else if (id === 'volcano') {
      // Fornalha Rubra: caldeira vulcânica, rio de lava incandescente e colunas de basalto
      const rockMat = new THREE.MeshStandardMaterial({ color: 0x261515, roughness: 0.92, metalness: 0.15 });
      const lavaMat = new THREE.MeshBasicMaterial({ color: 0xff5a1f });
      const emberMat = new THREE.MeshBasicMaterial({ color: 0xffc64a });
      const caldera = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 6.2, 4.8, 8, 1, true), rockMat);
      caldera.position.set(0, 1.8, -12.8);
      g.add(caldera);
      const magmaPool = new THREE.Mesh(new THREE.CircleGeometry(3.6, 24), lavaMat);
      magmaPool.rotation.x = -Math.PI / 2;
      magmaPool.position.set(0, 0.2, -12.8);
      g.add(magmaPool);
      const lavaRiver = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 14), lavaMat);
      lavaRiver.rotation.x = -Math.PI / 2;
      lavaRiver.position.set(0, -0.34, -5.8);
      g.add(lavaRiver);
      [[-4.4, -3.5, 3.8], [4.4, -3.5, 4.1], [-6.2, -7.2, 5.4], [6.2, -7.2, 5.0]].forEach(([x, z, h], idx) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.72, h, 6), rockMat);
        col.position.set(x, h * 0.4 - 0.5, z);
        g.add(col);
        const cap = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), emberMat);
        cap.position.set(x, h * 0.8 + 0.2, z);
        g.add(cap);
        arenaAnimObjs.push({ mesh: cap, kind: 'float', baseY: h * 0.8 + 0.2, phase: idx * 1.4, speed: 2.0 });
      });
    } else if (id === 'celestial') {
      // Santuário Dourado: colunata de mármore branco e ouro + anéis solares + feixes de luz
      const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf4eee6, roughness: 0.28, metalness: 0.2 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd260, roughness: 0.18, metalness: 0.9 });
      for (let i = -3; i <= 3; i++) {
        if (i === 0) continue;
        const angle = i * 0.34;
        const r = 6.8;
        const cx = Math.sin(angle) * r;
        const cz = -Math.cos(angle) * r - 1.2;
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 4.8, 12), marbleMat);
        pillar.position.set(cx, 2.0, cz);
        g.add(pillar);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.06, 8, 16), goldMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.set(cx, 4.3, cz);
        g.add(ring);
      }
      const sunDisk = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.14, 12, 64), goldMat);
      sunDisk.position.set(0, 3.8, -10.5);
      g.add(sunDisk);
      arenaAnimObjs.push({ mesh: sunDisk, kind: 'spinZ', speed: 0.25 });
      const beamMat = new THREE.MeshBasicMaterial({ color: 0xffe8a0, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false });
      const beam = new THREE.Mesh(new THREE.ConeGeometry(4.2, 11, 20, 1, true), beamMat);
      beam.position.set(0, 4.8, -2.5);
      g.add(beam);
    } else if (id === 'abyss') {
      // Fenda Abissal: monolitos de obsidiana quebrados + vórtice portal giratório roxo/rosa
      const obsMat = new THREE.MeshStandardMaterial({ color: 0x160a24, roughness: 0.4, metalness: 0.72 });
      const portalRim = new THREE.MeshBasicMaterial({ color: 0xff4ea3 });
      const vortex = new THREE.Mesh(
        new THREE.TorusGeometry(3.1, 0.22, 12, 48),
        new THREE.MeshBasicMaterial({ color: 0xc24dff, transparent: true, opacity: 0.85 })
      );
      vortex.position.set(0, 2.8, -10.2);
      g.add(vortex);
      arenaAnimObjs.push({ mesh: vortex, kind: 'spinZ', speed: -0.9 });
      const innerVortex = new THREE.Mesh(
        new THREE.TorusGeometry(2.1, 0.12, 10, 36),
        portalRim
      );
      innerVortex.position.set(0, 2.8, -10.0);
      g.add(innerVortex);
      arenaAnimObjs.push({ mesh: innerVortex, kind: 'spinZ', speed: 1.4 });
      [[-4.8, -5.0, 0.18], [4.9, -4.8, -0.22], [-6.5, -8.5, -0.14], [6.6, -8.2, 0.2]].forEach(([x, z, tilt], idx) => {
        const mono = new THREE.Mesh(new THREE.BoxGeometry(0.95, 5.2, 0.95), obsMat);
        mono.position.set(x, 2.1, z);
        mono.rotation.set(tilt * 0.5, idx * 0.7, tilt);
        g.add(mono);
        const core = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.4, 1.02), portalRim);
        mono.add(core);
      });
    } else if (id === 'ruins') {
      // Ruínas Antigas: aqueduto partido, obeliscos gravados e tábuas de pedra flutuantes
      const ruinMat = new THREE.MeshStandardMaterial({ color: 0x7a6b8c, roughness: 0.88, metalness: 0.1 });
      const bronzeMat = new THREE.MeshStandardMaterial({ color: 0xd4a45e, roughness: 0.35, metalness: 0.78 });
      for (let i = -2; i <= 2; i++) {
        if (i === 0) continue;
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.85, i % 2 ? 4.4 : 3.2, 0.85), ruinMat);
        p.position.set(i * 2.5, (i % 2 ? 1.8 : 1.2), -7.8);
        g.add(p);
        if (Math.abs(i) === 2) {
          const beam = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.55, 0.95), ruinMat);
          beam.position.set(i * 1.9, 3.6, -7.8);
          beam.rotation.z = i > 0 ? -0.12 : 0.12;
          g.add(beam);
        }
      }
      [[-3.6, 2.6, -4.4], [3.8, 3.0, -4.8], [0, 4.2, -7.2]].forEach(([x, y, z], idx) => {
        const tablet = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.6, 0.18), ruinMat);
        const trim = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.2, 0.22), bronzeMat);
        tablet.add(trim);
        tablet.position.set(x, y, z);
        g.add(tablet);
        arenaAnimObjs.push({ mesh: tablet, kind: 'float', baseY: y, phase: idx * 1.7, speed: 1.0 });
      });
    } else if (id === 'astral') {
      // Horizonte Astral: esferas armilares giratórias gigantes e prismas estelares
      const brassMat = new THREE.MeshStandardMaterial({ color: 0x7be0ff, emissive: 0x1a5ca8, emissiveIntensity: 0.45, roughness: 0.2, metalness: 0.85 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xcaa0ff, emissive: 0x451ca8, emissiveIntensity: 0.4, roughness: 0.2, metalness: 0.8 });
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.08, 10, 64), brassMat);
      r1.position.set(0, 3.0, -9.8);
      g.add(r1);
      arenaAnimObjs.push({ mesh: r1, kind: 'spinXY', speed: 0.22 });
      const r2 = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.06, 10, 56), goldMat);
      r2.position.set(0, 3.0, -9.8);
      r2.rotation.x = 0.7;
      g.add(r2);
      arenaAnimObjs.push({ mesh: r2, kind: 'spinZ', speed: -0.45 });
      const r3 = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.05, 8, 48), brassMat);
      r3.position.set(0, 3.0, -9.8);
      r3.rotation.y = 0.9;
      g.add(r3);
      arenaAnimObjs.push({ mesh: r3, kind: 'spinXY', speed: -0.35 });
      const coreStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 0), new THREE.MeshBasicMaterial({ color: 0xccf8ff }));
      coreStar.position.set(0, 3.0, -9.8);
      g.add(coreStar);
      arenaAnimObjs.push({ mesh: coreStar, kind: 'spinY', speed: 0.8 });
    } else if (id === 'divine') {
      // Coroa Divina: templo em degraus com auréola coroa radiante e 6 obeliscos de cristal rosa-dourado
      const ivoryMat = new THREE.MeshStandardMaterial({ color: 0xf7eef9, roughness: 0.25, metalness: 0.28 });
      const crownMat = new THREE.MeshStandardMaterial({ color: 0xffd86b, emissive: 0xb87212, emissiveIntensity: 0.45, roughness: 0.16, metalness: 0.94 });
      const roseMat = new THREE.MeshPhysicalMaterial({ color: 0xff9ee6, emissive: 0xb83692, emissiveIntensity: 0.48, roughness: 0.1, clearcoat: 1.0, transparent: true, opacity: 0.86 });
      const stair1 = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 5.4, 0.45, 24), ivoryMat);
      stair1.position.set(0, -0.1, -9.8);
      g.add(stair1);
      const stair2 = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.8, 0.55, 24), ivoryMat);
      stair2.position.set(0, 0.4, -9.8);
      g.add(stair2);
      const crownHalo = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.16, 12, 64), crownMat);
      crownHalo.position.set(0, 4.0, -9.8);
      g.add(crownHalo);
      arenaAnimObjs.push({ mesh: crownHalo, kind: 'spinZ', speed: 0.35 });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const spire = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), roseMat);
        spire.scale.set(0.7, 2.6, 0.7);
        spire.position.set(Math.cos(a) * 4.2, 2.2, -9.8 + Math.sin(a) * 2.2);
        g.add(spire);
        arenaAnimObjs.push({ mesh: spire, kind: 'float', baseY: 2.2, phase: i * 1.05, speed: 1.4 });
      }
    }
  }

  function initRenderer(el) {
    if (renderer && container === el) return true;
    dispose();
    container = el;
    const w = Math.max(320, el.clientWidth || window.innerWidth);
    const h = Math.max(240, el.clientHeight || window.innerHeight);

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch (e) {
      console.warn('Pira3D WebGL fallback to 2D:', e);
      return false;
    }

    isSoftwareGl = detectSoftwareGl(renderer.getContext());
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, qualityLv >= 3 ? 2 : 1.5));
    renderer.setSize(w, h);
    renderer.domElement.className = 'pira3d-canvas';
    renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;';
    el.innerHTML = '';
    el.appendChild(renderer.domElement);

    renderer.domElement.addEventListener('webglcontextlost', (ev) => {
      ev.preventDefault();
      cancelAnimationFrame(rafId);
      rafId = 0;
    });

    scene = new THREE.Scene();
    const initArena = ARENA_THEMES.find((x) => x.id === curArenaId) || ARENA_THEMES[0];
    curSkyTex = makeSkyTexture(initArena);
    scene.background = curSkyTex;
    scene.fog = new THREE.FogExp2(initArena.fog, 0.036);

    pmrem = new THREE.PMREMGenerator(renderer);
    envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;

    camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 80);

    // 3-point warm/cool + violet rim lighting rig
    hemiLight = new THREE.HemisphereLight(0xbba2ff, 0x22103d, 1.15);
    scene.add(hemiLight);
    keyLight = new THREE.DirectionalLight(initArena.key, 1.85);
    keyLight.position.set(4.5, 7.2, 5.5);
    scene.add(keyLight);
    fillLight = new THREE.DirectionalLight(initArena.fill, 0.9);
    fillLight.position.set(-5.0, 3.0, 2.5);
    scene.add(fillLight);
    rimLight = new THREE.PointLight(initArena.rim, 4.2, 16, 1.4);
    rimLight.position.set(0, 3.2, -3.5);
    scene.add(rimLight);

    buildShrineScene();
    applyArenaVisuals(initArena);
    attachPointerControls(renderer.domElement);
    window.addEventListener('resize', handleResize);
    if (curHeroInfo) applyHeroTexture(curHeroInfo);
    return true;
  }

  function handleResize() {
    if (!renderer || !container || !camera) return;
    const w = Math.max(320, container.clientWidth || window.innerWidth);
    const h = Math.max(240, container.clientHeight || window.innerHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  function attachPointerControls(dom) {
    dom.addEventListener('pointerdown', (e) => {
      dragging = true;
      lastPtrX = e.clientX;
      lastPtrY = e.clientY;
      dom.setPointerCapture?.(e.pointerId);
    });
    dom.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastPtrX;
      const dy = e.clientY - lastPtrY;
      lastPtrX = e.clientX;
      lastPtrY = e.clientY;
      targetOrbit.yaw -= dx * 0.0085;
      targetOrbit.pitch = Math.max(-0.18, Math.min(0.45, targetOrbit.pitch + dy * 0.004));
    });
    const endDrag = () => { dragging = false; };
    dom.addEventListener('pointerup', endDrag);
    dom.addEventListener('pointercancel', endDrag);
    dom.addEventListener('wheel', (e) => {
      e.preventDefault();
      targetOrbit.dist = Math.max(2.6, Math.min(7.8, targetOrbit.dist + e.deltaY * 0.0025));
    }, { passive: false });
    dom.addEventListener('touchmove', (e) => {
      if (e.touches.length === 2) {
        const d = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        if (pinchDist) targetOrbit.dist = Math.max(2.6, Math.min(7.8, targetOrbit.dist - (d - pinchDist) * 0.01));
        pinchDist = d;
      }
    }, { passive: true });
    dom.addEventListener('touchend', () => { pinchDist = 0; });
    dom.addEventListener('click', (e) => {
      if (Math.abs(e.clientX - lastPtrX) < 6 && Math.abs(e.clientY - lastPtrY) < 6) {
        react('tap');
      }
    });
  }

  function applyHeroTexture(info) {
    if (!heroMesh || !info) return;
    curHeroInfo = info;
    const key = info.src || ('fallback_' + info.id);
    if (curTexKey === key && heroMesh.material.map) return;
    curTexKey = key;

    const accent = info.color || '#c985ff';
    if (heroHalo) heroHalo.material.color.set(accent);
    if (rimLight) rimLight.color.set(accent);

    if (texCache.has(key)) {
      const cached = texCache.get(key);
      fitHeroPlane(cached.image);
      heroMesh.material.map = cached;
      heroMesh.material.needsUpdate = true;
      return;
    }

    if (info.src) {
      texLoader.load(
        info.src,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.minFilter = THREE.LinearFilter;
          texCache.set(key, tex);
          if (curTexKey === key && heroMesh) {
            fitHeroPlane(tex.image);
            heroMesh.material.map = tex;
            heroMesh.material.needsUpdate = true;
          }
        },
        undefined,
        () => {
          const fb = makeFallbackHeroTexture(info);
          texCache.set(key, fb);
          if (curTexKey === key && heroMesh) {
            fitHeroPlane(fb.image);
            heroMesh.material.map = fb;
            heroMesh.material.needsUpdate = true;
          }
        }
      );
    } else {
      const fb = makeFallbackHeroTexture(info);
      texCache.set(key, fb);
      fitHeroPlane(fb.image);
      heroMesh.material.map = fb;
      heroMesh.material.needsUpdate = true;
    }
  }

  function fitHeroPlane(img) {
    if (!heroMesh || !img) return;
    const aspect = (img.naturalWidth || img.width || 2) / Math.max(1, img.naturalHeight || img.height || 3);
    const h = 3.25;
    const w = Math.max(1.6, Math.min(3.4, h * aspect));
    heroMesh.geometry.dispose();
    heroMesh.geometry = new THREE.PlaneGeometry(w, h);
    heroMesh.position.y = h * 0.5 + 0.04;
  }

  function setAnimation(name) {
    animState = name || 'Idle';
    animTimer = 0;
  }

  function react(kind) {
    reactBounce = 1.0;
    if (kind === 'ultimate') setAnimation('Ultimate');
    else if (kind === 'tap') setAnimation('React');
  }

  function setCameraPreset(name) {
    presetName = name || 'lobby';
    const p = PRESETS[presetName] || PRESETS.lobby;
    targetOrbit.yaw = p.yaw;
    targetOrbit.pitch = p.pitch;
    targetOrbit.dist = p.dist;
    targetOrbit.targetY = p.targetY;
  }

  function zoom(delta) {
    targetOrbit.dist = Math.max(2.6, Math.min(7.8, targetOrbit.dist + delta));
  }

  function spinStep(rad) {
    targetOrbit.yaw += rad;
  }

  function setQuality(q) {
    qualityLv = Math.max(0, Math.min(3, q | 0));
    if (!renderer) return;
    const pr = isSoftwareGl ? 1 : [0.85, 1.0, 1.35, Math.min(window.devicePixelRatio || 1, 2)][qualityLv];
    renderer.setPixelRatio(pr);
    handleResize();
  }

  function applyArenaVisuals(arena) {
    if (!scene || !arena) return;
    if (curSkyTex) curSkyTex.dispose();
    curSkyTex = makeSkyTexture(arena);
    scene.background = curSkyTex;
    if (scene.fog) scene.fog.color.setHex(arena.fog);
    if (fillLight) fillLight.color.setHex(arena.fill);
    if (rimLight) rimLight.color.setHex(arena.rim);
    if (motesMesh && motesMesh.material) motesMesh.material.color.setHex(arena.mote);
    if (floorMesh && floorMesh.material) floorMesh.material.color.setHex(arena.fog).multiplyScalar(0.65);
    floatCrystals.forEach((fc, idx) => {
      const col = idx % 2 === 0 ? arena.crystal : arena.accent;
      fc.mesh.material.color.setHex(col);
      fc.mesh.material.emissive.setHex(col);
    });
    buildArenaArchitecture(arena);
  }

  function setArena(id) {
    const arena = ARENA_THEMES.find((x) => x.id === id) || ARENA_THEMES[0];
    curArenaId = arena.id;
    applyArenaVisuals(arena);
    return arena;
  }

  function setLightingPeriod(mode) {
    curLightMode = mode || 'auto';
  }

  const dummyObj = new THREE.Object3D();

  function tick(now) {
    if (!active || !renderer || !scene || !camera) {
      rafId = 0;
      return;
    }
    const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
    lastTime = now;
    clockT += dt;
    animTimer += dt;
    reactBounce = Math.max(0, reactBounce - dt * 2.2);

    // Smooth camera orbit damping
    const damp = 1 - Math.exp(-dt * 8);
    curOrbit.yaw += (targetOrbit.yaw - curOrbit.yaw) * damp;
    curOrbit.pitch += (targetOrbit.pitch - curOrbit.pitch) * damp;
    curOrbit.dist += (targetOrbit.dist - curOrbit.dist) * damp;
    curOrbit.targetY += (targetOrbit.targetY - curOrbit.targetY) * damp;

    const pCfg = PRESETS[presetName] || PRESETS.lobby;
    const xOff = pCfg.offsetX || 0;
    camera.position.set(
      Math.sin(curOrbit.yaw) * curOrbit.dist + xOff,
      curOrbit.targetY + Math.sin(curOrbit.pitch) * curOrbit.dist * 0.65,
      Math.cos(curOrbit.yaw) * curOrbit.dist
    );
    camera.lookAt(xOff, curOrbit.targetY, 0);

    // Keep hero facing slightly toward camera with gentle parallax depth
    if (heroGroup) {
      let bobY = Math.sin(clockT * 1.9) * 0.05;
      let scaleX = 1.0;
      let scaleY = 1.0;
      let tiltZ = Math.sin(clockT * 1.1) * 0.014;
      let pushZ = 0;

      if (animState === 'Breathing') {
        scaleY = 1 + Math.sin(clockT * 3.2) * 0.028;
        scaleX = 1 - Math.sin(clockT * 3.2) * 0.012;
      } else if (animState === 'HairCloth') {
        tiltZ = Math.sin(clockT * 2.8) * 0.045;
      } else if (animState === 'React' || reactBounce > 0.05) {
        const rb = Math.max(reactBounce, animTimer < 0.5 ? Math.sin(animTimer * Math.PI * 2) : 0);
        bobY += Math.abs(rb) * 0.24;
        scaleY = 1 + Math.abs(rb) * 0.06;
      } else if (animState === 'Attack') {
        const p = (animTimer % 0.9) / 0.9;
        pushZ = Math.sin(p * Math.PI) * 0.65;
        tiltZ = Math.sin(p * Math.PI * 2) * 0.14;
      } else if (animState === 'Special') {
        const p = (animTimer % 1.2) / 1.2;
        bobY += Math.sin(p * Math.PI) * 0.42;
        scaleX = scaleY = 1 + Math.sin(p * Math.PI) * 0.12;
      } else if (animState === 'Ultimate') {
        const p = (animTimer % 1.8) / 1.8;
        bobY += Math.sin(p * Math.PI) * 0.62;
        scaleX = scaleY = 1 + Math.sin(p * Math.PI) * 0.18;
        if (heroHalo) heroHalo.scale.setScalar(1.0 + Math.sin(p * Math.PI) * 0.55);
      } else if (animState === 'Victory') {
        bobY += Math.abs(Math.sin(clockT * 5.2)) * 0.22;
        tiltZ = Math.sin(clockT * 5.2) * 0.06;
      } else if (animState === 'Spawn') {
        const p = Math.min(1, animTimer / 0.75);
        bobY += (1 - p) * 1.8;
        scaleX = scaleY = 0.5 + 0.5 * p;
      } else if (animState === 'Defend') {
        scaleY = 0.94;
        scaleX = 1.04;
      }

      heroGroup.position.set(0, 0.08 + bobY, pushZ);
      heroGroup.rotation.set(0, curOrbit.yaw * 0.68, tiltZ);
      if (heroMesh) heroMesh.scale.set(scaleX, scaleY, 1);
      if (heroHalo && animState !== 'Ultimate') {
        heroHalo.scale.setScalar(1 + Math.sin(clockT * 2.2) * 0.05);
        heroHalo.rotation.z = clockT * 0.25;
      }
    }

    // Animate glowing rune rings
    if (runeOuter) runeOuter.rotation.z = clockT * 0.18;
    if (runeInner) runeInner.rotation.z = -clockT * 0.31;

    // Animate floating faceted crystals
    for (let i = 0; i < floatCrystals.length; i++) {
      const fc = floatCrystals[i];
      fc.mesh.position.y = fc.baseY + Math.sin(clockT * fc.speed + fc.phase) * 0.22;
      fc.mesh.rotation.y = clockT * 0.55 + fc.phase;
    }

    // Animate citadel orbital halo
    if (citadelGroup) {
      const ch = citadelGroup.getObjectByName('citadelHalo');
      if (ch) ch.rotation.z = clockT * 0.12;
    }

    // Animate unique 3D arena architecture
    for (let i = 0; i < arenaAnimObjs.length; i++) {
      const ao = arenaAnimObjs[i];
      if (!ao.mesh) continue;
      if (ao.kind === 'float') ao.mesh.position.y = ao.baseY + Math.sin(clockT * ao.speed + ao.phase) * 0.28;
      else if (ao.kind === 'spinZ') ao.mesh.rotation.z += dt * ao.speed;
      else if (ao.kind === 'spinY') ao.mesh.rotation.y += dt * ao.speed;
      else if (ao.kind === 'spinXY') { ao.mesh.rotation.x += dt * ao.speed * 0.6; ao.mesh.rotation.y += dt * ao.speed; }
      else if (ao.kind === 'sway') ao.mesh.rotation.z = ao.baseRotZ + Math.sin(clockT * ao.speed) * 0.08;
    }

    // Update instanced particle motes (zero GC allocations!)
    if (motesMesh) {
      for (let i = 0; i < motesData.length; i++) {
        const m = motesData[i];
        m.a += dt * m.sp * 0.35;
        m.y += dt * m.vy;
        if (m.y > 4.6) m.y = 0.1;
        dummyObj.position.set(Math.cos(m.a) * m.r, m.y, Math.sin(m.a) * m.r);
        dummyObj.rotation.set(clockT + i, clockT * 0.7, 0);
        dummyObj.scale.setScalar(m.s * (0.7 + 0.3 * Math.sin(clockT * 2.5 + i)));
        dummyObj.updateMatrix();
        motesMesh.setMatrixAt(i, dummyObj.matrix);
      }
      motesMesh.instanceMatrix.needsUpdate = true;
    }

    // Dynamic gradual 5-stage lighting cycle (Amanhecer -> Dia -> Entardecer -> Noite -> Eclipse)
    if (keyLight && hemiLight && renderer) {
      let lp;
      if (curLightMode === 'auto') {
        const cycle = ((clockT * 0.04) % LIGHT_PERIODS.length);
        const i0 = Math.floor(cycle) % LIGHT_PERIODS.length;
        const i1 = (i0 + 1) % LIGHT_PERIODS.length;
        const f = cycle - Math.floor(cycle);
        const a = LIGHT_PERIODS[i0];
        const b = LIGHT_PERIODS[i1];
        lp = {
          keyI: a.keyI + (b.keyI - a.keyI) * f,
          fillI: a.fillI + (b.fillI - a.fillI) * f,
          rimI: a.rimI + (b.rimI - a.rimI) * f,
          hemiI: a.hemiI + (b.hemiI - a.hemiI) * f,
          exp: a.exp + (b.exp - a.exp) * f,
          tint: new THREE.Color(a.tint).lerp(new THREE.Color(b.tint), f),
        };
      } else {
        const found = LIGHT_PERIODS.find((x) => x.id === curLightMode) || LIGHT_PERIODS[0];
        lp = {
          keyI: found.keyI, fillI: found.fillI, rimI: found.rimI,
          hemiI: found.hemiI, exp: found.exp, tint: new THREE.Color(found.tint),
        };
      }
      keyLight.intensity += (lp.keyI - keyLight.intensity) * Math.min(1, dt * 3);
      keyLight.color.lerp(lp.tint, Math.min(1, dt * 3));
      if (fillLight) fillLight.intensity += (lp.fillI - fillLight.intensity) * Math.min(1, dt * 3);
      if (rimLight) rimLight.intensity += (lp.rimI - rimLight.intensity) * Math.min(1, dt * 3);
      hemiLight.intensity += (lp.hemiI - hemiLight.intensity) * Math.min(1, dt * 3);
      renderer.toneMappingExposure += (lp.exp - renderer.toneMappingExposure) * Math.min(1, dt * 3);
    }

    renderer.render(scene, camera);

    if (isSoftwareGl) {
      setTimeout(() => { if (active) rafId = requestAnimationFrame(tick); }, 42);
    } else {
      rafId = requestAnimationFrame(tick);
    }
  }

  function mount(el, opts = {}) {
    if (!el) return false;
    mode3d = opts.mode3d !== false;
    if (!mode3d) {
      setActive(false);
      return false;
    }
    if (!initRenderer(el)) return false;
    if (opts.preset) setCameraPreset(opts.preset);
    if (opts.hero) applyHeroTexture(opts.hero);
    if (opts.anim) setAnimation(opts.anim);
    setActive(true);
    return true;
  }

  function setActive(on) {
    active = !!on && mode3d && !!renderer;
    if (renderer && renderer.domElement) {
      renderer.domElement.style.display = active ? 'block' : 'none';
    }
    if (active && !rafId) {
      lastTime = 0;
      handleResize();
      rafId = requestAnimationFrame(tick);
    } else if (!active && rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function setMode(use3d) {
    mode3d = !!use3d;
    setActive(mode3d && !!container);
  }

  function dispose() {
    active = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    window.removeEventListener('resize', handleResize);
    texCache.forEach((t) => t.dispose());
    texCache.clear();
    curTexKey = '';
    if (envRT) { envRT.dispose(); envRT = null; }
    if (pmrem) { pmrem.dispose(); pmrem = null; }
    if (scene) {
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m && m.dispose && m.dispose());
        }
      });
      scene = null;
    }
    if (renderer) {
      renderer.dispose();
      renderer.domElement?.remove();
      renderer = null;
    }
    container = null;
  }

  return {
    mount,
    setHero: applyHeroTexture,
    setCameraPreset,
    setAnimation,
    setMode,
    setQuality,
    setArena,
    setLightingPeriod,
    getArena: () => curArenaId,
    getLightMode: () => curLightMode,
    ARENA_THEMES,
    LIGHT_PERIODS,
    zoom,
    spinStep,
    react,
    setActive,
    dispose,
    isActive: () => active,
    isSoftwareGl: () => isSoftwareGl,
    getRendererInfo: () => ({
      engine: 'Three.js WebGL (Offline)',
      heroRig: '2.5D layered cutout inside 3D shrine',
      softwareGl: isSoftwareGl,
      arena: curArenaId,
      lightMode: curLightMode,
      active,
    }),
  };
})();

window.Pira3D = Pira3D;
window.dispatchEvent(new Event('pira3d-ready'));
