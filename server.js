const express = require("express");
const path = require("path");

const app = express();
const port = Number(process.env.PORT) || 3000;
const host = "0.0.0.0";
const staticDir = path.join(__dirname, "guardioes", "www");

const fs = require("fs");
const apkPath = path.join(__dirname, "guardioes", "downloads", "guardioes-do-cristal.apk");
const apkLote4Path = path.join(__dirname, "guardioes", "downloads", "guardioes-do-cristal-lote4.apk");

app.get("/download/guardioes-do-cristal-lote4.apk", (req, res) => {
  const target = fs.existsSync(apkLote4Path) ? apkLote4Path : apkPath;
  if (!fs.existsSync(target)) {
    res.status(404).send("APK Lote 4 ainda não disponível.");
    return;
  }
  res.download(target, "guardioes-do-cristal-lote4.apk");
});

app.get("/download/guardioes-do-cristal.apk", (req, res) => {
  if (!fs.existsSync(apkPath)) {
    res.status(404).send("APK ainda não disponível.");
    return;
  }
  res.download(apkPath, "guardioes-do-cristal.apk");
});

app.use(express.static(staticDir));

app.use((req, res) => {
  if (req.method === "GET" && req.accepts("html")) {
    res.sendFile(path.join(staticDir, "index.html"));
    return;
  }
  res.status(404).end();
});

app.listen(port, host, () => {
  console.log(`Guardiões do Cristal running at http://${host}:${port}`);
});
