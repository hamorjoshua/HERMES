import {legal,valuation} from './engine.js';
import {button,close,confirmRestart,load,modal,onCommand,save} from './shell.js';
import {clans, crest, icon, ship} from './art.js';
import {advance, migrate, order, raid, restore, result, start} from './records.js';
import {chart, sail} from './chart.js';
import {showForecast,showGuide,showHall,showLedger} from './books.js';
import './merchant.css';

const app=document.querySelector('#app');
const key='hermes.run', version=2;
let saved=restore(load(key,start,version,migrate));
let drafts=[saved], speed=0, timer, notice=saved.entries.at(-1)?.text??'', replay=false;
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
  const ended=run.game.era!==saved.game.era || run.game.status!=='playing';
  saved=run;
  drafts=[saved];
  save(key,run,version);
  notice=run.entries.at(-1)?.text??'';
  if (ended) stop();
  return ended;
}
async function nextDay() {
  const before=saved.game, started=performance.now();
  const m=raid(before);
  const ended=commit(advance(saved,m));
  replay=true;
  app.classList.add('replaying');
  if (m.trade || ended) chime(m.trade);
  try {
    await sail(app.querySelector('.chart'),before,saved.game,m);
  } finally {
    replay=false;
    app.classList.remove('replaying');
    draw();
    schedule(4000/speed-(performance.now()-started));
  }
}

function stat(name,title,value,max='') {
  return `<div>${icon(name)}<dt>${title}</dt><dd>${value}${max?` <small>/ ${max}</small>`:''}</dd></div>`;
}
function accounts(s) {
  const v=valuation(s);
  const empty=s.nodes.filter(n=>n.unstable).length;
  return `<button class="holdings" data-do="hall">
    <span class="row"><strong>Trophies</strong>${clans.map((c,i)=>`<span>${crest(i)}<span class="wide">${c}</span><span class="sr narrow">${c}</span> ${s.vault[i]}</span>`).join('')}${icon('next')}</span>
    <span class="row quote">${result(v.winner)} · ${v.points} wealth <span>${empty} / 3 empty islands</span></span>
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
      <div class="row"><h2>${icon('sun')}Summer ${['I','II','III'][s.era-1]}</h2><b>Day ${s.tick} <small>/ 12</small></b></div>
      <div class="days">${days}</div>
    </section>
    <dl class="resources">${stat('silver','Silver',s.cash)}${stat('harbour','In harbour',s.reserve,s.reserve+s.parked.length)}${stat('fortune','Wealth',s.score,36)}</dl>
    <section class="sea" aria-label="Island chart">${chart(s,saved.game,m)}</section>
    ${accounts(s)}
    <section class="business">
      ${outlook(s,m)}
      <p role="status"></p>
      ${clock(s,dirty)}
    </section>`;
  app.querySelector('[role=status]').textContent=(dirty?'Draft · ':'')+(notice||'Tap the gold + to earn 2 silver on this raid. Tap an island to buy a trophy for 3.');
  if (focus) (app.querySelector('[data-do="'+CSS.escape(focus)+'"]:not(:disabled)')??
    app.querySelector('.primary')).focus({preventScroll:true});
}

function draft(s,id) {
  stop();
  const [kind,num]=id.split('-'), index=Number(num);
  const type=kind==='node'?'siphon':s.parked.includes(index)?'recall':'park';
  const action={type,id:index};
  if (!legal(s,action)) {
    notice=type!=='siphon'?'Recall a flotilla to free one for this crossing.':
      s.nodes[index].owner===null?'No trophies on an empty island.':'A trophy costs 3 silver and leaves one fewer defender.';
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
  if (['help','forecast','hall','ledger','new','sound'].includes(id)) {
    stop();
    draw();
    if (id==='new') return confirmRestart();
    if (id==='forecast') return showForecast(s);
    if (id==='hall') return showHall(run,dirty);
    if (id==='ledger') return showLedger(run,saved.entries.length);
    if (id==='sound') {
      if (audio) { audio.close(); audio=null; }
      else if (window.AudioContext) { audio=new AudioContext(); chime(true); }
      else return modal('Sound unavailable','<p>This browser cannot play market sounds.</p>');
    }
    return showGuide(!!audio);
  }
  if (id==='reset') {stop();close();commit(start());}
  else if (id==='pause') stop();
  else if (id==='one'||id==='two') {speed=id==='one'?1:2;schedule();}
  else if (id==='undo' && dirty) {drafts.pop();notice=drafts.length===1?'Orders withdrawn.':drafts.at(-1).entries.at(-1).text;}
  else if (id==='commit' && dirty) {
    if (commit(run)) chime(false);
  }
  else if (id==='tick' && !dirty) {stop();return nextDay();}
  else if (/^(node|edge)-/.test(id) && s.status==='playing') draft(s,id);
  draw();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();if(!replay) draw();}});
draw();
