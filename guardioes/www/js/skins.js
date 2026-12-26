var HC = "#e33 #4cf #fd6 #a4f #5d8 #f8b #eee #333 #f80 #36c".split(" "),
  CC = "#246 #a24 #285 #628 #b72 #178 #c36 #554 #47c #939".split(" ");
function skin(k, n) {
  if (!(n > 100)) return SK[n];
  var of = +LK[k][1];
  if (n == 103)
    return [
      "Sentinela do Eclipse",
      "#abdcff",
      "#38245d",
      of === 3 ? 4 : 3,
      7,
      11,
    ];
  if (n == 101)
    return [
      "Traje de " +
        ["Viagem", "Gala", "Caçada", "Academia Arcana", "Festival"][k % 5],
      HC[(k + 3) % 10],
      CC[(k + 5) % 10],
      (of + 2) % 6,
      [2, 4, 6, 8, 1][k % 5],
      [1, 7, 2, 13, 9][(k + 2) % 5],
    ];
  return [
    "Ascensão " + ["Celestial", "Abissal", "Real", "Lunar", "Solar"][k % 5],
    ["#fff", "#d9f", "#fe9", "#bff", "#fb8"][k % 5],
    ["#e0a828", "#35104f", "#1c3fb0", "#5a6ad0", "#d04820"][k % 5],
    5,
    [1, 7, 5, 8, 1][k % 5],
    [10, 2, 7, 13, 9][k % 5],
  ];
}
function skinlist(k) {
  return [0].concat(
    lv(k) >= 2 ? [101] : [],
    lv(k) >= 4 ? [102] : [],
    lv(k) >= 6 ? [103] : [],
    own[k] || [],
  );
}
