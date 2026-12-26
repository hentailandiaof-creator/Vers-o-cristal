var GP = document.getElementById("cfgp"),
  GB = document.getElementById("gear"),
  wasP = false;
function closeCfg() {
  GP.style.display = "none";
  S.pause = wasP;
  P.key = null;
  ui();
}
function panel(ask) {
  GP.style.display = "flex";
  GP.innerHTML = "";
  var box = document.createElement("div");
  GP.appendChild(box);
  function T(t) {
    var e = document.createElement("p");
    e.textContent = t;
    box.appendChild(e);
  }
  function B(t, f) {
    var e = document.createElement("button");
    e.textContent = t;
    e.onclick = f;
    box.appendChild(e);
  }
  function V(t, key) {
    T(t);
    var e = document.createElement("input");
    e.type = "range";
    e.min = 0;
    e.max = 100;
    e.value = (cfg[key] == null ? 1 : cfg[key]) * 100;
    e.oninput = function () {
      cfg[key] = e.value / 100;
      gains();
      save();
    };
    box.appendChild(e);
  }
  if (ask) {
    T(ask[0]);
    B("Sim, confirmar", ask[1]);
    B("Cancelar", function () {
      panel();
    });
    return;
  }
  T("⚙ Configurações" + (wasP ? " · pausado" : ""));
  V("Música", "mv");
  V("Efeitos", "sv");
  B("▶ Continuar", function () {
    wasP = false;
    closeCfg();
  });
  B(wasP ? "⏸ Manter pausado" : "⏸ Pausar", function () {
    wasP = true;
    closeCfg();
  });
  B("Gráficos: " + qualityNames[quality()], function () {
    changeQuality();
    panel();
  });
  B("Velocidade: " + S.speed + "x", function () {
    S.speed = (S.speed % 3) + 1;
    panel();
  });
  B("↻ Reiniciar", function () {
    panel([
      "Reiniciar a fase? O progresso desta partida será perdido.",
      function () {
        GP.style.display = "none";
        reset();
      },
    ]);
  });
  B("✕ Sair", function () {
    panel([
      "Sair para o menu?",
      function () {
        GP.style.display = "none";
        pay();
        S.over = true;
        C.style.transform = "";
        home();
      },
    ]);
  });
}
GB.onclick = function () {
  if (GP.style.display == "flex") {
    closeCfg();
    return;
  }
  wasP = S.pause;
  S.pause = true;
  panel();
};
