// Bannerfall Isles controller: activations, input, animation, campaign flow.
import { freshCampaign, startBattle, makeUnit, saveCampaign, loadCampaign, clearSave } from "./state.js";
import { reachable, rangeTiles, shapeTiles, threatTiles, unitAt, inRange, effectiveRange } from "./grid.js";
import { resolveAttack, tickStatus, gainXp, inAura } from "./combat.js";
import { planActivation } from "./ai.js";
import { buildOrder } from "./scheduler.js";
import { renderBoard, renderTurnStrip, renderUnitCard, renderForecast, renderTerrain, renderLog, miniFigure, TW, TH, OX, OY } from "./render.js";
import { titleSheet, campaignSheet, helpSheet, endSheet } from "./screens.js";
import { sfx, toggleMute, isMuted } from "./audio.js";
import { RECRUIT_POOL } from "./heroes.js";
import { MAPS } from "./maps.js";
import { key, dist } from "./rng.js";
import { stageShot } from "./staging.js";

const $ = (id) => document.getElementById(id);
let campaign = null, state = null, shotMode = false;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms / (state?.speed || 1)));
const active = () => state.order[state.turnIndex];
const SKILL_STATUS = { mage: "burn", lancer: "mark", rogue: "root", pyrepriest: "burn", pikewraith: "root", hexbow: "mark", miststalker: "root", ashblade: "burn" };

function log(html, side = "hero") { state.log.push({ html, side }); }
function float(unit, text, cls = "dmg", big = false, dx = 0) {
  const f = { x: unit.x, y: unit.y, text, cls, big, dx };
  state.floats.push(f);
  if (!shotMode) setTimeout(() => { state.floats = state.floats.filter((v) => v !== f); render(); }, 1500 / state.speed);
}
function banner(text, ms = 1300) {
  const el = $("board-banner"); el.textContent = text; el.hidden = false;
  if (!shotMode) setTimeout(() => { el.hidden = true; }, ms / state.speed);
}
function render() {
  if (!state) return;
  $("board").innerHTML = renderBoard(state);
  $("turnstrip").innerHTML = renderTurnStrip(state);
  $("unit-card").innerHTML = renderUnitCard(state);
  $("forecast").innerHTML = renderForecast(state);
  $("terrain-card").innerHTML = renderTerrain(state);
  $("log").innerHTML = renderLog(state);
  $("objective-text").textContent = state.map.objective;
  $("objective-sub").textContent = `· ${state.map.name}`;
  $("btn-threat").classList.toggle("on", state.threatOn);
  $("btn-speed").textContent = state.speed + "×";
  $("btn-mute").textContent = isMuted() ? "♪ Off" : "♪ On";
  const sk = $("btn-skill"), po = $("btn-potion");
  if (sk) sk.onclick = armSkill;
  if (po) po.onclick = usePotion;
}
function refreshRanges() {
  const u = active();
  state.moveTiles = new Map(); state.attackTiles = new Map(); state.path = [];
  if (!u || u.side !== "hero" || state.busy) return;
  if (!state.moved && !u.status.root)
    state.moveTiles = reachable(state.map, state.units, u, u.move + (u.status.haste ? 2 : 0));
  const from = state.hover && state.moveTiles.has(key(state.hover.x, state.hover.y)) ? state.hover : u;
  if (state.mode === "move")
    for (const t of rangeTiles(from.x, from.y, effectiveRange(state.map, u, from.x, from.y)))
      state.attackTiles.set(key(t.x, t.y), t);
  if (state.hover && state.moveTiles.has(key(state.hover.x, state.hover.y)))
    state.path = state.moveTiles.get(key(state.hover.x, state.hover.y)).path;
  if (state.threatOn) state.threatTiles = threatTiles(state.map, state.units);
}
function select(unit) { state.selected = unit; refreshRanges(); render(); }
async function animateMove(unit, path) {
  for (const step of path.slice(1)) {
    unit.x = step.x; unit.y = step.y; sfx.step(); render();
    await sleep(150);
  }
}
async function showEvents(events) {
  for (const e of events) {
    if (e.type === "heal") { float(e.unit, e.text, "heal", true); sfx.heal(); }
    else if (e.type === "miss") { float(e.unit, e.text, "miss"); sfx.miss(); }
    else if (e.type === "crit") { float(e.unit, e.text, "dmg", true); sfx.crit(); }
    else if (e.type === "status") float(e.unit, e.text, "gold", false, 26);
    else { float(e.unit, e.text, e.type === "burn" ? "gold" : "dmg"); sfx.hit(); }
    render(); await sleep(340);
  }
}
function checkBossPhase() {
  const boss = state.units.find((u) => u.boss);
  if (!boss || boss.hp <= 0) return;
  const frac = boss.hp / boss.maxhp;
  const phase = frac <= 0.33 ? 2 : frac <= 0.66 ? 1 : 0;
  if (phase > state.bossPhase) {
    state.bossPhase = phase;
    boss.status.rage = 3;
    if (phase === 1) {
      for (const [x, y] of [[2, 0], [9, 0]])
        if (!unitAt(state.units, x, y)) state.units.push(makeUnit("foe", "gargoyle", null, x, y, 5, 1.1));
      banner("♛ Phase II — Ashen Wrath! Gargoyles descend!");
    } else { boss.move += 2; boss.cd = 0; banner("♛ Phase III — Last Ember!"); }
    sfx.banner(); log(`<b>The Ashen King</b> enters a new phase!`, "foe");
  }
}
function battleOver() {
  const heroes = state.units.filter((u) => u.side === "hero" && u.hp > 0);
  const foes = state.units.filter((u) => u.side === "foe" && u.hp > 0);
  const boss = state.units.find((u) => u.boss);
  if (!heroes.length) return "lose";
  if (boss && boss.hp <= 0) return "win";
  if (!foes.length) return "win";
  return null;
}
async function finishBattle(result) {
  state.phase = "done"; state.busy = true;
  campaign.stats = { ...state.stats, rounds: campaign.stats.rounds + state.round };
  campaign.potions = state.potions;
  // Sync surviving heroes back to the roster (permadeath removes the fallen).
  for (const u of state.units.filter((v) => v.side === "hero")) {
    const r = campaign.roster.find((h) => h.name === u.name);
    if (!r) continue;
    if (u.hp <= 0 && campaign.permadeath) campaign.roster = campaign.roster.filter((h) => h !== r);
    else { r.level = u.level; r.xp = u.xp; }
  }
  if (result === "win") {
    campaign.stats.mapsCleared++;
    let secondary = false;
    const id = state.map.id;
    if (id === "landing") secondary = state.shrineVisited;
    if (id === "bridge") secondary = state.stats.heroesFallen === campaign.stats.heroesFallen;
    if (id === "pinewood") secondary = !state.units.some((u) => u.cls === "bannerbane" && u.hp > 0);
    if (id === "shrine") secondary = state.secondaryDone;
    if (id === "stormsteps") secondary = state.round <= 8;
    if (id === "throne") secondary = state.kingAuraKill;
    if (secondary) { campaign.potions += 2; log(`★ Secondary objective complete: +2 potions!`); }
    sfx.victory(); banner("🏆 Isle cleared!", 1600); render();
    await sleep(1500);
    if (campaign.mapIndex >= MAPS.length - 1) { campaign.finished = true; clearSave(); showEnd(true); return; }
    campaign.mapIndex++;
    for (const h of campaign.roster) h.xp += 35;
    saveCampaign(campaign);
    showIntermission(secondary);
  } else {
    sfx.defeat(); banner("🌑 The banner falls…", 1600); render();
    await sleep(1500); clearSave(); showEnd(false);
  }
}
function showEnd(win) {
  $("overlay").innerHTML = endSheet(win, campaign, campaign.stats, campaign.stats.rounds);
  $("overlay").hidden = false;
  $("btn-again").onclick = () => showTitle();
}
function showIntermission(secondary) {
  const pool = RECRUIT_POOL.filter((r) => !campaign.roster.some((h) => h.name === r.name));
  const a = pool[campaign.mapIndex % pool.length], b = pool[(campaign.mapIndex + 2) % pool.length];
  const mkPick = (r) => ({
    title: `Recruit ${r.name}`,
    desc: `${r.cls} · Lv ${r.level}. Joins the banner company for the next isle.`,
    figure: miniFigure(makeUnit("hero", r.cls, r.name, 0, 0, r.level), 64),
    apply: () => { campaign.roster.push({ ...r, xp: 0, bonus: { hp: 0, atk: 0, def: 0, spd: 0 } }); },
  });
  const picks = [mkPick(a), mkPick(b), {
    title: "Drill & Supplies", figure: `<div style="font-size:64px;line-height:64px;font-size:44px">⚔🧪</div>`,
    desc: "Whole company +1 Atk and +2 potions instead of a recruit.",
    apply: () => { for (const h of campaign.roster) h.bonus.atk += 1; campaign.potions += 2; },
  }];
  $("overlay").innerHTML = campaignSheet(campaign, picks,
    `Isle cleared! Next: ${MAPS[campaign.mapIndex].name}`,
    `${secondary ? "★ Secondary objective complete (+2 potions). " : ""}The company levels up (+35 XP). Choose one boon, then march on: ${MAPS[campaign.mapIndex].objective}.`);
  $("overlay").hidden = false;
  document.querySelectorAll("[data-pick]").forEach((el) => {
    el.onclick = () => { picks[Number(el.dataset.pick)].apply(); saveCampaign(campaign); $("overlay").hidden = true; beginBattle(); };
  });
}

async function endActivation() {
  state.mode = "move"; state.skillTiles = []; state.forecastTarget = null; state.moved = false; state.undoStack = null;
  const over = battleOver();
  if (over) { await finishBattle(over); return; }
  state.turnIndex++;
  await nextActivation();
}
async function nextActivation() {
  while (state.turnIndex < state.order.length && active().hp <= 0) state.turnIndex++;
  if (state.turnIndex >= state.order.length) { await beginRound(); return; }
  const u = active();
  state.selected = u; state.moved = false; state.mode = "move"; state.skillTiles = [];
  if (u.cd > 0) u.cd--;
  const events = tickStatus(state, u);
  if (events.length) await showEvents(events);
  if (u.hp <= 0) { log(`<b>${u.name}</b> falls to burning!`, u.side); await endActivation(); return; }
  refreshRanges(); render();
  if (u.side === "foe") { state.busy = true; render(); await sleep(420); await runAi(u); }
  else { state.busy = false; sfx.select(); refreshRanges(); render(); }
}
async function beginRound() {
  state.round++; state.turnIndex = 0;
  for (const wave of state.map.reinforcements.filter((w) => w.round === state.round)) {
    for (const [cls, x, y] of wave.units)
      if (!unitAt(state.units, x, y)) state.units.push(makeUnit("foe", cls, null, x, y, 1 + campaign.mapIndex, 1));
    banner("⚠ Enemy reinforcements arrive!"); log(`<b>Reinforcements</b> join the Ashen Court!`, "foe"); sfx.banner();
  }
  const shrines = state.units.filter((u) => u.side === "hero" && u.hp > 0 && state.map.rows[u.y][u.x] === "S");
  if (shrines.length >= 2) state.secondaryDone = true;
  state.order = buildOrder(state);
  banner(`Round ${state.round}`, 800);
  log(`— Round ${state.round} —`);
  render(); await sleep(500);
  await nextActivation();
}
async function runAi(foe) {
  const plan = planActivation(state, foe);
  if (plan.spot && (plan.spot.x !== foe.x || plan.spot.y !== foe.y))
    await animateMove(foe, plan.spot.path);
  state.selected = foe; render();
  if (plan.type === "attack" && plan.target.hp > 0) {
    log(`<b>${foe.name}</b> attacks <b>${plan.target.name}</b>!`, "foe");
    await showEvents(resolveAttack(state, foe, plan.target));
  } else if (plan.type === "skill") {
    await castSkill(foe, plan.target.x, plan.target.y);
  } else log(`<b>${foe.name}</b> advances.`, "foe");
  checkBossPhase(); render(); await sleep(300);
  state.busy = false;
  await endActivation();
}
function skillFootprint(caster, tx, ty) {
  const shape = caster.skill.shape;
  if (shape === "ring" || shape === "cross") return shapeTiles(shape, caster.x, caster.y);
  if (shape === "line" || shape === "cone") {
    const dir = Math.abs(tx - caster.x) >= Math.abs(ty - caster.y)
      ? { x: Math.sign(tx - caster.x) || 1, y: 0 } : { x: 0, y: Math.sign(ty - caster.y) || 1 };
    return shapeTiles(shape, caster.x + dir.x, caster.y + dir.y, dir);
  }
  return shapeTiles(shape, tx, ty);
}
async function castSkill(caster, tx, ty) {
  const tiles = skillFootprint(caster, tx, ty);
  caster.cd = caster.skill.cd;
  sfx.skill();
  log(`<b>${caster.name}</b> unleashes <b>${caster.skill.name}</b>!`, caster.side);
  if (caster.skill.shape === "heal") {
    for (const u of state.units.filter((v) => v.side === caster.side && v.hp > 0 && tiles.some((t) => t.x === v.x && t.y === v.y))) {
      const healed = Math.min(caster.skill.power, u.maxhp - u.hp);
      u.hp += healed;
      if (caster.side === "hero") state.stats.heals += healed;
      float(u, "+" + healed + " HP", "heal", true);
    }
    sfx.heal(); render(); await sleep(700);
  } else if (caster.skill.shape === "ring") {
    for (const u of state.units.filter((v) => v.side === "hero" && v.hp > 0 && tiles.some((t) => t.x === v.x && t.y === v.y))) {
      u.status.rage = 4; u.status.haste = 2; float(u, "⚑ +4 ATK", "gold", true);
    }
    sfx.banner(); render(); await sleep(700);
  } else {
    const targets = state.units.filter((v) => v.side !== caster.side && v.hp > 0 && tiles.some((t) => t.x === v.x && t.y === v.y));
    for (const t of targets) {
      const events = resolveAttack(state, caster, t, { power: caster.skill.power, noCounter: true, status: SKILL_STATUS[caster.cls] });
      if (t.boss && t.hp <= 0 && inAura(state, t)) state.kingAuraKill = true;
      await showEvents(events);
    }
    if (!targets.length) float(caster, "WHIFF", "miss");
  }
  checkBossPhase(); render();
}
function armSkill() {
  const u = active();
  if (!u || u.side !== "hero" || u.cd > 0 || state.busy) return;
  if (u.skill.shape === "ring" || u.skill.shape === "cross") {
    state.skillTiles = skillFootprint(u, u.x, u.y); state.mode = "skill"; render();
    return;
  }
  state.mode = state.mode === "skill" ? "move" : "skill";
  state.skillTiles = []; refreshRanges(); render();
}
async function usePotion() {
  const u = active();
  if (!u || u.side !== "hero" || state.potions <= 0 || state.busy) return;
  const target = [u, ...state.units.filter((v) => v.side === "hero" && v.hp > 0 && dist(v, u) <= 1)]
    .filter((v) => v.hp < v.maxhp).sort((a, b) => a.hp / a.maxhp - b.hp / b.maxhp)[0] || u;
  state.potions--;
  const healed = Math.min(16, target.maxhp - target.hp);
  target.hp += healed; state.stats.heals += healed;
  float(target, "+" + healed + " HP 🧪", "heal", true); sfx.heal();
  log(`<b>${u.name}</b> uses a potion on <b>${target.name}</b> (+${healed}).`);
  render(); await sleep(550);
  await endActivation();
}
async function heroAttack(att, def) {
  state.busy = true; render();
  log(`<b>${att.name}</b> attacks <b>${def.name}</b>!`);
  const events = resolveAttack(state, att, def);
  if (def.boss && def.hp <= 0 && inAura(state, def)) state.kingAuraKill = true;
  await showEvents(events);
  checkBossPhase(); state.busy = false;
  await endActivation();
}
async function handleTile(x, y) {
  if (!state || state.busy || state.phase !== "battle") return;
  const u = active();
  if (!u || u.side !== "hero") return;
  const clicked = unitAt(state.units, x, y);
  if (state.mode === "skill") {
    const shape = u.skill.shape;
    const valid = shape === "ring" || shape === "cross" || dist(u, { x, y }) <= (shape === "heal" ? 3 : 4);
    if (!valid) { banner("Out of skill range", 700); return; }
    state.busy = true; state.skillTiles = skillFootprint(u, x, y); render(); await sleep(380);
    state.skillTiles = [];
    await castSkill(u, x, y);
    state.busy = false; await endActivation(); return;
  }
  if (clicked && clicked.side === "foe" && inRange(state.map, u, clicked)) { await heroAttack(u, clicked); return; }
  if (clicked && clicked.side === "hero") { select(clicked); return; }
  const node = state.moveTiles.get(key(x, y));
  if (node && !state.moved) {
    state.undoStack = { x: u.x, y: u.y };
    state.busy = true; await animateMove(u, node.path); state.busy = false;
    state.moved = true;
    if (state.map.rows[u.y][u.x] === "S") state.shrineVisited = true;
    refreshRanges(); render(); return;
  }
  if (clicked) select(clicked);
}
function updateHover(x, y) {
  if (!state || shotMode) return;
  state.hover = { x, y }; state.cursor = { x, y };
  const u = active();
  const hovered = unitAt(state.units, x, y);
  state.forecastTarget = null;
  if (u && u.side === "hero" && hovered && hovered !== u) {
    if (state.mode === "skill" && u.skill.shape === "heal" && hovered.side === "hero") state.forecastTarget = hovered;
    else if (hovered.side === "foe" && (inRange(state.map, u, hovered) || state.mode === "skill")) state.forecastTarget = hovered;
    state.selected = u;
  }
  if (state.mode === "skill" && u && u.side === "hero") {
    state.skillTiles = skillFootprint(u, x, y);
    state.skillCenter = { x, y };
  }
  refreshRanges(); render();
}
function boardTileFromEvent(ev) {
  const rect = $("board").getBoundingClientRect();
  const px = (ev.clientX - rect.left) * 888 / rect.width;
  const py = (ev.clientY - rect.top) * 586 / rect.height;
  const x = Math.floor((px - OX) / TW), y = Math.floor((py - OY) / TH);
  return x >= 0 && x < 12 && y >= 0 && y < 8 ? { x, y } : null;
}
function beginBattle() {
  state = startBattle(campaign);
  state.threatTiles = new Map();
  log(`<b>${state.map.name}</b> — ${state.map.objective}.`);
  log(`★ Secondary: ${state.map.secondary}.`);
  banner(state.map.name, 1400);
  state.order = buildOrder(state); state.turnIndex = 0; state.round = 1;
  render();
  nextActivation();
}
function showTitle() {
  const saved = loadCampaign();
  $("overlay").innerHTML = titleSheet(saved && !saved.finished ? saved : null);
  $("overlay").hidden = false;
  $("btn-start").onclick = () => {
    campaign = freshCampaign($("opt-seed").value || "bannerfall-7", $("opt-diff").value, $("opt-perma").checked);
    saveCampaign(campaign); $("overlay").hidden = true; beginBattle();
  };
  const cont = $("btn-continue");
  if (cont) cont.onclick = () => { campaign = saved; $("overlay").hidden = true; beginBattle(); };
  $("btn-help2").onclick = () => { $("overlay").innerHTML = helpSheet(); $("btn-close-help").onclick = showTitle; };
}
function wire() {
  $("board").addEventListener("mousemove", (ev) => { const t = boardTileFromEvent(ev); if (t) updateHover(t.x, t.y); });
  $("board").addEventListener("click", (ev) => { const t = boardTileFromEvent(ev); if (t) handleTile(t.x, t.y); });
  $("btn-end").onclick = async () => {
    const u = active();
    if (!u || u.side !== "hero" || state.busy) return;
    log(`<b>${u.name}</b> waits.`);
    await endActivation();
  };
  $("btn-threat").onclick = () => { state.threatOn = !state.threatOn; refreshRanges(); render(); };
  $("btn-undo").onclick = () => {
    const u = active();
    if (!u || !state.undoStack || state.busy) return;
    u.x = state.undoStack.x; u.y = state.undoStack.y;
    state.undoStack = null; state.moved = false; refreshRanges(); render();
  };
  $("btn-speed").onclick = () => { state.speed = state.speed >= 4 ? 1 : state.speed * 2; render(); };
  $("btn-mute").onclick = () => { toggleMute(); render(); };
  $("btn-help").onclick = () => {
    $("overlay").innerHTML = helpSheet(); $("overlay").hidden = false;
    $("btn-close-help").onclick = () => { $("overlay").hidden = true; };
  };
  window.addEventListener("keydown", (ev) => {
    if (!state) return;
    const k = ev.key.toLowerCase();
    const moves = { arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1], arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] };
    if (moves[k]) {
      ev.preventDefault();
      const [dx, dy] = moves[k];
      updateHover(Math.max(0, Math.min(11, state.cursor.x + dx)), Math.max(0, Math.min(7, state.cursor.y + dy)));
    } else if (k === "enter") handleTile(state.cursor.x, state.cursor.y);
    else if (k === " ") { ev.preventDefault(); $("btn-end").click(); }
    else if (k === "tab") {
      ev.preventDefault();
      const heroes = state.units.filter((u) => u.side === "hero" && u.hp > 0);
      const i = heroes.indexOf(state.selected);
      select(heroes[(i + 1) % heroes.length]);
    } else if (k === "1") armSkill();
    else if (k === "t") $("btn-threat").click();
    else if (k === "u") $("btn-undo").click();
    else if (k === "m") $("btn-mute").click();
    else if (k === "h") $("btn-help").click();
    else if (k === "escape") { state.mode = "move"; state.skillTiles = []; $("overlay").hidden = true; refreshRanges(); render(); }
  });
}
wire();
const shot = new URLSearchParams(location.search).get("shot");
if (shot) {
  shotMode = true;
  const staged = stageShot(Number(shot));
  campaign = staged.campaign; state = staged.state;
  if (staged.overlay) { $("overlay").innerHTML = staged.overlay; $("overlay").hidden = false; }
  render();
} else {
  campaign = freshCampaign("bannerfall-7", "normal", false);
  state = startBattle(campaign); state.threatTiles = new Map();
  state.order = buildOrder(state);
  render(); showTitle();
}
