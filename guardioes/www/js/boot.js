reset();
S.over = true;
home();
document.addEventListener("pointerdown", function () {
  sound();
});
requestAnimationFrame(loop);
