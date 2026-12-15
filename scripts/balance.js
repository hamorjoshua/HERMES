import assert from 'node:assert/strict';
import {replay,sample} from './play.js';
import {solve} from './solver.js';

const args=new Set(process.argv.slice(2));
const report={};
if (!args.has('--sample-only')) {
  console.error('Enumerating winter outcomes and replaying every retained plan…');
  const profiles=solve();
  const histogram={};
  for (const {history,score,cash} of profiles) {
    const end=replay(history);
    assert.equal(end.score,score);
    assert.equal(end.cash,cash);
    assert.equal(end.status,score>=36?'won':'lost');
    histogram[score]=(histogram[score]??0)+1;
  }
  const winning=profiles.filter(p=>p.score>=36);
  const pattern=p=>p.history.map(h=>h.winner??'T').join('');
  const patterns=new Set(winning.map(pattern));
  const collapses=[0,1,2,3].map(n=>winning.filter(p=>p.history.filter(h=>h.winner===null).length===n).length);
  report.exact={profiles:profiles.length,winning:winning.length,exactTarget:histogram[36]??0,
    winnerPatterns:patterns.size,winningByCollapseCount:collapses,histogram,
    maximum:profiles[0],targetExample:profiles.find(p=>p.score===36)};
  if (args.has('--all')) report.plans=profiles;
}
console.error('Simulating purchase and trading policies…');
report.samples=['sets','leader','any'].flatMap(policy=>[1,.9,.75].map(rate=>sample(policy,rate)));
console.log(JSON.stringify(report,null,2));
