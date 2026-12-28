import express from "express";
import http from "http";
import path from "path";
import { createRequire } from "module";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);

const app = express();
const PORT = Number(process.env.PORT || 3000);
const WWW_DIR = path.resolve(__dirname, "guardioes", "www");

app.use(
  express.static(WWW_DIR, {
    index: "index.html",
    acceptRanges: true,
    setHeaders: (res, filePath) => {
      if (filePath.endsWith(".js") || filePath.endsWith(".mjs")) {
        res.setHeader("Content-Type", "application/javascript; charset=utf-8");
      } else if (filePath.endsWith(".webp")) {
        res.setHeader("Content-Type", "image/webp");
      } else if (filePath.endsWith(".mp4")) {
        res.setHeader("Content-Type", "video/mp4");
      } else if (filePath.endsWith(".webm")) {
        res.setHeader("Content-Type", "video/webm");
      } else if (filePath.endsWith(".css")) {
        res.setHeader("Content-Type", "text/css; charset=utf-8");
      }
      res.setHeader("Cache-Control", "no-store");
    },
  }),
);

app.get("/api/raid/health", (_req, res) => {
  res.json({ ok: true, service: "guardioes-raid-server-v16", wsPath: "/ws/raid" });
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(WWW_DIR, "index.html"));
});

const server = http.createServer(app);
try {
  const { attachRaidWebSocket } = require(path.resolve(__dirname, "guardioes", "raid-server", "server.js"));
  attachRaidWebSocket(server, "/ws/raid");
  console.log("Raid Online WebSocket mounted at /ws/raid");
} catch (err) {
  console.error("Failed to attach Raid WebSocket:", err);
}

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Guardioes do Cristal V16 preview running at http://localhost:${PORT}`);
});
