const keys =
  "meta cris best cfg fases own eqs bag eqp ore found xp hist mis pity inv eq talents secrets".split(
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
  if (["cris", "best", "fases", "ore", "pity"].includes(k))
    return Number.isFinite(v) && v >= 0;
  if (["bag", "hist", "inv"].includes(k)) return Array.isArray(v);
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
