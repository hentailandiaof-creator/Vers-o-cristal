const keys =
  "meta cris best cfg fases own eqs bag eqp ore found xp hist mis pity pityRare pitySecret pityTotal inv eq talents secrets mats evo raceXp divFrags raidData favHero uiMode3d playerXp stamina dailyClaim skinUnlocks infData infMats fusionData arenaTheme lightPeriod v15Shop v15Notifs v15Fragments v15FragLog v15IntroSeen v15_lang".split(
    " ",
  );
function load(k, d) {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? d;
  } catch {
    return d;
  }
}
function keep(k, v) {
  localStorage.setItem(k, JSON.stringify(v));
}
function valid(k, v) {
  if (v == null) return false;
  if (["cris", "best", "fases", "ore", "pity", "pityRare", "pitySecret", "pityTotal", "favHero", "playerXp", "v15Fragments"].includes(k))
    return Number.isFinite(v) && v >= 0;
  if (["uiMode3d"].includes(k)) return typeof v === "boolean";
  if (["arenaTheme", "lightPeriod", "v15IntroSeen", "v15_lang"].includes(k)) return typeof v === "string";
  if (["bag", "hist", "inv", "v15FragLog"].includes(k)) return Array.isArray(v);
  if (k === "mis") return !!v.got;
  return typeof v === "object";
}
function recover() {
  const backups = [load("snapshot", {}), load("previous", {}), load("bkp", {})];
  for (const k of keys) {
    if (valid(k, load(k, null))) continue;
    localStorage.removeItem(k);
    for (const src of backups) {
      try {
        const v = JSON.parse(src[k]);
        if (valid(k, v)) {
          keep(k, v);
          break;
        }
      } catch {}
    }
  }
  keep("ver", 3);
}
function snapshot() {
  const data = {};
  for (const k of keys)
    if (valid(k, load(k, null))) data[k] = localStorage.getItem(k);
  const prev = load("snapshot", null);
  if (prev) keep("previous", prev);
  keep("snapshot", data);
}
recover();
