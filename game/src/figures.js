// Hand-drawn SVG figures and terrain. Every class gets its own silhouette:
// headgear, weapon, cloak and trim — no generic glyphs anywhere.
const P = (u) => u.palette;
function cloak(u, w = 15, top = -34) {
  const p = P(u);
  return `<path d="M ${-w} 0 L ${-w * 0.55} ${top} Q 0 ${top - 5} ${w * 0.55} ${top} L ${w} 0 Q 0 4 ${-w} 0 Z" fill="${p.cloak}" stroke="#1c2b3a" stroke-width="1.8"/>
  <path d="M ${-w * 0.55} ${top} Q 0 ${top - 5} ${w * 0.55} ${top} L ${w * 0.42} ${top + 9} Q 0 ${top + 4} ${-w * 0.42} ${top + 9} Z" fill="${p.trim}" opacity="0.9"/>
  <rect x="${-w * 0.62}" y="-13" width="${w * 1.24}" height="4.5" rx="2" fill="#3a2a18"/>
  <rect x="-3" y="-13.5" width="6" height="5.5" rx="1.5" fill="#f2b01e" stroke="#7a4d00"/>`;
}
function head(u, cy = -41) {
  const p = P(u);
  return `<circle cx="0" cy="${cy}" r="8.6" fill="${p.skin}" stroke="#1c2b3a" stroke-width="1.7"/>
  <circle cx="-3.1" cy="${cy + 0.5}" r="1.35" fill="#16222e"/><circle cx="3.1" cy="${cy + 0.5}" r="1.35" fill="#16222e"/>
  <path d="M -2.6 ${cy + 4.6} Q 0 ${cy + 6.2} 2.6 ${cy + 4.6}" stroke="#7a4a2a" stroke-width="1.4" fill="none" stroke-linecap="round"/>
  <circle cx="-5.6" cy="${cy + 3.4}" r="1.9" fill="#f0a0a0" opacity="0.65"/><circle cx="5.6" cy="${cy + 3.4}" r="1.9" fill="#f0a0a0" opacity="0.65"/>`;
}
const arm = (x1, y1, x2, y2, c) => `<path d="M ${x1} ${y1} L ${x2} ${y2}" stroke="${c}" stroke-width="5.4" stroke-linecap="round"/>`;
const sword = (x, y, a, blade = "#dfe9f5") => `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-1.7" y="-26" width="3.4" height="22" rx="1.6" fill="${blade}" stroke="#5a6a7a"/><path d="M -1.7 -26 L 0 -31 L 1.7 -26 Z" fill="${blade}" stroke="#5a6a7a"/><rect x="-5.5" y="-4.5" width="11" height="3" rx="1.5" fill="#f2b01e" stroke="#7a4d00"/><rect x="-1.6" y="-2" width="3.2" height="7" rx="1.6" fill="#5a3a1a"/></g>`;
const spear = (x, y, a, len = 44) => `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-1.5" y="${-len}" width="3" height="${len + 8}" rx="1.5" fill="#7a5230"/><path d="M -3.4 ${-len} L 0 ${-len - 9} L 3.4 ${-len} Z" fill="#dfe9f5" stroke="#5a6a7a"/><path d="M 0 ${-len + 3} l 7 3 l -7 3 Z" fill="#c93a3a"/></g>`;
const bow = (x, y, c = "#7a5230") => `<g transform="translate(${x} ${y})"><path d="M 4 -24 Q 17 0 4 24" stroke="${c}" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M 4 -24 L 4 24" stroke="#f5efe0" stroke-width="1.4"/><path d="M -9 0 L 13 0" stroke="#5a3a1a" stroke-width="2.2"/><path d="M 13 0 l -6 -3.4 l 1.6 3.4 l -1.6 3.4 Z" fill="#dfe9f5"/><path d="M -9 0 l -4 -3.6 M -9 0 l -4 3.6" stroke="#e86a6a" stroke-width="2.4"/></g>`;
const staff = (x, y, orb, glyph = "") => `<g transform="translate(${x} ${y})"><rect x="-1.6" y="-34" width="3.2" height="42" rx="1.6" fill="#6a4526"/><circle cx="0" cy="-39" r="6.4" fill="${orb}" stroke="#fff3b0" stroke-width="2"/>${glyph}</g>`;
const axe = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-1.8" y="-30" width="3.6" height="38" rx="1.8" fill="#6a4526"/><path d="M 0 -30 Q 17 -27 15 -13 Q 7 -17 0 -16 Z" fill="#c9d4de" stroke="#5a6a7a" stroke-width="1.6"/><path d="M 0 -30 Q -11 -27 -10 -17 Q -4 -18 0 -18 Z" fill="#aebac6" stroke="#5a6a7a" stroke-width="1.6"/></g>`;
const dagger = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M -2.4 -15 L 0 -21 L 2.4 -15 L 1.6 0 L -1.6 0 Z" fill="#dfe9f5" stroke="#5a6a7a"/><rect x="-4" y="0" width="8" height="2.6" rx="1.3" fill="#37424e"/></g>`;
const hood = (u, cy = -41) => `<path d="M -10.5 ${cy + 9} Q -11 ${cy - 12} 0 ${cy - 12.5} Q 11 ${cy - 12} 10.5 ${cy + 9} L 6.5 ${cy + 5} Q 7.5 ${cy - 7} 0 ${cy - 8} Q -7.5 ${cy - 7} -6.5 ${cy + 5} Z" fill="${P(u).cloak}" stroke="#1c2b3a" stroke-width="1.7"/>`;
const plumeHelm = (u, cy = -41) => `<path d="M -9.5 ${cy + 3} A 9.5 9.5 0 0 1 9.5 ${cy + 3} L 9.5 ${cy + 6} L -9.5 ${cy + 6} Z" fill="#c9d4de" stroke="#5a6a7a" stroke-width="1.7"/><path d="M 0 ${cy - 10} Q 10 ${cy - 17} 15 ${cy - 9} Q 7 ${cy - 8} 1 ${cy - 5} Z" fill="${P(u).trim}"/><rect x="-9.5" y="${cy + 3}" width="19" height="3.4" fill="${P(u).trim}"/>`;
const hairCap = (u, cy = -41) => `<path d="M -8.8 ${cy - 1} A 8.8 8.8 0 0 1 8.8 ${cy - 1} L 8.8 ${cy - 4.5} Q 0 ${cy - 11} -8.8 ${cy - 4.5} Z" fill="${P(u).hair}"/>`;

const ART = {
  banneret: (u) => `${spear(-14, -8, -6, 52)}<g transform="translate(-17 -62)"><path d="M 0 0 L 21 4 L 16 11 L 21 18 L 0 21 Z" fill="#f2b01e" stroke="#7a4d00" stroke-width="1.8"/><circle cx="8" cy="10.5" r="4.6" fill="#0e7c86"/><path d="M 8 3 v-2.4 M 8 20 v-2.4 M 1 10.5 H -1 M 15 10.5 h2" stroke="#0e7c86" stroke-width="1.8"/></g>${cloak(u, 15)}${arm(-8, -27, -13, -14, P(u).cloak)}${arm(8, -27, 15, -17, P(u).cloak)}${sword(16, -15, 38)}${head(u)}${plumeHelm(u)}`,
  knight: (u) => `${cloak(u, 16.5)}<path d="M -19 -30 L -7 -30 L -7 -8 Q -13 -2 -19 -8 Z" fill="#2b5ea7" stroke="#dfe9f5" stroke-width="2.4"/><path d="M -13 -27 v17 M -17.5 -19 h9" stroke="#f2b01e" stroke-width="3"/>${arm(9, -27, 16, -18, P(u).cloak)}${sword(17, -16, 30)}${head(u)}<path d="M -9.5 -38 A 9.5 10.5 0 0 1 9.5 -38 L 8.6 -31 L -8.6 -31 Z" fill="#c9d4de" stroke="#5a6a7a" stroke-width="1.8"/><rect x="-6.5" y="-41.5" width="13" height="3" rx="1.5" fill="#16222e"/><path d="M 0 -50 v-6 M -4 -53 h8" stroke="#f2b01e" stroke-width="2.6"/>`,
  archer: (u) => `<path d="M -13 -32 l -5 15 l 6 2 l 4 -14 Z" fill="#7a5230"/><path d="M -16 -33 l 2 -6 M -13 -34 l 3 -6" stroke="#e86a6a" stroke-width="2.2"/>${cloak(u, 13.5)}${arm(7, -27, 13, -21, P(u).cloak)}${bow(14, -20)}${arm(-7, -27, -3, -19, P(u).cloak)}${head(u)}${hood(u)}<path d="M 6 -51 q 7 -4 9 2 q -6 2 -9 -2" fill="#7ee787"/>`,
  mage: (u) => `${cloak(u, 15.5)}<path d="M -8 -18 l 2.4 4.6 l -4.8 0 Z M 6 -9 l 2 3.8 l -4 0 Z M 1 -25 l 1.8 3.4 l -3.6 0 Z" fill="#ffd34d"/>${arm(8, -27, 15, -19, P(u).cloak)}${staff(16, -16, "#7fd4e8", `<path d="M 0 -45 l 1.8 3.6 l 3.6 1.8 l -3.6 1.8 l -1.8 3.6 l -1.8 -3.6 l -3.6 -1.8 l 3.6 -1.8 Z" fill="#fff"/>`)}${head(u)}<path d="M -13 -45 Q 0 -50 13 -45 L 3 -68 Q 1 -71 -2 -68 L -5 -52 Z" fill="#6a3fb5" stroke="#3a2470" stroke-width="1.8"/><ellipse cx="0" cy="-44.5" rx="14" ry="3.6" fill="#4a2c8a"/><circle cx="2" cy="-66" r="2.6" fill="#ffd34d"/>`,
  cleric: (u) => `${cloak(u, 15)}<path d="M 0 -30 v13 M -5 -24 h10" stroke="#e8a91c" stroke-width="3.4" stroke-linecap="round"/>${arm(8, -27, 15, -20, P(u).cloak)}${staff(16, -17, "#ffd34d", `<path d="M 0 -48 v9 M -4 -43.5 h8" stroke="#fff" stroke-width="2.6"/>`)}${arm(-8, -27, -14, -19, P(u).cloak)}${head(u)}${hairCap(u)}<ellipse cx="0" cy="-54" rx="10" ry="3.2" fill="none" stroke="#ffd34d" stroke-width="2.8"/>`,
  lancer: (u) => `${cloak(u, 14.5)}${arm(8, -27, 14, -22, P(u).cloak)}${spear(15, -14, 24, 50)}${arm(-8, -27, -14, -18, P(u).cloak)}<circle cx="-15" cy="-17" r="7" fill="#c2512f" stroke="#ffe2a0" stroke-width="2.4"/><circle cx="-15" cy="-17" r="2.6" fill="#f2b01e"/>${head(u)}${plumeHelm(u)}`,
  rogue: (u) => `${cloak(u, 13)}<path d="M -9 -34 Q 0 -29 9 -34 L 12 -24 Q 0 -19 -12 -24 Z" fill="#7fd4e8"/>${arm(-7, -26, -15, -17, P(u).cloak)}${dagger(-16, -15, -42)}${arm(7, -26, 15, -18, P(u).cloak)}${dagger(16, -16, 42)}${head(u)}${hood(u)}<rect x="-8.6" y="-38.5" width="17.2" height="6.4" rx="3" fill="#16222e" opacity="0.88"/><circle cx="-3.1" cy="-35.3" r="1.4" fill="#7fd4e8"/><circle cx="3.1" cy="-35.3" r="1.4" fill="#7fd4e8"/>`,
  ashblade: (u) => `${cloak(u, 15)}${arm(8, -27, 16, -18, P(u).cloak)}${sword(17, -16, 34, "#aebac6")}${arm(-8, -27, -14, -18, P(u).cloak)}<path d="M -19 -29 L -8 -29 L -8 -9 Q -13.5 -4 -19 -9 Z" fill="#3a3a44" stroke="#8e2f35" stroke-width="2.2"/><path d="M -16 -24 l 6 10 M -10 -24 l -6 10" stroke="#e86a6a" stroke-width="2.2"/>${head(u)}<path d="M -9.5 -39 A 9.5 9.5 0 0 1 9.5 -39 L 9.5 -34 L -9.5 -34 Z" fill="#3a3a44" stroke="#14141a" stroke-width="1.7"/><path d="M -8 -46 Q -16 -52 -15 -60 Q -9 -54 -5 -49 Z M 8 -46 Q 16 -52 15 -60 Q 9 -54 5 -49 Z" fill="#d8cbb8" stroke="#8a7a5e"/>`,
  cinderaxe: (u) => `${cloak(u, 17, -32)}${arm(9, -26, 17, -20, P(u).cloak)}${axe(18, -17, 26)}${arm(-9, -26, -16, -16, P(u).cloak)}${head(u)}<path d="M -8.6 -37 Q -9 -24 0 -22 Q 9 -24 8.6 -37 L 5 -34 Q 0 -31 -5 -34 Z" fill="#8e4a1e"/>${hairCap(u)}<path d="M -10 -47 h20 l -3 -6 h-14 Z" fill="#5a3a1a" stroke="#2c1a0e"/>`,
  pikewraith: (u) => `<path d="M -14 0 L -10 -30 Q 0 -37 10 -30 L 14 0 L 8 -5 L 3 0 L -3 -6 L -8 0 Z" fill="${P(u).cloak}" opacity="0.92" stroke="#2c2840" stroke-width="1.8"/>${arm(7, -26, 14, -21, P(u).cloak)}${spear(15, -13, 20, 48)}${head(u)}${hood(u)}<circle cx="-3.1" cy="-40.5" r="1.7" fill="#b8f0ff"/><circle cx="3.1" cy="-40.5" r="1.7" fill="#b8f0ff"/>`,
  hexbow: (u) => `${cloak(u, 13.5)}${arm(7, -27, 13, -21, P(u).cloak)}${bow(14, -20, "#3a2438")}${arm(-7, -27, -3, -19, P(u).cloak)}${head(u)}${hood(u)}<circle cx="0" cy="-48" r="3" fill="#e86ab8"/><path d="M -6 -30 q 6 4 12 0" stroke="#e86ab8" stroke-width="2.4" fill="none"/>`,
  pyrepriest: (u) => `${cloak(u, 15.5)}<path d="M 0 -31 q 6 8 0 14 q -6 -6 0 -14" fill="#ffb35c"/><path d="M 0 -27 q 3.4 4.6 0 8 q -3.4 -3.4 0 -8" fill="#e07b1c"/>${arm(8, -27, 15, -20, P(u).cloak)}${staff(16, -17, "#ff8a3a", `<path d="M 0 -47 q 4.5 5.5 0 10 q -4.5 -4.5 0 -10" fill="#ffd34d"/>`)}${head(u)}<path d="M -8 -44 L 0 -62 L 8 -44 L 8 -39 L -8 -39 Z" fill="#a13b1e" stroke="#5e1e0e" stroke-width="1.7"/><path d="M 0 -56 q 3.4 4 0 7.4 q -3.4 -3.4 0 -7.4" fill="#ffb35c"/>`,
  ashmedic: (u) => `${cloak(u, 14.5)}<rect x="-17" y="-22" width="11" height="12" rx="2.5" fill="#f5efe0" stroke="#7a7f8a" stroke-width="1.8"/><path d="M -11.5 -20 v8 M -15.5 -16 h8" stroke="#c93a3a" stroke-width="2.8"/>${arm(8, -27, 15, -20, P(u).cloak)}${staff(16, -17, "#c9d4de", `<path d="M 0 -47 v8 M -3.6 -43 h7.2" stroke="#c93a3a" stroke-width="2.6"/>`)}${head(u)}<path d="M -9 -45 Q 0 -52 9 -45 L 9 -40 L -9 -40 Z" fill="#f5efe0" stroke="#7a7f8a"/><path d="M 0 -49.5 v5 M -2.5 -47 h5" stroke="#c93a3a" stroke-width="2.2"/>`,
  gargoyle: (u) => `<path d="M -10 -34 Q -30 -48 -34 -30 Q -24 -30 -26 -20 Q -17 -24 -11 -18 Z M 10 -34 Q 30 -48 34 -30 Q 24 -30 26 -20 Q 17 -24 11 -18 Z" fill="#454e58" stroke="#232a32" stroke-width="1.8"/>${cloak(u, 16, -32)}${arm(-9, -25, -18, -13, P(u).cloak)}${arm(9, -25, 18, -13, P(u).cloak)}<path d="M -20 -12 l -3 5 M -17 -11 l -1 5.6 M 20 -12 l 3 5 M 17 -11 l 1 5.6" stroke="#d8dce8" stroke-width="2.2" stroke-linecap="round"/>${head(u)}<path d="M -7 -48 Q -13 -56 -11 -62 Q -6 -55 -3 -50 Z M 7 -48 Q 13 -56 11 -62 Q 6 -55 3 -50 Z" fill="#d8cbb8" stroke="#8a7a5e"/><path d="M -4 -35 l 1.6 3.4 L -0.8 -35 M 4 -35 l -1.6 3.4 L 0.8 -35" fill="#fff"/>`,
  miststalker: (u) => `${cloak(u, 13)}${arm(-7, -26, -15, -17, P(u).cloak)}${dagger(-16, -15, -42)}${arm(7, -26, 15, -18, P(u).cloak)}${dagger(16, -16, 42)}${head(u)}${hood(u)}<path d="M -8.6 -44 h17.2 v9 q -8.6 4 -17.2 0 Z" fill="#e8e4da" stroke="#8a94a0"/><circle cx="-3.4" cy="-40" r="1.6" fill="#14181e"/><circle cx="3.4" cy="-40" r="1.6" fill="#14181e"/><path d="M -4 -34.5 q 4 2.4 8 0" stroke="#a13b4a" stroke-width="1.8" fill="none"/>`,
  bannerbane: (u) => `${spear(-14, -8, -6, 52)}<g transform="translate(-17 -62)"><path d="M 0 0 L 20 3 L 13 10 L 19 17 L 0 20 L 3 10 Z" fill="#2a1438" stroke="#12081e" stroke-width="1.8"/><path d="M 4 4 l 10 12 M 14 4 L 4 16" stroke="#e86a6a" stroke-width="2.6"/></g>${cloak(u, 15.5)}${arm(-8, -27, -13, -14, P(u).cloak)}${arm(8, -27, 15, -17, P(u).cloak)}${sword(16, -15, 38, "#c9b8e8")}${head(u)}<path d="M -9.5 -40 A 9.5 9.5 0 0 1 9.5 -40 L 9.5 -35 L -9.5 -35 Z" fill="#2a1438" stroke="#12081e"/><path d="M -8 -47 l 2.4 -6 l 3 5 l 2.6 -7 l 2.6 7 l 3 -5 l 2.4 6 Z" fill="#ffd34d" stroke="#7a4d00"/>`,
  stormcaller: (u) => `${cloak(u, 15)}<path d="M -2 -28 l -4 8 h4.6 l -3.4 8 l 8.6 -10.6 h-4.8 l 3.6 -5.4 Z" fill="#ffd34d"/>${arm(8, -27, 15, -20, P(u).cloak)}${staff(16, -17, "#7fd4e8", `<path d="M 1 -47 l -4.4 7 h3.8 l -2.8 6 l 7 -8.4 h-3.8 l 2.6 -4.6 Z" fill="#fff"/>`)}${head(u)}<path d="M -12 -45 Q 0 -50 12 -45 L 6 -66 L -3 -58 L -6 -50 Z" fill="#1e3a5e" stroke="#0e2038" stroke-width="1.8"/><ellipse cx="0" cy="-44.5" rx="13" ry="3.4" fill="#12283f"/>`,
  ashenking: (u) => `<path d="M -21 0 L -15 -36 Q 0 -43 15 -36 L 21 0 Q 0 5 -21 0 Z" fill="#4a0e18" stroke="#1c050a" stroke-width="2"/><path d="M -15 -36 Q 0 -43 15 -36 L 12 -27 Q 0 -32 -12 -27 Z" fill="#f2b01e"/>${cloak(u, 14)}<circle cx="0" cy="-24" r="4.6" fill="#c93a3a" stroke="#ffd34d" stroke-width="2"/>${arm(9, -28, 18, -19, P(u).cloak)}${sword(19, -17, 26, "#e8d8b8")}${arm(-9, -28, -16, -18, P(u).cloak)}${head(u, -43)}<path d="M -10 -49 l 2.6 -9 l 4 6.4 L 0 -61 l 3.4 9.4 l 4 -6.4 l 2.6 9 Z" fill="#f2b01e" stroke="#7a4d00" stroke-width="1.7"/><circle cx="0" cy="-52" r="2.4" fill="#c93a3a"/><path d="M -9 -46 Q -17 -50 -17 -58 Q -11 -53 -7 -50 Z M 9 -46 Q 17 -50 17 -58 Q 11 -53 7 -50 Z" fill="#2a0e14"/>`,
};
export function figureSVG(unit) {
  const art = ART[unit.cls] || ART.knight;
  return `<ellipse cx="0" cy="1.5" rx="17" ry="4.6" fill="rgba(20,40,30,.35)"/>${art(unit)}`;
}
export function statusBadges(unit) {
  const icons = { burn: ["🔥", "#e07b1c"], root: ["🌿", "#2e8b57"], shield: ["🛡", "#2b7de0"], haste: ["💨", "#7fd4e8"], mark: ["◎", "#c93a3a"], rage: ["💢", "#a13b4a"] };
  const active = Object.keys(unit.status || {}).filter((k) => unit.status[k] > 0 && icons[k]);
  return active.map((k, i) => `<g transform="translate(${-16 + i * 15} -58)"><circle r="8" fill="#fff" stroke="${icons[k][1]}" stroke-width="2.2"/><text y="4.4" text-anchor="middle" font-size="10.5">${icons[k][0]}</text></g>`).join("");
}
// --- terrain -------------------------------------------------------------
function rnd(x, y, n) { let h = (x * 374761393 + y * 668265263 + n * 974634211) >>> 0; h = (h ^ (h >> 13)) >>> 0; return (h % 1000) / 1000; }
export function terrainSVG(tile, x, y, w, h) {
  const base = { ".": "#8fd06a", R: "#e3c98f", F: "#5da854", "^": "#bcc79e", M: "#939fb2", "~": "#9fdcf2", B: "#b98a52", S: "#f2e3b8", "+": "#c9b48a" }[tile] || "#8fd06a";
  let s = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="7" fill="${base}" stroke="rgba(30,70,50,.28)" stroke-width="1.4"/>`;
  s += `<rect x="1" y="${h - 9}" width="${w - 2}" height="8" rx="4" fill="rgba(0,0,0,.13)"/>`;
  if (tile === "." || tile === "R") {
    for (let i = 0; i < 5; i++) {
      const gx = 7 + rnd(x, y, i) * (w - 14), gy = 12 + rnd(x, y, i + 20) * (h - 20);
      s += tile === "."
        ? `<path d="M ${gx} ${gy} q 1.6 -6 3.4 -7 M ${gx + 3} ${gy} q -.4 -6 -2.6 -8" stroke="#5da854" stroke-width="1.5" opacity="0.75" fill="none" stroke-linecap="round"/>`
        : `<ellipse cx="${gx}" cy="${gy}" rx="${4 + rnd(x, y, i + 40) * 4}" ry="2.8" fill="#cdb078" stroke="#a8894e" stroke-width="1"/>`;
    }
    if (tile === "." && rnd(x, y, 99) > 0.45)
      s += `<circle cx="${12 + rnd(x, y, 7) * (w - 24)}" cy="${14 + rnd(x, y, 8) * (h - 28)}" r="2.6" fill="#fff"/><circle cx="${12 + rnd(x, y, 7) * (w - 24)}" cy="${14 + rnd(x, y, 8) * (h - 28)}" r="1.2" fill="#ffd34d"/>`;
  } else if (tile === "F") {
    const trees = [[0.26, 0.66, 1], [0.58, 0.5, 1.18], [0.8, 0.72, 0.9], [0.42, 0.82, 0.8]];
    for (const [fx, fy, sc] of trees) {
      const tx = fx * w, ty = fy * h;
      s += `<g transform="translate(${tx} ${ty}) scale(${sc})"><rect x="-2.2" y="-7" width="4.4" height="8" fill="#6a4526"/><path d="M 0 -34 L 10 -16 L 5.4 -16 L 12 -4 L -12 -4 L -5.4 -16 L -10 -16 Z" fill="#1e6e46" stroke="#144d30" stroke-width="1.5"/><path d="M 0 -34 L 5 -22 L 0 -24 L -5 -22 Z" fill="#2e9e62"/></g>`;
    }
  } else if (tile === "M" || tile === "^") {
    const peak = tile === "M";
    s += `<path d="M ${w * 0.06} ${h * 0.88} L ${w * 0.5} ${h * (peak ? 0.06 : 0.2)} L ${w * 0.94} ${h * 0.88} Z" fill="${peak ? "#7d8aa0" : "#9aa87e"}" stroke="${peak ? "#55627a" : "#6e7d55"}" stroke-width="1.8"/>
    <path d="M ${w * 0.5} ${h * (peak ? 0.06 : 0.2)} L ${w * 0.94} ${h * 0.88} L ${w * 0.5} ${h * 0.88} Z" fill="rgba(0,0,0,.16)"/>
    <path d="M ${w * 0.36} ${h * (peak ? 0.32 : 0.42)} L ${w * 0.5} ${h * (peak ? 0.06 : 0.2)} L ${w * 0.64} ${h * (peak ? 0.32 : 0.42)} L ${w * 0.56} ${h * (peak ? 0.4 : 0.5)} L ${w * 0.5} ${h * (peak ? 0.34 : 0.44)} L ${w * 0.44} ${h * (peak ? 0.4 : 0.5)} Z" fill="#ffffff"/>`;
    if (!peak) s += `<path d="M ${w * 0.2} ${h * 0.8} q ${w * 0.3} ${-h * 0.12} ${w * 0.6} 0" stroke="#6e7d55" stroke-width="2.4" fill="none"/>`;
  } else if (tile === "~") {
    for (let i = 0; i < 4; i++) {
      const wy = 13 + i * (h - 22) / 3, wx = 6 + rnd(x, y, i + 60) * 12;
      s += `<path d="M ${wx} ${wy} q 8 -6 16 0 q 8 6 16 0 q 8 -6 16 0" stroke="#ffffff" stroke-width="2.6" fill="none" stroke-linecap="round" opacity="0.85"/>`;
    }
    s += `<ellipse cx="${w * 0.72}" cy="${h * 0.3}" rx="13" ry="6" fill="#ffffff" opacity="0.8"/>`;
  } else if (tile === "B") {
    s += `<rect x="0" y="4" width="${w}" height="${h - 8}" fill="#9fdcf2"/>`;
    for (let i = 0; i < 5; i++) s += `<rect x="${3 + i * (w - 6) / 5}" y="7" width="${(w - 6) / 5 - 2.4}" height="${h - 14}" rx="2.4" fill="${i % 2 ? "#c99a5e" : "#b98a52"}" stroke="#7a5a30" stroke-width="1.4"/>`;
    s += `<path d="M 2 12 H ${w - 2} M 2 ${h - 12} H ${w - 2}" stroke="#6a4526" stroke-width="3.4"/><circle cx="7" cy="12" r="3.4" fill="#6a4526"/><circle cx="${w - 7}" cy="12" r="3.4" fill="#6a4526"/><circle cx="7" cy="${h - 12}" r="3.4" fill="#6a4526"/><circle cx="${w - 7}" cy="${h - 12}" r="3.4" fill="#6a4526"/>`;
  } else if (tile === "S") {
    s += `<circle cx="${w / 2}" cy="${h / 2}" r="${w * 0.34}" fill="#ffe9a8" opacity="0.85"/><circle cx="${w / 2}" cy="${h / 2}" r="${w * 0.34}" fill="none" stroke="#e8a91c" stroke-width="2.4" stroke-dasharray="5 4"/>
    <path d="M ${w * 0.2} ${h * 0.3} L ${w / 2} ${h * 0.1} L ${w * 0.8} ${h * 0.3} Z" fill="#c2512f" stroke="#7a2e18" stroke-width="1.6"/>
    <rect x="${w * 0.26}" y="${h * 0.32}" width="6" height="${h * 0.44}" fill="#fffaf0" stroke="#b89a5e"/><rect x="${w * 0.74 - 6}" y="${h * 0.32}" width="6" height="${h * 0.44}" fill="#fffaf0" stroke="#b89a5e"/>
    <circle cx="${w / 2}" cy="${h * 0.52}" r="8" fill="#ffd34d" stroke="#e8a91c" stroke-width="2.2"/><path d="M ${w / 2} ${h * 0.52 - 13} v5 M ${w / 2} ${h * 0.52 + 8} v5 M ${w / 2 - 13} ${h * 0.52} h5 M ${w / 2 + 8} ${h * 0.52} h5" stroke="#e8a91c" stroke-width="2.6" stroke-linecap="round"/>`;
  } else if (tile === "+") {
    s += `<rect x="${w * 0.14}" y="${h * 0.3}" width="${w * 0.72}" height="${h * 0.52}" fill="#b8a888" stroke="#7a6a4a" stroke-width="1.8"/>`;
    for (let i = 0; i < 4; i++) s += `<rect x="${w * 0.14 + i * w * 0.19}" y="${h * 0.16}" width="${w * 0.12}" height="${h * 0.16}" fill="#c9b48a" stroke="#7a6a4a" stroke-width="1.5"/>`;
    s += `<path d="M ${w / 2 - 7} ${h * 0.82} v-${h * 0.3} a 7 7 0 0 1 14 0 v${h * 0.3} Z" fill="#4a3a26"/><path d="M ${w / 2} ${h * 0.16} v-${h * 0.13} l 12 3.4 l -12 3.6" fill="#c93a3a" stroke="#7a1e1e"/>`;
  }
  return s;
}
