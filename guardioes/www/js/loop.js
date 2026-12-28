// Guardiões do Cristal — Pira V10: Loop com 4 Níveis Gráficos & Flush Unificado de HUD (Zero Flicker!)
var last = 0;
function updateGear() {
  var show =
    !document.hidden &&
    M.style.display === "none" &&
    !!S &&
    !S.over;
  GB.classList.toggle("is-visible", show);
}
function loop(n) {
  if (document.hidden || M.style.display !== "none") {
    updateGear();
    last = n;
    setTimeout(function () { requestAnimationFrame(loop); }, 150);
    return;
  }
  // 4 níveis gráficos: Baixo(32ms ~30fps), Médio(22ms ~45fps), Alto(11ms ~60fps), Ultra(0ms ilimitado)
  var q = typeof quality === "function" ? quality() : 2;
  if (n - last < [32, 22, 11, 0][Math.min(3, Math.max(0, q))]) {
    requestAnimationFrame(loop);
    return;
  }
  var dt = Math.min(0.05, Math.max(0.001, (n - last) / 1000));
  last = n;
  var cfgOpen = typeof isCfgOpen === "function" && isCfgOpen();
  if (S && !S.over && !S.pause && !cfgOpen && M.style.display == "none") {
    for (var i = 0; i < (S.speed || 1); i++) {
      if (S.over) break;
      try {
        step(dt);
      } catch (err) {
        if (!window._stepErrLogged) { window._stepErrLogged = true; console.error("step error:", err); }
      }
      for (var fi = 0; fi < S.F.length; fi++) S.F[fi].t -= dt;
      S.F = S.F.filter(function (f) { return f && f.t > 0; });
      if (S.dyingE && S.dyingE.length) {
        for (var di = 0; di < S.dyingE.length; di++) S.dyingE[di].t -= dt;
        S.dyingE = S.dyingE.filter(function (d) { return d && d.t > 0; });
      }
    }
  }
  if (!document.hidden && M.style.display == "none" && S) {
    try {
      if (S._uiDirty) {
        S._uiDirty = false;
        ui();
      } else {
        cooldown();
      }
      draw();
      if (window.BattleVFX3D && window.BattleVFX3D.step) {
        window.BattleVFX3D.step(dt);
      }
      bossBar();
    } catch (err) {
      if (!window._drawErrLogged) { window._drawErrLogged = true; console.error("draw error:", err); }
    }
  }
  updateGear();
  requestAnimationFrame(loop);
}
