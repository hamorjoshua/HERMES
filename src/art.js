// Small block-print illustrations share a limited palette and the clan's spot colour.
export const clans = ['Hrafn', 'Fjeld', 'Lind'];
export const jarls = ['Yrsa', 'Torvald', 'Svala'];
export const islands = ['Ravnøy', 'Helle', 'Falkvik', 'Skar', 'Eidholm', 'Varda'];
export const relics = ['Axe', 'Sword', 'Shield'];
const svg = (box, body, cls='') => `<svg class="${cls}" viewBox="${box}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const marks = [
  'M2 3l9 5 6-5 5 1-4 3-2 8-8 7 2-7-6-3 7-1-7-4Z',
  'M1 19 10 3l4 8 3-5 6 13h-5l-2-5-2 4-4-8-5 9Z',
  'm12 1 6 8h-3l5 6h-4l6 5h-9v3h-2v-3H2l6-5H4l5-6H6Z'
];
export function crest(owner) {
  return svg('0 0 30 35', `<path d="M1 1h28v15q0 10-14 18Q1 26 1 16Z" fill="var(--clan)" stroke="#efdabe" stroke-width="1.6"/>
    <path transform="translate(3 4)" d="${marks[owner]}" fill="#fff6da"/>`, 'crest clan'+owner);
}
const icons = {
  rings:'M14 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0m8 0a6 6 0 1 1-12 0 6 6 0 0 1 12 0M12 1v3m0 16v3',
  silver:'M3 8c0-4 13-4 13 0S3 12 3 8v8c0 4 13 4 13 0V8M3 12c0 4 13 4 13 0m1-5c6 0 5 8 0 8m0-5v2',
  harbour:'M9 5a3 3 0 1 0 6 0 3 3 0 0 0-6 0m3 3v14M7 11h10M2 14q2 7 10 8 8-1 10-8l-4 2m-16-2 4 2',
  fortune:'M2 11h20v9H2zM2 11V8q0-4 4-4h12q4 0 4 4v3M7 4v16M17 4v16M11 11v3h2v-3',
  hall:'M2 9 12 2l10 7-2 1-8-5-8 5zM5 10v10m14-10v10M2 21h20M9 11h6v9H9z',
  ledger:'M5 3h15v18H5a2 2 0 0 1-2-2V5q0-2 2-2m2 0v18m4-13h5m-5 4h4',
  help:'M2 12a10 10 0 1 0 20 0 10 10 0 0 0-20 0m7-3c0-4 6-4 6 0 0 3-3 2-3 5m0 3v.3',
  next:'m9 5 7 7-7 7', pause:'M9 6v12m6-12v12',
  undo:'M8 4 2 10l6 6m-5-6h11q7 0 7 9',
  sun:'M6 12a6 6 0 1 0 12 0 6 6 0 0 0-12 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
};
export const icon = name => svg('0 0 24 24', `<path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" d="${icons[name]}"/>`, 'icon');
export const ship = '<span class="ship" aria-hidden="true"></span>';
export const marketMark = svg('0 0 24 24', `
  <path d="M12 3v17M7 20h10M4 7h16" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>
  <path d="m2 13 3-6 3 6m8 0 3-6 3 6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M1 12h8a4 4 0 0 1-8 0m14 0h8a4 4 0 0 1-8 0" fill="currentColor"/>`, 'market-mark');
export const marketWind = svg('0 0 64 36', `<g fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round">
  <path d="M14 11h24c10 0 10-12 2-9"/>
  <path d="M3 18h46c12 0 12-14 3-11"/>
  <path d="M21 25h18c10 0 10 13 2 9"/>
</g>`, 'market-wind');

const tree = (x,y,k) => `<g transform="translate(${x} ${y}) scale(${k})">
  <path fill="#122e2c" d="M0 0h3v-7h11l-8-12h4l-7-12h4L1-47l-7 17h4l-8 12h5l-8 11H0Z"/>
  <path fill="#648066" d="M1-43v12h-5Zm0 13v11h-7Zm0 13v8h-9Z"/></g>`;
const peak = (x,y,k) => `<g transform="translate(${x} ${y}) scale(${k})">
  <path d="M-52 0-32-18-14-46-9-43 4-63 32-20 49 0Z" fill="#435458" stroke="#122328" stroke-width="3"/>
  <path d="M-49 0-14-44-7-39 4-61-3-29-16-12-9-16-20 0" fill="#a4ad98"/>
  <path d="M-27-23-14-44-8-41 4-62 24-30 10-39 12-30 2-44-10-29-11-35Z" fill="#f4e9cc"/>
  <path stroke="#172f30" stroke-width="2" d="m6-34 12 21m-11-9 7 14m-49 4 15-15m-3 13 8-9m38-3 10 12"/></g>`;
const house = (x,y,k) => `<g transform="translate(${x} ${y}) scale(${k})" stroke="#1c2926" stroke-width="2">
  <path fill="#9d6d42" d="M-26 0v-16l35-12 13 12V0Z"/><path fill="#ebbf7c" d="M-27 0v-16l12-14 12 14V0Z"/>
  <path fill="var(--clan)" d="m-16-30 28-1 16 18H-1Z"/>
  <path fill="none" d="m-33-12 21-23m-8 0 18 22m-8-14 10 12m-2-12 10 12m-2-12 10 12M3-11v10m13-10v10"/>
  <path fill="#202520" d="M-19 0v-12h7V0Z"/><path fill="#ffda84" d="M6-9h7v7H6Z"/></g>`;
const layouts = [
  [[80,68,.96],[127,71,.57],[50,77,.91],[93,79,.76]],
  [[117,69,.78],[86,64,.51],[116,76,.65],[72,80,.94]],
  [[62,66,.77],[101,64,.95],[59,81,.68],[100,79,.92]],
  [[111,70,.63],[68,71,.62],[107,78,.95],[67,78,.64]],
  [[60,68,.58],[93,71,.86],[74,78,.93],[115,78,.64]],
  [[89,71,.72],[54,71,.55],[60,79,.67],[100,79,1]]
];
export function island(id, owner) {
  const [a,b,c,d] = layouts[id];
  const land = `<g stroke-linejoin="round">
    <path fill="#65c6bb" opacity=".3" d="M0 92 26 76l60-20 69 14 25 15-6 12-44 11-52 1-34-4-27-2Z"/>
    <path fill="#37413b" stroke="#13282b" stroke-width="2" d="m9 86 19-15 85-12 44 14 14 15-10 6-32 1-20 8-41-3-39-4-5-5-12 1Z"/>
    <path fill="#a6986c" d="m9 85 20-14 30-5-18 12-7 15-5-11-8 8zm34-3 33 1-14 15-12-5 8-5-20 1zm65 0 49-9 12 13-14-4-2 9-5-9-6 10-7-4-11 8-5-4-14 8Z"/>
    <path fill="#7c8d55" d="M15 81 44 63l58-10 40 11 18 13-12 2-11-3-10 7-41 4-40-9-18 1Z"/>
    <path stroke="#b7dcc8" stroke-width="1.7" fill="none" d="M7 95h18l9 4h13m-26 3h17m93-3 25-1 17-6m-24 10h11M1 89h6"/>
    ${peak(...a)}${peak(...b)}${tree(39,77,.72)}${tree(48,74,1)}${tree(134,75,.93)}${tree(146,76,.59)}
    ${owner===null ? '<path d="M56 76h72l-12-14-14 8-10-21-10 20-16-12Z" fill="#302f2c"/><path d="M70 68q25-17 7-30t5-28m12 55q18-9 8-28" stroke="#b9b9aa" stroke-width="8" fill="none" opacity=".7"/>' :
    house(...c)+house(...d)+tree(id%2?99:78,84,.6)}
  </g>`;
  return svg('0 0 180 112',land,'terrain');
}

export function trophy(owner) {
  const designs = [
    '<path d="M48 9h5v81h-5z" fill="#b18553"/><path d="M44 14q-12 1-22-6l4 25 18-9h12q16 1 21 17 12-18 5-34-11 9-26 7Z"/>',
    '<path d="M46 86V65h8v21l-4 6Z" fill="#be955a"/><path d="M44 67V20l6-15 6 15v47Zm6-51v50"/><path d="M32 64h36v5H32Z" fill="#e6bc77"/>',
    '<circle cx="50" cy="50" r="39" fill="var(--clan)"/><path d="M22 24v52m14-62v72m14-74v77m14-75v72m14-62v52"/><circle cx="50" cy="50" r="11"/>'
  ];
  return svg('0 0 100 100',`<g stroke="#443523" stroke-width="2" fill="#dedcc8">${designs[owner]}</g>`,'relic clan'+owner);
}
