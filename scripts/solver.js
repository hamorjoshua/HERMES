// Exhaustively summarize one summer for every possible opening balance.
// All actions, raid selection, captures, resets and winter winners come from
// the engine. Only the bookkeeping for money and inventory is factored out.
import {initialState, march, simulateAction, stepTick, valuation} from '../src/engine.js';

const price = 3;
const days = 12;
const strength = nodes => nodes.reduce((sum,n) => sum+n.strength,0);
// Empty or one of 3 owners with 1..6 defenders. All empty islands are unstable.
const boardKey = nodes => nodes.reduce((key,n) => key*19+(n.owner??0)*6+n.strength,0);
// Even 36 sales cannot pay for 32 trophies.
const unit = [1,32,1024];
const inventory = key => unit.map(place => Math.floor(key/place)%32);

// A path that needs no more opening silver and leaves at least as much at
// the same position can replace another path for every possible suffix.
// Most positions need just one label. Keep alternatives as a linked list.
function insert(table,key,need,net,line,move) {
  const head=table.get(key);
  for (let p=head;p;p=p.next) {
    if (p.need<=need && p.net>=net) return;
  }
  const item={need,net,line:line+move,next:head};
  let prev=item;
  while (prev.next) {
    const p=prev.next;
    if (need<=p.need && net>=p.net) prev.next=p.next;
    else prev=p;
  }
  table.set(key,item);
}

function position(map,nodes) {
  const key=boardKey(nodes);
  if (!map.has(key)) map.set(key,{nodes,labels:new Map()});
  return map.get(key).labels;
}

// Digits are island purchases, + is a day with a sale, - a day without.
// Finishing on a digit means the purchase itself closed the summer.
export function summer(opening, daysLeft=days) {
  const results=new Map();
  const valuations=new Map();
  let current=new Map();
  position(current,opening).set(0,{need:0,net:0,line:''});
  for (let tick=days-daysLeft+1;tick<=days;tick++) {
    // Same-day orders strictly lower total island strength. Visit in that
    // order so a position is complete when expanded, including multi-buys.
    const levels=Array.from({length:37},()=>new Map());
    for (const [key,pos] of current) levels[strength(pos.nodes)].set(key,pos);
    current=new Map();
    for (let level=36;level>=0;level--) {
      for (const {nodes,labels} of levels[level].values()) {
        // Probe with enough cash to make a purchase. The actual affordability
        // requirement is carried by each path below. Reset fleet placement
        // because every crossing is reachable for free before the next raid.
        // The last summer keeps the final board intact for valuation.
        const s={...initialState(),era:3,nodes,tick,cash:price};
        function expand(probe,move,added=0) {
          const next=probe(s);
          const change=next.cash-price;
          const closed=next.status!=='playing';
          let target,values;
          if (closed) {
            const {winner}=next.lastEra;
            // A given winner always induces the same opening and scoring
            // rule. Query the reset once, and score each inventory once.
            if (!results.has(winner)) {
              const reset=probe({...s,era:1});
              results.set(winner,{opening:reset.nodes,points:new Map()});
              valuations.set(winner,new Map());
            }
            target=results.get(winner).points;
            values=valuations.get(winner);
          } else {
            target=position(added ? levels[level-1] : current,next.nodes);
          }
          for (const [vault,head] of labels) {
            let key=vault+added;
            if (closed) {
              if (!values.has(key)) values.set(key,valuation({nodes:next.nodes,vault:inventory(key)}).points);
              key=values.get(key);
            }
            for (let p=head;p;p=p.next) {
              const net=p.net+change;
              insert(target,key,Math.max(p.need,-net),net,p.line,move);
            }
          }
        }
        nodes.forEach((n,id)=>{
          if (n.owner!==null) expand(x=>simulateAction(x,{type:'siphon',id}),String(id),unit[n.owner]);
        });
        const {edge,force}=march(s);
        // Skipping a one-ship sale gives the same landing and less silver.
        if (edge===null || force>1) expand(stepTick,'-');
        if (edge!==null) expand(x=>stepTick(simulateAction(x,{type:'park',id:edge})),'+');
      }
      levels[level].clear();
    }
  }
  return results;
}

// All paths with the same three (winner, payout) pairs count once.
// For each prefix we can keep its richest realization, since only the last
// winner and the purse constrain what can happen next summer.
export function solve() {
  const start=initialState();
  const cache=new Map();
  let profiles=[{cash:start.cash,score:0,history:[],opening:start.nodes}];
  for (let era=1;era<=3;era++) {
    const next=[];
    for (const profile of profiles) {
      const key=boardKey(profile.opening);
      if (!cache.has(key)) cache.set(key,summer(profile.opening));
      for (const [winner,{opening,points}] of cache.get(key)) {
        for (const [payout,head] of points) {
          let best;
          for (let p=head;p;p=p.next) {
            if (p.need<=profile.cash && (!best || p.net>best.net)) best=p;
          }
          if (!best) continue;
          const cash=profile.cash+best.net;
          const history=[...profile.history,{winner,points:payout,cash,line:best.line}];
          next.push({cash,score:profile.score+payout,history,opening});
        }
      }
    }
    profiles=next;
  }
  return profiles.map(({cash,score,history})=>({cash,score,history})).sort((a,b)=>b.score-a.score || b.cash-a.cash);
}
