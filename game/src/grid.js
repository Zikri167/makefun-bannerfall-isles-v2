// Grid maths: Dijkstra movement, attack ranges, skill shapes, threat overlay.
import { TERRAIN, tileAt } from "./maps.js";
import { key } from "./rng.js";
export const W = 12, H = 8;
export const inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
export const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export function unitAt(units, x, y) { return units.find((u) => u.hp > 0 && u.x === x && u.y === y) || null; }
export function moveCost(map, unit, x, y) {
  const t = tileAt(map, x, y);
  if (!t) return 99;
  if (unit.flying) return 1;
  return TERRAIN[t].cost;
}
// Returns Map key -> {x,y,cost,path:[{x,y}...]} for every tile the unit can end on.
export function reachable(map, units, unit, budget) {
  const start = { x: unit.x, y: unit.y, cost: 0, path: [{ x: unit.x, y: unit.y }] };
  const best = new Map([[key(unit.x, unit.y), start]]);
  const queue = [start];
  while (queue.length) {
    queue.sort((a, b) => a.cost - b.cost);
    const cur = queue.shift();
    if (best.get(key(cur.x, cur.y)).cost < cur.cost) continue;
    for (const [dx, dy] of DIRS) {
      const nx = cur.x + dx, ny = cur.y + dy;
      if (!inside(nx, ny)) continue;
      const occ = unitAt(units, nx, ny);
      if (occ && occ.side !== unit.side) continue; // cannot pass through foes
      const step = moveCost(map, unit, nx, ny);
      if (step >= 99) continue;
      const cost = cur.cost + step;
      if (cost > budget) continue;
      const k = key(nx, ny);
      if (!best.has(k) || best.get(k).cost > cost) {
        const node = { x: nx, y: ny, cost, path: [...cur.path, { x: nx, y: ny }] };
        best.set(k, node); queue.push(node);
      }
    }
  }
  for (const [k, node] of [...best]) {
    const occ = unitAt(units, node.x, node.y);
    if (occ && occ !== unit) best.delete(k); // may pass allies, not stop on anyone
  }
  return best;
}
export function rangeTiles(x, y, range) {
  const out = [];
  for (let ty = 0; ty < H; ty++) for (let tx = 0; tx < W; tx++) {
    const d = Math.abs(tx - x) + Math.abs(ty - y);
    if (d >= range[0] && d <= range[1]) out.push({ x: tx, y: ty });
  }
  return out;
}
export function attackTilesFrom(map, units, unit, budget) {
  const tiles = new Map();
  for (const node of reachable(map, units, unit, budget).values())
    for (const t of rangeTiles(node.x, node.y, effectiveRange(map, unit, node.x, node.y)))
      tiles.set(key(t.x, t.y), t);
  return tiles;
}
export function effectiveRange(map, unit, x = unit.x, y = unit.y) {
  const [lo, hi] = unit.range;
  const high = TERRAIN[tileAt(map, x, y)]?.elev > 0;
  return [lo, hi + (high && unit.weapon === "bow" ? 1 : 0)];
}
export function inRange(map, att, def, fromX = att.x, fromY = att.y) {
  const d = Math.abs(fromX - def.x) + Math.abs(fromY - def.y);
  const [lo, hi] = effectiveRange(map, att, fromX, fromY);
  return d >= lo && d <= hi;
}
// Skill footprints. dir matters for line/cone (unit vector from caster to target).
export function shapeTiles(shape, cx, cy, dir = { x: 1, y: 0 }) {
  const out = [];
  const add = (x, y) => { if (inside(x, y)) out.push({ x, y }); };
  if (shape === "single") add(cx, cy);
  else if (shape === "cross") { add(cx, cy); for (const [dx, dy] of DIRS) add(cx + dx, cy + dy); }
  else if (shape === "diamond" || shape === "heal") {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++)
      if (Math.abs(dx) + Math.abs(dy) <= 2) add(cx + dx, cy + dy);
  } else if (shape === "ring") {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++)
      if (Math.abs(dx) + Math.abs(dy) <= 2) add(cx + dx, cy + dy);
  } else if (shape === "line") {
    for (let i = 0; i < 4; i++) add(cx + dir.x * i, cy + dir.y * i);
  } else if (shape === "cone") {
    add(cx, cy); add(cx + dir.x, cy + dir.y);
    add(cx + dir.x - dir.y, cy + dir.y - dir.x); add(cx + dir.x + dir.y, cy + dir.y + dir.x);
    add(cx + dir.x * 2, cy + dir.y * 2);
  }
  return out;
}
export function threatTiles(map, units) {
  const tiles = new Map();
  for (const foe of units.filter((u) => u.side === "foe" && u.hp > 0))
    for (const t of attackTilesFrom(map, units, foe, foe.move).values()) tiles.set(key(t.x, t.y), t);
  return tiles;
}
export function auraTiles(bannerUnit) {
  if (!bannerUnit || bannerUnit.hp <= 0) return [];
  return shapeTiles("ring", bannerUnit.x, bannerUnit.y);
}
export function alliesAdjacent(units, unit) {
  return units.filter((u) => u.hp > 0 && u.side === unit.side && u !== unit &&
    Math.abs(u.x - unit.x) + Math.abs(u.y - unit.y) === 1);
}
