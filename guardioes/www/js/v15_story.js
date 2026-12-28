// Guardiões do Cristal V15 — Rebirth: Narrativa Completa (13 Capítulos), Chefes com Identidade,
// Cinemática de Abertura (Origem dos Cristais), Entradas de Chefes e Tela de Conclusão de Fase
(function () {
  var V15_BOSS_DATA = {
    1: {
      sprite: "art/v15/bosses/boss_devourer.webp",
      namePt: "Devorador de Cristais",
      nameEn: "Crystal Devourer",
      titlePt: "Abominação da Fenda Ametista",
      titleEn: "Abomination of the Amethyst Rift",
      color: "#c97cff",
      linePt: "“O pulsar desses cristais... é doce como uma memória que ninguém quis guardar!”",
      lineEn: "“The pulse of these crystals... sweet as a memory nobody dared to keep!”",
      replyPt: "“Então venha provar da nossa lâmina antes de tocar em um único fragmento!”",
      replyEn: "“Then taste our steel before you lay a claw on a single shard!”",
      lorePt: "Nascido da dor cristalizada que os antigos Vigias sepultaram sob o deserto.",
      loreEn: "Born from the crystallized grief the ancient Watchers buried beneath the dunes.",
    },
    2: {
      sprite: "art/v15/bosses/boss_swarm_empress.webp",
      namePt: "Rainha do Enxame",
      nameEn: "Empress of the Swarm",
      titlePt: "Soberana da Quitina Dourada",
      titleEn: "Sovereign of Gilded Chitin",
      color: "#ffd96b",
      linePt: "“Mil vozes obedecem à minha coroa. Ajoelhem-se e meu enxame poupará suas lembranças.”",
      lineEn: "“A thousand voices bow to my crown. Kneel and my swarm shall spare your memories.”",
      replyPt: "“Guardiãs não trocam liberdade por silêncio! Abram fogo!”",
      replyEn: "“Guardians never trade freedom for silence! Open fire!”",
      lorePt: "Guardiã ancestral corrompida que agora comanda legiões aladas em busca de luz.",
      loreEn: "An ancient fallen warden who commands winged legions drawn toward crystal light.",
    },
    3: {
      sprite: "art/v15/bosses/boss_crimson_titan.webp",
      namePt: "Titã Carmesim",
      nameEn: "Crimson Titan",
      titlePt: "Senhor da Fornalha Primordial",
      titleEn: "Warlord of the Primordial Forge",
      color: "#ff6b35",
      linePt: "“O primeiro fogo me forjou. Queimarei este santuário até que restem apenas brasas!”",
      lineEn: "“The first flame forged me. I shall burn this sanctuary down to cinders!”",
      replyPt: "“Seu fogo pode derreter pedras, mas nunca a promessa das Guardiãs!”",
      replyEn: "“Your fire may melt stone, never the oath of the Guardians!”",
      lorePt: "Avatar de obsidiana e magma desperto quando o quarto selo rachou.",
      loreEn: "An obsidian-and-magma avatar awakened when the fourth seal fractured.",
    },
    4: {
      sprite: "art/v15/bosses/boss_eclipse_sovereign.webp",
      namePt: "Soberana do Eclipse",
      nameEn: "Sovereign of the Eclipse",
      titlePt: "Arconte Caída da Sexta Voz",
      titleEn: "Fallen Archon of the Sixth Voice",
      color: "#b884ff",
      linePt: "“Vocês protegem uma coroa feita para apagar o meu nome. Chegou a hora de lembrar.”",
      lineEn: "“You guard a crown forged to erase my name. Now comes the hour of remembrance.”",
      replyPt: "“Não fugimos da verdade — lutamos para curar o que foi partido!”",
      replyEn: "“We do not flee the truth — we fight to heal what was shattered!”",
      lorePt: "O eco vingativo da sexta arquiteta expulsa das crônicas da Primeira Era.",
      loreEn: "The echoing fury of the sixth architect exiled from First Age chronicles.",
    },
  };

  // Narrativa de 10 pontos para cada capítulo da campanha (PT-BR e EN)
  var STAGE_NARRATIVES = {
    0: {
      biome: "forest", bossId: 1,
      titlePt: "Floresta Encantada", titleEn: "Enchanted Forest",
      wherePt: "Clareira das Raízes Vivas, fronteira oeste de Íria.",
      whereEn: "Glade of Living Roots, western border of Iria.",
      eventPt: "O Cristal Esmeralda começou a escurecer ao amanhecer, despertando feras corrompidas.",
      eventEn: "The Emerald Crystal dimmed at dawn, awakening corrupted woodland beasts.",
      afterPt: "As árvores voltam a respirar em luz verde-clara, revelando runas apontando para o deserto.",
      afterEn: "The forest breathes emerald light again, uncovering runes pointing toward the dunes.",
      discoveryPt: "Uma inscrição partida cita o nome 'Devorador de Cristais'.",
      discoveryEn: "A fractured rune tablet names the 'Crystal Devourer'.",
      nextPt: "Ruínas Antigas", nextEn: "Ancient Ruins",
      whyPt: "Decifrar as inscrições soterradas antes que o segundo selo se rompa.",
      whyEn: "Decipher the buried inscriptions before the second seal breaks.",
    },
    1: {
      biome: "ruins", bossId: 2,
      titlePt: "Ruínas Antigas", titleEn: "Ancient Ruins",
      wherePt: "Templo solar soterrado entre as dunas douradas de Kael.",
      whereEn: "Sun temple buried beneath the golden dunes of Kael.",
      eventPt: "Armaduras antigas e guardiões de pedra acordaram para impedir o acesso ao relicário.",
      eventEn: "Hollow knights and stone sentinels stirred to bar access to the reliquary.",
      afterPt: "A Rainha do Enxame recua, expondo o obelisco central intacto.",
      afterEn: "The Swarm Empress retreats, uncovering the intact central obelisk.",
      discoveryPt: "A Corrupção não é uma praga comum — ela responde às emoções do Cristal.",
      discoveryEn: "The Corruption is no mere blight — it echoes emotions trapped in the Crystal.",
      nextPt: "Reino dos Cristais", nextEn: "Crystal Kingdom",
      whyPt: "Alertar a Corte Glacial e obter o mapa das forjas.",
      whyEn: "Warn the Glacial Court and recover the map of the forges.",
    },
    2: {
      biome: "frost", bossId: 1,
      titlePt: "Reino dos Cristais", titleEn: "Crystal Kingdom",
      wherePt: "Pátio boreal cercado por lagos congelados e aurora.",
      whereEn: "Boreal courtyard encircled by frozen lakes and aurora light.",
      eventPt: "Espectros de geada tomaram as pontes de safira, selando o palácio.",
      eventEn: "Frost wraiths seized the sapphire bridges and sealed the palace.",
      afterPt: "A aurora se estabiliza e a rainha entrega o mapa das chamas antigas.",
      afterEn: "The aurora calms and the queen grants the map of ancient flames.",
      discoveryPt: "As memórias mais dolorosas da Primeira Era foram trancadas sob o gelo.",
      discoveryEn: "The First Age's sharpest memories were sealed beneath the glaciers.",
      nextPt: "Vulcão Mágico", nextEn: "Arcane Volcano",
      whyPt: "Impedir o despertar do Titã Carmesim no coração da caldeira.",
      whyEn: "Halt the awakening of the Crimson Titan deep in the caldera.",
    },
    3: {
      biome: "volcano", bossId: 3,
      titlePt: "Vulcão Mágico", titleEn: "Arcane Volcano",
      wherePt: "Caldeira de obsidiana da Forja dos Dragões.",
      whereEn: "Obsidian caldera of the Dragon Forge.",
      eventPt: "Cães de magma e cavaleiros sombrios alimentam o trono do Titã.",
      eventEn: "Magma hounds and dark knights stoke the Titan's throne.",
      afterPt: "Com o Titã silenciado, uma fenda violeta se rasga sobre as cinzas.",
      afterEn: "With the Titan quieted, a violet rift tears open above the ash.",
      discoveryPt: "A fenda carrega a voz de alguém que um dia também foi uma Guardiã.",
      discoveryEn: "The rift carries the voice of one who was once a Guardian herself.",
      nextPt: "Dimensão Sombria", nextEn: "Shadow Dimension",
      whyPt: "Atravessar o portal e confrontar a promessa da Corrupção.",
      whyEn: "Step through the rift and confront the Corruption's promise.",
    },
    4: {
      biome: "abyss", bossId: 4,
      titlePt: "Dimensão Sombria", titleEn: "Shadow Dimension",
      wherePt: "Plataforma flutuante de obsidiana no vazio estrelado.",
      whereEn: "Floating obsidian dais adrift in the starry void.",
      eventPt: "A Soberana do Eclipse oferece poder absoluto em troca do esquecimento.",
      eventEn: "The Eclipse Sovereign offers boundless power in exchange for forgetting.",
      afterPt: "As Guardiãs recusam o pacto e abrem caminho até o Templo Espiritual.",
      afterEn: "The Guardians refuse the bargain and clear the path to the Spirit Temple.",
      discoveryPt: "O vazio teme a união das cinco cores do Cristal.",
      discoveryEn: "The void fears the harmony of all five Crystal hues.",
      nextPt: "Templo Espiritual", nextEn: "Spirit Temple",
      whyPt: "Purificar o quarto selo com a bênção dos espíritos antigos.",
      whyEn: "Purify the fourth seal under the blessing of elder spirits.",
    },
    5: {
      biome: "sanctuary", bossId: 2,
      titlePt: "Templo Espiritual", titleEn: "Spirit Temple",
      wherePt: "Terraço de mármore e cerejeiras suspenso acima das nuvens.",
      whereEn: "Marble-and-sakura terrace floating above the clouds.",
      eventPt: "Os guardiões celestes exigem prova de coragem antes de conceder a bênção.",
      eventEn: "Celestial wardens demand a trial of resolve before granting their blessing.",
      afterPt: "Pétalas douradas envolvem as heroínas e selam o veneno nas terras baixas.",
      afterEn: "Golden petals embrace the heroines and mark the source of the blight below.",
      discoveryPt: "A névoa tóxica do pântano nasce no antigo castelo abandonado.",
      discoveryEn: "The swamp's toxic mist pours straight from the abandoned castle.",
      nextPt: "Pântano Corrompido", nextEn: "Corrupted Swamp",
      whyPt: "Romper o foco da contaminação antes que alcance a cidade.",
      whyEn: "Break the blight's source before it reaches the citadel.",
    },
    7: {
      biome: "swamp", bossId: 1,
      titlePt: "Pântano Corrompido", titleEn: "Corrupted Swamp",
      wherePt: "Manguezal ancestral iluminado por musgos tóxicos.",
      whereEn: "Ancient bog lit by toxic bioluminescent pools.",
      eventPt: "Dracos venenosos regeneram feridas nas águas escuras.",
      eventEn: "Venomous drakes mend their wounds inside the blackened mire.",
      afterPt: "As lanternas verdes se purificam, revelando a estrada de pedra do castelo.",
      afterEn: "The jade lanterns clear, unveiling the stone road to the castle.",
      discoveryPt: "Um brasão quebrado prova que a corrupção partiu da antiga guarda real.",
      discoveryEn: "A shattered crest proves the corruption began within the old royal guard.",
      nextPt: "Castelo Abandonado", nextEn: "Abandoned Castle",
      whyPt: "Recuperar a escada celestial oculta atrás do trono.",
      whyEn: "Claim the celestial stair concealed behind the throne.",
    },
    8: {
      biome: "ruins", bossId: 3,
      titlePt: "Castelo Abandonado", titleEn: "Abandoned Castle",
      wherePt: "Ruínas reais guardadas por cavaleiros esqueletos e golens.",
      whereEn: "Royal ruins guarded by skeletal vanguards and golems.",
      eventPt: "O trono vazio ecoa juramentos quebrados há mil anos.",
      eventEn: "The empty throne echoes oaths shattered a thousand years ago.",
      afterPt: "Os portões do alto se abrem revelando a Cidade Celestial.",
      afterEn: "High gates part to reveal the sunlit Celestial City.",
      discoveryPt: "As Arquitetas esconderam a chave do último cristal no trono.",
      discoveryEn: "The Architects hid the final crystal's key beneath the throne.",
      nextPt: "Cidade Celestial", nextEn: "Celestial City",
      whyPt: "Defender o último cristal contra o ataque total da Corrupção.",
      whyEn: "Defend the last crystal against the Corruption's full assault.",
    },
    9: {
      biome: "sanctuary", bossId: 4,
      titlePt: "Cidade Celestial", titleEn: "Celestial City",
      wherePt: "Coração dourado suspenso sobre todos os reinos de Íria.",
      whereEn: "Golden heart suspended above every realm of Iria.",
      eventPt: "Todas as forças sombrias convergem para o santuário principal.",
      eventEn: "All shadow forces converge upon the grand sanctuary.",
      afterPt: "O céu volta a brilhar, mas o eco da sexta voz desperta raízes ancestrais.",
      afterEn: "The sky shines anew, yet the sixth voice stirs ancient roots below.",
      discoveryPt: "A batalha principal revelou um capítulo secreto oculto na floresta profunda.",
      discoveryEn: "Victory unveiled a hidden chronicle beneath the deep forest.",
      nextPt: "Ponte das Raízes Antigas", nextEn: "Bridge of Ancient Roots",
      whyPt: "Seguir o selo partido encontrado por Lia.",
      whyEn: "Follow the fractured seal discovered by Lia.",
    },
    11: {
      biome: "forest", bossId: 2,
      titlePt: "Ponte das Raízes Antigas", titleEn: "Bridge of Ancient Roots",
      wherePt: "Travessia viva sob os salgueiros da Primeira Era.",
      whereEn: "Living bridge beneath First Age weeping willows.",
      eventPt: "Raízes corrompidas tentam sufocar a ponte sagrada.",
      eventEn: "Tainted roots coil to choke the sacred crossing.",
      afterPt: "As raízes brilham em esmeralda e traçam um mapa até o norte glacial.",
      afterEn: "Emerald veins glow and chart a hidden route to the frozen north.",
      discoveryPt: "A Sexta Arquiteta tentou salvar o mundo dividindo a dor.",
      discoveryEn: "The Sixth Architect tried to save the world by sharing the grief.",
      nextPt: "Cidadela do Gelo Partido", nextEn: "Shattered Ice Citadel",
      whyPt: "Libertar as memórias presas nas torres de safira.",
      whyEn: "Free the memories bound inside the sapphire towers.",
    },
    12: {
      biome: "frost", bossId: 1,
      titlePt: "Cidadela do Gelo Partido", titleEn: "Shattered Ice Citadel",
      wherePt: "Fortaleza polar onde dormiam as crônicas apagadas.",
      whereEn: "Polar fortress where erased chronicles lay sleeping.",
      eventPt: "Sentinelas de safira protegem os espelhos de memória.",
      eventEn: "Sapphire sentinels guard the mirrors of memory.",
      afterPt: "Entre os estilhaços glaciais nasce uma chama dracônica eterna.",
      afterEn: "Amid glacial shards ignites an undying dragon flame.",
      discoveryPt: "O fogo primordial responde apenas a quem aceita o passado.",
      discoveryEn: "Primordial flame answers only those who accept the past.",
      nextPt: "Fornalha do Primeiro Dragão", nextEn: "First Dragon's Forge",
      whyPt: "Superar a prova de Ouroboros e forjar o selo unido.",
      whyEn: "Pass Ouroboros' trial and forge the united seal.",
    },
    13: {
      biome: "volcano", bossId: 3,
      titlePt: "Fornalha do Primeiro Dragão", titleEn: "First Dragon's Forge",
      wherePt: "Núcleo vulcânico sagrado das linhagens dracônicas.",
      whereEn: "Sacred volcanic core of the dragon lineages.",
      eventPt: "Bestas de magma testam se as Guardiãs suportam o calor primordial.",
      eventEn: "Magma beasts test whether the Guardians can bear primordial heat.",
      afterPt: "A fornalha se inclina diante das heroínas, abrindo o caminho final.",
      afterEn: "The forge bows before the heroines, opening the final road.",
      discoveryPt: "A Coroa Quebrada precisa ser reunida — nunca destruída.",
      discoveryEn: "The Shattered Crown must be reunited — never destroyed.",
      nextPt: "Fenda da Coroa Quebrada", nextEn: "Rift of the Shattered Crown",
      whyPt: "Restaurar a memória da Sexta Guardiã no centro do cosmos.",
      whyEn: "Restore the Sixth Guardian's memory at the cosmos' heart.",
    },
    14: {
      biome: "abyss", bossId: 4,
      titlePt: "Fenda da Coroa Quebrada", titleEn: "Rift of the Shattered Crown",
      wherePt: "O ponto exato onde o Primeiro Cristal se dividiu em cinco.",
      whereEn: "The exact point where the First Crystal split into five.",
      eventPt: "A Soberana do Eclipse defende o último fragmento esquecido.",
      eventEn: "The Eclipse Sovereign guards the final forgotten shard.",
      afterPt: "Os cinco cristais e a sexta voz ressoam juntos em harmonia eterna.",
      afterEn: "All five crystals and the sixth voice resonate in lasting harmony.",
      discoveryPt: "Lembrar quem sofreu é o que finalmente cura Íria.",
      discoveryEn: "Remembering the forgotten is what finally heals Iria.",
      nextPt: "Modo Infinito", nextEn: "Endless Mode",
      whyPt: "Proteger a harmonia restaurada contra os ecos do tempo.",
      whyEn: "Protect the restored harmony against echoes of time.",
    },
  };

  // Cinemática de Abertura (4 atos ilustrados, pulável, áudio opcional, salvo em localStorage)
  var INTRO_ACTS = [
    {
      img: "art/v15/intro_origin_v15.webp",
      titlePt: "O Primeiro Cristal",
      titleEn: "The First Crystal",
      textPt: "Antes das cidades flutuantes e das sete linhagens, existia apenas um Núcleo Prismático. Dele nasceram os cinco cristais: Rubi, Esmeralda, Safira, Âmbar e Ametista.",
      textEn: "Before floating citadels and seven bloodlines, there stood one Prismatic Core. From it were born five crystals: Ruby, Emerald, Sapphire, Amber, and Amethyst.",
    },
    {
      img: "art/v15/stages/stage_sanctuary.webp",
      titlePt: "A Era Dourada",
      titleEn: "The Golden Age",
      textPt: "Durante milênios, as Arquitetas protegeram o equilíbrio entre magia e tempo — até que uma voz discordou do selo eterno e foi apagada das crônicas.",
      textEn: "For millennia the Architects kept balance between magic and time — until a sixth voice challenged the eternal seal and was erased from history.",
    },
    {
      img: "art/v15/stages/stage_abyss.webp",
      titlePt: "A Ameaça da Corrupção",
      titleEn: "Rise of the Corruption",
      textPt: "Das memórias esquecidas ergueu-se a Corrupção. Bestas das sombras, construtos ancestrais e soberanos do eclipse avançam sobre cada reino.",
      textEn: "From forgotten grief rose the Corruption. Shadow beasts, ancient constructs, and eclipse sovereigns now march across every realm.",
    },
    {
      img: "art/v15/menu_citadel_bg_clean.webp",
      titlePt: "As Guardiãs do Cristal",
      titleEn: "Guardians of the Crystal",
      textPt: "Sessenta e seis heroínas responderam ao chamado da Cidadela. O destino dos cinco cristais está agora em suas mãos.",
      textEn: "Sixty-six heroines answered the Citadel's call. The fate of the five crystals now rests in your hands.",
    },
  ];

  var _introAudio = true;
  function playOpeningCinematic(onFinish) {
    var existing = document.getElementById("v15-intro-overlay");
    if (existing) existing.remove();
    var act = 0;
    var timer = null;
    var useVideo = true;
    var ov = document.createElement("div");
    ov.id = "v15-intro-overlay";
    ov.className = "v15-intro-overlay";

    function finish() {
      if (timer) { clearInterval(timer); timer = null; }
      var vid = ov.querySelector("#v16-intro-vid");
      if (vid && vid.pause) { try { vid.pause(); } catch (e) {} }
      localStorage.setItem("v15IntroSeen", "1");
      ov.remove();
      if (typeof onFinish === "function") onFinish();
    }

    function renderFallbackSlideshow() {
      if (timer) { clearInterval(timer); timer = null; }
      var renderSlide = function () {
        var a = INTRO_ACTS[act];
        var isLast = act >= INTRO_ACTS.length - 1;
        var title = typeof bi === "function" ? bi(a.titlePt, a.titleEn) : a.titlePt;
        var text = typeof bi === "function" ? bi(a.textPt, a.textEn) : a.textPt;
        ov.innerHTML =
          '<img class="v15-intro-bg" src="' + a.img + '" alt="" />' +
          '<div class="v15-intro-shade"></div>' +
          '<div class="v15-intro-top">' +
            '<span class="v15-intro-badge">✦ ' + (typeof t === "function" ? t("introTitle") : "A Origem dos Cinco Cristais") + '</span>' +
            '<div class="v15-intro-ctrl">' +
              '<button type="button" id="v15-in-aud">' + (_introAudio ? "Som: ON" : "Som: OFF") + '</button>' +
              '<button type="button" id="v15-in-skip">' + (typeof t === "function" ? t("introSkip") : "Pular") + '</button>' +
            '</div>' +
          '</div>' +
          '<div class="v15-intro-sub">' +
            '<div class="v15-intro-dots">' + INTRO_ACTS.map(function (_, i) { return '<i class="' + (i === act ? "on" : "") + '"></i>'; }).join("") + '</div>' +
            '<h2>' + title + '</h2>' +
            '<p>' + text + '</p>' +
            '<div class="v15-intro-nav">' +
              '<button type="button" class="v15-btn-gold" id="v15-in-next">' + (isLast ? (typeof t === "function" ? t("introDone") : "Entrar na Cidadela") : (typeof t === "function" ? t("introNext") : "Avançar")) + ' ›</button>' +
            '</div>' +
          '</div>';
        ov.querySelector("#v15-in-aud").onclick = function () {
          _introAudio = !_introAudio;
          if (typeof cfg !== "undefined" && cfg) { cfg.mus = _introAudio ? 1 : 0; }
          renderSlide();
        };
        ov.querySelector("#v15-in-skip").onclick = finish;
        ov.querySelector("#v15-in-next").onclick = function () {
          if (isLast) finish();
          else { act++; renderSlide(); }
        };
      };
      renderSlide();
      timer = setInterval(function () {
        if (!document.body.contains(ov)) { clearInterval(timer); return; }
        if (act < INTRO_ACTS.length - 1) { act++; renderSlide(); }
      }, 6500);
    }

    function renderVideo() {
      var volInit = (typeof cfg !== "undefined" && cfg && cfg.mus === 0) ? 0 : Math.max(0, Math.min(1, (typeof cfg !== "undefined" && cfg && cfg.mv != null ? cfg.mv : 0.8)));
      var first = INTRO_ACTS[0];
      ov.innerHTML =
        '<video id="v16-intro-vid" class="v16-intro-video" src="art/v15/intro_v16.mp4" playsinline autoplay preload="auto"></video>' +
        '<div class="v15-intro-shade"></div>' +
        '<div class="v15-intro-top">' +
          '<span class="v15-intro-badge">✦ ' + (typeof t === "function" ? t("introTitle") : "A Origem dos Cinco Cristais") + '</span>' +
          '<div class="v15-intro-ctrl">' +
            '<label class="v16-intro-vol"><span>♪</span><input type="range" id="v16-in-vol" min="0" max="100" value="' + Math.round(volInit * 100) + '"></label>' +
            '<button type="button" id="v15-in-skip">' + (typeof t === "function" ? t("introSkip") : "Pular") + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="v15-intro-sub">' +
          '<div class="v15-intro-dots" id="v16-in-dots">' + INTRO_ACTS.map(function (_, i) { return '<i class="' + (i === 0 ? "on" : "") + '"></i>'; }).join("") + '</div>' +
          '<h2 id="v16-in-title">' + (typeof bi === "function" ? bi(first.titlePt, first.titleEn) : first.titlePt) + '</h2>' +
          '<p id="v16-in-text">' + (typeof bi === "function" ? bi(first.textPt, first.textEn) : first.textPt) + '</p>' +
          '<div class="v15-intro-nav">' +
            '<button type="button" class="v15-btn-gold" id="v15-in-next">' + (typeof t === "function" ? t("introDone") : "Entrar na Cidadela") + ' ›</button>' +
          '</div>' +
        '</div>';

      var vid = ov.querySelector("#v16-intro-vid");
      var volInp = ov.querySelector("#v16-in-vol");
      vid.volume = volInit;
      vid.muted = volInit === 0;
      vid.onerror = function () {
        if (useVideo) {
          useVideo = false;
          renderFallbackSlideshow();
        }
      };
      vid.onended = finish;
      vid.ontimeupdate = function () {
        var idx = Math.min(INTRO_ACTS.length - 1, Math.floor((vid.currentTime || 0) / 4.05));
        if (idx !== act) {
          act = idx;
          var a = INTRO_ACTS[act];
          var te = ov.querySelector("#v16-in-title");
          var pe = ov.querySelector("#v16-in-text");
          if (te) te.textContent = typeof bi === "function" ? bi(a.titlePt, a.titleEn) : a.titlePt;
          if (pe) pe.textContent = typeof bi === "function" ? bi(a.textPt, a.textEn) : a.textPt;
          ov.querySelectorAll("#v16-in-dots i").forEach(function (dot, di) {
            dot.classList.toggle("on", di === act);
          });
        }
      };
      if (volInp) {
        volInp.oninput = function () {
          var v = Math.max(0, Math.min(1, Number(volInp.value) / 100));
          vid.volume = v;
          vid.muted = v === 0;
          if (typeof cfg !== "undefined" && cfg) { cfg.mv = v; cfg.mus = v > 0 ? 1 : 0; if (typeof gains === "function") gains(); }
        };
      }
      ov.querySelector("#v15-in-skip").onclick = finish;
      ov.querySelector("#v15-in-next").onclick = finish;

      var playP = vid.play && vid.play();
      if (playP && typeof playP.catch === "function") {
        playP.catch(function () {
          // Navegadores móveis podem bloquear autoplay com som — tenta mudo antes de cair no slideshow
          vid.muted = true;
          if (volInp) volInp.value = "0";
          var p2 = vid.play && vid.play();
          if (p2 && typeof p2.catch === "function") p2.catch(function () {});
        });
      }
    }

    document.body.appendChild(ov);
    renderVideo();
  }

  // Entrada cinematográfica de chefe — NÃO bloqueia combate e fica acima da hotbar!
  function showBossEntrance(bossId, heroName) {
    var b = V15_BOSS_DATA[bossId] || V15_BOSS_DATA[1];
    var old = document.getElementById("v15-boss-cinema");
    if (old) old.remove();
    var el = document.createElement("div");
    el.id = "v15-boss-cinema";
    el.className = "v15-boss-cinema";
    el.style.setProperty("--bcol", b.color);
    var nm = typeof bi === "function" ? bi(b.namePt, b.nameEn) : b.namePt;
    var tl = typeof bi === "function" ? bi(b.titlePt, b.titleEn) : b.titlePt;
    var ln = typeof bi === "function" ? bi(b.linePt, b.lineEn) : b.linePt;
    var rp = typeof bi === "function" ? bi(b.replyPt, b.replyEn) : b.replyPt;
    var al = typeof t === "function" ? t("bossAlert") : "CHEGADA DE CHEFE";
    el.innerHTML =
      '<div class="v15-bc-art"><img src="' + b.sprite + '" alt="' + nm + '" /></div>' +
      '<div class="v15-bc-body">' +
        '<div class="v15-bc-tag">⚔ ' + al + '</div>' +
        '<h3>' + nm + '</h3>' +
        '<small>' + tl + '</small>' +
        '<p class="boss-line"><b>' + nm + ':</b> ' + ln + '</p>' +
        '<p class="hero-line"><b>' + (heroName || "Ren") + ':</b> ' + rp + '</p>' +
      '</div>';
    document.body.appendChild(el);
    setTimeout(function () { el.classList.add("out"); }, 4600);
    setTimeout(function () { if (el.parentNode) el.remove(); }, 5200);
    if (typeof pushNotif === "function") {
      pushNotif("Combate", al + ": " + nm, tl);
    }
  }

  // Tela Especial de Conclusão de Fase com narrativa e transição para o próximo capítulo
  function showStageConclusion(stageL, isVictory, summaryHtml, actions) {
    var old = document.getElementById("v15-conclusion-overlay");
    if (old) old.remove();
    var nar = STAGE_NARRATIVES[stageL] || STAGE_NARRATIVES[0];
    var boss = V15_BOSS_DATA[nar.bossId] || V15_BOSS_DATA[1];
    var ov = document.createElement("div");
    ov.id = "v15-conclusion-overlay";
    ov.className = "v15-modal-backdrop v15-conclusion-backdrop";
    var heading = isVictory ? (typeof t === "function" ? t("victoryTitle") : "Vitória!") : (typeof t === "function" ? t("defeatTitle") : "Derrota");
    var stTitle = typeof bi === "function" ? bi(nar.titlePt, nar.titleEn) : nar.titlePt;
    var after = typeof bi === "function" ? bi(nar.afterPt, nar.afterEn) : nar.afterPt;
    var disc = typeof bi === "function" ? bi(nar.discoveryPt, nar.discoveryEn) : nar.discoveryPt;
    var nextD = typeof bi === "function" ? bi(nar.nextPt, nar.nextEn) : nar.nextPt;
    var why = typeof bi === "function" ? bi(nar.whyPt, nar.whyEn) : nar.whyPt;
    var bName = typeof bi === "function" ? bi(boss.namePt, boss.nameEn) : boss.namePt;
    var bLore = typeof bi === "function" ? bi(boss.lorePt, boss.loreEn) : boss.lorePt;

    var card = document.createElement("div");
    card.className = "v15-conclusion-card";
    card.innerHTML =
      '<div class="v15-conc-head">' +
        '<div><span class="v15-conc-tag">' + stTitle + '</span><h2>' + heading + '</h2></div>' +
        (isVictory ? '<img class="v15-conc-boss" src="' + boss.sprite + '" alt="' + bName + '" />' : '') +
      '</div>' +
      '<div class="v15-conc-summary">' + (summaryHtml || "") + '</div>' +
      (isVictory
        ? '<div class="v15-conc-grid">' +
            '<div class="v15-conc-box"><b>' + (typeof t === "function" ? t("bossDefeated") : "Chefe Derrotado") + ': ' + bName + '</b><p>' + bLore + '</p></div>' +
            '<div class="v15-conc-box"><b>' + (typeof t === "function" ? t("discovery") : "Descoberta") + '</b><p>' + disc + '</p></div>' +
            '<div class="v15-conc-box wide"><b>' + after + '</b></div>' +
            '<div class="v15-conc-box wide next"><b>' + (typeof t === "function" ? t("nextDestination") : "Próximo Destino") + ': ' + nextD + '</b><p>' + (typeof t === "function" ? t("whyNext") : "Motivo") + ': ' + why + '</p></div>' +
          '</div>'
        : '') +
      '<div class="v15-conc-actions" id="v15-conc-btns"></div>';
    var btns = card.querySelector("#v15-conc-btns");
    (actions || []).forEach(function (act, idx) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = idx === 0 ? "v15-btn-gold" : "v15-btn-ghost";
      b.textContent = act[0];
      b.onclick = function () {
        ov.remove();
        if (typeof act[1] === "function") act[1]();
      };
      btns.appendChild(b);
    });
    ov.appendChild(card);
    document.body.appendChild(ov);
  }

  window.V15_BOSS_DATA = V15_BOSS_DATA;
  window.STAGE_NARRATIVES = STAGE_NARRATIVES;
  window.V15_INTRO_ACTS = INTRO_ACTS;
  window.playOpeningCinematic = playOpeningCinematic;
  window.showBossEntrance = showBossEntrance;
  window.showStageConclusion = showStageConclusion;
})();
