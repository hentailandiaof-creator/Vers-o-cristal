// Guardiões do Cristal — Pira V10: Combate 2.5D Estável (Bug 1 & Bug 2 Fixes + Raças/Evoluções/Raids)
function step(dt) {
  if (!S || S.over) return;
  if (S.hitStop > 0) {
    S.hitStop -= dt;
    return;
  }
  charge(dt);
  minions(dt);
  if (!S.q.length && !S.E.length && S.wave < W) {
    S.wait -= dt;
    if (S.wait <= 0) next();
  }
  S.t += dt;
  S.bless -= dt;
  S.sn -= dt;
  if (cfg.autoUp) runAutoUpgrade(dt);
  if (S.q.length && S.sn <= 0) {
    var q = S.q.shift();
    if (q[0] === "raidBoss" && S.raid && typeof spawnRaidBoss === "function") {
      spawnRaidBoss(S.raid);
    } else {
      var ne = spawn(q[0], q[1]);
      if (q[2]) {
        ne.gild = 1;
        ne.gold = 300;
        ne.v = 100;
      }
    }
    S.sn = 0.8;
  }

  // Fix Bug 2: itera sobre snapshot S.T.slice() para evitar pular unidades quando clones expiram
  var towersNow = S.T.slice();
  for (var ti = 0; ti < towersNow.length; ti++) {
    var h = towersNow[ti];
    if (!h || !H[h.k]) continue;
    h.cd = (h.cd || 0) - dt;
    h.sc = (h.sc || 0) - dt;
    h.stun = (h.stun || 0) - dt;
    var a = st(h);
    if (!a) continue;

    if (h.clone) {
      h.life -= dt;
      if (h.life <= 0) {
        var ci = S.T.indexOf(h);
        if (ci >= 0) S.T.splice(ci, 1);
        continue;
      }
    } else if (h.k == 33) {
      h.cl = (h.cl == null ? 3 : h.cl) - dt;
      if (h.cl <= 0) {
        h.cl = 9;
        for (var i = -1; i < 2; i += 2) {
          S.T.push({
            x: h.x + i * 34,
            y: h.y + 8,
            k: 33,
            l: h.l,
            cd: 0,
            sc: 99,
            stun: 0,
            paid: 0,
            clone: 1,
            life: 7,
            fu: 0.45,
            sh: h.sh,
          });
          burst(h.x + i * 34, h.y, "#9ef", 14);
        }
      }
    }

    var stats = typeof getHeroCombatStats === "function" ? getHeroCombatStats(h.k, h.l, h.fu || 1) : null;
    var effCd = stats ? stats.cd : a.cd;
    var effDmg = (stats ? stats.rawDmg : a.d * (1 + 0.7 * (h.l - 1))) * buff(h);

    if (a.ty == 6) {
      if (h.cd <= 0 && h.stun <= 0) {
        hsfx(h.k, 0);
        h.cd = effCd;
        h.anim = S.t;
        h.q = 0;
        minion(h, effDmg, 0);
      }
      continue;
    }

    // Fix Bug 2: Economia (ty === 5) NUNCA chama ui() dentro do loop — marca S._uiDirty!
    if (a.ty == 5) {
      if (h.cd <= 0 && h.stun <= 0) {
        hsfx(h.k, 0);
        h.cd = 3 / (1 + (stats ? (stats.goldMult - 1) * 0.5 : 0));
        h.anim = S.t;
        var gGain = Math.round((6 + 3 * h.l) * (stats ? stats.goldMult : 1));
        S.gold += gGain;
        S.F.push({ s: "+" + gGain + " ouro", x: h.x, y: h.y - 30, t: 1 });
        S.F.push({ r: 28, col: "#ffd96b", x: h.x, y: h.y + 4, t: 0.4, dur: 0.4 });
        if (window.BattleVFX3D) {
          window.BattleVFX3D.spawnMagicCircle(h.x, h.y + 8, 36, "#ffd96b", 0.55);
          window.BattleVFX3D.spawnImpact(h.x, h.y - 6, h.k, "#ffd96b", 18, false);
        }
        burst(h.x, h.y - 6, "#ffe066", 6);
        S._uiDirty = true;
      }
      continue;
    }

    // Fix Bug 2: Suporte (ty === 4) fornece cura/escudo + brilho de bênção sem nunca travar o loop
    if (a.ty == 4) {
      if (h.cd <= 0 && h.stun <= 0 && S.E.length) {
        h.cd = 6;
        h.anim = S.t;
        var auraHeal = typeof getHeroEvoLevel === "function" && getHeroEvoLevel(h.k) >= 1 ? 1 : 0;
        if (auraHeal && S.hp < 20) S.hp = Math.min(20, S.hp + auraHeal);
        S.F.push({ r: a.r * 0.72, col: "#d69cff", x: h.x, y: h.y + 8, t: 0.55, dur: 0.55 });
        if (window.BattleVFX3D) {
          window.BattleVFX3D.spawnMagicCircle(h.x, h.y + 8, Math.min(82, a.r * 0.65), "#e6b8ff", 0.72);
        }
        burst(h.x, h.y, "#f0c8ff", 8);
      }
      continue;
    }

    if (h.cd > 0 || h.stun > 0) continue;
    var list = foes(h);
    var e = list[0];
    if (!e) continue;
    cur = h.k;
    var ml = meta[h.k] || 1;
    var d = effDmg;
    h.n = (h.n || 0) + 1;
    h.q = Math.atan2(e.y - h.y, e.x - h.x);
    h.tx = e.x;
    h.ty = e.y;

    // Bônus crítico racial
    var _wasCrit = false;
    if (stats && stats.crit && Math.random() < stats.crit) {
      d *= 1.8;
      _wasCrit = true;
      S.F.push({ s: "CRÍT!", x: e.x, y: e.y - 30, t: 0.6, big: 1 });
      if (typeof playUiSfx === "function") playUiSfx("crit");
    }
    if (ml >= 3 && h.n % 4 == 0) {
      list.slice(0, 3).forEach(function (o) {
        hit(o, d);
        burst(o.x, o.y, "#fff", 6);
      });
    }
    if (ml >= 6 || h.l >= 3) {
      var z = h.k % 3;
      if (z == 0) {
        e.dot = 3;
        e.dps = d * 0.5;
      } else if (z == 1) e.weak = 3;
      else e.slow = 2;
    }
    if (ml >= 9 && h.n % 8 == 0 && !e.boss) e.freeze = 1;

    h.cd = effCd / (S.bless > 0 ? 2 : 1);
    hsfx(h.k, 0);
    h.anim = S.t;
    var angAtk = Math.atan2(e.y - h.y, e.x - h.x);
    e._kx = (e._kx || 0) + Math.cos(angAtk) * (a.ty == 0 ? 6 : 3.5);
    e._ky = (e._ky || 0) + Math.sin(angAtk) * (a.ty == 0 ? 4 : 2.5);
    e._hitFx = 1;
    var qLv = typeof quality === "function" ? quality() : 2;
    var skId = (typeof eqs !== "undefined" && eqs[h.k]) || 0;
    var skInfo = skId && typeof customSkinInfo === "function" ? customSkinInfo(skId) : null;
    var atkFxStyle = (skInfo && skInfo.fxStyle) || a.fxStyle || "";
    S.F.push({
      h: h.k,
      a: a.ty,
      x: h.x,
      y: h.y,
      x2: e.x,
      y2: e.y,
      t: 0.24,
      dur: 0.24,
      fxStyle: atkFxStyle,
    });
    S.F.push({ r: a.sp ? (a.sp + (stats ? stats.spAdd : 0)) * 0.65 : 22, col: (skInfo && skInfo.accent) || a.col, x: e.x, y: e.y, t: 0.28, dur: 0.28 });
    burst(e.x, e.y, (skInfo && skInfo.accent) || a.col, a.ty == 2 ? 16 : 7);

    var fxCol = (skInfo && skInfo.accent) || a.col;
    var splashR = a.sp ? a.sp + (stats ? stats.spAdd : 0) : 0;
    if (window.BattleVFX3D) {
      var hLow = (a.n || "").toLowerCase();
      if (a.ty === 0) {
        window.BattleVFX3D.spawnSlash(e.x, e.y, angAtk, h.k, fxCol);
      } else if (hLow === "tempesta" || hLow === "aurora") {
        window.BattleVFX3D.spawnLightning(h.x, h.y - 16, e.x, e.y - 6, fxCol);
      } else {
        window.BattleVFX3D.spawnProjectile(h.x, h.y, e.x, e.y, h.k, fxCol);
      }
      if (splashR) {
        window.BattleVFX3D.spawnExplosion(e.x, e.y, Math.min(68, splashR * 0.68), h.k, fxCol);
      } else if (_wasCrit || (h.n % 2 === 1)) {
        window.BattleVFX3D.spawnImpact(e.x, e.y, h.k, fxCol, _wasCrit ? 30 : 18, _wasCrit);
      }
    }
    var canShake = cfg.shake !== 0;
    if (splashR) {
      fx(e.x, e.y, splashR, a.col);
      if (qLv > 0 && canShake) S.shake = Math.max(S.shake || 0, 0.08);
      S.E.forEach(function (o) {
        if (near(o, e, splashR)) hit(o, d);
      });
    } else {
      hit(e, d);
      if (a.ty == 0 && e.boss && qLv > 0 && canShake) S.shake = Math.max(S.shake || 0, 0.04);
    }
    if (a.ty == 2 && e.hp <= 0 && qLv > 0) S.hitStop = 0.025;
    if (a.slow) e.slow = 1.5;
    trait(h, e, d);
    if (h.sh != null) shape(h, e, d);
  }

  S.E.slice().forEach(function (e) {
    if (e.hp <= 0) return;
    e.slow = (e.slow || 0) - dt;
    e.weak = (e.weak || 0) - dt;
    if (e.dot > 0) {
      e.dot -= dt;
      e.hp -= (e.dps || 0) * dt;
    }
    e.freeze = (e.freeze || 0) - dt;
    e.t = (e.t || 0) + dt;
    if (L == 7 && !e.boss) e.hp = Math.min(e.max, e.hp + e.max * 0.02 * dt);
    if (e.k == 4)
      S.E.forEach(function (o) {
        if (o != e && !o.boss && near(o, e, 70))
          o.hp = Math.min(o.max, o.hp + (5 + S.wave) * dt);
      });
    if (e.k == 6) e.slow = e.freeze = 0;
    if (e.boss == 1) e.hp = Math.min(e.max, e.hp + 12 * dt);
    if (e.boss == 2 && e.t > 5) {
      e.t = 0;
      for (var i = 0; i < 2; i++) {
        var m = spawn(1);
        m.x = e.x - i * 20;
        m.y = e.y;
        m.i = e.i;
        m.d = e.d - i * 20;
      }
    }
    if (e.boss == 3 && !e.raidBoss) {
      e.shield = e.t % 7 > 5;
      if (e.t > 9) {
        e.t = 0;
        S.T.forEach(function (h) {
          if (near(h, e, 170)) {
            h.stun = 2;
            h._hurtFx = S.t;
          }
        });
      }
    }
    var cnt = Math.max(1, S.E.length);
    S.fast = (S.fast || 0) - dt / cnt;
    S.frost = (S.frost || 0) - dt / cnt;
    var v =
      e.freeze > 0
        ? 0
        : (S.fast > 0 ? 1.3 : 1) *
          (S.frost > 0 ? 0.6 : 1) *
          e.v *
          (e.slow > 0 ? 0.5 : 1) *
          dt;
    var pSteps = 0;
    while (v > 0 && e.i < path.length && pSteps++ < 24) {
      var p = path[e.i],
        dx = p[0] - e.x,
        dy = p[1] - e.y,
        l = Math.hypot(dx, dy);
      if (!Number.isFinite(l) || l < 1e-4) {
        e.i++;
        continue;
      }
      var s = Math.min(v, l);
      e.x += (dx / l) * s;
      e.y += (dy / l) * s;
      e.d += s;
      v -= s;
      if (l - s <= 1e-3) e.i++;
    }
    if (e.i >= path.length) {
      e.gone = 1;
      var loss = e.boss ? 10 : 1,
        absorb = Math.min(loss, S.ward || 0);
      S.ward = (S.ward || 0) - absorb;
      S.hp -= loss - absorb;
      if (loss > absorb) {
        S.T.forEach(function (h) { h._hurtFx = S.t; });
      }
      // Bug 1 Fix: nunca reconstrói o menu lateral em massa no hit — só marca sujo
      S._uiDirty = true;
    }
  });

  var n = S.E.length,
    born = [];
  var survivors = S.E.filter(function (e) {
    if (e.hp <= 0) {
      S.dyingE = S.dyingE || [];
      if (S.dyingE.length < 28) {
        S.dyingE.push({
          x: e.x,
          y: e.y,
          k: e.k || 0,
          boss: e.boss || 0,
          dir: Math.random() < 0.5 ? -1 : 1,
          dur: e.boss ? 0.95 : 0.42,
          t: e.boss ? 0.95 : 0.42,
        });
      }
      if (window.BattleVFX3D) {
        if (e.boss) window.BattleVFX3D.spawnExplosion(e.x, e.y, 82, 2, "#ffd96b");
        else window.BattleVFX3D.spawnImpact(e.x, e.y, 0, e.gild ? "#ffd96b" : "#c794ff", 24, !!e.gild);
      }
      if (e.boss) {
        S.F.push({ fallen: e.boss, x: e.x, y: e.y, t: 1.1 });
        fanfare(3);
      }
      S.gold += e.gold;
      gain(e);
      tone("die", 300, 80, 0.12, "square", 0.03);
      if (e.k == 5 && !e.boss)
        for (var i = 0; i < 2; i++) {
          var m = spawn(1);
          m.x = e.x - i * 14;
          m.y = e.y;
          m.i = e.i;
          m.d = e.d - i * 14;
          m.gold = 2;
          born.push(m);
        }
      return false;
    }
    return !e.gone;
  });
  S.E = survivors.concat(born);
  if (n != S.E.length) S._uiDirty = true;

  if (S.hp <= 0) {
    S.over = true;
    checkpoint();
    fanfare(0);
    pay();
    var defMsg = S.raid
      ? (typeof bi === "function" ? bi("O chefe " + S.raid.def.bossName + " rompeu o cristal na onda " + S.wave + ".", "Boss " + S.raid.def.bossName + " shattered the crystal on wave " + S.wave + ".") : ("O chefe " + S.raid.def.bossName + " rompeu o cristal na onda " + S.wave + "."))
      : (typeof bi === "function" ? bi("O cristal se partiu na onda " + S.wave + ".", "The crystal shattered on wave " + S.wave + ".") : ("O cristal se partiu na onda " + S.wave + "."));
    var defActions = [
      [
        typeof t === "function" ? t("retry") : "Tentar de novo",
        function () {
          if (S.raid) startRaid(S.raid.id, S.raid.diff);
          else {
            M.style.display = "none";
            reset();
          }
        },
      ],
      [typeof bi === "function" ? bi("Lobby", "Lobby") : "Menu", home],
    ];
    if (typeof showStageConclusion === "function" && !S.raid) {
      showStageConclusion(L, false, defMsg, defActions);
    } else {
      menu(S.raid ? "Raid Falhou" : (typeof t === "function" ? t("defeatTitle") : "Derrota"), defMsg, defActions);
    }
  } else if (S.wave == W && !S.E.length && !S.q.length) {
    S.over = true;
    won = true;
    pay();
    fanfare(1);

    // Vitória em RAID OFFLINE!
    if (S.raid && typeof completeRaidVictory === "function") {
      var rRes = completeRaidVictory();
      checkpoint();
      menu(
        "Raid Concluída!",
        "<b>" + S.raid.def.name + " · " + RAID_DIFFS[S.raid.diff].name + "</b><br>" + rRes.summary,
        [
          ["Raids Offline", function () { if (typeof openRaidsHub === "function") openRaidsHub(); else home(); }],
          ["Menu", home],
        ],
      );
      return;
    }

    if (L === 10) {
      mis.w++;
      checkpoint();
      menu("Santuário salvo", sanctuaryReward(), [["Menu", home]]);
      return;
    }
    var df = cfg.dif || 0;
    for (var i = 0; i <= df; i++) loot(df);
    if (typeof grantStageMaterials === "function") grantStageMaterials(L, false, df);
    if (Math.random() < df * 0.3) {
      var rs = roll(1, 4);
      give(rs[0], rs[1]);
    }
    [31, 32].forEach(function (k) {
      if (Math.random() < 0.06 + df * 0.08) found[H[k].n] = 1;
    });
    save();
    var novo = (L < 6 ? L : L - 1) + 1 > done;
    done = Math.max(done, (L < 6 ? L : L - 1) + 1);
    localStorage.setItem("fases", done);
    var reward = L === 2 && S.hp >= 15 ? recruit(39) : "";
    var vicSummary = (novo && L < 3
      ? (typeof bi === "function" ? bi("Heroína secreta liberada: ", "Secret heroine unlocked: ") : "Heroína secreta liberada: ") +
        (H[17 + L] && L < 3 ? H[17 + L].n : "") + "!"
      : (typeof bi === "function" ? bi("Fase concluída. Materiais e equipamento obtidos!", "Stage cleared. Materials and equipment earned!") : "Fase concluída. Materiais e equipamento obtidos!")) + reward;
    var nextOrder = [0, 1, 2, 3, 4, 5, 7, 8, 9, 11, 12, 13, 14];
    var curIdx = nextOrder.indexOf(L);
    var nextStageL = (curIdx >= 0 && curIdx < nextOrder.length - 1) ? nextOrder[curIdx + 1] : -1;
    var vicActions = [];
    if (nextStageL >= 0) {
      vicActions.push([
        typeof t === "function" ? t("continueCampaign") : "Próximo Capítulo",
        function () {
          if (typeof go === "function") go(nextStageL);
          else { L = nextStageL; reset(); }
        },
      ]);
    }
    vicActions.push([typeof t === "function" ? t("gallery") : "Galeria", function () { if (typeof openGallery3D === "function") openGallery3D(); else album(); }]);
    vicActions.push([typeof bi === "function" ? bi("Lobby", "Lobby") : "Menu", home]);
    if (typeof showStageConclusion === "function") {
      showStageConclusion(L, true, vicSummary, vicActions);
    } else {
      menu(typeof t === "function" ? t("victoryTitle") : "Vitória!", vicSummary, vicActions);
    }
  } else if (n && !S.E.length && !S.q.length) {
    var fairyGold = typeof countRaceInField === "function" && countRaceInField("fada") >= 2 ? 20 : 0;
    S.gold += 30 + fairyGold;
    if (typeof countRaceInField === "function" && countRaceInField("celestial") >= 2) {
      S.ward = (S.ward || 0) + 1;
    }
    keep("xp", xp);
    keep("mis", mis);
    S._uiDirty = true;
  }
}

// Auto Upgrade estratégico V12: seguro em Suporte/Farm, sem compras duplicadas, sem flicker/congelamento
function runAutoUpgrade(dt) {
  if (!S || S.pause || S.over || !S.T.length) return;
  S._autoUpCd = (S._autoUpCd || 0) - dt;
  if (S._autoUpCd > 0) return;

  var bestT = null;
  var bestCost = 0;
  var bestScore = -1;

  for (var i = 0; i < S.T.length; i++) {
    var h = S.T[i];
    if (!h || h.clone || !H[h.k]) continue;
    var a = H[h.k];
    var maxLv = a.max || 5;
    if (h.l >= maxLv) continue;
    var cost = Math.round(a.c * h.l * 0.9);
    if (S.gold < cost || cost <= 0) continue;

    var score = 0;
    if (a.ty === 5) {
      // Economia (Farm): alta prioridade nas primeiras ondas para acelerar o ouro
      score = (S.wave <= 8 ? 2.4 : 0.8) / cost;
    } else if (a.ty === 4) {
      // Suporte: prioridade moderada e segura (nunca quebra cálculo de DPS!)
      score = (S.T.length >= 2 ? 1.5 : 0.5) / cost;
    } else {
      // Unidades de combate: eficiência real de ganho de DPS por ouro gasto
      var curS = typeof getHeroCombatStats === "function" ? getHeroCombatStats(h.k, h.l, h.fu || 1) : { dmg: a.d * (1 + 0.7 * (h.l - 1)), cd: a.cd };
      var nxtS = typeof getHeroCombatStats === "function" ? getHeroCombatStats(h.k, h.l + 1, h.fu || 1) : { dmg: a.d * (1 + 0.7 * h.l), cd: a.cd };
      var gainDps = Math.max(1, (nxtS.dmg - curS.dmg) / Math.max(0.1, curS.cd));
      score = (gainDps * (a.sp ? 1.25 : 1.0)) / cost;
    }
    if (score > bestScore) {
      bestScore = score;
      bestT = h;
      bestCost = cost;
    }
  }

  if (!bestT) {
    S._autoUpCd = 0.35;
    return;
  }

  S.gold -= bestCost;
  bestT.paid = (bestT.paid || 0) + bestCost;
  bestT.l++;
  if (H[bestT.k].ty < 4) bestT.sh = Math.floor(Math.random() * 4);
  S._autoUpCd = 0.55;
  S._uiDirty = true;
  if (typeof P !== "undefined" && P && S.sel === bestT) P._selKey = "";
  S.F.push({ s: H[bestT.k].n + " Nv." + bestT.l, x: bestT.x, y: bestT.y - 40, t: 0.95 });
  S.F.push({ r: 34, col: "#ffd96b", x: bestT.x, y: bestT.y, t: 0.45, dur: 0.45 });
  burst(bestT.x, bestT.y - 6, "#ffd96b", 6);
  if (typeof sfx === "function") sfx(4);
}
