import {living,distance,moves} from './grid-pathfind.js'
import {active} from './battle-state.js'
import {terrain} from './terrain-modifiers.js'

export function renderBoard(view){
  const {b,target,skill,cursor}=view,a=active(b),end=b.result
  const cells=[...b.map.tiles].map((_,i)=>i)
  const move=end||b.moved?new Map():moves(b,a)
  const range=cells.filter(p=>distance(p,a.pos)<=a.range+(skill?.reach||0))
  const units=living(b)
  const last=b.history[0]
  return `<div class="board"><svg viewBox="0 0 560 392">
  <defs>
    <pattern id="sea" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 7L7 0" stroke="#30727c" stroke-width="1.4"/></pattern>
  </defs>
  ${cells.map(p=>group(p,drawTile(b.map.tiles[p],p))).join('')}
  ${!end?outline(range,'#ff6756',2)+outline([...move.keys()],'#7ce9ec',5):''}
  ${!end?group(a.pos,`<rect x="2" y="2" width="52" height="52" rx="3" stroke="${b.map.tiles[a.pos]==='H'?'#20cfb4':'#ffdf68'}" stroke-width="4" fill="#173f41"/><circle cx="28" cy="25" r="20" fill="#095d5d" stroke="#ffed89" stroke-width="2"/><path d="M6 14V6H14M42 6H50V14M6 38V44H12M44 44H50V38" stroke="#fff496" stroke-width="2.5" fill="none"/>`):''}
  ${units.map(u=>group(u.pos,drawUnit(u,view))).join('')}
  ${target&&target!==a?strikeArrow(a.pos,target.pos):''}
  ${cursor!=null&&!target&&!end?group(cursor,'<rect x="2" y="2" width="52" height="52" fill="#fff2" stroke="white" stroke-width="2" stroke-dasharray="6 3"/>'):''}
  ${end&&last?.ko?group(last.to,'<path d="M1 7L17 13 26 0 34 14 54 6 48 23 56 36 40 38 32 54 21 42 2 47 8 29Z" fill="#bd3520" stroke="#ffcf69" stroke-width="3"/><text x="28" y="35" text-anchor="middle" font-size="22" font-weight="900" fill="white">KO</text>'):''}
  ${cells.map(p=>group(p,`<rect width="56" height="56" fill="transparent" data-cell="${p}"/>`)).join('')}
  </svg></div>`
}
function group(p,content){
  return `<g transform="translate(${p%10*56} ${Math.floor(p/10)*56})">${content}</g>`
}
function drawTile(id,p){
  const water=id==='~'||id==='='
  const base=water?'#123845':['#456466','#496969','#4c6e6b','#48676a'][(p*13+Math.floor(p/7))%4]
  let art=`<rect x=".6" y=".6" width="54.8" height="54.8" fill="${base}"/>`
  if(water)art+='<rect width="56" height="56" fill="url(#sea)"/><path d="M8 18q5 4 10 0t10 0M25 39q5 4 10 0t10 0" fill="none" stroke="#55989e" stroke-width="1.6"/>'
  else art+=`<path d="M2 54V2H54 M4 5h4M5 4v4" stroke="#a7c4aa" opacity=".38" fill="none"/><path d="M32 48h8m-4-3h8M10 15h6m-4 3h8" stroke="#233f43" opacity=".38" transform="rotate(${p%4*90} 28 28)"/>`
  if(id==='=')art+='<path d="M0 6H56V50H0Z" fill="#372d20"/><path d="M0 10H56V46H0Z" fill="#b88855"/><path d="M5 10V46M14 10V46M23 10V46M32 10V46M41 10V46M50 10V46" stroke="#684934" stroke-width="2"/><path d="M0 11H56M0 44H56" stroke="#ebc183" stroke-width="3"/>'
  if(id==='H')art+='<rect x="2" y="6" width="53" height="50" fill="#102929"/><path d="M3 39H52V50L46 54H9L3 49Z" fill="#22635f"/><path d="M9 42V51M18 42V54M28 42V54M38 42V54M47 42V51" stroke="#112e32" stroke-width="3"/><path d="M4 8L10 3H46L52 8V39L46 44H10L4 39Z" fill="#388982" stroke="#20cfb4" stroke-width="3"/><path d="M17 30L28 20 39 30M17 22L28 12 39 22" stroke="#96f4d6" stroke-width="3" fill="none"/>'
  if(id==='C')art+='<rect x="3" y="3" width="50" height="50" rx="3" fill="#83543a" stroke="#ff9346" stroke-width="3"/><path d="M8 13H17V20H23V13H33V20H39V13H48V32L28 45 8 32Z" fill="#342d2a" stroke="#ffbb6b" stroke-width="2"/><path d="M12 26H44M16 33H40M20 26V33M36 26V33M28 33V40" stroke="#cb824a" stroke-width="2"/>'
  if(id==='G')art+='<path d="M7 46V10H16V15H40V10H49V46H36V29Q28 18 20 29V46Z" fill="#263333" stroke="#ecc486" stroke-width="3"/><path d="M12 22V40M44 22V40M24 29V37M32 29V37" stroke="#d29d5d" stroke-width="2"/>'
  return art
}
export function silhouette(u,size=60){
  const rim=u.enemy?'#ff9861':'#ffdf86',fill=u.enemy?'#862f21':'#087773'
  return `<svg width="${size}" height="${size}" viewBox="-3 -3 54 54" style="overflow:visible"><g stroke-linejoin="round">
    <path d="${u.shape}" stroke="#0a2025" stroke-width="7" transform="translate(0 2)"/>
    <path d="${u.shape}" fill="${fill}" stroke="${rim}" stroke-width="3.7"/>
    <path d="${u.detail}" fill="none" stroke="${u.enemy?'#ffbc87':'#fff1ad'}" stroke-width="3.8"/>
    </g></svg>`
}
function drawUnit(u,view){
  const w=42*u.hp/u.max
  return `<g transform="translate(4 -1)">${silhouette(u,48)}</g>
  <rect x="5" y="45" width="46" height="9" rx="2" fill="#081e23"/>
  <rect x="7" y="47" width="${w}" height="5" fill="${u.enemy?'#ff674c':'#54efd0'}"/>
  ${u.mark||u.ward||u.stun?badge(u.stun?'✦':u.mark?'◎':'◆',10):''}
  ${u.intent&&!view.cover?badge(u.intent.icon,46):''}`
}
function badge(icon,x){
  return `<circle cx="${x}" cy="10" r="9" fill="#16272a" stroke="#ffdc88"/><text x="${x}" y="15" font-size="14" fill="#ffe6ac" text-anchor="middle">${icon}</text>`
}
function outline(cells,color,pad){
  return cells.map(p=>{
    const edge=q=>!cells.includes(q)||distance(p,q)>1
    const l=edge(p-1)?pad:0,r=edge(p+1)?56-pad:56,t=edge(p-10)?pad:0,b=edge(p+10)?56-pad:56
    const d=(l?`M${l} ${t}V${b}`:'')+(r<56?`M${r} ${t}V${b}`:'')+(t?`M${l} ${t}H${r}`:'')+(b<56?`M${l} ${b}H${r}`:'')
      +(!l&&!t&&!cells.includes(p-11)?`M0 ${pad}H${pad}V0`:'')
      +(r===56&&!t&&!cells.includes(p-9)?`M56 ${pad}H${56-pad}V0`:'')
      +(!l&&b===56&&!cells.includes(p+9)?`M0 ${56-pad}H${pad}V56`:'')
      +(r===56&&b===56&&!cells.includes(p+11)?`M56 ${56-pad}H${56-pad}V56`:'')
    return group(p,`<rect width="56" height="56" fill="${color}" opacity="${pad===5?.16:.055}"/><path d="${d}" stroke="${color}" stroke-width="2.6" stroke-linecap="square"/>`)
  }).join('')
}
function strikeArrow(a,t){
  const dx=(t%10-a%10)*56,dy=(Math.floor(t/10)-Math.floor(a/10))*56
  const length=Math.hypot(dx,dy), end=length-(length>80?23:14)
  return group(a,`<g transform="translate(28 25) rotate(${Math.atan2(dy,dx)*180/Math.PI})"><path d="M${length>80?24:15} -3H${end-13}V-9L${end} 0L${end-13} 9V3H${length>80?24:15}Z" fill="#ffdf68" stroke="#241f1a" stroke-width="2"/></g>`)
}
export function miniature(map,width){
  return `<svg width="${width}" viewBox="0 0 100 70">${[...map.tiles].map((id,i)=>`<rect x="${i%10*10}" y="${Math.floor(i/10)*10}" width="9.5" height="9.5" fill="${terrain[id].color}"/>`).join('')}</svg>`
}
