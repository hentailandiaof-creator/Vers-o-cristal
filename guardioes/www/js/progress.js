// Guardiões do Cristal — Pira V10: Progressão Unificada, Fonte Única de Atributos & Reações
var xp = load("xp", {}),
  mis = load("mis", { k: 0, b: 0, w: 0, r: 0, got: {} }),
  playerXp = load("playerXp", 0);

function lv(k) {
  return Math.min(20, 1 + Math.floor(Math.sqrt((xp[k] || 0) / 40)));
}

function getPlayerLevel() {
  return {
    lv: Math.min(120, 1 + Math.floor(Math.sqrt((playerXp || 0) / 80))),
    xp: playerXp || 0,
    pct: Math.min(100, Math.round(((Math.sqrt((playerXp || 0) / 80)) % 1) * 100)),
  };
}

function addPlayerXp(amount) {
  playerXp = (playerXp || 0) + amount;
  keep("playerXp", playerXp);
}

// FONTE ÚNICA DE ATRIBUTOS (Bug 4 Fix): usada por Galeria 3D, Enciclopédia, #p e Combate!
function getHeroCombatStats(k, stageLv, fusionMult) {
  var a = typeof H !== "undefined" ? H[k] : null;
  if (!a) return { dmg: 1, range: 80, cd: 1, crit: 0, ultMult: 1, goldMult: 1, armorPen: 0, bossDmg: 0, spAdd: 0 };
  var l = Math.max(1, stageLv || 1);
  var ml = meta[k] || 1;
  var rB = typeof getRaceBonus === "function" ? getRaceBonus(k) : { dmg: 0, bossDmg: 0, cd: 0, range: 0, crit: 0, ult: 0, gold: 0, armorPen: 0 };
  var eB = typeof getEvoBonus === "function" ? getEvoBonus(k) : { dmg: 0, range: 0, cd: 0, ult: 0, spAdd: 0 };
  var eqDmg = typeof bonus === "function" ? bonus(k, 0) : 0;
  var eqSpd = typeof bonus === "function" ? bonus(k, 1) : 0;
  var eqRng = typeof bonus === "function" ? bonus(k, 2) : 0;
  var sg = typeof getShopGearBonus === "function" ? getShopGearBonus(k) : { dmg: 0, cd: 0, range: 0, crit: 0, ult: 0, gold: 0, bossDmg: 0, armorPen: 0 };
  var lvMult = 1 + 0.03 * (lv(k) - 1);
  var dmg =
    a.d *
    (1 + 0.7 * (l - 1)) *
    (1 + 0.08 * (ml - 1)) *
    (1 + eqDmg + rB.dmg + eB.dmg + sg.dmg) *
    lvMult *
    (fusionMult || 1);
  var range = Math.round(a.r * (1 + eqRng + rB.range + eB.range + sg.range));
  var cd = Math.max(0.14, a.cd / (1 + eqSpd + rB.cd + eB.cd + sg.cd));
  return {
    dmg: Math.round(dmg),
    rawDmg: dmg,
    range: range,
    cd: cd,
    crit: (rB.crit || 0) + (sg.crit || 0),
    ultMult: 1 + (rB.ult || 0) + (eB.ult || 0) + (sg.ult || 0),
    goldMult: 1 + (rB.gold || 0) + (sg.gold || 0),
    armorPen: (rB.armorPen || 0) + (sg.armorPen || 0),
    bossDmg: (rB.bossDmg || 0) + (sg.bossDmg || 0),
    spAdd: eB.spAdd || 0,
    hpLabel: a.divine ? "24.8K" : (a.ty === 0 ? "12.5K" : "8.4K"),
    defLabel: a.divine ? "2.4K" : (a.ty === 0 ? "1.1K" : "780"),
  };
}

function power(h) {
  if (!h || !H[h.k]) return 1;
  var t = H[h.k].ty,
    n = S && S.T ? S.T.filter(function (o) {
      return H[o.k] && H[o.k].ty == t && !o.clone;
    }).length : 0;
  return (1 + 0.03 * (lv(h.k) - 1)) * (n >= 3 ? 1.15 : 1);
}

function gain(e) {
  mis.k++;
  var k = e.owner != null ? e.owner : cur;
  if (e.boss) {
    mis.b++;
    cris += 25;
    addPlayerXp(45);
    if (typeof grantStageMaterials === "function") {
      grantStageMaterials(L, true, cfg.dif || 0);
    }
    if (typeof checkSecretSkinTriggers === "function") {
      var sm = checkSecretSkinTriggers("boss", mis.b);
      if (sm && S) S.F.push({ s: sm, x: e.x, y: e.y - 68, t: 2.2 });
    }
    if (mis.b >= 5 && H[38] && !found.Seluneia && S)
      S.say = { a: "Novo reforço", b: recruit(38), t: 5 };
    if (S) S.F.push({ s: "+25 Fragmentos", x: e.x, y: e.y - 40, t: 1.5 });
  } else {
    addPlayerXp(3);
  }
  if (k == null || !H[k]) return;
  // Suporte e Economia também ganham EXP automática passivamente em batalha (Bug 3 Fix)
  if (S && S.T) {
    S.T.filter(function (h) { return H[h.k] && H[h.k].ty >= 4 && !h.clone; }).forEach(function (h) {
      if (h.k !== k) xp[h.k] = (xp[h.k] || 0) + (e.boss ? 25 : 1);
    });
  }
  var o = lv(k);
  var espSynergy = typeof countRaceInField === "function" && countRaceInField("espiritual") >= 2 ? 1.15 : 1;
  xp[k] = (xp[k] || 0) + Math.round((e.boss ? 60 : 4) * espSynergy);
  if (typeof addRaceXp === "function" && typeof getHeroRaceId === "function") {
    addRaceXp(getHeroRaceId(k), e.boss ? 18 : 1);
  }
  if (lv(k) > o && S) {
    S.F.push({
      s: H[k].n + " subiu para Nv " + lv(k) + "!",
      x: e.x,
      y: e.y - 55,
      t: 1.6,
    });
  }
  if (mis.k % 8 === 0 || e.boss) {
    keep("xp", xp);
    keep("mis", mis);
    save();
  }
}

var baseHit = hit;
hit = function (e, d) {
  if (!e || e.hp <= 0) return;
  if (cur != null && !e.shield) {
    var el = cur % 5;
    if (e.mk != null && e.mk != el && e.mkt > S.t) {
      var p = [e.mk, el].sort().join("");
      var elemSyn = typeof countRaceInField === "function" && countRaceInField("elemental") >= 2 ? 1.55 : 1.4;
      d *= elemSyn;
      S.F.push({
        s:
          {
            "01": "Combustão!",
            "02": "Vapor!",
            12: "Florescer!",
            34: "Reação arcana!",
          }[p] || "Ressonância!",
        x: e.x,
        y: e.y - 38,
        t: 0.8,
      });
      burst(e.x, e.y, EC[el], 12);
      e.mk = null;
    } else {
      e.mk = el;
      e.mkt = S.t + 2;
    }
    // Bônus contra chefes e perfuração de armadura racial
    if (typeof getRaceBonus === "function") {
      var rb = getRaceBonus(cur);
      if (e.boss && rb.bossDmg) d *= 1 + rb.bossDmg;
      if (rb.armorPen) d += rb.armorPen;
    }
  }
  baseHit(e, d);
  if (e.raidBoss && typeof updateRaidBossPhase === "function") {
    updateRaidBossPhase(e);
  }
};

var MS = [
  ["Derrote 100 inimigos", "k", 100, 80],
  ["Derrote 500 inimigos", "k", 500, 250],
  ["Derrote 2000 inimigos", "k", 2000, 600],
  ["Derrote 5 chefes", "b", 5, 150],
  ["Vença 3 capítulos", "w", 3, 200],
  ["Gire a roleta 10 vezes", "r", 10, 100],
];
function missions() {
  page(
    "Missões",
    "💠 " + cris + " Fragmentos",
    MS.map(function (m, i) {
      var v = Math.min(mis[m[1]] || 0, m[2]),
        got = mis.got[i];
      return [
        (got ? "✔ " : "") + m[0] + " (" + v + "/" + m[2] + ") +" + m[3],
        function () {
          mis.got[i] = 1;
          cris += m[3];
          keep("mis", mis);
          save();
          missions();
        },
        got || v < m[2],
      ];
    }),
  );
}
function wiki() {
  page(
    "Enciclopédia",
    "<b>Raças, Divinos, Raids Offline e Evoluções</b> disponíveis no menu principal.",
    [],
  );
}

window.getHeroCombatStats = getHeroCombatStats;
window.getPlayerLevel = getPlayerLevel;
window.addPlayerXp = addPlayerXp;
