var trees = [];
function tree(t, T) {
  var x = t[0],
    y = t[1],
    w = Math.sin(T * 1.6 + x / 40) * 3,
    c = [
      ["#1c5c3c", "#2f8a50", "#63bd68"],
      ["#8a6a20", "#b8922c", "#e8c860"],
      ["#38607a", "#6c9ab8", "#e8f8ff"],
      ["#4a1410", "#8a2a18", "#f07030"],
      ["#2a1450", "#4c2a80", "#9a6ad8"],
      ["#a03a70", "#e070a8", "#ffc0e0"],
      ["#105a5a", "#20908a", "#60e0d0"],
      ["#2a4a10", "#507a18", "#a0d040"],
      ["#6a5a3a", "#988458", "#d8c890"],
      ["#c8d8f0", "#e8f0ff", "#ffffff"],
    ][L];
  shadow(x + 4, y + 15, 17);
  g.fillStyle = "#5a3a26";
  g.fillRect(x - 3, y - 2, 6, 18);
  g.fillStyle = "#8a5a38";
  g.fillRect(x - 3, y - 2, 2, 18);
  [
    [0, -8, 15, 0],
    [-9, -5, 10, 0],
    [9, -6, 10, 0],
    [-3, -14, 11, 1],
    [5, -12, 8, 1],
    [-6, -19, 5, 2],
    [2, -20, 3, 2],
  ].forEach(function (p) {
    g.fillStyle = c[p[3]];
    g.beginPath();
    g.arc(x + p[0] + w * (-p[1] / 16), y + p[1], p[2], 0, 7);
    g.fill();
  });
  var f = (T * 14 + x) % 40;
  g.fillStyle = c[2];
  g.fillRect(x + 12 - f / 3, y - 10 + f * 0.7, 3, 2);
}
function crystal(x, y) {
  var T = performance.now() / 1000,
    b = Math.sin(T * 2) * 5,
    w = Math.cos(T * 1.5) * 9,
    hp = S ? S.hp : 20;
  shadow(x, y + 30, 20 - b);
  g.save();
  g.translate(x, y + b - 6);
  g.shadowBlur = 25;
  g.shadowColor = hp < 8 ? "#f55" : "#6ef";
  [
    [-18, "#4ad0f0"],
    [18, "#1c86c0"],
  ].forEach(function (q) {
    tri(q[1], [0, -30, q[0], -4, w, 0]);
    tri(q[1], [0, 30, q[0], -4, w, 0]);
  });
  g.shadowBlur = 0;
  line(0, -30, w, 0, "#fff", 2);
  for (var j = 0; j < 4; j++) {
    var q = T * 0.9 + j * 1.57,
      px = 0,
      py = 0;
    for (var n = 1; n < 6; n++) {
      var nx = Math.cos(q) * n * 9 + (Math.random() - 0.5) * 8,
        ny = Math.sin(q) * n * 6 + (Math.random() - 0.5) * 8;
      line(px, py, nx, ny, n % 2 ? "#aff" : "#c9f", 2.5 - n * 0.35);
      px = nx;
      py = ny;
    }
  }
  for (j = 0; j < 8; j++) {
    var u = (T * 0.6 + j / 8) % 1;
    g.globalAlpha = 1 - u;
    circ(Math.sin(j * 2 + T) * 22, 24 - u * 70, 3 * (1 - u) + 1, "#bff");
    g.globalAlpha = 1;
  }
  for (var i = 0; i < 5; i++) {
    var a = T * 1.7 + i * 1.26;
    text("✦", Math.cos(a) * 28, Math.sin(a) * 12 + 8, 9, "#cff");
  }
  g.restore();
}
