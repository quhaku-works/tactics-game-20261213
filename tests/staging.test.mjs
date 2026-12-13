import assert from 'node:assert/strict'
const stage={style:{},addEventListener(){}}
globalThis.window={addEventListener(){}}
globalThis.document={querySelector:()=>stage}
globalThis.innerWidth=1280
globalThis.innerHeight=800
for(const shot of ['cover','maps','classes','combo']){
  globalThis.location={search:'?shot='+shot+'&seed=7'}
  await import('../game/js/main.js?'+shot)
  const html=stage.innerHTML
  assert.ok(!html.includes('NaN'))
  if(shot==='cover'){
    assert.equal(html.match(/data-unit=/g).length,8)
    assert.equal(html.match(/data-cell=/g).length,70)
    assert.match(html,/TURN <strong>2\/8/)
    assert.match(html,/ENEMIES: 3 LEFT/)
    assert.match(html,/ATK.*9.*HIGH.*\+2.*COVER.*-3/s)
    assert.match(html,/DMG <b>8.*HP 14 → 6/s)
    if(process.argv.includes('--board')){
      const board=html.split('<div class="board">')[1].split('</div>')[0]
      process.stdout.write(board.replace('<svg ','<svg width="896" height="627" xmlns="http://www.w3.org/2000/svg" '))
    }
  }
  if(shot==='maps')assert.equal(html.match(/data-action="map-/g).length,24)
  if(shot==='classes')assert.equal(html.match(/data-action="type-/g).length,18)
  if(shot==='combo')assert.match(html,/ENEMIES: 0 LEFT.*VICTORY.*PUSH \+ WALL.*13 DMG · KO.*BLOCKED: COVER/s)
  if(!process.argv.includes('--board'))console.log('PASS rendered',shot)
}
