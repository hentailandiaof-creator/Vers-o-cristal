// Guardiões do Cristal — Pira V12: Ilustrações SVG Vetoriais Exclusivas para Todos os Itens do Inventário
// Zero emojis genéricos! Cada material, relíquia, arma e armadura possui silhueta, gradiente facetado e brilho próprios.

(function () {
  var svgCache = {};

  function wrapSvg(inner, c1, c2, glow) {
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96">' +
      '<defs>' +
      '<radialGradient id="bg" cx="50%" cy="45%" r="52%">' +
      '<stop offset="0%" stop-color="' + (glow || c1) + '" stop-opacity="0.38"/>' +
      '<stop offset="100%" stop-color="#0b061d" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<linearGradient id="g1" x1="15%" y1="10%" x2="85%" y2="90%">' +
      '<stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"/>' +
      '<stop offset="32%" stop-color="' + c1 + '"/>' +
      '<stop offset="100%" stop-color="' + (c2 || "#2a124e") + '"/>' +
      '</linearGradient>' +
      '<linearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '<stop offset="0%" stop-color="#fff4c4"/>' +
      '<stop offset="50%" stop-color="#f2bd52"/>' +
      '<stop offset="100%" stop-color="#8c5412"/>' +
      '</linearGradient>' +
      '</defs>' +
      '<circle cx="48" cy="48" r="44" fill="url(#bg)"/>' +
      inner +
      '</svg>'
    );
  }

  function toDataUri(svg) {
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  function drawItemShape(id, c1, c2) {
    switch (id) {
      case "cris":
        return wrapSvg(
          '<polygon points="48,10 74,40 48,86 22,40" fill="url(#g1)" stroke="#e6f9ff" stroke-width="2"/>' +
          '<polygon points="48,10 61,40 48,86" fill="#ffffff" fill-opacity="0.22"/>' +
          '<polygon points="48,10 35,40 22,40" fill="#1a4e8c" fill-opacity="0.32"/>' +
          '<circle cx="38" cy="29" r="3" fill="#fff"/>' +
          '<path d="M20 20l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#fff" opacity="0.8"/>',
          c1, c2, c1
        );
      case "ore":
        return wrapSvg(
          '<polygon points="18,62 28,28 54,18 76,34 80,62 56,78 30,76" fill="#464d68" stroke="#c8d4f0" stroke-width="2"/>' +
          '<polygon points="28,28 54,18 58,44 36,52" fill="#6f7b9e"/>' +
          '<polygon points="58,44 76,34 80,62 56,78" fill="#2c3147"/>' +
          '<polygon points="42,36 52,30 58,44 48,54" fill="url(#g1)" stroke="#fff" stroke-width="1"/>' +
          '<polygon points="62,50 72,46 70,60 60,64" fill="' + c1 + '" opacity="0.9"/>',
          c1, c2, c1
        );
      case "cristal_ancestral":
        return wrapSvg(
          '<polygon points="48,8 68,36 60,82 36,82 28,36" fill="url(#g1)" stroke="#dff9ff" stroke-width="2"/>' +
          '<polygon points="22,44 34,30 32,76 18,66" fill="' + c1 + '" opacity="0.85" stroke="#fff" stroke-width="1"/>' +
          '<polygon points="74,44 62,30 64,76 78,66" fill="' + c2 + '" opacity="0.9" stroke="#bff0ff" stroke-width="1"/>' +
          '<line x1="48" y1="8" x2="48" y2="82" stroke="#ffffff" stroke-opacity="0.65" stroke-width="1.5"/>',
          c1, c2, c1
        );
      case "nucleo_elemental":
        return wrapSvg(
          '<circle cx="48" cy="48" r="22" fill="url(#g1)" stroke="#ffffff" stroke-width="2"/>' +
          '<ellipse cx="48" cy="48" rx="34" ry="12" fill="none" stroke="' + c1 + '" stroke-width="3" transform="rotate(-24 48 48)"/>' +
          '<ellipse cx="48" cy="48" rx="34" ry="12" fill="none" stroke="#ffd96b" stroke-width="2.2" transform="rotate(36 48 48)"/>' +
          '<circle cx="42" cy="40" r="6" fill="#fff" opacity="0.72"/>',
          c1, c2, c1
        );
      case "essencia_astral":
        return wrapSvg(
          '<path d="M40 16h16v12l16 28a18 18 0 0 1-16 26H40a18 18 0 0 1-16-26l16-28z" fill="#1e0d3d" stroke="url(#gold)" stroke-width="2.5"/>' +
          '<path d="M31 54q17-10 34 0a16 16 0 0 1-15 24h-4a16 16 0 0 1-15-24z" fill="url(#g1)"/>' +
          '<rect x="37" y="12" width="22" height="7" rx="3" fill="url(#gold)"/>' +
          '<circle cx="42" cy="60" r="3" fill="#fff"/><circle cx="55" cy="66" r="2.2" fill="#ffe699"/>',
          c1, c2, c1
        );
      case "coracao_dragao":
        return wrapSvg(
          '<path d="M48 84C24 68 16 50 18 34c2-14 16-22 30-10 14-12 28-4 30 10 2 16-6 34-30 50z" fill="url(#g1)" stroke="#ffd278" stroke-width="2.4"/>' +
          '<path d="M48 26l-8 24 12 10-6 18" fill="none" stroke="#fff2b0" stroke-width="2.6" stroke-linecap="round"/>' +
          '<circle cx="34" cy="36" r="5" fill="#fff" opacity="0.65"/>',
          c1, c2, "#ff5e28"
        );
      case "reliquia_eclipse":
        return wrapSvg(
          '<circle cx="48" cy="48" r="30" fill="#17082e" stroke="url(#gold)" stroke-width="3"/>' +
          '<circle cx="48" cy="48" r="21" fill="url(#g1)"/>' +
          '<circle cx="55" cy="44" r="18" fill="#140524"/>' +
          '<path d="M48 8l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#fff2b8"/>',
          c1, c2, c1
        );
      case "frag_dimensional":
        return wrapSvg(
          '<polygon points="48,10 80,29 80,67 48,86 16,67 16,29" fill="none" stroke="' + c1 + '" stroke-width="3.2"/>' +
          '<polygon points="48,22 69,34 69,62 48,74 27,62 27,34" fill="url(#g1)" stroke="#fff" stroke-width="1.5"/>' +
          '<line x1="48" y1="10" x2="48" y2="86" stroke="#b8d0ff" stroke-width="1.6" stroke-dasharray="4 3"/>',
          c1, c2, c1
        );
      case "nucleo_divino":
        return wrapSvg(
          '<polygon points="48,6 58,34 88,48 58,62 48,90 38,62 8,48 38,34" fill="url(#g1)" stroke="#fff8d6" stroke-width="2"/>' +
          '<circle cx="48" cy="48" r="16" fill="#fff3c2" stroke="url(#gold)" stroke-width="3"/>' +
          '<circle cx="48" cy="48" r="8" fill="#ffffff"/>',
          c1, c2, "#ffd96b"
        );
      case "eco_infinito":
        return wrapSvg(
          '<path d="M20 48c0-14 14-18 28 0s28 14 28 0-14-18-28 0-28 14-28 0z" fill="none" stroke="' + c1 + '" stroke-width="10" stroke-linecap="round"/>' +
          '<path d="M20 48c0-14 14-18 28 0s28 14 28 0-14-18-28 0-28 14-28 0z" fill="none" stroke="#eaffff" stroke-width="3" stroke-linecap="round"/>' +
          '<circle cx="48" cy="48" r="5" fill="#fff"/>',
          c1, c2, c1
        );
      case "poeira_temporal":
        return wrapSvg(
          '<rect x="26" y="14" width="44" height="6" rx="2" fill="url(#gold)"/>' +
          '<rect x="26" y="76" width="44" height="6" rx="2" fill="url(#gold)"/>' +
          '<path d="M31 20h34c0 18-13 22-17 28 4 6 17 10 17 28H31c0-18 13-22 17-28-4-6-17-10-17-28z" fill="#1b1236" stroke="' + c1 + '" stroke-width="2.2"/>' +
          '<polygon points="36,24 60,24 48,44" fill="url(#g1)"/>' +
          '<polygon points="35,74 61,74 48,56" fill="url(#g1)"/>',
          c1, c2, c1
        );
      case "nucleo_vazio":
        return wrapSvg(
          '<circle cx="48" cy="48" r="28" fill="none" stroke="' + c1 + '" stroke-width="3" stroke-dasharray="10 6"/>' +
          '<circle cx="48" cy="48" r="19" fill="#0d041a" stroke="#f09bff" stroke-width="3"/>' +
          '<ellipse cx="48" cy="48" rx="34" ry="8" fill="none" stroke="#cf78ff" stroke-width="2.4" transform="rotate(-18 48 48)"/>' +
          '<circle cx="48" cy="48" r="10" fill="#03000a"/>',
          c1, c2, c1
        );
      case "essencia_eterna":
        return wrapSvg(
          '<circle cx="48" cy="48" r="26" fill="url(#g1)" opacity="0.9"/>' +
          '<path d="M48 10l9 29 29 9-29 9-9 29-9-29-29-9 29-9z" fill="#fff3fd" stroke="url(#gold)" stroke-width="2"/>' +
          '<circle cx="48" cy="48" r="9" fill="#ffffff"/>',
          c1, c2, c1
        );
      case "gear_weapon":
        return wrapSvg(
          '<g transform="rotate(40 48 48)">' +
          '<path d="M48 10l8 16v34H40V26z" fill="url(#g1)" stroke="#ffffff" stroke-width="1.8"/>' +
          '<line x1="48" y1="12" x2="48" y2="58" stroke="#fff" stroke-opacity="0.7" stroke-width="1.5"/>' +
          '<rect x="30" y="58" width="36" height="6" rx="2" fill="url(#gold)"/>' +
          '<rect x="44" y="64" width="8" height="18" rx="2" fill="#3a1c5e" stroke="#f2bd52" stroke-width="1.2"/>' +
          '<circle cx="48" cy="84" r="5" fill="url(#gold)"/>' +
          '</g>',
          c1, c2, c1
        );
      case "gear_boots":
        return wrapSvg(
          '<path d="M32 20h26v30l18 14c4 3 4 14-4 14H26c-6 0-8-4-8-10V52l14-8z" fill="url(#g1)" stroke="#fff4d6" stroke-width="2"/>' +
          '<rect x="30" y="20" width="30" height="8" rx="3" fill="url(#gold)"/>' +
          '<path d="M32 42l-16-8 6 14" fill="#d9ecff" stroke="' + c1 + '" stroke-width="1.5"/>' +
          '<rect x="20" y="72" width="56" height="6" rx="2" fill="#1e1033"/>',
          c1, c2, c1
        );
      case "gear_lens":
      default:
        return wrapSvg(
          '<circle cx="48" cy="48" r="24" fill="url(#g1)" stroke="url(#gold)" stroke-width="5"/>' +
          '<circle cx="48" cy="48" r="15" fill="#10183a" opacity="0.55"/>' +
          '<path d="M38 38a14 14 0 0 1 18-2" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' +
          '<polygon points="48,14 54,24 42,24" fill="url(#gold)"/>' +
          '<polygon points="48,82 54,72 42,72" fill="url(#gold)"/>',
          c1, c2, c1
        );
    }
  }

  function getItemArtUrl(id, color, color2) {
    var key = id + "|" + (color || "") + "|" + (color2 || "");
    if (svgCache[key]) return svgCache[key];
    var c1 = color || "#9ee8ff";
    var c2 = color2 || "#2a1a5e";
    var uri = toDataUri(drawItemShape(id, c1, c2));
    svgCache[key] = uri;
    return uri;
  }

  function getGearArtUrl(gearType, rank) {
    var rankCols = [
      ["#b6c0d4", "#3d465a"], // D
      ["#5ce8a0", "#185c42"], // C
      ["#60b4ff", "#1c3d94"], // B
      ["#cb85ff", "#4d1a8a"], // A
      ["#ffd86b", "#a84a18"], // S
    ];
    var pair = rankCols[Math.max(0, Math.min(4, rank || 0))];
    var kind = gearType === 0 ? "gear_weapon" : gearType === 1 ? "gear_boots" : "gear_lens";
    return getItemArtUrl(kind, pair[0], pair[1]);
  }

  window.getItemArtUrl = getItemArtUrl;
  window.getGearArtUrl = getGearArtUrl;
})();
