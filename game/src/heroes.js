// The seven banner-knight classes. Weapon triangle: sword > axe > lance > sword.
export const HERO_CLASSES = {
  banneret: { label: "Banneret", weapon: "lance", hp: 34, atk: 13, def: 8, spd: 9, move: 5, range: [1, 1], crit: 5,
    palette: { cloak: "#0e7c86", trim: "#f2b01e", hair: "#5a3a1a", skin: "#f2c79b" },
    blurb: "Carries the war-banner. Allies in the gold aura hit harder; foes inside it falter.",
    skill: { name: "Banner Surge", cd: 3, shape: "ring", power: 0, desc: "Allies in aura: +4 Atk & Haste for 2 rounds" } },
  knight: { label: "Sky Knight", weapon: "sword", hp: 38, atk: 14, def: 10, spd: 7, move: 5, range: [1, 1], crit: 5,
    palette: { cloak: "#2b5ea7", trim: "#dfe9f5", hair: "#2c2c34", skin: "#e8b088" },
    blurb: "Plate and kite shield. Holds bridges and shrine steps against whole squads.",
    skill: { name: "Shield Cross", cd: 3, shape: "cross", power: 8, desc: "Cross slam: 8 dmg + Shield to self" } },
  archer: { label: "Gale Archer", weapon: "bow", hp: 26, atk: 14, def: 5, spd: 12, move: 5, range: [2, 3], crit: 15,
    palette: { cloak: "#2e8b57", trim: "#f5e6b8", hair: "#b85c1e", skin: "#f2c79b" },
    blurb: "Longbow from high ground. Deadly at range 3, fragile up close.",
    skill: { name: "Arrow Rain", cd: 3, shape: "diamond", power: 9, desc: "Diamond volley at range 2-4: 9 dmg" } },
  mage: { label: "Storm Mage", weapon: "magic", hp: 24, atk: 16, def: 4, spd: 9, move: 4, range: [1, 2], crit: 10,
    palette: { cloak: "#6a3fb5", trim: "#ffd34d", hair: "#e8e4f5", skin: "#d9a06b" },
    blurb: "Calls skyfire. Ignores half of enemy Defence, sets foes Burning.",
    skill: { name: "Skyfire Line", cd: 3, shape: "line", power: 11, desc: "Line of lightning: 11 dmg + Burn" } },
  cleric: { label: "Dawn Cleric", weapon: "magic", hp: 27, atk: 11, def: 6, spd: 10, move: 5, range: [1, 2], crit: 5,
    palette: { cloak: "#f5efe0", trim: "#e8a91c", hair: "#e8c84a", skin: "#8a5a3a" },
    blurb: "Mends the line with dawn light. Her heal blooms in a green diamond.",
    skill: { name: "Dawn Bloom", cd: 2, shape: "heal", power: 14, desc: "Heal diamond: +14 HP to allies" } },
  lancer: { label: "Pike Lancer", weapon: "lance", hp: 32, atk: 15, def: 7, spd: 10, move: 6, range: [1, 1], crit: 10,
    palette: { cloak: "#c2512f", trim: "#ffe2a0", hair: "#1e1e26", skin: "#c98a5a" },
    blurb: "Fastest feet on the isles. Charges down lanes and pins marked prey.",
    skill: { name: "Skewer Charge", cd: 2, shape: "line", power: 10, desc: "Piercing line: 10 dmg + Mark" } },
  rogue: { label: "Mist Rogue", weapon: "sword", hp: 27, atk: 15, def: 5, spd: 15, move: 6, range: [1, 1], crit: 25,
    palette: { cloak: "#37424e", trim: "#7fd4e8", hair: "#101418", skin: "#e8b088" },
    blurb: "First in the turn order, last thing foes see. Backstabs crit hard.",
    skill: { name: "Mist Fan", cd: 3, shape: "cone", power: 9, desc: "Fan of knives: 9 dmg + Root" } },
};
export const HERO_ROSTER_START = [
  { cls: "banneret", name: "Sera", level: 3 }, { cls: "knight", name: "Bram", level: 3 },
  { cls: "archer", name: "Wren", level: 3 }, { cls: "mage", name: "Ilya", level: 2 },
  { cls: "cleric", name: "Noor", level: 3 }, { cls: "rogue", name: "Fenn", level: 2 },
];
export const RECRUIT_POOL = [
  { cls: "lancer", name: "Tova", level: 3 }, { cls: "archer", name: "Pell", level: 3 },
  { cls: "mage", name: "Sable", level: 3 }, { cls: "knight", name: "Odric", level: 3 },
  { cls: "rogue", name: "Mira", level: 3 }, { cls: "cleric", name: "Juno", level: 3 },
];
export const TRIANGLE = { sword: "axe", axe: "lance", lance: "sword" };
export function triangleBonus(attWeapon, defWeapon) {
  if (TRIANGLE[attWeapon] === defWeapon) return 3;
  if (TRIANGLE[defWeapon] === attWeapon) return -3;
  return 0;
}
