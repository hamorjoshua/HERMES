# Hermes: Brokerage Idler: design notes

Living brainstorm doc. Started as an attempt at a mobile, single-player take on Pax Pamir-style coalition play.

## Pitch
Three powers (A, B, C) fight over a six-node ring on their own. You are not one of them. You are a broker who profits from the war by steering it from outside.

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
