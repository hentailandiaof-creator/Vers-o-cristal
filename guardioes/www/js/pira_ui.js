// Guardiões do Cristal — Pira V10: Interface Cinematográfica Completa
// Ancorada às 4 referências visuais (Santuário Lunar Ametista/Dourado, Galeria 3D com 3D|2D,
// Visualizador de Personagem com 11 animações, Lobby com rail lateral e CTA radiante).
// Totalmente offline: recursos online aparecem honestamente marcados como "EM BREVE".

(function () {
  var ELEM_NAMES = ["Fogo", "Planta", "Água", "Luz", "Trevas"];
  var ELEM_ICONS = ["🔥", "🌿", "💧", "☀", "☽"];
  var ELEM_COLS = ["#ff7848", "#7cf086", "#5ed0ff", "#ffe066", "#c47aff"];
  var ANIM_LIST = [
    "Idle", "Breathing", "Blink", "HairCloth", "React",
    "Attack", "Special", "Ultimate", "Victory", "Spawn", "Defend",
  ];
  var ANIM_LABELS = {
    Idle: "Idle",
    Breathing: "Breathing",
    Blink: "Blink",
    HairCloth: "HairCloth",
    React: "React",
    Attack: "Attack",
    Special: "Special",
    Ultimate: "Ultimate",
    Victory: "Victory",
    Spawn: "Spawn",
    Defend: "Defend",
  };

  var favHero = load("favHero", 2); // Pira é a protagonista padrão
  var uiMode3d = load("uiMode3d", true);
  var arenaTheme = load("arenaTheme", "citadel");
  var lightPeriod = load("lightPeriod", "auto");
  window.lightPeriod = lightPeriod;
  var stamina = load("stamina", { cur: 120, max: 120, ts: Date.now() });
  var dailyClaim = load("dailyClaim", { lastDay: "", streak: 0 });
  var currentScreen = "lobby";
  var gallerySelHero = favHero;
  var galleryFilter = "all";
  var galleryTab = "info";
  var viewerTab = "overview";
  var viewerAnim = "Idle";
  var skinsFilterCat = "Todas";
  var selectedRaceId = "celestial";
  var selectedRaidId = "elemental";
  var selectedEvoHero = favHero;
  var infTab = "progress";
  var invCat = "all";
  var invSort = "rarity";
  var invQuery = "";
  var invSelKey = "";
  var invSeen = load("invSeen", {});
  var storyTab = "myth";
  var storyRelHero = favHero;

  // Regenera energia local (offline, 1 ponto a cada 3 min)
  function syncStamina() {
    if (!stamina || typeof stamina !== "object") {
      stamina = { cur: 120, max: 120, ts: Date.now() };
    }
    var now = Date.now();
    var mins = Math.floor((now - (stamina.ts || now)) / 180000);
    if (mins > 0) {
      stamina.cur = Math.min(stamina.max || 120, (stamina.cur || 0) + mins);
      stamina.ts = now;
      keep("stamina", stamina);
    }
    return stamina;
  }

  function escHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getElementInfo(k) {
    var idx = Math.abs(k) % 5;
    return { idx: idx, name: ELEM_NAMES[idx], icon: ELEM_ICONS[idx], color: ELEM_COLS[idx] };
  }

  function getHeroDisplayArt(k, skinId) {
    var sid = skinId != null ? skinId : (typeof eqs !== "undefined" ? eqs[k] : 0);
    if (sid && typeof customSkinInfo === "function") {
      var sc = customSkinInfo(sid);
      if (sc && sc.heroId === k && sc.src) return sc.src;
    }
    if (typeof TRANSPARENT_REF_ART !== "undefined" && TRANSPARENT_REF_ART[k]) {
      return TRANSPARENT_REF_ART[k];
    }
    if (typeof ART !== "undefined" && ART[k]) return ART[k];
    return null;
  }

  function getHeroInfoFor3D(k, skinId) {
    var h = (typeof H !== "undefined" && H[k]) ? H[k] : { n: "Pira", col: "#9b7cff", hair: "#88ff9c" };
    var race = typeof getHeroRace === "function" ? getHeroRace(k) : { icon: "✦", color: "#c985ff" };
    return {
      id: k,
      name: h.n,
      src: getHeroDisplayArt(k, skinId),
      color: h.divine ? "#ffd96b" : (race.color || h.col || "#c985ff"),
      hair: h.hair || "#e8dcff",
      icon: race.icon || "✦",
    };
  }

  function getHeroThumbArt(k, skinId) {
    var sid = skinId != null ? skinId : (typeof eqs !== "undefined" ? eqs[k] : 0);
    if (sid && typeof SKIN_PORTRAIT_ART !== "undefined" && SKIN_PORTRAIT_ART[sid]) {
      return SKIN_PORTRAIT_ART[sid];
    }
    if (sid && typeof customSkinInfo === "function") {
      var sc = customSkinInfo(sid);
      if (sc && sc.heroId === k && sc.src) return sc.src;
    }
    if (typeof PORTRAIT_ART !== "undefined" && PORTRAIT_ART[k]) {
      return PORTRAIT_ART[k];
    }
    return getHeroDisplayArt(k, 0);
  }

  function renderPortrait(k, cls, skinId) {
    var h = (typeof H !== "undefined" && H[k]) ? H[k] : null;
    if (!h) return "";
    var src = getHeroThumbArt(k, skinId);
    if (src) {
      return '<img class="' + (cls || "pira-thumb-img") + '" src="' + src + '" alt="' + escHtml(h.n) + '" loading="lazy">';
    }
    var race = typeof getHeroRace === "function" ? getHeroRace(k) : { icon: "✦", color: "#9b7cff" };
    var bg = h.divine
      ? "linear-gradient(145deg,#3d2208,#ffd24a55)"
      : h.infiniteExclusive
      ? "linear-gradient(145deg,#11204a,#6bf0e855)"
      : "linear-gradient(145deg,#1d1140," + (h.col || race.color || "#6f48ff") + "88)";
    return (
      '<span class="pira-crest-fb ' + (h.divine ? "is-divine" : "") + '" style="background:' + bg + ';border-color:' + (h.divine ? "#ffd96b" : h.infiniteExclusive ? "#6bf0e8" : race.color) + '">' +
      '<i>' + race.icon + '</i><b>' + escHtml(h.n[0]) + '</b>' +
      '</span>'
    );
  }

  function getRarityStars(k) {
    var h = H[k];
    if (!h) return 3;
    if (h.divine) return 6;
    if (h.sec >= 200 || h.c >= 210) return 5;
    if (h.c >= 150) return 4;
    return 3;
  }

  function renderStars(count, isDivine) {
    var out = "";
    for (var i = 0; i < count; i++) out += "★";
    return '<span class="pira-stars ' + (isDivine ? "divine" : "") + '">' + out + "</span>";
  }

  function formatCompact(n) {
    n = Math.floor(n || 0);
    if (n >= 1000000) return (n / 1000000).toFixed(1) + "M";
    if (n >= 10000) return (n / 1000).toFixed(1) + "K";
    return n.toLocaleString("pt-BR");
  }

  // Toast transitório sem window.alert
  function piraToast(msg) {
    var old = document.getElementById("pira-toast");
    if (old) old.remove();
    var el = document.createElement("div");
    el.id = "pira-toast";
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(function () { el.classList.add("out"); }, 2200);
    setTimeout(function () { el.remove(); }, 2700);
  }

  // Host singleton de WebGL 3D (evita recriar contexto WebGL — Bug 5 Fix!)
  var host3d = null;
  function ensure3DHost() {
    if (!host3d || !host3d.parentNode) {
      host3d = document.getElementById("pira3d-host");
      if (!host3d) {
        host3d = document.createElement("div");
        host3d.id = "pira3d-host";
        host3d.setAttribute("aria-hidden", "true");
        document.body.appendChild(host3d);
      }
    }
    return host3d;
  }

  function activate3DStage(heroId, preset, anim, skinId) {
    var host = ensure3DHost();
    host.style.display = "block";
    var fallbackImg = host.querySelector(".pira2d-fallback");
    var hasPira3D = typeof window.Pira3D !== "undefined";
    var canUse3d = uiMode3d && hasPira3D;

    if (canUse3d) {
      if (fallbackImg) fallbackImg.style.display = "none";
      var mounted = window.Pira3D.mount(host, {
        mode3d: true,
        preset: preset || "lobby",
        hero: getHeroInfoFor3D(heroId, skinId),
        anim: anim || "Idle",
      });
      if (mounted) {
        window.Pira3D.setQuality(typeof quality === "function" ? quality() : 2);
        if (window.Pira3D.setArena) window.Pira3D.setArena(arenaTheme);
        if (window.Pira3D.setLightingPeriod) window.Pira3D.setLightingPeriod(lightPeriod);
        return true;
      }
    }
    if (hasPira3D && window.Pira3D.setActive) window.Pira3D.setActive(false);
    render2DFallbackStage(host, heroId, skinId);
    return false;
  }

  function render2DFallbackStage(host, heroId, skinId) {
    var fb = host.querySelector(".pira2d-fallback");
    if (!fb) {
      fb = document.createElement("div");
      fb.className = "pira2d-fallback";
      host.appendChild(fb);
    }
    fb.style.display = "flex";
    var src = getHeroDisplayArt(heroId, skinId);
    var h = H[heroId] || { n: "Pira" };
    fb.innerHTML =
      '<div class="pira2d-ring"></div>' +
      (src
        ? '<img class="pira2d-hero" src="' + src + '" alt="' + escHtml(h.n) + '">'
        : '<div class="pira2d-crest">' + renderPortrait(heroId, "pira2d-fb-img") + '</div>');
  }

  function deactivate3DStage() {
    if (host3d) host3d.style.display = "none";
    if (typeof window.Pira3D !== "undefined" && window.Pira3D.setActive) {
      window.Pira3D.setActive(false);
    }
  }

  function setScreenClass(cls) {
    M.style.display = "flex";
    M.className = "pira-root " + cls;
    M.scrollTop = 0;
    M.innerHTML = "";
  }

  function cycleHeroFavorite(dir) {
    var verified = Object.keys(typeof ART !== "undefined" ? ART : { 2: 1 }).map(Number);
    var idx = verified.indexOf(favHero);
    favHero = verified[(idx + dir + verified.length) % verified.length];
    keep("favHero", favHero);
    if (currentScreen === "lobby") piraLobby();
  }

  function cycleArenaTheme() {
    var list = (window.Pira3D && window.Pira3D.ARENA_THEMES) || [
      { id: "citadel", name: "Cidadela Lunar" },
      { id: "forest", name: "Bosque Élfico" },
      { id: "frost", name: "Glaciar Eterno" },
      { id: "volcano", name: "Fornalha Rubra" },
      { id: "celestial", name: "Santuário Dourado" },
      { id: "abyss", name: "Fenda Abissal" },
      { id: "ruins", name: "Ruínas Antigas" },
      { id: "astral", name: "Horizonte Astral" },
      { id: "divine", name: "Coroa Divina" },
    ];
    var idx = list.findIndex(function (a) { return a.id === arenaTheme; });
    var next = list[(idx + 1) % list.length];
    arenaTheme = next.id;
    keep("arenaTheme", arenaTheme);
    if (window.Pira3D && window.Pira3D.setArena) window.Pira3D.setArena(arenaTheme);
    piraToast("Arena 3D: " + next.name);
  }

  function cycleLightPeriod() {
    var modes = [
      { id: "auto", name: "Auto" },
      { id: "amanhecer", name: "Amanhecer" },
      { id: "dia", name: "Dia" },
      { id: "entardecer", name: "Entardecer" },
      { id: "noite", name: "Noite" },
      { id: "eclipse", name: "Eclipse" },
    ];
    var idx = modes.findIndex(function (m) { return m.id === lightPeriod; });
    var next = modes[(idx + 1) % modes.length];
    lightPeriod = next.id;
    window.lightPeriod = lightPeriod;
    keep("lightPeriod", lightPeriod);
    if (window.Pira3D && window.Pira3D.setLightingPeriod) window.Pira3D.setLightingPeriod(lightPeriod);
    piraToast("Iluminação: " + next.name);
  }

  function toggle3DMode(rerender) {
    uiMode3d = !uiMode3d;
    keep("uiMode3d", uiMode3d);
    if (typeof window.Pira3D !== "undefined" && window.Pira3D.setMode) {
      window.Pira3D.setMode(uiMode3d);
    }
    piraToast(uiMode3d ? "Modo 3D (Santuário WebGL) ativado" : "Modo 2D leve ativado");
    if (rerender) rerender();
  }

  // ===== ÍCONES VETORIAIS SVG DO DOCK (V13) =====
  var DOCK_SVG = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19L19 5M14 5h5v5M5 5l5 5M14 14l5 5M9 15l-4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    heroes: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l6 4v5c0 4.5-2.7 7.6-6 9-3.3-1.4-6-4.5-6-9V7l6-4z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M12 8l1.4 2.8 3 .4-2.2 2.1.5 3L12 14.8l-2.7 1.5.5-3L7.6 11.2l3-.4L12 8z" fill="currentColor" opacity=".85"/></svg>',
    forge: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 17h16v3H4zM6 17l2-5h8l2 5M9 7l3-3 3 3-3 3-3-3zM12 10v2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    story: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h9a3 3 0 013 3v13a2 2 0 00-2-2H5V4zM19 4h-2M8 9h5M8 13h5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    cfg: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
    summon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.6 6.4L21 11l-6.4 2.6L12 20l-2.6-6.4L3 11l6.4-2.6L12 2z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>',
  };

  var lobbyDockOpen = "";
  var galleryFiltersOpen = false;
  var campSelIdx = -1;
  var campDif = 0;
  var fusionSelId = "";

  function biomeArtTex(mapId) {
    var artMap = { 11: 0, 12: 2, 13: 3, 14: 4 };
    var texId = artMap[mapId] != null ? artMap[mapId] : (mapId <= 10 ? mapId : mapId % 10);
    return "art/" + texId + ".webp";
  }

  function biomeThemeMeta(mapId) {
    if (mapId === 0 || mapId === 11) {
      return {
        cls: "bm-forest",
        label: "Floresta Élfica",
        accent: "#6ce69c",
        deco: '<svg class="bm-frame-svg" viewBox="0 0 400 220" preserveAspectRatio="none" aria-hidden="true"><path d="M0,48 Q42,10 105,8 M400,48 Q358,10 295,8 M400,170 Q365,206 312,212" fill="none" stroke="#6ce69c" stroke-width="2.6" opacity=".78"/><circle cx="34" cy="24" r="5" fill="#ff9bd2" opacity=".95"/><circle cx="56" cy="14" r="3.5" fill="#ffd2ec" opacity=".95"/><circle cx="366" cy="22" r="5" fill="#ff9bd2" opacity=".95"/><circle cx="344" cy="14" r="3.2" fill="#ffd2ec" opacity=".9"/><circle cx="352" cy="196" r="4" fill="#9fffe0" opacity=".88"/><polygon points="374,174 381,158 388,174 381,188" fill="#7be8ff" opacity=".9"/></svg>',
      };
    }
    if (mapId === 1) {
      return {
        cls: "bm-desert",
        label: "Deserto & Ruínas",
        accent: "#ffd468",
        deco: '<svg class="bm-frame-svg" viewBox="0 0 400 220" preserveAspectRatio="none" aria-hidden="true"><path d="M230,204 Q315,172 400,192" fill="none" stroke="#ffd468" stroke-width="2.4" opacity=".68"/><path d="M8,38 L8,8 L52,8 M348,8 L392,8 L392,38 M348,212 L392,212 L392,180" fill="none" stroke="#ffd468" stroke-width="2.2" opacity=".78"/></svg>',
      };
    }
    if (mapId === 2 || mapId === 12) {
      return {
        cls: "bm-frost",
        label: "Reino Glacial",
        accent: "#8ce8ff",
        deco: '<svg class="bm-frame-svg" viewBox="0 0 400 220" preserveAspectRatio="none" aria-hidden="true"><polygon points="0,0 40,0 14,38" fill="#8ce8ff" opacity=".48"/><polygon points="400,0 360,0 386,38" fill="#8ce8ff" opacity=".48"/><polygon points="400,220 356,220 382,176" fill="#b8f4ff" opacity=".46"/><path d="M22,48 l0,14 M15,55 l14,0 M376,66 l0,16 M368,74 l16,0" stroke="#e4fbff" stroke-width="1.8" opacity=".78"/></svg>',
      };
    }
    if (mapId === 3 || mapId === 13) {
      return {
        cls: "bm-volcano",
        label: "Vulcão & Brasas",
        accent: "#ff8c42",
        deco: '<svg class="bm-frame-svg" viewBox="0 0 400 220" preserveAspectRatio="none" aria-hidden="true"><path d="M292,208 L352,212 L400,186 M0,26 L44,8 L104,12 M296,12 L356,8 L400,26" fill="none" stroke="#ff7038" stroke-width="2.4" opacity=".78"/><circle cx="34" cy="36" r="2.8" fill="#ffd268" opacity=".9"/><circle cx="364" cy="158" r="3.4" fill="#ffd268" opacity=".9"/><circle cx="332" cy="184" r="2.2" fill="#ff5830" opacity=".88"/></svg>',
      };
    }
    if (mapId === 5) {
      return {
        cls: "bm-spirit",
        label: "Templo Floral",
        accent: "#ff9ed6",
        deco: '<svg class="bm-frame-svg" viewBox="0 0 400 220" preserveAspectRatio="none" aria-hidden="true"><circle cx="28" cy="28" r="6" fill="#ffb8e2" opacity=".8"/><circle cx="372" cy="30" r="6" fill="#ffb8e2" opacity=".8"/><path d="M12,12 h40 M348,12 h40 M348,208 h40" stroke="#ffd8f0" stroke-width="1.9" opacity=".72"/></svg>',
      };
    }
    return {
      cls: "bm-astral",
      label: mapId === 7 ? "Pântano Corrompido" : mapId === 8 ? "Castelo Abandonado" : mapId === 9 ? "Cidade Celestial" : "Astral & Fenda",
      accent: mapId === 7 ? "#8fd95a" : mapId === 9 ? "#98dcff" : "#c985ff",
      deco: '<svg class="bm-frame-svg" viewBox="0 0 400 220" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="200" cy="100" rx="184" ry="88" fill="none" stroke="' + (mapId === 9 ? "#98dcff" : "#c985ff") + '" stroke-width="1.4" stroke-dasharray="6 8" opacity=".52"/><path d="M26,28 l3,7 7,3 -7,3 -3,7 -3,-7 -7,-3 7,-3z M374,186 l2.5,6 6,2.5 -6,2.5 -2.5,6 -2.5,-6 -6,-2.5 6,-2.5z" fill="#ffe89c" opacity=".9"/></svg>',
    };
  }

  function renderDockSubDrawer(container, key) {
    if (!key) { container.innerHTML = ""; container.classList.remove("open"); return; }
    var groups = {
      play: {
        title: "Jogar",
        items: [
          ["Campanha", "13 capítulos ilustrados", function () { openCampaignHub(); }],
          ["Modo Infinito", "Ondas sem fim & marcos", function () { openInfiniteHub("progress"); }],
          ["Raids Offline", "7 chefes multi-fase", function () { openRaidsHub(); }],
        ],
      },
      heroes: {
        title: "Guardiãs",
        items: [
          ["Galeria 3D", "66 heróis & retratos", function () { openGallery3D(favHero); }],
          ["Divinos", "8/8 artes completas", function () { openDivinesHub(); }],
          ["Raças", "Sinergias & passivas", function () { openRacesHub(); }],
          ["Evoluções", "Desperta até Mítica", function () { openEvolutionHub(favHero); }],
          ["Skins", "Coleção & temas únicos", function () { openSkinsVaultHub(); }],
          ["Equipe", "Formação de batalha", function () { deactivate3DStage(); squad(); }],
        ],
      },
      forge: {
        title: "Oficina",
        items: [
          ["Inventário", "Itens & ícones SVG", function () { openInventoryHub(); }],
          ["Fusão", "Altar das 6 receitas", function () { openInfiniteHub("fusion"); }],
          ["Equipamentos", "Forjar armas & botas", function () { deactivate3DStage(); gear(); }],
          ["Materiais", "Origem & uso", function () { openInventoryHub(); }],
        ],
      },
    };
    var g = groups[key];
    if (!g) { container.innerHTML = ""; container.classList.remove("open"); return; }
    var h = '<div class="pvd-head"><strong>' + g.title + '</strong><button type="button" class="pvd-close" aria-label="Fechar">×</button></div><div class="pvd-grid">';
    g.items.forEach(function (it, idx) {
      h += '<button type="button" class="pvd-item" data-idx="' + idx + '"><strong>' + it[0] + '</strong><small>' + it[1] + '</small></button>';
    });
    h += '</div>';
    container.innerHTML = h;
    container.classList.add("open");
    container.querySelector(".pvd-close").onclick = function () { lobbyDockOpen = ""; renderDockSubDrawer(container, ""); syncDockActive(""); };
    container.querySelectorAll(".pvd-item").forEach(function (btn) {
      btn.onclick = function () {
        if (typeof sound === "function") sound();
        lobbyDockOpen = "";
        g.items[Number(btn.dataset.idx)][2]();
      };
    });
  }

  function syncDockActive(key) {
    M.querySelectorAll(".pira-dock-btn").forEach(function (b) {
      b.classList.toggle("on", b.dataset.dk === key);
    });
  }

  // ===== 1. LOBBY PRINCIPAL V15 — REBIRTH: CINEMATIC FANTASY =====
  function piraLobby() {
    currentScreen = "lobby";
    lobbyDockOpen = "";
    if (typeof mis !== "undefined" && mis.b >= 5 && typeof found !== "undefined" && !found.Seluneia && typeof recruit === "function") {
      recruit(38);
    }
    won = false;
    if (typeof inG !== "undefined") inG = false;
    if (typeof wasP !== "undefined") wasP = false;
    if (S) S.over = true;
    if (typeof pay === "function") pay();
    if (typeof checkpoint === "function") checkpoint();
    if (typeof setMusicTheme === "function") setMusicTheme("menu");
    deactivate3DStage();
    var trBar = document.getElementById("v15-battle-top-right");
    if (trBar) trBar.style.display = "none";
    if (typeof P !== "undefined" && P) P.classList.remove("has-sel");

    setScreenClass("v15-lobby-screen");
    var hero = H[favHero] || H[2] || H[0];
    var race = typeof getHeroRace === "function" ? getHeroRace(favHero) : { name: "Fadas Arcanas", icon: "✿", color: "#8fff8c" };
    var pLv = typeof getPlayerLevel === "function" ? getPlayerLevel() : { lv: 1, pct: 0 };
    var unlockedCount = H.filter(function (a) { return a && !locked(a); }).length;
    var ecoInf = (typeof infMats !== "undefined" && infMats.eco_infinito) || 0;
    var today = new Date().toISOString().slice(0, 10);
    var dailyReady = typeof dailyClaim !== "undefined" && dailyClaim.lastDay !== today;
    var misReady = 0;
    if (typeof MS !== "undefined" && typeof mis !== "undefined") {
      MS.forEach(function (m, i) { if (!mis.got[i] && Math.min(mis[m[1]] || 0, m[2]) >= m[2]) misReady++; });
    }
    var unreadNotifs = typeof getUnreadNotifCount === "function" ? getUnreadNotifCount() : 0;
    var bgUrl = (typeof V15_MENU_BACKDROP !== "undefined" && V15_MENU_BACKDROP) || "art/v15/menu_citadel_bg_clean.webp";
    var heroArt = getHeroDisplayArt(favHero, (typeof eqs !== "undefined" && eqs[favHero]) || 0);
    var heroPort = (typeof getFacePortraitUrl === "function" && getFacePortraitUrl(favHero)) ||
      (typeof PORTRAIT_ART !== "undefined" && PORTRAIT_ART[favHero]) || heroArt;

    var stage = document.createElement("div");
    stage.className = "v15-lobby-stage";
    var fireflies = "";
    for (var fi = 0; fi < 14; fi++) {
      var lx = 10 + ((fi * 73) % 80);
      var ty = 18 + ((fi * 41) % 62);
      var dl = (fi * 0.45).toFixed(2);
      fireflies += '<span class="v15-firefly" style="left:' + lx + '%;top:' + ty + '%;animation-delay:' + dl + 's"></span>';
    }

    stage.innerHTML =
      '<img class="v15-lobby-bg" src="' + bgUrl + '" alt="Cidadela de Cristal">' +
      '<div class="v15-lobby-vignette"></div>' +
      '<div class="v15-summon-ring"></div>' +
      '<div class="v15-summon-ring inner"></div>' +
      fireflies +
      (heroArt ? '<img class="v15-hero-showcase" src="' + heroArt + '" alt="' + escHtml(hero.n) + '">' : '') +
      '<div class="v15-featured-caption">' +
        '<b>' + escHtml(hero.n) + '</b>' +
        '<span>' + escHtml(race.name) + ' · Nv ' + lv(favHero) + ' · <a href="#" id="v15-swap-fav" style="color:#ffe6a1;text-decoration:none;pointer-events:auto">⇄ Trocar</a></span>' +
      '</div>' +

      // Topo: Perfil à esquerda, 3 cápsulas reais de moeda + Engrenagem à direita
      '<header class="v15-top-bar">' +
        '<div class="v15-player-card" id="v15-profile-btn">' +
          '<div class="v15-player-avatar">' + (heroPort ? '<img src="' + heroPort + '" alt="' + escHtml(hero.n) + '">' : '') + '</div>' +
          '<div class="v15-player-info">' +
            '<span class="v15-player-name">Guardiã de Íria</span>' +
            '<div class="v15-player-sub"><span>Nv. ' + pLv.lv + '</span><span>' + unlockedCount + '/' + H.length + '</span></div>' +
            '<div class="v15-xp-track"><div class="v15-xp-fill" style="width:' + pLv.pct + '%"></div></div>' +
          '</div>' +
        '</div>' +
        '<div class="v15-top-right">' +
          '<button type="button" class="v15-gear-btn v15-lang-chip" id="v15-lang-btn" title="Language">' + (typeof getLang === "function" && getLang() === "en" ? "EN" : "PT") + '</button>' +
          '<button type="button" class="v15-gear-btn" id="v15-intro-btn" title="' + (typeof t === "function" ? t("introReplay") : "Abertura") + '">✦</button>' +
          '<div class="v15-currency-cap" title="Fragmentos de Cristal"><span class="ico" style="color:#7ce8ff">◆</span> ' + formatCompact(cris) + '</div>' +
          '<div class="v15-currency-cap" title="Minério"><span class="ico" style="color:#ffd875">⬡</span> ' + formatCompact(ore) + '</div>' +
          '<div class="v15-currency-cap" title="Eco do Infinito (Moeda do Arsenal)"><span class="ico" style="color:#6bf0e8">∞</span> ' + formatCompact(ecoInf) + '</div>' +
          '<button type="button" class="v15-gear-btn" id="v15-cfg-btn" title="' + (typeof t === "function" ? t("settings") : "Configurações") + '">⚙</button>' +
        '</div>' +
      '</header>' +

      // Acesso rápido lateral esquerdo aos modos reais do jogo
      '<aside class="v15-left-rail">' +
        '<button type="button" class="v15-rail-btn" id="v15-go-camp"><span class="ico">⚔</span><span>' + (typeof bi === "function" ? bi("Campanha", "Campaign") : "Campanha") + '</span></button>' +
        '<button type="button" class="v15-rail-btn" id="v15-go-inf"><span class="ico">∞</span><span>' + (typeof t === "function" ? t("infinite") : "Infinito") + '</span></button>' +
        '<button type="button" class="v15-rail-btn" id="v15-go-raids"><span class="ico">✦</span><span>' + (typeof t === "function" ? t("raids") : "Raids") + '</span></button>' +
        '<button type="button" class="v15-rail-btn" id="v15-go-div"><span class="ico">✹</span><span>' + (typeof bi === "function" ? bi("Divinos", "Divines") : "Divinos") + '</span></button>' +
        '<button type="button" class="v15-rail-btn" id="v15-go-evo"><span class="ico">⬆</span><span>' + (typeof bi === "function" ? bi("Evoluções", "Evolve") : "Evoluções") + '</span></button>' +
        '<button type="button" class="v15-rail-btn" id="v15-go-skins"><span class="ico">◈</span><span>' + (typeof t === "function" ? t("skins") : "Skins") + '</span></button>' +
      '</aside>' +

      // Coluna direita: 3 cards ornamentados (Roleta, Recompensas, Missões)
      '<aside class="v15-right-cards">' +
        '<button type="button" class="v15-ornate-card" id="v15-card-roulette">' +
          '<span class="c-ico">✧</span><span>' + (typeof t === "function" ? t("roulette") : "Roleta") + '</span>' +
        '</button>' +
        '<button type="button" class="v15-ornate-card" id="v15-card-rewards">' +
          (dailyReady ? '<span class="v15-badge-dot">!</span>' : '') +
          '<span class="c-ico">🎁</span><span>' + (typeof t === "function" ? t("rewards") : "Recompensas") + '</span>' +
        '</button>' +
        '<button type="button" class="v15-ornate-card" id="v15-card-missions">' +
          (misReady > 0 ? '<span class="v15-badge-dot">' + misReady + '</span>' : '') +
          '<span class="c-ico">📜</span><span>' + (typeof t === "function" ? t("missions") : "Missões") + '</span>' +
        '</button>' +
      '</aside>' +

      // Dock inferior em veludo violeta + dourado com JOGAR em destaque
      '<nav class="v15-bottom-dock" aria-label="Navegação Principal V15">' +
        '<div class="v15-dock-group left">' +
          '<button type="button" class="v15-dock-btn on" id="v15-dk-lobby"><span class="d-ico">🏰</span><span>' + (typeof t === "function" ? t("castle") : "Castelo") + '</span></button>' +
          '<button type="button" class="v15-dock-btn" id="v15-dk-notifs">' +
            (unreadNotifs > 0 ? '<span class="v15-badge-dot">' + unreadNotifs + '</span>' : '') +
            '<span class="d-ico">🔔</span><span>' + (typeof t === "function" ? t("events") : "Eventos") + '</span></button>' +
          '<button type="button" class="v15-dock-btn" id="v15-dk-team"><span class="d-ico">🛡</span><span>' + (typeof t === "function" ? t("team") : "Equipe") + '</span></button>' +
          '<button type="button" class="v15-dock-btn" id="v15-dk-gal"><span class="d-ico">❖</span><span>' + (typeof t === "function" ? t("gallery") : "Galeria") + '</span></button>' +
        '</div>' +
        '<button type="button" class="v15-play-cta" id="v15-play-btn">' + (typeof t === "function" ? t("play") : "Jogar") + '</button>' +
        '<div class="v15-dock-group right">' +
          '<button type="button" class="v15-dock-btn" id="v15-dk-inv"><span class="d-ico">🎒</span><span>' + (typeof t === "function" ? t("inventory") : "Inventário") + '</span></button>' +
          '<button type="button" class="v15-dock-btn" id="v15-dk-story"><span class="d-ico">📖</span><span>' + (typeof t === "function" ? t("story") : "História") + '</span></button>' +
          '<button type="button" class="v15-shop-dock-btn" id="v15-dk-shop"><span class="d-ico">⚖</span><span>' + (typeof t === "function" ? t("shop") : "Loja") + '</span></button>' +
        '</div>' +
      '</nav>';

    M.appendChild(stage);

    stage.querySelector("#v15-swap-fav").onclick = function (ev) { ev.preventDefault(); cycleHeroFavorite(1); };
    stage.querySelector("#v15-profile-btn").onclick = function () { openRewardsHub("profile"); };
    stage.querySelector("#v15-lang-btn").onclick = function () {
      if (typeof setLang === "function") {
        setLang(getLang() === "en" ? "pt" : "en", piraLobby);
      }
    };
    stage.querySelector("#v15-intro-btn").onclick = function () {
      if (typeof playOpeningCinematic === "function") playOpeningCinematic();
    };
    stage.querySelector("#v15-cfg-btn").onclick = function () {
      if (typeof openPauseMenu === "function") openPauseMenu();
      else if (typeof config === "function") config();
    };
    stage.querySelector("#v15-go-camp").onclick = function () { openCampaignHub(); };
    stage.querySelector("#v15-go-inf").onclick = function () { openInfiniteHub(); };
    stage.querySelector("#v15-go-raids").onclick = function () { openRaidsHub(); };
    stage.querySelector("#v15-go-div").onclick = function () { openDivinesHub(); };
    stage.querySelector("#v15-go-evo").onclick = function () { openEvolutionHub(favHero); };
    stage.querySelector("#v15-go-skins").onclick = function () { openSkinsVaultHub(); };

    stage.querySelector("#v15-card-roulette").onclick = function () { roulette(); };
    stage.querySelector("#v15-card-rewards").onclick = function () { openRewardsHub("daily"); };
    stage.querySelector("#v15-card-missions").onclick = function () { missions(); };

    stage.querySelector("#v15-dk-lobby").onclick = piraLobby;
    stage.querySelector("#v15-dk-notifs").onclick = function () {
      if (typeof openNotificationsHub === "function") openNotificationsHub();
    };
    stage.querySelector("#v15-dk-team").onclick = function () { openTeamHub(); };
    stage.querySelector("#v15-dk-gal").onclick = function () { openGallery3D(favHero); };
    stage.querySelector("#v15-play-btn").onclick = function () { openCampaignHub(); };
    stage.querySelector("#v15-dk-inv").onclick = function () { openInventoryHub(); };
    stage.querySelector("#v15-dk-story").onclick = function () { openStoryHub("myth"); };
    stage.querySelector("#v15-dk-shop").onclick = function () {
      if (typeof openShopHub === "function") openShopHub();
    };

    // Reproduz cinemática de abertura apenas na primeira visita (pulável e com flag persistente)
    if (!window._v15IntroChecked) {
      window._v15IntroChecked = true;
      if (!localStorage.getItem("v15IntroSeen") && typeof playOpeningCinematic === "function") {
        setTimeout(function () { playOpeningCinematic(); }, 350);
      }
    }
  }

  // ===== 1B. NOVO MENU DE EQUIPE V15 (6 ESPAÇOS, VALIDAÇÃO DE BLOQUEIO & TROCA EM BATALHA) =====
  var _teamSlotSel = 0;
  function openTeamHub() {
    currentScreen = "team";
    deactivate3DStage();
    setScreenClass("v15-screen v15-team-screen");

    var wrap = document.createElement("div");
    wrap.className = "v15-panel-shell";
    M.appendChild(wrap);

    function renderTeam() {
      var t = team();
      var fromBattle = typeof inG !== "undefined" && inG;
      var slotHtml = "";
      for (var n = 0; n < 6; n++) {
        var hk = t[n];
        var hh = hk != null ? H[hk] : null;
        var port = hh ? ((typeof getFacePortraitUrl === "function" && getFacePortraitUrl(hk)) || (typeof PORTRAIT_ART !== "undefined" && PORTRAIT_ART[hk]) || "") : "";
        var skName = hh && eqs[hk] ? (skin(hk, eqs[hk]) ? skin(hk, eqs[hk])[0] : "Skin") : "Original";
        var gearIt = hh && typeof getHeroEquippedShopItem === "function" ? getHeroEquippedShopItem(hk) : null;
        slotHtml +=
          '<div class="v15-slot-card ' + (_teamSlotSel === n ? "active" : "") + '" data-slot="' + n + '">' +
            '<span class="v15-slot-num">' + (n + 1) + '</span>' +
            (hh
              ? (port ? '<img src="' + port + '" alt="' + escHtml(hh.n) + '">' : '') +
                '<b>' + escHtml(hh.n) + '</b>' +
                '<small>' + escHtml(TY[hh.ty] || "Guardiã") + ' · Nv ' + lv(hk) + '</small>' +
                '<small style="color:#b7ffdf">' + escHtml(skName) + (gearIt ? " ★" : "") + '</small>'
              : '<span class="v15-slot-empty">+</span><small>Espaço vazio</small>') +
          '</div>';
      }

      var rosterHtml = "";
      H.forEach(function (a, k) {
        if (!a) return;
        var isLk = locked(a);
        var inTeam = t.indexOf(k) >= 0;
        var port = !isLk ? ((typeof getFacePortraitUrl === "function" && getFacePortraitUrl(k)) || (typeof PORTRAIT_ART !== "undefined" && PORTRAIT_ART[k]) || "") : "";
        var st = typeof getHeroCombatStats === "function" ? getHeroCombatStats(k, 1, 1) : { dmg: a.d, range: a.r };
        rosterHtml +=
          '<button type="button" class="v15-roster-card ' + (inTeam ? "in-team " : "") + (isLk ? "locked" : "") + '" data-hid="' + k + '"' + (isLk ? " disabled" : "") + '>' +
            (port ? '<img src="' + port + '" alt="' + escHtml(a.n) + '">' : '<div style="width:50px;height:50px;display:flex;align-items:center;justify-content:center;font-size:20px">' + (isLk ? "🔒" : "✦") + '</div>') +
            '<b>' + escHtml(isLk ? "???" : a.n) + '</b>' +
            '<small>' + (isLk ? "Bloqueada" : (TY[a.ty] + " · ATQ " + st.dmg)) + '</small>' +
            (inTeam ? '<small style="color:#4de0b2">Na equipe</small>' : '') +
          '</button>';
      });

      wrap.innerHTML =
        '<div class="v15-sub-header">' +
          '<div class="v15-sub-title-wrap">' +
            '<button type="button" class="v15-back-btn" id="v15-tm-back">← ' + (fromBattle ? (typeof bi === "function" ? bi("Voltar à Batalha", "Back to Battle") : "Voltar à Batalha") : (typeof t === "function" ? t("back") : "Lobby")) + '</button>' +
            '<div><h2>' + (typeof t === "function" ? t("teamTitle") : "Formação da Equipe") + '</h2><p>' + (typeof t === "function" ? t("teamSub") : "Selecione até 6 heroínas desbloqueadas") + '</p></div>' +
          '</div>' +
          '<div class="v15-wallet-pill">' + (typeof bi === "function" ? bi("Espaço:", "Slot:") : "Espaço:") + ' <strong>#' + (_teamSlotSel + 1) + '</strong></div>' +
        '</div>' +
        '<div class="v15-team-slots">' + slotHtml + '</div>' +
        '<div class="v15-team-roster">' + rosterHtml + '</div>';

      wrap.querySelector("#v15-tm-back").onclick = function () {
        if (fromBattle) {
          inG = false;
          M.style.display = "none";
          if (typeof S !== "undefined" && S) {
            S.pause = typeof wasP !== "undefined" ? !!wasP : false;
            S.pick = null;
          }
          if (typeof P !== "undefined") P.key = null;
          if (typeof ui === "function") ui();
        } else {
          piraLobby();
        }
      };
      wrap.querySelectorAll("[data-slot]").forEach(function (el) {
        el.onclick = function () { _teamSlotSel = Number(el.dataset.slot); renderTeam(); };
      });
      wrap.querySelectorAll("[data-hid]").forEach(function (el) {
        el.onclick = function () {
          var k = Number(el.dataset.hid);
          if (!H[k] || locked(H[k])) {
            if (typeof piraToast === "function") piraToast("Guardiã bloqueada não pode entrar na equipe.");
            return;
          }
          var arr = team().slice();
          var i = arr.indexOf(k);
          var n = Math.min(_teamSlotSel, arr.length);
          if (i >= 0) {
            var tmp = arr[n];
            arr[n] = k;
            if (tmp != null) arr[i] = tmp;
            else arr.splice(i, 1);
          } else {
            arr[n] = k;
          }
          cfg.team = arr.filter(function (v) { return v != null && H[v] && !locked(H[v]); }).slice(0, 6);
          save();
          _teamSlotSel = (_teamSlotSel + 1) % 6;
          renderTeam();
        };
      });
    }

    renderTeam();
  }

  // ===== 2. GALERIA 3D INTERATIVA V15 (SEM SALTO DE ROLAGEM + SKINS 3 ESTADOS) =====
  var galleryPreviewSkin = null; // NUNCA altera eqs[k] até equipar explicitamente!
  var _pgLastFilter = null;

  function openGallery3D(heroId) {
    var switchingIntoGallery = currentScreen !== "gallery" || !M.querySelector("#pg-shell-v15");
    currentScreen = "gallery";
    var prevHero = gallerySelHero;
    if (heroId != null && H[heroId]) gallerySelHero = heroId;
    if (switchingIntoGallery || prevHero !== gallerySelHero) {
      galleryPreviewSkin = (typeof eqs !== "undefined" && Number(eqs[gallerySelHero])) || 0;
    }

    if (typeof setMusicTheme === "function") setMusicTheme("gallery");

    // Cria o shell UMA ÚNICA VEZ para preservar scrollTop da lista ao trocar de personagem!
    var left, right, dock, hdr;
    if (switchingIntoGallery) {
      setScreenClass("pira-gallery");
      var shellMark = document.createElement("div");
      shellMark.id = "pg-shell-v15";
      shellMark.style.display = "none";
      M.appendChild(shellMark);

      hdr = document.createElement("header");
      hdr.className = "pg-header";
      hdr.innerHTML =
        '<div class="pg-h-left">' +
        '  <button type="button" class="pira-back-btn" id="pg-back">←</button>' +
        '  <h2>Galeria 3D</h2>' +
        '  <button type="button" class="pira-chip-btn" id="pg-home" title="Lobby">⌂</button>' +
        '</div>' +
        '<div class="pg-mode-toggle">' +
        '  <button type="button" class="' + (uiMode3d ? "on" : "") + '" id="pg-m3d">3D</button>' +
        '  <button type="button" class="' + (!uiMode3d ? "on" : "") + '" id="pg-m2d">2D</button>' +
        '</div>';
      M.appendChild(hdr);
      hdr.querySelector("#pg-back").onclick = piraLobby;
      hdr.querySelector("#pg-home").onclick = piraLobby;
      hdr.querySelector("#pg-m3d").onclick = function () { if (!uiMode3d) toggle3DMode(function () { openGallery3D(gallerySelHero); }); };
      hdr.querySelector("#pg-m2d").onclick = function () { if (uiMode3d) toggle3DMode(function () { openGallery3D(gallerySelHero); }); };

      left = document.createElement("aside");
      left.className = "pg-left";
      M.appendChild(left);

      right = document.createElement("aside");
      right.className = "pg-right";
      M.appendChild(right);

      dock = document.createElement("div");
      dock.className = "pg-dock";
      dock.innerHTML =
        '<div class="pg-cam-bar">' +
        '  <button type="button" id="pg-zoom-out">−</button>' +
        '  <button type="button" id="pg-rot-l">⟲ Girar</button>' +
        '  <button type="button" id="pg-rot-r">⟳</button>' +
        '  <button type="button" id="pg-zoom-in">+</button>' +
        '  <button type="button" id="pg-closeup">Rosto</button>' +
        '  <button type="button" id="pg-arena">Arena</button>' +
        '  <button type="button" id="pg-light">Luz</button>' +
        '</div>';
      M.appendChild(dock);
      dock.querySelector("#pg-zoom-out").onclick = function () { window.Pira3D && Pira3D.zoom(0.7); };
      dock.querySelector("#pg-zoom-in").onclick = function () { window.Pira3D && Pira3D.zoom(-0.7); };
      dock.querySelector("#pg-rot-l").onclick = function () { window.Pira3D && Pira3D.spinStep(-0.55); };
      dock.querySelector("#pg-rot-r").onclick = function () { window.Pira3D && Pira3D.spinStep(0.55); };
      dock.querySelector("#pg-closeup").onclick = function () { window.Pira3D && Pira3D.setCameraPreset("closeup"); };
      dock.querySelector("#pg-arena").onclick = cycleArenaTheme;
      dock.querySelector("#pg-light").onclick = cycleLightPeriod;
      _pgLastFilter = null;
    } else {
      left = M.querySelector(".pg-left");
      right = M.querySelector(".pg-right");
    }

    // Atualiza lista esquerda APENAS se o filtro mudou (ou na primeira entrada), preservando scrollTop!
    var filterKey = galleryFilter + "|" + (galleryFiltersOpen ? 1 : 0);
    if (_pgLastFilter !== filterKey) {
      var prevRoster = left.querySelector(".pg-roster");
      var savedScroll = prevRoster ? prevRoster.scrollTop : 0;
      var filters = [
        ["all", "Todos"],
        ["divine", "✦ Divinos"],
        ["0", "🔥 Fogo"],
        ["1", "🌿 Planta"],
        ["2", "💧 Água"],
        ["3", "☀ Luz"],
        ["4", "☽ Trevas"],
      ];
      var fHtml =
        '<div class="pg-filter-head"><button type="button" class="pg-filter-toggle" id="pg-ftog">' +
        (galleryFiltersOpen ? "Ocultar Filtros" : "Filtros" + (galleryFilter !== "all" ? " · Ativo" : "")) +
        '</button></div>' +
        '<div class="pg-filters ' + (galleryFiltersOpen ? "" : "is-collapsed") + '">';
      filters.forEach(function (f) {
        fHtml += '<button type="button" data-f="' + f[0] + '" class="' + (galleryFilter === f[0] ? "on" : "") + '">' + f[1] + '</button>';
      });
      fHtml += '</div><div class="pg-roster">';
      for (var i = 0; i < H.length; i++) {
        var cand = H[i];
        if (!cand) continue;
        if (galleryFilter === "divine" && !cand.divine) continue;
        if (["0", "1", "2", "3", "4"].indexOf(galleryFilter) >= 0 && (i % 5) !== Number(galleryFilter)) continue;
        var isLk = locked(cand);
        fHtml +=
          '<button type="button" data-id="' + i + '" class="pg-hero-cell ' +
          (i === gallerySelHero ? "on " : "") + (cand.divine ? "is-divine " : "") + (isLk ? "locked" : "") + '">' +
          renderPortrait(i, "pg-cell-img") +
          '<span>' + escHtml(cand.n) + '</span>' +
          '</button>';
      }
      fHtml += '</div>';
      left.innerHTML = fHtml;
      var newRoster = left.querySelector(".pg-roster");
      if (newRoster) newRoster.scrollTop = savedScroll;
      _pgLastFilter = filterKey;

      var ftog = left.querySelector("#pg-ftog");
      if (ftog) ftog.onclick = function () { galleryFiltersOpen = !galleryFiltersOpen; openGallery3D(gallerySelHero); };
      left.querySelectorAll(".pg-filters button").forEach(function (btn) {
        btn.onclick = function () { galleryFilter = btn.dataset.f; openGallery3D(gallerySelHero); };
      });
      left.querySelectorAll(".pg-roster button").forEach(function (btn) {
        btn.onclick = function () {
          // Mantém a posição de rolagem intacta!
          var id = Number(btn.dataset.id);
          gallerySelHero = id;
          galleryPreviewSkin = (typeof eqs !== "undefined" && Number(eqs[id])) || 0;
          updateGalleryInPlace();
        };
      });
    } else {
      left.querySelectorAll(".pg-roster button").forEach(function (btn) {
        btn.classList.toggle("on", Number(btn.dataset.id) === gallerySelHero);
      });
    }

    function updateGalleryInPlace() {
      var h = H[gallerySelHero] || H[2];
      var race = typeof getHeroRace === "function" ? getHeroRace(gallerySelHero) : { name: "Fadas Arcanas", icon: "✿", color: "#8fff8c", lore: "", passiveName: "", passiveDesc: "", synergyDesc: "" };
      var evoLv = typeof getHeroEvoLevel === "function" ? getHeroEvoLevel(gallerySelHero) : 0;
      var evoTier = (typeof EVO_TIERS !== "undefined" && EVO_TIERS[evoLv]) ? EVO_TIERS[evoLv] : { name: "Forma Base", color: "#b5c6e6", perk: "" };
      var stats = typeof getHeroCombatStats === "function" ? getHeroCombatStats(gallerySelHero, 1, 1) : { dmg: h.d, range: h.r, cd: h.cd, crit: 0, ultMult: 1 };
      var el = getElementInfo(gallerySelHero);
      var loreEntry = (typeof HERO_LORE !== "undefined" && HERO_LORE[gallerySelHero]) || null;
      var equippedSkinId = (typeof eqs !== "undefined" && Number(eqs[gallerySelHero])) || 0;
      var previewSid = galleryPreviewSkin != null ? galleryPreviewSkin : equippedSkinId;

      left.querySelectorAll(".pg-roster button").forEach(function (btn) {
        btn.classList.toggle("on", Number(btn.dataset.id) === gallerySelHero);
      });

      // Atualiza palco 3D com a PREVIEW (sem nunca gravar em eqs!)
      activate3DStage(gallerySelHero, "gallery", viewerAnim, previewSid);

      var prevRightScroll = right.scrollTop;
      var isFav = favHero === gallerySelHero;
      var tabContent = "";

      if (galleryTab === "info") {
        var shopEq = typeof getHeroEquippedShopItem === "function" ? getHeroEquippedShopItem(gallerySelHero) : null;
        tabContent =
          '<p class="pg-story">' + escHtml(loreEntry ? loreEntry.story : (DS[gallerySelHero] || "")) + '</p>' +
          '<div class="pg-kv">' +
          '  <div><span>Raça</span><b style="color:' + race.color + '">' + race.icon + ' ' + escHtml(race.name) + '</b></div>' +
          '  <div><span>Elemento</span><b style="color:' + el.color + '">' + el.icon + ' ' + el.name + '</b></div>' +
          '  <div><span>Evolução</span><b style="color:' + evoTier.color + '">Tier ' + evoLv + ' · ' + escHtml(evoTier.name) + '</b></div>' +
          '  <div><span>Ataque</span><b>' + stats.dmg + '</b></div>' +
          '  <div><span>Alcance</span><b>' + stats.range + '</b></div>' +
          '  <div><span>Cadência</span><b>' + (1 / stats.cd).toFixed(2) + '/s</b></div>' +
          '  <div><span>Crítico</span><b>' + Math.round(stats.crit * 100) + '%</b></div>' +
          '  <div><span>Suprema</span><b>×' + stats.ultMult.toFixed(2) + '</b></div>' +
          (shopEq ? '  <div><span>Arsenal</span><b style="color:#4de0b2">' + escHtml(shopEq.name) + '</b></div>' : '') +
          '</div>' +
          (locked(h) ? '<div class="pg-lock-note">🔒 ' + escHtml(typeof unlockText === "function" ? unlockText(h) : "Bloqueada") + '</div>' : '');
      } else if (galleryTab === "skins") {
        var skinsData = typeof getAllHeroSkins === "function" ? getAllHeroSkins(gallerySelHero) : [{ id: 0, name: "Original", state: "equipped", unlocked: true, equipped: true, src: getHeroDisplayArt(gallerySelHero, 0), accent: "#fff", artStatus: "Original" }];
        var previewInfo = skinsData.find(function (s) { return s.id === previewSid; }) || skinsData[0];

        tabContent = '<div class="pg-skin-grid">';
        skinsData.forEach(function (sk) {
          var isPrev = sk.id === previewSid;
          var stateLbl = sk.state === "equipped" ? "Equipada" : (sk.state === "unlocked" ? "Desbloqueada" : "🔒 Bloqueada");
          var srcImg = sk.src || getHeroDisplayArt(gallerySelHero, 0);
          tabContent +=
            '<button type="button" class="v15-skin-card pg-skin-card ' + sk.state + (isPrev ? " previewing" : "") + '" data-sid="' + sk.id + '">' +
            (srcImg ? '<img src="' + srcImg + '" alt="' + escHtml(sk.name) + '">' : '<span class="pg-sk-swatch" style="background:' + sk.accent + '"></span>') +
            '<span class="v15-skin-state ' + sk.state + '">' + stateLbl + '</span>' +
            '<strong>' + escHtml(sk.name) + '</strong>' +
            (!sk.unlocked ? '<span class="v15-skin-hint">' + escHtml(sk.hint || "Desbloqueie primeiro") + '</span>' : '<small>' + escHtml(sk.artStatus || "Arte") + '</small>') +
            '</button>';
        });
        tabContent += '</div>';

        // Painel explícito de separação: Pré-visualização vs Equipamento Real
        tabContent +=
          '<div class="v15-preview-banner ' + previewInfo.state + '">' +
            '<div class="row">' +
              '<span>Prévia: <b>' + escHtml(previewInfo.name) + '</b></span>' +
              '<span class="v15-skin-state ' + previewInfo.state + '">' +
                (previewInfo.state === "equipped" ? "Equipada" : previewInfo.state === "unlocked" ? "Desbloqueada" : "🔒 Bloqueada") +
              '</span>' +
            '</div>' +
            (!previewInfo.unlocked
              ? '<small class="v15-skin-hint">Requisito: ' + escHtml(previewInfo.hint || "Desbloqueie esta skin antes de equipar.") + '</small>' +
                '<button type="button" class="v15-btn-ghost" id="pg-equip-locked-btn">🔒 Bloqueada — Não Pode Equipar</button>'
              : (previewInfo.equipped
                  ? '<button type="button" class="v15-btn-ghost" disabled>✓ Skin Ativa</button>'
                  : '<button type="button" class="v15-btn-gold" id="pg-equip-skin-btn">Equipar Skin</button>')) +
          '</div>';
      } else if (galleryTab === "race") {
        tabContent =
          '<div class="pg-race-box">' +
          '  <h4 style="color:' + race.color + '">' + race.icon + ' ' + escHtml(race.name) + ' · Nv ' + getRaceLevel(race.id) + '</h4>' +
          '  <p>' + escHtml(race.lore) + '</p>' +
          '  <div class="pg-kv"><div><span>Passiva</span><b>' + escHtml(race.passiveName) + '</b></div></div>' +
          '  <small>' + escHtml(race.passiveDesc) + '</small>' +
          '  <div class="pg-syn">' + escHtml(race.synergyDesc) + '</div>' +
          '</div>';
      } else if (galleryTab === "anims") {
        tabContent = '<div class="pg-anim-panel">';
        ANIM_LIST.forEach(function (an) {
          tabContent += '<button type="button" class="' + (viewerAnim === an ? "on" : "") + '" data-anim="' + an + '">' + ANIM_LABELS[an] + '</button>';
        });
        tabContent += '</div><small class="pg-honest-note">Palco 3D real em WebGL (Three.js offline); heroína animada com arte V15.</small>';
      }

      right.innerHTML =
        '<div class="pg-hero-head">' +
        '  <span class="pg-el-badge" style="border-color:' + el.color + ';color:' + el.color + '">' + el.icon + '</span>' +
        '  <div><h3>' + escHtml(h.n) + '</h3>' + renderStars(getRarityStars(gallerySelHero), h.divine) + '</div>' +
        '  <button type="button" class="pg-fav-btn ' + (isFav ? "on" : "") + '" id="pg-fav" title="Favoritar">' + (isFav ? "★" : "☆") + '</button>' +
        '</div>' +
        '<div class="pg-tabs">' +
        '  <button type="button" data-t="info" class="' + (galleryTab === "info" ? "on" : "") + '">Informações</button>' +
        '  <button type="button" data-t="skins" class="' + (galleryTab === "skins" ? "on" : "") + '">Skins</button>' +
        '  <button type="button" data-t="race" class="' + (galleryTab === "race" ? "on" : "") + '">Raça</button>' +
        '  <button type="button" data-t="anims" class="' + (galleryTab === "anims" ? "on" : "") + '">Animações</button>' +
        '</div>' +
        '<div class="pg-tab-body">' + tabContent + '</div>' +
        '<div class="pg-actions">' +
        '  <button type="button" class="pira-btn-primary" id="pg-evo">⬆ Evoluir</button>' +
        '  <button type="button" class="pira-btn-gold" id="pg-detail">Ver Detalhes</button>' +
        '</div>';
      right.scrollTop = prevRightScroll;

      right.querySelector("#pg-fav").onclick = function () {
        favHero = gallerySelHero;
        keep("favHero", favHero);
        piraToast(h.n + " definida como favorita no Lobby!");
        updateGalleryInPlace();
      };
      right.querySelectorAll(".pg-tabs button").forEach(function (b) {
        b.onclick = function () { galleryTab = b.dataset.t; updateGalleryInPlace(); };
      });
      right.querySelectorAll(".pg-skin-card").forEach(function (b) {
        b.onclick = function () {
          // APENAS pré-visualiza! Nunca altera eqs[k] diretamente!
          galleryPreviewSkin = Number(b.dataset.sid);
          updateGalleryInPlace();
        };
      });
      var eqBtn = right.querySelector("#pg-equip-skin-btn");
      if (eqBtn) {
        eqBtn.onclick = function () {
          var res = typeof equipSkin === "function" ? equipSkin(gallerySelHero, galleryPreviewSkin) : { ok: false, reason: "Erro interno" };
          piraToast(res.ok ? ("Skin equipada: " + res.name + "!") : res.reason);
          updateGalleryInPlace();
        };
      }
      var lkBtn = right.querySelector("#pg-equip-locked-btn");
      if (lkBtn) {
        lkBtn.onclick = function () {
          var reason = typeof getSkinLockReason === "function" ? getSkinLockReason(gallerySelHero, galleryPreviewSkin) : "Desbloqueie esta skin primeiro.";
          piraToast("Skin bloqueada: " + reason);
        };
      }
      right.querySelectorAll(".pg-anim-panel button").forEach(function (b) {
        b.onclick = function () {
          viewerAnim = b.dataset.anim;
          if (typeof Pira3D !== "undefined" && Pira3D.setAnimation) Pira3D.setAnimation(viewerAnim);
          updateGalleryInPlace();
        };
      });
      right.querySelector("#pg-evo").onclick = function () { openEvolutionHub(gallerySelHero); };
      right.querySelector("#pg-detail").onclick = function () { openCharacterViewer(gallerySelHero); };
    }

    updateGalleryInPlace();
  }

  // ===== 3. FICHA COMPLETA DA GUARDIÃ (6 ABAS — INSPIRADA NA REFERÊNCIA B!) =====
  function openCharacterViewer(heroId, tabOverride) {
    currentScreen = "viewer";
    if (heroId != null && H[heroId]) gallerySelHero = heroId;
    if (tabOverride) viewerTab = tabOverride;
    var k = gallerySelHero;
    var h = H[k] || H[2];
    var race = getHeroRace(k);
    var el = getElementInfo(k);
    var stats = getHeroCombatStats(k, 1, 1);
    var evoLv = getHeroEvoLevel(k);
    var loreEntry = (typeof HERO_LORE !== "undefined" && HERO_LORE[k]) || null;
    var eqCur = eqs[k] || 0;
    setScreenClass("pira-viewer");
    activate3DStage(k, "gallery", viewerAnim, eqCur);

    var tabs = [
      ["overview", "Visão Geral"],
      ["story", "História"],
      ["relations", "Relações"],
      ["combat", "Combate"],
      ["gear", "Equipamentos"],
      ["skins", "Skins"],
    ];

    var top = document.createElement("header");
    top.className = "pg-header pv-refb-header";
    var tabHtml = '<div class="pv-tab-strip">';
    tabs.forEach(function (t) {
      tabHtml += '<button type="button" data-vt="' + t[0] + '" class="' + (viewerTab === t[0] ? "on" : "") + '">' + t[1] + '</button>';
    });
    tabHtml += '</div>';
    top.innerHTML =
      '<div class="pg-h-left">' +
      '  <button type="button" class="pira-back-btn" id="pv-back">←</button>' +
      '  <div><h2>' + escHtml(h.n) + ' ' + renderStars(getRarityStars(k), h.divine) + '</h2>' +
      '  <small style="color:' + race.color + '">' + race.icon + ' ' + escHtml(race.name) + ' · ' + el.icon + ' ' + el.name + (h.divine ? " · DIVINA" : h.infiniteExclusive ? " · INFINITO" : " · Nv " + lv(k)) + ' · Evo ' + evoLv + '</small></div>' +
      '</div>' +
      tabHtml +
      '<div class="pv-nav-btns">' +
      '  <button type="button" class="pira-chip-btn" id="pv-prev">◀</button>' +
      '  <button type="button" class="pira-chip-btn" id="pv-next">▶</button>' +
      '  <button type="button" class="pira-chip-btn" id="pv-mode">' + (uiMode3d ? "3D" : "2D") + '</button>' +
      '</div>';
    M.appendChild(top);
    top.querySelector("#pv-back").onclick = function () { openGallery3D(k); };
    top.querySelector("#pv-prev").onclick = function () { openCharacterViewer((k - 1 + H.length) % H.length); };
    top.querySelector("#pv-next").onclick = function () { openCharacterViewer((k + 1) % H.length); };
    top.querySelector("#pv-mode").onclick = function () { toggle3DMode(function () { openCharacterViewer(k); }); };
    top.querySelectorAll(".pv-tab-strip button").forEach(function (b) {
      b.onclick = function () { openCharacterViewer(k, b.dataset.vt); };
    });

    // Floating Left Quick Nav (Ref B!)
    var lRail = document.createElement("aside");
    lRail.className = "pv-left-actions";
    lRail.innerHTML =
      '<button type="button" class="pira-chip-btn" id="pvl-fav">' + (favHero === k ? "★ Favorita" : "☆ Favoritar") + '</button>' +
      '<button type="button" class="pira-chip-btn" id="pvl-evo">⬆ Evolução (' + evoLv + '/3)</button>' +
      '<button type="button" class="pira-chip-btn" id="pvl-face">🔍 Close Rosto</button>' +
      '<button type="button" class="pira-chip-btn" id="pvl-arena">✦ Arena</button>';
    M.appendChild(lRail);
    lRail.querySelector("#pvl-fav").onclick = function () {
      favHero = k; keep("favHero", favHero); piraToast(h.n + " definida como favorita!"); openCharacterViewer(k);
    };
    lRail.querySelector("#pvl-evo").onclick = function () { openEvolutionHub(k); };
    lRail.querySelector("#pvl-face").onclick = function () { window.Pira3D && Pira3D.setCameraPreset("closeup"); };
    lRail.querySelector("#pvl-arena").onclick = cycleArenaTheme;

    // Right Tab Panel (Ref B!)
    var info = document.createElement("aside");
    info.className = "pv-stats-col";
    var body = "";
    if (viewerTab === "overview") {
      body =
        '<div class="pv-card"><h4>Sobre ' + escHtml(h.n) + '</h4><p>' + escHtml(loreEntry ? loreEntry.persona : (DS[k] || "")) + '</p></div>' +
        '<div class="pv-card"><h4>Atributos Reais</h4><div class="pg-kv">' +
        '  <div><span>HP Ref.</span><b>' + stats.hpLabel + '</b></div>' +
        '  <div><span>ATQ</span><b>' + stats.dmg + '</b></div>' +
        '  <div><span>DEF Ref.</span><b>' + stats.defLabel + '</b></div>' +
        '  <div><span>Alcance</span><b>' + stats.range + '</b></div>' +
        '  <div><span>Vel. Atq</span><b>' + (1 / stats.cd).toFixed(2) + '/s</b></div>' +
        '  <div><span>Crítico</span><b>' + Math.round(stats.crit * 100) + '%</b></div>' +
        '</div></div>' +
        '<div class="pv-card"><h4>Habilidades</h4><div class="pv-skills">' +
        '  <span><b>Passiva:</b> ' + escHtml(race.passiveName) + '</span>' +
        '  <span><b>Especial:</b> ' + escHtml(h.s || "Golpe") + '</span>' +
        '  <span><b>Suprema:</b> ' + escHtml(h.ultName || "Ascensão") + '</span>' +
        '</div></div>';
    } else if (viewerTab === "story") {
      body =
        '<div class="pv-card"><h4>' + escHtml(loreEntry ? loreEntry.title : h.n) + '</h4><p>' + escHtml(loreEntry ? loreEntry.story : (DS[k] || "")) + '</p></div>' +
        '<div class="pv-card"><h4>Objetivo</h4><p>' + escHtml(loreEntry ? loreEntry.goal : "Proteger o Cristal de Íria.") + '</p></div>' +
        '<div class="pv-card"><h4>Conexão com o Cristal</h4><p>' + escHtml(loreEntry ? loreEntry.crystal : "Ressonância arcana pura.") + '</p></div>' +
        '<div class="pv-card"><h4>Segredo</h4><p>' + escHtml(loreEntry ? loreEntry.secret : "Desbloqueada em jornadas profundas.") + '</p></div>';
    } else if (viewerTab === "relations") {
      var rels = (loreEntry && loreEntry.rels) || [[2, "Aliada", "Compartilha a vigília do Cristal."]];
      body = '<div class="pv-card"><h4>Relações em Íria</h4><div class="pv-rel-list">';
      rels.forEach(function (rl) {
        var rh = H[rl[0]];
        if (!rh) return;
        body += '<button type="button" class="pv-rel-row" data-rid="' + rl[0] + '">' + renderPortrait(rl[0], "ph-mini-img") + '<div><strong>' + escHtml(rh.n) + ' · ' + escHtml(rl[1]) + '</strong><small>' + escHtml(rl[2]) + '</small></div></button>';
      });
      body += '</div></div>';
    } else if (viewerTab === "combat") {
      body =
        '<div class="pv-card"><h4>Desempenho em Batalha</h4><div class="pg-kv">' +
        '  <div><span>Classe</span><b>' + ["Guerreira", "Atiradora", "Maga Área", "Controle", "Suporte", "Economia", "Invocadora"][h.ty || 0] + '</b></div>' +
        '  <div><span>Custo em Campo</span><b>' + h.c + ' ouro</b></div>' +
        '  <div><span>Área / Splash</span><b>' + (h.sp ? (h.sp + stats.spAdd) + "px" : "Alvo único") + '</b></div>' +
        '  <div><span>Alvo Aéreo</span><b>' + (h.air ? "Sim" : "Não") + '</b></div>' +
        '  <div><span>Mult. Suprema</span><b>×' + stats.ultMult.toFixed(2) + '</b></div>' +
        '  <div><span>Bônus Ouro</span><b>+' + Math.round((stats.goldMult - 1) * 100) + '%</b></div>' +
        '</div></div>' +
        '<div class="pv-card"><h4>Sinergia Racial</h4><p>' + escHtml(race.synergyDesc) + '</p></div>';
    } else if (viewerTab === "gear") {
      var gr = loreEntry && loreEntry.gear;
      body =
        '<div class="pv-card"><h4>Relíquia Assinatura</h4>' +
        (gr
          ? '<strong>' + escHtml(gr.name) + '</strong><small style="display:block;color:var(--pira-gold);margin:3px 0">' + escHtml(gr.slot + " · " + gr.rarity) + '</small><p>' + escHtml(gr.stat) + ' — ' + escHtml(gr.desc) + '</p>'
          : '<p>Compatível com relíquias da aba Equipamentos.</p>') +
        '<button type="button" class="pira-btn-primary" id="pv-open-bag" style="margin-top:8px;width:100%">Abrir Inventário</button></div>';
    } else if (viewerTab === "skins") {
      var sList = typeof skinlist === "function" ? skinlist(k) : [0];
      body = '<div class="pv-card"><h4>Skins de ' + escHtml(h.n) + ' (' + sList.length + ')</h4><div class="pg-skin-grid">';
      sList.forEach(function (sid) {
        var skInfo = typeof skin === "function" ? skin(k, sid) : ["Original", "#fff", "#777"];
        var sc = typeof customSkinInfo === "function" ? customSkinInfo(sid) : null;
        var extra = (typeof EXTRA_SKIN_MAP !== "undefined" && EXTRA_SKIN_MAP[sid]) || null;
        var isEq = eqCur === sid;
        var thumb = sc ? getHeroThumbArt(k, sid) : getHeroDisplayArt(k, 0);
        body +=
          '<button type="button" class="pg-skin-card ' + (isEq ? "on" : "") + '" data-sid="' + sid + '">' +
          (thumb ? '<img src="' + thumb + '" alt="">' : '<span class="pg-sk-swatch" style="background:' + skInfo[1] + '"></span>') +
          '<strong>' + escHtml(skInfo[0]) + '</strong>' +
          '<small>' + (isEq ? "✔ EQUIPADA" : (sc ? sc.rarity || "Arte WebP" : extra ? "Procedural" : sid === 0 ? "Base" : "Variante")) + '</small>' +
          '</button>';
      });
      body += '</div></div>';
    }
    info.innerHTML = body;
    M.appendChild(info);

    info.querySelectorAll(".pv-rel-row").forEach(function (b) {
      b.onclick = function () { openCharacterViewer(Number(b.dataset.rid), "overview"); };
    });
    var ob = info.querySelector("#pv-open-bag");
    if (ob) ob.onclick = function () { deactivate3DStage(); gear(); };
    info.querySelectorAll(".pg-skin-card").forEach(function (b) {
      b.onclick = function () {
        var sid = Number(b.dataset.sid);
        var res = typeof equipSkin === "function" ? equipSkin(k, sid) : { ok: false, reason: "Skin bloqueada." };
        if (!res.ok) {
          piraToast(res.reason || "Você precisa desbloquear esta skin primeiro.");
          return;
        }
        if (typeof Pira3D !== "undefined" && Pira3D.setHero) Pira3D.setHero(getHeroInfoFor3D(k, sid));
        piraToast("Skin equipada: " + res.name + "!");
        openCharacterViewer(k, "skins");
      };
    });

    var dock = document.createElement("div");
    dock.className = "pv-anim-dock";
    ANIM_LIST.forEach(function (an) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = viewerAnim === an ? "on" : "";
      b.textContent = ANIM_LABELS[an];
      b.onclick = function () {
        viewerAnim = an;
        if (typeof Pira3D !== "undefined" && Pira3D.setAnimation) Pira3D.setAnimation(an);
        dock.querySelectorAll("button").forEach(function (x) { x.classList.remove("on"); });
        b.classList.add("on");
      };
      dock.appendChild(b);
    });
    M.appendChild(dock);
  }

  // ===== 4. HUB DE 12 RAÇAS =====
  function openRacesHub() {
    currentScreen = "races";
    deactivate3DStage();
    setScreenClass("pira-hub pira-hub-races");
    var r = RACE_MAP[selectedRaceId] || RACES[0];
    var rLv = getRaceLevel(r.id);
    var members = [];
    for (var i = 0; i < H.length; i++) {
      if (H[i] && getHeroRaceId(i) === r.id) members.push(i);
    }

    var html =
      '<div class="ph-header">' +
      '  <button type="button" class="pira-back-btn" id="ph-back">←</button>' +
      '  <div><h2>12 Raças de Íria</h2><small>Passivas ativas, sinergias em campo e progressão por uso</small></div>' +
      '</div>' +
      '<div class="ph-split">' +
      '  <div class="ph-list">';
    RACES.forEach(function (rc) {
      html +=
        '<button type="button" data-rid="' + rc.id + '" class="ph-race-item ' + (rc.id === r.id ? "on" : "") + '" style="--rc:' + rc.color + '">' +
        '  <i>' + rc.icon + '</i><div><strong>' + escHtml(rc.name) + '</strong><small>Nv ' + getRaceLevel(rc.id) + '</small></div>' +
        '</button>';
    });
    html +=
      '  </div>' +
      '  <div class="ph-detail" style="--rc:' + r.color + '">' +
      '    <div class="ph-d-head"><i>' + r.icon + '</i><div><h3>' + escHtml(r.name) + '</h3><span>' + escHtml(r.origin) + ' · Nível Racial ' + rLv + '/10</span></div></div>' +
      '    <p>' + escHtml(r.lore) + '</p>' +
      '    <div class="ph-info-grid">' +
      '      <div><strong>Características Visuais</strong><p>' + escHtml(r.traits) + '</p></div>' +
      '      <div><strong>Afinidade</strong><p>' + escHtml(r.affinity) + '</p></div>' +
      '      <div><strong>Passiva: ' + escHtml(r.passiveName) + '</strong><p>' + escHtml(r.passiveDesc) + '</p></div>' +
      '      <div><strong>Sinergia (2+ em campo)</strong><p>' + escHtml(r.synergyDesc) + '</p></div>' +
      '    </div>' +
      '    <h4>Representantes (' + members.length + ')</h4>' +
      '    <div class="ph-member-row">';
    members.forEach(function (mid) {
      html += '<button type="button" class="ph-member" data-hid="' + mid + '">' + renderPortrait(mid, "ph-mem-img") + '<span>' + escHtml(H[mid].n) + '</span></button>';
    });
    html += '    </div></div></div>';
    M.innerHTML = html;
    M.querySelector("#ph-back").onclick = piraLobby;
    M.querySelectorAll(".ph-race-item").forEach(function (b) {
      b.onclick = function () { selectedRaceId = b.dataset.rid; openRacesHub(); };
    });
    M.querySelectorAll(".ph-member").forEach(function (b) {
      b.onclick = function () { openGallery3D(Number(b.dataset.hid)); };
    });
  }

  // ===== 5. HUB DE PERSONAGENS DIVINOS =====
  function openDivinesHub() {
    currentScreen = "divines";
    deactivate3DStage();
    setScreenClass("pira-hub pira-divine-bg");
    var divs = typeof getDivineHeroes === "function" ? getDivineHeroes() : [];

    var html =
      '<div class="ph-header">' +
      '  <button type="button" class="pira-back-btn" id="ph-back">←</button>' +
      '  <div><h2>Santuário dos Divinos</h2><small>8 Entidades Primordiais — desbloqueadas por Fragmentos em Raids Offline</small></div>' +
      '</div>' +
      '<div class="ph-card-grid">';
    divs.forEach(function (d) {
      var curF = (typeof divFrags !== "undefined" && divFrags[d.id]) || 0;
      var req = d.fragReq || 20;
      var pct = Math.min(100, Math.round((curF / req) * 100));
      var unl = !locked(d);
      html +=
        '<div class="ph-div-card ' + (unl ? "unlocked" : "") + '">' +
        '  <div class="ph-div-top">' + renderPortrait(d.id, "ph-div-img") +
        '    <div><span class="ph-tag-div">DIVINA</span><h3>' + escHtml(d.n) + '</h3><small>' + escHtml(d.divineDomain) + '</small></div>' +
        '  </div>' +
        '  <p>' + escHtml(DS[d.id] || "") + '</p>' +
        '  <div class="ph-prog"><i style="width:' + pct + '%"></i></div>' +
        '  <div class="ph-div-foot"><span>' + (unl ? "✦ Despertada" : "Fragmentos: " + curF + "/" + req) + '</span>' +
        '  <button type="button" class="pira-chip-btn" data-id="' + d.id + '" data-raid="' + (d.unlock ? d.unlock.raidId : "divina") + '">' + (unl ? "Ver 3D" : "Raid") + '</button></div>' +
        '</div>';
    });
    html += '</div>';
    M.innerHTML = html;
    M.querySelector("#ph-back").onclick = piraLobby;
    M.querySelectorAll(".ph-div-foot button").forEach(function (b) {
      b.onclick = function () {
        var id = Number(b.dataset.id);
        if (!locked(H[id])) openGallery3D(id);
        else { selectedRaidId = b.dataset.raid; openRaidsHub(); }
      };
    });
  }

  // ===== 6. HUB DE RAIDS OFFLINE =====
  function openRaidsHub() {
    currentScreen = "raids";
    deactivate3DStage();
    setScreenClass("pira-hub pira-hub-raids");
    var r = RAIDS.find(function (x) { return x.id === selectedRaidId; }) || RAIDS[0];
    var maxDiff = getRaidUnlockedDiff(r.id);
    var wins = (raidData.wins && raidData.wins[r.id]) || 0;
    var bestT = raidData.bestTime && raidData.bestTime[r.id];

    var html =
      '<div class="ph-header">' +
      '  <button type="button" class="pira-back-btn" id="ph-back">←</button>' +
      '  <div><h2>Raids Offline</h2><small>7 Chefes Multi-Fase · 3 Dificuldades · Recompensas Garantidas Locais</small></div>' +
      '</div>' +
      '<div class="ph-split">' +
      '  <div class="ph-list">';
    RAIDS.forEach(function (rd) {
      var w = (raidData.wins && raidData.wins[rd.id]) || 0;
      html +=
        '<button type="button" data-rid="' + rd.id + '" class="ph-race-item ' + (rd.id === r.id ? "on" : "") + '" style="--rc:' + rd.color + '">' +
        '  <i>' + rd.icon + '</i><div><strong>' + escHtml(rd.name) + '</strong><small>' + w + ' vitória(s)</small></div>' +
        '</button>';
    });
    html +=
      '  </div>' +
      '  <div class="ph-detail" style="--rc:' + r.color + '">' +
      '    <div class="ph-d-head"><i>' + r.icon + '</i><div><h3>' + escHtml(r.name) + '</h3><span>Chefe: ' + escHtml(r.bossName) + ' · ' + r.waves + ' ondas · 3 fases</span></div></div>' +
      '    <p>' + escHtml(r.desc) + '</p>' +
      '    <div class="ph-kv-row"><span>Vitórias: <b>' + wins + '</b></span><span>Melhor tempo: <b>' + (bestT ? bestT + "s" : "—") + '</b></span></div>' +
      '    <h4>Recompensas Base</h4>' +
      '    <div class="ph-rew-row">' +
      '      <span class="pt-pill">◆ ' + r.rewards.cris + '</span>' +
      '      <span class="pt-pill">⬡ ' + r.rewards.ore + '</span>';
    Object.keys(r.rewards.mats || {}).forEach(function (mid) {
      html += '<span class="pt-pill">' + (MAT_MAP[mid] ? MAT_MAP[mid].icon : "•") + ' ' + r.rewards.mats[mid] + ' ' + escHtml(MAT_MAP[mid] ? MAT_MAP[mid].name : mid) + '</span>';
    });
    if (r.rewards.divFrags) {
      html += '<span class="pt-pill is-div">✦ +' + r.rewards.divFrags[1] + ' Frag. ' + escHtml(H[r.rewards.divFrags[0]] ? H[r.rewards.divFrags[0]].n : "") + '</span>';
    }
    html += '    </div><h4>Iniciar Dificuldade</h4><div class="ph-diff-row">';
    RAID_DIFFS.forEach(function (df, idx) {
      var lockedD = idx > maxDiff;
      html +=
        '<button type="button" class="pira-btn-primary ' + (lockedD ? "locked" : "") + '" data-diff="' + idx + '" ' + (lockedD ? "disabled" : "") + '>' +
        escHtml(df.name) + ' <small>×' + df.rewMult + ' loot</small></button>';
    });
    html += '</div>';
    var hist = (raidData.history || []).slice(-5).reverse();
    if (hist.length) {
      html += '<h4>Histórico Local Recente</h4><div class="ph-hist">';
      hist.forEach(function (hi) {
        html += '<div><span>' + escHtml(hi.name) + ' · ' + escHtml(hi.diff) + '</span><b>' + hi.time + 's</b></div>';
      });
      html += '</div>';
    }
    html += '  </div></div>';
    M.innerHTML = html;
    M.querySelector("#ph-back").onclick = piraLobby;
    M.querySelectorAll(".ph-race-item").forEach(function (b) {
      b.onclick = function () { selectedRaidId = b.dataset.rid; openRaidsHub(); };
    });
    M.querySelectorAll(".ph-diff-row button").forEach(function (b) {
      b.onclick = function () { deactivate3DStage(); startRaid(r.id, Number(b.dataset.diff)); };
    });
  }

  // ===== 7. HUB DE EVOLUÇÕES FUNCIONAIS =====
  function openEvolutionHub(heroId) {
    currentScreen = "evo";
    if (heroId != null && H[heroId]) selectedEvoHero = heroId;
    var k = selectedEvoHero;
    var h = H[k] || H[2];
    var curTier = getHeroEvoLevel(k);
    var nextTier = Math.min(3, curTier + 1);
    var check = canEvolveHero(k);
    var curStats = getHeroCombatStats(k, 1, 1);
    var nextBonus = EVO_TIERS[nextTier];

    deactivate3DStage();
    setScreenClass("pira-hub pira-hub-evo");

    var html =
      '<div class="ph-header">' +
      '  <button type="button" class="pira-back-btn" id="ph-back">←</button>' +
      '  <div><h2>Evolução das Guardiãs</h2><small>Alterações permanentes de dano, alcance, área, escudo e aura em combate</small></div>' +
      '</div>' +
      '<div class="ph-split">' +
      '  <div class="ph-list ph-hero-pick">';
    for (var i = 0; i < H.length; i++) {
      if (!H[i] || locked(H[i])) continue;
      html +=
        '<button type="button" data-hid="' + i + '" class="ph-race-item ' + (i === k ? "on" : "") + '">' +
        renderPortrait(i, "ph-mini-img") +
        '<div><strong>' + escHtml(H[i].n) + '</strong><small>Evo ' + getHeroEvoLevel(i) + '/3</small></div>' +
        '</button>';
    }
    html +=
      '  </div>' +
      '  <div class="ph-detail">' +
      '    <div class="ph-evo-stage">' +
      '      <div class="ph-evo-box"><span>' + escHtml(EVO_TIERS[curTier].name) + '</span>' + renderPortrait(k, "ph-evo-img") + '<b>ATQ ' + curStats.dmg + ' · ALC ' + curStats.range + '</b></div>' +
      '      <div class="ph-evo-arrow">➜</div>' +
      '      <div class="ph-evo-box next" style="--rc:' + nextBonus.color + '"><span>' + escHtml(curTier >= 3 ? "MÁXIMO" : nextBonus.name) + '</span>' + renderPortrait(k, "ph-evo-img glow") + '<b>' + (curTier >= 3 ? "Forma Mítica Ativa" : "+" + Math.round(nextBonus.dmg * 100) + "% Dano · +" + Math.round(nextBonus.range * 100) + "% Alc") + '</b></div>' +
      '    </div>' +
      '    <p class="ph-perk-note">' + escHtml(curTier >= 3 ? EVO_TIERS[3].perk : nextBonus.perk) + '</p>' +
      '    <h4>Custos Necessários</h4><div class="ph-rew-row">';
    if (curTier >= 3) {
      html += '<span class="pt-pill">✦ Evolução Máxima Atingida</span>';
    } else {
      Object.keys(check.cost).forEach(function (cid) {
        var need = check.cost[cid];
        var have = cid === "cris" ? cris : (mats[cid] || 0);
        var label = cid === "cris" ? "Fragmentos" : (MAT_MAP[cid] ? MAT_MAP[cid].name : cid);
        html += '<span class="pt-pill ' + (have < need ? "lack" : "") + '">' + escHtml(label) + ': ' + have + '/' + need + '</span>';
      });
    }
    html += '</div>' +
      '<button type="button" class="pira-cta-play" id="ph-do-evo" ' + (check.ok ? "" : "disabled") + '>' +
      '  <span class="pc-txt"><strong>' + (curTier >= 3 ? "Forma Mítica Completa" : (check.ok ? "Evoluir " + escHtml(h.n) : escHtml(check.reason))) + '</strong></span>' +
      '</button>' +
      '  </div></div>';
    M.innerHTML = html;
    M.querySelector("#ph-back").onclick = piraLobby;
    M.querySelectorAll(".ph-hero-pick button").forEach(function (b) {
      b.onclick = function () { openEvolutionHub(Number(b.dataset.hid)); };
    });
    M.querySelector("#ph-do-evo").onclick = function () {
      var res = evolveHero(k);
      if (res && res.ok) {
        piraToast(h.n + " evoluiu para " + res.tier.name + "!");
        openEvolutionHub(k);
      }
    };
  }

  // ===== 8. INVENTÁRIO VISUAL PREMIUM (PIRA V12 — ZERO EMOJIS GENÉRICOS!) =====
  function buildInventoryEntries() {
    var list = [];
    var matOrigin = {
      cristal_ancestral: ["Campanha & Infinito", "Capítulos 1–13 / Ondas 5+"],
      nucleo_elemental: ["Chefes & Raid Elemental", "Fases 1+ / Raid Elemental"],
      essencia_astral: ["Raids Celestiais", "Fases 5+ / Raid Celestial"],
      coracao_dragao: ["Vulcão & Dragões", "Fases 3+ / Raid Dracônica"],
      reliquia_eclipse: ["Abismo & Eclipse", "Fases 7+ / Raid Abissal"],
      frag_dimensional: ["Fenda Dimensional", "Raid Dimensional"],
      nucleo_divino: ["Santuário Divino", "Raid Divina"],
    };
    var matRarity = {
      cristal_ancestral: [1, "Raro", "#9ee8ff"],
      nucleo_elemental: [2, "Épico", "#58d4ff"],
      essencia_astral: [2, "Épico", "#c99bff"],
      coracao_dragao: [3, "Lendário", "#ff7448"],
      reliquia_eclipse: [3, "Lendário", "#f05cb0"],
      frag_dimensional: [3, "Lendário", "#7f8bff"],
      nucleo_divino: [4, "Divino", "#ffd96b"],
    };
    // Moedas especiais
    list.push({
      key: "res_cris", cat: "moeda", name: "Fragmentos de Cristal", qty: cris || 0,
      rarityRank: 4, rarity: "Lendário", color: "#80e8ff",
      img: typeof getItemArtUrl === "function" ? getItemArtUrl("cris", "#80e8ff", "#3448c8") : "",
      origin: "Fases, Raids e Roleta", stage: "Todos os modos", usedBy: "Invocações, Evoluções e Fusão",
      desc: "Moeda mística obtida em todas as vitórias. Usada para evoluir heroínas, invocar skins e executar fusões.",
    });
    list.push({
      key: "res_ore", cat: "moeda", name: "Minério Estelar", qty: ore || 0,
      rarityRank: 2, rarity: "Épico", color: "#a8c0f0",
      img: typeof getItemArtUrl === "function" ? getItemArtUrl("ore", "#9be2ff", "#3d4675") : "",
      origin: "Drops de Campanha e Raids", stage: "Capítulos 1–13", usedBy: "Forja de Equipamentos",
      desc: "Metal estelar utilizado para aprimorar armas, botas e lentes das Guardiãs.",
    });
    // Materiais de Evolução
    MATERIALS.forEach(function (m) {
      var rMeta = matRarity[m.id] || [1, "Raro", m.color];
      var oMeta = matOrigin[m.id] || ["Campanha & Raids", "Todas"];
      list.push({
        key: "mat_" + m.id, cat: "evolucao", name: m.name, qty: mats[m.id] || 0,
        rarityRank: rMeta[0], rarity: rMeta[1], color: rMeta[2],
        img: typeof getItemArtUrl === "function" ? getItemArtUrl(m.id, m.color, "#281450") : "",
        origin: oMeta[0], stage: oMeta[1], usedBy: "Evolução Permanente (Evo 1–3)",
        desc: m.desc,
      });
    });
    // Materiais do Modo Infinito
    if (typeof INF_MATERIALS !== "undefined") {
      INF_MATERIALS.forEach(function (im, idx) {
        list.push({
          key: "inf_" + im.id, cat: "infinito", name: im.name, qty: (typeof infMats !== "undefined" && infMats[im.id]) || 0,
          rarityRank: idx >= 2 ? 4 : 3, rarity: idx >= 2 ? "Mítico" : "Lendário", color: im.color,
          img: typeof getItemArtUrl === "function" ? getItemArtUrl(im.id, im.color, "#1b0e42") : "",
          origin: "Modo Infinito", stage: "Ondas " + (idx === 0 ? "5+" : idx === 1 ? "10+" : idx === 2 ? "20+" : "30+"),
          usedBy: "Fusão & Criação (IDs 60–65)",
          desc: im.desc,
        });
      });
    }
    // Equipamentos reais em bag[]
    if (typeof bag !== "undefined" && bag.length) {
      bag.forEach(function (it, idx) {
        var holder = Object.keys(eqp || {}).find(function (k) { return eqp[k] == idx; });
        var nm = it.name || (IT[it.t] || "Relíquia");
        var rName = ["D · Comum", "C · Incomum", "B · Raro", "A · Épico", "S · Lendário"][it.rk || 0];
        var rCol = RC[it.rk || 0] || "#9ee8ff";
        list.push({
          key: "gear_" + idx, bagIdx: idx, cat: "equipamento",
          name: nm + " +" + (it.lv || 0), qty: 1,
          rarityRank: it.rk || 0, rarity: rName, color: rCol,
          img: typeof getGearArtUrl === "function" ? getGearArtUrl(it.t || 0, it.rk || 0) : "",
          origin: "Saque de Batalha", stage: "Campanha & Dificuldades",
          usedBy: TY[it.ty] + (holder != null && H[holder] ? " · Equipada em " + H[holder].n : " · Disponível"),
          desc: "Concede +" + Math.round(val(it) * 100) + "% de " + (IS[it.t] || "poder") + " para heroínas da classe " + (TY[it.ty] || "Guardiã") + ".",
          isGear: true,
        });
      });
    }
    return list;
  }

  function openInventoryHub() {
    currentScreen = "inventory";
    deactivate3DStage();
    setScreenClass("pira-hub pira-hub-inv");
    var all = buildInventoryEntries();
    var qLow = (invQuery || "").trim().toLowerCase();
    var filtered = all.filter(function (it) {
      if (invCat !== "all" && it.cat !== invCat) return false;
      if (qLow && it.name.toLowerCase().indexOf(qLow) < 0 && it.origin.toLowerCase().indexOf(qLow) < 0) return false;
      return true;
    });
    if (invSort === "rarity") filtered.sort(function (a, b) { return b.rarityRank - a.rarityRank || b.qty - a.qty; });
    else if (invSort === "qty") filtered.sort(function (a, b) { return b.qty - a.qty; });
    else filtered.sort(function (a, b) { return a.name.localeCompare(b.name, "pt-BR"); });

    var sel = filtered.find(function (x) { return x.key === invSelKey; }) || filtered[0] || null;
    if (sel) {
      invSelKey = sel.key;
      invSeen[sel.key] = 1;
      keep("invSeen", invSeen);
    }

    var cats = [
      ["all", "Todos (" + all.length + ")"],
      ["evolucao", "Evolução"],
      ["infinito", "Infinito"],
      ["equipamento", "Equipamentos"],
      ["moeda", "Moedas"],
    ];

    var html =
      '<div class="ph-header">' +
      '  <button type="button" class="pira-back-btn" id="ph-back">←</button>' +
      '  <div><h2>Inventário Real</h2><small>Ilustrações exclusivas · Materiais, Relíquias, Fragmentos & Equipamentos</small></div>' +
      '</div>' +
      '<div class="inv-toolbar">' +
      '  <div class="ph-cat-bar inv-cats">' +
      cats.map(function (c) {
        return '<button type="button" data-icat="' + c[0] + '" class="' + (invCat === c[0] ? "on" : "") + '">' + c[1] + '</button>';
      }).join("") +
      '  </div>' +
      '  <div class="inv-controls">' +
      '    <input type="search" id="inv-search" placeholder="Buscar item..." value="' + escHtml(invQuery) + '">' +
      '    <select id="inv-sort">' +
      '      <option value="rarity" ' + (invSort === "rarity" ? "selected" : "") + '>Raridade</option>' +
      '      <option value="qty" ' + (invSort === "qty" ? "selected" : "") + '>Quantidade</option>' +
      '      <option value="name" ' + (invSort === "name" ? "selected" : "") + '>Nome</option>' +
      '    </select>' +
      '  </div>' +
      '</div>' +
      '<div class="inv-split">' +
      '  <div class="inv-grid">';
    if (!filtered.length) {
      html += '<div class="ph-empty">Nenhum item encontrado para este filtro.</div>';
    }
    filtered.forEach(function (it) {
      var isNew = !invSeen[it.key] && it.qty > 0;
      html +=
        '<button type="button" class="inv-slot ' + (sel && sel.key === it.key ? "on" : "") + (it.qty === 0 ? " empty" : "") + '" data-ikey="' + escHtml(it.key) + '" style="--rc:' + it.color + '">' +
        (isNew ? '<em class="inv-new">NOVO</em>' : '') +
        '  <img src="' + it.img + '" alt="' + escHtml(it.name) + '">' +
        '  <b class="inv-qty">' + formatCompact(it.qty) + '</b>' +
        '  <span class="inv-nm">' + escHtml(it.name) + '</span>' +
        '</button>';
    });
    html += '  </div>';
    html += '  <aside class="inv-detail" style="--rc:' + (sel ? sel.color : "#8c6aff") + '">';
    if (sel) {
      html +=
        '<div class="inv-d-art"><img src="' + sel.img + '" alt="' + escHtml(sel.name) + '"></div>' +
        '<span class="ph-tag-mini">' + escHtml(sel.rarity) + '</span>' +
        '<h3>' + escHtml(sel.name) + '</h3>' +
        '<p>' + escHtml(sel.desc) + '</p>' +
        '<div class="inv-kv">' +
        '  <div><span>Quantidade</span><b>' + formatCompact(sel.qty) + '</b></div>' +
        '  <div><span>Origem</span><b>' + escHtml(sel.origin) + '</b></div>' +
        '  <div><span>Onde obter</span><b>' + escHtml(sel.stage) + '</b></div>' +
        '  <div><span>Usado por</span><b>' + escHtml(sel.usedBy) + '</b></div>' +
        '</div>' +
        (sel.isGear
          ? '<button type="button" class="pira-btn-gold" id="inv-open-gear" style="margin-top:8px">Equipar / Aprimorar</button>'
          : sel.cat === "infinito"
          ? '<button type="button" class="pira-btn-gold" id="inv-open-inf" style="margin-top:8px">Usar na Fusão</button>'
          : sel.cat === "evolucao"
          ? '<button type="button" class="pira-btn-gold" id="inv-open-evo" style="margin-top:8px">Usar em Evoluções</button>'
          : '');
    } else {
      html += '<p>Selecione um item para ver seus detalhes.</p>';
    }
    html += '  </aside></div>';

    M.innerHTML = html;
    M.querySelector("#ph-back").onclick = piraLobby;
    M.querySelectorAll("[data-icat]").forEach(function (b) {
      b.onclick = function () { invCat = b.dataset.icat; openInventoryHub(); };
    });
    var sInput = M.querySelector("#inv-search");
    if (sInput) sInput.oninput = function () { invQuery = sInput.value; openInventoryHub(); var nf = M.querySelector("#inv-search"); if (nf) { nf.focus(); nf.setSelectionRange(nf.value.length, nf.value.length); } };
    var sSel = M.querySelector("#inv-sort");
    if (sSel) sSel.onchange = function () { invSort = sSel.value; openInventoryHub(); };
    M.querySelectorAll("[data-ikey]").forEach(function (b) {
      b.onclick = function () { invSelKey = b.dataset.ikey; openInventoryHub(); };
    });
    var bg = M.querySelector("#inv-open-gear");
    if (bg && sel && sel.bagIdx != null) bg.onclick = function () { deactivate3DStage(); item(sel.bagIdx); };
    var bi = M.querySelector("#inv-open-inf");
    if (bi) bi.onclick = function () { openInfiniteHub("fusion"); };
    var be = M.querySelector("#inv-open-evo");
    if (be) be.onclick = function () { openEvolutionHub(favHero); };
  }

  function openMaterialsHub() {
    openInventoryHub();
  }

  // ===== 8B. HUB DE HISTÓRIA, MITOLOGIA DOS CRISTAIS & RELAÇÕES (PIRA V12) =====
  function openStoryHub(tab) {
    currentScreen = "story";
    if (tab) storyTab = tab;
    deactivate3DStage();
    setScreenClass("pira-hub pira-hub-story");

    var myth = typeof CRYSTAL_MYTHOLOGY !== "undefined" ? CRYSTAL_MYTHOLOGY : { title: "Mitologia", subtitle: "", pillars: [], crystalTypes: [] };
    var chapters = typeof SHARED_CHAPTERS !== "undefined" ? SHARED_CHAPTERS : [];

    var html =
      '<div class="ph-header">' +
      '  <button type="button" class="pira-back-btn" id="ph-back">←</button>' +
      '  <div><h2>História & Mitologia</h2><small>Códice dos Cristais · 6 Capítulos Compartilhados · Relações entre as 66 Guardiãs</small></div>' +
      '</div>' +
      '<div class="ph-cat-bar">' +
      '  <button type="button" data-st="myth" class="' + (storyTab === "myth" ? "on" : "") + '">Mitologia dos Cristais</button>' +
      '  <button type="button" data-st="chapters" class="' + (storyTab === "chapters" ? "on" : "") + '">Capítulos Compartilhados (' + chapters.length + ')</button>' +
      '  <button type="button" data-st="relations" class="' + (storyTab === "relations" ? "on" : "") + '">Mapa de Relações</button>' +
      '</div>';

    if (storyTab === "myth") {
      html += '<div class="st-hero-banner"><h3>' + escHtml(myth.title) + '</h3><p>' + escHtml(myth.subtitle) + '</p></div>';
      html += '<div class="ph-card-grid">';
      (myth.pillars || []).forEach(function (pl) {
        html +=
          '<div class="ph-mat-card" style="--rc:' + pl.color + '">' +
          '  <div><h3>' + escHtml(pl.title) + '</h3><p>' + escHtml(pl.body) + '</p></div>' +
          '</div>';
      });
      html += '</div><h4 class="st-subhead">Os Cinco Cristais Elementais</h4><div class="ph-card-grid">';
      (myth.crystalTypes || []).forEach(function (ct) {
        html +=
          '<div class="ph-mat-card" style="--rc:' + ct.color + '">' +
          '  <img class="st-crys-ico" src="' + (typeof getItemArtUrl === "function" ? getItemArtUrl("cristal_ancestral", ct.color, "#1d0f3e") : "") + '" alt="' + escHtml(ct.name) + '">' +
          '  <div><h3>' + escHtml(ct.name) + '</h3><p>' + escHtml(ct.domain) + ' · Guardiãs: ' + escHtml(ct.guardians) + '</p></div>' +
          '</div>';
      });
      html += '</div>';
    } else if (storyTab === "chapters") {
      html += '<div class="st-ch-list">';
      chapters.forEach(function (ch) {
        html +=
          '<article class="st-ch-card" style="--rc:' + ch.color + '">' +
          '  <div class="st-ch-head"><div><span class="ph-tag-mini">' + escHtml(ch.tag) + '</span><h3>' + escHtml(ch.title) + '</h3><p>' + escHtml(ch.summary) + '</p></div>' +
          '    <div class="st-cast">' + ch.cast.map(function (cid) { return renderPortrait(cid, "st-cast-ava"); }).join("") + '</div>' +
          '  </div>' +
          '  <div class="st-lines">';
        ch.lines.forEach(function (ln) {
          html +=
            '<div class="st-line">' + renderPortrait(ln[0], "st-line-ava") +
            '  <div><strong>' + escHtml(ln[1]) + '</strong><p>“' + escHtml(ln[2]) + '”</p></div>' +
            '</div>';
        });
        html += '  </div></article>';
      });
      html += '</div>';
    } else {
      var relHero = H[storyRelHero] || H[2];
      var loreH = (typeof HERO_LORE !== "undefined" && HERO_LORE[storyRelHero]) || null;
      var rels = (loreH && loreH.rels) || [];
      html += '<div class="ph-split">';
      html += '  <div class="ph-list ph-hero-pick">';
      for (var i = 0; i < H.length; i++) {
        if (!H[i]) continue;
        html +=
          '<button type="button" data-rh="' + i + '" class="ph-race-item ' + (i === storyRelHero ? "on" : "") + '">' +
          renderPortrait(i, "ph-mini-img") +
          '<div><strong>' + escHtml(H[i].n) + '</strong><small>ID ' + i + '</small></div>' +
          '</button>';
      }
      html += '  </div><div class="ph-detail">';
      html +=
        '<div class="ph-d-head">' + renderPortrait(storyRelHero, "ph-evo-img") +
        '  <div><h3>' + escHtml(relHero.n) + '</h3><span>' + escHtml(loreH ? loreH.title : "") + ' · ' + escHtml(loreH ? loreH.origin : "") + '</span></div>' +
        '</div>' +
        '<p>' + escHtml(loreH ? loreH.story : "") + '</p>' +
        '<h4>Conexões & Relações (' + rels.length + ')</h4>' +
        '<div class="ph-card-grid">';
      rels.forEach(function (rl) {
        var tid = rl[0];
        if (!H[tid]) return;
        html +=
          '<button type="button" class="ph-mat-card st-rel-btn" data-rh="' + tid + '" style="--rc:#c985ff">' +
          renderPortrait(tid, "st-cast-ava") +
          '  <div><span class="ph-tag-mini">' + escHtml(rl[1]) + '</span><h3>' + escHtml(H[tid].n) + '</h3><p>' + escHtml(rl[2]) + '</p></div>' +
          '</button>';
      });
      html += '</div></div></div>';
    }

    M.innerHTML = html;
    M.querySelector("#ph-back").onclick = piraLobby;
    M.querySelectorAll("[data-st]").forEach(function (b) {
      b.onclick = function () { openStoryHub(b.dataset.st); };
    });
    M.querySelectorAll("[data-rh]").forEach(function (b) {
      b.onclick = function () { storyRelHero = Number(b.dataset.rh); openStoryHub("relations"); };
    });
  }

  // ===== 9. COFRE DE SKINS SECRETAS & 14 CATEGORIAS =====
  function openSkinsVaultHub() {
    currentScreen = "skins";
    deactivate3DStage();
    setScreenClass("pira-hub pira-hub-skins");
    var all = getAllCatalogSkins();
    var filtered = skinsFilterCat === "Todas" ? all : all.filter(function (s) { return s.category === skinsFilterCat; });

    var html =
      '<div class="ph-header">' +
      '  <button type="button" class="pira-back-btn" id="ph-back">←</button>' +
      '  <div><h2>Skins & Secretas</h2><small>14 categorias · Artes Exclusivas WebP + estilos procedurais desbloqueáveis offline</small></div>' +
      '</div><div class="ph-cat-bar">';
    ["Todas"].concat(SKIN_CATEGORIES).forEach(function (cat) {
      html += '<button type="button" data-cat="' + escHtml(cat) + '" class="' + (skinsFilterCat === cat ? "on" : "") + '">' + escHtml(cat) + '</button>';
    });
    html += '</div><div class="ph-card-grid">';
    if (!filtered.length) {
      html += '<div class="ph-empty">Nenhuma skin cadastrada nesta categoria ainda. Consulte as demais categorias acima!</div>';
    }
    filtered.forEach(function (s) {
      var heroName = H[s.heroId] ? H[s.heroId].n : "#" + s.heroId;
      html +=
        '<div class="ph-skin-card ' + (s.owned ? "owned" : "locked") + '" style="--rc:' + s.accent + '">' +
        '  <div class="ph-skin-art">' +
        (s.src
          ? '<img src="' + s.src + '" alt="' + escHtml(s.name) + '" class="' + (s.owned ? "" : "sil") + '">'
          : '<span class="ph-sk-orb" style="background:radial-gradient(circle,' + s.accent + ',' + s.glow + ')">' + (s.owned ? "✦" : "?") + '</span>') +
        '  </div>' +
        '  <span class="ph-tag-mini">' + escHtml(s.category) + ' · ' + escHtml(s.artStatus) + '</span>' +
        '  <h3>' + escHtml(s.owned ? s.name : (s.isSecret ? "Skin Secreta (" + heroName + ")" : s.name)) + '</h3>' +
        '  <p>' + escHtml(s.owned ? "Desbloqueada para " + heroName : "Dica: " + s.hint) + '</p>' +
        (s.owned ? '<button type="button" class="pira-chip-btn" data-hid="' + s.heroId + '" data-sid="' + s.id + '">Equipar & Ver</button>' : '') +
        '</div>';
    });
    html += '</div>';
    M.innerHTML = html;
    M.querySelector("#ph-back").onclick = piraLobby;
    M.querySelectorAll(".ph-cat-bar button").forEach(function (b) {
      b.onclick = function () { skinsFilterCat = b.dataset.cat; openSkinsVaultHub(); };
    });
    M.querySelectorAll(".ph-skin-card button").forEach(function (b) {
      b.onclick = function () {
        var hid = Number(b.dataset.hid), sid = Number(b.dataset.sid);
        var res = typeof equipSkin === "function" ? equipSkin(hid, sid) : { ok: false, reason: "Skin bloqueada." };
        if (!res.ok) {
          piraToast(res.reason || "Desbloqueie esta skin primeiro.");
          return;
        }
        openGallery3D(hid);
      };
    });
  }

  // ===== 10. RECOMPENSAS DIÁRIAS, PERFIL & RECURSOS ONLINE ("EM BREVE") =====
  function openRewardsHub() {
    currentScreen = "rewards";
    deactivate3DStage();
    setScreenClass("pira-hub");
    var today = new Date().toISOString().slice(0, 10);
    var claimedToday = dailyClaim.lastDay === today;
    var pLv = getPlayerLevel();
    var unlocked = H.filter(function (a) { return a && !locked(a); }).length;

    var html =
      '<div class="ph-header">' +
      '  <button type="button" class="pira-back-btn" id="ph-back">←</button>' +
      '  <div><h2>Recompensas & Perfil Offline</h2><small>Progresso salvo localmente no dispositivo</small></div>' +
      '</div>' +
      '<div class="ph-card-grid">' +
      '  <div class="ph-mat-card" style="--rc:#ffd96b">' +
      '    <div class="ph-mat-ico">🎁</div>' +
      '    <div><h3>Check-in Diário (Offline)</h3><p>Sequência atual: ' + (dailyClaim.streak || 0) + ' dia(s) · Recompensa: +80 Fragmentos & +2 Cristais Ancestrais</p></div>' +
      '    <button type="button" class="pira-btn-gold" id="rw-claim" ' + (claimedToday ? "disabled" : "") + '>' + (claimedToday ? "Resgatado" : "Resgatar") + '</button>' +
      '  </div>' +
      '  <div class="ph-mat-card" style="--rc:#9ee8ff">' +
      '    <div class="ph-mat-ico">★</div>' +
      '    <div><h3>Perfil da Guardiã</h3><p>Nível ' + pLv.lv + ' · ' + unlocked + '/' + H.length + ' heróis · ' + Object.keys(raidData.wins || {}).length + '/7 Raids vencidas · Recorde Infinito ' + best + '</p></div>' +
      '  </div>' +
      '  <div class="ph-mat-card soon" style="--rc:#9b7cff">' +
      '    <div class="ph-mat-ico">☁</div>' +
      '    <div><h3>Ranking Global / Guildas / PvP / Co-op</h3><p>Recursos que exigem servidor externo estão planejados para uma versão futura.</p></div>' +
      '    <span class="ph-soon-tag">EM BREVE</span>' +
      '  </div>' +
      '</div>';
    M.innerHTML = html;
    M.querySelector("#ph-back").onclick = piraLobby;
    M.querySelector("#rw-claim").onclick = function () {
      if (claimedToday) return;
      dailyClaim.lastDay = today;
      dailyClaim.streak = (dailyClaim.streak || 0) + 1;
      cris += 80;
      addMaterial("cristal_ancestral", 2);
      keep("dailyClaim", dailyClaim);
      save();
      piraToast("+80 Fragmentos e +2 Cristais Ancestrais resgatados!");
      openRewardsHub();
    };
  }

  // ===== 11. HUB DO MODO INFINITO, EXCLUSIVOS & FUSÃO SEGURA =====
  function showFusionConfirmModal(recipe) {
    var old = document.getElementById("pira-modal");
    if (old) old.remove();
    var resHero = H[recipe.resultId];
    var check = checkFusionRecipe(recipe);
    var modal = document.createElement("div");
    modal.id = "pira-modal";
    modal.className = "pira-modal-overlay";
    var cats = (check.catalystsUsed || recipe.catalysts).map(function (cid) { return H[cid] ? H[cid].n : "#" + cid; }).join(" + ");
    var costParts = ["◆ " + (recipe.costCris || 0) + " Fragmentos"];
    Object.keys(recipe.costInfMats || {}).forEach(function (mid) {
      costParts.push(INF_MAT_MAP[mid].icon + " " + recipe.costInfMats[mid] + " " + INF_MAT_MAP[mid].name);
    });
    Object.keys(recipe.costMats || {}).forEach(function (mm) {
      costParts.push((MAT_MAP[mm] ? MAT_MAP[mm].icon : "•") + " " + recipe.costMats[mm] + " " + (MAT_MAP[mm] ? MAT_MAP[mm].name : mm));
    });
    modal.innerHTML =
      '<div class="pira-modal-card">' +
      '  <h3>' + (recipe.secret ? "✦ Fusão Secreta" : "Confirmar Fusão") + '</h3>' +
      '  <div class="pm-preview">' + renderPortrait(recipe.resultId, "ph-evo-img glow") +
      '    <div><strong>' + escHtml(resHero ? resHero.n : recipe.name) + '</strong><p>' + escHtml(recipe.desc) + '</p></div>' +
      '  </div>' +
      '  <div class="pm-note">Catalisadoras (<b>preservadas</b>): ' + escHtml(cats) + '</div>' +
      '  <div class="pm-note">Custo consumido: ' + escHtml(costParts.join(" · ")) + '</div>' +
      '  <div class="pm-actions">' +
      '    <button type="button" class="pira-chip-btn" id="pm-cancel">Cancelar</button>' +
      '    <button type="button" class="pira-btn-gold" id="pm-confirm" ' + (check.ok ? "" : "disabled") + '>Confirmar Criação</button>' +
      '  </div>' +
      '</div>';
    document.body.appendChild(modal);
    modal.querySelector("#pm-cancel").onclick = function () { modal.remove(); };
    modal.querySelector("#pm-confirm").onclick = function () {
      var res = executeFusionRecipe(recipe.id);
      if (res && res.ok) {
        modal.innerHTML =
          '<div class="pira-modal-card pm-success">' +
          '  <h3>✦ Criação Concluída!</h3>' +
          '  ' + renderPortrait(res.hero.id, "ph-evo-img glow") +
          '  <strong>' + escHtml(res.hero.n) + ' juntou-se às Guardiãs!</strong>' +
          '  <p>Unidade permanente salva localmente. As catalisadoras foram mantidas.</p>' +
          '  <div class="pm-actions">' +
          '    <button type="button" class="pira-chip-btn" id="pm-done">Continuar</button>' +
          '    <button type="button" class="pira-btn-gold" id="pm-view">Ver na Galeria 3D</button>' +
          '  </div>' +
          '</div>';
        modal.querySelector("#pm-done").onclick = function () { modal.remove(); openInfiniteHub("fusion"); };
        modal.querySelector("#pm-view").onclick = function () { modal.remove(); openGallery3D(res.hero.id); };
      } else {
        piraToast(res ? res.reason : "Falha na fusão");
        modal.remove();
      }
    };
  }

  function openInfiniteHub(tab) {
    currentScreen = "infinite";
    if (tab) infTab = tab;
    deactivate3DStage();
    setScreenClass("pira-hub pira-inf-bg");
    var bestW = Math.max(infData.bestWave || 0, best || 0);
    var infHeroes = getInfiniteHeroes();

    var html =
      '<div class="ph-header">' +
      '  <button type="button" class="pira-back-btn" id="ph-back">←</button>' +
      '  <div><h2>Modo Infinito & Fusão</h2><small>Recorde: Onda ' + bestW + ' · 6 Exclusivos (fora da roleta) · 6 Receitas Reais</small></div>' +
      '  <button type="button" class="pira-btn-gold" id="inf-play-btn" style="margin-left:auto">∞ Jogar Infinito</button>' +
      '</div>' +
      '<div class="ph-cat-bar">' +
      '  <button type="button" data-it="progress" class="' + (infTab === "progress" ? "on" : "") + '">Progresso & Marcos</button>' +
      '  <button type="button" data-it="exclusives" class="' + (infTab === "exclusives" ? "on" : "") + '">Exclusivos (6)</button>' +
      '  <button type="button" data-it="fusion" class="' + (infTab === "fusion" ? "on" : "") + '">Fusão & Criação (6)</button>' +
      '</div>';

    // Always visible Infinite Materials Strip
    html += '<div class="ph-rew-row">';
    INF_MATERIALS.forEach(function (m) {
      html += '<span class="pt-pill" style="border-color:' + m.color + '"><b>' + m.icon + '</b> ' + escHtml(m.name) + ': ' + (infMats[m.id] || 0) + '</span>';
    });
    html += '<span class="pt-pill"><b>◆</b> Fragmentos: ' + formatCompact(cris) + '</span></div>';

    if (infTab === "progress") {
      html += '<div class="ph-card-grid">';
      INF_MILESTONES.forEach(function (ms) {
        var claimed = !!infData.claimedMilestones[ms.wave];
        var ready = canClaimMilestone(ms);
        html +=
          '<div class="ph-div-card ' + (claimed || ready ? "unlocked" : "") + '">' +
          '  <div class="ph-div-top"><div><span class="ph-tag-div">MARCO</span><h3>' + escHtml(ms.label) + '</h3><small>+' + ms.cris + ' Fragmentos' + (ms.heroId ? " · Desperta " + escHtml(H[ms.heroId].n) : "") + '</small></div></div>' +
          '  <div class="ph-prog"><i style="width:' + Math.min(100, Math.round((bestW / ms.wave) * 100)) + '%"></i></div>' +
          '  <div class="ph-div-foot"><span>Onda ' + Math.min(bestW, ms.wave) + '/' + ms.wave + '</span>' +
          '  <button type="button" class="pira-chip-btn" data-claim="' + ms.wave + '" ' + (ready ? "" : "disabled") + '>' + (claimed ? "✔ Resgatado" : ready ? "Resgatar" : "Bloqueado") + '</button></div>' +
          '</div>';
      });
      html += '</div>';
    } else if (infTab === "exclusives") {
      html += '<div class="ph-card-grid">';
      infHeroes.forEach(function (ih) {
        var unl = !locked(ih);
        html +=
          '<div class="ph-div-card ' + (unl ? "unlocked" : "") + '">' +
          '  <div class="ph-div-top">' + renderPortrait(ih.id, "ph-div-img") +
          '    <div><span class="ph-tag-div">' + (ih.secretFusion ? "FUSÃO SECRETA" : "INFINITO") + '</span><h3>' + escHtml(ih.n) + '</h3><small>' + escHtml(ih.ultName) + '</small></div>' +
          '  </div>' +
          '  <p>' + escHtml(DS[ih.id] || "") + '</p>' +
          '  <div class="ph-div-foot"><span>' + (unl ? "✦ Obtida" : escHtml(unlockText(ih))) + '</span>' +
          '  <button type="button" class="pira-chip-btn" data-vid="' + ih.id + '">' + (unl ? "Ver 3D" : "Prévia 3D") + '</button></div>' +
          '</div>';
      });
      html += '</div>';
    } else if (infTab === "fusion") {
      if (!fusionSelId || !FUSION_RECIPES.some(function (x) { return x.id === fusionSelId; })) {
        fusionSelId = FUSION_RECIPES[0].id;
      }
      var selRec = FUSION_RECIPES.find(function (x) { return x.id === fusionSelId; }) || FUSION_RECIPES[0];
      var selCheck = checkFusionRecipe(selRec);
      var selResH = H[selRec.resultId];
      var selAlready = selResH && found[selResH.n];
      html +=
        '<div class="fus-layout">' +
        '  <div class="fus-altar">' +
        '    <div class="fus-ring">' +
        '      <div class="fus-cats">' +
        selRec.catalysts.map(function (c) {
          return '<div class="fus-cat">' + renderPortrait(c, "fus-cat-img") + '<span>' + escHtml(H[c] ? H[c].n : "#" + c) + '</span></div>';
        }).join('<span class="fus-plus">+</span>') +
        '      </div>' +
        '      <div class="fus-arrow">↓</div>' +
        '      <div class="fus-result ' + (selCheck.ok ? "ready" : "") + '">' +
        renderPortrait(selRec.resultId, "fus-res-img") +
        '        <div><span class="fus-kicker">' + (selRec.secret ? "Fusão Secreta" : "Receita do Altar") + '</span>' +
        '        <h3>' + escHtml(selResH ? selResH.n : selRec.name) + '</h3>' +
        '        <p>' + escHtml(selRec.desc) + '</p></div>' +
        '      </div>' +
        '    </div>' +
        '    <div class="fus-action">' +
        '      <span>' + (selAlready ? "Já criada na coleção" : (selCheck.ok ? "Catalisadores prontos!" : escHtml(selCheck.reason))) + '</span>' +
        '      <button type="button" class="pira-btn-primary" data-fuse="' + selRec.id + '" ' + (selAlready ? "disabled" : "") + '>' + (selAlready ? "Obtida" : "Fundir no Altar") + '</button>' +
        '    </div>' +
        '  </div>' +
        '  <div class="fus-list">';
      FUSION_RECIPES.forEach(function (rc) {
        var check = checkFusionRecipe(rc);
        var resH = H[rc.resultId];
        var already = resH && found[resH.n];
        html +=
          '<button type="button" class="fus-pick ' + (rc.id === fusionSelId ? "on " : "") + (check.ok ? "ready" : "") + '" data-fsel="' + rc.id + '">' +
          renderPortrait(rc.resultId, "fus-pick-img") +
          '  <div><strong>' + escHtml(resH ? resH.n : rc.name) + '</strong><small>' + (already ? "Criada" : check.ok ? "Pronta" : "Em progresso") + '</small></div>' +
          '</button>';
      });
      html += '</div></div>';
      var fHist = (fusionData.history || []).slice(-5).reverse();
      if (fHist.length) {
        html += '<div class="pv-card" style="margin-top:12px"><h4>Histórico de Fusões</h4><div class="ph-hist">';
        fHist.forEach(function (fh) {
          html += '<div><span>' + escHtml(fh.name) + '</span><b>Criada</b></div>';
        });
        html += '</div></div>';
      }
    }

    M.innerHTML = html;
    M.querySelector("#ph-back").onclick = piraLobby;
    M.querySelector("#inf-play-btn").onclick = function () {
      deactivate3DStage();
      L = 6;
      M.style.display = "none";
      reset();
    };
    M.querySelectorAll(".ph-cat-bar button").forEach(function (b) {
      b.onclick = function () { openInfiniteHub(b.dataset.it); };
    });
    M.querySelectorAll("[data-claim]").forEach(function (b) {
      b.onclick = function () {
        var res = claimInfiniteMilestone(Number(b.dataset.claim));
        piraToast(res.ok ? res.msg : res.reason);
        openInfiniteHub("progress");
      };
    });
    M.querySelectorAll("[data-vid]").forEach(function (b) {
      b.onclick = function () { openCharacterViewer(Number(b.dataset.vid), "overview"); };
    });
    M.querySelectorAll("[data-fsel]").forEach(function (b) {
      b.onclick = function () { fusionSelId = b.dataset.fsel; openInfiniteHub("fusion"); };
    });
    M.querySelectorAll("[data-fuse]").forEach(function (b) {
      b.onclick = function () {
        var rec = FUSION_RECIPES.find(function (x) { return x.id === b.dataset.fuse; });
        if (rec) showFusionConfirmModal(rec);
      };
    });
  }

  // ===== 12. SELETOR DE MISSÕES & CAPÍTULOS DECORADO POR BIOMA (V13) =====
  function openCampaignHub(idx) {
    currentScreen = "campaign";
    deactivate3DStage();
    var list = typeof CH !== "undefined" ? CH : [];
    if (!list.length) return;
    if (idx != null) campSelIdx = Math.max(0, Math.min(list.length - 1, idx));
    else if (campSelIdx < 0 || campSelIdx >= list.length) campSelIdx = Math.min(done || 0, list.length - 1);

    var ch = list[campSelIdx];
    var mapId = ch[0];
    var lockedCh = campSelIdx > (done || 0);
    var clearedCh = campSelIdx < (done || 0);
    var bm = biomeThemeMeta(mapId);
    var texUrl = biomeArtTex(mapId);
    var difNames = ["Normal", "Difícil", "Pesadelo"];
    var difMult = [1, 1.5, 2.2];
    if (typeof cfg !== "undefined" && idx == null && campDif !== (cfg.dif || 0)) campDif = cfg.dif || 0;
    var rewCris = Math.round((120 + campSelIdx * 35) * difMult[campDif || 0]);
    var rewOre = Math.round((18 + campSelIdx * 5) * difMult[campDif || 0]);

    setScreenClass("pira-hub pira-hub-campaign " + bm.cls);
    var html =
      '<div class="ph-header">' +
      '  <button type="button" class="pira-back-btn" id="ph-back">←</button>' +
      '  <div><h2>Campanha</h2><small>Progresso: ' + Math.min(done || 0, list.length) + '/' + list.length + ' capítulos concluídos</small></div>' +
      '</div>' +
      '<div class="cmp-layout">' +
      '  <section class="cmp-preview ' + bm.cls + '" style="--bc:' + bm.accent + '">' +
      '    <div class="cmp-stage-frame">' +
      '      <img class="cmp-stage-img" src="' + texUrl + '" alt="' + escHtml(ch[1]) + '">' +
      '      <div class="cmp-stage-scrim"></div>' +
      bm.deco +
      '      <div class="cmp-stage-cap">' +
      '        <span class="cmp-kicker">Capítulo ' + (campSelIdx + 1) + ' · ' + escHtml(bm.label) + '</span>' +
      '        <h3>' + escHtml(ch[1]) + '</h3>' +
      '      </div>' +
      '    </div>' +
      '    <p class="cmp-desc">' + escHtml(ch[2]) + '</p>' +
      '    <div class="cmp-meta-row">' +
      '      <span>Estado: <b>' + (lockedCh ? "Bloqueado" : clearedCh ? "Concluído" : "Disponível") + '</b></span>' +
      '      <span>Recompensas: <b>+' + rewCris + ' ◆ · +' + rewOre + ' ⬡</b></span>' +
      '    </div>' +
      '    <div class="cmp-bottom">' +
      '      <div class="cmp-difs">' +
      difNames.map(function (dn, di) {
        return '<button type="button" data-cdif="' + di + '" class="' + (campDif === di ? "on" : "") + '">' + dn + '</button>';
      }).join("") +
      '      </div>' +
      '      <button type="button" class="pira-cta-play cmp-start" id="cmp-go" ' + (lockedCh ? "disabled" : "") + '>' +
      '        <span class="pc-txt"><strong>' + (lockedCh ? "Conclua o capítulo anterior" : "Iniciar Missão") + '</strong></span>' +
      '      </button>' +
      '    </div>' +
      '  </section>' +
      '  <aside class="cmp-strip">';

    list.forEach(function (c, i) {
      var isLock = i > (done || 0);
      var isClear = i < (done || 0);
      html +=
        '<button type="button" class="cmp-card ' + (i === campSelIdx ? "on " : "") + (isLock ? "locked " : "") + (isClear ? "cleared" : "") + '" data-cidx="' + i + '">' +
        '  <img src="' + biomeArtTex(c[0]) + '" alt="" class="cmp-thumb">' +
        '  <div class="cmp-cinfo"><small>Cap. ' + (i + 1) + (isClear ? " · Concluído" : isLock ? " · Bloqueado" : "") + '</small><strong>' + escHtml(c[1]) + '</strong></div>' +
        '</button>';
    });
    html += '  </aside></div>';
    M.innerHTML = html;

    M.querySelector("#ph-back").onclick = piraLobby;
    M.querySelectorAll(".cmp-card").forEach(function (b) {
      b.onclick = function () { openCampaignHub(Number(b.dataset.cidx)); };
    });
    M.querySelectorAll("[data-cdif]").forEach(function (b) {
      b.onclick = function () {
        campDif = Number(b.dataset.cdif);
        if (typeof cfg !== "undefined") { cfg.dif = campDif; if (typeof save === "function") save(); }
        openCampaignHub(campSelIdx);
      };
    });
    var goBtn = M.querySelector("#cmp-go");
    if (goBtn) goBtn.onclick = function () {
      if (lockedCh) return;
      if (typeof cfg !== "undefined") { cfg.dif = campDif; if (typeof save === "function") save(); }
      L = mapId;
      M.style.display = "none";
      if (typeof reset === "function") reset();
    };
  }

  // Expõe API e sobrescreve home/hall de forma segura
  window.piraLobby = piraLobby;
  window.openTeamHub = openTeamHub;
  window.squad = openTeamHub;
  window.setScreenClass = setScreenClass;
  window.openGallery3D = openGallery3D;
  window.openCharacterViewer = openCharacterViewer;
  window.openRacesHub = openRacesHub;
  window.openDivinesHub = openDivinesHub;
  window.openRaidsHub = openRaidsHub;
  window.openEvolutionHub = openEvolutionHub;
  window.openMaterialsHub = openMaterialsHub;
  window.openInventoryHub = openInventoryHub;
  window.openStoryHub = openStoryHub;
  window.openSkinsVaultHub = openSkinsVaultHub;
  window.openRewardsHub = openRewardsHub;
  window.openInfiniteHub = openInfiniteHub;
  window.openCampaignHub = openCampaignHub;
  window.stages = openCampaignHub;
  window.deactivate3DStage = deactivate3DStage;
  window.home = piraLobby;
  window.hall = piraLobby;

  // Se o módulo Three.js terminar de carregar depois do lobby inicial, ativa automaticamente o palco 3D!
  window.addEventListener("pira3d-ready", function () {
    if (currentScreen === "lobby" && M.style.display !== "none" && uiMode3d) {
      activate3DStage(favHero, "lobby", "Idle");
    } else if ((currentScreen === "gallery" || currentScreen === "viewer") && M.style.display !== "none" && uiMode3d) {
      activate3DStage(gallerySelHero, "gallery", viewerAnim);
    }
  });
})();
