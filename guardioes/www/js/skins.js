var HC = "#e33 #4cf #fd6 #a4f #5d8 #f8b #eee #333 #f80 #36c".split(" "),
  CC = "#246 #a24 #285 #628 #b72 #178 #c36 #554 #47c #939".split(" ");
function skin(k, n) {
  if (typeof customSkinInfo === "function") {
    var sc = customSkinInfo(n);
    if (sc) return [sc.name, sc.accent, sc.glow, +(LK[k] ? LK[k][1] : 0), 5, parseInt(LK[k] ? LK[k][3] : "0", 16)];
  }
  if (typeof EXTRA_SKIN_MAP !== "undefined" && EXTRA_SKIN_MAP[n]) {
    var ex = EXTRA_SKIN_MAP[n];
    return [ex.name, ex.accent, ex.glow, +(LK[k] ? LK[k][1] : 0), 5, parseInt(LK[k] ? LK[k][3] : "0", 16)];
  }
  if (!(n > 100)) return SK[n];
  var of = +LK[k][1];
  if (n == 103)
    return [
      "Sentinela do Eclipse",
      "#abdcff",
      "#38245d",
      of === 3 ? 4 : 3,
      7,
      11,
    ];
  if (n == 101)
    return [
      "Traje de " +
        ["Viagem", "Gala", "Caçada", "Academia Arcana", "Festival"][k % 5],
      HC[(k + 3) % 10],
      CC[(k + 5) % 10],
      (of + 2) % 6,
      [2, 4, 6, 8, 1][k % 5],
      [1, 7, 2, 13, 9][(k + 2) % 5],
    ];
  return [
    "Ascensão " + ["Celestial", "Abissal", "Real", "Lunar", "Solar"][k % 5],
    ["#fff", "#d9f", "#fe9", "#bff", "#fb8"][k % 5],
    ["#e0a828", "#35104f", "#1c3fb0", "#5a6ad0", "#d04820"][k % 5],
    5,
    [1, 7, 5, 8, 1][k % 5],
    [10, 2, 7, 13, 9][k % 5],
  ];
}
function isSkinUnlocked(k, sid) {
  sid = Number(sid) || 0;
  if (sid === 0) return true;
  if (sid === 101) return typeof lv === "function" && lv(k) >= 2;
  if (sid === 102) return typeof lv === "function" && lv(k) >= 4;
  if (sid === 103) return typeof lv === "function" && lv(k) >= 6;
  // Owned in roulette / secret / grant map
  if (typeof own !== "undefined" && Array.isArray(own[k]) && own[k].indexOf(sid) >= 0) {
    return true;
  }
  // Extra secret skins strictly require skinUnlocks[sid]
  if (typeof EXTRA_SKIN_MAP !== "undefined" && EXTRA_SKIN_MAP[sid]) {
    if (EXTRA_SKIN_MAP[sid].heroId !== k) return false;
    return typeof isExtraSkinUnlocked === "function" && isExtraSkinUnlocked(sid);
  }
  // Secret roulette skins (201–203 etc.): strictly must be inside own[k]
  if (typeof SECRET_SKIN_LIST !== "undefined") {
    var sec = SECRET_SKIN_LIST.find(function (s) { return s.id === sid; });
    if (sec) return sec.heroId === k && typeof own !== "undefined" && (own[k] || []).indexOf(sid) >= 0;
  }
  // Standard main-catalog alternate skins (301–303 etc.) are owned by default only for their hero
  if (typeof ALT_SKIN_LIST !== "undefined") {
    var alt = ALT_SKIN_LIST.find(function (s) { return s.id === sid; });
    if (alt) return alt.heroId === k;
  }
  // Generic roulette skins (1–12): strictly must be in own[k]
  return false;
}

function getSkinLockReason(k, sid) {
  sid = Number(sid) || 0;
  if (isSkinUnlocked(k, sid)) return "";
  if (sid === 101) return "Alcance o Nível 2 com esta guardiã.";
  if (sid === 102) return "Alcance o Nível 4 com esta guardiã.";
  if (sid === 103) return "Alcance o Nível 6 com esta guardiã.";
  if (typeof EXTRA_SKIN_MAP !== "undefined" && EXTRA_SKIN_MAP[sid]) {
    return EXTRA_SKIN_MAP[sid].hint || "Complete o desafio secreto para desbloquear.";
  }
  if (typeof SECRET_SKIN_LIST !== "undefined") {
    var sec = SECRET_SKIN_LIST.find(function (s) { return s.id === sid; });
    if (sec) {
      if (sec.heroId !== k) return "Esta skin pertence a outra guardiã.";
      return "Skin secreta: obtenha na Roleta de Skins (0,5%).";
    }
  }
  if (sid >= 1 && sid <= 12) {
    return "Obtenha esta skin na Roleta de Skins.";
  }
  return "Desbloqueie esta skin antes de equipar.";
}

function getHeroSkinInfo(k, sid) {
  sid = Number(sid) || 0;
  var h = typeof H !== "undefined" ? H[k] : null;
  var equippedId = (typeof eqs !== "undefined" && Number(eqs[k])) || 0;
  var unlocked = isSkinUnlocked(k, sid);
  var state = equippedId === sid && unlocked ? "equipped" : (unlocked ? "unlocked" : "locked");
  var skArr = skin(k, sid);
  var name = sid === 0 ? "Original" : (skArr && skArr[0] ? skArr[0] : "Skin #" + sid);
  var accent = skArr && skArr[1] ? skArr[1] : (h ? h.hair : "#e8c468");
  var glow = skArr && skArr[2] ? skArr[2] : (h ? h.col : "#7b4dff");
  var src = "";
  var category = sid === 0 ? "Padrão" : (sid > 100 && sid < 104 ? "Ascensão" : "Coleção");
  var artStatus = "Estilo procedural";

  if (sid === 0) {
    src = (typeof PORTRAIT_ART !== "undefined" && PORTRAIT_ART[k]) || (typeof ART !== "undefined" && ART[k]) || "";
    artStatus = src ? "Arte V15" : "Estilo procedural";
  } else if (typeof customSkinInfo === "function" && customSkinInfo(sid)) {
    var ci = customSkinInfo(sid);
    src = (typeof SKIN_PORTRAIT_ART !== "undefined" && SKIN_PORTRAIT_ART[sid]) || ci.src || "";
    category = ci.category || category;
    artStatus = "Arte Exclusiva WebP";
  } else if (typeof EXTRA_SKIN_MAP !== "undefined" && EXTRA_SKIN_MAP[sid]) {
    var ex = EXTRA_SKIN_MAP[sid];
    src = (typeof SKIN_PORTRAIT_ART !== "undefined" && SKIN_PORTRAIT_ART[sid]) || ex.src || "";
    category = ex.category || "Secreta";
    artStatus = ex.artStatus || artStatus;
  }

  return {
    id: sid,
    heroId: k,
    name: name,
    accent: accent,
    glow: glow,
    src: src,
    category: category,
    artStatus: artStatus,
    unlocked: unlocked,
    equipped: state === "equipped",
    state: state,
    hint: unlocked ? "" : getSkinLockReason(k, sid),
  };
}

function getAllHeroSkins(k) {
  var ids = [0];
  var add = function (id) {
    id = Number(id);
    if (!Number.isFinite(id) || ids.indexOf(id) >= 0) return;
    ids.push(id);
  };
  // Always include milestone skins so locked state & requirements are visible
  add(101);
  add(102);
  add(103);
  // Owned skins for this hero
  if (typeof own !== "undefined" && Array.isArray(own[k])) {
    own[k].forEach(add);
  }
  // Alt skins (main catalog) belonging strictly to this hero
  if (typeof ALT_SKIN_LIST !== "undefined") {
    ALT_SKIN_LIST.forEach(function (s) {
      if (s.heroId === k) add(s.id);
    });
  }
  // Secret roulette skins belonging strictly to this hero
  if (typeof SECRET_SKIN_LIST !== "undefined") {
    SECRET_SKIN_LIST.forEach(function (s) {
      if (s.heroId === k) add(s.id);
    });
  }
  // Extra secret skins belonging strictly to this hero
  if (typeof EXTRA_SECRET_SKINS !== "undefined") {
    EXTRA_SECRET_SKINS.forEach(function (s) {
      if (s.heroId === k) add(s.id);
    });
  }
  return ids.map(function (sid) { return getHeroSkinInfo(k, sid); });
}

// Unlocked-only skin list (preserves compatibility with legacy callers)
function skinlist(k) {
  var ids = [0];
  if (typeof lv === "function" && lv(k) >= 2) ids.push(101);
  if (typeof lv === "function" && lv(k) >= 4) ids.push(102);
  if (typeof lv === "function" && lv(k) >= 6) ids.push(103);
  if (typeof own !== "undefined" && Array.isArray(own[k])) {
    own[k].forEach(function (sid) {
      if (ids.indexOf(sid) < 0 && isSkinUnlocked(k, sid)) ids.push(sid);
    });
  }
  if (typeof ALT_SKIN_LIST !== "undefined") {
    ALT_SKIN_LIST.forEach(function (s) {
      if (s.heroId === k && ids.indexOf(s.id) < 0 && isSkinUnlocked(k, s.id)) ids.push(s.id);
    });
  }
  return ids;
}

// Strict authoritative equip function: NEVER persists a locked or foreign skin!
function equipSkin(k, sid) {
  sid = Number(sid) || 0;
  if (typeof H === "undefined" || !H[k]) {
    return { ok: false, reason: "Guardiã inválida." };
  }
  if (!isSkinUnlocked(k, sid)) {
    var reason = getSkinLockReason(k, sid) || "Você precisa desbloquear esta skin primeiro.";
    return { ok: false, reason: reason, locked: true };
  }
  eqs[k] = sid;
  keep("eqs", eqs);
  if (typeof save === "function") save();
  if (typeof clearHeroSprCache === "function") clearHeroSprCache(k);
  if (typeof Pira3D !== "undefined" && Pira3D && typeof Pira3D.setHero === "function" && typeof _g3Hero !== "undefined" && _g3Hero === k) {
    try {
      var info = typeof getHeroInfoFor3D === "function" ? getHeroInfoFor3D(k, sid) : k;
      Pira3D.setHero(info);
    } catch (e) {}
  }
  return { ok: true, skinId: sid, name: sid === 0 ? "Original" : (skin(k, sid) ? skin(k, sid)[0] : "Skin") };
}

window.isSkinUnlocked = isSkinUnlocked;
window.getSkinLockReason = getSkinLockReason;
window.getHeroSkinInfo = getHeroSkinInfo;
window.getAllHeroSkins = getAllHeroSkins;
window.equipSkin = equipSkin;
