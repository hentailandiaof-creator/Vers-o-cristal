// Guardiões do Cristal V15 — Rebirth: Central de Notificações
// Exibe apenas eventos reais do jogo, com histórico persistente e leitura por item.

var v15Notifs = load("v15Notifs", { readIds: {}, log: [] });
if (!v15Notifs || typeof v15Notifs !== "object") v15Notifs = { readIds: {}, log: [] };
if (!v15Notifs.readIds || typeof v15Notifs.readIds !== "object") v15Notifs.readIds = {};
if (!Array.isArray(v15Notifs.log)) v15Notifs.log = [];

function pushV15Notif(entry) {
  if (!entry || !entry.id) return;
  if (v15Notifs.log.some(function (n) { return n.id === entry.id; })) return;
  v15Notifs.log.unshift({
    id: entry.id,
    cat: entry.cat || "Sistema",
    title: entry.title || "Aviso",
    body: entry.body || "",
    ts: entry.ts || Date.now(),
    action: entry.action || null,
  });
  v15Notifs.log = v15Notifs.log.slice(0, 60);
  keep("v15Notifs", v15Notifs);
}

function pushNotif(cat, title, body, action) {
  pushV15Notif({
    id: "n_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
    cat: cat || "Sistema",
    title: title || "Aviso",
    body: body || "",
    action: action || null,
  });
}

function buildLiveV15Notifications() {
  var list = [];
  // 1. Atualização V15 Rebirth
  list.push({
    id: "sys_v15_rebirth",
    cat: "Sistema",
    title: "V15 — Rebirth: Cinematic Fantasy",
    body: "Novo lobby da cidadela, artes completas para todas as 66 guardiãs, galeria corrigida e Arsenal dos Guardiões ativo.",
    ts: Date.parse("2026-12-28T00:00:00Z") || Date.now(),
    action: null,
  });

  // 2. Recompensa diária real
  if (typeof canClaimDaily === "function" && canClaimDaily()) {
    list.push({
      id: "rew_daily_" + new Date().toISOString().slice(0, 10),
      cat: "Recompensas",
      title: "Recompensa Diária Disponível",
      body: "Resgate seus Fragmentos de Cristal gratuitos no lobby.",
      ts: Date.now(),
      action: { label: "Resgatar", fn: function () { if (typeof openDailyReward === "function") openDailyReward(); } },
    });
  }

  // 3. Missões prontas para resgate
  if (typeof MS !== "undefined" && typeof mis !== "undefined") {
    MS.forEach(function (m, i) {
      var v = Math.min(mis[m[1]] || 0, m[2]);
      if (!mis.got[i] && v >= m[2]) {
        list.push({
          id: "rew_mis_" + i,
          cat: "Recompensas",
          title: "Missão Concluída: " + m[0],
          body: "Recompensa pronta: +" + m[3] + " Fragmentos.",
          ts: Date.now(),
          action: { label: "Ver Missões", fn: function () { if (typeof missions === "function") missions(); } },
        });
      }
    });
  }

  // 4. Marcos do Modo Infinito prontos para resgate
  if (typeof INF_MILESTONES !== "undefined" && typeof canClaimMilestone === "function") {
    INF_MILESTONES.forEach(function (ms) {
      if (canClaimMilestone(ms)) {
        list.push({
          id: "evt_inf_ms_" + ms.wave,
          cat: "Eventos",
          title: "Marco do Infinito Pronto: " + ms.label,
          body: "Resgate +" + (ms.cris || 0) + " Fragmentos e materiais do Modo Infinito.",
          ts: Date.now(),
          action: { label: "Abrir Infinito", fn: function () { if (typeof openInfiniteHub === "function") openInfiniteHub(); } },
        });
      }
    });
  }

  // 5. Histórico persistente (compras no Arsenal, desbloqueios, etc.)
  v15Notifs.log.forEach(function (n) {
    if (!list.some(function (x) { return x.id === n.id; })) {
      list.push(n);
    }
  });

  // Sort unread first, then newest
  return list.sort(function (a, b) {
    var ra = v15Notifs.readIds[a.id] ? 1 : 0;
    var rb = v15Notifs.readIds[b.id] ? 1 : 0;
    if (ra !== rb) return ra - rb;
    return (b.ts || 0) - (a.ts || 0);
  });
}

function getUnreadNotifCount() {
  var list = buildLiveV15Notifications();
  var c = 0;
  list.forEach(function (n) {
    if (!v15Notifs.readIds[n.id]) c++;
  });
  return c;
}

function markNotifRead(id) {
  if (!id) return;
  v15Notifs.readIds[id] = Date.now();
  keep("v15Notifs", v15Notifs);
}

function markAllNotifsRead() {
  buildLiveV15Notifications().forEach(function (n) {
    v15Notifs.readIds[n.id] = Date.now();
  });
  keep("v15Notifs", v15Notifs);
}

var _v15NotifCat = "Todas";
function openNotificationsHub() {
  if (typeof setScreenClass === "function") setScreenClass("v15-screen v15-notif-screen");
  else { M.className = "v15-screen v15-notif-screen"; M.style.display = "block"; M.innerHTML = ""; }

  var wrap = document.createElement("div");
  wrap.className = "v15-panel-shell";
  M.appendChild(wrap);

  function render() {
    var all = buildLiveV15Notifications();
    var unread = all.filter(function (n) { return !v15Notifs.readIds[n.id]; }).length;
    var shown = _v15NotifCat === "Todas" ? all : all.filter(function (n) { return n.cat === _v15NotifCat; });

    var catMap = {
      Todas: typeof bi === "function" ? bi("Todas", "All") : "Todas",
      Recompensas: typeof bi === "function" ? bi("Recompensas", "Rewards") : "Recompensas",
      Desbloqueios: typeof bi === "function" ? bi("Desbloqueios", "Unlocks") : "Desbloqueios",
      Eventos: typeof bi === "function" ? bi("Eventos", "Events") : "Eventos",
      Sistema: typeof bi === "function" ? bi("Sistema", "System") : "Sistema",
      Loja: typeof bi === "function" ? bi("Loja", "Shop") : "Loja",
      Skins: "Skins",
      Combate: typeof bi === "function" ? bi("Combate", "Combat") : "Combate",
    };
    wrap.innerHTML =
      '<div class="v15-sub-header">' +
        '<div class="v15-sub-title-wrap">' +
          '<button type="button" class="v15-back-btn" id="v15-ntf-back">← ' + (typeof t === "function" ? t("back") : "Lobby") + '</button>' +
          '<div><h2>' + (typeof t === "function" ? t("notifTitle") : "Central de Notificações") + '</h2><p>' + unread + ' ' + (typeof bi === "function" ? bi("não lida(s) · Histórico de eventos, recompensas e sistema", "unread · Event, reward, and system log") : "não lida(s) · Histórico de eventos, recompensas e sistema") + '</p></div>' +
        '</div>' +
        '<button type="button" class="v15-btn-ghost" id="v15-ntf-all"' + (unread === 0 ? " disabled" : "") + '>' + (typeof t === "function" ? t("notifMarkAll") : "Marcar todas como lidas") + '</button>' +
      '</div>' +
      '<div class="v15-filter-bar">' +
        ["Todas", "Recompensas", "Desbloqueios", "Eventos", "Combate", "Skins", "Sistema"].map(function (c) {
          return '<button type="button" class="v15-tab-btn ' + (_v15NotifCat === c ? "on" : "") + '" data-ncat="' + c + '">' + (catMap[c] || c) + '</button>';
        }).join("") +
      '</div>' +
      '<div class="v15-notif-list">' +
        (shown.length ? shown.map(function (n) {
          var isRead = !!v15Notifs.readIds[n.id];
          var dt = n.ts ? new Date(n.ts).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }) : "";
          return '<div class="v15-notif-card ' + (isRead ? "read" : "unread") + '" data-nid="' + n.id + '">' +
            '<div class="v15-notif-dot"></div>' +
            '<div class="v15-notif-body">' +
              '<div class="v15-notif-head"><span class="v15-notif-cat">' + n.cat + '</span><small>' + dt + '</small></div>' +
              '<h4>' + n.title + '</h4>' +
              '<p>' + n.body + '</p>' +
            '</div>' +
            '<div class="v15-notif-actions">' +
              (n.action ? '<button type="button" class="v15-btn-gold" data-nact="' + n.id + '">' + n.action.label + '</button>' : '') +
              (!isRead ? '<button type="button" class="v15-btn-ghost" data-nread="' + n.id + '">Marcar lida</button>' : '<span class="v15-read-tag">Lida</span>') +
            '</div>' +
          '</div>';
        }).join("") : '<div class="v15-empty-state">Nenhuma notificação nesta categoria.</div>') +
      '</div>';

    wrap.querySelector("#v15-ntf-back").onclick = function () { if (typeof home === "function") home(); };
    var allBtn = wrap.querySelector("#v15-ntf-all");
    if (allBtn) allBtn.onclick = function () { markAllNotifsRead(); render(); };
    wrap.querySelectorAll("[data-ncat]").forEach(function (b) {
      b.onclick = function () { _v15NotifCat = b.getAttribute("data-ncat"); render(); };
    });
    wrap.querySelectorAll("[data-nread]").forEach(function (b) {
      b.onclick = function () { markNotifRead(b.getAttribute("data-nread")); render(); };
    });
    wrap.querySelectorAll("[data-nact]").forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute("data-nact");
        markNotifRead(id);
        var foundN = all.find(function (x) { return x.id === id; });
        if (foundN && foundN.action && typeof foundN.action.fn === "function") foundN.action.fn();
      };
    });
  }

  render();
}

window.v15Notifs = v15Notifs;
window.pushV15Notif = pushV15Notif;
window.pushNotif = pushNotif;
window.buildLiveV15Notifications = buildLiveV15Notifications;
window.getUnreadNotifCount = getUnreadNotifCount;
window.markNotifRead = markNotifRead;
window.markAllNotifsRead = markAllNotifsRead;
window.openNotificationsHub = openNotificationsHub;
