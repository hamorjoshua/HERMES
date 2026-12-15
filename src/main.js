import {legal,paysLeader,TERMS,trophyPrice,valuation} from './engine.js';
import {button,close,confirmRestart,load,modal,onCommand,save} from './shell.js';
import {clans, crest, icon, ship} from './art.js';
import {advance, migrate, order, raid, restore, result, start} from './records.js';
import {chart, sail} from './chart.js';
import {showForecast,showGuide,showHall,showLedger,showOaths} from './books.js';
import './merchant.css';

const app=document.querySelector('#app');
// Each mode has its own format and slot. Switching does not rewrite a
// Classic save. Keep both in memory too, for storage-restricted browsers.
function readSlot(key,version,experiment) {
  const run=load(key,()=>start(experiment),version,experiment?undefined:migrate);
  return {key,version,run:restore(run,experiment)};
}
const classic=readSlot('hermes.run',2,false);
const sworn=readSlot('hermes.sworn',3,true);
let slot=load('hermes.mode',()=> 'classic')==='sworn'?sworn:classic;
let drafts=[slot.run], speed=0, timer, notice=slot.run.entries.at(-1)?.text??'', replay=false;
let audio;

function chime(sale) {
  if (!audio) return;
  const tone=audio.createOscillator(), gain=audio.createGain();
  tone.frequency.value=sale?920:145;
  gain.gain.value=.06;
  gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.45);
  tone.connect(gain).connect(audio.destination);
  tone.start();
  tone.stop(audio.currentTime+.45);
}
function stop() {
  speed=0;
  clearTimeout(timer);
}
function schedule(delay=4000/speed) {
  clearTimeout(timer);
  if (speed && !document.hidden) timer=setTimeout(nextDay,delay);
}
function commit(run) {
  const ended=run.game.era!==slot.run.game.era || run.game.status!=='playing';
  slot.run=run;
  drafts=[slot.run];
  save(slot.key,run,slot.version);
  notice=run.entries.at(-1)?.text??'';
  if (ended) stop();
  return ended;
}
async function nextDay() {
  const before=slot.run.game, started=performance.now();
  const m=raid(before);
  const ended=commit(advance(slot.run,m));
  replay=true;
  app.classList.add('replaying');
  if (m.trade || ended) chime(m.trade);
  try {
    await sail(app.querySelector('.chart'),before,slot.run.game,m);
  } finally {
    replay=false;
    app.classList.remove('replaying');
    draw();
    if (ended) offerOath();
    else if (speed) schedule(4000/speed-(performance.now()-started));
  }
}

function switchMode() {
  stop();
  close();
  slot=slot===classic?sworn:classic;
  drafts=[slot.run];
  notice=slot.run.entries.at(-1)?.text??'';
  save('hermes.mode',slot===sworn?'sworn':'classic');
  draw();
  offerOath();
}

function offerOath() {
  if (slot.run.game.oath?.open && !document.querySelector('#dialog').open) {
    showOaths(slot.run.game,false);
  }
}

function oathButton(s) {
  const patron=s.oath?.patron;
  const name=!s.oath?'Oaths':s.oath.open?'Swear':clans[patron]??'Neutral';
  const emblem=patron==null?icon('rings'):crest(patron)+'<span class="sr">Sworn to </span>';
  return button('oaths',emblem+name+icon('next'),{cls:'oaths'+(s.oath?' sworn':'')});
}

function stat(name,title,value,max='') {
  return `<div>${icon(name)}<dt>${title}</dt><dd>${value}${max?` <small>/ ${max}</small>`:''}</dd></div>`;
}
function accounts(s) {
  const v=valuation(s);
  const quote=v.winner!==null && !paysLeader(s,v.winner) ? 'No payout' : v.points+' wealth';
  const empty=s.nodes.filter(n=>n.unstable).length;
  return `<button class="holdings" data-do="hall">
    <span class="row"><strong>Trophies</strong>${clans.map((c,i)=>`<span>${crest(i)}<span class="wide">${c}</span><span class="sr narrow">${c}</span> ${s.vault[i]}</span>`).join('')}${icon('next')}</span>
    <span class="row quote">${result(v.winner)} · ${quote} <span>${empty} / 3 empty islands</span></span>
  </button>`;
}
function clock(s, dirty) {
  const disabled=dirty||s.status!=='playing';
  const controls=button('pause',icon('pause')+'<span class="sr">Pause</span>',{pressed:!speed})+
    button('one','1×',{pressed:speed===1,disabled})+button('two','2×',{pressed:speed===2,disabled});
  const action=dirty?button('undo',icon('undo')+' Undo')+button('commit','Commit orders',{cls:'primary'}):
    s.status==='playing'?button('tick','Next day '+icon('next'),{cls:'primary'}):button('new','Play again',{cls:'primary'});
  return `<div class="clock">${dirty?'':'<div class="speeds">'+controls+'</div>'}${action}</div>`;
}
function outlook(s,m) {
  const ended=s.status!=='playing';

  const heading=ended?'Final accounts':'Next raid';
  const title=ended?(s.status==='won'?'Fortune made':'Target missed'):m.route;
  const detail=ended?s.score+' wealth · target 36':m.detail;
  return `<button class="outlook" data-do="${ended?'ledger':'forecast'}" aria-label="${heading}. ${title}. ${detail}. Open ${ended?'ledger':'forecast'}">
    ${ship}<span><small>${heading}</small><b>${title}</b>${detail}</span>${icon('next')}</button>`;
}
function draw() {
  const focus=app.contains(document.activeElement)?document.activeElement.dataset.do:null;
  const {game:s}=drafts.at(-1), dirty=drafts.length>1;
  const m=s.status==='playing'?raid(s):{};
  const days=Array.from({length:12},(_,i)=>`<i class="${i<s.tick?'lit':''}"></i>`).join('');
  const nav=(id,title)=>button(id,icon(id)+`<span>${title}</span>`);
  app.innerHTML=`
    <header><h1>${ship}The Skeld Isles</h1>
      <nav>${nav('hall','Trophy hall')}${nav('ledger','Ledger')}${nav('help','Guide')}</nav>
    </header>
    <section class="season">
      <div class="row"><h2>${icon('sun')}Summer ${['I','II','III'][s.era-1]}</h2>${oathButton(s)}<b>Day ${s.tick} <small>/ 12</small></b></div>
      <div class="days">${days}</div>
    </section>
    <dl class="resources">${stat('silver','Silver',s.cash)}${stat('harbour','In harbour',s.reserve,s.reserve+s.parked.length)}${stat('fortune','Wealth',s.score,36)}</dl>
    <section class="sea" aria-label="Island chart">${chart(s,slot.run.game,m)}</section>
    ${accounts(s)}
    <section class="business">
      ${outlook(s,m)}
      <p role="status"></p>
      ${clock(s,dirty)}
    </section>`;
  const hint=s.oath?'Swear to a jarl before your first purchase or raid, or stay neutral.':
    `Tap the gold + to earn 2 silver on this raid. Tap an island to buy a trophy for ${TERMS.standard}.`;
  app.querySelector('[role=status]').textContent=(dirty?'Draft · ':'')+(notice||hint);
  if (focus) (app.querySelector('[data-do="'+CSS.escape(focus)+'"]:not(:disabled)')??
    app.querySelector('.primary')).focus({preventScroll:true});
}

function draft(s,action) {
  stop();
  const {type,id:index}=action;
  if (!legal(s,action)) {
    if (type==='oath') notice='This oath is unavailable.';
    else if (type!=='siphon') notice='Recall a flotilla to free one for this crossing.';
    else if (s.nodes[index].owner===null) notice='No trophies on an empty island.';
    else notice=`A trophy costs ${trophyPrice(s,s.nodes[index].owner)} silver and leaves one fewer defender.`;
    return;
  }
  const run=order(drafts.at(-1),action);
  drafts.push(run);
  notice=run.entries.at(-1).text;
}
onCommand(id=>{
  if (replay) {
    if (id==='pause') {
      stop();
      for (const el of app.querySelectorAll('.speeds button')) {
        el.setAttribute('aria-pressed',String(el.dataset.do==='pause'));
      }
    }
    return;
  }
  const run=drafts.at(-1), s=run.game, dirty=drafts.length>1;
  if (id==='mode' && !dirty) return switchMode();
  if (id.startsWith('swear-')) {
    close();
    draft(s,{type:'oath',id:id==='swear-none'?null:Number(id.slice(6))});
    return draw();
  }
  if (['help','forecast','hall','ledger','new','sound','oaths'].includes(id)) {
    stop();
    draw();
    if (id==='oaths') return showOaths(s,dirty);
    if (id==='new') return confirmRestart();
    if (id==='forecast') return showForecast(s);
    if (id==='hall') return showHall(run,dirty);
    if (id==='ledger') return showLedger(run,slot.run.entries.length);
    if (id==='sound') {
      if (audio) { audio.close(); audio=null; }
      else if (window.AudioContext) { audio=new AudioContext(); chime(true); }
      else return modal('Sound unavailable','<p>This browser cannot play market sounds.</p>');
    }
    return showGuide(!!audio,s);
  }
  let opening=false;
  if (id==='reset') {stop();close();commit(start(slot===sworn));opening=true;}
  else if (id==='pause') stop();
  else if (id==='one'||id==='two') {speed=id==='one'?1:2;schedule();}
  else if (id==='undo' && dirty) {drafts.pop();notice=drafts.length===1?'Orders withdrawn.':drafts.at(-1).entries.at(-1).text;}
  else if (id==='commit' && dirty) {
    opening=commit(run);
    if (opening) chime(false);
  }
  else if (id==='tick' && !dirty) {stop();return nextDay();}
  else if (/^(node|edge)-/.test(id) && s.status==='playing') {
    const [kind,num]=id.split('-'), index=Number(num);
    const type=kind==='node'?'siphon':s.parked.includes(index)?'recall':'park';
    draft(s,{type,id:index});
  }
  draw();
  if (opening) offerOath();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();if(!replay) draw();}});
draw();
