var trees = [];
function tree(t, T) {
  var x = t[0],
    y = t[1],
    w = Math.sin(T * 1.45 + x / 42) * 2.6,
    pal = [
      ["#15472f", "#267342", "#5db862", "#b8eb88"],
      ["#6e5018", "#a87e28", "#e0b854", "#fff0a8"],
      ["#2a4a66", "#5886ab", "#b8dcf2", "#ffffff"],
      ["#3a0e0c", "#7c2216", "#e05a28", "#ffb35c"],
      ["#220e42", "#47227a", "#8d58cc", "#dbbaff"],
      ["#802858", "#cf5b96", "#ffb0d6", "#fff0f8"],
      ["#0c454a", "#1c807f", "#58d4c8", "#c8fff7"],
      ["#1f3a0e", "#436b16", "#8cc236", "#d8ff8a"],
      ["#52442c", "#85724c", "#c9b580", "#f5e8c4"],
      ["#9ab3d4", "#cfe0f5", "#f0f7ff", "#ffffff"],
      ["#281854", "#4f3294", "#9874e6", "#e2ccff"],
    ],
    c = pal[L] || pal[0];
  g.save();
  // Soft directional contact shadow
  var sg = g.createRadialGradient(x + 6, y + 17, 2, x + 6, y + 17, 22);
  sg.addColorStop(0, "rgba(8,8,18,0.42)");
  sg.addColorStop(1, "rgba(8,8,18,0)");
  g.fillStyle = sg;
  g.beginPath();
  g.ellipse(x + 6, y + 17, 22, 8.5, 0, 0, 7);
  g.fill();

  // Curved bark trunk with flared roots & highlight
  var tg = g.createLinearGradient(x - 6, y, x + 6, y);
  tg.addColorStop(0, "#8a5c3a");
  tg.addColorStop(0.55, "#593822");
  tg.addColorStop(1, "#301d14");
  g.fillStyle = tg;
  g.beginPath();
  g.moveTo(x - 8, y + 18);
  g.quadraticCurveTo(x - 4, y + 10, x - 3.5, y - 3);
  g.lineTo(x + 3.5, y - 3);
  g.quadraticCurveTo(x + 4, y + 10, x + 8.5, y + 18);
  g.quadraticCurveTo(x, y + 15, x - 8, y + 18);
  g.fill();
  g.strokeStyle = "#1c121066";
  g.lineWidth = 1;
  g.stroke();

  // Layered shaded canopy clusters swaying gently in the wind
  var blobs = [
    [0, -7, 16.5, 0],
    [-11, -4, 11.5, 0],
    [11, -5, 11.5, 0],
    [-6, -13, 12, 1],
    [6, -12, 11, 1],
    [0, -17, 10.5, 1],
    [-5, -20, 6.5, 2],
    [3, -19, 5.5, 2],
    [-2, -23, 3.8, 3],
  ];
  for (var i = 0; i < blobs.length; i++) {
    var p = blobs[i];
    var sway = w * (-p[1] / 18);
    g.fillStyle = c[p[3]];
    g.beginPath();
    g.arc(x + p[0] + sway, y + p[1], p[2], 0, 7);
    g.fill();
  }
  // Falling leaf/petal/snow drift
  var f = (T * 13 + x) % 44;
  g.globalAlpha = Math.max(0, 1 - f / 44) * 0.85;
  g.fillStyle = c[3];
  g.beginPath();
  g.ellipse(
    x + 12 - f / 2.8 + Math.sin(T * 3 + x) * 3,
    y - 11 + f * 0.72,
    2.4,
    1.3,
    T * 2 + x,
    0,
    7,
  );
  g.fill();
  g.restore();
}
function crystal(x, y) {
  var T = performance.now() / 1000,
    b = Math.sin(T * 2) * 5,
    w = Math.cos(T * 1.5) * 9,
    hp = S ? S.hp : 20,
    low = hp < 8;
  shadow(x, y + 30, 22 - b * 0.6);
  // Pulsing ground rune circle
  g.save();
  g.strokeStyle = low ? "rgba(255,95,95,0.45)" : "rgba(110,235,255,0.45)";
  g.lineWidth = 1.8;
  g.beginPath();
  g.ellipse(x, y + 30, 28 + Math.sin(T * 2.5) * 3, 10, 0, 0, 7);
  g.stroke();
  g.translate(x, y + b - 6);
  g.shadowBlur = 28;
  g.shadowColor = low ? "#f55" : "#6ef";
  [
    [-18, low ? "#ff7780" : "#56dcff"],
    [18, low ? "#b82038" : "#1c80c4"],
  ].forEach(function (q) {
    tri(q[1], [0, -32, q[0], -4, w, 0]);
    tri(q[1], [0, 32, q[0], -4, w, 0]);
  });
  g.shadowBlur = 0;
  tri("rgba(255,255,255,0.38)", [0, -30, -8, -5, w * 0.45, -1]);
  line(0, -32, w, 0, "#fff", 2);
  for (var j = 0; j < 4; j++) {
    var q = T * 0.9 + j * 1.57,
      px = 0,
      py = 0;
    for (var n = 1; n < 6; n++) {
      var nx = Math.cos(q) * n * 9 + (Math.random() - 0.5) * 7,
        ny = Math.sin(q) * n * 6 + (Math.random() - 0.5) * 7;
      line(px, py, nx, ny, n % 2 ? "#aff" : "#c9f", 2.3 - n * 0.35);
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
