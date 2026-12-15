# Phase 2 — The price of a missed crossing

The current rules allow **72 wealth**, twice the target of 36. A player can also earn **48** by repeating six purchases each summer. I recommend playtesting how players read the forecast before changing prices. A missed sale can change both the purse and the clan that holds the next trophy.

## What wins

The solver found 15,158 distinct three-summer results. **8,380 reach at least 36**, including 1,577 that finish exactly on 36. Three reach 72.

Here a strategy is the ordered sequence of three winter results, each defined by the leading clan or the Thing and the wealth earned that summer. This groups different purchases and moorings that pay the same way. All 64 sequences of three political outcomes have at least one winning plan. These counts measure the variety of reachable results. They cannot estimate a player's chance of winning.

| Summers ending at the Thing | Winning results | Highest wealth |
| ---: | ---: | ---: |
| 0 | 4,324 | 72 |
| 1 | 3,243 | 72 |
| 2 | 761 | 68 |
| 3 | 52 | 64 |

The three highest-scoring plans show why saving silver can matter. The second one carries 23 silver into the last summer and earns 40 there by completing five sets.

| First summer | Second summer | Third summer | Total |
| --- | --- | --- | ---: |
| Lind 16 | Fjeld 24 | Thing 32 | 72 |
| Lind 16 | Lind 16 | Thing 40 | 72 |
| Lind 20 | Fjeld 24 | Hrafn 28 | 72 |

## A repeatable 48

Each summer, buy one trophy at **Ravnøy on days 3, 6, 7, 8 and 9** and one at **Eidholm on day 10**. After any purchase, use the updated forecast and trade on every raid. Ravnøy changes hands, so those five purchases collect arms from Hrafn, Fjeld, Lind, Hrafn and Fjeld in order. Eidholm supplies the second Lind trophy. The Thing pays 16 each winter. Final balance is 20 silver.

For a sensitivity check, leave the same one day uncovered every summer, following the same purchase schedule wherever legal. Eleven of the twelve choices still earn 48. Skipping **day 4** each summer cuts the result to **24**. On the original route this is the only two-ship raid of the summer. The market staggers the fleet and changes the outcome ashore. The other eleven raids each sail with one ship.

## How often a player can act

A purchase opportunity is a playable day that opens with at least one legal trophy purchase. It counts once even if the merchant can afford several. A purchase that immediately ends the summer counts as a day, without adding a raid. Flotillas can always be moved for free.

Across 2,000 games per row, each policy buys one trophy whenever possible, then trades with the indicated probability on the updated route. Even a fully attentive merchant can afford a purchase on only **59–61% of days** under these policies. With 75% coverage that falls to **46–47%**.

| Purchase policy | Trade probability | Buys per game | Days able to buy | Mean wealth | Wins / 2,000 | Win rate |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Complete sets | 100% | 21.15 | 59.4% | 33.04 | 720 | 36.00% |
| Complete sets | 90% | 19.28 | 54.3% | 32.44 | 627 | 31.35% |
| Complete sets | 75% | 16.45 | 46.1% | 28.77 | 268 | 13.40% |
| Follow the leader | 100% | 21.59 | 61.0% | 28.71 | 436 | 21.80% |
| Follow the leader | 90% | 19.44 | 55.1% | 25.46 | 196 | 9.80% |
| Follow the leader | 75% | 16.57 | 46.5% | 21.76 | 32 | 1.60% |
| Random island | 100% | 21.09 | 61.1% | 25.61 | 315 | 15.75% |
| Random island | 90% | 19.23 | 55.3% | 22.79 | 157 | 7.85% |
| Random island | 75% | 16.47 | 46.8% | 18.52 | 42 | 2.10% |

- **Complete sets** prefers a clan with the fewest trophies in the hall among clans still holding islands. **Follow the leader** prefers the clan with the most islands. Both then prefer the strongest eligible garrison and break remaining ties uniformly across islands. **Random island** chooses any legal island uniformly.
- The simulated merchant deliberately covers or skips each raid regardless of prior displacement. Each trial uses a seeded stream for ties and coverage. These are simple strategies with no lookahead or saving, and the rates describe simulations only. Human attention, time pressure and learning require playtests.
- With perfect coverage, purchases close 7.5% of summers for the sets policy and 13.0% for the leader policy. The Thing settles 71.1% and 73.4% of their summers respectively. Buying from leaders often contributes to the tie that makes a balanced hall valuable.

## Reproduce and audit

Run `npm run balance` on Node 22.12+ or 24+. Allow a few minutes for the exact search and all 18,000 simulations. `npm run balance -- --sample-only` skips the search. `npm run --silent balance -- --all > plans.json` also exports one verified plan per result.

A plan has one string per summer. A digit buys a trophy at the given zero-based island in [map order](src/art.js). A plus advances a day with a sale, a minus advances without one. A final digit means the purchase closed the summer. Winner IDs 0, 1 and 2 are Hrafn, Fjeld and Lind. A null winner means the Thing.

1. [The solver](scripts/solver.js) uses the engine to explore every legal island purchase, including same-day purchases. It evaluates the raid after purchases. A flotilla can be recalled and placed on any free crossing at no cost. Only trading on the chosen route matters. Skipping trade on a lone ship always leaves less silver for the same landing.
2. At a fixed day, board and inventory, each path records the least starting silver it requires and its net change in silver. A path can be discarded if another needs no more starting silver and leaves at least as much money. All subsequent choices remain affordable. Winter resets the hall and board, with only the winning clan affecting the next layout. For each winter history the richest continuation therefore covers every possible future result.
3. [The replay](scripts/play.js) runs one retained plan for **every** history through the full engine, including actual flotilla displacement, legal purchases, resets and cash carryover. [The tests](test/balance.test.js) also compare the solver with direct enumeration on a two-day position at seven opening balances, replay a 72 and check the repeating plan and missed trades.

The search assumes the current costs, one raid per day, free repositioning, three summers and current scoring. Revisit those assumptions if rules change. No gameplay settings changed in Phase 2.

## Open for playtesting

Keep the price of 3 and sale income of 2 for the first playtest. Ask players to explain the day-four landing and watch whether they check the route again after buying. Compare manual and automatic play, record accidental early endings, and check whether repeated sets crowd out other strategies. Economy changes, the value of sets, timing, variety and the final title remain owner decisions. The patron experiment belongs to Phase 3.
