import {living} from './grid-pathfind.js'
export const initiativeOrder=units=>[...units].sort((a,b)=>b.initiative-a.initiative)
export function resolveTurn(b){
  if(!living(b).some(u=>u.enemy))return b.result='VICTORY'
  if(!living(b).some(u=>!u.enemy))return b.result='DEFEAT'
  do {
    b.index=(b.index+1)%b.units.length
    if(!b.index&&++b.turn>b.map.limit){
      b.turn=b.map.limit
      return b.result='DEFEAT'
    }
    const next=b.units[b.index]
    if(next.hp&&!next.stun)break
    next.stun=false
  }while(true)
  b.moved=false
}
