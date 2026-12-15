export const edges = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[0,2],[2,4],[4,0]];
export const letters = ['A','B','C'];
// Playtest terms. Classic games have no oath field and retain their rules.
export const TERMS = Object.freeze({
  standard: 3, patron: 2, rival: 4, change: 3, opening: 0,
  dominance: 4, unmatched: 0, set: 8
});
const newOath = () => ({patron:null,open:true});
export function trophyPrice(s,owner) {
  if (s.oath?.patron==null) return TERMS.standard;
  return s.oath.patron===owner ? TERMS.patron : TERMS.rival;
}
export function oathPrice(s) {
  return s.oath.open ? TERMS.opening : TERMS.change;
}
export function paysLeader(s,leader) {
  return !s.oath || s.oath.patron===leader;
}

function nodes(penalty = null) {
  return Array.from({length:6},(_,i) => ({owner:Math.floor(i/2), strength:i%2 ? (Math.floor(i/2)===penalty ? 1:2):3, unstable:false}));
}
export function initialState({sworn=false}={}) {
  const state={nodes:nodes(), era:1, tick:1, cash:2, reserve:2, parked:[], vault:[0,0,0], score:0, status:'playing', note:'', lastEra:null};
  if (sworn) state.oath=newOath();
  return state;
}
export function valuation(s) {
  const counts = letters.map((_,p) => s.nodes.filter(n => n.owner===p).length);
  const best = Math.max(...counts);
  const leader = counts.indexOf(best);
  const collapse = s.nodes.filter(n => n.unstable).length>=3 || counts.filter(n => n===best).length!==1;
  if (collapse) return {winner:null,points:TERMS.set*Math.min(...s.vault)};
  // The actual leader still receives next summer's garrison penalty,
  // even when the merchant backed a rival and earned nothing.
  return {winner:leader,points:paysLeader(s,leader) ? TERMS.dominance*s.vault[leader] : TERMS.unmatched};
}
function checkEra(s) {
  const {winner,points} = valuation(s);
  s.score += points;
  s.lastEra = {era:s.era,points,winner};
  if (s.oath) s.lastEra.patron=s.oath.patron;
  s.note = (winner===null?'Collapse':letters[winner]+' hegemony')+' · +'+points+' points.';
  if (s.era===3) { s.status = s.score>=36 ? 'won' : 'lost'; return; }
  s.era++; s.tick=1; s.nodes=nodes(winner);
  if (s.oath) s.oath=newOath();
  s.vault=[0,0,0]; s.reserve+=s.parked.length; s.parked=[];
}
export function legal(s,a) {
  if (s.status!=='playing') return false;
  if (a.type==='oath') {
    const valid=a.id===null || (Number.isInteger(a.id) && a.id>=0 && a.id<letters.length);
    return !!s.oath && valid && a.id!==s.oath.patron && s.cash>=oathPrice(s);
  }
  if (a.type==='siphon') {
    const node=s.nodes[a.id];
    return node?.owner!=null && node.strength>=1 && s.cash>=trophyPrice(s,node.owner);
  }
  if (!edges[a.id]) return false;
  if (a.type==='park') return s.reserve>0 && !s.parked.includes(a.id);
  return a.type==='recall' && s.parked.includes(a.id);
}
export function simulateAction(s,a) {
  if (!legal(s,a)) return s;
  const n=structuredClone(s);
  if (a.type==='oath') {
    n.cash-=oathPrice(s);
    n.oath={patron:a.id,open:false};
    n.note=a.id===null?'Oath released.':'Oath sworn to '+letters[a.id]+'.';
  }
  if (a.type==='park') { n.reserve--; n.parked.push(a.id); n.note='Token parked.'; }
  if (a.type==='recall') { n.reserve++; n.parked=n.parked.filter(id => id!==a.id); n.note='Token recalled.'; }
  if (a.type==='siphon') {
    const node=n.nodes[a.id];
    if (n.oath) n.oath.open=false;
    n.cash-=trophyPrice(s,node.owner); n.vault[node.owner]++; node.strength--;
    n.note='One cube deposited for '+letters[node.owner]+'.';
    if (!node.strength) { node.owner=null; node.unstable=true; }
    if (n.nodes.filter(v => v.unstable).length>=3) checkEra(n);
  }
  return n;
}
export function march(s) {
  const power=(s.tick-1)%3;
  const holdings=s.nodes.map((node,id) => ({...node,id})).filter(n => n.owner===power).sort((a,b) => a.strength-b.strength || a.id-b.id);
  if (!holdings.length) return {power,reinforce:null,edge:null};
  const reinforce=holdings[0].id;
  const strength=id => Math.min(6,s.nodes[id].strength+Number(id===reinforce));
  let target={power,reinforce,edge:null}, max=-Infinity;
  edges.forEach((pair,edge) => {
    let [u,v]=pair;
    if (s.nodes[u].owner!==power) [u,v]=[v,u];
    if (s.nodes[u].owner!==power || s.nodes[v].owner===power || strength(u)<2) return;
    const diff=strength(u)-strength(v);
    if (diff>max) { max=diff; target={power,reinforce,edge,u,v,force:Math.floor(strength(u)/2)}; }
  });
  return target;
}
function bump(s,m) {
  const total=s.parked.length+s.reserve;
  s.cash+=2; s.parked=s.parked.filter(id => id!==m.edge);
  // Displace onto a different incident edge. Excess tokens wait in reserve.
  const vacancies=edges.map((_,i) => i).filter(i => i!==m.edge && !s.parked.includes(i) && edges[i].some(v => v===m.u || v===m.v));
  for (let i=0;i<(total<6?2:1);i++) {
    if (vacancies.length) s.parked.push(vacancies.shift());
    else s.reserve++;
  }
}
export function stepTick(s) {
  if (s.status!=='playing') return s;
  const n=structuredClone(s), m=march(s);
  if (n.oath) n.oath.open=false;
  if (m.reinforce!==null) n.nodes[m.reinforce].strength=Math.min(6,n.nodes[m.reinforce].strength+1);
  n.note=letters[m.power]+' has no eligible march.';
  if (m.edge!==null) {
    const dst=n.nodes[m.v]; let force=m.force;
    n.nodes[m.u].strength-=force;
    const bumped=n.parked.includes(m.edge);
    if (bumped) { bump(n,m); force=Math.max(1,force-1); }
    if (force>dst.strength) { dst.strength=force-dst.strength; dst.owner=m.power; dst.unstable=false; }
    else if (force===dst.strength) { dst.strength=0; dst.owner=null; dst.unstable=true; }
    else dst.strength-=force;
    n.note=letters[m.power]+' marched N'+m.u+' → N'+m.v+(bumped?' · +2 cash.':'.');
  }
  if (n.nodes.filter(v => v.unstable).length>=3 || n.tick===12) checkEra(n);
  else n.tick++;
  return n;
}
