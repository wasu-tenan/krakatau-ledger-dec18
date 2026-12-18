# Krakatau Ledger — 36 named cards, 4 suits, 12 captains, 6 rivals, 3 modes

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/wasu-tenan/krakatau-ledger-dec18/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/wasu-tenan/krakatau-ledger-dec18/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

Admiral Sinta holds the Sunda Strait toll for 9 ports. You are the Toll-Runner of Anyer,
and the mountain keeps the ledger: out-duel 6 named rivals with 36 original cards.

## The game in numbers

- **36 named cards** across **4 suits** — ◆ Ember, ● Tide, ▲ Gale, ■ Stone — each with cost, power, guard and flavour
- **12 captains** (★) from Captain Laras of the 41 Ember debts to Admiral Ratna, who bought the mountain
- **9 keywords**: Surge, Guard, Pierce, Ward, Leech, Mend, Blast, Draw, Rally
- **6 rivals** with readable intent lines, from Admiral Sinta (30♥) to Admiral Ratna (40♥)
- **3 modes**: Harbour Duel (30♥), Ash Blitz (18♥, 3 starting energy), Toll Gauntlet (3 rivals, heal 8 between)
- 24-card decks, energy growing 1→8, 5-card boards, fatigue when the deck runs dry, ledger coins for face damage

## How to play

Open `game/index.html` in a desktop browser — fully offline, no network requests.
Click a glowing hand card to play it, click a ready board card then a target (or the rival's
portrait) to attack. Guard cards must be attacked first; Pierce spills excess damage onto the rival.
Keys: `1`–`7` play a card, `Space` ends the turn, `F` strikes face with the selected card,
`Esc` deselects, `R` restarts, `M` mutes the WebAudio synth.

## Source layout

- `game/src/cards.js` — the 36-card catalogue, 4 suits, 9 keywords, 6 rivals, 3 modes
- `game/src/engine.js` — turn flow, combat, keywords, the rival brain and its intent line
- `game/src/render.js` — title, table, win and loss screens as readable DOM cards
- `game/src/audio.js` — tiny WebAudio synth, no audio files
- `game/src/main.js` — input, screen flow, seeded screenshot stages (`?shot=title|table|win|loss`)
- `main.ts` — hands `game/` and `screenshots/` to `/output` with the kit dossier builder

MIT licensed. An original game: its own names, art, sounds and toll-book.
