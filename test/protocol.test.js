import test from "node:test";
import assert from "node:assert/strict";
import { sanitizeName, sanitizeChat, clampPlayerState, parseMessage } from "../shared/protocol.js";

test("sanitizes player names and limits their length", () => {
  assert.equal(sanitizeName("  <b>Ayu</b>\nPutri  "), "bAyu/bPutri");
  assert.equal(sanitizeName(""), "Pemain");
  assert.equal(sanitizeName("12345678901234567890"), "1234567890123456");
});

test("sanitizes chat and limits its length", () => {
  assert.equal(sanitizeChat(" halo\nsemua "), "halosemua");
  assert.equal(sanitizeChat("x".repeat(200)).length, 140);
  assert.equal(sanitizeChat("   "), "");
});

test("rejects invalid coordinates and clamps world bounds", () => {
  assert.equal(clampPlayerState({ x: "NaN", z: 0, rotation: 0 }), null);
  assert.deepEqual(clampPlayerState({ x: 99, z: -99, rotation: 7 }), { x: 48, z: -72, rotation: 7 });
});

test("accepts only JSON objects with a string message type", () => {
  assert.deepEqual(parseMessage('{"type":"join"}'), { type: "join" });
  assert.equal(parseMessage("not json"), null);
  assert.equal(parseMessage("[]"), null);
  assert.equal(parseMessage('{"type":3}'), null);
});