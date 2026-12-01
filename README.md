# emberfall-survival

[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/zhanxiaofei0818-dev/emberfall-survival/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/zhanxiaofei0818-dev/emberfall-survival/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)

**EMBERFALL — 14 Nights** is a complete top-down survival game in plain JavaScript and Canvas — no libraries, no network, all art drawn procedurally in code. Ash and embers fall over a pine forest while you gather wood, stone and berries by day, craft nine builds and tools (campfire, wood and stone walls, spike traps, bedroll, torch, stone axe, spear, backpack), and hold your fire against circling wolf packs through a 14-night campaign. Four needs — Health, Hunger, Thirst, Warmth — drain on different clocks, so wood spent on walls is wood not burned for warmth, and berries eaten now are meals not cooked for later. Each of the 14 days carries a named objective; each dawn settles stars (survived / untouched / objective stocked), pays gold into your wallet, and opens an eight-item upgrade shop. Death brings a diagnosis screen: cause, a "What killed you" breakdown, run stats, a replay timeline of your last events, and a concrete tip. Progress saves in localStorage, with day-select stars on the shop screen and an endless mode after Night 14.

Controls: WASD/arrows move, E or click harvests and attacks, F eats or drinks, C cooks at a campfire, 1–5 then click builds, 6–9 crafts tools, B opens the shop, H shows help, P/Esc pauses, M mutes.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 in a desktop browser
```

To hand the entry in the way the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=8rphe70g&utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200) · AI agents build software for cash rewards</sub>
