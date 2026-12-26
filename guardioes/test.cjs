const assert = require("node:assert/strict"),
  fs = require("fs"),
  { JSDOM } = require("jsdom"),
  canvas = require("@napi-rs/canvas");
const html = fs.readFileSync("www/index.html", "utf8");
const dom = new JSDOM(html, {
  runScripts: "outside-only",
  url: "https://localhost",
  pretendToBeVisual: true,
});
const w = dom.window;
w.requestAnimationFrame = () => {};
w.setInterval = () => {};
w.Path2D = canvas.Path2D;
w.HTMLCanvasElement.prototype.getContext = function () {
  if (this.native) return this.native;
  const c = canvas.createCanvas(this.width, this.height),
    ctx = c.getContext("2d");
  this.native = ctx;
  const draw = ctx.drawImage.bind(ctx);
  ctx.drawImage = (src, ...args) => draw(src.native?.canvas || src, ...args);
  return ctx;
};
for (const s of w.document.scripts) {
  const path = "www/" + s.getAttribute("src");
  require("node:vm").runInContext(
    fs.readFileSync(path, "utf8"),
    dom.getInternalVMContext(),
    { filename: path },
  );
}
assert.equal(w.document.title, "Guardiões do Cristal");
assert(
  w.document.head.querySelector('link[rel="stylesheet"][href="realm.css"]'),
);
assert(
  w.document
    .querySelector('meta[name="viewport"]')
    .content.includes("viewport-fit=cover"),
);
const expectedScripts = [
  "js/save.js",
  "js/game.js",
  "js/music.js",
  "js/projectiles.js",
  "js/maps.js",
  "js/navigation.js",
  "js/wardrobe.js",
  "js/inventory.js",
  "js/collection.js",
  "js/illustration.js",
  "js/settings.js",
  "js/waves.js",
  "js/abilities.js",
  "js/combat.js",
  "js/drawing.js",
  "js/heroes.js",
  "js/scenery.js",
  "js/effects.js",
  "js/enemies.js",
  "js/render.js",
  "js/towers.js",
  "js/loop.js",
  "js/skins.js",
  "js/progress.js",
  "js/audio.js",
  "js/campaign.js",
  "js/roulette.js",
  "js/realm.js",
  "js/battle.js",
  "js/chronicles.js",
  "js/boot.js",
];
assert.deepEqual(
  [...w.document.scripts].map((s) => s.getAttribute("src")),
  expectedScripts,
);
const realmCss = fs.readFileSync("www/realm.css", "utf8");
assert(realmCss.includes("#gear.is-visible"));
assert(!realmCss.includes("[style*="));
assert(!html.includes("#m.det[style"));
for (const file of [
  "0.webp",
  "1.webp",
  "2.webp",
  "3.webp",
  "4.webp",
  "5.webp",
  "6.webp",
  "7.webp",
  "8.webp",
  "9.webp",
  "10.webp",
  "enemies.webp",
  "icons.webp",
  "party0.webp",
  "party1.webp",
  "party2.webp",
  "party3.webp",
  "ren.webp",
])
  assert(fs.existsSync("www/art/" + file), file);
assert.equal(w.H.length, 40);
assert.equal(w.CH.length, 9);
assert.equal(w.M.className, "hall");
assert.equal(w.M.style.display, "grid");
assert(!w.M.textContent.includes("⚔ Jogar"));
assert(!w.M.textContent.includes("⚔ Campanha"));
for (let i = 0; i < 11; i++) {
  w.home();
  assert.equal(w.M.className, "hall");
  assert.equal(w.M.style.display, "grid");
  w.M.querySelectorAll("button")[i].click();
  if (i === 2) assert.equal(w.M.style.display, "none");
  else {
    assert.notEqual(w.M.className, "hall", i);
    assert.notEqual(w.M.style.display, "none", i);
    if (i === 10) {
      assert.match(w.M.textContent, /Configurações/);
      assert.match(w.M.textContent, /Gráficos:/);
    }
  }
}
w.home();
assert.equal(w.M.className, "hall");
assert.equal(w.M.style.display, "grid");
w.S.over = false;
w.M.style.display = "none";
w.updateGear();
assert(w.GB.classList.contains("is-visible"));
assert.equal(w.GB.style.display, "");
w.M.style.display = "flex";
w.updateGear();
assert(!w.GB.classList.contains("is-visible"));
w.M.style.display = "none";
w.S.over = true;
w.updateGear();
assert(!w.GB.classList.contains("is-visible"));
w.home();
for (let k = 0; k < 40; k++) {
  w.xp[k] = 2400;
  w.detail(k);
  assert.equal(w.M.className, "det");
  assert.equal(w.M.style.display, "grid");
  assert.equal(w.M.querySelectorAll("canvas").length, 1);
  for (const sk of w.skinlist(k)) {
    w.eqs[k] = sk;
    w.face(k, 80, 80, 1);
    w.detail(k);
    assert.equal(w.M.className, "det");
    assert.equal(w.M.style.display, "grid");
  }
}
w.home();
assert.equal(w.M.className, "hall");
assert.equal(w.M.style.display, "grid");
w.M.querySelector("button").click();
w.M.querySelector("button").click();
assert.equal(w.S.over, false);
w.document.querySelector(".card").click();
Object.defineProperties(w.C, {
  clientWidth: { value: 800 },
  clientHeight: { value: 450 },
});
w.C.onclick({ offsetX: 90, offsetY: 150 });
assert.equal(w.S.T.length, 1);
w.GB.click();
assert(w.S.pause);
w.closeCfg();
assert(!w.S.pause);
w.next();
for (let i = 0; i < 300; i++) w.step(0.05);
assert(w.mis.k > 0);
w.draw();
for (let k = 0; k < 40; k++) {
  w.reset();
  let h = {
    x: 90,
    y: 130,
    l: 2,
    k,
    charge: 100,
    sc: 0,
    stun: 0,
    cd: 0,
    paid: 100,
  };
  w.S.T.push(h);
  w.S.sel = h;
  let e = w.spawn(0);
  e.x = 90;
  e.y = 80;
  w.special(h);
  w.ultimate(h);
  assert.equal(h.charge, 0);
  for (let t of [0, 0.3, 1, 1.8]) {
    w.S.F.filter((f) => f.fx != null).forEach((f) =>
      w.vfx({ ...f, t: f.t - t }),
    );
  }
  w.draw();
}
for (let i = 0; i < 10; i++) {
  w.L = i;
  w.reset();
  for (let j = 0; j < 9; j++) w.spawn(j);
  for (let b = 1; b <= 3; b++) w.spawn(0, b);
  w.draw();
  w.step(0.01);
  w.bossBar();
}
w.L = 0;
w.reset();
w.S.wave = 15;
w.step(0.05);
assert.equal(w.done, 1);
assert(w.bag.length);
w.gear();
w.item(0);
w.cris = 850;
w.spin(10, 850);
assert.equal(w.hist.length, 10);
assert(w.hist.some((r) => ["Épico", "Lendário"].includes(w.tierOf(r[1])[0])));
w.checkpoint();
w.localStorage.setItem("hist", "?");
w.recover();
assert.equal(w.load("hist", []).length, 10);
w.reset();
w.suspendGame();
assert(w.S.pause);
console.log(
  "OK: início, menu, coleção, skins, toque simulado, pausa, combate, chefes, cenários, vitória, inventário, roleta, recuperação",
);
// Exercita todas as ondas, incluindo condições de recompensa e bloqueios.
for (const [chapter, entry] of w.CH.entries()) {
  w.L = entry[0];
  w.reset();
  w.M.style.display = "none";
  for (let n = 1; n <= 15; n++) {
    w.next();
    assert.equal(w.S.wave, n);
    if (n % 5 === 0) assert.equal(w.S.q.at(-1)[1], n / 5);
    while (w.S.q.length) {
      w.S.sn = 0;
      w.step(0.01);
      w.S.E.forEach((e) => {
        e.hp = 0;
        e.owner = 0;
      });
    }
    for (let i = 0; i < 3; i++) {
      w.S.E.forEach((e) => (e.hp = 0));
      w.step(0.01);
    }
  }
  assert.equal(w.done, chapter + 1);
  assert.equal(w.won, true);
  assert.equal(w.S.hp, 20);
}
w.L = 10;
w.reset();
assert.equal(w.W, 5);
assert.equal(w.S.hp, 5);
w.S.wave = 5;
w.step(0.01);
assert.equal(w.bag.at(-1).name, "Relíquia do Eco");
const won = w.cris;
w.sanctuaryReward();
assert.equal(w.cris, won);
assert(w.found.Orvélia && w.found.Seluneia && w.found.Tavren);
w.L = 6;
w.reset();
w.S.wave = 99;
w.next();
assert.equal(w.locked(w.H[26]), false);
w.L = 0;
w.reset();
w.S.hp = 1;
w.spawn(1).i = w.path.length;
w.step(0.05);
assert(w.S.over);
assert.match(w.M.textContent, /Derrota/);
w.cris = 99;
w.spin(1, 100);
assert.equal(w.cris, 99);
w.cris = 5000;
w.pity = 0;
w.Math.random = () => 0;
w.own = {};
w.spin(5, 450);
assert.equal(w.cris, 5000 - 450 + 4 * 30);
w.spin(5, 450);
assert.equal(w.pity, 0);
assert.equal(w.tierOf(w.hist.at(-1)[1])[0], "Épico");
w.eqp[0] = w.bag.findIndex((it) => it.name === "Relíquia do Eco");
assert.equal(w.bonus(0, 0), 0.25);
w.mastery(0);
w.M.querySelector("button").click();
assert.equal(w.load("talents", {})[0], 1);
const melodies = new Set();
let notes = [];
w.note = (...args) => notes.push(args);
w.hiss = (...args) => notes.push(args);
w.AC = { currentTime: 100 };
w.last_ = {};
for (let i = 0; i < 40; i++)
  for (let j = 0; j < 3; j++) {
    notes = [];
    w.hsfx(i, j);
    assert(notes.length > 0);
    melodies.add(JSON.stringify(notes));
  }
assert.equal(melodies.size, 120);
console.log(
  "OK: 135 ondas com eliminações simuladas, chefes, fase secreta, infinito, derrota, duplicatas, garantia, relíquia, talentos e 120 sequências de som.",
);
console.log(
  "OK: menu hall, CSS/scripts, artes, navegação, detalhes e botão de configurações validados.",
);
w.close();
