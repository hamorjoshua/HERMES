import {initialState, legal, march, simulateAction, stepTick} from '../src/engine.js';

// At most one recall or mooring is necessary. Other parked flotillas never
// affect route selection, the strength of this landing or the next choice.
export function day(s,trade) {
  const {edge}=march(s);
  if (edge===null) {
    if (trade) throw new Error('Cannot trade without a raid');
  } else if (s.parked.includes(edge)!==trade) {
    if (trade && !s.reserve) s=simulateAction(s,{type:'recall',id:s.parked[0]});
    s=simulateAction(s,{type:trade?'park':'recall',id:edge});
  }
  return stepTick(s);
}

// Replay against the unmodified engine with the actual purse, inventory,
// displaced flotillas and winter resets. Fail on a single invalid order.
export function replay(history) {
  let s=initialState();
  for (const {line,winner,points,cash} of history) {
    const era=s.era;
    for (const move of line) {
      if (s.era!==era || s.status!=='playing') throw new Error('Orders after winter');
      if (move==='+' || move==='-') s=day(s,move==='+');
      else {
        const action={type:'siphon',id:Number(move)};
        if (!/^[0-5]$/.test(move) || !legal(s,action)) throw new Error('Illegal purchase');
        s=simulateAction(s,action);
      }
    }
    if (s.lastEra?.era!==era || s.lastEra.winner!==winner || s.lastEra.points!==points || s.cash!==cash) {
      throw new Error('Winter mismatch on '+line);
    }
  }
  return s;
}

function randomStream(seed) {
  let x=seed;
  return () => {
    x^=x<<13;
    x^=x>>>17;
    x^=x<<5;
    return (x>>>0)/2**32;
  };
}

function choose(s,ids,policy,roll) {
  if (policy!=='any') {
    const count=s.vault.map((_,i)=>s.nodes.filter(n=>n.owner===i).length);
    const rank=id=>{
      const {owner,strength}=s.nodes[id];
      const priority=policy==='sets' ? -s.vault[owner] : count[owner];
      return priority*10+strength;
    };
    const top=Math.max(...ids.map(rank));
    ids=ids.filter(i=>rank(i)===top);
  }
  return ids[Math.floor(roll*ids.length)];
}

// One opportunity is the start of a playable day. A purchase that immediately
// closes summer counts once, with no invented raid on that day.
export function play(policy,coverage,seed) {
  const random=randomStream(seed);
  const stats={days:0,affordable:0,raids:0,sales:0,earlyBuys:0,earlyRaids:0,collapses:0};
  let s=initialState();
  while (s.status==='playing') {
    const era=s.era, tick=s.tick;
    const roll=random(), sale=random()<coverage;
    stats.days++;
    const ids=s.nodes.map((_,id)=>id).filter(id=>legal(s,{type:'siphon',id}));
    if (ids.length) {
      stats.affordable++;
      s=simulateAction(s,{type:'siphon',id:choose(s,ids,policy,roll)});
    }
    if (s.era!==era || s.status!=='playing') stats.earlyBuys++;
    else {
      const raid=march(s).edge!==null;
      if (raid) stats.raids++;
      if (raid && sale) stats.sales++;
      s=day(s,raid && sale);
      if (tick<12 && s.lastEra?.era===era) stats.earlyRaids++;
    }
    if (s.lastEra?.era===era && s.lastEra.winner===null) stats.collapses++;
  }
  return {...stats,score:s.score};
}

export function sample(policy,coverage,n=2000) {
  // Spread adjacent trial numbers over the 32-bit seed space.
  const runs=Array.from({length:n},(_,i)=>play(policy,coverage,Math.imul(i+1,0x9e3779b1)));
  const sum=field=>runs.reduce((total,r)=>total+r[field],0);
  const scores=runs.map(r=>r.score).sort((a,b)=>a-b);
  const mean=field=>Number((sum(field)/n).toFixed(2));
  const pct=(a,b)=>Number((100*a/b).toFixed(1));
  return {policy,coverage,n,days:mean('days'),buys:mean('affordable'),
    affordablePct:pct(sum('affordable'),sum('days')),raids:mean('raids'),sales:mean('sales'),
    purchaseEndPct:pct(sum('earlyBuys'),3*n),raidEndPct:pct(sum('earlyRaids'),3*n),
    collapsePct:pct(sum('collapses'),3*n),meanScore:mean('score'),
    median:scores[Math.floor(n/2)],p90:scores[Math.ceil(.9*n)-1],best:scores.at(-1),
    wins:scores.filter(score=>score>=36).length};
}
