var GP = document.getElementById("cfgp"),
  GB = document.getElementById("gear"),
  wasP = false,
  cfgAsk = null;

function isCfgOpen() {
  return GP && GP.style.display === "flex";
}

function closeCfg() {
  GP.style.display = "none";
  cfgAsk = null;
  if (typeof S !== "undefined" && S) S.pause = !!wasP;
  if (typeof setPauseDuck === "function") setPauseDuck(!!wasP);
  if (typeof P !== "undefined" && P) P.key = null;
  if (typeof ui === "function" && typeof S !== "undefined" && S) ui();
}

function openPauseMenu(ask) {
  if (!isCfgOpen()) {
    wasP = !!(typeof S !== "undefined" && S && S.pause);
  }
  if (typeof S !== "undefined" && S) S.pause = true;
  if (typeof setPauseDuck === "function") setPauseDuck(true);
  if (typeof P !== "undefined" && P) P.key = null;
  if (typeof ui === "function" && typeof S !== "undefined" && S) ui();
  panel(ask);
}

function togglePause() {
  if (isCfgOpen()) {
    wasP = false;
    closeCfg();
    return;
  }
  if (typeof S !== "undefined" && S && !S.over) {
    S.pause = !S.pause;
    wasP = S.pause;
    if (typeof P !== "undefined" && P) P.key = null;
    if (typeof ui === "function") ui();
  }
}

function panel(ask) {
  cfgAsk = ask || null;
  GP.style.display = "flex";
  GP.className = "pause-modal";
  GP.innerHTML = "";
  var box = document.createElement("div");
  box.className = "pause-card";
  GP.appendChild(box);

  var activeTab = window._cfgTab || "geral";
  function renderSettingsPanel() {
    box.innerHTML = "";
    var inBattleNow = typeof S !== "undefined" && S && !S.over && typeof M !== "undefined" && M && M.style.display === "none";
    var hdr = document.createElement("div");
    hdr.className = "cfg-header-v14";
    hdr.innerHTML = '<h3>⚙ ' + (typeof t === "function" ? t("settingsTitle") : "Configurações do Sistema") + '</h3><button type="button" class="pira-chip-btn" id="cfg-close-btn">✕ ' + (typeof t === "function" ? t("close") : "Fechar") + '</button>';
    box.appendChild(hdr);
    hdr.querySelector("#cfg-close-btn").onclick = function () {
      wasP = false;
      closeCfg();
    };

    if (inBattleNow) {
      var quick = document.createElement("div");
      quick.className = "v15-cfg-quick-battle";
      quick.innerHTML =
        '<button type="button" class="v15-btn-gold" id="cfg-qb-resume">▶ ' + (typeof t === "function" ? t("continueGame") : "Continuar") + '</button>' +
        '<button type="button" class="v15-btn-ghost" id="cfg-qb-restart">↻ ' + (typeof t === "function" ? t("restart") : "Reiniciar") + '</button>' +
        '<button type="button" class="v15-btn-danger" id="cfg-qb-exit">⌂ ' + (typeof t === "function" ? t("exitBattle") : "Sair da Batalha") + '</button>';
      box.appendChild(quick);
      quick.querySelector("#cfg-qb-resume").onclick = function () { wasP = false; closeCfg(); };
      quick.querySelector("#cfg-qb-restart").onclick = function () { wasP = false; cfgAsk = null; GP.style.display = "none"; reset(); };
      quick.querySelector("#cfg-qb-exit").onclick = function () { wasP = false; cfgAsk = null; GP.style.display = "none"; pay(); if (S) S.over = true; C.style.transform = ""; home(); };
    }

    var tabsRow = document.createElement("div");
    tabsRow.className = "cfg-tabs-v14";
    var cats = [
      ["geral", typeof t === "function" ? t("tabGeneral") : "Geral"],
      ["audio", typeof t === "function" ? t("tabAudio") : "Áudio"],
      ["graficos", typeof t === "function" ? t("tabGraphics") : "Gráficos"],
      ["controles", typeof t === "function" ? t("tabControls") : "Controles"],
      ["acessibilidade", typeof t === "function" ? t("tabAccess") : "Acessibilidade"],
      ["dados", typeof t === "function" ? t("tabData") : "Dados"],
      ["sobre", typeof t === "function" ? t("tabAbout") : "Sobre"]
    ];
    cats.forEach(function (c) {
      var tb = document.createElement("button");
      tb.type = "button";
      tb.className = activeTab === c[0] ? "on" : "";
      tb.textContent = c[1];
      tb.onclick = function () {
        activeTab = c[0];
        window._cfgTab = activeTab;
        renderSettingsPanel();
      };
      tabsRow.appendChild(tb);
    });
    box.appendChild(tabsRow);

    var sec = document.createElement("div");
    sec.className = "cfg-section-v14";
    var curLang = typeof getLang === "function" ? getLang() : "pt";

    if (activeTab === "geral") {
      sec.innerHTML =
        '<div class="cfg-row-v14"><span>' + (typeof t === "function" ? t("langLabel") : "Idioma") + '</span>' +
          '<div style="display:flex;gap:6px">' +
            '<button type="button" class="pira-chip-btn ' + (curLang === "pt" ? "on" : "") + '" id="cg-lang-pt">PT-BR</button>' +
            '<button type="button" class="pira-chip-btn ' + (curLang === "en" ? "on" : "") + '" id="cg-lang-en">English</button>' +
          '</div>' +
        '</div>' +
        '<div class="cfg-row-v14"><span>' + (typeof bi === "function" ? bi("Dicas em Jogo", "In-Game Tips") : "Dicas em Jogo") + '</span><button type="button" class="pira-chip-btn ' + (cfg.tips !== 0 ? "on" : "") + '" id="cg-tips">' + (cfg.tips !== 0 ? (typeof bi === "function" ? bi("Ativado", "On") : "Ativado") : (typeof bi === "function" ? bi("Desativado", "Off") : "Desativado")) + '</button></div>' +
        '<div class="cfg-row-v14"><span>' + (typeof bi === "function" ? bi("Estatísticas no Painel", "Field Stats Overlay") : "Estatísticas no Painel") + '</span><button type="button" class="pira-chip-btn ' + (cfg.st !== 0 ? "on" : "") + '" id="cg-st">' + (cfg.st !== 0 ? (typeof bi === "function" ? bi("Ligado", "On") : "Ligado") : (typeof bi === "function" ? bi("Desligado", "Off") : "Desligado")) + '</button></div>' +
        '<div class="cfg-row-v14"><span>' + (typeof t === "function" ? t("introReplay") : "Assistir Abertura") + '</span><button type="button" class="pira-chip-btn" id="cg-replay-intro">✦ ' + (typeof bi === "function" ? bi("Abertura", "Intro") : "Abertura") + '</button></div>';
    } else if (activeTab === "audio") {
      sec.innerHTML =
        '<div class="cfg-row-v14"><span>Música</span><input type="range" id="cg-mv" min="0" max="100" value="' + Math.round((cfg.mv == null ? 1 : cfg.mv) * 100) + '"></div>' +
        '<div class="cfg-row-v14"><span>Efeitos e Vozes</span><input type="range" id="cg-sv" min="0" max="100" value="' + Math.round((cfg.sv == null ? 1 : cfg.sv) * 100) + '"></div>' +
        '<div class="cfg-row-v14"><span>Música Master</span><button type="button" class="pira-chip-btn ' + (cfg.mus !== 0 ? "on" : "") + '" id="cg-mus">' + (cfg.mus !== 0 ? "♪ Ligada" : "🔇 Mutada") + '</button></div>' +
        '<div class="cfg-row-v14"><span>Efeitos SFX</span><button type="button" class="pira-chip-btn ' + (cfg.sfx !== 0 ? "on" : "") + '" id="cg-sfx">' + (cfg.sfx !== 0 ? "🔊 Ligados" : "🔇 Mutados") + '</button></div>' +
        '<div class="cfg-row-v14"><span>Vozes em Combate</span><button type="button" class="pira-chip-btn ' + (cfg.voz !== 0 ? "on" : "") + '" id="cg-voz">' + (cfg.voz !== 0 ? "Ligadas" : "Desligadas") + '</button></div>';
    } else if (activeTab === "graficos") {
      sec.innerHTML =
        '<div class="cfg-row-v14"><span>Qualidade Visual</span><button type="button" class="pira-chip-btn" id="cg-qual">' + (typeof qualityNames !== "undefined" ? qualityNames[quality()] : "Alto") + '</button></div>' +
        '<div class="cfg-row-v14"><span>Efeitos Reduzidos (Desempenho)</span><button type="button" class="pira-chip-btn ' + (cfg.low ? "on" : "") + '" id="cg-low">' + (cfg.low ? "Ligado" : "Desligado") + '</button></div>' +
        '<div class="cfg-row-v14"><span>Tremor de Tela (Screen Shake)</span><button type="button" class="pira-chip-btn ' + (cfg.shake !== 0 ? "on" : "") + '" id="cg-shake">' + (cfg.shake !== 0 ? "Ligado" : "Desligado") + '</button></div>';
    } else if (activeTab === "controles") {
      sec.innerHTML =
        '<div class="cfg-row-v14"><span>Auto Upgrade (Torres)</span><button type="button" class="pira-chip-btn ' + (cfg.autoUp ? "on" : "") + '" id="cg-autoup">' + (cfg.autoUp ? "Ligado" : "Desligado") + '</button></div>' +
        '<div class="cfg-row-v14"><span>Velocidade de Combate</span><button type="button" class="pira-chip-btn" id="cg-spd">' + (typeof S !== "undefined" && S ? S.speed : 1) + 'x</button></div>' +
        '<div class="cfg-row-v14"><span>Câmera de Batalha (Perspectiva)</span><button type="button" class="pira-chip-btn ' + (cfg.cam2 ? "on" : "") + '" id="cg-cam2">' + (cfg.cam2 ? "Inclinada 2.5D" : "Plana") + '</button></div>';
    } else if (activeTab === "acessibilidade") {
      sec.innerHTML =
        '<div class="cfg-row-v14"><span>Reduzir Movimento / Tremor</span><button type="button" class="pira-chip-btn ' + (cfg.shake === 0 ? "on" : "") + '" id="cg-rmov">' + (cfg.shake === 0 ? "Ativo" : "Desativado") + '</button></div>' +
        '<div class="cfg-row-v14"><span>Alto Contraste de Texto</span><button type="button" class="pira-chip-btn ' + (cfg.hiContrast ? "on" : "") + '" id="cg-hicon">' + (cfg.hiContrast ? "Ativo" : "Padrão") + '</button></div>' +
        '<div class="cfg-row-v14"><span>Modo Leve de Partículas</span><button type="button" class="pira-chip-btn ' + (cfg.low ? "on" : "") + '" id="cg-low-acc">' + (cfg.low ? "Ativo" : "Desativado") + '</button></div>';
    } else if (activeTab === "dados") {
      var inBattle = typeof S !== "undefined" && S && !S.over;
      sec.innerHTML =
        '<div class="cfg-row-v14"><span>Salvar Progresso Local</span><button type="button" class="pira-btn-primary" id="cg-save">Salvar Agora</button></div>' +
        '<div class="cfg-row-v14"><span>Redefinir Apenas Configurações</span><button type="button" class="pira-chip-btn" id="cg-reset-cfg">Redefinir Ajustes</button></div>' +
        (inBattle
          ? '<div class="cfg-row-v14"><span>Reiniciar Fase Atual</span><button type="button" class="pira-chip-btn" id="cg-restart">Reiniciar</button></div>' +
            '<div class="cfg-row-v14"><span>Abandonar Partida / Sair</span><button type="button" class="pira-btn-danger" id="cg-abandon">Sair para o Lobby</button></div>'
          : '<div class="cfg-row-v14"><span>Dados Salvos</span><b>Protegidos (offline)</b></div>');
    } else if (activeTab === "sobre") {
      sec.innerHTML =
        '<div class="cfg-row-v14"><span>Título</span><b>Guardiões do Cristal V15 — Rebirth</b></div>' +
        '<div class="cfg-row-v14"><span>Versão APK</span><b>15.0-rebirth (Build 22)</b></div>' +
        '<div class="cfg-row-v14"><span>Elenco</span><b>66 Guardiãs com arte V15</b></div>' +
        '<div class="cfg-row-v14"><span>Motor Gráfico</span><b>HTML5 Canvas + Three.js WebGL</b></div>';
    }

    box.appendChild(sec);

    // Bind event listeners based on active tab
    if (activeTab === "geral") {
      var lpBtn = sec.querySelector("#cg-lang-pt");
      var leBtn = sec.querySelector("#cg-lang-en");
      if (lpBtn) lpBtn.onclick = function () {
        if (typeof setLang === "function") setLang("pt");
        renderSettingsPanel();
        if (typeof ui === "function" && typeof S !== "undefined" && S) ui();
        if (typeof M !== "undefined" && M && M.style.display !== "none" && typeof home === "function") home();
      };
      if (leBtn) leBtn.onclick = function () {
        if (typeof setLang === "function") setLang("en");
        renderSettingsPanel();
        if (typeof ui === "function" && typeof S !== "undefined" && S) ui();
        if (typeof M !== "undefined" && M && M.style.display !== "none" && typeof home === "function") home();
      };
      var repBtn = sec.querySelector("#cg-replay-intro");
      if (repBtn) repBtn.onclick = function () {
        wasP = false; closeCfg();
        if (typeof playOpeningCinematic === "function") playOpeningCinematic();
      };
      var tipsBtn = sec.querySelector("#cg-tips");
      if (tipsBtn) tipsBtn.onclick = function () { cfg.tips = cfg.tips === 0 ? 1 : 0; save(); renderSettingsPanel(); };
      var stBtn = sec.querySelector("#cg-st");
      if (stBtn) stBtn.onclick = function () { cfg.st = cfg.st === 0 ? 1 : 0; save(); renderSettingsPanel(); };
    } else if (activeTab === "audio") {
      var mvInp = sec.querySelector("#cg-mv");
      if (mvInp) mvInp.oninput = function () { cfg.mv = mvInp.value / 100; gains(); save(); };
      var svInp = sec.querySelector("#cg-sv");
      if (svInp) svInp.oninput = function () { cfg.sv = svInp.value / 100; gains(); save(); };
      var musBtn = sec.querySelector("#cg-mus");
      if (musBtn) musBtn.onclick = function () { cfg.mus = cfg.mus === 0 ? 1 : 0; gains(); save(); renderSettingsPanel(); };
      var sfxBtn = sec.querySelector("#cg-sfx");
      if (sfxBtn) sfxBtn.onclick = function () { cfg.sfx = cfg.sfx === 0 ? 1 : 0; gains(); save(); renderSettingsPanel(); };
      var vozBtn = sec.querySelector("#cg-voz");
      if (vozBtn) vozBtn.onclick = function () { cfg.voz = cfg.voz === 0 ? 1 : 0; save(); renderSettingsPanel(); };
    } else if (activeTab === "graficos") {
      var qBtn = sec.querySelector("#cg-qual");
      if (qBtn) qBtn.onclick = function () { changeQuality(); renderSettingsPanel(); };
      var lowBtn = sec.querySelector("#cg-low");
      if (lowBtn) lowBtn.onclick = function () { cfg.low = cfg.low ? 0 : 1; cfg.quality = cfg.low ? 0 : 2; save(); renderSettingsPanel(); };
      var shkBtn = sec.querySelector("#cg-shake");
      if (shkBtn) shkBtn.onclick = function () { cfg.shake = cfg.shake === 0 ? 1 : 0; if (cfg.shake === 0 && S) S.shake = 0; save(); renderSettingsPanel(); };
    } else if (activeTab === "controles") {
      var auBtn = sec.querySelector("#cg-autoup");
      if (auBtn) auBtn.onclick = function () { cfg.autoUp = cfg.autoUp ? 0 : 1; save(); renderSettingsPanel(); };
      var spdBtn = sec.querySelector("#cg-spd");
      if (spdBtn) spdBtn.onclick = function () { if (typeof S !== "undefined" && S) S.speed = (S.speed % 3) + 1; renderSettingsPanel(); };
      var cm2Btn = sec.querySelector("#cg-cam2");
      if (cm2Btn) cm2Btn.onclick = function () { cfg.cam2 = cfg.cam2 ? 0 : 1; save(); renderSettingsPanel(); };
    } else if (activeTab === "acessibilidade") {
      var rmBtn = sec.querySelector("#cg-rmov");
      if (rmBtn) rmBtn.onclick = function () { cfg.shake = cfg.shake === 0 ? 1 : 0; save(); renderSettingsPanel(); };
      var hcBtn = sec.querySelector("#cg-hicon");
      if (hcBtn) hcBtn.onclick = function () {
        cfg.hiContrast = cfg.hiContrast ? 0 : 1;
        document.body.classList.toggle("v15-hi-contrast", !!cfg.hiContrast);
        save();
        renderSettingsPanel();
      };
      var laBtn = sec.querySelector("#cg-low-acc");
      if (laBtn) laBtn.onclick = function () { cfg.low = cfg.low ? 0 : 1; cfg.quality = cfg.low ? 0 : 2; save(); renderSettingsPanel(); };
    } else if (activeTab === "dados") {
      var svBtn = sec.querySelector("#cg-save");
      if (svBtn) svBtn.onclick = function () { save(); if (typeof piraToast === "function") piraToast("Progresso salvo com sucesso!"); };
      var rCfgBtn = sec.querySelector("#cg-reset-cfg");
      if (rCfgBtn) rCfgBtn.onclick = function () {
        var oldOv = document.getElementById("v15-reset-cfg-modal");
        if (oldOv) oldOv.remove();
        var ov = document.createElement("div");
        ov.id = "v15-reset-cfg-modal";
        ov.className = "v15-modal-backdrop";
        ov.innerHTML =
          '<div class="v15-modal-card">' +
            '<h3>Redefinir Apenas Configurações?</h3>' +
            '<p>Áudio, gráficos e controles voltarão ao padrão. Suas guardiãs, skins, campanha, moedas e compras na loja serão mantidos.</p>' +
            '<div class="v15-modal-actions">' +
              '<button type="button" class="v15-btn-ghost" id="rcfg-no">Cancelar</button>' +
              '<button type="button" class="v15-btn-gold" id="rcfg-yes">Confirmar</button>' +
            '</div>' +
          '</div>';
        document.body.appendChild(ov);
        ov.querySelector("#rcfg-no").onclick = function () { ov.remove(); };
        ov.querySelector("#rcfg-yes").onclick = function () {
          var savedTeam = cfg.team;
          cfg.mv = 1; cfg.sv = 1; cfg.mus = 1; cfg.sfx = 1; cfg.voz = 1;
          cfg.low = 0; cfg.quality = 2; cfg.shake = 1; cfg.autoUp = 0; cfg.cam2 = 0; cfg.tips = 1; cfg.st = 1; cfg.hiContrast = 0;
          if (savedTeam) cfg.team = savedTeam;
          document.body.classList.remove("v15-hi-contrast");
          if (typeof gains === "function") gains();
          save();
          ov.remove();
          if (typeof piraToast === "function") piraToast("Configurações restauradas (progresso preservado).");
          renderSettingsPanel();
        };
      };
      var rstBtn = sec.querySelector("#cg-restart");
      if (rstBtn) rstBtn.onclick = function () {
        wasP = false; cfgAsk = null; GP.style.display = "none";
        reset();
      };
      var abdBtn = sec.querySelector("#cg-abandon");
      if (abdBtn) abdBtn.onclick = function () {
        wasP = false; cfgAsk = null; GP.style.display = "none";
        pay(); if (S) S.over = true; C.style.transform = "";
        home();
      };
    }
  }

  renderSettingsPanel();
}


// Keep modal strictly open on accidental backdrop click
GP.onclick = function (ev) {
  if (ev.target === GP) {
    ev.stopPropagation();
  }
};

GB.onclick = function () {
  if (isCfgOpen()) {
    wasP = false;
    closeCfg();
    return;
  }
  openPauseMenu();
};

window.handleAndroidBack = function () {
  var introOv = document.getElementById("v15-intro-overlay");
  if (introOv) { localStorage.setItem("v15IntroSeen", "1"); introOv.remove(); return true; }
  var concOv = document.getElementById("v15-conclusion-overlay");
  if (concOv) { concOv.remove(); if (typeof home === "function") home(); return true; }
  var cfm = document.getElementById("v15-shop-confirm") || document.getElementById("v15-reset-cfg-modal");
  if (cfm) { cfm.remove(); return true; }
  if (isCfgOpen()) { wasP = false; closeCfg(); return true; }
  if (typeof S !== "undefined" && S && !S.over && typeof M !== "undefined" && M.style.display === "none") {
    openPauseMenu();
    return true;
  }
  if (typeof home === "function") { home(); return true; }
  return false;
};

document.addEventListener("keydown", function (ev) {
  if (ev.key !== "Escape") return;
  if (typeof M === "undefined" || M.style.display !== "none") return;
  if (typeof S === "undefined" || !S || S.over) return;
  ev.preventDefault();
  if (isCfgOpen()) {
    if (cfgAsk) panel();
    else {
      wasP = false;
      closeCfg();
    }
  } else {
    openPauseMenu();
  }
});
