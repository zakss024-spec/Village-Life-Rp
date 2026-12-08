import * as THREE from "three";
import "./style.css";

const mount = document.querySelector("#game");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc4c8);
scene.fog = new THREE.Fog(0x9bc4c8, 55, 155);
const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 240);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
mount.append(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xeaf6ff, 0x68764a, 2));
const sun = new THREE.DirectionalLight(0xffedcf, 2.2);
sun.position.set(-24, 38, 16);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
scene.add(sun);

const material = color => new THREE.MeshStandardMaterial({ color, roughness: 1 });
const mats = {
  grass: material(0x668b4d), road: material(0x555b56), wall: material(0xd8c8a8),
  roof: material(0x765044), leaf: material(0x477747), trunk: material(0x735238),
  water: material(0x78aeb0), window: material(0x91c4c8), door: material(0x634a35)
};
function addBox(w, h, d, mat, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}
const ground = new THREE.Mesh(new THREE.PlaneGeometry(220, 220), mats.grass);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);
addBox(10, .08, 150, mats.road, 0, .04, 0);
addBox(90, .08, 7, mats.road, 0, .045, -24);
for (let z = -68; z < 70; z += 9) addBox(.16, .1, 4, material(0xe4d9b4), 0, .11, z);

function addHouse(x, z, scale = 1) {
  const w = 5.5 * scale, h = 3.1 * scale, d = 5 * scale;
  addBox(w, h, d, mats.wall, x, h / 2, z);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.6 * scale, 2.1 * scale, 4), mats.roof);
  roof.position.set(x, h + scale, z);
  roof.rotation.y = Math.PI / 4;
  roof.scale.z = .8;
  roof.castShadow = true;
  scene.add(roof);
  addBox(.9 * scale, 1.8 * scale, .12, mats.door, x, h * .29, z + d / 2 + .07);
  for (const dx of [-1.65, 1.65]) addBox(scale, scale, .12, mats.window, x + dx * scale, h * .62, z + d / 2 + .08);
}
function addTree(x, z, s = 1) {
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.22 * s, .34 * s, 2.1 * s, 7), mats.trunk);
  trunk.position.set(x, 1.05 * s, z);
  trunk.castShadow = true;
  scene.add(trunk);
  const crown = new THREE.Mesh(new THREE.SphereGeometry(1.35 * s, 8, 7), mats.leaf);
  crown.position.set(x, 2.65 * s, z);
  crown.castShadow = true;
  scene.add(crown);
}
for (let i = 0; i < 5; i++) {
  addHouse(-13 - (i % 2) * 2, -38 + i * 17, .85 + (i % 2) * .12);
  addHouse(14 + (i % 2) * 2, -32 + i * 17, .9);
}
for (let i = 0; i < 38; i++) {
  const x = (Math.random() - .5) * 90, z = (Math.random() - .5) * 135;
  if (Math.abs(x) > 8) addTree(x, z, .65 + Math.random() * .55);
}
for (let i = 0; i < 4; i++) {
  const p = addBox(18, .035, 18, material(i % 2 ? 0x739b56 : 0x86a95f), -35 - i * 2, 0, -42 + i * 27);
  p.castShadow = false;
  addBox(.25, .05, 18, mats.water, -25 - i * 2, .02, -42 + i * 27);
}

function makeAvatar(color, name) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(.42, .72, 4, 8), material(color));
  body.position.y = 1.05;
  body.castShadow = true;
  group.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.29, 12, 10), material(0xd5a47d));
  head.position.y = 1.85;
  head.castShadow = true;
  group.add(head);
  const canvas = document.createElement("canvas");
  canvas.width = 256; canvas.height = 64;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "rgba(10,22,15,.82)";
  ctx.beginPath(); ctx.roundRect(4, 5, 248, 54, 14); ctx.fill();
  ctx.font = "bold 27px system-ui"; ctx.textAlign = "center"; ctx.fillStyle = "#efffe9";
  ctx.fillText(String(name).slice(0, 16), 128, 42);
  const texture = new THREE.CanvasTexture(canvas);
  const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true }));
  label.position.y = 2.65; label.scale.set(2.1, .52, 1);
  group.add(label);
  return group;
}

const player = makeAvatar(0x3b7182, "Pemain Baru");
player.position.set(0, 0, 4);
scene.add(player);
const remotes = new Map();
const keys = {};
addEventListener("keydown", e => {
  keys[e.key.toLowerCase()] = true;
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(e.key.toLowerCase())) e.preventDefault();
});
addEventListener("keyup", e => { keys[e.key.toLowerCase()] = false; });

let moveX = 0, moveY = 0, velocityY = 0, grounded = true;
let socket = null, playerId = null, playerName = "Pemain Baru";
let lastSend = 0, lastFrame = 0;
const joystick = document.querySelector("#joystick");
const stick = document.querySelector("#stick");
let pointerId = null;
function updateJoystick(e) {
  const rect = joystick.getBoundingClientRect();
  const dx = e.clientX - rect.left - rect.width / 2;
  const dy = e.clientY - rect.top - rect.height / 2;
  const length = Math.hypot(dx, dy);
  const factor = Math.min(1, 36 / (length || 1));
  moveX = dx * factor / 36;
  moveY = dy * factor / 36;
  stick.style.transform = `translate(${dx * factor}px,${dy * factor}px)`;
}
joystick.addEventListener("pointerdown", e => {
  pointerId = e.pointerId;
  joystick.setPointerCapture(pointerId);
  updateJoystick(e);
});
joystick.addEventListener("pointermove", e => { if (e.pointerId === pointerId) updateJoystick(e); });
function resetJoystick() {
  pointerId = null; moveX = 0; moveY = 0;
  stick.style.transform = "translate(0,0)";
}
joystick.addEventListener("pointerup", resetJoystick);
joystick.addEventListener("pointercancel", resetJoystick);
document.querySelector("#jump").addEventListener("pointerdown", () => {
  if (grounded) { velocityY = 7; grounded = false; }
});

const notice = document.querySelector("#notice");
const messages = document.querySelector("#messages");
function addMessage(name, text) {
  const line = document.createElement("p");
  const author = document.createElement("b");
  author.textContent = `${name}: `;
  line.append(author, document.createTextNode(text));
  messages.append(line);
  messages.scrollTop = messages.scrollHeight;
}
function setOnline(count) {
  document.querySelector("#online-count").textContent = `${Number(count) || 0} pemain online`;
}
function addRemote(data) {
  if (!data?.id || remotes.has(data.id)) return;
  const mesh = makeAvatar(0xc18b50, data.name || "Pemain");
  mesh.position.set(data.x || 0, 0, data.z || 0);
  scene.add(mesh);
  remotes.set(data.id, { mesh, x: data.x || 0, z: data.z || 0, rotation: data.rotation || 0 });
}
function connect(url) {
  try { socket = new WebSocket(url); }
  catch { notice.textContent = "Alamat server tidak valid"; return; }
  socket.addEventListener("open", () => {
    socket.send(JSON.stringify({ type: "join", name: playerName }));
    document.querySelector("#connection").textContent = "ONLINE";
    document.querySelector("#connection").classList.add("online");
    notice.textContent = "Terhubung ke desa";
  });
  socket.addEventListener("message", event => {
    let msg;
    try { msg = JSON.parse(event.data); } catch { return; }
    if (Number.isFinite(msg.online)) setOnline(msg.online);
    if (msg.type === "welcome") {
      playerId = msg.id;
      msg.players.forEach(addRemote);
      notice.textContent = "Berhasil masuk ke desa";
    }
    if (msg.type === "player_joined") {
      addRemote(msg.player);
      addMessage("SYSTEM", `${msg.player.name} bergabung`);
    }
    if (msg.type === "player_left") {
      const remote = remotes.get(msg.id);
      if (remote) { scene.remove(remote.mesh); remotes.delete(msg.id); }
    }
    if (msg.type === "state") {
      for (const remote of msg.players) if (remote.id !== playerId) {
        if (!remotes.has(remote.id)) addRemote(remote);
        const item = remotes.get(remote.id);
        item.x = remote.x; item.z = remote.z; item.rotation = remote.rotation;
      }
    }
    if (msg.type === "chat") addMessage(msg.name, msg.text);
    if (msg.type === "error") notice.textContent = msg.message || "Server menolak koneksi";
  });
  socket.addEventListener("close", () => {
    document.querySelector("#connection").textContent = "OFFLINE";
    document.querySelector("#connection").classList.remove("online");
    notice.textContent = "Koneksi terputus. Periksa server lalu masuk kembali.";
  });
  socket.addEventListener("error", () => { notice.textContent = "Server tidak bisa dijangkau"; });
}

function animate(time) {
  requestAnimationFrame(animate);
  const dt = Math.min((time - lastFrame) / 1000 || 0, .04);
  lastFrame = time;
  const forward = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0) - moveY;
  const side = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0) + moveX;
  const direction = new THREE.Vector3(side, 0, forward);
  if (direction.lengthSq() > 1) direction.normalize();
  player.position.x = THREE.MathUtils.clamp(player.position.x + direction.x * 5.2 * dt, -48, 48);
  player.position.z = THREE.MathUtils.clamp(player.position.z - direction.z * 5.2 * dt, -72, 72);
  if (direction.lengthSq() > .01) player.rotation.y = Math.atan2(direction.x, -direction.z);
  velocityY -= 18 * dt;
  player.position.y += velocityY * dt;
  if (player.position.y <= 0) { player.position.y = 0; velocityY = 0; grounded = true; }
  camera.position.lerp(new THREE.Vector3(player.position.x, player.position.y + 5.5, player.position.z + 9), .09);
  camera.lookAt(player.position.x, player.position.y + 1, player.position.z);
  for (const remote of remotes.values()) {
    remote.mesh.position.lerp(new THREE.Vector3(remote.x, 0, remote.z), .18);
    remote.mesh.rotation.y = remote.rotation;
  }
  if (socket?.readyState === WebSocket.OPEN && time - lastSend > 80) {
    socket.send(JSON.stringify({ type: "move", x: player.position.x, z: player.position.z, rotation: player.rotation.y }));
    lastSend = time;
  }
  renderer.render(scene, camera);
}
requestAnimationFrame(animate);

addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
});

document.querySelector("#entry-form").addEventListener("submit", e => {
  e.preventDefault();
  playerName = document.querySelector("#name-input").value.trim().slice(0, 16) || "Pemain";
  document.querySelector("#player-name").textContent = playerName;
  const url = document.querySelector("#server-input").value.trim();
  if (!/^wss?:\/\//i.test(url)) { notice.textContent = "Alamat server harus diawali ws:// atau wss://"; return; }
  document.querySelector("#setup").classList.add("hidden");
  connect(url);
});
document.querySelector("#chat-toggle").addEventListener("click", () => document.querySelector("#chat-panel").classList.toggle("hidden"));
document.querySelector("#chat-close").addEventListener("click", () => document.querySelector("#chat-panel").classList.add("hidden"));
document.querySelector("#chat-form").addEventListener("submit", e => {
  e.preventDefault();
  const input = document.querySelector("#chat-input");
  const text = input.value.trim();
  if (text && socket?.readyState === WebSocket.OPEN) { socket.send(JSON.stringify({ type: "chat", text })); input.value = ""; }
  else if (text) addMessage("SYSTEM", "Hubungkan ke server untuk mengirim chat");
});
