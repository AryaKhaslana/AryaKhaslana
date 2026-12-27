import fs from "node:fs";
import path from "node:path";

const USERNAME = process.env.GITHUB_USERNAME || "AryaKhaslana";
const REPO_ROOT = path.resolve(import.meta.dirname, "..");
const OUT_SVG = path.join(REPO_ROOT, "assets/05-contribution-tv.svg");
const HERO_SVG = path.join(REPO_ROOT, "assets/01-midnight-hero.svg");
const RISE_B64 = fs.readFileSync(path.join(REPO_ROOT, "scripts/rise-mini.b64"), "utf8").trim();

// Persona 4 Golden palette
const YEL = "#FFD600";
const BLK = "#111114";
const WHT = "#FFFFFF";
const RED = "#FF3B4E";
const ORG = "#FF8A00";
const MINT = "#00C9A7";
const CYAN = "#00B4F0";
const BLUE = "#2F7CF6";
const PURP = "#9B51E0";
const RAINBOW = [RED, ORG, YEL, MINT, CYAN, BLUE, PURP];

// Level 0..4 colors (P4 Golden heat scale: dark slate -> yellow -> orange -> coral red -> glowing mint-teal peak!)
const LEVEL_COLORS = ["#22222E", YEL, ORG, RED, MINT];
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

async function fetchContributions() {
  const res = await fetch(`https://github.com/users/${USERNAME}/contributions`, {
    headers: { "User-Agent": "lintas-profile-updater/1.0" },
  });
  if (!res.ok) throw new Error(`Failed to fetch contributions: ${res.status}`);
  const html = await res.text();

  // Map tooltip id -> numeric count
  const countsById = new Map();
  const tipRe = /<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]+)<\/tool-tip>/g;
  for (const m of html.matchAll(tipRe)) {
    const text = m[2].trim();
    const numMatch = text.match(/^(\d[\d,]*)\s+contribution/);
    countsById.set(m[1], numMatch ? Number(numMatch[1].replace(/,/g, "")) : 0);
  }

  const cells = [];
  const tdRe = /<td[^>]*data-date="([0-9-]+)"[^>]*id="(contribution-day-component-(\d+)-(\d+))"[^>]*data-level="([0-4])"[^>]*>/g;
  for (const m of html.matchAll(tdRe)) {
    const date = m[1];
    const id = m[2];
    const row = Number(m[3]);
    const col = Number(m[4]);
    const level = Number(m[5]);
    const count = countsById.get(id) ?? 0;
    cells.push({ date, row, col, level, count });
  }

  if (cells.length === 0) {
    throw new Error("Parsed 0 contribution cells — GitHub markup may have changed.");
  }

  cells.sort((a, b) => a.date.localeCompare(b.date));
  const total = cells.reduce((sum, c) => sum + c.count, 0);
  const activeDays = cells.filter((c) => c.count > 0).length;

  let bestStreak = 0;
  let curStreak = 0;
  let peakDay = cells[0];
  for (const c of cells) {
    if (c.count > 0) {
      curStreak++;
      if (curStreak > bestStreak) bestStreak = curStreak;
    } else {
      curStreak = 0;
    }
    if (c.count > peakDay.count) peakDay = c;
  }

  return { cells, total, activeDays, bestStreak, peakDay };
}

function rainbowBar(y = 0, h = 8, w = 1200) {
  const sw = w / RAINBOW.length;
  return RAINBOW.map((c, i) =>
    `<rect x="${(i * sw).toFixed(1)}" y="${y}" width="${(sw + 0.5).toFixed(1)}" height="${h}" fill="${c}"/>`
  ).join("");
}

function buildSvg({ cells, total, activeDays, bestStreak, peakDay }) {
  const maxCol = Math.max(...cells.map((c) => c.col));
  const totalCols = maxCol + 1;
  const gridX = 58;
  const gridY = 112;
  const cell = 16;
  const gap = 4.6;
  const pitch = cell + gap;
  const gridW = totalCols * pitch;
  const gridH = 7 * pitch;

  // Month labels placed at first appearance of each month after previous
  const monthLabels = [];
  let lastMonth = -1;
  let lastLabelCol = -4;
  for (let col = 0; col <= maxCol; col++) {
    const first = cells.find((c) => c.col === col);
    if (!first) continue;
    const m = Number(first.date.slice(5, 7)) - 1;
    if (m !== lastMonth && col - lastLabelCol >= 3) {
      monthLabels.push(
        `<text x="${(gridX + col * pitch).toFixed(1)}" y="${gridY - 12}" class="mono" font-size="11.5" font-weight="700" fill="${YEL}" letter-spacing="1">${MONTHS[m]}</text>`
      );
      lastMonth = m;
      lastLabelCol = col;
    }
  }

  // Contribution squares + animated twinkle on level-4 peak cells
  const cellSvg = cells.map((c) => {
    const x = gridX + c.col * pitch;
    const y = gridY + c.row * pitch;
    const fill = LEVEL_COLORS[c.level] || LEVEL_COLORS[0];
    const isPeak = c.date === peakDay.date;
    const extra = c.level === 4
      ? ` class="peak-cell" style="animation-delay:${((c.col * 0.11 + c.row * 0.19) % 2.8).toFixed(2)}s"`
      : "";
    const ring = isPeak
      ? `<rect x="${(x - 2).toFixed(1)}" y="${(y - 2).toFixed(1)}" width="${cell + 4}" height="${cell + 4}" rx="4" fill="none" stroke="${WHT}" stroke-width="2" class="target-blink"/>`
      : "";
    return `<rect${extra} x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cell}" height="${cell}" rx="3" fill="${fill}"><title>${c.date}: ${c.count} contributions</title></rect>${ring}`;
  }).join("\n");

  const peakX = gridX + peakDay.col * pitch + cell / 2;
  const peakY = gridY + peakDay.row * pitch + cell / 2;

  const formattedTotal = total.toLocaleString("en-US");
  const peakLabel = `${peakDay.count} ON ${peakDay.date.slice(5).replace("-", "/")}`;

  // Legend cells
  const legX = 58;
  const legY = 278;
  const legSquares = LEVEL_COLORS.map((col, i) =>
    `<rect x="${legX + 46 + i * 22}" y="${legY - 12}" width="15" height="15" rx="3" fill="${col}"/>`
  ).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 326" width="1200" height="326" role="img" aria-label="Midnight Activity — ${formattedTotal} contributions in the last year">
  <defs>
    <pattern id="ct-stripes" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)">
      <rect width="28" height="28" fill="${BLK}"/>
      <rect width="10" height="28" fill="${WHT}" fill-opacity="0.035"/>
    </pattern>
    <linearGradient id="rise-scan" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${CYAN}" stop-opacity="0"/>
      <stop offset="42%" stop-color="${YEL}" stop-opacity="0.24"/>
      <stop offset="50%" stop-color="${WHT}" stop-opacity="0.65"/>
      <stop offset="58%" stop-color="${RED}" stop-opacity="0.26"/>
      <stop offset="100%" stop-color="${RED}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="ct-clip"><rect x="0" y="0" width="1200" height="326" rx="10"/></clipPath>
    <clipPath id="grid-clip"><rect x="${gridX - 6}" y="${gridY - 6}" width="${(gridW + 12).toFixed(1)}" height="${(gridH + 12).toFixed(1)}" rx="6"/></clipPath>
    <clipPath id="rise-circ-ct"><circle cx="1126" cy="276" r="28"/></clipPath>
    <style>
      .sans { font-family: 'DejaVu Sans', 'Liberation Sans', Helvetica, Arial, sans-serif; }
      .mono { font-family: 'JetBrains Mono', 'DejaVu Sans Mono', 'Liberation Mono', monospace; }
      .scanner { animation: sweep 10s ease-in-out infinite; }
      .reticle { animation: retSweep 10s ease-in-out infinite; }
      .peak-cell { animation: pk 2.4s ease-in-out infinite; }
      .target-blink { animation: tb 1.5s steps(2, start) infinite; }
      .nav-pulse { animation: np 2.2s ease-in-out infinite; }
      @keyframes sweep {
        0% { transform: translateX(-60px); }
        50% { transform: translateX(${(gridW - 20).toFixed(0)}px); }
        100% { transform: translateX(-60px); }
      }
      @keyframes retSweep {
        0% { transform: translateX(0px); }
        50% { transform: translateX(${(gridW - 70).toFixed(0)}px); }
        100% { transform: translateX(0px); }
      }
      @keyframes pk { 0%, 100% { opacity: 1; } 50% { opacity: 0.62; } }
      @keyframes tb { 0%, 100% { opacity: 1; } 50% { opacity: 0.25; } }
      @keyframes np { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }
    </style>
  </defs>

  <g clip-path="url(#ct-clip)">
    <rect width="1200" height="326" fill="${BLK}"/>
    <rect width="1200" height="326" fill="url(#ct-stripes)"/>
    ${rainbowBar(0, 8, 1200)}

    <!-- Header tag -->
    <g transform="translate(44, 24)">
      <rect x="5" y="5" width="388" height="42" fill="${MINT}" transform="skewX(-10)"/>
      <rect x="0" y="0" width="388" height="42" fill="${YEL}" transform="skewX(-10)"/>
      <text x="190" y="28" text-anchor="middle" class="sans" font-size="18.5" font-weight="900" fill="${BLK}" letter-spacing="1.6">05 // MIDNIGHT ACTIVITY</text>
    </g>

    <!-- Live Real Stats Pills -->
    <g transform="translate(470, 25)">
      <rect x="0" y="0" width="214" height="40" fill="#1C1C26" stroke="${YEL}" stroke-width="2" transform="skewX(-10)"/>
      <text x="104" y="16" text-anchor="middle" class="mono" font-size="10" font-weight="700" fill="${YEL}" letter-spacing="1.2">1Y CONTRIBUTIONS</text>
      <text x="104" y="33" text-anchor="middle" class="sans" font-size="16" font-weight="900" fill="${WHT}">${formattedTotal}</text>

      <rect x="228" y="0" width="166" height="40" fill="#1C1C26" stroke="${CYAN}" stroke-width="2" transform="skewX(-10)"/>
      <text x="308" y="16" text-anchor="middle" class="mono" font-size="10" font-weight="700" fill="${CYAN}" letter-spacing="1.2">ACTIVE DAYS</text>
      <text x="308" y="33" text-anchor="middle" class="sans" font-size="16" font-weight="900" fill="${WHT}">${activeDays}</text>

      <rect x="408" y="0" width="166" height="40" fill="#1C1C26" stroke="${RED}" stroke-width="2" transform="skewX(-10)"/>
      <text x="488" y="16" text-anchor="middle" class="mono" font-size="10" font-weight="700" fill="${RED}" letter-spacing="1.2">BEST STREAK</text>
      <text x="488" y="33" text-anchor="middle" class="sans" font-size="16" font-weight="900" fill="${WHT}">${bestStreak} DAYS</text>

      <rect x="588" y="0" width="98" height="40" fill="${RED}" transform="skewX(-10)"/>
      <circle class="nav-pulse" cx="606" cy="20" r="4.5" fill="${WHT}"/>
      <text x="646" y="25" text-anchor="middle" class="mono" font-size="11.5" font-weight="700" fill="${WHT}" letter-spacing="1">LIVE</text>
    </g>

    <!-- Day-of-week labels -->
    <text x="46" y="${gridY + 1 * pitch + 13}" text-anchor="end" class="mono" font-size="10" font-weight="700" fill="#7D8091">MON</text>
    <text x="46" y="${gridY + 3 * pitch + 13}" text-anchor="end" class="mono" font-size="10" font-weight="700" fill="#7D8091">WED</text>
    <text x="46" y="${gridY + 5 * pitch + 13}" text-anchor="end" class="mono" font-size="10" font-weight="700" fill="#7D8091">FRI</text>

    <!-- Month labels -->
    ${monthLabels.join("\n")}

    <!-- Main Contribution Grid Background -->
    <rect x="${gridX - 10}" y="${gridY - 8}" width="${(gridW + 18).toFixed(1)}" height="${(gridH + 14).toFixed(1)}" rx="6" fill="#0B0B10" stroke="#2D2D3A" stroke-width="1.5"/>

    <!-- Contribution Cells + Rise Spotlight Scanner Beam -->
    <g clip-path="url(#grid-clip)">
      ${cellSvg}

      <!-- Sweeping Rise Navigator Spotlight Beam -->
      <rect class="scanner" x="${gridX}" y="${gridY - 8}" width="84" height="${(gridH + 18).toFixed(1)}" fill="url(#rise-scan)"/>

      <!-- Moving Navigator Crosshair Frame -->
      <g class="reticle">
        <rect x="${gridX + 2}" y="${gridY - 2}" width="66" height="${(gridH + 2).toFixed(1)}" fill="none" stroke="${YEL}" stroke-width="2" stroke-dasharray="10 6"/>
        <polygon points="${gridX + 35},${gridY - 5} ${gridX + 41},${gridY + 2} ${gridX + 29},${gridY + 2}" fill="${YEL}"/>
      </g>
    </g>

    <!-- Peak-day subtle pointer -->
    <circle cx="${peakX.toFixed(1)}" cy="${peakY.toFixed(1)}" r="2.2" fill="${BLK}"/>

    <!-- Bottom Legend + Peak Readout + Rise Navigator Status -->
    <text x="${legX}" y="${legY}" class="mono" font-size="11.5" font-weight="700" fill="#9A9EAD">LESS</text>
    ${legSquares}
    <text x="${legX + 162}" y="${legY}" class="mono" font-size="11.5" font-weight="700" fill="#9A9EAD">MORE</text>

    <g transform="translate(310, 260)">
      <rect x="0" y="0" width="232" height="32" fill="#1C1C26" stroke="${MINT}" stroke-width="1.6" transform="skewX(-10)"/>
      <text x="114" y="20.5" text-anchor="middle" class="mono" font-size="11.5" font-weight="700" fill="${MINT}" letter-spacing="0.8">PEAK: ${peakLabel}</text>
    </g>

    <!-- Rise Navigator Mini Status Callout -->
    <g transform="translate(658, 260)">
      <rect x="4" y="4" width="424" height="36" rx="4" fill="${RED}" transform="skewX(-8)"/>
      <rect x="0" y="0" width="424" height="36" rx="4" fill="${WHT}" stroke="${BLK}" stroke-width="2" transform="skewX(-8)"/>
      <text x="18" y="22.5" class="mono" font-size="12" font-weight="700" fill="${RED}">RISE SCAN:</text>
      <text x="106" y="22.5" class="sans" font-size="13" font-weight="900" fill="${BLK}">"${formattedTotal} commits locked on CH 04!"</text>
    </g>
    <circle cx="1126" cy="276" r="31" fill="${YEL}" stroke="${BLK}" stroke-width="3"/>
    <circle cx="1126" cy="276" r="28" fill="${RED}"/>
    <image href="data:image/png;base64,${RISE_B64}" x="1098" y="248" width="56" height="56" clip-path="url(#rise-circ-ct)" preserveAspectRatio="xMidYMin slice"/>
    <circle cx="1126" cy="276" r="28" fill="none" stroke="${WHT}" stroke-width="2"/>

    <rect x="0" y="314" width="1200" height="12" fill="${YEL}"/>
  </g>
</svg>`;
}

function wmoToShortLabel(code) {
  if (code === 0 || code === 1) return "CLEAR";
  if (code === 2 || code === 3) return "CLOUDY";
  if (code === 45 || code === 48) return "FOG";
  if (code >= 51 && code <= 67) return "RAIN";
  if (code >= 71 && code <= 77) return "SNOW";
  if (code >= 80 && code <= 82) return "RAIN";
  if (code >= 95) return "STORM";
  return "CLEAR";
}

function getWibDateParts() {
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
  }).formatToParts(now);
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return {
    mmdd: `${map.month}/${map.day}`,
    day: String(map.weekday || "SUN").toUpperCase().slice(0, 3),
  };
}

async function fetchSidoarjoWeather() {
  try {
    const res = await fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=-7.4478&longitude=112.7183&current=weather_code,temperature_2m&timezone=Asia%2FJakarta",
      { headers: { "User-Agent": "lintas-profile-updater/1.0" } }
    );
    if (!res.ok) return { label: "CLEAR", temp: null };
    const json = await res.json();
    const code = Number(json?.current?.weather_code ?? 0);
    const temp = Number.isFinite(json?.current?.temperature_2m)
      ? Math.round(json.current.temperature_2m)
      : null;
    return { label: wmoToShortLabel(code), temp };
  } catch {
    return { label: "CLEAR", temp: null };
  }
}

async function updateHeroCalendar() {
  const { mmdd, day } = getWibDateParts();
  const weather = await fetchSidoarjoWeather();
  const raw = fs.readFileSync(HERO_SVG, "utf8");
  const bottom = `${day} · ${weather.label}`;
  const updated = raw
    .replace(
      /(<text id="hero-date"[^>]*>)[^<]*(<\/text>)/,
      `$1${mmdd}$2`
    )
    .replace(
      /(<text id="hero-weather"[^>]*>)[^<]*(<\/text>)/,
      `$1${bottom}$2`
    );
  fs.writeFileSync(HERO_SVG, updated, "utf8");
  console.log(`Updated ${HERO_SVG} — date=${mmdd}, weather=${bottom} (${weather.temp ?? "?"}°C)`);
}

const data = await fetchContributions();
const svg = buildSvg(data);
fs.writeFileSync(OUT_SVG, svg, "utf8");
console.log(`Updated ${OUT_SVG} — total=${data.total}, activeDays=${data.activeDays}, bestStreak=${data.bestStreak}, peak=${data.peakDay.date} (${data.peakDay.count})`);
await updateHeroCalendar();
