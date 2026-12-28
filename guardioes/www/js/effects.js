function vfx(f) {
  var k = 1.2 - f.t,
    i,
    q;
  g.save();
  g.globalAlpha = Math.min(1, f.t * 2);
  g.shadowBlur = 0;
  g.shadowColor = "transparent";
  if (f.fx >= 100) {
    proc(f);
    g.restore();
    return;
  }
  if (f.fx == 0)
    for (i = 0; i < 6; i++) {
      q = k * 14 + i;
      line(
        f.x,
        f.y,
        f.x + Math.cos(q) * 110,
        f.y + Math.sin(q) * 110,
        i % 2 ? "#fff" : f.c,
        7,
      );
    }
  else if (f.fx == 1)
    S.E.forEach(function (e) {
      line(f.x, f.y, e.x, e.y, "#fff", 2 + f.t * 5);
    });
  else if (f.fx == 2) {
    k = 2.4 - f.t;
    g.fillStyle = "rgba(90,20,0,.25)";
    g.fillRect(0, 0, 800, 450);
    for (i = 0; i < 22; i++) {
      var u = (k - i * 0.075) / 0.55,
        tx = ((i * 173) % 740) + 30,
        ty = ((i * 97) % 340) + 70;
      if (u < 0 || u > 1.7) continue;
      if (u < 1) {
        var mx = tx + (1 - u) * 220,
          my = ty - (1 - u) * 420,
          gr = g.createLinearGradient(mx, my, mx + 60, my - 115);
        gr.addColorStop(0, "#ffd34a");
        gr.addColorStop(0.4, "#f4500ecc");
        gr.addColorStop(1, "rgba(80,20,0,0)");
        g.strokeStyle = gr;
        g.lineCap = "round";
        g.lineWidth = 12 + (i % 3) * 4;
        g.beginPath();
        g.moveTo(mx, my);
        g.lineTo(mx + 60, my - 115);
        g.stroke();
        circ(mx, my, 7 + (i % 3) * 2, "#5a2a18");
        circ(mx - 2, my + 2, 3, "#ffb030");
      } else {
        q = u - 1;
        g.globalAlpha = 1 - q / 0.7;
        var rg = g.createRadialGradient(tx, ty, 2, tx, ty, 20 + q * 70);
        rg.addColorStop(0, "#fff6b0");
        rg.addColorStop(0.5, "#ff7a10aa");
        rg.addColorStop(1, "rgba(90,10,0,0)");
        g.fillStyle = rg;
        g.fillRect(tx - 70, ty - 70, 140, 140);
        for (var j = 0; j < 8; j++) {
          g.fillStyle = "#3a1a10";
          g.fillRect(
            tx + Math.cos(j * 0.8) * q * 80,
            ty + Math.sin(j * 0.8) * q * 50 - Math.sin(q * 4) * 30,
            5,
            5,
          );
        }
        g.globalAlpha = 1;
      }
    }
  } else if (f.fx == 3) {
    k = 2.4 - f.t;
    g.fillStyle = "rgba(190,215,240,.35)";
    g.fillRect(0, 0, 800, 450);
    for (i = 0; i < [80, 180, 320, 420][Math.min(3, Math.max(0, quality()))]; i++) {
      var z = 1 + (i % 3),
        xx = ((i * 83 + k * (260 + z * 140)) % 860) - 30,
        yy =
          ((i * 47 + k * (90 + z * 60) + Math.sin(k * 5 + i) * 14) % 470) - 10;
      line(xx, yy, xx - z * 5, yy - z * 2, z > 2 ? "#fff" : "#dfefff", z * 0.9);
    }
    for (i = 0; i < 6; i++) {
      g.fillStyle = "rgba(255,255,255,.16)";
      g.beginPath();
      g.ellipse(
        ((i * 190 + k * 330) % 1000) - 100,
        60 + i * 70,
        150,
        26,
        0.2,
        0,
        7,
      );
      g.fill();
    }
    var vg = g.createRadialGradient(400, 225, 180, 400, 225, 470);
    vg.addColorStop(0, "rgba(220,240,255,0)");
    vg.addColorStop(1, "rgba(220,240,255,.85)");
    g.fillStyle = vg;
    g.fillRect(0, 0, 800, 450);
  } else if (f.fx == 6) {
    for (i = 0; i < 3; i++) {
      g.strokeStyle = f.c;
      g.lineWidth = 4;
      g.beginPath();
      g.ellipse(f.x, f.y + 20, k * 90 + i * 25, k * 35 + i * 9, 0, 0, 7);
      g.stroke();
    }
  } else if (f.fx > 6) {
    k = 2.4 - f.t;
    g.fillStyle = "rgba(10,0,35,.35)";
    g.fillRect(0, 0, 800, 450);
    if (f.fx < 9)
      for (i = 0; i < 45; i++) {
        var u = (k - i * 0.035) / 0.4,
          tx = ((i * 173) % 760) + 20,
          ty = ((i * 89) % 370) + 60;
        if (u < 0 || u > 2) continue;
        var yy = ty - Math.max(0, 1 - u) * 380;
        g.globalAlpha = u > 1 ? 2 - u : 1;
        if (f.fx == 7) {
          line(tx, yy - 55, tx, yy, "#dff0ff", 7);
          line(tx, yy - 55, tx, yy - 8, "#8ac", 2);
          line(tx - 11, yy - 42, tx + 11, yy - 42, "#ffd05a", 5);
        } else {
          line(tx + 24, yy - 44, tx, yy, "#d8b070", 3);
          ribbon(tx, yy, -1, f.c);
          line(tx + 24, yy - 44, tx + 32, yy - 44, f.c, 4);
        }
        if (u > 1) {
          g.strokeStyle = f.c;
          g.lineWidth = 3;
          g.beginPath();
          g.ellipse(tx, ty, (u - 1) * 30, (u - 1) * 11, 0, 0, 7);
          g.stroke();
        }
        g.globalAlpha = 1;
      }
    else if (f.fx == 9) {
      var R0 = 20 + Math.min(k, 1) * 70;
      for (i = 0; i < 140; i++) {
        var q = i * 0.7 + k * 5,
          rr = ((((i * 37) % 300) - k * 190 + 900) % 300) + R0 * 0.6;
        line(
          400 + Math.cos(q) * rr,
          225 + Math.sin(q) * rr * 0.55,
          400 + Math.cos(q + 0.18) * (rr - 12),
          225 + Math.sin(q + 0.18) * (rr - 12) * 0.55,
          i % 3 ? "#b060f0" : "#fff",
          2.5,
        );
      }
      var rg = g.createRadialGradient(400, 225, 4, 400, 225, R0);
      rg.addColorStop(0, "#000");
      rg.addColorStop(0.7, "#100020");
      rg.addColorStop(1, "rgba(160,60,240,0)");
      g.fillStyle = rg;
      g.fillRect(300, 125, 200, 200);
    } else if (f.fx == 10)
      for (i = 0; i < 7; i++) {
        if (Math.sin(k * 14 + i * 2.3) < 0) continue;
        var px = ((i * 131 + Math.floor(k * 5) * 97) % 740) + 30,
          py = 0,
          end = 120 + ((i * 71) % 300);
        while (py < end) {
          var nx = px + (Math.random() - 0.5) * 46;
          line(px, py, nx, py + 28, "#8cf", 8);
          line(px, py, nx, py + 28, "#fff", 3);
          px = nx;
          py += 28;
        }
        circ(px, py, 14 + Math.random() * 8, "#dff");
      }
    else
      for (i = 0; i < 9; i++) {
        var cx = ((i * 97) % 720) + 40,
          cy = 90 + ((i * 113) % 320),
          u2 = Math.max(0, Math.min(1, (k - i * 0.1) * 3)),
          gd = g.createLinearGradient(cx - 24, 0, cx + 24, 0);
        gd.addColorStop(0, "rgba(255,230,120,0)");
        gd.addColorStop(0.5, "rgba(255,250,210,.9)");
        gd.addColorStop(1, "rgba(255,230,120,0)");
        g.fillStyle = gd;
        g.fillRect(cx - 24, 0, 48, cy * u2);
        g.strokeStyle = "#ffe66b";
        g.lineWidth = 3;
        g.beginPath();
        g.ellipse(cx, cy, 34 * u2, 12 * u2, 0, 0, 7);
        g.stroke();
        for (var j = 0; j < 4; j++) {
          var sx2 = cx + Math.sin(k * 4 + j * 2) * 20;
          var sy2 = cy - ((k * 90 + j * 40) % 160);
          g.fillStyle = "#fff6b0";
          g.beginPath();
          g.moveTo(sx2, sy2 - 7); g.lineTo(sx2 + 2.2, sy2 - 2.2); g.lineTo(sx2 + 7, sy2);
          g.lineTo(sx2 + 2.2, sy2 + 2.2); g.lineTo(sx2, sy2 + 7); g.lineTo(sx2 - 2.2, sy2 + 2.2);
          g.lineTo(sx2 - 7, sy2); g.lineTo(sx2 - 2.2, sy2 - 2.2);
          g.closePath();
          g.fill();
        }
      }
  } else
    for (i = 0; i < 14; i++) {
      q = i * 0.45 + k * 2;
      if (f.fx == 4)
        line(
          f.x,
          f.y,
          f.x + Math.cos(q) * k * 400,
          f.y + Math.sin(q) * k * 400,
          "#ffe66b",
          5,
        );
      else {
        var mx2 = f.x + Math.cos(q) * k * 120;
        var my2 = f.y + Math.sin(q) * k * 80 - 60 * Math.sin(k * 3);
        g.fillStyle = "#f2b830";
        g.strokeStyle = "#fff2a8";
        g.lineWidth = 2;
        g.beginPath();
        g.ellipse(mx2, my2, 7.5, 9, Math.sin(k * 8 + i) * 0.4, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.fillStyle = "#fff8d6";
        g.fillRect(mx2 - 1.5, my2 - 4, 2.5, 8);
      }
    }
  g.restore();
}
