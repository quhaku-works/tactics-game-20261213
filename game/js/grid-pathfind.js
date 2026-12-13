import {terrain} from './terrain-modifiers.js'
export function bfsMoveRange(tiles,start,budget,occupied=[]){
  const costs=new Map([[start,0]]), queue=[start], paths=new Map([[start,[]]])
  for(const cell of queue){
    for(const next of neighbors(cell)){
      const cost=costs.get(cell)+terrain[tiles[next]].cost
      if(occupied.includes(next)||cost>budget||cost>=(costs.get(next)??Infinity)) continue
      costs.set(next,cost)
      paths.set(next,[...paths.get(cell),next])
      queue.push(next)
    }
  }
  return {costs,paths}
}
export const distance=(a,b)=>Math.abs(a%10-b%10)+Math.abs(Math.floor(a/10)-Math.floor(b/10))
export const neighbors=p=>[p-10,p+10,p-1,p+1].filter(q=>q>=0&&q<70&&distance(p,q)===1)
export const living=b=>b.units.filter(u=>u.hp>0)
export function moves(b,u){
  return bfsMoveRange(b.map.tiles,u.pos,u.move,living(b).map(v=>v.pos)).costs
}
