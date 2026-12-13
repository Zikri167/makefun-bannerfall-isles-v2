// Enemy AI: healers mend, elites hunt the banner, everyone else moves to
// strike the weakest reachable hero, preferring cover and high ground.
import { reachable, shapeTiles, inRange, unitAt } from "./grid.js";
import { forecast, inAura } from "./combat.js";
import { TERRAIN, tileAt } from "./maps.js";
import { dist } from "./rng.js";

export function planActivation(state, foe) {
  const heroes = state.units.filter((u) => u.side === "hero" && u.hp > 0);
  if (!heroes.length) return { type: "wait" };
  const budget = foe.status.root ? 0 : foe.move + (foe.status.haste ? 2 : 0);
  const spots = [...reachable(state.map, state.units, foe, budget).values()];
  // Healers first: mend the most wounded ally in skill reach.
  if (foe.skill.shape === "heal" && foe.cd <= 0) {
    const wounded = state.units.filter((u) => u.side === "foe" && u.hp > 0 && u.hp < u.maxhp - 4)
      .sort((a, b) => a.hp / a.maxhp - b.hp / b.maxhp)[0];
    if (wounded) {
      const spot = spots.filter((s) => Math.abs(s.x - wounded.x) + Math.abs(s.y - wounded.y) <= 3)
        .sort((a, b) => dist(a, wounded) - dist(b, wounded))[0];
      if (spot) return { type: "skill", spot, target: wounded };
    }
  }
  // Skill when it can catch two or more heroes (or the banneret).
  if (foe.cd <= 0 && ["diamond", "cross", "cone", "line"].includes(foe.skill.shape)) {
    let bestSkill = null;
    for (const spot of spots) {
      for (const hero of heroes) {
        const d = Math.abs(spot.x - hero.x) + Math.abs(spot.y - hero.y);
        if (d < 1 || d > 4) continue;
        const dir = Math.abs(hero.x - spot.x) >= Math.abs(hero.y - spot.y)
          ? { x: Math.sign(hero.x - spot.x) || 1, y: 0 } : { x: 0, y: Math.sign(hero.y - spot.y) || 1 };
        const tiles = shapeTiles(foe.skill.shape, hero.x, hero.y, dir);
        const caught = heroes.filter((h) => tiles.some((t) => t.x === h.x && t.y === h.y));
        const score = caught.length * 30 + caught.reduce((s, h) => s + (h.maxhp - h.hp), 0) * 0.2;
        if (caught.length >= 2 && (!bestSkill || score > bestSkill.score))
          bestSkill = { type: "skill", spot, target: hero, score };
      }
    }
    if (bestSkill) return bestSkill;
  }
  // Best attack: expected damage, kill bonus, weakest-target and banner bias.
  let best = null;
  for (const spot of spots) {
    const ghost = { ...foe, x: spot.x, y: spot.y };
    for (const hero of heroes) {
      if (!inRange(state.map, ghost, hero, spot.x, spot.y)) continue;
      const fc = forecast(state, ghost, hero, { noCounter: false });
      let score = fc.dmg * fc.hit / 100 + (fc.kills ? 60 : 0) + (hero.maxhp - hero.hp) * 0.35;
      if (foe.cls === "bannerbane" && hero.cls === "banneret") score += 25;
      if (hero.cls === "cleric") score += 8;
      score += TERRAIN[tileAt(state.map, spot.x, spot.y)].cover * 0.08;
      if (inAura(state, ghost)) score -= 6; // avoid standing in the banner aura
      if (fc.counter) score -= fc.counter.dmg * 0.45;
      if (!best || score > best.score) best = { type: "attack", spot, target: hero, score };
    }
  }
  if (best) return best;
  // Otherwise advance toward the nearest hero, ending on safe ground.
  const target = heroes.sort((a, b) => dist(foe, a) - dist(foe, b))[0];
  const spot = spots.sort((a, b) =>
    (dist(a, target) - TERRAIN[tileAt(state.map, a.x, a.y)].cover * 0.02) -
    (dist(b, target) - TERRAIN[tileAt(state.map, b.x, b.y)].cover * 0.02))[0];
  return { type: "move", spot, target };
}
export { unitAt };
