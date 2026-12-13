// Initiative scheduler: speed decides who acts, haste/root bend the order.
export function buildOrder(state) {
  const alive = state.units.filter((u) => u.hp > 0);
  for (const u of alive) u.initiative = u.spd * 2 + (u.status.haste ? 6 : 0) - (u.status.root ? 4 : 0) + state.rng.int(0, 5);
  return alive.sort((a, b) => b.initiative - a.initiative || (a.side === "hero" ? -1 : 1));
}
export function upcoming(state, count = 11) {
  const rest = state.order.slice(state.turnIndex).filter((u) => u.hp > 0);
  const done = state.order.slice(0, state.turnIndex).filter((u) => u.hp > 0);
  return [...rest, ...done].slice(0, count);
}
