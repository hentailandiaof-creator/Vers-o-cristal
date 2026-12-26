const enemyAtlas = new Image();
enemyAtlas.src = "art/enemies.webp";
let terrain;
function paintTerrain() {
  const id = L,
    canvas = bg.getContext("2d");
  terrain = new Image();
  terrain.onload = () => {
    if (id !== L) return;
    canvas.save();
    canvas.drawImage(terrain, 0, 0, 800, 450);
    trees = [];
    canvas.lineJoin = canvas.lineCap = "round";
    canvas.beginPath();
    path.forEach(([x, y], i) =>
      i ? canvas.lineTo(x, y) : canvas.moveTo(x, y),
    );
    for (const [width, color] of [
      [46, "#1a121c80"],
      [41, "#92694ca8"],
      [34, "#e7c591ab"],
      [29, "#ffe4b947"],
    ]) {
      canvas.lineWidth = width;
      canvas.strokeStyle = color;
      canvas.stroke();
    }
    canvas.setLineDash([3, 13]);
    canvas.lineWidth = 2;
    canvas.strokeStyle = "#fff5dbb0";
    canvas.stroke();
    canvas.restore();
  };
  terrain.src = `art/${id}.webp`;
}
function spriteAt(id, x, y, size, phase) {
  if (!enemyAtlas.naturalWidth) return;
  g.save();
  g.translate(x, y);
  g.rotate(Math.sin(phase) * 0.08);
  g.scale(1, 1 + 0.05 * Math.sin(phase));
  g.drawImage(
    enemyAtlas,
    (id % 4) * 256,
    Math.floor(id / 4) * 341,
    256,
    341,
    -size / 2,
    -size * 0.66,
    size,
    size * 1.33,
  );
  g.restore();
}
function bossBar() {
  const e = S.E.find((e) => e.boss);
  if (!e) return;
  g.save();
  g.fillStyle = "#1b0b2fe0";
  g.fillRect(210, 44, 380, 20);
  g.fillStyle = "#bd294f";
  g.fillRect(212, 46, 376 * Math.max(0, e.hp / e.max), 16);
  text(
    ["", "Devoradora", "Rainha do Enxame", "Titã Carmesim"][e.boss] +
      " · " +
      Math.ceil(e.hp),
    400,
    59,
    14,
    "#fff",
  );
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
  if (S.pause || !(h.charge >= 100) || S.over) return;
  const a = H[h.k];
  cur = h.k;
  h.charge = 0;
  h.anim = S.t;
  h.q = 0;
  h.cast = S.t;
  if (a.ty === 4) {
    S.hp = Math.min(20, S.hp + 6);
    S.ward = 4;
  } else if (a.ty === 5) {
    S.gold += 160;
    S.ward = 2;
  } else if (a.ty === 6) {
    for (let i = 0; i < 10; i++) minion(h, a.d * h.l * 2, i * 12);
  } else
    for (const e of S.E) {
      hit(e, a.d * power(h) * (h.l + 3) * (a.ty === 3 ? 3 : 1.6));
      if (a.ty === 3) e.freeze = e.boss ? 2 : 4;
    }
  if (lv(h.k) >= 6 && talents[h.k]) S.ward = (S.ward || 0) + 2;
  S.F.push(
    { fx: 100 + h.k, x: h.x, y: h.y, c: EC[h.k % 5], t: 2 },
    { s: "Ascensão · " + a.n, x: 400, y: 130, big: 1, t: 1.5 },
  );
  hsfx(h.k, 2);
  P.key = null;
  ui();
}
function charge(dt) {
  for (const h of S.T)
    if (!h.clone)
      h.charge = Math.min(
        100,
        (h.charge || 0) +
          (S.E.length ? dt * (talents[h.k] === 1 ? 3.75 : 3) : 0),
      );
}
function cooldown() {
  const h = S.sel;
  if (!h) return;
  if (h.b) {
    h.b.textContent =
      H[h.k].s + (h.sc > 0 ? " · " + Math.ceil(h.sc) + "s" : "");
    h.b.disabled = h.sc > 0 || S.pause;
  }
  if (h.ult) {
    h.ult.textContent = "Suprema · " + Math.floor(h.charge || 0) + "%";
    h.ult.disabled = !(h.charge >= 100) || S.pause;
  }
}
