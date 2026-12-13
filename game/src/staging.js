// Deterministic screenshot staging: real battle states built through the
// same factories and grid maths as live play, frozen for the camera.
import { freshCampaign, startBattle, makeUnit } from "./state.js";
import { reachable, rangeTiles, shapeTiles, effectiveRange } from "./grid.js";
import { campaignSheet } from "./screens.js";
import { miniFigure } from "./render.js";
import { key } from "./rng.js";

function place(state, name, x, y, hpFrac = 1, status = {}) {
  const u = state.units.find((v) => v.name === name || v.cls === name);
  if (!u) return null;
  u.x = x; u.y = y; u.hp = Math.max(1, Math.round(u.maxhp * hpFrac)); u.status = status;
  return u;
}
function arrange(state, activeName, orderNames) {
  const byName = (n) => state.units.find((u) => u.name === n || u.cls === n);
  state.order = orderNames.map(byName).filter(Boolean);
  for (const u of state.units) if (!state.order.includes(u)) state.order.push(u);
  state.turnIndex = 0;
  state.selected = byName(activeName);
  state.threatTiles = new Map();
  state.moved = false; state.mode = "move"; state.skillTiles = []; state.path = [];
  state.attackTiles = new Map(); state.moveTiles = new Map();
  return state.selected;
}
export function stageShot(n) {
  if (n === 2) {
    const campaign = freshCampaign("bannerfall-7", "normal", false);
    campaign.mapIndex = 2; campaign.potions = 4;
    campaign.roster.push({ cls: "lancer", name: "Tova", level: 3, xp: 40, bonus: { hp: 0, atk: 0, def: 0, spd: 0 } });
    campaign.roster.forEach((h, i) => { h.level += i % 2; });
    const state = startBattle(campaign);
    arrange(state, "Sera", ["Sera", "Wren", "Fenn"]);
    const mk = (cls, name) => ({
      title: `Recruit ${name}`, desc: `Lv 3 ${cls}. Joins the banner company for the Pinewood Ambush.`,
      figure: miniFigure(makeUnit("hero", cls, name, 0, 0, 3), 64),
    });
    const overlay = campaignSheet(campaign,
      [mk("archer", "Pell"), mk("mage", "Sable"),
       { title: "Drill & Supplies", figure: `<div style="font-size:64px;line-height:64px;font-size:44px">⚔🧪</div>`, desc: "Whole company +1 Atk and +2 potions instead of a recruit." }],
      "Two isles freed! Next: 3 · Pinewood Ambush",
      "★ Secondary objective complete (+2 potions). The company levels up (+35 XP). Choose one boon, then break the ambush in the pines.");
    return { campaign, state, overlay };
  }
  const campaign = freshCampaign("bannerfall-7", "normal", false);
  campaign.mapIndex = n === 3 ? 5 : n === 4 ? 3 : 2;
  const state = startBattle(campaign);
  state.round = n === 1 ? 4 : 6;
  if (n === 1) {
    place(state, "Sera", 4, 4, 0.88); place(state, "Bram", 4, 5, 0.72, { shield: 2 });
    const wren = place(state, "Wren", 4, 2, 1); place(state, "Ilya", 3, 4, 0.8);
    place(state, "Noor", 3, 5, 0.95); place(state, "Fenn", 5, 5, 0.66, { haste: 1 });
    place(state, "miststalker", 6, 1, 0.78); place(state, "bannerbane", 8, 3, 0.62, { mark: 2 });
    place(state, "ashblade", 7, 4, 0.55, { burn: 2 }); place(state, "hexbow", 9, 2, 0.9);
    place(state, "pyrepriest", 10, 5, 0.85); place(state, "ashmedic", 10, 3, 1);
    place(state, "cinderaxe", 8, 6, 0.8);
    arrange(state, "Wren", ["Wren", "Fenn", "miststalker", "Sera", "bannerbane", "Noor", "hexbow", "Bram", "ashblade", "Ilya"]);
    state.moveTiles = reachable(state.map, state.units, wren, wren.move);
    state.hover = { x: 5, y: 2 }; state.cursor = { x: 5, y: 2 };
    state.path = state.moveTiles.get(key(5, 2))?.path || [];
    for (const t of rangeTiles(5, 2, effectiveRange(state.map, wren, 5, 2))) state.attackTiles.set(key(t.x, t.y), t);
    state.forecastTarget = state.units.find((u) => u.cls === "miststalker");
    state.floats = [
      { x: 7, y: 4, text: "CRIT −16", cls: "dmg", big: true },
      { x: 4, y: 5, text: "+6 HP", cls: "heal", big: false, dx: -40, dy: -26 },
    ];
    state.log = [
      { side: "hero", html: "<b>Fenn</b> backstabs <b>Ashblade</b> — CRIT −16!" },
      { side: "foe", html: "<b>Bannerbane</b> is Marked inside the aura." },
      { side: "hero", html: "<b>Wren</b> lines up the Mist Stalker…" },
    ];
  } else if (n === 3) {
    place(state, "Sera", 4, 5, 0.8); place(state, "Bram", 5, 4, 0.64, { shield: 2 });
    const wren3 = place(state, "Wren", 4, 4, 0.9); const ilya = place(state, "Ilya", 5, 5, 0.85);
    place(state, "Noor", 6, 6, 0.95); place(state, "Fenn", 7, 5, 0.7, { haste: 1 });
    const king = place(state, "ashenking", 5, 1, 0.6, { mark: 2 });
    place(state, "bannerbane", 4, 2, 0.75); place(state, "stormcaller", 7, 2, 0.8);
    place(state, "ashmedic", 5, 0, 0.9); place(state, "gargoyle", 2, 1, 0.85);
    place(state, "ashblade", 8, 3, 0.6, { burn: 1 });
    state.units = state.units.filter((u) => !(u.cls === "gargoyle" && u.x === 9));
    arrange(state, "Wren", ["Wren", "Fenn", "ashenking", "Sera", "stormcaller", "Noor", "bannerbane", "Ilya"]);
    state.bossPhase = 1; state.mode = "skill";
    state.skillTiles = shapeTiles("diamond", 5, 2);
    state.skillCenter = { x: 5, y: 2 }; state.hover = { x: 5, y: 2 }; state.cursor = { x: 5, y: 2 };
    state.forecastTarget = king;
    state.floats = [{ x: 8, y: 3, text: "🔥 −4", cls: "gold", big: false }];
    state.log = [
      { side: "foe", html: "<b>The Ashen King</b> — Phase II: Ashen Wrath!" },
      { side: "hero", html: "<b>Wren</b> calls Arrow Rain over the clustered court…" },
    ];
    wren3.cd = 0; ilya.cd = 1;
  } else {
    place(state, "Sera", 4, 3, 0.62); const bram = place(state, "Bram", 5, 3, 0.38, { shield: 2 });
    place(state, "Wren", 3, 2, 0.55, { root: 1 }); place(state, "Ilya", 6, 4, 0.48, { burn: 2 });
    const noor = place(state, "Noor", 5, 5, 0.9); place(state, "Fenn", 7, 3, 0.7, { mark: 1 });
    place(state, "pyrepriest", 1, 1, 0.8); place(state, "stormcaller", 5, 0, 0.85);
    place(state, "ashblade", 1, 6, 0.65); place(state, "cinderaxe", 6, 7, 0.9);
    place(state, "hexbow", 11, 4, 0.95); place(state, "ashmedic", 0, 4, 1);
    arrange(state, "Noor", ["Noor", "Fenn", "stormcaller", "Sera", "Wren", "pyrepriest", "Bram", "Ilya"]);
    state.mode = "skill";
    state.skillTiles = shapeTiles("heal", 5, 3);
    state.skillCenter = { x: 5, y: 3 }; state.hover = { x: 5, y: 3 }; state.cursor = { x: 5, y: 3 };
    state.forecastTarget = bram;
    state.floats = [
      { x: 5, y: 3, text: "+14 HP", cls: "heal", big: true, dx: 30, dy: -22 },
      { x: 4, y: 3, text: "+14", cls: "heal", big: true, dx: -30, dy: -20 },
      { x: 6, y: 4, text: "+14", cls: "heal", big: true, dx: 34, dy: -10 },
      { x: 3, y: 2, text: "+14", cls: "heal", big: true, dx: -28, dy: -16 },
    ];
    state.log = [
      { side: "foe", html: "<b>Stormcaller</b> rakes the shrine steps!" },
      { side: "hero", html: "<b>Noor</b> opens the Dawn Bloom — green diamond of healing." },
    ];
    noor.cd = 0;
  }
  return { campaign, state, overlay: null };
}
