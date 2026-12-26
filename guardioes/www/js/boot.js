reset();
S.over = true;
if (typeof hall === "function") {
  window.home = hall;
  home();
} else {
  M.style.display = "flex";
  M.className = "";
  M.innerHTML =
    "<h1>Guardiões do Cristal</h1><div>Falha ao carregar o menu principal. Verifique realm.js.</div>";
}
document.addEventListener("pointerdown", function () {
  sound();
});
requestAnimationFrame(loop);
