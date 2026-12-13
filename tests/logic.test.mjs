import assert from 'node:assert/strict'
import {CLASS_ROSTER_18 as classes} from '../game/js/class-roster.js'
import {MAP_DEFINITIONS_24 as maps} from '../game/js/map-definitions.js'
import {ABILITY_SYNERGIES_42 as skills} from '../game/js/ability-synergies.js'
import {TERRAIN_MODIFIERS_6 as types} from '../game/js/terrain-modifiers.js'
import {computeDamagePreview,applyStrike} from '../game/js/damage-preview.js'
import {initiativeOrder,resolveTurn} from '../game/js/turn-order.js'
import {bfsMoveRange} from '../game/js/grid-pathfind.js'
import {active,createBattle,enemies,finishAction} from '../game/js/battle-state.js'
import {chooseEnemyIntent} from '../game/js/enemy-ai.js'
const squad=[0,1,2,3,4]
assert.deepEqual([classes.length,maps.length,skills.length,types.length],[18,24,42,6])
assert.equal(new Set(classes.flatMap(c=>c.abilities)).size,42)
assert.equal(new Set(maps.map(m=>m.tiles)).size,24)
for(const [id,map] of maps.entries()){
  assert.ok(map.limit>0&&map.enemies.length>=3&&map.enemies.length<=7)
  assert.equal(map.tiles.length,70,map.name)
  const b=createBattle(id,squad)
  const {costs}=bfsMoveRange(map.tiles,31,200)
  for(const u of b.units)assert.ok(costs.has(u.pos),map.name)
  for(const u of enemies(b))assert.ok(chooseEnemyIntent(b,u).target)
}
console.log('PASS content counts, all deployments connected, AI finds targets')
const b=createBattle(0,squad),a=active(b),t=b.units.find(u=>u.name==='Cragjaw')
a.pos=33
t.pos=36
const p=computeDamagePreview(b,a,t)
assert.deepEqual(p.rows,[['ATK',9],['HIGH',2],['COVER',-3]])
assert.deepEqual([p.dmg,p.before,p.after],[8,14,6])
assert.equal(enemies(b).length,3)
assert.equal(b.map.limit,8)
console.log('PASS high and cover forecast 9 + 2 - 3 = 8, HP 14 → 6')
t.pos=37
assert.equal(applyStrike(b,a,t).blocked,'BLOCKED: COVER')
assert.equal(t.hp,14)
t.pos=35
assert.equal(computeDamagePreview(b,a,t,{push:1}).dmg,computeDamagePreview(b,a,t).dmg+5)
applyStrike(b,a,t,skills[0])
assert.equal(computeDamagePreview(b,a,t).dmg,15)
applyStrike(b,a,t)
assert.equal(t.mark,false)
console.log('PASS blocked shot, push into wall, consumed mark critical')
const {costs}=bfsMoveRange('.H~' + '.'.repeat(67),0,2)
assert.equal(costs.get(1),2)
assert.equal(costs.has(2),false)
assert.equal(bfsMoveRange('.~'+'.'.repeat(68),0,10).costs.has(1),false)
assert.equal(bfsMoveRange('.H.'+'.'.repeat(67),0,2).costs.has(2),false)
assert.deepEqual(initiativeOrder([{initiative:1},{initiative:4}]).map(u=>u.initiative),[4,1])
console.log('PASS weighted BFS, water, initiative')
for(const u of enemies(b))u.hp=0
assert.equal(resolveTurn(b),'VICTORY')
const timeout=createBattle(0,squad)
timeout.turn=timeout.map.limit
timeout.index=timeout.units.length-1
assert.equal(resolveTurn(timeout),'DEFEAT')
const wiped=createBattle(0,squad)
for(const u of wiped.units)if(!u.enemy)u.hp=0
finishAction(wiped)
assert.equal(wiped.result,'DEFEAT')
console.log('PASS victory, turn limit and squad defeat')
