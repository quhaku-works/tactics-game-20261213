import {CLASS_ROSTER_18} from './class-roster.js'
import {MAP_DEFINITIONS_24} from './map-definitions.js'
import {initiativeOrder,resolveTurn} from './turn-order.js'
import {applyStrike} from './damage-preview.js'
import {living} from './grid-pathfind.js'
export function createBattle(id,squad){
  const map=MAP_DEFINITIONS_24[id]
  function deploy(type,pos,enemy=false){
    const c=CLASS_ROSTER_18[type]
    return {...c,max:c.hp,pos,enemy,ward:0}
  }
  const units=initiativeOrder([...squad.map((type,i)=>deploy(type,[31,11,51,20,40][i])),...map.enemies.map(e=>deploy(e.type,e.pos,true))])
  return {map,id,units,index:0,turn:1,history:[]}
}
export const active=b=>b.units[b.index]
export const enemies=b=>living(b).filter(u=>u.enemy)
export function finishAction(b,target,skill){
  const actor=active(b)
  if(target){
    const from=actor.pos,to=target.pos
    const preview=applyStrike(b,actor,target,skill)
    const intent={icon:skill?'✦':'✕',target}
    b.history.unshift({actor,from,to,target,skill,intent,preview,ko:!target.hp})
  }
  resolveTurn(b)
}
export function bestTurns(id){
  try{return Number(localStorage.getItem('tidewall.'+id))||0}catch{return 0}
}
export function recordVictory(b){
  if(b.result==='VICTORY'&&(!bestTurns(b.id)||b.turn<bestTurns(b.id))){
    try{localStorage.setItem('tidewall.'+b.id,b.turn)}catch{}
  }
}
