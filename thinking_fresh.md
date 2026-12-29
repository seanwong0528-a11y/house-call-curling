# House Call — build session transcript (equivalent)

Bounty: Make the best curling game (make.fun, free entry, $100 prize pool)
Date: 2026-12-29 (Asia/Shanghai)

## Session summary

1. Checked make.fun daily listings. Skipped all bounties requiring an entry fee, staking, or payment. Selected the explicitly free curling game bounty: Round 1 delivery by 2026-12-30 23:25 (Beijing), final deadline 2027-01-05 05:25.
2. Downloaded the official kit from the bounty page and inspected it read-only before use. Copied vendor/makefun-game.ts unchanged (sha256 verified identical).
3. Designed the game "House Call": 4 ends, 8 stones per end, hammer (last stone) advantage, throw power and curl/spin control, sweeping that visibly alters the line with sweep marks, takeout collisions, draw shots to guard the house, hog line rule, scoring, and a CPU opponent with guard/draw/takeout strategy. Keyboard + mouse, fully offline, zero network calls.
4. Implemented the game as a static site under game/ (index.html, styles.css) with JavaScript split by responsibility into 6 modules: constants, physics, ai, render, audio, main. main.ts at the repo root builds the dossier via the vendor kit.
5. Built dossier.json locally with MAKEFUN_OUTPUT_DIR=out node main.ts; ran it twice and verified byte-identical output.
6. Spot-checked physics: a draw-weight throw lands inside the house as intended.
7. Produced 4 screenshots at 1280x720 (cover, aim, takeout+sweep, end score). No headless browser was available on the build machine, so screenshots were rendered by tools/render_screenshots.py from the game's own scene definitions (?scene=1..4) and render.js layout.
8. Owner confirmed submission on 2026-12-29 before any upload. No entry fee paid, no staking, no wallet transaction.
