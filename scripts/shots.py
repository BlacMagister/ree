"""Render the production build in an isolated Chromium context without network access."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, shutil, subprocess

out=Path('screenshots')
out.mkdir(exist_ok=True)
data=json.loads(subprocess.check_output(['node','scripts/fixtures.mjs']))
base='https://tower.test/'
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which('chromium'))
    page=browser.new_page(viewport={'width':1280,'height':860},has_touch=True)
    errors=[]
    page.on('pageerror',lambda err: errors.append(str(err)))
    def route(r):
        if r.request.url==base+'seed':
            r.fulfill(content_type='text/html',body='<title>Fixture</title>')
            return
        path=Path('dist',r.request.url[len(base):] or 'index.html')
        if r.request.url.startswith(base) and path.is_file() and path.resolve().is_relative_to(Path('dist').resolve()):
            r.fulfill(path=path)
        else:
            errors.append(r.request.url)
            r.abort()
    page.route('**/*',route)
    page.add_init_script("""window.drawCounts={rect:0,gradient:0,text:0};
    for(const [method,key] of Object.entries({fillRect:'rect',createRadialGradient:'gradient',strokeText:'text'})){
      const proto=CanvasRenderingContext2D.prototype, original=proto[method]
      proto[method]=function(...args){drawCounts[key]++;return original.apply(this,args)}
    }""")
    page.goto(base)
    for room in data['rooms']:
        page.goto(base+"seed")
        page.evaluate('([key,room])=>localStorage.setItem(key,JSON.stringify(room))',[data['saveKey'],room])
        page.goto(base)
        page.wait_for_function("n=>document.querySelector('#floor').textContent.startsWith('LANTAI '+n+' ')",arg=room['floor'],timeout=4000)
        name=room['zone']['name'].lower()
        boss=next((e for e in room['enemies'] if e['boss']),None)
        if boss:
            name+='-'+boss['name'].lower().replace(' ','-')
        page.locator('canvas').screenshot(path=out/(name+'.png'))
        if room['floor']==1:
            print('12 frames',page.evaluate("""async()=>{const frame=()=>new Promise(requestAnimationFrame)
             await frame();const old={...drawCounts};for(let i=0;i<12;i++)await frame()
             return Object.fromEntries(Object.keys(old).map(k=>[k,drawCounts[k]-old[k]]))}"""))
    page.click('#skills')
    for i,name in enumerate(['tas','status','skill']):
        page.locator('[data-tab]').nth(i).click()
        page.locator('#sheet').screenshot(path=out/(name+'.png'))
    page.click('#close')
    for name,w,h in [('portrait',390,844),('landscape',844,390),('compact',320,568)]:
        page.set_viewport_size(dict(width=w,height=h))
        page.screenshot(path=out/(name+'.png'))
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth && document.documentElement.scrollHeight<=innerHeight'),name
    page.tap('#dash')
    page.wait_for_function("document.getElementById('dash').textContent!=='Dash'",timeout=2000)
    page.evaluate("window.dispatchEvent(new Event('blur'))")
    page.wait_for_function("document.getElementById('pause').textContent==='Lanjut'",timeout=2000)
    page.reload()
    page.wait_for_function("document.getElementById('pause').textContent==='Lanjut'",timeout=2000)
    page.tap('#pause')
    page.keyboard.down('Space')
    page.wait_for_function("document.getElementById('dash').textContent==='Dash'",timeout=4000)
    page.keyboard.press('Shift')
    page.wait_for_function("document.getElementById('dash').textContent!=='Dash'",timeout=2000)
    page.keyboard.up('Space')
    browser.close()
    assert not errors,errors
