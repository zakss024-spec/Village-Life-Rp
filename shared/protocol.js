export function sanitizeName(value) {
  return String(value ?? "").replace(/[<>\r\n]/g, "").trim().slice(0, 16) || "Pemain";
}

export function sanitizeChat(value) {
  return String(value ?? "").replace(/[<>\r\n]/g, "").trim().slice(0, 140);
}

export function clampPlayerState(value) {
  const x = Number(value?.x);
  const z = Number(value?.z);
  const rotation = Number(value?.rotation);
  if (![x, z, rotation].every(Number.isFinite)) return null;
  return {
    x: Math.max(-48, Math.min(48, x)),
    z: Math.max(-72, Math.min(72, z)),
    rotation: Math.max(-Math.PI * 4, Math.min(Math.PI * 4, rotation))
  };
}

export function parseMessage(raw) {
  try {
    const value = JSON.parse(String(raw));
    return value && !Array.isArray(value) && typeof value === "object" && typeof value.type === "string" ? value : null;
  } catch {
    return null;
  }
}