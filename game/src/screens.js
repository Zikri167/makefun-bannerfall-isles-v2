// Full-screen sheets: title, campaign map with roster and recruit choice,
// level-up picks, help/pause, victory and defeat with run statistics.
import { miniFigure } from "./render.js";
import { makeUnit } from "./state.js";
import { MAPS } from "./maps.js";
import { HERO_CLASSES } from "./heroes.js";

export function rosterCards(roster) {
  return `<div class="roster">${roster.map((h) => {
    const u = makeUnit("hero", h.cls, h.name, 0, 0, h.level);
    return `<div class="roster-card">${miniFigure(u, 70)}<div class="rname">${h.name}</div>
    <div class="rcls">${HERO_CLASSES[h.cls].label} · Lv ${h.level}</div>
    <div class="rstats">HP ${u.maxhp + (h.bonus?.hp || 0)} · Atk ${u.atk + (h.bonus?.atk || 0)} · Def ${u.def + (h.bonus?.def || 0)}<br>Move ${u.move} · Range ${u.range[0]}–${u.range[1]} · ✦ ${u.skill.name}</div></div>`;
  }).join("")}</div>`;
}
export function campaignMapSVG(campaign) {
  const spots = [[120, 168], [300, 92], [470, 160], [640, 84], [800, 148], [955, 76]];
  let s = `<svg class="campaign-map" viewBox="0 0 1060 252">
  <defs><linearGradient id="csky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd4e8"/><stop offset="1" stop-color="#fdf3cf"/></linearGradient></defs>
  <rect width="1060" height="300" fill="url(#csky)"/>
  <ellipse cx="180" cy="228" rx="190" ry="30" fill="#fff"/><ellipse cx="560" cy="240" rx="230" ry="32" fill="#fff"/><ellipse cx="920" cy="226" rx="190" ry="30" fill="#fff"/>`;
  s += `<path d="M ${spots.map((p) => p.join(" ")).join(" L ")}" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="2 14" stroke-linecap="round"/>`;
  MAPS.forEach((m, i) => {
    const [cx, cy] = spots[i];
    const done = i < campaign.mapIndex, now = i === campaign.mapIndex;
    const hue = ["#8fd06a", "#7fc48a", "#4a9e62", "#f2d98a", "#9ab8d8", "#6a5a7a"][i];
    s += `<g transform="translate(${cx} ${cy})">
      <path d="M -72 8 Q -60 -26 0 -28 Q 60 -26 72 8 L 22 52 L -22 52 Z" fill="${hue}" stroke="#4a6a3a" stroke-width="2.6"/>
      <path d="M -22 52 L 0 8 L 22 52 Z" fill="#8a6a4a"/>
      ${i % 2 ? `<path d="M -34 -18 l 10 -22 l 10 22 Z M 14 -16 l 9 -19 l 9 19 Z" fill="#1e6e46"/>` : `<path d="M -8 -24 L 6 -48 L 20 -24 Z" fill="#fff" stroke="#b8c4d4"/>`}
      <path d="M 0 -26 v-30 l 24 6 l -24 7" fill="${done ? "#2fae4e" : now ? "#f2b01e" : "#8e2f35"}" stroke="#5a3a00" stroke-width="1.6"/>
      <circle cx="0" cy="16" r="15" fill="${done ? "#2fae4e" : now ? "#f2b01e" : "#fff"}" stroke="#334" stroke-width="2.6"/>
      <text y="22" text-anchor="middle" font-size="16" font-weight="900" fill="${done || now ? "#fff" : "#334"}">${done ? "✓" : i + 1}</text>
      <text y="76" text-anchor="middle" font-size="16.5" font-weight="900" fill="#123c57">${m.name.split("· ")[1]}</text>
    </g>`;
  });
  return s + "</svg>";
}
export function titleSheet(saved) {
  return `<div class="sheet"><h2>⚑ Bannerfall Isles</h2>
  <p class="lede">Six floating shrine-isles. Seven banner-knights. One Ashen King. Win by positioning: blue move tiles, red attack hatch, the gold <b>banner aura</b> that strengthens allies and breaks enemy aim, high ground, forest cover, flanking and a speed-based turn order you can read at a glance.</p>
  <div class="row" style="align-items:center;flex-wrap:wrap">
    <label class="opt">Difficulty <select id="opt-diff"><option value="story">Story</option><option value="normal" selected>Normal</option><option value="hard">Hard</option></select></label>
    <label class="opt">Seed <input type="text" id="opt-seed" value="bannerfall-7"></label>
    <label class="opt"><input type="checkbox" id="opt-perma"> Permadeath</label>
    <button class="big primary" id="btn-start">▶ Start campaign</button>
    ${saved ? `<button class="big" id="btn-continue">Continue (isle ${saved.mapIndex + 1})</button>` : ""}
    <button class="big" id="btn-help2">How to play</button>
  </div>
  <p class="lede" style="margin-top:14px"><span class="kbd">Click</span> move &amp; attack · <span class="kbd">Arrows/WASD</span> cursor · <span class="kbd">Enter</span> confirm · <span class="kbd">Tab</span> next hero · <span class="kbd">1</span> skill · <span class="kbd">T</span> threat · <span class="kbd">U</span> undo · <span class="kbd">Space</span> wait · <span class="kbd">M</span> mute · <span class="kbd">H</span> help</p></div>`;
}
export function campaignSheet(campaign, picks, heading, lede) {
  const dots = MAPS.map((m, i) => `<span class="dot ${i < campaign.mapIndex ? "done" : i === campaign.mapIndex ? "now" : ""}">${i < campaign.mapIndex ? "✓" : i + 1}</span>`).join("");
  return `<div class="sheet"><h2>${heading}</h2><p class="lede">${lede}</p>
  ${campaignMapSVG(campaign)}
  <div class="progress-dots">Campaign ${dots} <span>· 🧪 ${campaign.potions} potions · ${campaign.difficulty} · seed ${campaign.seed}</span></div>
  ${rosterCards(campaign.roster)}
  <div class="row">${picks.map((p, i) => `<div class="pick-card" data-pick="${i}">${p.figure || ""}<h4>${p.title}</h4><p>${p.desc}</p></div>`).join("")}</div></div>`;
}
export function helpSheet() {
  return `<div class="sheet"><h2>How to play</h2><p class="lede">Each round, units act in the turn-order strip (fastest first). On a hero's activation: move along blue tiles, then attack a red-hatched foe, use a skill, drink a potion, or Wait. Undo takes back a move before you act.</p>
  <div class="help-grid">
    <div>⚑ <b>Banner aura</b> — gold ring around Sera: allies +2 Atk/Def, foes −12 hit. Shown in every forecast.</div>
    <div>🔺 <b>Weapon triangle</b> — sword &gt; axe &gt; lance &gt; sword, ±3 damage. Magic pierces half Defence.</div>
    <div>⛰ <b>Terrain</b> — cliffs give high ground (+hit/damage, +1 bow range); forest/fort give cover; shrines heal and recharge.</div>
    <div>🗡 <b>Flanking &amp; backstab</b> — allies beside your target add damage; Fenn backstabs for crits. Bonded pairs hit harder side by side.</div>
    <div>✦ <b>Skills</b> — line, cross, diamond, cone and heal shapes on cooldowns. Green diamond = healing, never damage.</div>
    <div>◎ <b>Status</b> — Burn, Root, Shield, Haste, Mark and Rage tick each activation. Threat overlay (T) shows every tile foes can strike.</div>
    <div>↩ <b>Counterattacks</b> — defenders strike back if you are in their range. The forecast always tells you first.</div>
    <div>♛ <b>The Ashen King</b> — three phases: wrath at 66% HP summons gargoyles, Last Ember at 33% speeds his Crownfall.</div>
  </div>
  <div class="row" style="margin-top:16px"><button class="big primary" id="btn-close-help">Back to battle</button></div></div>`;
}
export function endSheet(win, campaign, stats, rounds) {
  const rows = [["Rounds fought", rounds], ["Foes defeated", stats.kills], ["Damage dealt", stats.damage],
    ["Critical hits", stats.crits], ["HP healed", stats.heals], ["Heroes fallen", stats.heroesFallen], ["Isles cleared", stats.mapsCleared + " / 6"]];
  return `<div class="sheet" style="width:760px;text-align:center"><h2>${win ? "🏆 The banners fly again!" : "🌑 The banner falls…"}</h2>
  <p class="lede">${win ? "The Ashen King is ash on the wind. Six isles, one dawn, every banner raised." : "The Ashen Court holds the isles — this time. Regroup, re-seed, and march again."}</p>
  <div class="help-grid" style="text-align:left">${rows.map(([k, v]) => `<div>${k}: <b>${v}</b></div>`).join("")}</div>
  ${rosterCards(campaign.roster)}
  <div class="row" style="justify-content:center"><button class="big primary" id="btn-again">▶ New campaign</button></div></div>`;
}
