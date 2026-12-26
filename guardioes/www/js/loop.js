var last = 0;
function loop(n) {
  if (document.hidden || M.style.display !== "none") {
    GB.style.display = "none";
    last = n;
    setTimeout(() => requestAnimationFrame(loop), 150);
    return;
  }
  if (n - last < [32, 21, 0][quality()]) {
    requestAnimationFrame(loop);
    return;
  }
  var dt = Math.min(0.05, (n - last) / 1000);
  last = n;
  if (!S.over && !S.pause && M.style.display == "none") {
    for (var i = 0; i < S.speed; i++) {
      if (S.over) break;
      step(dt);
      S.F.forEach(function (f) {
        f.t -= dt;
      });
      S.F = S.F.filter(function (f) {
        return f.t > 0;
      });
    }
    var h = S.sel;
  }
  if (!document.hidden && M.style.display == "none") {
    cooldown();
    draw();
    bossBar();
  }
  var mv = M.style.display != "none";
  if (GB.style.display !== (mv ? "none" : "block"))
    GB.style.display = mv ? "none" : "block";
  requestAnimationFrame(loop);
}
