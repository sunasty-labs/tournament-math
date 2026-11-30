# swiss-math (`@sunasty/tournament-math`)

[![npm version](https://img.shields.io/npm/v/swiss-math.svg)](https://www.npmjs.com/package/swiss-math)
[![JSR](https://jsr.io/badges/@sunasty/tournament-math)](https://jsr.io/@sunasty/tournament-math)
[![CI](https://github.com/sunasty-labs/tournament-math/actions/workflows/ci.yml/badge.svg)](https://github.com/sunasty-labs/tournament-math/actions/workflows/ci.yml)
![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)
![Dependencies: Zero](https://img.shields.io/badge/dependencies-zero-brightgreen.svg)

Zero-dependency Swiss tournament structure calculator, official TCG round/cut presets (Magic: The Gathering, Pokemon TCG, Yu-Gi-Oh!, Disney Lorcana, One Piece TCG, Flesh & Blood, FIDE Chess, Esports), playoff bracket seed generator, and deterministic Monte-Carlo tiebreaker estimator.

- **Documentation**: [swiss-math Reference](https://sunasty-docs.readthedocs.io/en/latest/packages/javascript-tournament-math/)
- **Live Browser Tool**: [Sunasty Tournament Calculator](https://sunasty.com/tournament-calculator/) · [Sunasty Swiss Tournament Generator](https://sunasty.com/swiss-tournament-generator/)

## Features

- **Audited Game Presets**: Official stepped round tables, top cuts, regional invite rules, points, and bye tiebreaker policies (`getPreset`, `PRESETS`, `SPORT_PRESETS`, `ALL_PRESETS`, `resolveTournamentGameParam`, `resolveInviteSpots`, `resolveDayTwo`).
- **Expected Field & Cut Line**: `computeStructure` computes binomial / draw-adjusted win-loss field buckets, exact Top Cut spots, bubble records, and Yu-Gi-Oh! WCQ points (`wcqPointsFirst`), with `exportScheduleCsv` / `exportScheduleText`.
- **Bracket Pairing Order**: `exportBracketCsv` and `exportBracketText` emit standard cross-seeded brackets (`1v8, 4v5, 2v7, 3v6`) with automatic BYE placement.
- **Monte-Carlo Standing Estimator**: `simulate` pairs a seeded Swiss field (up to `MAX_SIMULATED_PLAYERS`) using each game's OMW%/OOMW%/loss-round-squares tiebreakers (`recordOf`) to estimate top-cut odds (`probRankAtMost`).

## Installation

```bash
# npm (Node.js / bundlers)
npm install swiss-math

# JSR (@sunasty/tournament-math for Deno / Bun / Node)
npx jsr add @sunasty/tournament-math
deno add jsr:@sunasty/tournament-math
```

## Usage

```js
import { getPreset, computeStructure, simulate, probRankAtMost } from 'swiss-math'; // or '@sunasty/tournament-math' on JSR

const mtg = getPreset('mtg');
const structure = computeStructure(mtg, 64);
console.log(structure.rounds, structure.cutSize); // 6, 8

const sim = simulate({
  preset: mtg,
  players: 64,
  doubleLossRate: 0,
  drawRate: 0.05,
  results: ['W', 'W', 'W', 'L', 'W', 'L'],
  iterations: 200,
});
console.log('Top 8 probability:', probRankAtMost(sim, 8));
```

## Exported API

| Export | Description |
| :--- | :--- |
| `getPreset(id)` / `ALL_PRESETS` / `PRESETS` / `SPORT_PRESETS` | Looks up exact preset IDs (`'mtg'`, `'pokemon'`, `'ygo-local'`, `'ygo-ots'`, `'ygo-regional'`, `'ygo-ycs'`, `'ygo-national'`, `'ygo-continental'`, `'lorcana'`, `'one-piece'`, `'fab'`, `'generic'`, `'chess-fide'`, `'table-tennis'`, `'esports-swiss-bo1'`, `'esports-swiss-bo3'`). |
| `resolveTournamentGameParam(raw)` / `parseTournamentLocationGame(search, hash)` | Normalizes URL `?game=` alias parameters (e.g. `'magic'` -> `'mtg'`, `'yugioh'` -> `'yugioh'`, `'chess'` -> `'chess'`, `'esports'` -> `'esports'`) into normalized URL game tokens (or `null`), not exact `getPreset(id)` IDs. |
| `computeStructure(preset, players, territory?, overrides?)` | Computes rounds, cut size, invite spots (`resolveInviteSpots`), Day 2 rules (`resolveDayTwo`), and expected win/loss field buckets. |
| `exportScheduleCsv(structure)` / `exportScheduleText(structure)` | Exports calculated field standings tables to CSV or plain text. |
| `exportBracketCsv(cutSize)` / `exportBracketText(cutSize)` | Generates single-elimination top-cut pairings with BYE slots. |
| `simulate(input)` / `probRankAtMost(out, n)` / `recordOf(results, preset)` | Runs seeded Monte-Carlo Swiss simulations up to `MAX_SIMULATED_PLAYERS` and evaluates cut odds. |

## Related Web Tools

- Swiss rounds, cut odds & tiebreaker simulator: [https://sunasty.com/tournament-calculator/](https://sunasty.com/tournament-calculator/)
- Pairings & standings generator: [https://sunasty.com/swiss-tournament-generator/](https://sunasty.com/swiss-tournament-generator/)

## License

MIT
