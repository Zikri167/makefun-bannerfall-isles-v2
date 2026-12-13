// Campaign state, unit factory, difficulty scaling and local save.
import { HERO_CLASSES, HERO_ROSTER_START } from "./heroes.js";
import { FOE_TYPES } from "./foes.js";
import { MAPS } from "./maps.js";
import { makeRng } from "./rng.js";

let nextId = 1;
export function makeUnit(side, cls, name, x, y, level = 1, scale = 1) {
  const base = side === "hero" ? HERO_CLASSES[cls] : FOE_TYPES[cls];
  const lv = level - 1;
  const hp = base.boss ? base.hp + lv * 4 : Math.round((base.hp + lv * (side === "foe" ? 1 : 3)) * (side === "foe" ? scale : 1));
  return {
    id: nextId++, side, cls, name: name || base.label, label: base.label, x, y,
    level, xp: 0, maxhp: hp, hp,
    atk: side === "foe" ? base.atk - 1 + Math.floor(lv / 2) : base.atk + 1 + lv,
    def: base.def + Math.floor(lv / (side === "foe" ? 3 : 2)), spd: base.spd, move: base.move,
    range: [...base.range], weapon: base.weapon, crit: base.crit,
    palette: base.palette, skill: base.skill, cd: 0, status: {},
    flying: !!base.flying, elite: !!base.elite, boss: !!base.boss, bond: null, counted: false,
  };
}
export function freshCampaign(seed, difficulty, permadeath) {
  return {
    seed, difficulty, permadeath, mapIndex: 0, potions: 3,
    roster: HERO_ROSTER_START.map((h) => ({ ...h, xp: 0, bonus: { hp: 0, atk: 0, def: 0, spd: 0 } })),
    stats: { damage: 0, kills: 0, crits: 0, heals: 0, rounds: 0, heroesFallen: 0, mapsCleared: 0 },
    recruited: [], finished: false,
  };
}
export function difficultyScale(difficulty, mapIndex) {
  const base = { story: 0.82, normal: 1, hard: 1.18 }[difficulty] ?? 1;
  return base * (1 + mapIndex * 0.04);
}
export function startBattle(campaign) {
  const map = MAPS[campaign.mapIndex];
  const rng = makeRng(campaign.seed + ":" + map.id);
  const units = [];
  const bonds = { Sera: "Bram", Bram: "Sera", Wren: "Fenn", Fenn: "Wren", Ilya: "Noor", Noor: "Ilya" };
  campaign.roster.slice(0, 7).forEach((h, i) => {
    let [x, y] = map.heroes[i % map.heroes.length];
    if (i >= map.heroes.length) { // recruited seventh hero deploys beside the banner
      const free = [[x, y + 1], [x + 1, y], [x, y - 1], [x - 1, y]]
        .find(([fx, fy]) => fx >= 0 && fy >= 0 && fy < 8 && !units.some((u) => u.x === fx && u.y === fy));
      if (free) [x, y] = free;
    }
    const u = makeUnit("hero", h.cls, h.name, x, y, h.level);
    u.xp = h.xp || 0;
    u.maxhp += h.bonus.hp; u.hp = u.maxhp; u.atk += h.bonus.atk; u.def += h.bonus.def; u.spd += h.bonus.spd;
    u.bond = bonds[h.name] || null;
    units.push(u);
  });
  const scale = difficultyScale(campaign.difficulty, campaign.mapIndex);
  for (const [cls, x, y] of map.foes)
    units.push(makeUnit("foe", cls, null, x, y, 1 + campaign.mapIndex, scale));
  return {
    campaign, map, units, rng, round: 1, order: [], turnIndex: 0,
    phase: "battle", selected: null, hover: null, mode: "move",
    moveTiles: new Map(), attackTiles: new Map(), skillTiles: [], path: [],
    threatOn: false, floats: [], log: [], potions: campaign.potions,
    stats: { ...campaign.stats }, undoStack: null, bossPhase: 0,
    secondaryDone: false, shrineVisited: false, speed: 1, busy: false,
    forecastTarget: null, cursor: { x: 1, y: 3 },
  };
}
const SAVE_KEY = "bannerfall-isles-save-v2";
export function saveCampaign(campaign) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(campaign)); } catch { /* storage optional */ }
}
export function loadCampaign() {
  try { const raw = localStorage.getItem(SAVE_KEY); return raw ? JSON.parse(raw) : null; } catch { return null; }
}
export function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ } }
