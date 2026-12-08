# Village Life RP

Open-world village roleplay prototype for Android and browser, built with Three.js, a self-hosted Node.js WebSocket server, and Capacitor.

## MVP features
- Procedural semi-realistic village scene: roads, houses, trees, and rice fields.
- Third-person player, keyboard controls, mobile joystick, and jump.
- Multiplayer presence, player labels, online count, and global chat.
- Server-side name/chat sanitization, movement bounds, rate limits, and player cap.
- GitHub Actions workflow for a debug APK artifact.

## Run locally
Requires Node.js 22+ and npm.

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. The WebSocket server listens on port `3001`.

## Self-host multiplayer
Run `npm run server` on an always-on Node.js host. Put a TLS reverse proxy (Caddy or Nginx) in front of the WebSocket service and configure the client with a `wss://` endpoint. Set `PORT` and `MAX_PLAYERS` environment variables. The server is not deployed by this repository; a public host, domain, and TLS endpoint are required for internet play.

## Build Android APK
The GitHub Actions workflow can be started from **Actions → Build Android APK → Run workflow**. It runs tests, builds the web assets, generates the Capacitor Android project, and uploads a debug APK artifact.

## Current limitations
This is an early prototype, not a finished game. The world uses procedural primitive meshes; polished character assets, jobs, vehicles, homes, authentication, persistence, moderation, authoritative physics, and a production server deployment remain future work. The WebSocket server is self-hosted but must be deployed by the project owner before internet multiplayer works.