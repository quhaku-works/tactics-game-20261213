import {renderBoard,miniature,silhouette} from './render-board.js'
import {CLASS_ROSTER_18 as roster} from './class-roster.js'
import {MAP_DEFINITIONS_24 as maps} from './map-definitions.js'
import {ABILITY_SYNERGIES_42 as skills} from './ability-synergies.js'
import {active,enemies,bestTurns} from './battle-state.js'
import {computeDamagePreview} from './damage-preview.js'
import {living} from './grid-pathfind.js'
import {muted} from './audio.js'

export function renderScreen(v){
  return ({title:renderTitle,maps:renderMaps,classes:renderClasses,battle:renderBattle})[v.screen](v)
}
const button=(id,label,style='')=>`<button class="${style}" data-action="${id}">${label}</button>`
const compass=`<svg viewBox="0 0 100 100" class="compass"><circle cx="50" cy="50" r="39" stroke="currentColor" fill="none" stroke-width="2"/><circle cx="50" cy="50" r="33" stroke="currentColor" fill="none" stroke-width="5" stroke-dasharray="1 6.4"/>${[0,90,180,270].map(r=>`<g transform="rotate(${r} 50 50)"><path d="M50 51L41 41 50 1 59 41Z M58 41L77 23 68 42Z" fill="currentColor"/><path d="M50 8V48L57 41Z" fill="#553d27"/></g>`).join('')}<circle cx="50" cy="50" r="6" fill="#173a3c" stroke="currentColor" stroke-width="2"/></svg>`
function renderTitle(v){
  return `<section class="title">${compass}<h1>TIDEWALL LEDGER</h1>
    <p>Hold the tidewall by reading high ground and cover, one forecast strike at a time, until the raider force is gone.</p>
    ${button('maps','START','primary')}${button('help','HOW TO PLAY')}
    ${v.help?`<article class="paper help"><h2>HOW TO PLAY</h2>
    <p>Pick a harbor and five hulls. Defeat every rust hull by the final turn. Each hull acts once per round in strip order.</p>
    <p>Move once inside the blue line, then choose a strike or skill. Select a target in the red line and select it again to confirm. Wait to skip. Hover a raider to read its intent.</p>
    <p>Teal rises cost two steps and add 2 damage. Orange walls absorb 3. A wall directly before a distant target in a straight line blocks the shot. Water stops movement. Spans and arches are open.</p>
    <p>Flank from opposite sides for +2. Marks add 4 on the next hit. Force a hull into a wall, edge or water for +5. A ward absorbs one hit up to its value. Stun skips one action, once per caster.</p>
    <p>Arrows / WASD move · Enter selects · Esc cancels · Tab cycles hulls · 0 strikes · 1–3 select skills · Space waits · M toggles sound</p>${button('help','CLOSE')}</article>`:''}</section>`
}
function header(title,back){
  return `<header>${compass}<h2>${title}</h2>${button(back,'BACK')}</header>`
}
function renderMaps(v){
  const map=maps[v.id],best=bestTurns(v.id)
  return header('Harbor charts','title')+`<section class="selection"><div class="maps">
  ${maps.map((m,i)=>button('map-'+i,`${miniature(m,104)}<strong>${m.name}</strong><small>${bestTurns(i)?'✓ ':''}${m.limit} TURNS</small>`,i===v.id?'chosen':'')).join('')}</div>
  <aside class="paper preview"><h2>${map.name}</h2>${miniature(map,300)}
  <h3>${map.limit} TURNS · ${map.enemies.length} RAIDERS</h3>
  <div>${map.enemies.map(e=>silhouette({...roster[e.type],enemy:true},42)).join('')}</div>
  <p>${best?'Best clear · '+best+' turns':'Unclaimed harbor'}</p>
  ${button('classes','PICK SQUAD','primary')}</aside></section>`
}
function stats(c){return `<small>M ${c.move} · R ${c.range} · ATK ${c.atk} · HP ${c.hp}</small>`}
function renderClasses(v){
  const c=roster[v.type],picked=v.squad.includes(v.type)
  return header('Hull register','maps')+`<section class="selection"><div class="classes">
    ${roster.map((h,i)=>button('type-'+i,`${v.squad.includes(i)?'<i>✓</i>':''}${silhouette(h,58)}<strong>${h.name}</strong>${stats(h)}`,i===v.type?'chosen':'')).join('')}</div>
    <aside class="paper preview roster">${silhouette(c,126)}<h2>${c.name}</h2>
    <small>Move ${c.move} · Range ${c.range} · Initiative ${c.initiative}</small>
    ${c.abilities.map(i=>`<div class="ability">${skills[i].name}<b>✦ ${skills[i].tag}</b></div>`).join('')}
    ${button('toggle',picked?'REMOVE':v.squad.length===5?'SWAP FIRST':'RECRUIT')}
    ${v.squad.length===5?button('deploy','DEPLOY · 5/5','primary'):`<p>Squad ${v.squad.length}/5 · Recruit ${5-v.squad.length} more</p>`}</aside></section>`
}
function renderTurnStrip(b){
  return `<div class="strip">${compass}<div class="order">
  ${living(b).map(u=>`<span class="${u===active(b)?'lit':''} ${u.enemy?'rust':''}" data-unit="${u.pos}" title="${u.name}">${silhouette(u,u===active(b)?69:50)}</span>`).join('')}
  </div><div class="turn">TURN <strong>${b.turn}/${b.map.limit}</strong></div></div>`
}
function renderForecast(v){
  const p=computeDamagePreview(v.b,active(v.b),v.target,v.skill)
  const w=n=>n/v.target.max*100
  if(p.blocked)return `<h3 class="blocked">${p.blocked}</h3><p>A bulwark screens this line. Approach from another angle.</p>`
  return `<div class="forecast ${p.rows?.length>3?'compact':''}">
  ${p.rows?p.rows.map(([name,n])=>`<div class="row ${name}"><span>${name}</span><b>${n>0&&name!=='ATK'?'+':''}${n}</b></div>`).join(''):`<h3>${v.skill.name}</h3>`}
  <div class="total">${p.shield?'WARD':p.heal?'HEAL':'DMG'} <b>${p.shield||p.heal||p.dmg}</b></div>
  <div class="meter"><div style="width:${w(Math.min(p.before,p.after))}%"></div><i style="width:${w(Math.abs(p.before-p.after))}%"></i></div>
  <div class="hp">HP ${p.before} → ${p.after}</div></div>`
}
function renderCommands(v){
  const a=active(v.b)
  if(a.enemy)return `<h2>${a.name}</h2><h3>${a.intent?.skill?.name||'Advance'}</h3>`
  return `<h2>${a.name}</h2>${stats(a)}
    ${button('basic','STRIKE',!v.skill?'primary':'')}
    ${a.abilities.filter(i=>!(a.spent&&skills[i].stun)).map(i=>button('skill-'+i,skills[i].name+' · R'+(a.range+skills[i].reach),v.skill===skills[i]?'primary':'')).join('')}
    <small>${v.skill?v.skill.tag+(v.skill.power?' · ATK '+(a.atk+v.skill.power):''):v.b.moved?'Choose a target':'Move or select a target'}</small>
    <div>${button('wait','WAIT')}${button('maps','MAPS')}</div>
    <small>${muted?'M · muted':'M · sound on'}</small>`
}
function renderOutcome(b){
  const [hit]=b.history,block=b.history.find(h=>h.preview.blocked)
  return `<h2>${b.result}</h2>
    ${hit?.ko?`<div class="result">${hit.skill?.push&&hit.preview.impact?(hit.skill.push>0?'PUSH':'PULL')+' + '+hit.preview.impact:hit.actor.name}<br>${hit.preview.dmg} DMG · KO</div>`:''}
    ${block?`<div class="record">${silhouette(block.actor,58)} <span>${block.intent.icon}</span> ◎ ${silhouette(block.intent.target,58)}</div><b class="blocked">${block.preview.blocked}</b>`:''}
    ${button('retry','REPLAY')}${button('maps','MAPS','primary')}`
}
export function renderBattle(v){
  const {b}=v
  return renderTurnStrip(b)+renderBoard(v)+`<aside class="paper ledger">
    <div class="count">ENEMIES: ${enemies(b).length} LEFT</div>
    ${b.result?renderOutcome(b):v.target?renderForecast(v)+(v.cover||active(b).enemy?'':`<div>${button('confirm','ACT','primary')}${button('cancel','BACK')}</div>`):renderCommands(v)}
    </aside><div id="tip" hidden></div>`
}
