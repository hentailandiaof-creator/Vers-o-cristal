function step(dt) {
  charge(dt);
  minions(dt);
  if (!S.q.length && !S.E.length && S.wave < W) {
    S.wait -= dt;
    if (S.wait <= 0) next();
  }
  S.t += dt;
  S.bless -= dt;
  S.sn -= dt;
  if (S.q.length && S.sn <= 0) {
    var q = S.q.shift();
    var ne = spawn(q[0], q[1]);
    if (q[2]) {
      ne.gild = 1;
      ne.gold = 300;
      ne.v = 100;
    }
    S.sn = 0.8;
  }
  S.T.forEach(function (h) {
    h.cd -= dt;
    h.sc -= dt;
    h.stun -= dt;
    var a = st(h);
    if (h.clone) {
      h.life -= dt;
      if (h.life <= 0) {
        S.T.splice(S.T.indexOf(h), 1);
        return;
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
    if (a.ty == 6) {
      if (h.cd <= 0) {
        hsfx(h.k, 0);
        h.cd = a.cd / (1 + bonus(h.k, 1));
        h.anim = S.t;
        h.q = 0;
        minion(
          h,
          a.d *
            (1 + 0.7 * (h.l - 1)) *
            (1 + 0.08 * ((meta[h.k] || 1) - 1)) *
            buff(h),
          0,
        );
      }
      return;
    }
    if (a.ty == 5) {
      if (h.cd <= 0) {
        hsfx(h.k, 0);
        h.cd = 3;
        S.gold += 6 + 3 * h.l;
        S.F.push({ s: "+" + (6 + 3 * h.l) + "🪙", x: h.x, y: h.y - 30, t: 1 });
        ui();
      }
      return;
    }
    if (a.ty == 4 || h.cd > 0 || h.stun > 0) return;
    var e = foes(h)[0];
    if (!e) return;
    cur = h.k;
    var ml = meta[h.k] || 1,
      d =
        a.d *
        (1 + 0.7 * (h.l - 1)) *
        (1 + 0.08 * (ml - 1)) *
        buff(h) *
        (h.fu || 1) *
        (1 + bonus(h.k, 0));
    h.n = (h.n || 0) + 1;
    h.q = Math.atan2(e.y - h.y, e.x - h.x);
    h.tx = e.x;
    h.ty = e.y;
    if (ml >= 3 && h.n % 4 == 0)
      foes(h)
        .slice(0, 3)
        .forEach(function (o) {
          hit(o, d);
          burst(o.x, o.y, "#fff", 6);
        });
    if (ml >= 6 || h.l >= 3) {
      var z = h.k % 3;
      if (z == 0) {
        e.dot = 3;
        e.dps = d * 0.5;
      } else if (z == 1) e.weak = 3;
      else e.slow = 2;
    }
    if (ml >= 9 && h.n % 8 == 0 && !e.boss) e.freeze = 1;
    h.cd = a.cd / (S.bless > 0 ? 2 : 1) / (1 + bonus(h.k, 1));
    hsfx(h.k, 0);
    h.anim = S.t;
    S.F.push({ h: h.k, a: a.ty, x: h.x, y: h.y, x2: e.x, y2: e.y, t: 0.2 });
    burst(e.x, e.y, a.col, a.ty == 2 ? 14 : 5);
    if (a.sp) {
      fx(e.x, e.y, a.sp, a.col);
      S.E.forEach(function (o) {
        if (near(o, e, a.sp)) hit(o, d);
      });
    } else hit(e, d);
    if (a.slow) e.slow = 1.5;
    trait(h, e, d);
    if (h.sh != null) shape(h, e, d);
  });
  S.E.slice().forEach(function (e) {
    if (e.hp <= 0) return;
    e.slow -= dt;
    e.weak -= dt;
    if (e.dot > 0) {
      e.dot -= dt;
      e.hp -= e.dps * dt;
    }
    e.freeze -= dt;
    e.t += dt;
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
    if (e.boss == 3) {
      e.shield = e.t % 7 > 5;
      if (e.t > 9) {
        e.t = 0;
        S.T.forEach(function (h) {
          if (near(h, e, 170)) h.stun = 2;
        });
      }
    }
    S.fast -= dt / S.E.length;
    S.frost -= dt / S.E.length;
    var v =
      e.freeze > 0
        ? 0
        : (S.fast > 0 ? 1.3 : 1) *
          (S.frost > 0 ? 0.6 : 1) *
          e.v *
          (e.slow > 0 ? 0.5 : 1) *
          dt;
    while (v > 0 && e.i < path.length) {
      var p = path[e.i],
        dx = p[0] - e.x,
        dy = p[1] - e.y,
        l = Math.hypot(dx, dy),
        s = Math.min(v, l);
      if (l) {
        e.x += (dx / l) * s;
        e.y += (dy / l) * s;
      }
      e.d += s;
      v -= s;
      if (s == l) e.i++;
    }
    if (e.i >= path.length) {
      e.gone = 1;
      var loss = e.boss ? 10 : 1,
        absorb = Math.min(loss, S.ward || 0);
      S.ward = (S.ward || 0) - absorb;
      S.hp -= loss - absorb;
      ui();
    }
  });
  var n = S.E.length,
    born = [];
  var survivors = S.E.filter(function (e) {
    if (e.hp <= 0) {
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
  if (n != S.E.length) ui();
  if (S.hp <= 0) {
    S.over = true;
    checkpoint();
    fanfare(0);
    pay();
    menu("Derrota", "O cristal se partiu na onda " + S.wave + ".", [
      [
        "Tentar de novo",
        function () {
          M.style.display = "none";
          reset();
        },
      ],
      ["Menu", home],
    ]);
  } else if (S.wave == W && !S.E.length && !S.q.length) {
    S.over = true;
    won = true;
    pay();
    fanfare(1);
    if (L === 10) {
      mis.w++;
      checkpoint();
      menu("Santuário salvo", sanctuaryReward(), [["Menu", home]]);
      return;
    }
    var df = cfg.dif || 0;
    for (var i = 0; i <= df; i++) loot(df);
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
    menu(
      "Vitória!",
      (novo && L < 3
        ? "Heroína secreta liberada: " +
          (H[17 + L] && L < 3 ? H[17 + L].n : "") +
          "!"
        : "Fase concluída. Você achou um equipamento!") + reward,
      [
        ["Ver personagens", album],
        ["Menu", home],
      ],
    );
  } else if (n && !S.E.length && !S.q.length) {
    S.gold += 30;
    ui();
  }
}
