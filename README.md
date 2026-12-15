# HERMES

A portrait-first, offline merchant strategy game. The Skeld Isles is the name of the fictional archipelago. The title is undecided. See [DESIGN.md](DESIGN.md) for the rules and roadmap.

## Run locally

Use Node 22.12+ on the 22.x line or Node 24+. Run `npm ci`, then `npm run dev`. Run `npm test` for the deterministic rules and presentation checks. Use `npm run build` and `npm run preview` to test the production service worker on localhost. Load the game online once before playing offline.

## Phase 1

The illustrated chart calls the original engine. The forecast covers up to three days within a summer. Open the guide to enable optional sound for the session. Saves under `hermes.run` now store a ledger alongside the engine state. Version 1 saves retain their game and trophy counts, with earlier purchases marked unrecorded. Draft orders remain unsaved until committed.

Balance, automatic versus manual timing, early endings by purchase, the value of sets, variety and the final title remain open. Measure the economy before tuning. The patron experiment is deferred until Phase 3.

## Credits

- Original island, clan, ship, interface, trophy and chart artwork in `src/art.js`, `src/art/` and `src/merchant.css` was created for this project. The app icons use the same ship. The browser synthesizes the optional sounds locally.
- [Alegreya](https://github.com/huertatipografica/Alegreya), 600 Latin, bundled from @fontsource/alegreya 5.3.1. [SIL Open Font License](public/licenses/Alegreya-OFL.txt).
- [Space Grotesk](https://github.com/floriankarsten/space-grotesk), regular and bold. [SIL Open Font License](public/licenses/Space-Grotesk-OFL.txt).

## Phase 2

Read the [balance report](BALANCE.md) for the exact score ceiling, winning strategies and simulated buying opportunities. Run `npm run balance` for the full analysis or `npm run balance -- --sample-only` for the policy simulations. The analysis runs separately from the game.
