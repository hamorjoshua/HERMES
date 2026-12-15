# Design spec: Viking-era merchant game (code name HERMES)

> **The name is a provisional code name.** "HERMES" (the repository) and "Brokerage" (the current in-game title) are placeholders. Do **not** derive design, theme, mechanics, art, in-game names or the final title from either name, or from any mythology the code name suggests. The theme is defined in this document, not by the name. The final title is undecided.

This document is written for an agent developing the prototype into a full game. Read it in full before changing anything.

## 0. How to read this spec

Every design statement carries a status:

- **[DECIDED]**: settled by the owner. Implement as written.
- **[DIRECTION]**: the intended direction. Implement it, but keep it easy to adjust.
- **[EXPERIMENT]**: a mechanic to try. Implement it behind a switch (a named constant or setting) with the current behaviour still available, so the owner can playtest both.
- **[OPEN]**: an unresolved question for the owner to settle by playtesting. **Do not decide it.** Keep the current behaviour, or make it switchable, and list it in your summary.

When something isn't covered here, choose the option that changes the rules least, and flag it.

## 1. Pitch

**[DECIDED]** Three Viking-era clans raid each other across a ring of islands, every summer, on their own. You are not one of them. You are a seafaring merchant who profits from the war twice: you moor floating markets on the sea crossings and sell to the war bands on their way to a raid, and you buy the clans' arms off their islands to hang as trophies in your hall. Which trophies pay depends on how the summer ends: one clan triumphant, or the whole sea collapsing into a peace nobody can make without you.

## 2. Series tone (shared with the code-name-CASTOR game)

**[DECIDED]** The themed games in this series share a signature tone: **grand strategy seen from an odd, slightly absurd angle, played completely straight.**

- The player is the one sane (or at least competent) person inside a ridiculous arrangement. Here: the war is a disaster for everyone except you.
- The humour comes from the *system*, which is true to how power and war actually worked. Merchants really did grow rich on wars. **Never write jokes, puns or winks.** Write it dry and let the arrangement be funny.
- Grand-strategy flavour (clans, summers, assemblies, oaths), seen through a small, readable board.

## 3. Character and voice

**[DECIDED]** The player is ethically questionable: a very opportunistic enterprise with a grim hobby. You profiteer off warring clans, selling them ale and rope on their way to a raid, while collecting their arms as trophies.

**[DIRECTION]** Carry it through:
- **A dry, ledger-like voice.** Raids, burned islands and dead war bands appear as line items, margins and inventory. Example log lines (tone, not final copy):
  - "Summer 2, day 7. Ravnsey raided Holm. Four ships; one stopped at our flotilla. Ale sold: 2 silver. Holm defenders: 1 remaining."
  - "Acquired: Skarfell war axe, lightly used. Skarfell garrison reduced accordingly."
- **The trophy hall is your pride, and slightly ghoulish.** Each piece is catalogued with whose it was, where and when it was bought, and what it cost the clan.
- **The irony at the Thing:** when no clan wins, you supply the peace with the weapons you bought off them during the war.
- The game never pretends the war is good. It just notes that it's profitable.

## 4. Theme and mapping

**[DECIDED]** Setting: a fictional Viking-era archipelago. Historical setting, invented specifics: invent island names, clan names, jarls and places with a Norse feel. Don't use real historical persons, and don't copy any existing game's names, cards, map or art.

| Mechanic (engine term) | Fiction |
|---|---|
| Node | An island, held by a clan |
| Edge | A sea crossing |
| Powers A, B, C | Three rival clans |
| Node strength | The island's defenders / war band |
| Tick | A day of the raiding summer |
| March | A clan raids a neighbouring island across a crossing. Raids happen every day whether or not you act |
| Reinforce | The clan musters more warriors on its weakest island |
| Parked token | A **flotilla**: a floating market (ale, food, rope, gear) moored on a crossing |
| Reserve | Flotillas in harbour, not yet moored |
| Park / recall | Moor a flotilla on a crossing / call it back to harbour |
| March through a parked token | The war band stops to trade, so the fleet arrives **staggered** and the defenders face it piecemeal: the raid counts as one weaker (−1). You keep the silver (+2) |
| Bump / displacement | The flotilla is sold out and casts off to a neighbouring crossing. If business was good (fewer than six flotillas in total), it splits in two |
| Cash | Silver |
| Siphon (3 cash) | **Buy trophies**: buy a clan's arms off one of its islands. The island is weaker for it (−1) |
| Node siphoned to 0 | The island is left defenceless and abandoned (unstable) |
| Vault | Your trophy hall, by clan |
| Unstable node | A burned or abandoned island |
| Era | One raiding summer. Three summers make a game |
| Era ends at tick 12 or 3 unstable | Autumn, or the sea falls into chaos early |
| Hegemony (sole leader) | One clan dominates. Its arms are the prized ones: 4 × its trophies |
| Collapse (tie or 3+ unstable) | No clear winner. The clans meet at the **Thing** (the assembly) and must exchange arms to make peace. Only the merchant holding everyone's weapons can supply the exchange, so complete sets count: 8 × your smallest pile |
| Vault reset between eras | Each autumn, the season's trophies are sold at the winter market |
| Next-era penalty for the winner | The victorious clan's second island starts thinly held the next summer |
| Score / target 36 | Wealth / your fortune |

**[DECIDED] The paradox is intentional.** Buying a clan's arms weakens it, and you need that same clan to win for its trophies to pay. Keep this tension. The theme explains it; do not "fix" it.

**[DECIDED] Single ship raids.** The rules never let a raid drop below 1. A single ship can't arrive staggered: stopping at the flotilla only delays the whole army, so it lands at full strength. You still earn the silver, and the flotilla still moves on. **No rule change.**

**[DECIDED] The flotilla is the weakest part of the theme, and it stays.** No seafaring people ever moored a floating market on a crossing because a raid might pass, so the concept borders on a joke and is the hardest thing in the game to sell. The owner has tried other concepts. The flotilla maps onto the mechanics (parked token, −1 to the raid, +2 silver, displacement and splitting) better than any of them. Don't swap it for a more historically plausible stand-in, and don't add copy that apologises for it or winks at it. Sell it the way section 2 says: play it completely straight, as ordinary business, and let the arrangement be funny.

**[DECIDED]** Flotillas don't change which crossing a clan chooses. The forecast shows the next raid; the skill is mooring where it will come.

## 5. Current implementation (as of this spec)

Plain JavaScript, Vite, installable offline PWA, portrait mobile. No framework.

| File | Role |
|---|---|
| `src/engine.js` | Pure game rules: `initialState`, `legal`, `simulateAction`, `march`, `stepTick`, `valuation`, `edges`, `letters` |
| `src/main.js` | Board rendering, input, auto-tick timer, save/load (`localStorage` key `hermes.run`) |
| `src/shell.js` | Shared page shell (header, stats, dialogs, buttons, save helpers). The same shell is used by sibling prototypes via `body` class |
| `src/style.css` | Shared styles; `body.hermes` holds this game's palette |
| `src/pwa.js`, `vite.config.js`, `public/` | Offline service worker, manifest, icons |
| `test/game.test.js` | Rules tests (`npm test`, Node's built-in runner) |
| `.github/workflows/deploy.yml` | Builds, tests and publishes to GitHub Pages on push to `main` |

### Exact current rules
- **Map:** 6 nodes in a ring, edges `[0,1] [1,2] [2,3] [3,4] [4,5] [5,0]` plus chords `[0,2] [2,4] [4,0]` (9 edges). Power A owns N0, N1; B owns N2, N3; C owns N4, N5. Even nodes start at strength 3, odd at 2.
- **Start:** cash 2, reserve 2, nothing parked, vault [0,0,0], score 0, era 1, tick 1.
- **Each tick (`stepTick`):** the active power is `(tick − 1) % 3` (A, B, C in turn).
  1. It reinforces its weakest node by +1 (ties: lowest id; cap 6).
  2. It chooses a march: from an owned node `u` (strength ≥ 2 after reinforcement) to a non-owned neighbour `v`, maximising `strength(u) − strength(v)` (first edge wins ties). Force = `floor(strength(u) / 2)`; `u` loses that much.
  3. If the edge is parked (a flotilla): +2 cash, the token leaves that edge and is displaced onto free edges touching `u` or `v`. **Two** tokens are placed if total tokens < 6, otherwise one; any that can't fit go to reserve. Force becomes `max(1, force − 1)`.
  4. Resolve: force > defender → capture with `force − defender` strength; equal → node becomes neutral, strength 0, **unstable**; less → defender reduced.
  5. If 3+ nodes are unstable, or it is tick 12, the era is scored. Otherwise tick + 1.
- **Player actions (any number per tick, before stepping):** park (reserve > 0, edge free), recall (edge parked), siphon (cash ≥ 3, node owned, strength ≥ 1: cash −3, vault[owner] +1, strength −1; at 0 the node goes neutral and unstable; 3 unstable ends the era at once).
- **Era scoring (`valuation`):** count nodes per owner. Collapse if 3+ unstable or the top count is tied: score `8 × min(vault)`. Otherwise score `4 × vault[leader]`.
- **Between eras:** nodes reset to the start layout, except the winner's odd node starts at strength 1. Vault resets. Parked tokens return to reserve. Cash and token count carry over.
- **End:** after era 3, won if score ≥ 36.
- **UI:** orders are drafted (undo) and committed. The clock is stepped manually or runs automatically at 1× / 2× (4 s or 2 s per tick), pausing at era ends. A forecast dialog previews the next tick.

### Known balance facts
- The tests contain a scripted line that reaches exactly 36, so the game is winnable.
- An earlier, incomplete search found nothing above 16. How forgiving the game is remains unmeasured; see 8.2.

## 6. Presentation

### 6.1 Raids as ships [DECIDED]
- A raid is drawn as ships leaving the attacking island, **one ship per point of force**.
- With a flotilla on the crossing, the fleet arrives **in visible waves**: the first ships beach while the rest are still tied up at the flotilla (the −1).
- Arriving ships meet the defenders, drawn as the island's war band: capture, mutual wipe-out (the island burns), or a reduced garrison.
- Afterwards the flotilla casts off to its next crossing; if it splits, show it splitting.
- The forecast reads naturally: "4 ships from Ravnsey to Holm, and your flotilla is on that crossing."

### 6.2 Visual identity [DIRECTION]
- Distinct and grounded, **not** the usual horned-helmet look. Candidates: woodcut or block-print illustration, stitched sail cloth, carved wood, a ledger-and-ink frame for the merchant's view. Pick one and hold it everywhere.
- Each clan gets one colour and one emblem, readable at phone size and distinguishable without colour (shape or pattern too).
- The sea map replaces the abstract ring but keeps the same topology and positions, so the board stays readable.
- **The trophy hall** is a first-class screen: a wall of catalogued weapons, by clan, with ledger entries.

### 6.3 Readability [DECIDED]
- The next raid (and ideally the next two or three) must always be visible on the board, not only in a dialog. Mooring where raids will come is the core skill.
- Every number on screen must be explainable in fiction ("Holm: 3 defenders", "Trophies: Skarfell 2").
- Keep the current clarity features: drafted orders with undo, forecast, pause.

### 6.4 Audio [DIRECTION]
Optional and off by default. Sparse: oars, a market bell at a flotilla, a ledger stamp at scoring.

## 7. Terminology and copy

**[DIRECTION]** Rename all player-facing text to the fiction: islands, crossings, clans, raids, flotillas, silver, trophies, summers, the Thing, winter market. Engine identifiers may stay as they are; only player-facing text changes. Rewrite the guide in the merchant's dry voice, keeping every rule it currently explains.

## 8. Mechanics roadmap

### 8.1 Keep as is [DECIDED]
- The paradox (section 4).
- Hegemony vs. collapse scoring as the core bet on the *shape* of the outcome.
- Flotillas earn from the same raids they weaken. The tension between mooring to slow a clan and mooring where most raids pass is the main decision; keep it.
- The −1 is the stagger; single ships still land in full.

### 8.2 Economy [OPEN, measure first]
The economy is tight: you start with 2 silver, a flotilla earns 2, and trophies cost 3. Before changing anything:
1. Build a solver or beam-search harness over `engine.js` (pure and deterministic, so this is straightforward) and measure: best score, how many distinct strategies reach 36, and how often a reasonable player can act.
2. Report the findings. Candidate knobs, to be decided by the owner: trophy cost 2; flotilla earnings +3; a small silver trickle; trophies partly carried between summers.

### 8.3 Patron: the sworn jarl [EXPERIMENT]
Purpose: bring commitment and defection into the bet.
- Each summer (variant: once per game, with a cost to switch) you swear to one jarl, so one clan is your patron.
- Buying your patron's arms is cheap; buying from rival clans costs more.
- Hegemony pays only if your patron's clan is the leader (variant: rivals pay a small consolation).
- Breaking your oath mid-summer is allowed, at a real cost: lose part of the hall, pay silver, or lose a day.
- Collapse still pays on your smallest pile, so staying neutral and engineering a collapse remains a valid alternative.
Implement behind a switch, with every number a named constant.

### 8.4 Other open questions [OPEN]
- Is the automatic clock (the "idler" framing at 1× / 2×) better than turn-by-turn play?
- Can buying trophies end a summer too early (3 abandoned islands)? Good tension or a trap?
- Is collapse at 8 × the smallest pile too strong once the economy is fixed?
- Variety between games: the start is currently identical every time. Candidates: clan temperaments (different raid rules per clan), weather or event days, varied island layouts. Nothing chosen.
- Final title.

## 9. Development phases

Do them in order. Each phase ends with tests passing, a production build, and a short summary for the owner listing anything flagged [OPEN].

### Phase 1: Theme pass (no rule changes)
- New visual identity, the sea map, clans, flotillas, ships, the trophy hall, and the copy and guide in the merchant's voice.
- Raid animation as ships and waves (6.1), always-visible forecast (6.3), and the ledger log.
- **Acceptance:** `engine.js` behaviour unchanged (existing tests pass untouched); every rule in section 5 is still visible and explained in fiction; works offline, in portrait, and with reduced motion.

### Phase 2: Measurement
- Solver / beam harness and a balance report (8.2). No tuning without owner sign-off.

### Phase 3: Experiments
- Patron (8.3) behind a switch, plus any economy knobs the owner chooses. Add tests for each.

### Phase 4: Variety and content [OPEN until the owner chooses]
- Whatever the owner picks from 8.4.

## 10. Engineering constraints

- Keep `engine.js` **pure and deterministic**: no DOM, no time, no unseeded randomness. If randomness is added, seed it and store the seed in the state.
- Every new rule gets a test in `test/`. Existing tests must keep passing; change a test only when a rule deliberately changes, and say so.
- **Saves:** the save format is versioned (see `shell.js`). If the state shape changes, bump the version and either migrate old saves or reset them cleanly. Never crash on an old save.
- Offline PWA: all fonts and art must be bundled locally and licensed, with credits added to the repo. No external network requests at runtime.
- Portrait mobile first (narrow screens and short heights). Touch targets at least 44 px. Respect `prefers-reduced-motion`. Keep ARIA labels meaningful in fiction.
- `shell.js` and `style.css` are shared with sibling prototypes in other repositories. Changes here won't propagate, so keep this game's styling scoped under `body.hermes` (or rename the scope as part of the theme pass).
- Publishing: pushing to `main` runs `.github/workflows/deploy.yml`, which detects the repository's Pages source.

## 11. Non-goals

- No direct control of a clan and no combat you fight yourself. You never command a war band.
- No multiplayer.
- No copying of Pax Pamir (the original inspiration for the dominance check) or of any other game's names, cards, map or art.
- No jokes in the writing (see section 2).
