import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { escapeXml } from "../scripts/generate.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

test("escapeXml neutralizes XML characters", () => {
  assert.equal(escapeXml(`<a&"b'>`), "&lt;a&amp;&quot;b&apos;&gt;");
});

test("README enforces antislop hygiene and links all 8 project panels + 3 social stamps", () => {
  const readme = fs.readFileSync(path.join(root, "README.md"), "utf8");
  assert.ok(!readme.includes("\u2014"), "README must not contain em dash");
  assert.ok(!readme.includes("shields.io"), "README must not use generic shields.io badges");
  assert.ok(!/\bIoT\b/i.test(readme), "README should keep focus off IoT");
  assert.ok(readme.includes("./assets/manga-cover.jpg"));
  assert.ok(readme.includes("./assets/manga-strip.jpg"));

  for (let i = 1; i <= 8; i += 1) {
    const id = `arc-0${i}`;
    assert.ok(readme.includes(`./assets/${id}-dark.svg`), `Missing ${id}-dark.svg`);
    assert.ok(readme.includes(`./assets/${id}-light.svg`), `Missing ${id}-light.svg`);
  }
  for (const s of ["social-portfolio", "social-instagram", "social-github"]) {
    assert.ok(readme.includes(`./assets/${s}-dark.svg`), `Missing ${s}-dark.svg`);
    assert.ok(readme.includes(`./assets/${s}-light.svg`), `Missing ${s}-light.svg`);
  }
});

test("all 36 dark/light SVGs are valid XML and both manga artworks exist", () => {
  const bases = [
    "masthead",
    "character-sheet",
    "section-works",
    "arc-01",
    "arc-02",
    "arc-03",
    "arc-04",
    "arc-05",
    "arc-06",
    "arc-07",
    "arc-08",
    "arsenal",
    "ship-rhythm",
    "dispatch",
    "colophon",
    "social-portfolio",
    "social-instagram",
    "social-github",
  ];

  for (const base of bases) {
    for (const mode of ["dark", "light"]) {
      const name = `${base}-${mode}.svg`;
      const svg = fs.readFileSync(path.join(root, "assets", name), "utf8");
      assert.ok(svg.startsWith("<svg ") && svg.trim().endsWith("</svg>"), `Invalid SVG ${name}`);
      assert.ok(!/<script\b/i.test(svg), `No scripts in ${name}`);
      assert.ok(!svg.includes("\u2014"), `No em dash in ${name}`);
      const noComments = svg.replace(/<!--[\s\S]*?-->/g, "");
      assert.ok(!/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-f]+);)/i.test(noComments), `Unescaped & in ${name}`);
    }
  }

  for (const img of ["manga-cover.jpg", "manga-strip.jpg"]) {
    const stat = fs.statSync(path.join(root, "assets", img));
    assert.ok(stat.size > 20_000 && stat.size < 450_000, `Expected optimized ${img}, got ${stat.size} bytes`);
  }
});
