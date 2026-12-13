import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({args:['--allow-file-access-from-files','--no-zygote','--single-process','--disable-gpu']})
try{
  const page=await browser.newPage({viewport:{width:1280,height:800}})
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  const url=pathToFileURL(resolve('game/index.html')).href
  for(const shot of ['cover','maps','classes','combo','title']){
    await page.goto(url+'?shot='+shot+'&seed=7')
    assert.deepEqual(errors,[])
    await page.screenshot({path:'/tmp/'+shot+'.png'})
    if(shot==='cover'){
      assert.match(await page.locator('.hp').innerText(),/14 → 6/)
      await page.locator('[data-cell="36"]').click()
      assert.match(await page.locator('.ledger').innerText(),/Twinfin/)
    }
    if(shot==='combo'){
      const result=await page.locator('.ledger').innerText()
      for(const phrase of ['PUSH + WALL','BLOCKED: COVER','VICTORY','0 LEFT'])assert.ok(result.includes(phrase),result)
    }
    console.log('PASS',shot)
  }
  for(const action of ['help','help','maps','classes','deploy'])await page.locator('[data-action="'+action+'"]').last().click()
  await page.locator('[data-cell="33"]').click()
  await page.locator('[data-action="wait"]').click()
  assert.deepEqual(errors,[])
  console.log('PASS mouse navigation and battle')
}finally{await browser.close()}
