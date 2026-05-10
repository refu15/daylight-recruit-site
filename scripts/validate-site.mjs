import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const requiredFiles = ["index.html", "styles.css", "script.js"];
const requiredAssets = [
  "assets/photos/hero-team.jpg",
  "assets/photos/mobile-hero.jpg",
  "assets/photos/photo-woman.jpg",
  "assets/photos/photo-training.jpg",
  "assets/photos/photo-smile.jpg",
  "assets/photos/member-akari.jpg",
  "assets/photos/member-sota.jpg",
  "assets/photos/member-mio.jpg",
  "assets/photos/daily-work.jpg",
  "assets/photos/staff-pair.jpg",
];

for (const file of [...requiredFiles, ...requiredAssets]) {
  const absolute = path.join(root, file);
  if (!fs.existsSync(absolute)) {
    throw new Error(`Missing required file: ${file}`);
  }
}

const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const css = fs.readFileSync(path.join(root, "styles.css"), "utf8");

const localRefs = [...html.matchAll(/(?:src|href)="\.\/([^"#?]+)(?:[?#][^"]*)?"/g)].map((match) => match[1]);
for (const ref of localRefs) {
  if (ref.startsWith("#")) continue;
  const absolute = path.join(root, ref);
  if (!fs.existsSync(absolute)) {
    throw new Error(`Broken local reference in index.html: ${ref}`);
  }
}

const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]));
const anchors = [...html.matchAll(/href="#([^"]+)"/g)].map((match) => match[1]);
for (const anchor of anchors) {
  if (!ids.has(anchor) && anchor !== "top") {
    throw new Error(`Broken in-page anchor: #${anchor}`);
  }
}

if (/<img\b(?![^>]*\balt=)/i.test(html)) {
  throw new Error("Every image must include alt text.");
}

if (/font-size:\s*[^;]*vw/i.test(css)) {
  throw new Error("Avoid viewport-scaled font sizes.");
}

if (/letter-spacing:\s*-/i.test(css)) {
  throw new Error("Avoid negative letter spacing.");
}

console.log("Static site validation passed.");
