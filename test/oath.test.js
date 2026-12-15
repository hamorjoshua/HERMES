import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState, legal, oathPrice, simulateAction, stepTick, trophyPrice, valuation} from '../src/engine.js';
import {forecast, order, restore, start, winter} from '../src/records.js';
import {day} from '../scripts/play.js';

const game=()=>initialState({sworn:true});
const swear=id=>({type:'oath',id});
const buy=id=>({type:'siphon',id});

test('classic is the default and cannot receive oath orders',()=>{
  const s=initialState();
  assert.ok(!('oath' in s));
  assert.equal(legal(s,swear(0)),false);
  assert.equal(simulateAction(s,swear(0)),s);
  assert.equal(trophyPrice(s,0),3);
  assert.deepEqual(start(),{game:s,entries:[]});
});

test('the free choice survives mooring and expires after the first purchase or day',()=>{
  const s=game();
  assert.equal(oathPrice(s),0);
  const moored=simulateAction(s,{type:'park',id:5});
  assert.equal(oathPrice(moored),0);
  for (const id of [null,undefined,-1,3,0.5,'1']) assert.equal(legal(s,swear(id)),false);
  const pledged=simulateAction(moored,swear(0));
  assert.equal(pledged.cash,2);
  assert.equal(pledged.oath.patron,0);
  assert.equal(legal(pledged,swear(0)),false);
  assert.equal(oathPrice(pledged),3);
  assert.equal(s.oath.patron,null);
  const late=stepTick(s);
  assert.equal(oathPrice(late),3);
  assert.ok(!legal(late,swear(2)));
  const neutral=simulateAction({...s,cash:6},buy(1));
  assert.equal(neutral.cash,3);
  assert.equal(simulateAction(neutral,swear(2)).cash,0);
});

test('prices follow the current island owner and are checked before purchase',()=>{
  const s=simulateAction(game(),swear(0));
  assert.equal(legal(s,buy(2)),false);
  assert.equal(simulateAction(s,buy(2)),s);
  const patron=simulateAction(s,buy(0));
  assert.equal(patron.cash,0);
  assert.deepEqual(patron.vault,[1,0,0]);
  assert.equal(patron.nodes[0].strength,2);
  s.nodes[0].owner=1;
  assert.equal(trophyPrice(s,s.nodes[0].owner),4);
  assert.equal(legal({...s,cash:3},buy(0)),false);
  const rival=simulateAction({...s,cash:4},buy(0));
  assert.equal(rival.cash,0);
  assert.deepEqual(rival.vault,[0,1,0]);
});

test('changing patron and renouncing each cost silver without repricing past purchases',()=>{
  let run=start(true);
  run.game.cash=12;
  run=order(run,swear(0));
  run=order(run,buy(0));
  const prior=run;
  assert.equal(legal(run.game,swear(0)),false);
  run=order(run,swear(1));
  assert.equal(run.game.cash,7);
  assert.equal(prior.game.cash,10);
  assert.equal(prior.game.oath.patron,0);
  assert.match(run.entries.at(-1).text,/Hrafn.*Fjeld.*−3 silver/);
  run=order(run,buy(0));
  assert.deepEqual(run.entries.filter(e=>e.purchase).map(e=>e.purchase.price),[2,4]);
  assert.equal(run.game.cash,3);
  run=order(run,swear(null));
  assert.equal(run.game.cash,0);
  assert.equal(run.game.oath.patron,null);
  assert.equal(oathPrice(run.game),3);
  assert.equal(trophyPrice(run.game,1),3);
  assert.deepEqual(run.game.vault,[2,0,0]);
  assert.equal(order(run,swear(0)),run);
});

test('only the patron pays for dominance, but any winner starts weaker next summer',()=>{
  for (const patron of [0,1,null]) {
    const s=simulateAction(game(),swear(patron));
    s.tick=12;
    s.vault=[3,1,1];
    s.nodes[4].owner=s.nodes[5].owner=0;
    const points=patron===0?12:0;
    assert.deepEqual(valuation(s),{winner:0,points});
    const next=stepTick(s);
    assert.deepEqual(forecast(s)[0].next,next);
    assert.deepEqual(next.lastEra,{era:1,points,winner:0,patron});
    assert.equal(next.nodes[1].strength,1);
    assert.equal(next.score,points);
    assert.deepEqual(next.oath,{patron:null,open:true});
    assert.match(winter(next),/Hrafn leads/);
  }
});

test('the Thing pays equally under an oath and neutrality, including immediate collapse',()=>{
  for (const patron of [0,1,null]) {
    const s=simulateAction(game(),swear(patron));
    s.vault=[2,3,2];
    assert.deepEqual(valuation(s),{winner:null,points:16});
    s.cash=4;
    s.nodes[0].strength=1;
    for (const i of [3,5]) s.nodes[i]={owner:null,strength:0,unstable:true};
    const run=order({game:s,entries:[]},buy(0));
    assert.equal(run.game.score,16);
    assert.equal(run.game.cash,4-trophyPrice(s,0));
    assert.equal(run.game.era,2);
    assert.deepEqual(run.game.oath,{patron:null,open:true});
    assert.match(run.entries.at(-1).text,/The Thing · \+16 wealth/);
  }
});

test('the new save slot preserves oaths and prices and rejects invalid or mixed modes',()=>{
  const run=order(order(start(true),swear(1)),buy(2));
  const copy=JSON.parse(JSON.stringify(run));
  assert.deepEqual(restore(copy,true),run);
  assert.deepEqual(restore(copy),start());
  assert.deepEqual(restore(start(),true),start(true));
  for (const oath of [{patron:4,open:false},{patron:0,open:true},{patron:null,open:true},{}]) {
    copy.game.oath=oath;
    assert.deepEqual(restore(copy,true),start(true));
  }
});

test('three sworn summers can win and no oath can change after the final sale',()=>{
  let s=game();
  for(const [patron,line,points] of [[2,'++4+5+++5+++++4+',16],[1,'+233++3+++3++++002++',24],[0,'55+3++5+0++0+1++1+5+1+',28]]) {
    s=simulateAction(s,swear(patron));
    for(const move of line) {
      if(move==='+') s=day(s,true);
      else {
        assert.ok(legal(s,buy(+move)));
        s=simulateAction(s,buy(+move));
      }
    }
    assert.equal(s.lastEra.points,points);
    assert.equal(s.lastEra.patron,patron);
  }
  assert.equal(s.status,'won');
  assert.equal(s.score,68);
  assert.equal(legal(s,swear(1)),false);
  assert.equal(simulateAction(s,swear(null)),s);
});
