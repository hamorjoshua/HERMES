import test from 'node:test';
import assert from 'node:assert/strict';
import {advance, forecast, migrate, order, raid, restore, start} from '../src/records.js';
import {initialState, stepTick} from '../src/engine.js';

test('a draft shows the sale without changing the saved forecast',()=>{
  const run=start();
  const draft=order(run,{type:'park',id:5});
  const days=forecast(draft.game);
  assert.equal(days.length,3);
  assert.equal(days[0].raid.trade,true);
  assert.equal(days[0].raid.landed,1);
  assert.equal(days[0].next.cash,4);
  assert.deepEqual(days[1].next,stepTick(stepTick(draft.game)));
  assert.deepEqual(run,start());
});

test('the landing account matches the engine for each fleet and garrison size',()=>{
  for(let strength=2;strength<=6;strength++) {
    for(let defenders=0;defenders<=6;defenders++) {
      for(const trade of [false,true]) {
        const s=initialState();
        s.nodes[0].strength=strength;
        s.nodes[1].strength=1;
        for(const id of [2,4,5]) s.nodes[id].strength=defenders;
        if(trade) s.parked=[raid(s).edge];
        const m=raid(s), next=stepTick(s);
        assert.equal(m.force,Math.floor(strength/2));
        assert.equal(m.trade,trade);
        assert.equal(next.nodes[m.v].owner,m.owner);
        assert.equal(next.nodes[m.v].strength,m.remaining);
      }
    }
  }
});

test('a purchase ending summer belongs to the old inventory and precedes the sale',()=>{
  const run=start(), s=run.game;
  s.cash=5;
  s.nodes[0].strength=1;
  s.vault=[0,1,1];
  for (const i of [3,5]) s.nodes[i]={owner:null,strength:0,unstable:true};
  const next=order(run,{type:'siphon',id:0});
  assert.equal(next.game.era,2);
  assert.deepEqual(next.entries[0].purchase,{owner:0,id:0,strength:1});
  assert.deepEqual(next.entries.map(e=>e.era),[1,1]);
  assert.match(next.entries[1].text,/8 wealth/);
  assert.equal(run.entries.length,0);
});

test('the forecast stops at winter, with the last raid recorded before reset',()=>{
  const run=start();
  run.game.tick=12;
  assert.equal(forecast(run.game).length,1);
  const {entries}=advance(run);
  assert.match(entries[0].text,/ship/);
  assert.match(entries[1].text,/Winter/);
  assert.equal(entries[1].tick,12);
});

test('old saves preserve inventory without inventing purchases',()=>{
  const game=initialState();
  game.vault=[1,2,3];
  const run=restore(migrate(game));
  assert.deepEqual(run.game.vault,[1,2,3]);
  assert.ok(run.entries.every(e=>!e.purchase));
});

test('damaged saves reset cleanly while a current ledger survives a round trip',()=>{
  const run=advance(order(start(),{type:'park',id:5}));
  const saved=JSON.parse(JSON.stringify(run));
  assert.deepEqual(restore(saved),saved);
  assert.deepEqual(restore(migrate({era:1,tick:1})),start());
  assert.deepEqual(restore({...saved,entries:[null]}),start());
});

test('a clan with no holdings has no crossing or sale',()=>{
  const run=start();
  run.game.nodes[0].owner=run.game.nodes[1].owner=2;
  const m=raid(run.game);
  assert.equal(m.edge,null);
  assert.match(m.log,/no ships/);
  assert.equal(advance(run).game.cash,run.game.cash);
});
