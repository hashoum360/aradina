from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

location=sys.argv[1] if len(sys.argv)>1 else Path('index.html').resolve().as_uri()
folder=Path('deliverables')
folder.mkdir(exist_ok=True)
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for w,h in [(1440,930),(390,844),(320,740),(820,1040),(1024,768)]:
        errors=[]
        p=b.new_page(viewport=dict(width=w,height=h),reduced_motion='reduce')
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.on('response',lambda r: errors.append(r.url) if r.status>=400 else None)
        p.set_default_timeout(8000)
        p.goto(location)
        p.evaluate('document.fonts.ready')
        p.evaluate("Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()}))")
        assert p.evaluate('document.fonts.check("800 20px Cairo") && document.fonts.check("700 20px Manrope")')
        assert not p.locator('canvas').count()
        assert not p.evaluate("performance.getEntriesByType('resource').some(e=>/scene.js|greens.js|engine|generated/.test(e.name))")
        for lang in ('ar','en'):
            assert p.get_attribute('html','lang')==lang
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(w,lang)
            if w in [390,1440,820]:
                p.screenshot(path=str(folder/f'{lang}-{w}.jpg'),quality=88)
            if w==1440 and lang=='ar':
                p.screenshot(path=str(folder/'Aradina-full.jpg'),quality=82,full_page=True)
            if lang=='ar':p.click('#language')
        if w<960:
            p.click('#menu')
            p.click('#navigation a[href="#produce"]')
            assert not p.is_visible('#navigation')
        p.click('#order [type=submit]')
        assert p.is_visible('#produceWarning')
        for i in ['strawberry','broccoli']:
            p.click('[data-add='+i+']')
            p.select_option('#mode','frozen')
            p.click('[data-kg="500"]')
            p.click('#add [type=submit]')
        p.reload()
        assert p.inner_text('#count')=='2'
        p.evaluate("Promise.all([...document.querySelectorAll('.line img')].map(i=>i.decode()))")
        p.locator('#lines input').first.fill('725')
        assert '1,225' in p.inner_text('#requestTotal')
        p.locator('.remove').first.click()
        assert p.inner_text('#count')=='1'
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
        for f,v in [('company','Demo'),('mail','buyer@example.org'),('country','Italy'),('port','Genoa')]:
            p.fill('#'+f,v)
        p.click('#order [type=submit]')
        with p.expect_download() as dl:p.click('#download')
        assert 'Genoa' in dl.value.path().read_text()
        assert not errors,errors
        print('PASS photos, local fonts, language, navigation and RFQ',w,location)
        p.close()
    b.close()
