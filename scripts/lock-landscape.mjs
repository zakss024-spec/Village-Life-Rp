import { readFileSync, writeFileSync } from "node:fs";

const manifestPath = "android/app/src/main/AndroidManifest.xml";
let manifest = readFileSync(manifestPath, "utf8");
const activityPattern = /(<activity\\b[^>]*android:name="[^"]*MainActivity"[^>]*)(>)/s;

if (!activityPattern.test(manifest)) {
  throw new Error("MainActivity declaration was not found in AndroidManifest.xml");
}

manifest = manifest.replace(activityPattern, (match, opening, close) => {
  const cleaned = opening.replace(/\\s+android:screenOrientation="[^"]*"/g, "");
  return `${cleaned} android:screenOrientation="landscape"${close}`;
});
writeFileSync(manifestPath, manifest);
console.log("Android MainActivity locked to landscape.");
