// Combat forecast and resolution: triangle, aura, elevation, cover,
// flanking, backstab, support bonds, marks, shields and counterattacks.
import { TERRAIN, tileAt } from "./maps.js";
import { triangleBonus } from "./heroes.js";
import { alliesAdjacent, inRange } from "./grid.js";
import { clamp, dist } from "./rng.js";

export function inAura(state, unit) {
  const b = state.units.find((u) => u.side === "hero" && u.cls === "banneret" && u.hp > 0);
  return !!b && dist(b, unit) <= 2;
}
export function forecast(state, att, def, opts = {}) {
  const map = state.map;
  const notes = [];
  let atk = att.atk + (opts.power ?? 0);
  const tri = triangleBonus(att.weapon, def.weapon);
  if (tri) { atk += tri; notes.push(tri > 0 ? "Weapon advantage +3" : "Weapon disadvantage −3"); }
  if (att.side === "hero" && inAura(state, att)) { atk += 2; notes.push("Banner aura +2 Atk"); }
  if (att.status.rage) { atk += att.status.rage; notes.push("Rage +" + att.status.rage); }
  const flankers = alliesAdjacent(state.units, def).filter((u) => u.side === att.side && u !== att).length;
  if (flankers) { atk += flankers * 2; notes.push("Flanking +" + flankers * 2); }
  const backstab = att.cls === "rogue" && flankers > 0;
  if (backstab) { atk += 4; notes.push("Backstab +4"); }
  const bond = alliesAdjacent(state.units, att).some((u) => u.bond === att.name || att.bond === u.name);
  if (bond) { atk += 2; notes.push("Support bond +2"); }
  if (def.status.mark) { atk += 3; notes.push("Marked target +3"); }
  const attElev = TERRAIN[tileAt(map, att.x, att.y)].elev;
  const defElev = TERRAIN[tileAt(map, def.x, def.y)].elev;
  if (attElev > defElev) { atk += 2; notes.push("High ground +2"); }
  let defStat = def.def;
  if (def.side === "hero" && inAura(state, def)) { defStat += 2; notes.push("Aura guard +2 Def"); }
  if (tileAt(map, def.x, def.y) === "+") { defStat += 3; notes.push("Fort +3 Def"); }
  if (def.status.shield) { defStat += 4; notes.push("Shield +4 Def"); }
  if (att.weapon === "magic") { defStat = Math.floor(defStat / 2); notes.push("Magic pierces half Defence"); }
  const dmg = Math.max(1, atk - defStat);
  let hit = 88 + (att.spd - def.spd) * 2;
  const cover = TERRAIN[tileAt(map, def.x, def.y)].cover;
  if (cover) { hit -= cover; notes.push("Cover −" + cover + " hit"); }
  if (attElev > defElev) hit += 15;
  if (att.side === "foe" && inAura(state, att)) { hit -= 12; notes.push("Banner aura −12 hit"); }
  if (att.status.haste) hit += 8;
  hit = clamp(hit, 35, 100);
  const crit = clamp(att.crit + (backstab ? 20 : 0) + (def.status.mark ? 10 : 0), 0, 80);
  let counter = null;
  if (!opts.noCounter && def.hp > dmg && inRange(map, def, att)) {
    const c = forecast(state, def, att, { noCounter: true });
    counter = { dmg: c.dmg, hit: c.hit, crit: c.crit };
  }
  return { dmg, hit, crit, notes, counter, kills: dmg >= def.hp };
}
export function applyDamage(state, target, amount, source) {
  const dealt = Math.min(amount, target.hp);
  target.hp -= dealt;
  state.stats.damage += source?.side === "hero" ? dealt : 0;
  if (target.hp <= 0 && !target.counted) {
    target.counted = true;
    if (target.side === "foe") { state.stats.kills++; if (source) gainXp(state, source, target.boss ? 60 : target.elite ? 30 : 18); }
    else state.stats.heroesFallen++;
  }
  return dealt;
}
export function gainXp(state, unit, xp) {
  if (unit.side !== "hero") return;
  unit.xp += xp;
  while (unit.xp >= 100) {
    unit.xp -= 100; unit.level++;
    unit.maxhp += 3; unit.hp = Math.min(unit.maxhp, unit.hp + 6);
    unit.atk += 1; if (unit.level % 2 === 0) unit.def += 1; else unit.spd += 1;
    state.log.push({ side: "hero", html: `<b>${unit.name}</b> reaches level ${unit.level}!` });
    state.floats.push({ x: unit.x, y: unit.y, text: "LEVEL UP!", cls: "gold", big: true });
  }
}
export function resolveAttack(state, att, def, opts = {}) {
  const fc = forecast(state, att, def, opts);
  const events = [];
  if (!state.rng.chance(fc.hit)) {
    events.push({ type: "miss", unit: def, text: "MISS" });
  } else {
    const crit = state.rng.chance(fc.crit);
    const dmg = crit ? Math.round(fc.dmg * 1.6) : fc.dmg;
    if (crit) state.stats.crits++;
    applyDamage(state, def, dmg, att);
    events.push({ type: crit ? "crit" : "hit", unit: def, text: (crit ? "CRIT " : "") + "−" + dmg, dmg });
    if (opts.status && def.hp > 0) { def.status[opts.status] = Math.max(def.status[opts.status] || 0, 2); events.push({ type: "status", unit: def, text: opts.status.toUpperCase() }); }
  }
  if (def.hp > 0 && fc.counter && !opts.noCounter) {
    const cfc = forecast(state, def, att, { noCounter: true });
    if (state.rng.chance(cfc.hit)) {
      const crit = state.rng.chance(cfc.crit);
      const dmg = crit ? Math.round(cfc.dmg * 1.6) : cfc.dmg;
      applyDamage(state, att, dmg, def);
      events.push({ type: "counter", unit: att, text: "↩ −" + dmg, dmg });
    } else events.push({ type: "miss", unit: att, text: "MISS" });
  }
  return events;
}
export function tickStatus(state, unit) {
  const events = [];
  if (unit.status.burn) { applyDamage(state, unit, 4, null); events.push({ type: "burn", unit, text: "🔥 −4" }); }
  for (const k of ["burn", "root", "shield", "haste", "mark", "rage"])
    if (unit.status[k]) { unit.status[k]--; if (!unit.status[k]) delete unit.status[k]; }
  if (tileAt(state.map, unit.x, unit.y) === "S" && unit.hp > 0) {
    const healed = Math.min(6, unit.maxhp - unit.hp);
    if (healed > 0) { unit.hp += healed; events.push({ type: "heal", unit, text: "+" + healed }); }
    unit.cd = Math.max(0, unit.cd - 1);
  }
  return events;
}
