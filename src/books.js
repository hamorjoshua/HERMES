import {button, guide, modal} from './shell.js';
import {clans, islands, relics, crest, trophy} from './art.js';
import {forecast, winter, crossing} from './records.js';

const escapeText = str => str.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');

export function showGuide(sound) {
  guide('Merchant’s guide',`
    <p>Three clans go to war each summer. We supply them. Our target is <strong>36 wealth by the close of the third summer.</strong></p>
    <h3>Orders</h3>
    <p>Tap a + on a crossing to moor a flotilla. Tap the vessel to recall it to harbour. Tap an occupied island to buy a trophy for 3 silver. Its clan loses one defender. At zero the island is abandoned.</p>
    <p>Draft as many orders as needed. Undo removes the last. Commit orders to enter them in the ledger, then advance a day or run the clock. At 1× a day takes four seconds, at 2× it takes two. Opening a book or drafting an order pauses the clock. Only committed business is saved.</p>
    <h3>The raiding summer</h3>
    <p>${clans.join(', ')} raid in turn, with or without our assistance. Each island bears the holder’s crest and defender count. The gold crossing shows today’s raid. The anchor counts flotillas in harbour out of all flotillas. The quote under Trophies shows the payout if summer ended now. Tap the forecast for the next three days.</p>
    <p>The active clan adds one defender to its weakest island, up to six. In a tie the first in this list musters first.</p>
    <p>${islands.join(' · ')}</p>
    <p>From a holding with at least two defenders, the clan favours the crossing with the greatest advantage in numbers over a neighbouring island it does not hold. Ties go to the first crossing below. A clan with no eligible crossing stays ashore.</p>
    <p>${Array.from({length:9},(_,i)=>crossing(i)).join(' · ')}</p>
    <p>Half the garrison sails, rounded down. Each ship counts as one. A superior fleet takes the island with its surplus. Equal forces leave a burned island. Otherwise each ship costs the garrison one defender. Taking an empty island restores it.</p>
    <h3>Terms of trade</h3>
    <p>A flotilla never alters the chosen route. A passing fleet spends 2 silver at our market and arrives in waves. One ship arrives too late to count. A lone ship lands at full strength and pays as usual.</p>
    <p>The market casts off to the first free neighbouring crossing in the order above, touching either shore. With fewer than six flotillas in all, it splits in two. Each needs a separate berth. Any overflow returns to harbour.</p>
    <h3>Winter accounts</h3>
    <p>Summer ends after day 12, or immediately when three islands lie burned or abandoned, even by purchase.</p>
    <p><strong>Dominance.</strong> A sole leader by island count pays 4 wealth per trophy of that clan. Buying its arms weakens its claim.</p>
    <p><strong>The Thing.</strong> A tie for first place or three empty islands brings the clans to assembly. We supply the arms for peace. Each complete set, one trophy from every clan, pays 8 wealth.</p>
    <p>All trophies sell at the winter market. Silver and flotillas carry forward, with all markets back in harbour. Each clan regains its original two islands with three and two defenders. The victor’s second island starts with just one.</p>
    <p>Opening account: 2 silver, 2 flotillas, empty hall, no wealth. The clock stops each autumn.</p>
    <p>Sound is ${sound?'on':'off'}.</p>`,button('sound',sound?'Mute':'Enable sound'));
}

export function showForecast(s) {
  const days=forecast(s);
  const {next}=days[0];
  const list=days.map(({day,raid:m,next:n})=>`
    <article><small>Day ${day}</small><h3>${m.route}</h3>
    ${m.reinforce===null?'No muster.':'Muster at '+islands[m.reinforce]+'.'}
    ${m.log}
    ${n.lastEra?.era===s.era?winter(n):''}</article>`).join('');
  modal('Raid forecast',`<p>Summer ${s.era}, assuming no further orders.</p>${list}
    <h3>After day ${s.tick}${next.era!==s.era?' · new summer':''}</h3>
    ${next.nodes.map((n,i)=>`<div class="row">${islands[i]}<b>${clans[n.owner]??'Empty'} · ${n.strength} defenders</b></div>`).join('')}
    <p>${next.cash} silver · ${next.reserve} in harbour · ${next.score} wealth</p>`);
}

export function showHall({game:s,entries},pending) {
  const groups=clans.map((clan,i)=>{
    const items=entries.filter(e=>e.era===s.era && e.purchase?.owner===i);
    const display=Array.from({length:s.vault[i]},(_,idx)=>{
      const item=items[idx+items.length-s.vault[i]];
      const detail=item?`${islands[item.purchase.id]} · Day ${item.tick} · 3 silver<br>Defenders ${item.purchase.strength} → ${item.purchase.strength-1}`:'Purchase unrecorded';
      return `<article class="item">${trophy(i)}<div><b>${clan} ${relics[i].toLowerCase()}</b><br>${detail}</div></article>`;
    });
    return `<h3 class="row">${crest(i)} ${clan}<span>${s.vault[i]}</span></h3>${display.join('')||'<p class="empty">No trophies held.</p>'}`;
  });
  modal('Trophy hall',`<p>Summer ${s.era}${pending?' · Draft inventory':''}${s.status!=='playing'?' · Final sale catalogue':''}</p>
    ${groups.join('')}<p>A sole leader pays 4 wealth per matching piece. At the Thing each complete set pays 8. All pieces sell each winter.</p>`,button('ledger','Ledger')+button('close','Back to game',{cls:'primary'}));
}

export function showLedger({entries},committed) {
  const lines=entries.map((e,i)=>`<article><small>Summer ${e.era} · Day ${e.tick} ${i>=committed?' · Draft':''}</small>${escapeText(e.text)}</article>`);
  modal('Merchant’s ledger',lines.reverse().join('')+'<article>Opening balance · 2 silver, 2 flotillas.</article>');
}
