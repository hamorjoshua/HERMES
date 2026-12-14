import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState,stepTick,simulateAction,legal,march,valuation} from '../src/engine.js';
test('reinforce before targeting, deterministic tie breaks and brokerage displacement',()=>{
 const s=initialState();const m=march(s);
 assert.deepEqual(m,{power:0,reinforce:1,edge:5,u:0,v:5,force:1});
 const p=simulateAction(s,{type:'park',id:m.edge}),before=structuredClone(p),n=stepTick(p);
 assert.deepEqual(p,before);assert.equal(n.cash,4);assert.deepEqual(n.parked,[0,4]);
 assert.equal(n.reserve,1);assert.equal(n.nodes[5].strength,1);
});
test('a siphon can trigger an early collapse; cash and tokens survive the reset',()=>{
 const s=initialState();s.cash=5;s.vault=[0,1,1];
 for(const i of [3,5])s.nodes[i]={owner:null,strength:0,unstable:true};
 s.nodes[0].strength=1;
 const n=simulateAction(s,{type:'siphon',id:0});
 assert.equal(n.era,2);assert.equal(n.score,8);assert.equal(n.cash,2);assert.deepEqual(n.vault,[0,0,0]);
});
test('sole node leader scores only its vault and starts weaker next era',()=>{
 const s=initialState();s.tick=12;s.nodes[4].owner=0;s.nodes[5].owner=0;s.vault=[3,2,1];
 assert.deepEqual(valuation(s),{winner:0,points:12});const n=stepTick(s);
 assert.equal(n.score,12);assert.equal(n.nodes[1].strength,1);
});
test('36 points are attainable under the three-era contract',()=>{
 let s=initialState();
 for(const id of [null,0,null,4,5,3,null,null,3,0,0,3,null,5,1,null,2,3,null,2,3,null,null,3,5,1,3,null,0,null,5,null]){
   if(id!==null){const a={type:'siphon',id};assert.ok(legal(s,a));s=simulateAction(s,a);}
   const edge=march(s).edge;
   if(edge!==null && !s.parked.includes(edge)){
     if(!s.reserve)s=simulateAction(s,{type:'recall',id:s.parked[0]});
     s=simulateAction(s,{type:'park',id:edge});
   }
   s=stepTick(s);
   assert.ok(s.reserve+s.parked.length<=6);
 }
 assert.equal(s.score,36);assert.equal(s.status,'won');
});
