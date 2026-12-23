import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const ASSETS_DIR = path.join(ROOT, "assets");

const USERNAME = process.env.GITHUB_USERNAME || "AryaKhaslana";
const TOKEN = process.env.GITHUB_TOKEN || "";

const FEATURED_ARCS = [
  {
    id: "arc-01",
    ch: "01",
    repo: "quotadeck",
    genre: "RUST · WAYLAND",
    tags: ["Rust", "QML", "Wayland", "NixOS"],
    fallbackDesc: "Local-first AI usage monitor and Wayland layer-shell overlay built with Rust and Quickshell.",
    url: "https://github.com/AryaKhaslana/quotadeck",
    featured: true,
  },
  {
    id: "arc-02",
    ch: "02",
    repo: "Cinesinema",
    genre: "3D INTERACTIVE",
    tags: ["TypeScript", "Three.js", "React"],
    fallbackDesc: "Interactive 3D cinema seat POV, ergonomics heatmap, and Indonesian theater reference.",
    url: "https://github.com/AryaKhaslana/Cinesinema",
    featured: true,
  },
  {
    id: "arc-03",
    ch: "03",
    repo: "queuepulse",
    genre: "GO · BACKEND",
    tags: ["Go", "SQLite", "React", "Worker Pool"],
    fallbackDesc: "Zero-config background job queue and worker pool with auto-retry DLQ and live dashboard.",
    url: "https://github.com/AryaKhaslana/queuepulse",
    featured: false,
  },
  {
    id: "arc-04",
    ch: "04",
    repo: "devpulse",
    genre: "GO · MICROSERVICE",
    tags: ["Go", "GitHub API", "Automation"],
    fallbackDesc: "Developer work ledger and standup service turning commits and journals into PKL logbooks.",
    url: "https://github.com/AryaKhaslana/devpulse",
    featured: false,
  },
  {
    id: "arc-05",
    ch: "05",
    repo: "portofolio-3d",
    genre: "WEBGL · MOTION",
    tags: ["React", "Three.js", "Scroll Trigger"],
    fallbackDesc: "Interactive 3D web portfolio with scroll-choreographed scenes and responsive motion.",
    url: "https://aryachakaa.vercel.app",
    featured: false,
  },
  {
    id: "arc-06",
    ch: "06",
    repo: "InbiscoMitraHub",
    genre: "ENTERPRISE WEB",
    tags: ["JavaScript", "Web Portal", "Supply Chain"],
    fallbackDesc: "Internal distribution and merchant operations portal for FMCG supply chain workflows.",
    url: "https://github.com/AryaKhaslana/InbiscoMitraHub",
    featured: false,
  },
  {
    id: "arc-07",
    ch: "07",
    repo: "mage12-mobile",
    genre: "MOBILE · COMPETITION",
    tags: ["React Native", "TypeScript", "Gemini AI"],
    fallbackDesc: "TaniSync smart urban farming mobile app with weather automation and hyperlocal feed.",
    url: "https://github.com/AryaKhaslana/mage12-mobile",
    featured: false,
  },
  {
    id: "arc-08",
    ch: "08",
    repo: "PocketPulse",
    genre: "GO · BOT",
    tags: ["Go", "Telegram Bot", "Cron"],
    fallbackDesc: "Personal finance Telegram bot with shorthand expense parsing and savings target tracking.",
    url: "https://github.com/AryaKhaslana/PocketPulse",
    featured: false,
  },
];

const SOCIAL_STAMPS = [
  {
    id: "social-portfolio",
    stamp: "WEB",
    title: "Portfolio",
    handle: "aryachakaa.vercel.app",
    url: "https://aryachakaa.vercel.app",
    highlight: true,
  },
  {
    id: "social-instagram",
    stamp: "IG",
    title: "Instagram",
    handle: "@br4jaa",
    url: "https://instagram.com/br4jaa",
    highlight: false,
  },
  {
    id: "social-github",
    stamp: "GIT",
    title: "Repositories",
    handle: "github.com/AryaKhaslana",
    url: "https://github.com/AryaKhaslana?tab=repositories",
    highlight: false,
  },
];

export function escapeXml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function truncate(str = "", max = 34) {
  const clean = String(str).replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}...`;
}

function wrapTwoLines(str = "", maxPerLine = 49) {
  const words = String(str).replace(/\s+/g, " ").trim().split(" ");
  let line1 = "";
  let line2 = "";
  for (const w of words) {
    if (!line2 && (line1 ? `${line1} ${w}` : w).length <= maxPerLine) {
      line1 = line1 ? `${line1} ${w}` : w;
    } else {
      line2 = line2 ? `${line2} ${w}` : w;
    }
  }
  return [line1, truncate(line2, maxPerLine)];
}

function formatDateWib(isoOrDate) {
  const d = isoOrDate ? new Date(isoOrDate) : new Date();
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const wib = new Date(d.getTime() + 7 * 3600 * 1000);
  const dd = String(wib.getUTCDate()).padStart(2, "0");
  const mm = months[wib.getUTCMonth()];
  const yyyy = wib.getUTCFullYear();
  return `${dd} ${mm} ${yyyy}`;
}

function themeTokens(mode) {
  const dark = mode === "dark";
  return {
    bg: dark ? "#0D1117" : "#FAF8F5",
    panel: dark ? "#12161E" : "#FFFFFF",
    ink: dark ? "#F0ECE3" : "#141414",
    muted: dark ? "#8C919B" : "#5A5D64",
    border: dark ? "#ECE8DF" : "#141414",
    rule: dark ? "#2B313C" : "#D6D1C8",
    track: dark ? "#1E242E" : "#ECE7DF",
    chipBg: dark ? "#161B24" : "#F1EDE6",
    red: "#D92B2B",
  };
}

async function ghFetch(endpoint) {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "AryaKhaslana-Manga-Tankobon",
  };
  if (TOKEN) headers.Authorization = `Bearer ${TOKEN}`;
  const res = await fetch(`https://api.github.com${endpoint}`, { headers });
  if (!res.ok) throw new Error(`GitHub API ${endpoint} failed (${res.status})`);
  return res.json();
}

function computeTopLanguages(repos) {
  const counts = new Map();
  for (const r of repos || []) {
    if (r.fork || !r.language) continue;
    counts.set(r.language, (counts.get(r.language) || 0) + 1);
  }
  const sorted = Array.from(counts.entries())
    .filter(([lang]) => lang !== "HTML" && lang !== "CSS")
    .sort((a, b) => b[1] - a[1]);

  const list = (sorted.length >= 6 ? sorted : Array.from(counts.entries()).sort((a, b) => b[1] - a[1])).slice(0, 6);
  const total = list.reduce((acc, [, n]) => acc + n, 0) || 1;
  const peak = list[0]?.[1] || 1;

  return list.map(([name, count], idx) => ({
    name,
    count,
    pct: Math.round((count / total) * 100),
    ratio: count / peak,
    isTop: idx === 0,
  }));
}

function buildDispatchRows(events, repos) {
  const rows = [];
  const seen = new Set();

  for (const ev of events || []) {
    const repo = (ev.repo?.name || "").replace(`${USERNAME}/`, "");
    if (!repo) continue;
    const key = repo.toLowerCase();
    if (seen.has(key)) continue;

    let stamp = "SYNC";
    let detail = "updated";
    if (ev.type === "PushEvent") {
      stamp = "PUSH";
      detail = (ev.payload?.ref || "main").replace("refs/heads/", "");
    } else if (ev.type === "PullRequestEvent") {
      stamp = "PR";
      detail = `${ev.payload?.action || "merged"} pull request`;
    } else if (ev.type === "CreateEvent") {
      stamp = "INIT";
      detail = ev.payload?.ref || "main";
    } else if (ev.type === "IssuesEvent") {
      stamp = "ISSUE";
      detail = ev.payload?.action || "opened";
    } else {
      continue;
    }

    seen.add(key);
    rows.push({
      stamp,
      repo: truncate(repo, 30),
      detail: truncate(detail, 28),
      date: formatDateWib(ev.created_at),
    });
    if (rows.length >= 6) break;
  }

  if (rows.length < 6) {
    const own = (repos || [])
      .filter((r) => !r.fork && r.name.toLowerCase() !== USERNAME.toLowerCase())
      .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at));
    for (const r of own) {
      if (seen.has(r.name.toLowerCase())) continue;
      seen.add(r.name.toLowerCase());
      rows.push({
        stamp: "SHIP",
        repo: truncate(r.name, 30),
        detail: truncate(r.language ? `${r.language} / ${r.default_branch || "main"}` : "main", 28),
        date: formatDateWib(r.pushed_at),
      });
      if (rows.length >= 6) break;
    }
  }
  return rows;
}

function buildMonthlyShipHistogram(repos) {
  const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const now = new Date();
  const buckets = [];
  const map = new Map();

  for (let i = 11; i >= 0; i -= 1) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    const entry = { key, label: months[d.getUTCMonth()], count: 0 };
    buckets.push(entry);
    map.set(key, entry);
  }

  for (const r of repos || []) {
    if (!r.pushed_at) continue;
    const d = new Date(r.pushed_at);
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    if (map.has(key)) map.get(key).count += 1;
  }

  const maxCount = Math.max(1, ...buckets.map((b) => b.count));
  return { buckets, maxCount };
}

function renderMastheadSvg(mode, { syncDate }) {
  const t = themeTokens(mode);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="96" viewBox="0 0 880 96" role="img" aria-label="Volume 01: Arya Khaslana">
  <defs>
    <style>
      .serif { font-family: Georgia, "Times New Roman", serif; }
      .sans { font-family: system-ui, -apple-system, "Segoe UI", Helvetica, Arial, sans-serif; }
      .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    </style>
  </defs>

  <rect x="2" y="2" width="876" height="92" fill="${t.bg}" stroke="${t.border}" stroke-width="2" />
  <rect x="7" y="7" width="866" height="82" fill="none" stroke="${t.rule}" stroke-width="0.9" />

  <rect x="20" y="20" width="56" height="56" fill="${t.red}" />
  <text x="48" y="42" fill="#FAF8F5" font-size="10" font-weight="700" text-anchor="middle" letter-spacing="1" class="mono">VOL.</text>
  <text x="48" y="65" fill="#FAF8F5" font-size="22" font-weight="700" text-anchor="middle" class="serif">01</text>

  <text x="94" y="49" fill="${t.ink}" font-size="30" font-weight="800" letter-spacing="1" class="serif">ARYA KHASLANA</text>
  <text x="94" y="71" fill="${t.muted}" font-size="11.5" font-weight="600" letter-spacing="1.1" class="mono">FULL-STACK WEB · RUST SYSTEMS · 3D INTERACTIVE · SIDOARJO, ID</text>

  <line x1="712" y1="20" x2="712" y2="76" stroke="${t.rule}" stroke-width="1" />
  <text x="728" y="39" fill="${t.muted}" font-size="9.5" font-weight="700" letter-spacing="1" class="mono">ISSUE DATE</text>
  <text x="728" y="57" fill="${t.ink}" font-size="12.5" font-weight="700" class="mono">${escapeXml(syncDate)}</text>
  <text x="728" y="72" fill="${t.red}" font-size="9.5" font-weight="700" letter-spacing="0.8" class="mono">OPEN FOR COLLAB</text>
</svg>`;
}

function renderCharacterSheetSvg(mode, { publicRepos, totalStars, followers, ownRepos, joinedYear }) {
  const t = themeTokens(mode);
  const specs = [
    ["NAME", "Arya Chaka (AryaKhaslana)"],
    ["BASE", "SMK Telkom Sidoarjo, East Java"],
    ["FOCUS", "Full-Stack Web, Rust Systems, 3D & UI"],
    ["OS / WM", "NixOS 26.05 Flakes · Niri (Wayland)"],
    ["MACHINE", "ASUS K43SD (i3-2350M · 8 GB RAM)"],
    ["EDITOR", "Helix (hx) · Git · Vercel"],
  ];

  const leftRows = specs
    .map(
      ([k, v], i) => `
    <text x="26" y="${74 + i * 26}" fill="${t.muted}" font-size="10" font-weight="700" letter-spacing="1" class="mono">${k}</text>
    <text x="112" y="${74 + i * 26}" fill="${t.ink}" font-size="12.5" font-weight="500" class="sans">${escapeXml(v)}</text>
    ${i < specs.length - 1 ? `<line x1="26" y1="${83 + i * 26}" x2="492" y2="${83 + i * 26}" stroke="${t.rule}" stroke-width="0.7" />` : ""}`,
    )
    .join("");

  const stats = [
    { label: "PUBLIC REPOS", val: String(publicRepos), sub: `${ownRepos} original builds`, accent: false },
    { label: "FOLLOWERS", val: String(followers), sub: "GitHub community", accent: false },
    { label: "TOTAL STARS", val: String(totalStars), sub: "across public repos", accent: true },
    { label: "ACTIVE SINCE", val: String(joinedYear), sub: "shipping on Linux", accent: false },
  ];

  const statCells = stats
    .map((s, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 524 + col * 172;
      const y = 56 + row * 82;
      return `
      <rect x="${x}" y="${y}" width="160" height="72" fill="${t.panel}" stroke="${s.accent ? t.red : t.rule}" stroke-width="${s.accent ? "1.6" : "1.1"}" />
      <text x="${x + 12}" y="${y + 20}" fill="${t.muted}" font-size="9" font-weight="700" letter-spacing="1" class="mono">${s.label}</text>
      <text x="${x + 12}" y="${y + 47}" fill="${s.accent ? t.red : t.ink}" font-size="22" font-weight="800" class="serif">${escapeXml(s.val)}</text>
      <text x="${x + 12}" y="${y + 62}" fill="${t.muted}" font-size="9.5" class="mono">${escapeXml(s.sub)}</text>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="236" viewBox="0 0 880 236" role="img" aria-label="Chapter 01: Character Sheet and Live GitHub Stats">
  <defs>
    <pattern id="tone-${mode}" width="6" height="6" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="0.85" fill="${t.muted}" opacity="0.22" />
    </pattern>
    <style>
      .serif { font-family: Georgia, "Times New Roman", serif; }
      .sans { font-family: system-ui, -apple-system, "Segoe UI", Helvetica, Arial, sans-serif; }
      .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    </style>
  </defs>

  <rect x="2" y="2" width="504" height="232" fill="${t.bg}" stroke="${t.border}" stroke-width="1.8" />
  <rect x="514" y="2" width="364" height="232" fill="${t.bg}" stroke="${t.border}" stroke-width="1.8" />
  <rect x="515" y="3" width="362" height="36" fill="url(#tone-${mode})" />

  <rect x="2" y="2" width="504" height="36" fill="${t.panel}" />
  <line x1="2" y1="38" x2="506" y2="38" stroke="${t.border}" stroke-width="1.2" />
  <rect x="16" y="13" width="10" height="14" fill="${t.red}" />
  <text x="34" y="25" fill="${t.ink}" font-size="11.5" font-weight="700" letter-spacing="1.2" class="mono">CH. 01 : CHARACTER SHEET</text>
  <text x="492" y="25" fill="${t.muted}" font-size="9.5" font-weight="700" text-anchor="end" class="mono">FILE #AK-26</text>

  ${leftRows}

  <line x1="514" y1="38" x2="878" y2="38" stroke="${t.border}" stroke-width="1.2" />
  <text x="528" y="25" fill="${t.ink}" font-size="11.5" font-weight="700" letter-spacing="1.2" class="mono">GITHUB RECORD</text>
  <text x="864" y="25" fill="${t.red}" font-size="9.5" font-weight="700" text-anchor="end" class="mono">LIVE API</text>

  ${statCells}
</svg>`;
}

function renderSectionBannerSvg(mode, ch, title, note) {
  const t = themeTokens(mode);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="44" viewBox="0 0 880 44" role="img" aria-label="${escapeXml(title)}">
  <defs>
    <style>
      .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    </style>
  </defs>
  <rect x="2" y="2" width="876" height="40" fill="${t.panel}" stroke="${t.border}" stroke-width="1.8" />
  <rect x="14" y="11" width="54" height="22" fill="${t.red}" />
  <text x="41" y="26" fill="#FAF8F5" font-size="10.5" font-weight="800" text-anchor="middle" letter-spacing="1" class="mono">${escapeXml(ch)}</text>
  <text x="82" y="26" fill="${t.ink}" font-size="12" font-weight="800" letter-spacing="1.3" class="mono">${escapeXml(title)}</text>
  <text x="862" y="26" fill="${t.muted}" font-size="9.5" font-weight="600" text-anchor="end" class="mono">${escapeXml(note)}</text>
</svg>`;
}

function renderArcCardSvg(mode, arc, repoData) {
  const t = themeTokens(mode);
  const rawDesc = (repoData?.description || "").replace(/\p{Extended_Pictographic}/gu, "").replace(/\s+/g, " ").trim();
  const desc = rawDesc.length >= 36 ? rawDesc : arc.fallbackDesc;
  const [line1, line2] = wrapTwoLines(desc, 48);
  const stars = repoData?.stargazers_count ?? 0;
  const updated = repoData?.pushed_at ? formatDateWib(repoData.pushed_at) : "ACTIVE";

  let tagX = 18;
  const tagsXml = arc.tags
    .map((tag) => {
      const w = tag.length * 6.8 + 14;
      const out = `<rect x="${tagX}" y="110" width="${w}" height="19" fill="${t.chipBg}" stroke="${t.rule}" stroke-width="0.9" />
      <text x="${tagX + w / 2}" y="123" fill="${t.ink}" font-size="9.2" font-weight="600" text-anchor="middle" class="mono">${escapeXml(tag)}</text>`;
      tagX += w + 6;
      return out;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="434" height="144" viewBox="0 0 434 144" role="img" aria-label="Chapter ${escapeXml(arc.ch)}: ${escapeXml(arc.repo)}">
  <defs>
    <style>
      .serif { font-family: Georgia, "Times New Roman", serif; }
      .sans { font-family: system-ui, -apple-system, "Segoe UI", Helvetica, Arial, sans-serif; }
      .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    </style>
  </defs>

  <!-- Crisp Manga Panel Card (0px sharp border, zero glow) -->
  <rect x="2" y="2" width="430" height="140" fill="${t.bg}" stroke="${t.border}" stroke-width="1.6" />
  <rect x="2" y="2" width="430" height="28" fill="${t.panel}" />
  <line x1="2" y1="30" x2="432" y2="30" stroke="${t.rule}" stroke-width="1" />

  <!-- Chapter Stamp -->
  <rect x="2" y="2" width="34" height="28" fill="${arc.featured ? t.red : t.border}" />
  <text x="19" y="20" fill="${arc.featured ? "#FAF8F5" : t.bg}" font-size="11" font-weight="800" text-anchor="middle" class="mono">${escapeXml(arc.ch)}</text>

  <text x="46" y="20" fill="${t.muted}" font-size="9.5" font-weight="700" letter-spacing="1" class="mono">${escapeXml(arc.genre)}</text>
  <text x="418" y="20" fill="${t.muted}" font-size="9.5" font-weight="600" text-anchor="end" class="mono">★ ${stars} · ${escapeXml(updated)}</text>

  <!-- Repo Title & Description -->
  <text x="18" y="56" fill="${t.ink}" font-size="18.5" font-weight="700" class="serif">${escapeXml(arc.repo)}</text>
  <text x="418" y="54" fill="${arc.featured ? t.red : t.muted}" font-size="9.5" font-weight="700" text-anchor="end" letter-spacing="0.8" class="mono">READ CHAPTER</text>

  <text x="18" y="78" fill="${t.ink}" font-size="11.8" class="sans">${escapeXml(line1)}</text>
  <text x="18" y="95" fill="${t.muted}" font-size="11.8" class="sans">${escapeXml(line2)}</text>

  ${tagsXml}
</svg>`;
}

function renderArsenalSvg(mode, topLanguages) {
  const t = themeTokens(mode);
  const groups = [
    { head: "01. FRONTEND &amp; 3D WEB", items: "TypeScript, React, Vite, Tailwind CSS, Three.js, GSAP" },
    { head: "02. BACKEND &amp; DATA", items: "Go, Node.js, Express, Prisma, PostgreSQL / PostGIS, SQLite" },
    { head: "03. SYSTEMS &amp; NATIVE DESKTOP", items: "Rust, GTK4, QML / Quickshell, Wayland, CLI Tooling" },
    { head: "04. DAILY ENVIRONMENT", items: "NixOS Flakes, Niri Wayland, Helix, Git, Docker, Vercel" },
  ];

  const leftList = groups
    .map(
      (g, i) => `
    <g transform="translate(24, ${58 + i * 47})">
      <text x="0" y="14" fill="${i === 2 ? t.red : t.ink}" font-size="10.5" font-weight="800" letter-spacing="1" class="mono">${g.head}</text>
      <text x="0" y="33" fill="${t.muted}" font-size="12" class="sans">${g.items}</text>
      ${i < groups.length - 1 ? `<line x1="0" y1="42" x2="416" y2="42" stroke="${t.rule}" stroke-width="0.8" />` : ""}
    </g>`,
    )
    .join("");

  const langBars = topLanguages
    .map((lang, idx) => {
      const y = 70 + idx * 30;
      const barW = Math.max(18, Math.round(lang.ratio * 204));
      return `
      <g>
        <text x="486" y="${y}" fill="${t.ink}" font-size="11" font-weight="700" class="mono">${escapeXml(lang.name)}</text>
        <rect x="596" y="${y - 10}" width="204" height="12" fill="${t.track}" stroke="${t.rule}" stroke-width="0.8" />
        <rect x="596" y="${y - 10}" width="${barW}" height="12" fill="${lang.isTop ? t.red : `url(#hatch-${mode})`}" stroke="${lang.isTop ? t.red : t.border}" stroke-width="0.8" />
        <text x="858" y="${y}" fill="${lang.isTop ? t.red : t.muted}" font-size="10.5" font-weight="700" text-anchor="end" class="mono">${lang.pct}% (${lang.count})</text>
      </g>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="256" viewBox="0 0 880 256" role="img" aria-label="Chapter 03: Workbench Arsenal and Live Language Distribution">
  <defs>
    <pattern id="hatch-${mode}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="6" stroke="${t.ink}" stroke-width="2.4" />
    </pattern>
    <style>
      .sans { font-family: system-ui, -apple-system, "Segoe UI", Helvetica, Arial, sans-serif; }
      .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    </style>
  </defs>

  <rect x="2" y="2" width="876" height="252" fill="${t.bg}" stroke="${t.border}" stroke-width="1.8" />
  <rect x="2" y="2" width="876" height="36" fill="${t.panel}" />
  <line x1="2" y1="38" x2="878" y2="38" stroke="${t.border}" stroke-width="1.2" />
  <line x1="464" y1="38" x2="464" y2="254" stroke="${t.border}" stroke-width="1.2" />

  <rect x="16" y="13" width="10" height="14" fill="${t.red}" />
  <text x="34" y="25" fill="${t.ink}" font-size="11.5" font-weight="700" letter-spacing="1.2" class="mono">CH. 03 : WORKBENCH &amp; INK METER</text>
  <text x="862" y="25" fill="${t.muted}" font-size="9.5" font-weight="700" text-anchor="end" class="mono">TOP 6 PUBLIC REPO LANGUAGES</text>

  ${leftList}
  ${langBars}
</svg>`;
}

function renderShipRhythmSvg(mode, { buckets, maxCount }, syncDate) {
  const t = themeTokens(mode);
  const bars = buckets
    .map((b, idx) => {
      const x = 36 + idx * 68;
      const maxH = 74;
      const h = b.count === 0 ? 4 : Math.max(12, Math.round((b.count / maxCount) * maxH));
      const y = 128 - h;
      const isPeak = b.count === maxCount && b.count > 0;
      return `
      <g>
        <rect x="${x}" y="${y}" width="40" height="${h}" fill="${isPeak ? t.red : b.count > 0 ? t.ink : t.track}" />
        ${b.count > 0 ? `<text x="${x + 20}" y="${y - 6}" fill="${isPeak ? t.red : t.muted}" font-size="9.5" font-weight="700" text-anchor="middle" class="mono">${b.count}</text>` : ""}
        <text x="${x + 20}" y="146" fill="${isPeak ? t.ink : t.muted}" font-size="9.5" font-weight="700" text-anchor="middle" class="mono">${b.label}</text>
      </g>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="168" viewBox="0 0 880 168" role="img" aria-label="Chapter 04: 12-Month Repository Push Rhythm">
  <defs>
    <style>
      .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    </style>
  </defs>

  <rect x="2" y="2" width="876" height="164" fill="${t.bg}" stroke="${t.border}" stroke-width="1.8" />
  <rect x="2" y="2" width="876" height="34" fill="${t.panel}" />
  <line x1="2" y1="36" x2="878" y2="36" stroke="${t.border}" stroke-width="1.2" />
  <rect x="16" y="12" width="10" height="13" fill="${t.red}" />
  <text x="34" y="23" fill="${t.ink}" font-size="11" font-weight="700" letter-spacing="1.2" class="mono">CH. 04 : 12-MONTH REPO PUSH RHYTHM</text>
  <text x="862" y="23" fill="${t.muted}" font-size="9.5" font-weight="700" text-anchor="end" class="mono">REAL REPO PUSHED_AT · ${escapeXml(syncDate)}</text>

  <line x1="26" y1="128" x2="854" y2="128" stroke="${t.rule}" stroke-width="1" />
  ${bars}
</svg>`;
}

function renderDispatchLogSvg(mode, rows, syncDate) {
  const t = themeTokens(mode);
  const rowsXml = rows
    .map((r, i) => {
      const y = 68 + i * 29;
      const isHighlight = i === 0;
      return `
      <g>
        <rect x="22" y="${y - 13}" width="48" height="18" fill="${isHighlight ? t.red : t.panel}" stroke="${isHighlight ? t.red : t.border}" stroke-width="1" />
        <text x="46" y="${y - 0.5}" fill="${isHighlight ? "#FAF8F5" : t.ink}" font-size="9" font-weight="700" text-anchor="middle" letter-spacing="0.8" class="mono">${escapeXml(r.stamp)}</text>
        <text x="86" y="${y}" fill="${t.ink}" font-size="12" font-weight="700" class="sans">${escapeXml(r.repo)}</text>
        <text x="392" y="${y}" fill="${t.muted}" font-size="11" class="mono">${escapeXml(r.detail)}</text>
        <text x="858" y="${y}" fill="${t.muted}" font-size="10" font-weight="600" text-anchor="end" class="mono">${escapeXml(r.date)}</text>
        ${i < rows.length - 1 ? `<line x1="22" y1="${y + 10}" x2="858" y2="${y + 10}" stroke="${t.rule}" stroke-width="0.7" />` : ""}
      </g>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="240" viewBox="0 0 880 240" role="img" aria-label="Chapter 05: Live Field Dispatch Log">
  <defs>
    <style>
      .sans { font-family: system-ui, -apple-system, "Segoe UI", Helvetica, Arial, sans-serif; }
      .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    </style>
  </defs>

  <rect x="2" y="2" width="876" height="236" fill="${t.bg}" stroke="${t.border}" stroke-width="1.8" />
  <rect x="2" y="2" width="876" height="36" fill="${t.panel}" />
  <line x1="2" y1="38" x2="878" y2="38" stroke="${t.border}" stroke-width="1.2" />
  <rect x="16" y="13" width="10" height="14" fill="${t.red}" />
  <text x="34" y="25" fill="${t.ink}" font-size="11.5" font-weight="700" letter-spacing="1.2" class="mono">CH. 05 : FIELD DISPATCH (LATEST 6 REPOS)</text>
  <text x="862" y="25" fill="${t.muted}" font-size="9.5" font-weight="700" text-anchor="end" class="mono">AUTO-UPDATED · ${escapeXml(syncDate)} WIB</text>

  ${rowsXml}
</svg>`;
}

function renderColophonSvg(mode, { latest, publicRepos, followers, syncDate }) {
  const t = themeTokens(mode);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="78" viewBox="0 0 880 78" role="img" aria-label="Manga Colophon: Latest GitHub Activity">
  <defs>
    <style>
      .serif { font-family: Georgia, "Times New Roman", serif; }
      .sans { font-family: system-ui, -apple-system, "Segoe UI", Helvetica, Arial, sans-serif; }
      .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    </style>
  </defs>

  <rect x="2" y="2" width="876" height="74" fill="${t.bg}" stroke="${t.border}" stroke-width="1.8" />
  <rect x="6" y="6" width="868" height="66" fill="none" stroke="${t.rule}" stroke-width="0.9" />

  <rect x="20" y="18" width="42" height="42" fill="none" stroke="${t.red}" stroke-width="2" />
  <rect x="23" y="21" width="36" height="36" fill="${t.red}" />
  <text x="41" y="37" fill="#FAF8F5" font-size="13" font-weight="700" text-anchor="middle" letter-spacing="1" class="serif">AK</text>
  <text x="41" y="51" fill="#FAF8F5" font-size="8.5" font-weight="600" text-anchor="middle" letter-spacing="0.6" class="mono">2026</text>

  <line x1="78" y1="17" x2="78" y2="61" stroke="${t.rule}" stroke-width="1" />

  <text x="94" y="31" fill="${t.muted}" font-size="9.5" font-weight="700" letter-spacing="1.2" class="mono">LATEST INK</text>
  <text x="94" y="52" fill="${t.ink}" font-size="14" font-weight="700" class="sans">${escapeXml(latest.repo)} <tspan fill="${t.muted}" font-weight="400" font-size="12" class="mono">/ ${escapeXml(latest.detail)}</tspan></text>

  <line x1="590" y1="17" x2="590" y2="61" stroke="${t.rule}" stroke-width="1" />
  <text x="608" y="31" fill="${t.muted}" font-size="9.5" font-weight="700" letter-spacing="1.2" class="mono">SIDOARJO, ID</text>
  <text x="608" y="52" fill="${t.ink}" font-size="12" font-weight="600" class="mono">${escapeXml(publicRepos)} repos · ${escapeXml(followers)} followers</text>
  <text x="858" y="31" fill="${t.red}" font-size="9.5" font-weight="700" text-anchor="end" class="mono">SYNC ${escapeXml(syncDate)}</text>
</svg>`;
}

function renderSocialStampSvg(mode, item) {
  const t = themeTokens(mode);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="286" height="62" viewBox="0 0 286 62" role="img" aria-label="${escapeXml(item.title)}: ${escapeXml(item.handle)}">
  <defs>
    <style>
      .serif { font-family: Georgia, "Times New Roman", serif; }
      .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    </style>
  </defs>

  <!-- Crisp Japanese Print Ticket Frame (0px corners, double border) -->
  <rect x="2" y="2" width="282" height="58" fill="${t.panel}" stroke="${item.highlight ? t.red : t.border}" stroke-width="1.6" />
  <rect x="6" y="6" width="274" height="50" fill="none" stroke="${t.rule}" stroke-width="0.8" />

  <!-- Left Stamp Block -->
  <rect x="14" y="14" width="44" height="34" fill="${item.highlight ? t.red : t.border}" />
  <text x="36" y="35" fill="${item.highlight ? "#FAF8F5" : t.bg}" font-size="11.5" font-weight="800" text-anchor="middle" letter-spacing="1" class="mono">${escapeXml(item.stamp)}</text>

  <!-- Vertical Perforated Ticket Line -->
  <line x1="68" y1="12" x2="68" y2="50" stroke="${t.rule}" stroke-width="1" stroke-dasharray="3 3" />

  <!-- Handle & Title -->
  <text x="80" y="28" fill="${t.ink}" font-size="14" font-weight="700" class="serif">${escapeXml(item.title)}</text>
  <text x="80" y="45" fill="${t.muted}" font-size="10.2" font-weight="600" class="mono">${escapeXml(item.handle)}</text>
</svg>`;
}

async function main() {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });

  let user = { public_repos: 42, followers: 51, created_at: "2024-01-01T00:00:00Z" };
  let repos = [];
  let events = [];

  try {
    [user, repos, events] = await Promise.all([
      ghFetch(`/users/${USERNAME}`),
      ghFetch(`/users/${USERNAME}/repos?per_page=100&sort=updated&type=owner`),
      ghFetch(`/users/${USERNAME}/events/public?per_page=30`),
    ]);
  } catch (err) {
    console.error("GitHub API fetch warning:", err.message);
  }

  const totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
  const ownRepos = repos.filter((r) => !r.fork).length;
  const joinedYear = user.created_at ? new Date(user.created_at).getUTCFullYear() : 2024;
  const syncDate = formatDateWib(new Date());
  const topLanguages = computeTopLanguages(repos);
  const dispatchRows = buildDispatchRows(events, repos);
  const histogram = buildMonthlyShipHistogram(repos);
  const latest = dispatchRows[0] || { repo: "quotadeck", detail: "main" };
  const repoMap = new Map(repos.map((r) => [r.name.toLowerCase(), r]));

  for (const mode of ["dark", "light"]) {
    fs.writeFileSync(path.join(ASSETS_DIR, `masthead-${mode}.svg`), renderMastheadSvg(mode, { syncDate }));
    fs.writeFileSync(
      path.join(ASSETS_DIR, `character-sheet-${mode}.svg`),
      renderCharacterSheetSvg(mode, {
        publicRepos: user.public_repos ?? repos.length,
        totalStars,
        followers: user.followers ?? 0,
        ownRepos,
        joinedYear,
      }),
    );
    fs.writeFileSync(
      path.join(ASSETS_DIR, `section-works-${mode}.svg`),
      renderSectionBannerSvg(mode, "CH. 02", "SELECTED WORKS / DAFTAR ISI", "CLICK ANY PANEL TO OPEN REPOSITORY"),
    );

    for (const arc of FEATURED_ARCS) {
      fs.writeFileSync(
        path.join(ASSETS_DIR, `${arc.id}-${mode}.svg`),
        renderArcCardSvg(mode, arc, repoMap.get(arc.repo.toLowerCase()) || null),
      );
    }

    fs.writeFileSync(path.join(ASSETS_DIR, `arsenal-${mode}.svg`), renderArsenalSvg(mode, topLanguages));
    fs.writeFileSync(path.join(ASSETS_DIR, `ship-rhythm-${mode}.svg`), renderShipRhythmSvg(mode, histogram, syncDate));
    fs.writeFileSync(path.join(ASSETS_DIR, `dispatch-${mode}.svg`), renderDispatchLogSvg(mode, dispatchRows, syncDate));
    fs.writeFileSync(
      path.join(ASSETS_DIR, `colophon-${mode}.svg`),
      renderColophonSvg(mode, {
        latest,
        publicRepos: user.public_repos ?? repos.length,
        followers: user.followers ?? 0,
        syncDate,
      }),
    );

    for (const s of SOCIAL_STAMPS) {
      fs.writeFileSync(path.join(ASSETS_DIR, `${s.id}-${mode}.svg`), renderSocialStampSvg(mode, s));
    }
  }

  console.log(`Generated full Manga Volume SVGs (36 dual-theme panels) for @${USERNAME} (${syncDate} WIB)`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
