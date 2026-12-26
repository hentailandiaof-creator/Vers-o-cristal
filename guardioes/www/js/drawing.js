function circ(x, y, r, c) {
  g.fillStyle = c;
  g.strokeStyle = "#120c26";
  g.lineWidth = 2;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fill();
  g.stroke();
}
function eyes(x, y) {
  g.fillStyle = "#120c26";
  g.fillRect(x - 6, y - 3, 3, 6);
  g.fillRect(x + 3, y - 3, 3, 6);
}
function text(s, x, y, n, c) {
  g.font = "bold " + n + "px sans-serif";
  g.textAlign = "center";
  g.lineWidth = 3;
  g.strokeStyle = "#120c26";
  g.strokeText(s, x, y);
  g.fillStyle = c || "#fff";
  g.fillText(s, x, y);
}
function shadow(x, y, r) {
  g.fillStyle = "#0005";
  g.beginPath();
  g.ellipse(x, y, r, r * 0.35, 0, 0, 7);
  g.fill();
}
function tri(c, p) {
  g.fillStyle = c;
  g.strokeStyle = "#120c26";
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(p[0], p[1]);
  g.lineTo(p[2], p[3]);
  g.lineTo(p[4], p[5]);
  g.closePath();
  g.fill();
  g.stroke();
}
