// Guardiões do Cristal V16 — Servidor Autoritativo de Raid Online (Node.js + WebSocket)
// Compatível com Termux (Android) e montável em Express via attachRaidWebSocket(httpServer).
// Regras de segurança:
//  - Mínimo de 2 jogadores REAIS conectados e prontos para iniciar (ZERO bots!).
//  - HP do chefe, fases, telegraphs, dano e recompensas validados 100% no servidor.
//  - Tokens de sessão em memória, validação de payload, rate limit e claim idempotente de recompensas.

const http = require("http");
const crypto = require("crypto");
const { WebSocketServer } = require("ws");
const { listRaidBosses, getRaidBoss } = require("./raid_defs");

const ROOM_CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const DISCONNECT_GRACE_MS = 30000;
const TICK_MS = 250;
const MAX_EVENTS_PER_SEC = 16;

function safeStr(v, maxLen = 24, fallback = "Guardiã") {
  const s = String(v == null ? "" : v).replace(/[^\p{L}\p{N}\s._-]/gu, "").trim().slice(0, maxLen);
  return s || fallback;
}

function generateRoomCode(rooms) {
  for (let i = 0; i < 40; i++) {
    let code = "";
    const bytes = crypto.randomBytes(6);
    for (let j = 0; j < 6; j++) code += ROOM_CODE_CHARS[bytes[j] % ROOM_CODE_CHARS.length];
    if (!rooms.has(code)) return code;
  }
  return crypto.randomBytes(3).toString("hex").toUpperCase();
}

function createToken() {
  return crypto.randomBytes(18).toString("hex");
}

function sendJson(ws, payload) {
  if (ws && ws.readyState === 1) {
    try {
      ws.send(JSON.stringify(payload));
    } catch (_) {}
  }
}

function createRaidManager() {
  const rooms = new Map();
  const sessions = new Map(); // token -> { playerId, name, roomCode, createdAt }
  const claimLedger = new Set(); // prevent duplicate reward claims

  function serializeRoom(room) {
    const boss = getRaidBoss(room.bossId);
    const players = Array.from(room.players.values()).map((p) => ({
      id: p.id,
      name: p.name,
      heroId: p.heroId,
      connected: p.connected,
      ready: p.ready,
      hp: p.hp,
      maxHp: p.maxHp,
      damageDealt: Math.round(p.damageDealt),
      isHost: p.id === room.hostId,
    }));
    const activePhaseObj = boss.phases.find((x) => x.phase === room.phase) || boss.phases[0];
    return {
      code: room.code,
      bossId: room.bossId,
      bossName: boss.name,
      bossTitle: boss.title,
      bossSprite: boss.sprite,
      bossColor: boss.color,
      state: room.state,
      maxPlayers: room.maxPlayers,
      minPlayers: Math.max(2, boss.minPlayers || 2),
      hostId: room.hostId,
      players,
      bossHp: Math.max(0, Math.round(room.bossHp)),
      bossMaxHp: Math.round(room.bossMaxHp),
      phase: room.phase,
      phaseName: activePhaseObj.name,
      telegraph: room.telegraph || activePhaseObj.telegraph,
      shieldActive: !!room.shieldActive,
      shieldHitsNeeded: room.shieldHitsNeeded || 0,
      startedAt: room.startedAt,
      endedAt: room.endedAt,
      result: room.result,
      serverTime: Date.now(),
    };
  }

  function broadcast(room, payload) {
    const str = JSON.stringify(payload);
    for (const p of room.players.values()) {
      if (p.ws && p.ws.readyState === 1) {
        try { p.ws.send(str); } catch (_) {}
      }
    }
  }

  function pushLog(room, text) {
    broadcast(room, { type: "raid:log", text, ts: Date.now() });
  }

  function removePlayerFromRoom(player) {
    if (!player || !player.roomCode) return;
    const room = rooms.get(player.roomCode);
    player.roomCode = null;
    if (!room) return;
    room.players.delete(player.id);
    if (room.players.size === 0) {
      if (room.timer) clearInterval(room.timer);
      rooms.delete(room.code);
      return;
    }
    if (room.hostId === player.id) {
      const next = Array.from(room.players.values()).find((p) => p.connected) || Array.from(room.players.values())[0];
      room.hostId = next ? next.id : null;
    }
    broadcast(room, { type: "room:state", room: serializeRoom(room) });
  }

  function finishRaid(room, victory) {
    if (room.state === "finished") return;
    room.state = "finished";
    room.endedAt = Date.now();
    room.result = victory ? "victory" : "defeat";
    if (room.timer) {
      clearInterval(room.timer);
      room.timer = null;
    }
    const boss = getRaidBoss(room.bossId);
    broadcast(room, { type: "room:state", room: serializeRoom(room) });

    if (victory) {
      for (const p of room.players.values()) {
        if (!p.connected && Date.now() - p.disconnectedAt > DISCONNECT_GRACE_MS) continue;
        const claimId = `${room.matchId}:${p.id}`;
        if (claimLedger.has(claimId)) continue;
        claimLedger.add(claimId);
        // Validação de contribuição real no servidor
        const contributed = p.damageDealt > 0;
        const reward = {
          claimId,
          matchId: room.matchId,
          bossId: boss.id,
          bossName: boss.name,
          skin: contributed ? boss.exclusiveRewards.skin : null,
          weapon: contributed ? boss.exclusiveRewards.weapon : null,
          frame: boss.exclusiveRewards.frame,
          title: boss.exclusiveRewards.title,
          emblem: boss.exclusiveRewards.emblem,
          materials: boss.exclusiveRewards.materials,
          fragments: contributed ? boss.exclusiveRewards.fragments : Math.floor(boss.exclusiveRewards.fragments * 0.4),
          signature: crypto.createHmac("sha256", "guardioes-v16-session-key").update(claimId + ":" + boss.id).digest("hex").slice(0, 16),
          issuedAt: Date.now(),
        };
        sendJson(p.ws, { type: "raid:reward", reward });
      }
      pushLog(room, `VITÓRIA! ${boss.name} foi derrotado em equipe! Recompensas validadas pelo servidor.`);
    } else {
      pushLog(room, `DERROTA! Todas as Guardiãs caíram diante de ${boss.name}.`);
    }
  }

  function startRaidTick(room) {
    if (room.timer) clearInterval(room.timer);
    const boss = getRaidBoss(room.bossId);
    room.lastBossAtk = Date.now();
    room.timer = setInterval(() => {
      if (room.state !== "active") return;
      const now = Date.now();

      // Remove jogadores desconectados após o tempo de reconexão
      for (const p of Array.from(room.players.values())) {
        if (!p.connected && p.disconnectedAt && now - p.disconnectedAt > DISCONNECT_GRACE_MS) {
          pushLog(room, `${p.name} excedeu o tempo de reconexão e saiu da sala.`);
          removePlayerFromRoom(p);
        }
      }
      if (!rooms.has(room.code) || room.state !== "active") return;

      // Ataque periódico do chefe
      if (now - room.lastBossAtk >= boss.attackIntervalMs) {
        room.lastBossAtk = now;
        const alive = Array.from(room.players.values()).filter((p) => p.hp > 0);
        if (!alive.length) {
          finishRaid(room, false);
          return;
        }
        const phaseMult = room.phase === 3 ? 1.45 : room.phase === 2 ? 1.2 : 1.0;
        const dmg = Math.round(boss.attackDamage * phaseMult);
        alive.forEach((p) => {
          p.hp = Math.max(0, p.hp - dmg);
        });
        broadcast(room, {
          type: "boss:attack",
          damage: dmg,
          phase: room.phase,
          telegraph: room.telegraph,
          bossHp: Math.max(0, Math.round(room.bossHp)),
        });
        if (Array.from(room.players.values()).every((p) => p.hp <= 0)) {
          finishRaid(room, false);
          return;
        }
      }

      broadcast(room, { type: "combat:sync", room: serializeRoom(room) });
    }, TICK_MS);
  }

  function applyPlayerAction(room, p, kind) {
    if (!room || room.state !== "active" || !p || p.hp <= 0) return;
    const now = Date.now();
    const cdMs = kind === "ultimate" ? 5000 : kind === "special" ? 2200 : 350;
    const key = kind === "ultimate" ? "lastUlt" : kind === "special" ? "lastSpec" : "lastAtk";
    if (now - (p[key] || 0) < cdMs) return;
    p[key] = now;

    const boss = getRaidBoss(room.bossId);
    let rawDmg = kind === "ultimate" ? 1950 : kind === "special" ? 820 : 280;

    // Mecânica cooperativa de Escudo na Fase 2
    if (room.shieldActive) {
      room.shieldContributors = room.shieldContributors || new Set();
      room.shieldContributors.add(p.id);
      room.shieldHitsNeeded = Math.max(0, room.shieldHitsNeeded - 1);
      if (room.shieldHitsNeeded <= 0 && room.shieldContributors.size >= Math.min(2, room.players.size)) {
        room.shieldActive = false;
        room.telegraph = "Escudo quebrado em cooperação! Dano aumentado!";
        pushLog(room, "Escudo cooperativo QUEBRADO pela equipe! Bônus de ruptura!");
      } else {
        rawDmg = Math.round(rawDmg * 0.45);
      }
    }

    // Dano calculado estritamente no servidor (cliente NÃO envia valor de dano!)
    p.damageDealt += rawDmg;
    room.bossHp = Math.max(0, room.bossHp - rawDmg);

    broadcast(room, {
      type: "combat:hit",
      playerId: p.id,
      playerName: p.name,
      kind,
      damage: rawDmg,
      bossHp: Math.round(room.bossHp),
      bossMaxHp: Math.round(room.bossMaxHp),
    });

    // Checa transição de fases
    const hpPct = room.bossHp / room.bossMaxHp;
    if (room.phase === 1 && hpPct <= 0.66) {
      room.phase = 2;
      const p2 = boss.phases[1];
      room.telegraph = p2.telegraph;
      room.shieldActive = true;
      room.shieldHitsNeeded = Math.max(2, room.players.size);
      room.shieldContributors = new Set();
      pushLog(room, `FASE 2 — ${p2.name}! ${p2.telegraph}`);
    } else if (room.phase === 2 && hpPct <= 0.33) {
      room.phase = 3;
      const p3 = boss.phases[2];
      room.telegraph = p3.telegraph;
      room.shieldActive = false;
      pushLog(room, `FASE 3 — ${p3.name}! ${p3.telegraph}`);
    }

    if (room.bossHp <= 0) {
      finishRaid(room, true);
    }
  }

  function handleMessage(ws, ctx, raw) {
    // Rate limit por socket
    const now = Date.now();
    if (!ctx.rateWindowStart || now - ctx.rateWindowStart > 1000) {
      ctx.rateWindowStart = now;
      ctx.rateCount = 0;
    }
    ctx.rateCount++;
    if (ctx.rateCount > MAX_EVENTS_PER_SEC) {
      return sendJson(ws, { type: "error", message: "Muitas ações por segundo." });
    }

    let msg;
    try {
      msg = JSON.parse(String(raw || "{}"));
    } catch (_) {
      return sendJson(ws, { type: "error", message: "JSON inválido." });
    }
    if (!msg || typeof msg.type !== "string") return;

    if (msg.type === "auth:hello") {
      const incomingToken = typeof msg.token === "string" ? msg.token : "";
      if (incomingToken && sessions.has(incomingToken)) {
        const s = sessions.get(incomingToken);
        ctx.token = incomingToken;
        ctx.playerId = s.playerId;
        ctx.name = safeStr(msg.name || s.name, 20);
        s.name = ctx.name;
      } else {
        ctx.token = createToken();
        ctx.playerId = "p_" + crypto.randomBytes(6).toString("hex");
        ctx.name = safeStr(msg.name, 20);
        sessions.set(ctx.token, { playerId: ctx.playerId, name: ctx.name, roomCode: null, createdAt: now });
      }
      sendJson(ws, {
        type: "auth:ok",
        token: ctx.token,
        playerId: ctx.playerId,
        name: ctx.name,
        bosses: listRaidBosses(),
      });
      return;
    }

    if (!ctx.playerId) {
      return sendJson(ws, { type: "error", message: "Envie auth:hello primeiro." });
    }

    if (msg.type === "room:create") {
      const boss = getRaidBoss(msg.bossId);
      const maxPlayers = Math.max(2, Math.min(6, Number(msg.maxPlayers) || 4));
      const code = generateRoomCode(rooms);
      const playerObj = {
        id: ctx.playerId,
        name: ctx.name,
        heroId: Math.max(0, Math.min(65, Number(msg.heroId) || 0)),
        ws,
        connected: true,
        ready: false,
        hp: 100,
        maxHp: 100,
        damageDealt: 0,
        roomCode: code,
      };
      if (ctx.roomCode) {
        const oldRoom = rooms.get(ctx.roomCode);
        if (oldRoom && oldRoom.players.has(ctx.playerId)) removePlayerFromRoom(oldRoom.players.get(ctx.playerId));
      }
      const room = {
        code,
        matchId: "m_" + crypto.randomBytes(8).toString("hex"),
        bossId: boss.id,
        state: "lobby",
        maxPlayers,
        hostId: ctx.playerId,
        players: new Map([[ctx.playerId, playerObj]]),
        bossHp: boss.baseHp,
        bossMaxHp: boss.baseHp,
        phase: 1,
        telegraph: boss.phases[0].telegraph,
        shieldActive: false,
        shieldHitsNeeded: 0,
        startedAt: null,
        endedAt: null,
        result: null,
        timer: null,
      };
      rooms.set(code, room);
      ctx.roomCode = code;
      const sess = sessions.get(ctx.token);
      if (sess) sess.roomCode = code;
      sendJson(ws, { type: "room:joined", room: serializeRoom(room) });
      return;
    }

    if (msg.type === "room:join") {
      const code = String(msg.code || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
      const room = rooms.get(code);
      if (!room) return sendJson(ws, { type: "error", message: "Sala não encontrada: " + code });
      if (room.state !== "lobby" && !room.players.has(ctx.playerId)) {
        return sendJson(ws, { type: "error", message: "Esta Raid já está em andamento." });
      }
      if (!room.players.has(ctx.playerId) && room.players.size >= room.maxPlayers) {
        return sendJson(ws, { type: "error", message: "Sala cheia." });
      }
      let playerObj = room.players.get(ctx.playerId);
      if (playerObj) {
        playerObj.ws = ws;
        playerObj.connected = true;
        playerObj.disconnectedAt = null;
        playerObj.name = ctx.name;
      } else {
        playerObj = {
          id: ctx.playerId,
          name: ctx.name,
          heroId: Math.max(0, Math.min(65, Number(msg.heroId) || 0)),
          ws,
          connected: true,
          ready: false,
          hp: 100,
          maxHp: 100,
          damageDealt: 0,
          roomCode: code,
        };
        room.players.set(ctx.playerId, playerObj);
      }
      ctx.roomCode = code;
      const sess = sessions.get(ctx.token);
      if (sess) sess.roomCode = code;
      sendJson(ws, { type: "room:joined", room: serializeRoom(room) });
      broadcast(room, { type: "room:state", room: serializeRoom(room) });
      pushLog(room, `${ctx.name} entrou na sala ${code}.`);
      return;
    }

    if (msg.type === "room:reconnect") {
      const sess = sessions.get(ctx.token);
      const code = String(msg.code || (sess && sess.roomCode) || "").toUpperCase();
      const room = rooms.get(code);
      if (!room || !room.players.has(ctx.playerId)) {
        return sendJson(ws, { type: "error", message: "Não foi possível reconectar à sala." });
      }
      const p = room.players.get(ctx.playerId);
      p.ws = ws;
      p.connected = true;
      p.disconnectedAt = null;
      ctx.roomCode = code;
      sendJson(ws, { type: "room:joined", room: serializeRoom(room), reconnected: true });
      broadcast(room, { type: "room:state", room: serializeRoom(room) });
      pushLog(room, `${p.name} reconectou-se à Raid!`);
      return;
    }

    const room = ctx.roomCode ? rooms.get(ctx.roomCode) : null;
    const me = room ? room.players.get(ctx.playerId) : null;
    if (!room || !me) return sendJson(ws, { type: "error", message: "Você não está em nenhuma sala." });

    if (msg.type === "room:ready") {
      me.ready = msg.ready !== undefined ? !!msg.ready : !me.ready;
      broadcast(room, { type: "room:state", room: serializeRoom(room) });
      return;
    }

    if (msg.type === "room:leave") {
      removePlayerFromRoom(me);
      ctx.roomCode = null;
      const sess = sessions.get(ctx.token);
      if (sess) sess.roomCode = null;
      sendJson(ws, { type: "room:left" });
      return;
    }

    if (msg.type === "raid:start") {
      if (room.hostId !== ctx.playerId) {
        return sendJson(ws, { type: "error", message: "Apenas o líder da sala pode iniciar a Raid." });
      }
      if (room.state !== "lobby") return;
      const connectedPlayers = Array.from(room.players.values()).filter((p) => p.connected);
      // REGRA OBRIGATÓRIA: Mínimo de 2 jogadores REAIS conectados e prontos. ZERO bots!
      if (connectedPlayers.length < 2) {
        return sendJson(ws, {
          type: "error",
          code: "NEED_MIN_PLAYERS",
          message: "É obrigatório ter pelo menos 2 jogadores reais conectados para iniciar a Raid Online (sem bots).",
        });
      }
      if (!connectedPlayers.every((p) => p.ready)) {
        return sendJson(ws, {
          type: "error",
          code: "PLAYERS_NOT_READY",
          message: "Todos os jogadores conectados precisam marcar 'Pronto' antes de iniciar.",
        });
      }
      const boss = getRaidBoss(room.bossId);
      const scale = 1 + (connectedPlayers.length - 2) * 0.42;
      room.bossMaxHp = Math.round(boss.baseHp * scale);
      room.bossHp = room.bossMaxHp;
      room.phase = 1;
      room.shieldActive = false;
      room.shieldHitsNeeded = 0;
      room.telegraph = boss.phases[0].telegraph;
      room.state = "active";
      room.startedAt = Date.now();
      room.players.forEach((p) => { p.hp = 100; p.maxHp = 100; p.damageDealt = 0; });
      broadcast(room, { type: "raid:started", room: serializeRoom(room) });
      pushLog(room, `RAID INICIADA contra ${boss.name}! (${connectedPlayers.length} jogadores reais)`);
      startRaidTick(room);
      return;
    }

    if (msg.type === "combat:attack" || msg.type === "combat:special" || msg.type === "combat:ultimate") {
      const kind = msg.type.split(":")[1];
      applyPlayerAction(room, me, kind);
    }
  }

  function handleClose(ctx) {
    if (!ctx.roomCode || !ctx.playerId) return;
    const room = rooms.get(ctx.roomCode);
    if (!room) return;
    const p = room.players.get(ctx.playerId);
    if (!p) return;
    p.connected = false;
    p.disconnectedAt = Date.now();
    p.ws = null;
    if (room.state === "lobby") {
      // No lobby, dá 30s antes de remover ou marca como desconectado
      broadcast(room, { type: "room:state", room: serializeRoom(room) });
      pushLog(room, `${p.name} desconectou-se (janela de reconexão: 30s).`);
    } else if (room.state === "active") {
      broadcast(room, { type: "room:state", room: serializeRoom(room) });
      pushLog(room, `${p.name} perdeu conexão — reconexão permitida por 30s.`);
    }
  }

  return { handleMessage, handleClose, rooms, sessions };
}

function attachRaidWebSocket(httpServer, path = "/ws/raid") {
  const wss = new WebSocketServer({ server: httpServer, path });
  const manager = createRaidManager();

  wss.on("connection", (ws) => {
    const ctx = { playerId: null, token: null, name: "Guardiã", roomCode: null };
    ws.on("message", (data) => manager.handleMessage(ws, ctx, data));
    ws.on("close", () => manager.handleClose(ctx));
    ws.on("error", () => {});
  });

  return { wss, manager };
}

// Execução direta standalone (Termux / Linux / Cloud)
if (require.main === module) {
  const PORT = Number(process.env.PORT || 8080);
  const server = http.createServer((req, res) => {
    if (req.url === "/health") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ ok: true, service: "guardioes-raid-server-v16", bosses: listRaidBosses().length }));
      return;
    }
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Guardiões do Cristal V16 — Raid Online WebSocket Server\nConecte via ws://<HOST>:" + PORT + "/ws/raid\n");
  });
  attachRaidWebSocket(server, "/ws/raid");
  server.listen(PORT, "0.0.0.0", () => {
    console.log(`[Raid Server V16] Online em ws://0.0.0.0:${PORT}/ws/raid (Termux ready)`);
  });
}

module.exports = { attachRaidWebSocket, createRaidManager };
