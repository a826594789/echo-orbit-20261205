# ECHO ORBIT · 回声轨道


[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/a826594789/echo-orbit-20261205/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/a826594789/echo-orbit-20261205/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)


A hand-drawn star-chart space exploration game: twelve named systems on a copperplate chart, thirty-six named anomalies, and one ship that finds things by listening. Scan to turn heard “?” signals into charted anomalies, jump the copper routes, land and pick one of three trades — every number printed on the card — and get home before the fuel runs out. The core is a four-resource loop where every action is a trade: scan spends fuel and raises signal, landing spends hull and pays parts or signal, repair spends parts and restores hull.

## What's new in v2 (2026-12-06, playtest tuning)

- **Resolved-anomaly fix.** Landing with choice 1 (index 0) never marked the anomaly resolved — it could be farmed forever for parts and logs. All eight `resolved` checks now test `!== undefined`, and crew logs can't double-count.
- **Cheaper jumps, real homecoming.** JUMP now costs 2 FUEL (was 3): a full 12-system circuit is completable with fuel to spare instead of ending in fuel death 15/25 sim runs. Docking at SOL GATE alive pays a **+500 safe-return bonus**; running dry or losing the hull forfeits it — dying is no longer a free return at full score.
- **The trade-off is drawn on the map.** The shortest way home is a gold dashed line on the chart, priced under the cartouche (`WAY HOME: 2 JUMPS · 4 FUEL`), and the HUD reads fuel as a countdown (`FUEL BUYS ≈11 JUMPS`). Every jump out is a jump you must pay to get back.
- **Losses are priced and named.** Jumping away from a system with unresolved anomalies logs the exact cost (`Left 3 unresolved anomalies behind — 300 score stays in the dark`); the report prices everything still out there (`LEFT BEHIND: N anomalies ×100 + M logs ×50 = X score`).
- **Five named crew.** IRA VOSS (captain), MINA OKAFOR (navigator), TOMASZ KOWALSKI (engineer), LENA REYES (science), JUN TAN (medic) — on the title screen, and each of the 20 crew logs is signed by its author. The report names them either way: all five home, or lost with the ship.
- **Four resources, one loop.** SIGNAL / FUEL / HULL / PARTS, every action one-for-one: SCAN −2 FUEL +3 SIGNAL, JUMP −2 FUEL, LAND pays HULL and returns PARTS or SIGNAL, REPAIR −3 PARTS +4 HULL. The HUD numbers jump on every action with a green/red delta flash — no silent bookkeeping.
- **Countable content on the first screen.** 12 named systems · 36 named anomalies (Tier 1 ×15, Tier 2 ×14, Tier 3 ×7) · 5 hulls · 8 upgrades · 20 crew logs. The title says the counts out loud: “12 SYSTEMS · 36 ANOMALIES · 5 HULLS”.
- **Open three-choice salvage cards.** Every anomaly opens a card with three trades, numbers printed on the buttons (e.g. `+4 PARTS · −2 HULL`), scaled by tier (Tier 3 reaches +6 SIGNAL / −3 HULL). Tier 2 landings cost 1 extra HULL of hazard, Tier 3 cost 2, and Tier 3 needs SIGNAL 10 to land at all.
- **A log that remembers.** Every discovery is numbered (#01, #02…) with a three-colour mark: green ● new intel, amber ▲ note, blue ? heard-but-not-scanned. Twenty anomalies carry a one-line crew log.
- **A three-act run.** I · SURVEY (inner ring, Tier 1, low hazard) → II · SALVAGE (outer rings, Tier 2–3, hazards) → III · RETURN (fuel at 8 or below: ditch parts for fuel, gamble a distress call, or go home — docking alive pays +500). Score = anomalies ×100 + logs ×50 + parts ×10 + signal + 500 safe return.
- **Copperplate star chart.** Deep blue ground, copper-gold engraving, cream lettering — a 19th-century celestial atlas: dashed orbit rings, compass rose, scale bar, double-rule frame. The HUD is the legend.

## Controls

| Key | Action |
| --- | --- |
| S | Scan current system (−2 FUEL, +3 SIGNAL, reveals anomalies) |
| J | Jump to the selected linked system (−2 FUEL) |
| L | Land / open the salvage card for the selected anomaly |
| R | Repair (−3 PARTS, +4 HULL) |
| B | Return to SOL GATE and end the run |
| 1 / 2 / 3 | Pick a salvage-card choice |
| Esc | Close the salvage card |
| M | Mute / unmute |
| Mouse | Click a system to select it; click an anomaly to select it |

## Rules in one minute

- Start at SOL GATE with a full tank. Scan to reveal the three anomalies in your system, then jump, scan, land, repeat.
- Landing is always a choice, never free: each card offers three trades with the numbers printed. Some trades give fuel (siphon the tanks), some give signal, some give parts — pick for what the run needs.
- Hull 0 loses the ship. Fuel 0 leaves you adrift. Both end the run with a report — and forfeit the +500 safe-return bonus, which only docking at SOL GATE alive pays.
- Distress call (only at 8 fuel or less, costs 2 SIGNAL): 50/50 — a passing tender shares +6 FUEL, or pirates take −3 HULL.
- Upgrades cost parts, once each: Deep Tuner, Reinforced Plating, Fuel Scoop, Echo Amplifier, Salvage Claw, Quiet Running, Spare Tanks, Cartographer's Eye.
- Ranks: 500 SURVEYOR · 1000 SALVAGER · 2000 CARTOGRAPHER · 3000 ECHO MASTER.

## Run it locally

```
node serve.ts
# open http://localhost:8080/game/ — no build step, no network request
```

## Screenshots

1-start.jpg — the chart and the five hulls. 2-scan.jpg — signals resolved after two scans. 3-salvage.jpg — a Tier 2 salvage card, three open trades. 4-report.jpg — the expedition report after a return.

## Layout

- `game/index.html` — page, HUD, log, overlays (DOM) + chart canvas
- `game/src/config.js` — 12 systems, 36 anomalies, 5 hulls, 8 upgrades, 20 logs
- `game/src/game.js` — rules: scan / jump / land / repair / distress / return
- `game/src/render.js` — copperplate chart renderer (Canvas 2D)
- `game/src/input.js` — mouse + keyboard
- `game/src/shots.js` — deterministic `?shot=` scenes for screenshots
- `game/src/main.js` — boot, loop, HUD binding
- `game/src/audio.js` — synthesized sonar pings (WebAudio, no files)
- `game/src/rng.js` — seeded RNG (mulberry32)
- `main.ts` — entry program: copies game/ + screenshots/ to /output, writes dossier.json
- `serve.ts` — local static server for testing
