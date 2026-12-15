import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState,legal,march,simulateAction,stepTick} from '../src/engine.js';
import {day,play,replay} from '../scripts/play.js';
import {summer} from '../scripts/solver.js';

// Independent small search. Try every purchase ordering and BOTH trade
// choices, including declining a lone ship. Do not merge intermediate states.
function brute(s,results=new Map()) {
  if (s.status!=='playing') {
    const key=s.lastEra.winner+'/'+s.lastEra.points;
    results.set(key,Math.max(s.cash,results.get(key)??-1));
    return results;
  }
  for (let id=0;id<6;id++) {
    const a={type:'siphon',id};
    if (legal(s,a)) brute(simulateAction(s,a),results);
  }
  const {edge}=march(s);
  // Reset the fleet at the start of each day with actual recalls.
  for (const id of s.parked) s=simulateAction(s,{type:'recall',id});
  if (edge!==null) brute(stepTick(simulateAction(s,{type:'park',id:edge})),results);
  return brute(stepTick(s),results);
}

test('summer summaries match direct search with early ends, savings and multiple orders',()=>{
  const s=initialState();
  s.era=3;
  s.tick=11;
  s.nodes[2].strength=4;
  s.nodes[0].strength=s.nodes[3].strength=1;
  s.nodes[5]={owner:null,strength:0,unstable:true};
  const outcomes=summer(s.nodes,2);
  for (const cash of [0,1,2,3,4,6,9]) {
    const actual=new Map();
    for (const [winner,{points}] of outcomes) {
      for (const [payout,head] of points) {
        for (let p=head;p;p=p.next) {
          if (p.need>cash) continue;
          const key=winner+'/'+payout;
          actual.set(key,Math.max(cash+p.net,actual.get(key)??-1));
        }
      }
    }
    assert.deepEqual(actual,brute({...s,cash}));
  }
});

test('trade can be secured with no reserve or declined on an occupied route',()=>{
  const s={...initialState(),reserve:0,parked:[1,2]};
  assert.equal(day(s,true).cash,4);
  assert.equal(day({...s,parked:[1,5]},false).cash,2);
  assert.deepEqual(s.parked,[1,2]);
});

test('the maximum score witness is legal through all winter resets',()=>{
  const s=replay([
    {winner:2,points:16,cash:14,line:'++4+5+++5+++++4+'},
    {winner:1,points:24,cash:14,line:'+233++3+++3++++002++'},
    {winner:null,points:32,cash:2,line:'55+00+0+++0+0+0+0+0+0+0+'}
  ]);
  assert.equal(s.score,72);
  assert.equal(s.status,'won');
});

test('repeating one complete-set plan wins with silver to spare',()=>{
  const history=[8,14,20].map(cash=>({cash,winner:null,points:16,line:'++0+++0+0+0+0+4+++'}));
  const s=replay(history);
  assert.equal(s.score,48);
  assert.deepEqual(s.vault,[2,2,2]);
  assert.throws(()=>replay([{...history[0],line:'0+'}]),/Illegal purchase/);
});

test('seeded policies reproduce and count actual chances to buy',()=>{
  const full=play('sets',1,12345);
  assert.deepEqual(full,play('sets',1,12345));
  assert.equal(full.sales,full.raids);
  assert.ok(full.affordable<full.days && full.days<=36);
  const none=play('sets',0,12345);
  assert.equal(none.affordable,0);
  assert.equal(none.score,0);
});

test('missing the day-four trade disrupts the repeating plan',()=>{
  // Hold the purchase schedule fixed. Skip the same day each summer.
  for (let miss=1;miss<=12;miss++) {
    let s=initialState();
    while (s.status==='playing') {
      const era=s.era;
      if ([3,6,7,8,9,10].includes(s.tick)) {
        const purchase={type:'siphon',id:s.tick===10 ? 4 : 0};
        if (legal(s,purchase)) s=simulateAction(s,purchase);
      }
      if (s.era===era && s.status==='playing') {
        s=day(s,s.tick!==miss && march(s).edge!==null);
      }
    }
    assert.equal(s.score,miss===4 ? 24 : 48);
  }
});
