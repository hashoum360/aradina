from pathlib import Path
from playwright.sync_api import sync_playwright
Path('../previews').mkdir(exist_ok=True)
root=Path('index.html').resolve().as_uri()
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for w,h in [(1440,940),(390,844)]:
        p=b.new_page(viewport={'width':w,'height':h},device_scale_factor=1,reduced_motion='reduce')
        p.set_default_timeout(10000)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.goto(root)
        p.wait_for_selector('#product[data-saql-build]')
        p.wait_for_timeout(450)
        def snap(name):
            p.screenshot(path='../previews/'+name+str(w)+'.png')
        p.evaluate('document.fonts.ready')
        snap('start')
        if w==1440:
            p.screenshot(path='../previews/Aradina-full.png',full_page=True)
        assert p.evaluate("document.body.scrollWidth<=innerWidth")
        assert p.is_hidden('#produceWarning')
        p.click('#order [type=submit]')
        assert p.is_visible('#produceWarning')
        p.evaluate("scrollTo({top:0,behavior:'instant'})")
        p.focus('#product')
        p.keyboard.press('ArrowLeft')
        p.keyboard.press('Space')
        assert p.get_attribute('#reveal','aria-pressed')=='true'
        snap('crown')
        p.click('[data-pick=broccoli]')
        p.wait_for_function("()=>window.ARADINA_GREENS && document.querySelector('canvas').dataset.saqlBuild===ARADINA_GREENS.build")
        p.click('#language')
        p.evaluate("scrollTo({top:0,behavior:'instant'})")
        p.wait_for_timeout(160)
        snap('greens')
        p.click('#reveal')
        assert p.get_attribute('#reveal','aria-pressed')=='true'
        p.click('#reset')
        assert p.get_attribute('#reveal','aria-pressed')=='false'
        assert p.evaluate("document.body.scrollWidth<=innerWidth")
        for i in ['broccoli','strawberry']:
            p.click('[data-add='+i+']')
            p.click('[data-kg="500"]')
            p.click('#add [type=submit]')
        assert p.is_hidden('#produceWarning')
        p.reload()
        assert p.inner_text('#count')=='2'
        p.locator('#lines input').first.fill('725')
        assert '1,225' in p.inner_text('#requestTotal')
        p.locator('.remove').first.click()
        assert p.inner_text('#count')=='1'
        for f,v in [('company','Demo'),('mail','buyer@example.org'),('country','Italy'),('port','Genoa')]:
            p.fill('#'+f,v)
        p.click('#order [type=submit]')
        assert 'Genoa' in p.input_value('#draft')
        with p.expect_download() as dl:
            p.click('#download')
        assert 'Genoa' in dl.value.path().read_text()
        assert not errors,errors
        p.close()
        print('PASS quote, language and 3D',w)
    p=b.new_page()
    p.add_init_script("HTMLCanvasElement.prototype.getContext=()=>null")
    p.goto(root)
    p.click('[data-pick=broccoli]')
    p.click('#reveal')
    p.locator('#fallback').evaluate('i=>i.decode()')
    assert p.get_attribute('#fallback','src')=='generated/florets.png'
    print('PASS non-WebGL')
    b.close()