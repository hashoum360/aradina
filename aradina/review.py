"""Compare the live C++ meshes at fixed angles. Outputs are outside the storefront."""
import json
import statistics
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

out=Path('../previews/review')
out.mkdir(parents=True,exist_ok=True)

def check_scene(browser, file, name):
    page=browser.new_page(viewport={'width':1280,'height':900},reduced_motion='reduce')
    page.goto(file.resolve().as_uri())
    page.wait_for_selector('canvas[data-saql-build]')
    page.evaluate("document.fonts.ready")
    report={}
    for key in ['strawberry','broccoli']:
        if key=='broccoli':
            page.click('[data-pick=broccoli]')
            page.wait_for_function("()=>window.ARADINA_GREENS && scene.dataset.saqlBuild===ARADINA_GREENS.build")
        page.evaluate("reset()")
        for pose,amount,angle in [('neutral',0,0),('start',0,0),('half',.5,0),('open',1,0),('side',1,1.57)]:
            page.evaluate("""([t,r,grey,current])=>{
              const model=greens()?ARADINA_GREENS:SAQL_SCENE;
              const colors=grey?Object.fromEntries(model.parts.map(p=>[p.id,0x999999])):{};
              view.draw({yaw:yaw+r,pitch:greens() ? .37:.22,distance:greens()?4.12:3.58+(current ? .33*t:0),progress:t,colors});
            }""",[amount,angle,pose=='neutral',name=='after'])
            page.locator('#product').screenshot(path=str(out/f'{name}-{key}-{pose}.png'))
        deltas=page.evaluate("""async()=>{
           const seq=[];
           for(let i=0;i<25;i++){
             const t=await new Promise(resolve=>requestAnimationFrame(resolve));
             if(i>=4)seq.push(t);
             progress=(1-Math.cos(i*Math.PI/12))/2;draw();
           }
           reset();
           return seq.slice(1).map((t,i)=>t-seq[i]);
        }""")
        report[key]={'sample_frames':len(deltas),'median_ms':round(statistics.median(deltas),2),
                    'mean_ms':round(statistics.mean(deltas),2),'max_ms':round(max(deltas),2)}
    page.close()
    return report

def interaction(browser):
    p=browser.new_page(viewport={'width':1280,'height':900},reduced_motion='no-preference')
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(Path('index.html').resolve().as_uri())
    p.wait_for_selector('canvas[data-saql-build]')
    p.set_default_timeout(6500)
    r=p.locator('canvas').bounding_box()
    x,y=r['x']+.7*r['width'],r['y']+.4*r['height']
    p.mouse.move(x,y)
    p.wait_for_function("()=>tiltX>.05")
    p.mouse.down()
    p.mouse.move(x-50,y,steps=3)
    p.mouse.up()
    p.mouse.move(1,1)
    p.wait_for_function("()=>tiltX===0&&tiltY===0&&pointer===null")
    assert p.evaluate('Math.abs(yaw+.16)>.3')
    assert p.evaluate('scene.width===Math.round(scene.clientWidth*devicePixelRatio)')
    p.evaluate("""()=>{reset();document.querySelector('#reveal').click()}""")
    p.wait_for_function("()=>progress>0&&progress<1")
    p.evaluate("document.querySelector('#reveal').click()")
    p.wait_for_function("()=>progress===0&&target===0")
    p.evaluate("()=>{choose('broccoli');choose('strawberry')}")
    p.wait_for_function("()=>!!window.ARADINA_GREENS")
    assert p.evaluate("crop==='strawberry'&&scene.dataset.saqlBuild===SAQL_SCENE.build")
    p.evaluate("choose('broccoli')")
    assert p.evaluate("scene.dataset.saqlBuild===ARADINA_GREENS.build")
    p.evaluate("document.querySelector('#reveal').click()")
    p.wait_for_function('()=>progress===1')
    p.wait_for_timeout(200)
    count=p.get_attribute('#product','data-saql-frames')
    p.wait_for_timeout(240)
    assert count==p.get_attribute('#product','data-saql-frames')
    assert not errors,errors
    p.close()
    print('PASS pointer tilt, rotation, return, reversal, rapid change and idle')

with sync_playwright() as pw:
    b=pw.chromium.launch()
    result={'environment':'Headless Chromium in GitHub Actions, 1280 x 900. Not a physical phone.'}
    if len(sys.argv)>1:
        result['before']=check_scene(b,Path(sys.argv[1]),'before')
    result['after']=check_scene(b,Path('index.html'),'after')
    interaction(b)
    b.close()
    print('Review timing',result)
    (out/'timing.json').write_text(json.dumps(result,indent=2))
