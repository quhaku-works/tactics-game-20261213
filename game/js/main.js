import {renderScreen} from './render-screens.js'
import {createBattle,finishAction,active,recordVictory} from './battle-state.js'
import {updateEnemyIntents} from './enemy-ai.js'
import {living,moves,distance} from './grid-pathfind.js'
import {ABILITY_SYNERGIES_42 as skills} from './ability-synergies.js'
import {terrain} from './terrain-modifiers.js'
import {blip,toggleMute} from './audio.js'

const stage=document.querySelector('#stage')
const v={screen:'title',id:0,type:0,squad:[0,1,2,3,4]}
let timer,scale
function resize(){
  scale=Math.min(innerWidth/1280,innerHeight/800)
  stage.style.transform='translate(-50%,-50%) scale('+scale+')'
}
function draw(){
  stage.innerHTML=renderScreen(v)
}
function startBattle(){
  clearTimeout(timer)
  Object.assign(v,{b:createBattle(v.id,v.squad),screen:'battle',cover:false,skill:undefined,target:null,cursor:null})
  nextAction()
}
function nextAction(){
  const b=v.b,a=active(b)
  Object.assign(v,{skill:undefined,target:null,cursor:null,cover:false})
  updateEnemyIntents(b)
  if(b.result)recordVictory(b)
  else if(a.enemy){
    timer=setTimeout(()=>{
      const intent=a.intent
      a.pos=intent.pos
      if(intent.attack){
        v.target=intent.target
        v.skill=intent.skill
      }
      draw()
      timer=setTimeout(()=>commit(v.target),650)
    },470)
  }
  draw()
}
function commit(target){
  blip(target?185:320)
  finishAction(v.b,target,v.skill)
  nextAction()
}
function cancel(){
  if(v.target)v.target=null
  else v.skill=undefined
  v.cover=false
  draw()
}
function selectCell(pos){
  const b=v.b,a=active(b)
  if(b.result||a.enemy)return
  const unit=living(b).find(u=>u.pos===pos)
  v.cursor=pos
  if(unit&&unit===v.target)return commit(unit)
  v.cover=false
  v.target=null
  if(!unit&&!b.moved&&moves(b,a).has(pos)){
    a.pos=pos
    b.moved=true
    updateEnemyIntents(b)
  }else if(unit){
    const support=!!(v.skill?.heal||v.skill?.shield)
    if(unit.enemy!==support&&distance(pos,a.pos)<=a.range+(v.skill?.reach||0))v.target=unit
  }
  draw()
  if(unit&&!v.target)showTip(pos)
}
function handleAction(action){
  blip()
  const [name,key]=action.split('-')
  if(['maps','classes','title'].includes(name)){
    clearTimeout(timer)
    v.screen=name
    v.help=false
  }else if(name==='help')v.help=!v.help
  else if(name==='map')v.id=Number(key)
  else if(name==='type')v.type=Number(key)
  else if(name==='toggle'){
    if(v.squad.includes(v.type))v.squad=v.squad.filter(i=>i!==v.type)
    else{
      if(v.squad.length===5)v.squad.shift()
      v.squad.push(v.type)
    }
  }else if(name==='deploy'||name==='retry'){
    if(v.squad.length===5)return startBattle()
    else return
  }else if(name==='wait')return commit()
  else if(name==='confirm')return commit(v.target)
  else if(name==='cancel')return cancel()
  else if(name==='skill'||name==='basic')v.skill=skills[key]
  draw()
}
function showTip(pos){
  const tip=document.querySelector('#tip')
  if(!tip||v.cover||v.b.result||active(v.b).enemy||v.target)return
  const u=living(v.b).find(x=>x.pos===pos)
  let message=terrain[v.b.map.tiles[pos]].name
  if(u){
    message+='<br>'+u.name+' · HP '+u.hp+'/'+u.max+' · ATK '+u.atk+' · R '+u.range
    if(u.mark)message+=' · Marked'
    if(u.stun)message+=' · Stunned'
    if(u.ward)message+=' · Ward '+u.ward
    const i=u.intent
    if(i)message+='<br>'+i.icon+' '+(i.attack?i.skill?.name||'Strike':'Move')+' → '+i.target.name
  }
  tip.innerHTML=message
  tip.style.left=Math.min(560,34+pos%10*89.6)+'px'
  tip.style.top=(139+Math.floor(pos/10)*89.6+(pos<50?91:-112))+'px'
  tip.hidden=false
}
stage.addEventListener('mouseover',e=>{
  const el=e.target.closest('[data-cell],[data-unit]')
  if(el)showTip(Number(el.dataset.cell??el.dataset.unit))
  else if(document.querySelector('#tip'))document.querySelector('#tip').hidden=true
})
stage.addEventListener('click',e=>{
  const el=e.target.closest('[data-action],[data-cell],[data-unit]')
  if(!el)return
  if(el.dataset.action)handleAction(el.dataset.action)
  else selectCell(Number(el.dataset.cell??el.dataset.unit))
})
window.addEventListener('keydown',e=>{
  const k=e.key.toLowerCase()
  if(k==='m'){toggleMute();draw();return}
  const dir={arrowleft:-1,a:-1,arrowright:1,d:1,arrowup:-10,w:-10,arrowdown:10,s:10}[k]
  if(v.screen!=='battle'){
    if(k==='escape')handleAction(v.help?'help':v.screen==='classes'?'maps':'title')
    if(k==='enter'&&!document.activeElement.matches('button')){
      e.preventDefault()
      handleAction(v.help?'help':v.screen==='title'?'maps':v.screen==='maps'?'classes':'deploy')
    }
    if(dir&&v.screen!=='title'){
      const maps=v.screen==='maps',count=maps?24:18
      handleAction((maps?'map-':'type-')+(((maps?v.id:v.type)+(Math.abs(dir)===1?dir:Math.sign(dir)*(maps?6:3))+count)%count))
    }
    if(k===' '&&v.screen==='classes'&&!document.activeElement.matches('button'))handleAction('toggle')
    return
  }
  e.preventDefault()
  const b=v.b,a=active(b)
  if(b.result){
    if(k==='enter'||k==='escape')handleAction(k==='enter'?'retry':'maps')
    return
  }
  if(a.enemy)return
  const p=v.cursor??a.pos
  if(dir&&p+dir>=0&&p+dir<70&&distance(p,p+dir)===1){
    v.cursor=p+dir
    v.target=null
    v.cover=false
    draw()
  }else if(k==='enter')selectCell(v.target?.pos??p)
  else if(k==='escape')cancel()
  else if(k===' ')commit()
  else if(k==='tab'){
    const units=living(b)
    v.cursor=units[(units.findIndex(u=>u.pos===p)+1)%units.length].pos
    v.target=null
    v.cover=false
    draw()
    showTip(v.cursor)
  }else if('0123'.includes(k)){
    const i=a.abilities[Number(k)-1]
    if(a.spent&&skills[i]?.stun)return
    v.target=null
    v.cover=false
    handleAction(i==null?'basic':'skill-'+i)
  }
})

function stageShot(shot){
  if(shot==='maps'||shot==='classes')v.screen=shot
  if(shot==='maps')v.id=7
  if(shot==='classes')v.type=1
  if(shot==='cover'||shot==='combo'){
    v.screen='battle'
    v.id=shot==='cover'?0:1
    const b=v.b=createBattle(v.id,v.squad)
    const find=name=>b.units.find(u=>u.name===name)
    if(shot==='cover'){
      b.turn=2
      active(b).pos=33
      find('Keelguard').pos=12
      find('Twinfin').pos=42
      find('Bellfloat').pos=53
      find('Ringkiln').pos=21
      v.target=find('Cragjaw')
      v.target.pos=36
      v.cover=true
      updateEnemyIntents(b)
    }else{
      b.turn=4
      const raider=find('Driftpin')
      for(const u of b.units)if(u.enemy&&u!==raider)u.hp=0
      raider.pos=35
      find('Keelguard').pos=34
      b.index=b.units.indexOf(raider)
      updateEnemyIntents(b)
      finishAction(b,find('Spirewake'))
      finishAction(b,raider,skills[3])
    }
  }
}
resize()
window.addEventListener('resize',resize)
stageShot(new URLSearchParams(location.search).get('shot'))
draw()
