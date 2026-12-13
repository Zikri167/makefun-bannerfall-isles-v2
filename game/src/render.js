// Board and HUD rendering: textured terrain, drawn figures, range overlays,
// banner aura ring, path arrows, floating numbers and forecast panels.
import { terrainSVG, figureSVG, statusBadges } from "./figures.js";
import { TERRAIN, tileAt } from "./maps.js";
import { auraTiles } from "./grid.js";
import { forecast, inAura } from "./combat.js";
import { upcoming } from "./scheduler.js";
import { BOSS_PHASES } from "./foes.js";
import { key } from "./rng.js";

export const TW = 72, TH = 70, OX = 12, OY = 8;
export const tileCenter = (x, y) => ({ cx: OX + x * TW + TW / 2, cy: OY + y * TH + TH / 2 });
export function miniFigure(unit, h = 40) {
  return `<svg viewBox="-26 -72 52 76" height="${h}" aria-hidden="true">${figureSVG(unit)}</svg>`;
}
function hpBar(u, w = 56) {
  const frac = Math.max(0, u.hp / u.maxhp);
  const col = frac > 0.5 ? "#2fae4e" : frac > 0.25 ? "#e07b1c" : "#d92c2c";
  return `<g transform="translate(${-w / 2} 5)"><rect width="${w}" height="11" rx="5.5" fill="#3a1414" stroke="#fff" stroke-width="1.6"/>
  <rect width="${Math.max(0, w * frac)}" height="11" rx="5.5" fill="${col}"/>
  <text x="${w / 2}" y="9.6" text-anchor="middle" font-size="10.5" font-weight="900" fill="#fff" stroke="rgba(0,0,0,.55)" stroke-width="2.4" paint-order="stroke">${u.hp}/${u.maxhp}</text></g>`;
}
export function renderBoard(state) {
  const map = state.map;
  let s = `<svg viewBox="0 0 888 586" role="img" aria-label="Battle map">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd8ec"/><stop offset="1" stop-color="#eaf7e9"/></linearGradient>
    <pattern id="hatch" width="9" height="9" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="rgba(217,44,44,.30)"/><rect width="4.4" height="9" fill="rgba(217,44,44,.55)"/></pattern>
    <pattern id="hatchG" width="9" height="9" patternTransform="rotate(-45)" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="rgba(47,174,78,.34)"/><rect width="4.4" height="9" fill="rgba(47,174,78,.6)"/></pattern>
  </defs>
  <rect width="888" height="586" fill="url(#sky)"/>
  <g opacity="0.75"><path d="M 40 66 l 34 -14 l 30 14 l -16 22 l -30 0 Z" fill="#7a9a6a"/><path d="M 74 52 l 14 30 l -28 0 Z" fill="#8a6a4a"/>
  <path d="M 782 52 l 40 -16 l 34 16 l -18 26 l -36 0 Z" fill="#7a9a6a"/><path d="M 818 36 l 16 34 l -32 0 Z" fill="#8a6a4a"/>
  <ellipse cx="130" cy="556" rx="120" ry="24" fill="#fff"/><ellipse cx="450" cy="572" rx="170" ry="26" fill="#fff"/><ellipse cx="770" cy="554" rx="130" ry="24" fill="#fff"/></g>
  <path d="M ${OX - 6} ${OY + 8 * TH + 2} L ${OX + 12 * TW + 6} ${OY + 8 * TH + 2} L ${OX + 8.6 * TW} 584 L ${OX + 3.4 * TW} 584 Z" fill="#8a6a4a"/>
  <path d="M ${OX + 3.4 * TW} 584 L ${OX + 6 * TW} ${OY + 8 * TH + 2} L ${OX + 8.6 * TW} 584 Z" fill="#75572f"/>`;
  for (let y = 0; y < 8; y++) for (let x = 0; x < 12; x++)
    s += `<g transform="translate(${OX + x * TW} ${OY + y * TH})">${terrainSVG(tileAt(map, x, y), x, y, TW, TH)}</g>`;
  const overlay = (tiles, fill, stroke, dash = "") => tiles.map((t) =>
    `<rect x="${OX + t.x * TW + 2.5}" y="${OY + t.y * TH + 2.5}" width="${TW - 5}" height="${TH - 5}" rx="9" fill="${fill}" stroke="${stroke}" stroke-width="2.6" ${dash}/>`).join("");
  if (state.threatOn) s += overlay([...state.threatTiles.values()], "rgba(240,140,30,.34)", "rgba(200,90,10,.8)");
  const banner = state.units.find((u) => u.side === "hero" && u.cls === "banneret" && u.hp > 0);
  if (banner) {
    s += overlay(auraTiles(banner), "rgba(242,176,30,.30)", "rgba(232,169,28,.95)", `stroke-dasharray="7 4"`);
  }
  if (state.attackTiles.size) {
    const foeTiles = [...state.attackTiles.values()].filter((t) => state.units.some((u) => u.side === "foe" && u.hp > 0 && u.x === t.x && u.y === t.y));
    const emptyTiles = [...state.attackTiles.values()].filter((t) => !foeTiles.includes(t));
    s += overlay(emptyTiles, "rgba(217,44,44,.16)", "rgba(217,44,44,.65)");
    s += overlay(foeTiles, "url(#hatch)", "#d92c2c");
  }
  if (state.mode === "move" && state.selected?.side === "hero")
    s += overlay([...state.moveTiles.values()], "rgba(43,125,224,.46)", "#1c5fc4");
  if (state.skillTiles.length) {
    const heal = state.selected?.skill.shape === "heal";
    s += overlay(state.skillTiles, heal ? "url(#hatchG)" : "rgba(150,80,220,.42)", heal ? "#1d9440" : "#8a3ffc");
    if (heal && state.skillCenter) {
      const { cx, cy } = tileCenter(state.skillCenter.x, state.skillCenter.y);
      s += `<path d="M ${cx} ${cy - 46} L ${cx + 52} ${cy} L ${cx} ${cy + 46} L ${cx - 52} ${cy} Z" fill="none" stroke="#1d9440" stroke-width="4.4"/>`;
    }
  }
  if (banner) {
    const { cx, cy } = tileCenter(banner.x, banner.y);
    s += `<ellipse cx="${cx}" cy="${cy + 16}" rx="${TW * 1.62}" ry="${TH * 1.18}" fill="none" stroke="#f2b01e" stroke-width="4.6"/>
    <ellipse cx="${cx}" cy="${cy + 16}" rx="${TW * 1.62}" ry="${TH * 1.18}" fill="none" stroke="#fff3b0" stroke-width="1.8" stroke-dasharray="10 7"/>
    <g transform="translate(${cx - TW * 0.9} ${cy - TH * 1.34})"><rect x="-64" y="-13" width="128" height="24" rx="12" fill="#7a4d00" stroke="#ffd34d" stroke-width="2"/><text y="4.6" text-anchor="middle" font-size="14.5" font-weight="900" fill="#fff3b0">⚑ BANNER AURA +2</text></g>`;
  }
  if (state.path.length > 1) {
    const pts = state.path.map((p) => { const c = tileCenter(p.x, p.y); return `${c.cx},${c.cy + 14}`; }).join(" ");
    const last = tileCenter(state.path.at(-1).x, state.path.at(-1).y);
    const prev = tileCenter(state.path.at(-2).x, state.path.at(-2).y);
    const ang = Math.atan2(last.cy - prev.cy, last.cx - prev.cx) * 180 / Math.PI;
    s += `<polyline points="${pts}" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>
    <polyline points="${pts}" fill="none" stroke="#123c8a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="12 7"/>
    <path d="M 0 -13 L 20 0 L 0 13 L 5 0 Z" transform="translate(${last.cx} ${last.cy + 14}) rotate(${ang})" fill="#123c8a" stroke="#fff" stroke-width="2"/>`;
  }
  if (state.hover) s += `<rect class="tile-hover" x="${OX + state.hover.x * TW + 2}" y="${OY + state.hover.y * TH + 2}" width="${TW - 4}" height="${TH - 4}" rx="10"/>`;
  const active = state.order[state.turnIndex];
  const sorted = [...state.units].filter((u) => u.hp > 0).sort((a, b) => a.y - b.y);
  for (const u of sorted) {
    const { cx, cy } = tileCenter(u.x, u.y);
    const ring = u.side === "hero" ? "#0e7c86" : "#c93a3a";
    const scale = u.boss ? 1.22 : u.elite ? 1.1 : 1;
    s += `<g transform="translate(${cx} ${cy + 20})">
      <ellipse cx="0" cy="2" rx="27" ry="9" fill="${ring}" opacity="0.28"/>
      <ellipse cx="0" cy="2" rx="27" ry="9" fill="none" stroke="${ring}" stroke-width="3.6"/>
      ${u === active ? `<ellipse cx="0" cy="2" rx="33" ry="12" fill="none" stroke="#f2b01e" stroke-width="4.4"/><path d="M -10 -86 L 0 -74 L 10 -86 Z" fill="#f2b01e" stroke="#7a4d00" stroke-width="1.8"/>` : ""}
      <g transform="scale(${scale})">${figureSVG(u)}</g>
      ${statusBadges(u)}
      <g transform="translate(19 -66)"><circle r="10.5" fill="${u.side === "hero" ? "#0e7c86" : "#8e2f35"}" stroke="#fff" stroke-width="2.2"/><text y="4.6" text-anchor="middle" font-size="12.5" font-weight="900" fill="#fff">${u.level}</text></g>
      ${u.elite || u.boss ? `<text x="-21" y="-60" font-size="17" fill="#ffd34d" stroke="#7a4d00" stroke-width="0.8">★</text>` : ""}
      ${hpBar(u)}
    </g>`;
  }
  for (const f of state.floats) {
    const { cx, cy } = tileCenter(f.x, f.y);
    const col = f.cls === "heal" ? "#1d9440" : f.cls === "gold" ? "#b87a00" : f.cls === "miss" ? "#5a6a7a" : "#d92c2c";
    s += `<text class="float-num" x="${cx + (f.dx || 0)}" y="${cy - 44 + (f.dy || 0)}" text-anchor="middle" font-size="${f.big ? 34 : 27}" fill="${col}">${f.text}</text>`;
  }
  const boss = state.units.find((u) => u.boss && u.hp > 0);
  if (boss) {
    const frac = boss.hp / boss.maxhp;
    s += `<g transform="translate(244 566)"><rect x="-6" y="-21" width="412" height="25" rx="12" fill="rgba(42,14,20,.92)" stroke="#f2b01e" stroke-width="2.4"/>
    <rect x="86" y="-15.5" width="310" height="14" rx="7" fill="#3a1414"/><rect x="86" y="-15.5" width="${310 * frac}" height="14" rx="7" fill="#d92c2c"/>
    <text x="2" y="-3" font-size="14.5" font-weight="900" fill="#ffd34d">♛ KING</text>
    <text x="241" y="-3.4" text-anchor="middle" font-size="13" font-weight="900" fill="#fff">${boss.hp}/${boss.maxhp} · ${BOSS_PHASES[state.bossPhase].name}</text></g>`;
  }
  return s + "</svg>";
}
export function renderTurnStrip(state) {
  const active = state.order[state.turnIndex];
  const chips = upcoming(state).map((u) => {
    const cls = ["turn-chip", u.side, u === active ? "active" : "", state.order.indexOf(u) < state.turnIndex ? "done" : ""].join(" ");
    return `<div class="${cls}" title="${u.name} the ${u.label}">${miniFigure(u, 38)}<span class="chip-hp">${u.hp}</span><span class="chip-name">${({bannerbane:"Bane",stormcaller:"Storm",ashenking:"King",miststalker:"Stalker",pyrepriest:"Priest",ashmedic:"Medic",cinderaxe:"Cinder",pikewraith:"Wraith",ashblade:"Ashblade",hexbow:"Hexbow",gargoyle:"Gargoyle"}[u.cls] || u.name)}</span></div>`;
  }).join("");
  return `<span class="strip-label">Turn order · Round ${state.round}</span>${chips}`;
}
export function renderUnitCard(state) {
  const u = state.selected || state.order[state.turnIndex];
  if (!u) return `<h3>Unit</h3><p class="fc-empty">No unit selected.</p>`;
  const hpFrac = u.hp / u.maxhp;
  const skillReady = u.cd <= 0;
  const isActiveHero = u === state.order[state.turnIndex] && u.side === "hero";
  return `<div class="unit-head">
    <div class="unit-portrait ${u.side}">${miniFigure(u, 100)}</div>
    <div style="flex:1"><div class="unit-name">${u.name}</div>
    <div class="unit-class">${u.label} · Lv ${u.level} · ${u.weapon}${inAura(state, u) && u.side === "hero" ? " · ⚑ in aura" : ""}</div>
    <div class="hpbar"><div class="hpfill ${hpFrac <= 0.25 ? "crit" : hpFrac <= 0.5 ? "low" : ""}" style="width:${hpFrac * 100}%"></div><div class="hptext">HP ${u.hp} / ${u.maxhp}</div></div>
    <div class="statgrid">
      <div class="stat"><b>${u.atk}</b><span>Atk</span></div><div class="stat"><b>${u.def}</b><span>Def</span></div>
      <div class="stat"><b>${u.spd}</b><span>Spd</span></div><div class="stat"><b>${u.move}</b><span>Move</span></div>
      <div class="stat"><b>${u.range[0]}–${u.range[1]}</b><span>Range</span></div><div class="stat"><b>${u.crit}%</b><span>Crit</span></div>
      <div class="stat"><b>${u.xp}</b><span>XP</span></div><div class="stat"><b>🧪 ${state.potions}</b><span>Potions</span></div>
    </div></div></div>
    <div class="skillrow">
      <button class="skillbtn ${state.mode === "skill" ? "armed" : ""}" id="btn-skill" ${isActiveHero && skillReady ? "" : "disabled"}>✦ ${u.skill.name}<small>${skillReady ? u.skill.desc : "Cooldown " + u.cd + " rounds"}</small></button>
      <button class="skillbtn" id="btn-potion" ${isActiveHero && state.potions > 0 ? "" : "disabled"}>🧪 Potion<small>+16 HP to self or ally</small></button>
    </div>`;
}
export function renderForecast(state) {
  const att = state.selected, def = state.forecastTarget;
  if (!att || !def || att === def)
    return `<h3>Combat forecast</h3><p class="fc-empty">Hover a foe in the red tiles to preview damage, hit chance and the counterattack. Blue = move, red hatch = attack, gold = banner aura.</p>`;
  const heal = att.skill.shape === "heal" && state.mode === "skill" && def.side === "hero";
  if (heal) {
    return `<h3>Heal forecast</h3><div class="fc-duel">
      <div class="fc-side">${miniFigure(att, 56)}<div class="fc-name">${att.name}</div></div>
      <div><div class="fc-big heal">+${att.skill.power} HP</div><div class="fc-name" style="text-align:center">green diamond</div></div>
      <div class="fc-side">${miniFigure(def, 56)}<div class="fc-name">${def.name}</div><div>HP ${def.hp}→${Math.min(def.maxhp, def.hp + att.skill.power)}</div></div></div>
      <div class="fc-notes">Every ally in the diamond is healed. No counterattack.</div>`;
  }
  const power = state.mode === "skill" ? att.skill.power : 0;
  const fc = forecast(state, att, def, { power, noCounter: state.mode === "skill" });
  return `<h3>Combat forecast ${state.mode === "skill" ? "· " + att.skill.name : ""}</h3><div class="fc-duel">
    <div class="fc-side">${miniFigure(att, 56)}<div class="fc-name">${att.name}</div><div>HP ${att.hp}</div></div>
    <div><div class="fc-big dmg">−${fc.dmg}${fc.kills ? " ☠" : ""}</div><div class="fc-big hit" style="font-size:21px">${fc.hit}% hit · ${fc.crit}% crit</div></div>
    <div class="fc-side">${miniFigure(def, 56)}<div class="fc-name">${def.name}</div><div>HP ${def.hp}→${Math.max(0, def.hp - fc.dmg)}</div></div></div>
    <div class="fc-notes">${fc.counter ? `↩ Counter: −${fc.counter.dmg} at ${fc.counter.hit}%` : "No counterattack."}${fc.notes.length ? "<br>" + fc.notes.join(" · ") : ""}</div>`;
}
export function renderTerrain(state) {
  const t = state.hover || state.cursor;
  const tile = tileAt(state.map, t.x, t.y) || ".";
  const info = TERRAIN[tile];
  const occ = state.units.find((u) => u.hp > 0 && u.x === t.x && u.y === t.y);
  return `<h3>Terrain</h3><span class="tname">${info.name}</span> <b>(${t.x + 1},${t.y + 1})</b>
  <p>${info.desc}${occ ? `<br><b>${occ.name}</b> the ${occ.label} stands here — HP ${occ.hp}/${occ.maxhp}.` : ""}</p>`;
}
export function renderLog(state) {
  return `<h3>Battle log</h3>` + state.log.slice(-4).map((l) => `<div class="${l.side}">${l.html}</div>`).join("");
}
export { key };
