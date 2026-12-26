var S;
function burst(x, y, c, n) {
  n = Math.min(
    Math.ceil(n * [0.25, 0.6, 1][quality()]),
    Math.max(0, [90, 170, 340][quality()] - S.F.length),
  );
  while (n--) {
    var q = Math.random() * 7,
      v = 20 + Math.random() * 70;
    S.F.push({
      p: c,
      x: x,
      y: y,
      vx: Math.cos(q) * v,
      vy: Math.sin(q) * v,
      t: 0.45,
    });
  }
}
function line(x, y, x2, y2, c, w) {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x2, y2);
  g.stroke();
}
function shot(f) {
  var k = 1 - f.t / 0.2,
    x = f.x + (f.x2 - f.x) * k,
    y = f.y + (f.y2 - f.y) * k,
    q = Math.atan2(f.y2 - f.y, f.x2 - f.x),
    c = Math.cos(q),
    n = Math.sin(q);
  g.save();
  g.shadowBlur = 12;
  if (f.a == 0) {
    g.shadowColor = "#f36";
    g.strokeStyle = "#fff";
    g.lineWidth = 5;
    g.beginPath();
    g.arc(f.x2, f.y2, 22, q - 1.6 + k * 2, q + k * 2);
    g.stroke();
  } else if (f.a == 1) {
    g.shadowColor = "#7f9";
    line(x - c * 22, y - n * 22, x, y, "#eaffd0", 3);
    circ(x, y, 3, "#3fbf6f");
  } else if (f.a == 2) {
    g.shadowColor = "#f70";
    for (var i = 3; i >= 0; i--)
      circ(x - c * i * 7, y - n * i * 7, 9 - i * 2, i ? "#ff8a2a" : "#ffe66b");
  } else {
    g.shadowColor = "#8ef";
    for (var j = -1; j < 2; j++)
      line(
        x - c * 12 - n * j * 7,
        y - n * 12 + c * j * 7,
        x - n * j * 7,
        y + c * j * 7,
        "#dff8ff",
        3,
      );
  }
  var v = f.h % 4,
    z = f.t * 30;
  g.fillStyle = "#fff";
  if (f.a != 0) {
    if (v == 0) ribbon(x, y, z, H[f.h].col);
    if (v == 1) {
      circ(x, y, 7, H[f.h].col);
      circ(x - 2, y - 2, 2, "#fff");
    }
    if (v == 2) {
      line(x - 9, y, x + 9, y, "#fff", 3);
      line(x, y - 9, x, y + 9, H[f.h].col, 3);
    }
    if (v == 3) {
      g.strokeStyle = H[f.h].col;
      g.lineWidth = 4;
      g.beginPath();
      g.arc(x, y, 10, z, z + 4);
      g.stroke();
    }
  }
  for (var m = 0; m < 5; m++) {
    g.fillStyle = H[f.h].col;
    g.fillRect(
      x - c * m * 9 + Math.sin(m * 2 + f.t * 40) * 6,
      y - n * m * 9 + Math.cos(m * 3 + f.t * 40) * 6,
      5 - m * 0.7,
      5 - m * 0.7,
    );
  }
  g.restore();
}
