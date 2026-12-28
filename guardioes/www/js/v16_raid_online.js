// Guardiões do Cristal V16 — Cliente Real de Raid Online (WebSocket)
// Conecta ao servidor autoritativo (ws://<host>/ws/raid ou Termux remoto),
// gerencia salas, convites, pronto, combate cooperativo, reconexão e recompensas exclusivas.
(function () {
  var V16_RAID_EXCLUSIVE_SKINS = {
    901: { id: 901, heroId: 57, name: "Nyxara — Manto do Arconte", src: "art/v15/skins/skin_519.webp", bossName: "Arconte do Eclipse Profundo", desc: "Skin exclusiva conquistada ao derrotar o Arconte do Eclipse Profundo em Raid Online." },
    902: { id: 902, heroId: 41, name: "Ignis — Imperatriz Carmesim", src: "art/v15/skins/skin_506.webp", bossName: "Imperatriz da Tempestade Carmesim", desc: "Skin exclusiva conquistada ao derrotar a Imperatriz da Tempestade Carmesim em Raid Online." },
    903: { id: 903, heroId: 55, name: "Astraios — Guardião Prismático", src: "art/v15/skins/skin_527.webp", bossName: "Colosso Astral de Íria", desc: "Skin exclusiva conquistada ao derrotar o Colosso Astral de Íria em Raid Online." },
  };
  window.V16_RAID_EXCLUSIVE_SKINS = V16_RAID_EXCLUSIVE_SKINS;

  var DEFAULT_BOSSES = [
    { id: "eclipse_archon", name: "Arconte do Eclipse Profundo", title: "Soberana da Sexta Fenda", sprite: "art/v15/bosses/boss_eclipse_sovereign.webp", color: "#b86bff", baseHp: 18000 },
    { id: "crimson_empress", name: "Imperatriz da Tempestade Carmesim", title: "Soberana da Fornalha Alada", sprite: "art/v15/bosses/boss_crimson_titan.webp", color: "#ff5c42", baseHp: 22000 },
    { id: "astral_colossus", name: "Colosso Astral de Íria", title: "Guardião Primordial das Runas", sprite: "art/v15/bosses/boss_devourer.webp", color: "#6ad8ff", baseHp: 26000 },
  ];

  function loadInv() {
    try {
      return JSON.parse(localStorage.getItem("v16RaidRewards") || "") || { skins: {}, weapons: {}, frames: {}, titles: {}, emblems: {}, claims: {} };
    } catch (_) {
      return { skins: {}, weapons: {}, frames: {}, titles: {}, emblems: {}, claims: {} };
    }
  }
  function saveInv(inv) {
    try { localStorage.setItem("v16RaidRewards", JSON.stringify(inv)); } catch (_) {}
  }
  function hasRaidReward(kind, id) {
    var inv = loadInv();
    if (kind === "skin") return !!inv.skins[id];
    if (kind === "weapon") return !!inv.weapons[id];
    if (kind === "frame") return !!inv.frames[id];
    if (kind === "title") return !!inv.titles[id];
    if (kind === "emblem") return !!inv.emblems[id];
    return false;
  }
  window.hasRaidReward = hasRaidReward;
  window.getRaidRewardInventory = loadInv;

  function recordServerReward(rew) {
    if (!rew || !rew.claimId) return false;
    var inv = loadInv();
    if (inv.claims[rew.claimId]) return false; // anti-duplicação
    inv.claims[rew.claimId] = Date.now();
    if (rew.skin && rew.skin.id) inv.skins[rew.skin.id] = rew.skin;
    if (rew.weapon && rew.weapon.id) inv.weapons[rew.weapon.id] = rew.weapon;
    if (rew.frame && rew.frame.id) inv.frames[rew.frame.id] = rew.frame;
    if (rew.title && rew.title.id) inv.titles[rew.title.id] = rew.title;
    if (rew.emblem && rew.emblem.id) inv.emblems[rew.emblem.id] = rew.emblem;
    saveInv(inv);
    if (rew.fragments && typeof window.addFragments === "function") {
      window.addFragments(rew.fragments, "Raid Online: " + (rew.bossName || ""));
    }
    return true;
  }

  function defaultWsUrl() {
    var saved = localStorage.getItem("v16RaidServerUrl");
    if (saved) return saved;
    if (typeof location !== "undefined" && /^https?:$/i.test(location.protocol)) {
      var proto = location.protocol === "https:" ? "wss:" : "ws:";
      return proto + "//" + location.host + "/ws/raid";
    }
    return "ws://127.0.0.1:8080/ws/raid";
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  var state = {
    ws: null,
    connected: false,
    connecting: false,
    token: localStorage.getItem("v16RaidToken") || "",
    playerId: null,
    playerName: localStorage.getItem("v16RaidPlayerName") || "Guardiã",
    serverUrl: defaultWsUrl(),
    bosses: DEFAULT_BOSSES.slice(),
    selBossId: "eclipse_archon",
    maxPlayers: 4,
    room: null,
    logs: [],
    lastReward: null,
    statusMsg: "Desconectado",
    renderCb: null,
  };

  function pushLog(txt) {
    state.logs.push(txt);
    if (state.logs.length > 24) state.logs.shift();
  }

  function send(obj) {
    if (state.ws && state.ws.readyState === 1) {
      state.ws.send(JSON.stringify(obj));
      return true;
    }
    return false;
  }

  function notifyUi() {
    if (typeof state.renderCb === "function") state.renderCb();
  }

  function connect(urlOverride, onOpenCb) {
    if (urlOverride) {
      state.serverUrl = urlOverride.trim();
      localStorage.setItem("v16RaidServerUrl", state.serverUrl);
    }
    if (state.ws) {
      try { state.ws.close(); } catch (_) {}
      state.ws = null;
    }
    state.connecting = true;
    state.connected = false;
    state.statusMsg = "Conectando...";
    notifyUi();

    var ws;
    try {
      ws = new WebSocket(state.serverUrl);
    } catch (err) {
      state.connecting = false;
      state.statusMsg = "Endereço inválido";
      notifyUi();
      return;
    }
    state.ws = ws;

    ws.onopen = function () {
      state.connected = true;
      state.connecting = false;
      state.statusMsg = "Conectado";
      send({ type: "auth:hello", token: state.token, name: state.playerName });
      if (typeof onOpenCb === "function") onOpenCb();
      notifyUi();
    };

    ws.onmessage = function (ev) {
      var msg;
      try { msg = JSON.parse(ev.data); } catch (_) { return; }
      if (!msg || !msg.type) return;

      if (msg.type === "auth:ok") {
        state.token = msg.token || state.token;
        state.playerId = msg.playerId;
        state.playerName = msg.name || state.playerName;
        localStorage.setItem("v16RaidToken", state.token);
        if (Array.isArray(msg.bosses) && msg.bosses.length) state.bosses = msg.bosses;
        pushLog("Autenticado como " + state.playerName + ".");
        var prevCode = localStorage.getItem("v16RaidLastRoom");
        if (prevCode && state.room && state.room.code === prevCode) {
          send({ type: "room:reconnect", code: prevCode });
        }
      } else if (msg.type === "room:joined" || msg.type === "room:state" || msg.type === "combat:sync" || msg.type === "raid:started") {
        state.room = msg.room;
        if (state.room && state.room.code) localStorage.setItem("v16RaidLastRoom", state.room.code);
        if (msg.type === "raid:started") {
          state.lastReward = null;
          pushLog("Raid iniciada contra " + state.room.bossName + "!");
        }
      } else if (msg.type === "room:left") {
        state.room = null;
        localStorage.removeItem("v16RaidLastRoom");
        pushLog("Você saiu da sala.");
      } else if (msg.type === "combat:hit") {
        if (state.room) {
          state.room.bossHp = msg.bossHp;
          state.room.bossMaxHp = msg.bossMaxHp;
        }
        pushLog(msg.playerName + " usou " + msg.kind.toUpperCase() + " (-" + msg.damage + " HP)");
      } else if (msg.type === "boss:attack") {
        if (state.room) {
          state.room.bossHp = msg.bossHp;
          state.room.telegraph = msg.telegraph;
        }
        pushLog("CHEFE atacou a equipe (-" + msg.damage + " HP)!");
      } else if (msg.type === "raid:log") {
        pushLog(msg.text);
      } else if (msg.type === "raid:reward") {
        var added = recordServerReward(msg.reward);
        state.lastReward = msg.reward;
        pushLog(added ? ("Recompensa exclusiva validada: " + (msg.reward.skin ? msg.reward.skin.name : "Loot de Raid")) : "Recompensa já resgatada (anti-duplicação).");
        if (typeof piraToast === "function" && added) {
          piraToast("✦ Recompensa Exclusiva de Raid recebida!");
        }
      } else if (msg.type === "error") {
        pushLog("⚠ " + msg.message);
        if (typeof piraToast === "function") piraToast(msg.message);
      }
      notifyUi();
    };

    ws.onclose = function () {
      state.connected = false;
      state.connecting = false;
      state.statusMsg = "Desconectado";
      notifyUi();
    };
    ws.onerror = function () {
      state.connected = false;
      state.connecting = false;
      state.statusMsg = "Falha de conexão";
      notifyUi();
    };
  }

  function openRaidOnlineHub(backCb) {
    if (typeof deactivate3DStage === "function") deactivate3DStage();
    if (typeof setMusicTheme === "function") setMusicTheme("raid");
    var mEl = document.getElementById("m");
    if (!mEl) return;
    if (typeof setScreenClass === "function") setScreenClass("pira-hub v16-raid-screen");
    else { mEl.style.display = "block"; mEl.className = "pira-hub v16-raid-screen"; }

    function render() {
      if (!document.body.contains(mEl)) return;
      var rm = state.room;
      var me = rm ? rm.players.find(function (p) { return p.id === state.playerId; }) : null;
      var isHost = rm && rm.hostId === state.playerId;
      var readyCount = rm ? rm.players.filter(function (p) { return p.connected && p.ready; }).length : 0;
      var connCount = rm ? rm.players.filter(function (p) { return p.connected; }).length : 0;
      var canStart = !!(rm && rm.state === "lobby" && isHost && connCount >= 2 && readyCount === connCount);

      var bossListHtml = state.bosses.map(function (b) {
        return (
          '<button type="button" class="v16-raid-boss-card ' + (state.selBossId === b.id ? "on" : "") + '" data-bid="' + b.id + '" style="--rbcol:' + b.color + '">' +
            '<img src="' + b.sprite + '" alt="' + esc(b.name) + '">' +
            '<div><b>' + esc(b.name) + '</b><small>' + esc(b.title) + ' · ' + b.baseHp.toLocaleString() + ' HP</small></div>' +
          '</button>'
        );
      }).join("");

      var rightHtml = "";
      if (!rm) {
        rightHtml =
          '<h3>Salas de Raid Online (Mín. 2 Jogadores Reais)</h3>' +
          '<p style="font-size:12px;color:#d6caf2;margin:0">Conecte dois ou mais celulares ao servidor Termux/Node.js. Não existem bots simulando jogadores.</p>' +
          '<div class="v16-raid-row">' +
            '<input id="ro-name" class="v16-raid-input" placeholder="Seu apelido" value="' + esc(state.playerName) + '" style="max-width:170px">' +
            '<select id="ro-max" class="v16-raid-input" style="max-width:120px">' +
              [2, 3, 4, 5, 6].map(function (n) { return '<option value="' + n + '"' + (state.maxPlayers === n ? " selected" : "") + '>Máx ' + n + ' jog.</option>'; }).join("") +
            '</select>' +
          '</div>' +
          '<div class="v16-raid-row">' +
            '<button type="button" class="v15-btn-gold" id="ro-create">✦ Criar Sala (Chefe Selecionado)</button>' +
          '</div>' +
          '<hr style="border-color:rgba(255,255,255,0.12);width:100%">' +
          '<div class="v16-raid-row">' +
            '<input id="ro-code" class="v16-raid-input" placeholder="Código de convite (ex: A7K9P2)" style="max-width:210px;text-transform:uppercase">' +
            '<button type="button" class="pira-btn-primary" id="ro-join">Entrar por Código</button>' +
          '</div>' +
          '<div class="v16-raid-log">' + state.logs.slice(-6).map(esc).join("<br>") + '</div>';
      } else {
        var hpPct = rm.bossMaxHp > 0 ? Math.max(0, Math.min(100, (rm.bossHp / rm.bossMaxHp) * 100)) : 0;
        var playersHtml = rm.players.map(function (p) {
          return (
            '<div class="v16-player-row">' +
              '<span><i class="dot ' + (p.connected ? "" : "off") + '"></i><b>' + esc(p.name) + '</b>' + (p.isHost ? " ★" : "") + '</span>' +
              '<span>' + (rm.state === "active" ? ('♥ ' + p.hp + ' · ' + p.damageDealt + ' dmg') : (p.ready ? "✓ Pronto" : "Aguardando")) + '</span>' +
            '</div>'
          );
        }).join("");

        rightHtml =
          '<div class="v16-boss-arena" style="--rbcol:' + rm.bossColor + '">' +
            '<div style="width:100%;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">' +
              '<span class="v16-status-pill">Sala: <b style="color:#ffd86b;letter-spacing:1px">' + esc(rm.code) + '</b></span>' +
              '<span class="v16-status-pill">Jogadores: ' + connCount + '/' + rm.maxPlayers + '</span>' +
              '<button type="button" class="pira-chip-btn" id="ro-leave">Sair da Sala</button>' +
            '</div>' +
            '<h3 style="font-size:17px">' + esc(rm.bossName) + ' · Fase ' + rm.phase + '</h3>' +
            '<div class="v16-hp-bar"><div class="v16-hp-fill" style="width:' + hpPct.toFixed(1) + '%"></div><div class="v16-hp-txt">' + rm.bossHp.toLocaleString() + ' / ' + rm.bossMaxHp.toLocaleString() + ' HP</div></div>' +
            '<div class="v16-telegraph">' + esc(rm.telegraph) + '</div>' +
            '<img class="v16-boss-live-img" src="' + rm.bossSprite + '" alt="' + esc(rm.bossName) + '">' +
            (rm.state === "lobby"
              ? '<div class="v16-raid-row" style="justify-content:center">' +
                  '<button type="button" class="pira-chip-btn ' + (me && me.ready ? "on" : "") + '" id="ro-ready">' + (me && me.ready ? "✓ Estou Pronto" : "Marcar Pronto") + '</button>' +
                  (isHost ? '<button type="button" class="v15-btn-gold" id="ro-start" ' + (canStart ? "" : "disabled") + '>Iniciar Raid (' + readyCount + '/2+)</button>' : '<span class="v16-status-pill">Aguardando líder iniciar...</span>') +
                '</div>'
              : (rm.state === "active"
                  ? '<div class="v16-raid-actions">' +
                      '<button type="button" class="v15-btn-ghost" id="ro-atk">⚔ Ataque</button>' +
                      '<button type="button" class="pira-btn-primary" id="ro-spec">✦ Especial</button>' +
                      '<button type="button" class="v15-btn-gold" id="ro-ult">★ Suprema</button>' +
                    '</div>'
                  : '<div class="v16-telegraph" style="border-color:#ffd86b;background:rgba(44,24,78,0.8)">' +
                      (rm.result === "victory" ? "VITÓRIA! Recompensas exclusivas validadas pelo servidor." : "DERROTA — tente novamente com sua equipe!") +
                    '</div>')) +
            '<div style="width:100%;display:flex;flex-direction:column;gap:4px">' + playersHtml + '</div>' +
            (state.lastReward
              ? '<div class="v15-conc-summary" style="width:100%;margin:0"><b>Loot Exclusivo:</b> ' +
                  esc((state.lastReward.skin && state.lastReward.skin.name) || "") + ' · ' +
                  esc((state.lastReward.weapon && state.lastReward.weapon.name) || "") + ' · +' +
                  state.lastReward.fragments + ' Frag.</div>'
              : '') +
            '<div class="v16-raid-log">' + state.logs.slice(-6).map(esc).join("<br>") + '</div>' +
          '</div>';
      }

      mEl.innerHTML =
        '<div class="ph-header">' +
          '<button type="button" class="pira-back-btn" id="ro-back">←</button>' +
          '<div><h2>Raids Online (Co-op Real)</h2><small>Servidor Autoritativo WebSocket · 3 Chefes Exclusivos · Recompensas Únicas</small></div>' +
          '<span class="v16-status-pill" style="margin-left:auto"><i class="dot ' + (state.connected ? "" : "off") + '"></i>' + esc(state.statusMsg) + '</span>' +
        '</div>' +
        '<div class="v16-raid-wrap">' +
          '<section class="v16-raid-col">' +
            '<h3>Servidor (Termux / WebSocket)</h3>' +
            '<div class="v16-raid-row">' +
              '<input id="ro-url" class="v16-raid-input" value="' + esc(state.serverUrl) + '">' +
              '<button type="button" class="pira-chip-btn" id="ro-connect">' + (state.connected ? "Reconectar" : "Conectar") + '</button>' +
            '</div>' +
            '<h3>3 Chefes Exclusivos</h3>' +
            bossListHtml +
          '</section>' +
          '<section class="v16-raid-col">' + rightHtml + '</section>' +
        '</div>';

      mEl.querySelector("#ro-back").onclick = function () {
        state.renderCb = null;
        if (typeof backCb === "function") backCb();
        else if (typeof openRaidsHub === "function") openRaidsHub();
      };
      mEl.querySelector("#ro-connect").onclick = function () {
        var inp = mEl.querySelector("#ro-url");
        connect(inp ? inp.value : state.serverUrl);
      };
      mEl.querySelectorAll("[data-bid]").forEach(function (b) {
        b.onclick = function () { state.selBossId = b.dataset.bid; render(); };
      });
      var createBtn = mEl.querySelector("#ro-create");
      if (createBtn) createBtn.onclick = function () {
        var nm = mEl.querySelector("#ro-name");
        var mx = mEl.querySelector("#ro-max");
        if (nm && nm.value.trim()) {
          state.playerName = nm.value.trim().slice(0, 20);
          localStorage.setItem("v16RaidPlayerName", state.playerName);
        }
        if (mx) state.maxPlayers = Number(mx.value) || 4;
        var doCreate = function () {
          send({ type: "auth:hello", token: state.token, name: state.playerName });
          send({ type: "room:create", bossId: state.selBossId, maxPlayers: state.maxPlayers, heroId: (typeof favHero === "number" ? favHero : 2) });
        };
        if (state.connected) doCreate();
        else connect(mEl.querySelector("#ro-url").value, function () { setTimeout(doCreate, 150); });
      };
      var joinBtn = mEl.querySelector("#ro-join");
      if (joinBtn) joinBtn.onclick = function () {
        var nm = mEl.querySelector("#ro-name");
        if (nm && nm.value.trim()) {
          state.playerName = nm.value.trim().slice(0, 20);
          localStorage.setItem("v16RaidPlayerName", state.playerName);
        }
        var cd = (mEl.querySelector("#ro-code").value || "").trim().toUpperCase();
        if (!cd) { if (typeof piraToast === "function") piraToast("Informe o código da sala."); return; }
        var doJoin = function () {
          send({ type: "auth:hello", token: state.token, name: state.playerName });
          send({ type: "room:join", code: cd, heroId: (typeof favHero === "number" ? favHero : 2) });
        };
        if (state.connected) doJoin();
        else connect(mEl.querySelector("#ro-url").value, function () { setTimeout(doJoin, 150); });
      };
      var leaveBtn = mEl.querySelector("#ro-leave");
      if (leaveBtn) leaveBtn.onclick = function () { send({ type: "room:leave" }); };
      var readyBtn = mEl.querySelector("#ro-ready");
      if (readyBtn) readyBtn.onclick = function () { send({ type: "room:ready" }); };
      var startBtn = mEl.querySelector("#ro-start");
      if (startBtn) startBtn.onclick = function () { send({ type: "raid:start" }); };
      var atkBtn = mEl.querySelector("#ro-atk");
      if (atkBtn) atkBtn.onclick = function () { send({ type: "combat:attack" }); };
      var specBtn = mEl.querySelector("#ro-spec");
      if (specBtn) specBtn.onclick = function () { send({ type: "combat:special" }); };
      var ultBtn = mEl.querySelector("#ro-ult");
      if (ultBtn) ultBtn.onclick = function () { send({ type: "combat:ultimate" }); };
    }

    state.renderCb = render;
    render();
    if (!state.connected && !state.connecting) connect(state.serverUrl);
  }

  window.openRaidOnlineHub = openRaidOnlineHub;
  window.V16RaidOnlineClient = { connect: connect, send: send, getState: function () { return state; } };
})();
