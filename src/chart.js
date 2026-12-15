import {edges, trophyPrice} from './engine.js';
import {clans, crest, islands, island, ship} from './art.js';
import {crossing} from './records.js';

const ports=[[50,11],[85,30],[85,70],[50,89],[15,70],[15,30]];
const lanes=edges.map(([u,v])=>ports[u].map((a,i)=>(a+ports[v][i])/2));
const at=([x,y])=>`left:${x}%;top:${y}%`;

function port(id, {owner,strength}, changed, ended, game) {
  const label = owner===null ? 'Empty island' : `${clans[owner]}, ${strength} defenders${ended?'':'. Buy trophy for '+trophyPrice(game,owner)+' silver'}`;
  return `<button class="port clan${owner} ${game?.oath?.patron===owner && owner!==null?'favoured':''} ${changed?'pending':''}" style="${at(ports[id])}"
    data-do="node-${id}" aria-label="${islands[id]}, ${label}" ${ended?'disabled':''}>
    ${island(id,owner)}
    <span class="nameplate">${owner===null?'':crest(owner)}${islands[id]}<b>${strength}</b></span>
    <span class="guard" aria-hidden="true">${'<i></i>'.repeat(strength)}</span>
  </button>`;
}

export function chart(s, saved, m) {
  const done=s.status!=='playing';

  const routes=edges.map(([a,b],id)=>{
    const [x,y]=ports[a], [u,v]=ports[b];
    return `<path d="M${x} ${y}L${u} ${v}" class="${m.edge===id?'gold':''}"/>`;
  });
  const targets=lanes.map((point,id)=>{
    const occupied=s.parked.includes(id), active=m.edge===id;
    const angle=active?Math.atan2(ports[m.v][1]-point[1],ports[m.v][0]-point[0]):0;
    const label=(active?'Next raid. ':'')+(occupied?'Recall flotilla from ':'Moor flotilla at ')+crossing(id);
    return `<button data-do="edge-${id}" style="${at(point)}" aria-label="${label}" ${done?'disabled':''}
      class="lane ${active?'active':''} ${occupied?'moored':''} ${occupied!==saved.parked.includes(id)?'pending':''}">
      <span>${occupied?ship:'+'}</span>
      ${active?`<i style="transform:rotate(${angle}rad)"></i>`:''}
    </button>`;
  });
  return `<div class="chart">
    <svg class="routes" aria-hidden="true" viewBox="0 0 100 100">${routes.join('')}</svg>
    ${s.nodes.map((n,id)=>port(id,n,saved.nodes[id].strength!==n.strength,done,s)).join('')}
    ${targets.join('')}</div>`;
}

// Animate a committed transition on the previous board. No animation
// callback mutates the saved game. Removing the board skips the replay.
export async function sail(board,s,next,m) {
  if (m.edge===null || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  board.inert=true;
  const {u,v,edge,force,trade}=m;
  const moving=(start,cls)=>{
    const el=document.createElement('div');
    el.className='moving '+cls;
    el.innerHTML=ship;
    el.style.cssText=at(start);
    board.append(el);
    return el;
  };
  const point=([x,y],offset)=>({left:x+'%',top:y+'%',offset});
  const flight=(el,frames,duration)=>el.animate(frames,{duration,fill:'forwards',easing:'ease-in-out'}).finished;
  const destination=board.querySelector(`[data-do="node-${v}"]`);
  const origin=board.querySelector(`[data-do="node-${u}"]`);
  // Keep the war bands in sync with the ships that have left shore.
  for (const id of new Set([u,m.reinforce])) {
    const portEl=id===u?origin:board.querySelector(`[data-do="node-${id}"]`);
    const before=s.nodes[id];
    const strength=Math.min(6,before.strength+Number(id===m.reinforce))-(id===u?force:0);
    portEl.outerHTML=port(id,{...before,strength},false,true,s);
  }
  const fleet=Array.from({length:force},(_,i)=>{
    const el=moving(ports[u],ports[u][0]>ports[v][0]?'west':'');
    const spread=(i-(force-1)/2)*5;
    const shift=([x,y])=>Math.abs(ports[u][0]-ports[v][0])>Math.abs(ports[u][1]-ports[v][1])?[x,y+spread]:[x+spread,y];
    const middle=shift(lanes[edge]);
    const delayed=trade && force>1 && i===force-1;
    const end=shift(ports[v].map((z,k)=>z*.78+lanes[edge][k]*.22));
    const arrival=delayed ? .96 : .69;
    return flight(el,[point(shift(ports[u]),0),point(middle,.35),
      point(middle,delayed ? .78 : .39),{...point(end,arrival),opacity:1},
      {...point(end,Math.min(1,arrival+.13)),opacity:0}],1050);
  });
  const landing=destination.animate([{filter:'none'},{filter:'brightness(2)'},{filter:'none'}],
    {delay:580,duration:160}).finished.then(()=>{
      destination.outerHTML=port(v,{owner:m.owner,strength:m.remaining},false,true,s);
    });
  await Promise.all([...fleet,landing]);
  if (!trade || !board.isConnected) return;
  board.querySelector(`[data-do="edge-${edge}"]`).style.visibility='hidden';
  const berths=next.parked.filter(id=>!s.parked.includes(id)).map(id=>lanes[id]);
  const count=s.parked.length+s.reserve<6?2:1;
  while (berths.length<count) berths.push([46+berths.length*8,102]);
  await Promise.all(berths.map(place=>flight(moving(lanes[edge],'market'),
    [point(lanes[edge],0),point(place,1)],450)));
}
