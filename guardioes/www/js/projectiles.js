var S;
function burst(x, y, c, n) {
  var qIdx = Math.min(3, Math.max(0, quality()));
  n = Math.min(
    Math.ceil(n * [0.25, 0.6, 1, 1.3][qIdx]),
    Math.max(0, [90, 170, 340, 500][qIdx] - S.F.length),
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
  var dur = f.dur || 0.24,
    k = Math.max(0, Math.min(1, 1 - f.t / dur)),
    x = f.x + (f.x2 - f.x) * k,
    y = f.y + (f.y2 - f.y) * k,
    q = Math.atan2(f.y2 - f.y, f.x2 - f.x),
    c = Math.cos(q),
    n = Math.sin(q),
    col = (H[f.h] && H[f.h].col) || "#ffd05a";
  g.save();
  g.shadowBlur = quality() === 0 ? 0 : 14;
  var z = f.t * 30;
  var fxSt = f.fxStyle || "";
  if (fxSt === "pirate_fire") {
    g.shadowColor = "#ff6a28";
    // Golden muzzle burst + blazing bullet streak
    circ(f.x + c * 10, y + n * 10 - (y - f.y), 9 * (1 - k), "#ffdd78");
    line(x - c * 28, y - n * 28, x + c * 4, y + n * 4, "#ff6820", 6);
    line(x - c * 18, y - n * 18, x + c * 5, y + n * 5, "#fff8d4", 2.5);
  } else if (fxSt === "astral_violet") {
    g.shadowColor = "#c985ff";
    g.strokeStyle = "#d99bff";
    g.lineWidth = 4;
    g.beginPath();
    g.arc(x, y, 12 + k * 8, z, z + 4.4);
    g.stroke();
    circ(x, y, 6, "#ffffff");
    line(x - 12, y, x + 12, y, "#e0b3ff", 2.5);
    line(x, y - 12, x, y + 12, "#fff", 2.5);
  } else if (fxSt === "void_portal") {
    g.shadowColor = "#9e4dff";
    circ(x, y, 11 + k * 5, "#150526");
    g.strokeStyle = "#cf82ff";
    g.lineWidth = 3;
    g.beginPath();
    g.arc(x, y, 13 + k * 6, 0, 7);
    g.stroke();
  } else if (fxSt === "hourglass_cosmic") {
    g.shadowColor = "#8cd8ff";
    g.strokeStyle = "#ffd96b";
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(x - 7, y - 9); g.lineTo(x + 7, y - 9); g.lineTo(x - 7, y + 9); g.lineTo(x + 7, y + 9); g.closePath();
    g.stroke();
    circ(x, y, 4, "#b8f2ff");
  } else if (fxSt === "star_bunny") {
    g.shadowColor = "#d18cff";
    // Prism rainbow star burst + miniature violet singularity ring
    g.strokeStyle = "#b87cff";
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(x, y, 15 + k * 6, 7 + k * 2, z * 0.25, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = "#fff6fd";
    g.beginPath();
    for (var sb = 0; sb < 8; sb++) {
      var sa = z * 0.3 + (sb * Math.PI) / 4;
      var sr = sb % 2 === 0 ? 13 : 5;
      g[sb ? "lineTo" : "moveTo"](x + Math.cos(sa) * sr, y + Math.sin(sa) * sr);
    }
    g.closePath();
    g.fill();
    circ(x, y, 4.5, "#78f0ff");
  } else if (fxSt === "academy_duel") {
    g.shadowColor = "#7ec8ff";
    g.strokeStyle = "#ffd86b";
    g.lineWidth = 2.4;
    g.beginPath();
    g.arc(x, y, 10 + k * 5, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = "#e6395a";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(x - 14, y + 6);
    g.lineTo(x + 14, y - 6);
    g.stroke();
    g.fillStyle = "#fff8e8";
    g.beginPath();
    for (var ad = 0; ad < 8; ad++) {
      var aa = z * 0.2 + (ad * Math.PI) / 4;
      var ar = ad % 2 === 0 ? 11 : 4;
      g[ad ? "lineTo" : "moveTo"](x + Math.cos(aa) * ar, y + Math.sin(aa) * ar);
    }
    g.closePath();
    g.fill();
  } else if (f.a == 0) {
    // Layered crescent sword/claw slash + impact flash
    g.shadowColor = col;
    g.globalAlpha = 1 - k * 0.65;
    g.strokeStyle = col;
    g.lineWidth = 10 * (1 - k * 0.6);
    g.lineCap = "round";
    g.beginPath();
    g.arc(f.x2, f.y2, 26 + k * 8, q - 1.7 + k * 1.4, q + 0.1 + k * 1.7);
    g.stroke();
    g.strokeStyle = "#ffffff";
    g.lineWidth = 4 * (1 - k * 0.5);
    g.beginPath();
    g.arc(f.x2, f.y2, 25 + k * 8, q - 1.5 + k * 1.4, q + 0.05 + k * 1.7);
    g.stroke();
    // Cross thrust spark
    if (k > 0.25 && k < 0.8) {
      line(f.x2 - c * 18, f.y2 - n * 18, f.x2 + c * 22, f.y2 + n * 22, "#fff8d6", 3);
    }
  } else if (f.a == 1) {
    // Glowing feathered arrow / bolt streak
    g.shadowColor = col;
    line(x - c * 32, y - n * 32, x, y, col, 4.5);
    line(x - c * 24, y - n * 24, x + c * 4, y + n * 4, "#fffdf0", 2);
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.moveTo(x + c * 7, y + n * 7);
    g.lineTo(x - c * 3 - n * 4, y - n * 3 + c * 4);
    g.lineTo(x - c * 3 + n * 4, y - n * 3 - c * 4);
    g.closePath();
    g.fill();
  } else if (f.a == 2) {
    // Elemental fire/arcane comet with blazing tail
    g.shadowColor = col;
    for (var i = 4; i >= 0; i--)
      circ(x - c * i * 7, y - n * i * 7, 11 - i * 1.9, i === 0 ? "#fff7c2" : i < 3 ? "#ff9830" : col);
  } else {
    // Triple frost/control crystal spears
    g.shadowColor = "#8ef";
    for (var j = -1; j < 2; j++) {
      line(
        x - c * 16 - n * j * 8,
        y - n * 16 + c * j * 8,
        x - n * j * 8 + c * 3,
        y + c * j * 8 + n * 3,
        "#e6fbff",
        3.2,
      );
      circ(x - n * j * 8 + c * 3, y + c * j * 8 + n * 3, 2.5, col);
    }
  }
  var elIdx = f.h % 5;
  g.fillStyle = "#fff";
  if (!fxSt && f.a != 0) {
    if (elIdx === 0) {
      // Fogo: espiral incandescente + faíscas
      g.strokeStyle = "#ff8b3d";
      g.lineWidth = 3;
      g.beginPath();
      g.arc(x, y, 8 + Math.sin(z) * 2, z, z + 3.4);
      g.stroke();
      circ(x, y, 4.5, "#fff2a8");
    } else if (elIdx === 1) {
      // Natureza / Planta: pétala ou lâmina esmeralda
      g.save();
      g.translate(x, y);
      g.rotate(q);
      g.fillStyle = "#69f09f";
      g.beginPath();
      g.ellipse(0, 0, 10, 4, 0, 0, Math.PI * 2);
      g.fill();
      line(-8, 0, 8, 0, "#d8ffe8", 1.5);
      g.restore();
    } else if (elIdx === 2) {
      // Água / Gelo: cristal safira hexagonal
      g.strokeStyle = "#7ae6ff";
      g.lineWidth = 2.6;
      g.beginPath();
      for (var hx = 0; hx < 6; hx++) {
        var ha = z * 0.25 + (hx * Math.PI) / 3;
        g[hx ? "lineTo" : "moveTo"](x + Math.cos(ha) * 8, y + Math.sin(ha) * 8);
      }
      g.closePath();
      g.stroke();
      circ(x, y, 3, "#ffffff");
    } else if (elIdx === 3) {
      // Luz: estrela radiante de 4 pontas
      line(x - 11, y, x + 11, y, "#ffe98c", 2.8);
      line(x, y - 11, x, y + 11, "#fffdf0", 2.8);
      circ(x, y, 3.8, "#ffffff");
    } else {
      // Trevas: crescente violeta
      g.strokeStyle = "#c982ff";
      g.lineWidth = 4;
      g.beginPath();
      g.arc(x, y, 9.5, z * 0.6, z * 0.6 + 3.6);
      g.stroke();
      circ(x, y, 3.5, "#2b0c4e");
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
