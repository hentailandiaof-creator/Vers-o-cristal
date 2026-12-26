var bg = document.createElement("canvas");
bg.width = 800;
bg.height = 450;
function makeBg() {
  trees = [];
  var o = g;
  g = bg.getContext("2d");
  var r = 7;
  function R(m) {
    r = (r * 16807) % 2147483647;
    return r % m;
  }
  var gr = g.createLinearGradient(0, 0, 800, 450);
  gr.addColorStop(0, "#5fae6c");
  gr.addColorStop(1, "#336b58");
  g.fillStyle = gr;
  g.fillRect(0, 0, 800, 450);
  for (var i = 0; i < 700; i++) {
    var x = R(800),
      y = R(450);
    line(x, y, x + R(5) - 2, y - 4 - R(4), i % 2 ? "#77c27c" : "#2f6a4a", 2);
  }
  g.fillStyle = "#3d8fc4";
  g.beginPath();
  g.ellipse(730, 110, 55, 38, 0, 0, 7);
  g.fill();
  for (i = 0; i < 6; i++)
    line(695 + R(60), 90 + R(40), 710 + R(60), 90 + R(40), "#bfe8ff", 2);
  g.lineJoin = g.lineCap = "round";
  [
    ["#2b4a38", 48],
    ["#8a6a47", 42],
    ["#e9cf96", 34],
  ].forEach(function (a) {
    g.strokeStyle = a[0];
    g.lineWidth = a[1];
    g.beginPath();
    path.forEach(function (p, i) {
      g[i ? "lineTo" : "moveTo"](p[0], p[1]);
    });
    g.stroke();
  });
  for (i = 1; i < path.length; i++)
    for (var j = 0; j < 14; j++) {
      var a = path[i - 1],
        b = path[i],
        k = j / 14;
      g.fillStyle = j % 2 ? "#cfae74" : "#fbe6b4";
      g.fillRect(
        a[0] + (b[0] - a[0]) * k + R(24) - 12,
        a[1] + (b[1] - a[1]) * k + R(24) - 12,
        4 + R(4),
        3,
      );
    }
  function far(x, y) {
    for (var i = 1; i < path.length; i++) {
      var a = path[i - 1],
        b = path[i];
      if (
        x > Math.min(a[0], b[0]) - 40 &&
        x < Math.max(a[0], b[0]) + 40 &&
        y > Math.min(a[1], b[1]) - 40 &&
        y < Math.max(a[1], b[1]) + 40
      )
        return false;
    }
    return true;
  }
  for (i = 0; i < 260; i++) {
    x = R(800);
    y = 40 + R(400);
    if (!far(x, y)) continue;
    if (i % 5 == 0) {
      trees.push([x, y]);
    } else if (i % 5 == 1) circ(x, y, 4 + R(5), "#98a0b0");
    else {
      g.fillStyle = ["#ffd05a", "#ff8fc0", "#fff"][i % 3];
      g.fillRect(x, y, 4, 4);
    }
  }
  if (L) {
    g.globalCompositeOperation = "color";
    g.fillStyle = TH[L];
    g.fillRect(0, 0, 800, 450);
    g.globalCompositeOperation = "source-over";
    if (L == 2) {
      g.fillStyle = "#0a0a3055";
      g.fillRect(0, 0, 800, 450);
      for (i = 0; i < 120; i++) circ(R(800), R(450), 1 + R(2), "#fff");
    }
  }
  for (i = 1; i < path.length; i++) {
    var a0 = path[i - 1],
      a1 = path[i],
      len = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]),
      ux = (a1[0] - a0[0]) / len,
      uy = (a1[1] - a0[1]) / len;
    for (j = 8; j < len; j += 17) {
      var sd = j % 34 < 17 ? 1 : -1;
      circ(
        a0[0] + ux * j - uy * sd * 23,
        a0[1] + uy * j + ux * sd * 23,
        2.5 + R(3),
        "#a8a8b8",
      );
    }
  }
  for (i = 0; i < 170; i++) {
    x = 20 + R(760);
    y = 45 + R(390);
    if (!far(x, y)) continue;
    var t = i % 6;
    if (t < 2) {
      circ(x - 6, y, 7, "#2a7a48");
      circ(x + 6, y, 7, "#2a7a48");
      circ(x, y - 4, 8, "#3c9a58");
      g.fillStyle = "#f55";
      g.fillRect(x - 4, y - 3, 3, 3);
      g.fillRect(x + 5, y, 3, 3);
    } else if (t == 2) {
      g.fillStyle = "#eadfc8";
      g.fillRect(x - 2, y, 4, 7);
      g.fillStyle = "#d8443a";
      g.beginPath();
      g.arc(x, y, 7, 3.14, 6.28);
      g.fill();
      g.fillStyle = "#fff";
      g.fillRect(x - 3, y - 4, 2, 2);
    } else if (t == 3)
      for (j = 0; j < 9; j++)
        circ(
          x + R(24) - 12,
          y + R(18) - 9,
          2,
          ["#fff", "#ffd05a", "#ff8fc0", "#b9a0ff"][i % 4],
        );
    else if (t == 4 && i % 24 == 4) {
      g.fillStyle = "#9aa0ae";
      g.fillRect(x - 7, y - 24, 14, 30);
      g.fillStyle = "#c4cad6";
      g.fillRect(x - 10, y - 28, 20, 6);
      g.fillRect(x - 10, y + 5, 20, 6);
      line(x - 3, y - 20, x + 2, y - 4, "#555", 2);
      circ(x + 14, y + 8, 6, "#8a909e");
    } else if (t == 5 && i % 18 == 5) {
      g.fillStyle = "#5a3a26";
      for (j = 0; j < 3; j++) g.fillRect(x + j * 12, y - 8, 4, 16);
      g.fillRect(x - 2, y - 4, 30, 4);
    }
  }
  g = o;
}
