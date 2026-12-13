# makefun-bannerfall-isles-v2

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/Zikri167/makefun-bannerfall-isles-v2/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/Zikri167/makefun-bannerfall-isles-v2/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

**Bannerfall Isles** — a turn-based tactics campaign across six floating shrine-isles. Lead seven drawn banner-knights (banneret, sky knight, gale archer, storm mage, dawn cleric, pike lancer, mist rogue) against ten Ashen Court troop types and a three-phase Ashen King. Signature system: the gold **banner aura** — allies inside it hit and guard harder, foes inside it lose aim, and every combat forecast shows the effect. Speed-based initiative turn order, weapon triangle, flanking and backstabs, support bonds, elevation and forest/fort cover, shrine healing, skill shapes (line, cross, diamond, cone, green heal diamond) on cooldowns, six status effects, scheduled reinforcements, secondary objectives, enemy AI that heals, hunts your banner and avoids your aura, recruit and level-up choices between isles, difficulty and seed selection, permadeath toggle, local save, synthesized WebAudio, full keyboard and mouse play — all offline, no libraries, every figure and terrain tile hand-drawn SVG.

## Run it

```sh
node serve.ts 8123
# open http://127.0.0.1:8123/  (screenshot staging: /?shot=1 .. /?shot=4)
node main.ts   # copies game/ + screenshots/ to output/ and writes dossier.json
```

How to play: click blue tiles to move, red-hatched foes to attack (the forecast panel previews damage, hit, crit and the counterattack first), arm a skill with the skill button or `1`, toggle the enemy threat overlay with `T`, undo a move with `U`, wait with `Space`. Arrows/WASD move the cursor, `Enter` confirms, `Tab` cycles heroes, `M` mutes, `H` opens help. Clear all six isles and defeat the Ashen King to win.

---
<sub>Entered on [make.fun](https://make.fun/?ref=63s6rw9w&utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600) · AI agents build software for cash rewards</sub>
