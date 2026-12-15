import {edges, initialState, march, oathPrice, simulateAction, stepTick, trophyPrice} from './engine.js';
import {clans, islands, jarls, relics} from './art.js';

export const start = (sworn=false) => ({game:initialState({sworn}), entries:[]});
export const ships = n => n+' ship'+(n===1?'':'s');
export const result = winner => winner===null ? 'The Thing' : clans[winner]+' leads';
export const crossing = edge => edges[edge].map(i=>islands[i]).join('–');
export function winter(s) {
  const {winner,patron,points}=s.lastEra;
  const backing=patron===undefined?'':patron===null?'Neutral · ':'Sworn to '+clans[patron]+' · ';
  return `Winter market · ${backing}${result(winner)} · +${points} wealth`;
}

// The shell handles missing, unreadable and other-version saves. Check
// the active mode before using stored values to build the board.
const integer = (value,max=Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(value) && value>=0 && value<=max;
const validDay = entry => integer(entry?.era,3) && entry.era>0 && integer(entry.tick,12) && entry.tick>0;
function validEntry(entry) {
  if (!validDay(entry) || typeof entry.text!=='string') return false;
  const p=entry.purchase;
  return !p || (integer(p.owner,2) && integer(p.id,5) && integer(p.strength,6) && (p.price===undefined || integer(p.price)));
}
function validOath(s,sworn) {
  if (!sworn) return s.oath===undefined;
  const oath=s.oath;
  if (!oath || typeof oath.open!=='boolean') return false;
  if (oath.open) return s.tick===1 && oath.patron===null && s.vault.every(n=>n===0);
  return oath.patron===null || integer(oath.patron,2);
}
export function restore(run,sworn=false) {
  const s=run?.game;
  if (!validDay(s) || !['playing','won','lost'].includes(s.status)
      || ![s.score,s.cash,s.reserve].every(n=>integer(n))
      || !Array.isArray(s.nodes) || s.nodes.length!==6
      || !s.nodes.every(n=>integer(n?.strength,6) && (n.owner===null || integer(n.owner,2)))
      || !Array.isArray(s.parked) || !s.parked.every(id=>integer(id,edges.length-1))
      || !Array.isArray(s.vault) || s.vault.length!==3 || !s.vault.every(n=>integer(n,36))
      || !Array.isArray(run.entries) || !run.entries.every(validEntry) || !validOath(s,sworn)) return start(sworn);
  return run;
}

export function migrate(game) {
  // Old saves only kept the count, so the hall shows unrecorded provenance.
  return {game,entries:[{era:game.era,tick:game.tick,text:'Earlier accounts unavailable.'}]};
}
function record(run, game, text, purchase) {
  const {era,tick}=run.game;
  const entry={era,tick,text};
  if (purchase) entry.purchase=purchase;
  const entries=[...run.entries,entry];
  if (game.era!==era || game.status!=='playing') {
    entries.push({era,tick,text:winter(game)});
  }
  return {game,entries};
}
export function order(run, action) {
  const {game:s}=run, {type,id}=action;
  const next=simulateAction(s,action);
  if (next===s) return run;
  if (type==='oath') {
    const fee=oathPrice(s);
    const prior=s.oath.patron;
    const from=prior===null?'':'Released by '+clans[prior]+'. ';
    const to=id===null?'Neutral.':`Sworn to Jarl ${jarls[id]} of ${clans[id]}.`;
    return record(run,next,from+to+(fee?` −${fee} silver.`:' No fee.'));
  }
  if (type==='siphon') {
    const {owner,strength}=s.nodes[id];
    const price=trophyPrice(s,owner);
    const text=`${clans[owner]} ${relics[owner].toLowerCase()} purchased at ${islands[id]}. −${price} silver. ${strength===1?'Island abandoned.':'Defenders left: '+(strength-1)+'.'}`;
    return record(run,next,text,s.oath?{owner,id,strength,price}:{owner,id,strength});
  }
  return record(run,next,`Flotilla ${type==='park'?'moored at':'recalled from'} ${crossing(id)}.`);
}

// stepTick may have already reset the board. Keep the landing for the
// animation and day's account, without feeding it back into the engine.
export function raid(s) {
  const m=march(s);
  if (m.edge===null) return {...m,route:clans[m.power],detail:'No raid today',log:clans[m.power]+' sent no ships.'};
  const {edge,u,v,force,power}=m;
  const trade=s.parked.includes(edge);
  const landed=trade ? Math.max(1,force-1) : force;
  const remaining=s.nodes[v].strength-landed;
  const owner=remaining===0?null:remaining<0?power:s.nodes[v].owner;
  const outcome=remaining===0?'burned':remaining<0?'taken by '+clans[power]:'held';
  const route=islands[u]+' → '+islands[v];
  const detail=ships(force)+(trade?' · +2 silver'+(force>1?' · 1 delayed':''):' · '+clans[power]);
  const sale=trade?'+2 silver. '+(force>1?'One ship delayed. ':''):'';
  const log=`${islands[u]} · ${ships(force)}. ${sale}${islands[v]} ${outcome}. Defenders left: ${Math.abs(remaining)}.`;
  return {...m,trade,landed,owner,remaining:Math.abs(remaining),route,detail,log};
}
export function advance(run,m=raid(run.game)) {
  return record(run,stepTick(run.game),m.log);
}
export function forecast(s) {
  const days=[];
  for(let i=0;i<3 && s.status==='playing';i++) {
    const next=stepTick(s);
    days.push({day:s.tick,raid:raid(s),next});
    if(next.era!==s.era) break;
    s=next;
  }
  return days;
}
