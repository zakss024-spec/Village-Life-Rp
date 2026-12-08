import { createServer } from "node:http";
import { WebSocketServer } from "ws";
import { randomUUID } from "node:crypto";
import { clampPlayerState, parseMessage, sanitizeChat, sanitizeName } from "../shared/protocol.js";

const PORT = Number(process.env.PORT || 3001);
const MAX_PLAYERS = Math.max(1, Math.min(128, Number(process.env.MAX_PLAYERS || 32)));
const httpServer = createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
    res.end(JSON.stringify({ status: "ok", service: "village-life-rp", online: players.size }));
    return;
  }
  res.writeHead(404, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify({ error: "Not found" }));
});
const wss = new WebSocketServer({ server: httpServer, maxPayload: 2048, perMessageDeflate: false });
const players = new Map();

const send = (ws, data) => {
  if (ws.readyState === 1) ws.send(JSON.stringify(data));
};
const publicPlayer = p => ({ id: p.id, name: p.name, x: p.x, z: p.z, rotation: p.rotation });
function broadcast(data, except = null) {
  for (const [client] of players) if (client !== except) send(client, data);
}

wss.on("connection", ws => {
  if (players.size >= MAX_PLAYERS) {
    send(ws, { type: "error", message: "Desa sedang penuh." });
    ws.close(1013, "World full");
    return;
  }

  const id = randomUUID();
  let player = null;
  ws.on("message", raw => {
    const msg = parseMessage(raw.toString());
    if (!msg) return;

    if (msg.type === "join" && !player) {
      player = { id, name: sanitizeName(msg.name), x: 0, z: 4, rotation: 0, lastMove: 0, lastChat: 0 };
      players.set(ws, player);
      send(ws, { type: "welcome", id, players: [...players.values()].filter(p => p.id !== id).map(publicPlayer), online: players.size });
      broadcast({ type: "player_joined", player: publicPlayer(player), online: players.size }, ws);
      return;
    }
    if (!player) return;

    if (msg.type === "move") {
      const now = Date.now();
      if (now - player.lastMove < 50) return;
      const next = clampPlayerState(msg);
      if (!next) return;
      const elapsed = Math.max(0.05, Math.min((now - (player.lastMove || now - 100)) / 1000, 0.25));
      const distance = Math.hypot(next.x - player.x, next.z - player.z);
      if (distance > 8.5 * elapsed + 1.25) return;
      Object.assign(player, next, { lastMove: now });
      return;
    }

    if (msg.type === "chat") {
      const now = Date.now();
      if (now - player.lastChat < 700) return;
      const text = sanitizeChat(msg.text);
      if (!text) return;
      player.lastChat = now;
      broadcast({ type: "chat", name: player.name, text, at: now });
    }
  });

  ws.on("close", () => {
    if (!player) return;
    players.delete(ws);
    broadcast({ type: "player_left", id, online: players.size });
  });
  ws.on("error", () => {});
});

const ticker = setInterval(() => {
  broadcast({ type: "state", players: [...players.values()].map(publicPlayer), online: players.size });
}, 100);
wss.on("close", () => clearInterval(ticker));
httpServer.listen(PORT, "0.0.0.0", () => console.log(`Village Life RP server listening on :${PORT}`));