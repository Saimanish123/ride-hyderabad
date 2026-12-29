// Optional end-to-end smoke test in a new, disposable touch profile.
// See docs/MIYAPUR.md. No login, shared browser state or public host.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { BASE, go, open } from '../tools/browser.mjs'
import { albums } from '../src/areas/miyapur/views.ts'

assert.ok(['127.0.0.1','localhost','[::1]'].includes(new URL(BASE).hostname),'local server only')
const {b,p:blank}=await open()
try {
  await blank.close()
  const wide={width:844,height:390}
  const p=await b.newPage({viewport:wide,isMobile:true,hasTouch:true,deviceScaleFactor:1})
  const errors=[], wrong=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{ if (r.status()>=400) errors.push([r.url(),r.status()]) })
  p.on('request',r=>{
    const url=new URL(r.url())
    if (!/^https?:$/.test(url.protocol)) return
    if (url.origin!==new URL(BASE).origin) wrong.push(url.href)
    if (url.pathname.startsWith('/miyapur/')) wrong.push(url.href) // the separate map that Miyapur once was
  })
  p.setDefaultTimeout(12000)
  const tap=selector=>p.locator(selector).first().tap()
  const press=key=>p.keyboard.press(key)
  const book=async()=>{
    await press('Escape')
    await tap('[data-tab=stamps]')
  }
  const check=async()=>{
    assert.deepEqual(errors,[])
    assert.deepEqual(wrong,[])
    assert.deepEqual(await p.evaluate(()=>window.__hyd.errors),[])
  }
  const ready=async()=>{
    await p.waitForFunction(()=>document.documentElement.dataset.ready==='1',null,{timeout:90000})
    // The introduction covers the controls briefly after the engine starts.
    await p.waitForTimeout(3200)
    await check()
  }
  const download=async (button, name)=>{
    const [file]=await Promise.all([p.waitForEvent('download'),button.tap()])
    assert.equal(file.suggestedFilename(),name)
    const png=await readFile(await file.path())
    assert.ok(png.length>10000)
    assert.equal(png.toString('ascii',1,4),'PNG')
    assert.ok(png.readUInt32BE(16)>760)
    await file.delete()
  }
  const lean=process.argv.includes('--lean')
  /** Loads the page at a place of the one map, or where the game itself begins. */
  const visit=async at=>{
    const ll=at?'ll='+(17.438-at.z/110668).toFixed(7)+','+(78.383+at.x/106212).toFixed(7)+',90&':''
    await go(p,ll+'cap=60&hour=8.25'+(lean?'&lean=2&gl=1&q=0':''),90000)
    await ready()
  }
  const away=at=>p.evaluate(([x,z])=>Math.hypot(window.__hyd.ctx.player.x-x,window.__hyd.ctx.player.z-z),[at.x,at.z])

  await visit(albums[0])
  assert.ok(await away(albums[0])<60)
  for (const [i,a] of albums.entries()) {
    if (i) {
      await tap('[data-stamp="'+a.id+'"]')
      await p.getByRole('button',{name:'Go there now'}).tap()
      await p.locator('dialog.fullmap[open]').waitFor({state:'hidden'})
      await p.waitForFunction(label=>{
        const b=document.querySelector('[data-do=views]')
        return b && !b.hidden && b.getAttribute('aria-label')===label+' views'
      },a.label)
    }
    await tap('[data-do=views]')
    await p.locator('dialog.postcards[open]').waitFor()
    assert.equal(await p.locator('.postcards header strong').innerText(),a.views[0].title)
    await p.waitForTimeout(600)
    if (i===0) {
      await tap('.postcards .magnify')
      assert.equal(await p.evaluate(()=>window.__hyd.ctx.camera.view?.enabled),true)
      await download(p.locator('[data-do=postcard]'),'miyapur-mdav-01.png')
    }
    if (a.id==='matrusri-park') {
      await p.setViewportSize({width:360,height:740})
      await p.getByRole('button',{name:'Play cricket'}).tap()
      await p.getByRole('button',{name:'Play 6 balls'}).waitFor()
      await p.setViewportSize(wide)
    }
    await press('Escape')
    await p.waitForFunction(()=>!document.querySelector('dialog[open]'))
    assert.ok(!await p.evaluate(()=>window.__hyd.ctx.camera.view?.enabled))
    await book()
    assert.equal(await p.locator('[data-stamp][data-earned=true]').count(),i+1,a.id)
    if (!i) {
      // Rotate with the book open. Both columns must fit the new width.
      await p.setViewportSize({width:390,height:844})
      await p.waitForFunction(()=>{
        const menu=document.querySelector('dialog.menu[open]')
        const sheet=menu?.querySelector('.stamp-sheet')
        if(!sheet || menu.getBoundingClientRect().right>innerWidth) return false
        const edge=sheet.getBoundingClientRect().right
        return [...sheet.querySelectorAll('strong')].every(e=>e.getBoundingClientRect().right<=edge+1)
      })
      await p.setViewportSize(wide)
    }
    console.log(i+1,a.id)
    await check()
  }
  await download(p.getByRole('button',{name:'Save the collection'}),'miyapur-stamp-book.png')
  await press('Escape')
  await p.locator('dialog.menu[open]').waitFor({state:'hidden'})
  // The same world, five kilometres to the south: no picture stops of Miyapur beside the rider, and the book keeps its stamps.
  await visit(null)
  assert.ok(await away(albums[0])>3000)
  assert.ok(!await p.locator('[data-do=views]').first().isVisible().catch(()=>false))
  await book()
  assert.equal(await p.locator('[data-stamp][data-earned=true]').count(),albums.length)
  await check()
  console.log('Miyapur touch tour passed, including exports and a visit to HITEC City.')
} finally {
  await b.close()
}
