# House Call — Curling

A complete, original curling game that plays offline in a desktop browser.
Entry for make.fun "Make the best curling game"
(https://make.fun/bounty/best-curling-game-20261228-2125), $100 prize pool,
50 paid places, Round 1 send-by 2026-12-30 23:25 Beijing time.

## Play

Serve `game/` with any static HTTP server and open `game/index.html`
(keyboard + mouse, no network requests, no build step).

- Aim with the mouse (arrow keys for fine aim), A/D choose curl direction.
- Hold mouse / Space to charge weight, release to deliver. The dotted
  preview shows the curling line at draw weight.
- Sweep your sliding stone by scrubbing the mouse or holding Space:
  sweeping carries it farther and holds it straighter (brush trail shown).
- 4 ends, 8 stones each per end, hammer (last stone) passes to the team
  that did not score; blank ends keep the hammer. Guards, draws, freezes
  and takeouts all matter; stones short of the far hog line are removed.
- The CPU skip reads the house: guards early, draws behind cover,
  takeouts on exposed shot stones.

## Layout

- `game/` — the playable game (`index.html`, `styles.css`, `js/` split by
  responsibility: constants, physics, ai, render, audio, main).
- `screenshots/` — 4 PNGs, first is the cover. Rendered from the game's
  own scene definitions (`?scene=1..4` in `game/js/main.js`) by
  `tools/render_screenshots.py`, mirroring `game/js/render.js`, because
  the build machine had no usable headless browser.
- `main.ts` + `vendor/makefun-game.ts` — make.fun kit entry point; vendor
  file copied unmodified from the official kit
  (https://make.fun/c/best-curling-game-20261228-2125/kit).
  Local check: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
  (verified: dossier.json builds, byte-identical across two runs).

## Before submitting (needs account owner)

1. Public GitHub repo (created after the competition opened) or source
   bundle, with this layout and the MIT LICENSE at the root.
2. AI coding-agent transcripts for the build session, attached at
   submission time (not stored in the repo).
3. make.fun login (GitHub or Sign in with Solana) and entry signature;
   prize payout is USDC on Solana.
