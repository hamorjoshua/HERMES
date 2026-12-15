# HERMES

A portrait-first, offline merchant strategy game. The Skeld Isles is the name of the fictional archipelago. The title is undecided. See [DESIGN.md](DESIGN.md) for the rules and roadmap.

## Run locally

Use Node 22.12+ on the 22.x line or Node 24+. Run `npm ci`, then `npm run dev`. Run `npm test` for the deterministic rules and presentation checks. Use `npm run build` and `npm run preview` to test the production service worker on localhost. Load the game online once before playing offline.

## Phase 1

The illustrated chart calls the original engine. The forecast covers up to three days within a summer. Open the guide to enable optional sound for the session. Saves under `hermes.run` now store a ledger alongside the engine state. Version 1 saves retain their game and trophy counts, with earlier purchases marked unrecorded. Draft orders remain unsaved until committed.

Balance, automatic versus manual timing, early endings by purchase, the value of sets, variety and the final title remain open.

## Credits

- Original island, clan, ship, interface, trophy and chart artwork in `src/art.js`, `src/art/` and `src/merchant.css` was created for this project. The app icons use the same ship. The browser synthesizes the optional sounds locally.
- [Alegreya](https://github.com/huertatipografica/Alegreya), 600 Latin, bundled from @fontsource/alegreya 5.3.1. [SIL Open Font License](public/licenses/Alegreya-OFL.txt).
- [Space Grotesk](https://github.com/floriankarsten/space-grotesk), regular and bold. [SIL Open Font License](public/licenses/Space-Grotesk-OFL.txt).

## Phase 2

Read the [balance report](BALANCE.md) for the exact score ceiling, winning strategies and simulated buying opportunities. Run `npm run balance` for the full analysis or `npm run balance -- --sample-only` for the policy simulations. The analysis runs separately from the game.

## Phase 3 — The sworn jarl

Choose **Oaths → Play sworn jarl** beside the summer on the chart. Classic remains the default. To switch back, tap the current clan, Swear or Neutral and choose **Play Classic**. Commit or undo drafts first. The two games keep separate saves. Restart affects only the active game.

- Swear for free before the first purchase or day advancement each summer. Mooring or recalling a flotilla leaves the free choice open. Close the oath book to continue as a neutral merchant.
- Patron trophies cost 2 silver, rival trophies 4 and neutral purchases 3. The current island holder determines the price. Gold borders identify the patron’s islands.
- Changing sides, breaking an oath or swearing late costs 3 silver. These orders can be drafted and undone. Earlier purchases keep their recorded price.
- A sole leader pays 4 per matching trophy only if it is the patron at settlement. An unbacked leader still starts weaker next summer. The Thing pays 8 per complete set for everyone. Oaths expire at winter.

These are provisional playtest terms in `TERMS` in [the engine](src/engine.js). Classic keeps its version 2 save in `hermes.run` and can still load version 1. The experiment uses version 3 in `hermes.sworn`. The selected mode is stored in `hermes.mode`. The Phase 2 solver and balance figures apply to Classic only.
