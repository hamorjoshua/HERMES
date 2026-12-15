# Hermes: Brokerage Idler: design notes

Living brainstorm doc. Started as an attempt at a mobile, single-player take on Pax Pamir-style coalition play.

## Pitch
Three powers (A, B, C) fight over a six-node ring on their own. You are not one of them. You are a broker who profits from the war by steering it from outside.

## Theme (working): merchant flotillas in a Viking-era archipelago
You are a seafaring merchant. Clans raid each other across a ring of islands every summer. You profit from the war twice: by selling to the raiders on the water, and by buying their arms on land.

| Mechanic | Fiction |
|---|---|
| Nodes | Islands, each held by a clan |
| Edges | Sea crossings |
| The three powers | Rival clans |
| March | A clan raids a neighbouring island across a crossing. Raids happen every tick whether or not you act |
| Parked token | A **flotilla**: a floating market (ale, food, rope, gear) moored on a crossing |
| Raid through your flotilla | The war band can't resist stopping. Some drink too long, trade gear away or straggle, so the raid lands one warrior short (−1). You keep the silver (+2) |
| Bump | The flotilla is sold out and moves on to the next crossing. If business was good (fewer than six flotillas), it splits in two |
| Siphon | **Buy trophies:** buy a clan's arms off one of its islands to hang in your hall. The island is weaker for it (−1) |
| Vault | Trophies in your hall, by clan |
| Hegemony | The winning clan's arms are the prized ones, so its trophies pay 4× |
| Unstable island | Burned and abandoned. Three burned islands means the sea has fallen into chaos and the summer ends |
| Collapse | No clear winner: the clans meet at the **Thing** (the assembly) and must exchange arms to make peace. Only the merchant holding everyone's weapons can supply the exchange, so complete sets count: 8 × your smallest pile |
| Era | One raiding summer. Three summers make a game |
| Vault reset | Each autumn, the season's trophies are sold at the winter market |
| Patron | The jarl you're sworn to. His men sell you arms cheaply, rival clans charge more, and breaking your oath carries a price |

**Character and tone.** The player is ethically questionable: a very opportunistic enterprise with a grim hobby. You profiteer off warring Vikings, selling them ale and rope on the way to a raid, while collecting their arms as trophies. Ideas for carrying that:
- A dry, ledger-like voice: raids, burned islands and dead war bands show up as line items and margins.
- The trophy hall is your pride, and slightly ghoulish: each piece labelled with whose it was and how it came to you.
- The irony at the Thing: when no clan wins, you sell the peace back to them with the weapons you bought off them during the war.
- The war is bad for everyone except you, and the game shouldn't pretend otherwise.

**The paradox is intentional.** Buying a clan's arms weakens it, and you need that same clan to win for its trophies to pay. Keep this tension; the theme explains it rather than removing it.

**One merchant, one decision.** The same flotilla that slows a raid also earns from it. So you can moor where you want to slow a clan, or where the most raids will pass for the most silver, and those aren't always the same crossing.

The name still fits: Hermes is the god of merchants and of travellers.

### Showing raids as ships
- A raid is drawn as ships leaving the attacking island, one ship per point of strength (half the island's strength, rounded down).
- With a flotilla on the crossing, the raiders stop to trade, so the fleet arrives **staggered** instead of all at once. The defenders face it piecemeal, so the raid counts as one ship weaker (the −1).
- Show the stagger: the raid lands in visible waves. The first ships beach while the rest are still tied up at the flotilla.
- Arriving ships meet the defenders. If more ships arrive than there are defenders, the island changes hands with the survivors. If they're equal, both sides are wiped out and the island burns. If fewer, the defenders are reduced.
- The flotilla then casts off to its next crossing (and splits if you have fewer than six).
- The forecast reads naturally: "4 ships from Ravnsey to Holm, and your flotilla is on that crossing."

**A single ship** can't arrive staggered: stopping at the flotilla only delays the whole army, so it still lands at full strength. This matches the current rule that a raid never drops below 1. You still earn the silver, and the flotilla still moves on.

Notes:
- Flotillas don't change which crossing a clan chooses. The forecast shows the next raid, and the skill is mooring where it will come.
- The Viking era is a historical setting, so there's no IP issue, but it's a popular one. Give it a distinct visual identity (e.g. woodcut or stitched-sail art rather than the usual horned-helmet look).

## Core loop
- Each tick, one power reinforces its weakest node and marches along its best edge.
- **Park** reserve tokens on edges. A march through a parked token is weakened by 1, the token is bumped onto a neighbouring edge, and you earn +2 cash.
- **Siphon** (3 cash): take a cube from a power's node into your vault for that power, which weakens the node. A node siphoned to 0 becomes unstable.
- An era ends after 12 ticks or once 3 nodes are unstable. Scoring:
  - **Hegemony** (one clear leader): 4 × your vault for the leader.
  - **Collapse** (tie, or 3+ unstable): 8 × your smallest vault.
- 3 eras, target 36.

## What's interesting
- **The dominance check survived the move to mobile.** Hegemony vs. collapse is the core of Pamir: you are betting on the *shape* of the outcome, not on owning a faction.
- **Two scoring paths pull against each other.** Back a winner, or keep things balanced and spread your bets. Siphoning feeds both.
- **Your interference is your income.** A bumped token both weakens the march and pays you. Elegant loop.
- The automated marches replace opponents, which suits single-player mobile.

## What isn't working yet
- **Money is too scarce.** You start with 2 cash, a bump pays +2, and a siphon costs 3. In a quick search I couldn't score more than 16 of 36 (that search was cut short, so it's not conclusive). With so few actions, the choice between the two scoring paths barely shows up.
- **Siphoning can end the era early.** Draining a node makes it unstable, and 3 unstable nodes end the era. That could be good tension, but right now it probably just cuts eras short.
- **No commitment.** You can fill any vault at any time and vaults reset every era, so you are spreading bets, not declaring loyalty. You never risk much by guessing wrong. In Pamir, the drama comes from *when you defect*.

## Ideas

### Patron (headline idea)
Bring back commitment and defection:
- Each era (or once for the whole run, with a cost to switch) you declare a **patron** power.
- Siphoning from your patron is cheap. Siphoning from rivals is expensive, or costs you standing with your patron.
- **Hegemony only pays if your patron is the leader.** Otherwise you get nothing, or a small consolation.
- **Defecting** (switching patron mid-era) is allowed but costs something real: lose part of the vault, pay cash, or skip a tick.
- Collapse still pays on your smallest vault, so "stay neutral and engineer a collapse" stays a valid alternative to picking a side.

Effects: parking and siphoning become ways to prop up your side or sabotage rivals. Choosing *when* to switch gives back the Pamir defection moment. Each siphon matters more, which also eases the money problem even if you can afford fewer of them.

### Other knobs
- Loosen money first: cheaper siphon (2), bigger bump payout (+3), or a trickle of +1 cash every few ticks.
- Let vault cubes carry partly into the next era (e.g. half), so loyalty builds up over the run.
- Make the march forecast more prominent: deciding where to park is the main skill, so the player should always see the next 2–3 marches.
- Possible "event" ticks (a power's border opens, a node revolts) for variety between runs. Right now every run is the same.

## Open questions
- Is the idler framing (auto-ticks at 1×/2×) helping, or would turn-by-turn play be better?
- Should collapse stay worth 8× the smallest vault, or does that make playing neutral too strong once money is fixed?
