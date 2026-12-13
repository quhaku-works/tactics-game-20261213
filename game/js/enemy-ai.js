import {living,distance,moves,bfsMoveRange} from './grid-pathfind.js'
import {computeDamagePreview} from './damage-preview.js'
import {ABILITY_SYNERGIES_42 as skills} from './ability-synergies.js'
export function chooseEnemyIntent(b,u){
  let best={score:-Infinity}
  for(const target of living(b).filter(v=>!v.enemy)){
    const route=bfsMoveRange(b.map.tiles,target.pos,200).costs
    for(const [pos,cost] of moves(b,u)){
      const d=distance(pos,target.pos)
      for(const skill of [undefined,...u.abilities.map(i=>skills[i])]){
        if(skill?.heal||skill?.shield||(skill?.stun&&u.spent))continue
        const inRange=d<=u.range+(skill?.reach||0)
        const actor={...u,pos}
        const p=computeDamagePreview({...b,units:b.units.map(v=>v===u?actor:v)},actor,target,skill)
        const ground=b.map.tiles[pos]
        const score=(inRange&&!p.blocked?40+p.dmg*3+(!p.after?40:0)+(skill?.stun?6:skill?.mark?3:skill?1:0):0)
          -4*(route.get(pos)??d)-target.hp*.45-cost*.2+(ground==='H'?3:ground==='C'?2:0)
        if(score>best.score)best={score,pos,target,skill,attack:inRange,icon:!inRange?'➜':skill?'✦':'✕'}
      }
    }
  }
  return best
}
export function updateEnemyIntents(b){
  if(!b.result)for(const u of living(b))if(u.enemy)u.intent=chooseEnemyIntent(b,u)
}
