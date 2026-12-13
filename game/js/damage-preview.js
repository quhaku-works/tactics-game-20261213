import {distance,neighbors,living} from './grid-pathfind.js'
export function computeDamagePreview(b,a,t,s={}){
  const tiles=b.map.tiles, before=t.hp
  if(s.heal||s.shield) return {before,after:Math.min(t.max,before+(s.heal||0)),shield:s.shield||0,heal:s.heal||0}
  const blocked=describeMissReason(tiles,a.pos,t.pos)
  const high=tiles[a.pos]==='H'?2:0, cover=tiles[t.pos]==='C'?-3:0
  const flank=living(b).some(v=>v!==a&&v.enemy===a.enemy&&distance(v.pos,t.pos)===1&&distance(v.pos,a.pos)>distance(a.pos,t.pos))?2:0
  let dest=t.pos, impact=''
  if(s.push){
    const dx=t.pos%10-a.pos%10,dy=Math.floor(t.pos/10)-Math.floor(a.pos/10)
    const next=t.pos+s.push*(Math.abs(dx)>=Math.abs(dy)?Math.sign(dx):10*Math.sign(dy))
    if(!neighbors(t.pos).includes(next)||tiles[next]==='C') impact='WALL'
    else if(tiles[next]==='~') impact='SURF'
    else if(!living(b).some(v=>v.pos===next)) dest=next
  }
  const rows=[['ATK',a.atk],['HIGH',high],['COVER',cover],['SKILL',s.power],['FLANK',flank],['CRIT',t.mark?4:0],[impact,impact?5:0],['WARD',-t.ward]].filter(r=>r[1])
  const dmg=blocked?0:Math.max(0,rows.reduce((n,r)=>n+r[1],0))
  return {rows,dmg,before,after:Math.max(0,before-dmg),blocked,dest,impact}
}
export function describeMissReason(tiles,a,t){
  const dx=t%10-a%10,dy=Math.floor(t/10)-Math.floor(a/10)
  if((!dx||!dy)&&distance(a,t)>1&&tiles[t-Math.sign(dx)-10*Math.sign(dy)]==='C') return 'BLOCKED: COVER'
  return ''
}
export function applyStrike(b,a,t,s={}){
  const p=computeDamagePreview(b,a,t,s)
  if(p.blocked) return p
  t.hp=p.after
  if(s.heal||s.shield) t.ward=Math.max(t.ward,p.shield)
  else {
    t.ward=0
    t.mark=!!s.mark
    if(s.stun)t.stun=true
    if(s.splash)for(const v of living(b))if(v.enemy===t.enemy&&distance(v.pos,t.pos)===1)v.hp=Math.max(0,v.hp-s.splash)
    t.pos=p.dest
  }
  if(s.stun)a.spent=true
  return p
}
