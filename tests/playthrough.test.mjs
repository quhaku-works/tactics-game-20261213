import assert from 'node:assert/strict'
const listeners={},timers=[],save=new Map()
function addEventListener(key,fn){listeners[key]=fn}
const stage={style:{},addEventListener}
globalThis.document={querySelector:id=>id==='#stage'?stage:{style:{}},activeElement:{matches:()=>false}}
globalThis.window={addEventListener}
globalThis.localStorage={getItem:k=>save.get(k),setItem:(k,n)=>save.set(k,n)}
globalThis.location={search:''}
globalThis.innerWidth=1280
globalThis.innerHeight=800
globalThis.setTimeout=fn=>timers.push(fn)
await import('../game/js/main.js')
function click(dataset){
  listeners.click({target:{closest:()=>({dataset})}})
}
function button(action){
  assert.ok(stage.innerHTML.includes('data-action="'+action+'"'),action)
  click({action})
}
function cell(pos){click({cell:String(pos)})}
function key(key){listeners.keydown({key,preventDefault(){}})}
function runEnemies(){
  while(timers.length){
    timers.shift()()
    if(timers.length)assert.ok(!stage.innerHTML.includes('data-action="confirm"'))
  }
}
button('help')
button('help')
button('maps')
button('classes')
button('deploy')
cell(33)
assert.match(stage.innerHTML,/Choose a target/)
button('skill-1')
cell(38)
assert.match(stage.innerHTML,/HP 14 → 6/)
button('confirm')
for(let i=0;i<45&&!stage.innerHTML.includes('VICTORY')&&!stage.innerHTML.includes('DEFEAT');i++){
  runEnemies()
  if(stage.innerHTML.includes('data-action="retry"'))break
  const foes=[...stage.innerHTML.matchAll(/class="[^"]*rust" data-unit="(\d+)"/g)].map(m=>Number(m[1]))
  let hit=false
  for(const pos of foes){
    cell(pos)
    if(stage.innerHTML.includes('data-action="confirm"')){
      if(stage.innerHTML.includes('BLOCKED: COVER')){button('cancel');continue}
      button('confirm')
      hit=true
      break
    }
  }
  if(!hit)button('wait')
}
assert.match(stage.innerHTML,/VICTORY/)
assert.ok(save.get('tidewall.0')<=8)
console.log('PASS mouse playthrough and saved victory on turn',save.get('tidewall.0'))
button('retry')
key('ArrowRight')
key('Enter')
key('Tab')
key('Escape')
for(let i=0;i<45&&!stage.innerHTML.includes('DEFEAT');i++){
  key(' ')
  runEnemies()
}
assert.match(stage.innerHTML,/DEFEAT/)
console.log('PASS keyboard playthrough to defeat')
