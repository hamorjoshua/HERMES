import {initialState,legal,simulateAction,stepTick,march,valuation,edges,letters} from './engine.js';
import {shell,stat,button,guide,onCommand,confirmRestart,close,save,load,endCopy,modal} from './shell.js';
const saveKey='hermes.run';
const positions=[[50,10],[85,30],[85,70],[50,90],[15,70],[15,30]];
let state=load(saveKey,initialState), draft=[state], speed=0, timer, notice='';
function stop(){clearTimeout(timer);speed=0;}
function schedule(){
  clearTimeout(timer);
  if (speed && state.status==='playing' && !document.hidden) timer=setTimeout(()=>{advance();draw();schedule();},4000/speed);
}
function advance(){
  const oldEra=state.era;
  state=stepTick(state);draft=[state];save(saveKey,state);notice=state.note;
  if (state.status!=='playing' || oldEra!==state.era) stop();
}
function tickDial(tick) {
  return Array.from({length:12},(_,i)=>{
    const angle=i*Math.PI/6-Math.PI/2;
    const xy=r=>[50+r*Math.cos(angle),50+r*Math.sin(angle)];
    const [x1,y1]=xy(i+1===tick?46.8:48),[x2,y2]=xy(49.5);
    return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" class="dial-tick '+(i+1===tick?'now':i+1<tick?'past':'')+'"/>';
  }).join('');
}
function graph(s,m) {
  const lines=edges.map(([a,b],i)=>{
    const [x1,y1]=positions[a],[x2,y2]=positions[b];
    return '<line class="route '+(i===m.edge?'active':'')+'" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="var(--'+(i===m.edge?'accent':'line')+')" stroke-width="'+(i===m.edge?'1.4':'.75')+'"/>';
  }).join('');
  const targets=edges.map(([a,b],id)=>{
    const occupied=s.parked.includes(id), cls='edge'+(occupied?' parked':'')+(m.edge===id?' next':'')+(state.parked.includes(id)!==occupied?' changed':'');
    const left=(positions[a][0]+positions[b][0])/2,top=(positions[a][1]+positions[b][1])/2;
    return '<button class="'+cls+'" style="left:'+left+'%;top:'+top+'%" data-do="edge-'+id+'" aria-label="'+(occupied?'Recall':'Park')+' token on N'+a+' to N'+b+'"><span></span></button>';
  }).join('');
  const nodes=s.nodes.map((n,i)=>{
    const [x,y]=positions[i], who=n.owner===null?'–':letters[n.owner];
    return '<button class="node '+(n.owner===null?'neutral':'power'+n.owner)+(state.nodes[i].strength!==n.strength?' changed':'')+'" style="left:'+x+'%;top:'+y+'%" data-do="node-'+i+'" aria-label="Siphon N'+i+', '+who+', strength '+n.strength+'"><small>N'+i+'</small><b>'+who+' '+n.strength+'</b></button>';
  }).join('');
  return '<div class="graph"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="dial-ring" cx="50" cy="50" r="48"/>'+tickDial(s.tick)+lines+'</svg>'+targets+nodes+'</div>';
}
function forecastLine(s,m) {
  if (m.edge===null) return letters[m.power]+' has no march.';
  return letters[m.power]+' marches N'+m.u+' → N'+m.v+(s.parked.includes(m.edge)?' · +2 cash.':'.');
}
function draw() {
  const s=draft.at(-1), m=march(s), dirty=draft.length>1, v=valuation(s);
  const outcome=v.winner===null?'Collapse':letters[v.winner]+' leads';
  const message=s.status!=='playing'?endCopy(s):'<strong>Next.</strong> '+forecastLine(s,m)+' '+(notice||'Tap an edge to park a token. Tap a node to siphon for 3 cash.');
  shell({title:'Brokerage',section:'<span>Era '+s.era+' / 3 · Tick '+s.tick+' / 12</span><strong>'+outcome+' · '+v.points+' pts</strong>',
    stats:stat('Cash',s.cash)+stat('Reserve',s.reserve+'<small> / '+(s.reserve+s.parked.length)+'</small>')+stat('Score',s.score+'<small> / 36</small>'),
    board:graph(s,m),legend:'<div class="vault">Vault '+letters.map((a,i)=>'<b class="power'+i+'">'+a+' '+s.vault[i]+'</b>').join('')+'</div><span>◆ Parked</span>',
    tools:'<div class="tools">'+button('pause','Pause',{pressed:!speed})+button('one','1×',{pressed:speed===1,disabled:dirty||s.status!=='playing'})+button('two','2×',{pressed:speed===2,disabled:dirty||s.status!=='playing'})+button('forecast','Forecast')+'</div>',
    message,actions:state.status!=='playing'?button('new','Play again',{cls:'primary'}):dirty?button('undo','Undo')+button('commit','Commit orders',{cls:'primary'}):button('tick','Step tick',{cls:'primary'})});
}
function showForecast(s){
  const m=march(s), n=stepTick(s);
  modal('Next tick','<p>'+forecastLine(s,m)+'</p><p>'+(m.reinforce===null?'No reinforcement.':'Reinforcement at N'+m.reinforce+'.')+'</p><p>'+n.nodes.map((v,i)=>'N'+i+' · '+(v.owner===null?'neutral':letters[v.owner])+' '+v.strength).join('<br>')+'</p><p>Cash '+n.cash+' · Reserve '+n.reserve+' · Score '+n.score+'. '+(n.lastEra?.era===s.era?n.note:'')+'</p>');
}
onCommand(id=>{
  const s=draft.at(-1);
  if (id==='help') {stop();draw();return guide('Brokerage','<p>Reach 36 points by the end of era 3. A, B and C march in order. Node labels give owner and strength. The highlighted edge is the next march after reinforcement.</p><p>Tap an empty edge to park a token. Tap a parked token to recall it. A march through your token pays 2 cash, weakens the attack, and displaces the token. Bumps grow your supply to six.</p><p>Tap an owned node to spend 3 cash and move one of its cubes into your vault. Taking its last cube makes the node unstable. Commit your orders, then step the clock or choose a speed.</p><p>At tick 12, the sole leader by node count pays 4 per matching vault cube. A tie or three unstable nodes causes collapse, paying 8 per full A/B/C set. Three unstable nodes end the era immediately. Cash and tokens carry forward.</p>');}
  if (id==='forecast') {stop();draw();return showForecast(s);}
  if (id==='new') {stop();return confirmRestart();}
  if (id==='reset') {stop();state=initialState();draft=[state];save(saveKey,state);notice='';close();}
  else if (id==='pause') stop();
  else if (id==='one' || id==='two') {speed=id==='one'?1:2;notice='';schedule();}
  else if (id==='undo' && draft.length>1) {draft.pop();notice='Order removed.';}
  else if (id==='commit' && draft.length>1) {state=s;draft=[s];save(saveKey,s);notice=s.note;}
  else if (id==='tick' && draft.length===1) {stop();advance();}
  else if (/^(node|edge)-/.test(id) && s.status==='playing') {
    stop();const [kind,num]=id.split('-'), index=Number(num);
    const type=kind==='node'?'siphon':s.parked.includes(index)?'recall':'park';
    const a={type,id:index};
    if (legal(s,a)) {draft.push(simulateAction(s,a));notice=draft.at(-1).note+' Order pending.';}
    else notice=type==='siphon'?(s.cash<3?'Siphoning costs 3 cash.':'This node is neutral.'):'Recall a token to free one for this edge.';
  }
  draw();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();draw();}});
draw();
