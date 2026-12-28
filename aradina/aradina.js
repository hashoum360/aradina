/* Commercial contact is deliberately configurable. Only use an owner-confirmed address. */
const salesEmail='';
const $=id=>document.getElementById(id);
const tr=(ar,en)=>document.documentElement.lang==='ar'?ar:en;
const names={strawberry:['فراولة','Strawberries'],broccoli:['بروكلي','Broccoli']};
const modes={fresh:['طازج','Fresh'],frozen:['مجمّد','Frozen'],discuss:['حسب المتاح','Subject to availability']};
const label=k=>tr(...names[k]);
const lineKey='aradina.quote.v1';
const allowed=k=>Object.hasOwn(names,k);
let basket=[];
try{
 const saved=JSON.parse(localStorage.getItem(lineKey));
 if(Array.isArray(saved))basket=saved.filter(i=>i&&allowed(i.crop)&&Object.hasOwn(modes,i.mode)&&Number.isInteger(i.kg)&&i.kg>0&&i.kg<=10000000);
}catch{}
function total(){return basket.reduce((s,i)=>s+i.kg,0);}
function kilos(n){return n.toLocaleString('en-US')+' '+tr('كجم','kg');}
function redraw(){
 try{localStorage.setItem(lineKey,JSON.stringify(basket));}catch{}
 $('count').textContent=basket.length;
 $('added').textContent='';
 $('requestTotal').textContent=kilos(total());
 $('lines').replaceChildren();
 $('empty').hidden=!!basket.length;
 $('produceWarning').hidden=true;
 for(const [idx,i] of basket.entries()){
    const row=document.createElement('div');
    row.className='line';
    row.innerHTML='<img src="generated/'+i.crop+'.png" data-saql-view="'+i.crop+'" alt=""><div><strong>'+label(i.crop)+'</strong><small>'+tr(...modes[i.mode])+'</small></div><label><span>'+tr('الكمية بالكيلو','Weight in kg')+'</span><input type="number" required min="1" max="10000000" step="1" value="'+i.kg+'"></label><button type="button" class="remove" aria-label="'+tr('حذف ','Remove ')+label(i.crop)+'">×</button>';
    const q=row.querySelector('input');
    q.addEventListener('input',()=>{
      $('result').hidden=true;
      if(!q.validity.valid)return;
      i.kg=q.valueAsNumber;
      $('requestTotal').textContent=kilos(total());
      try{localStorage.setItem(lineKey,JSON.stringify(basket));}catch{}
    });
    row.querySelector('button').onclick=()=>{basket.splice(idx,1);redraw();};
    $('lines').append(row);
 }
 $('result').hidden=true;
}
function add(crop,mode,kg){
 if(!allowed(crop)||!Object.hasOwn(modes,mode)||!Number.isInteger(kg)||kg<=0||kg>10000000)return false;
 const prev=basket.find(i=>i.crop===crop&&i.mode===mode);
 if(prev&&prev.kg+kg>10000000)return false;
 if(prev)prev.kg+=kg;else basket.push({crop,mode,kg});
 redraw();
 return true;
}
function requestText(){
 const line=(ar,en,key)=>$(key).value.trim()?tr(ar,en)+' — '+$(key).value.trim():'';
 return [tr('طلب عرض سعر للتصدير | أراضينا، مصر','Export quotation request | Aradina, Egypt'),
 ...basket.map(i=>label(i.crop)+' · '+tr(...modes[i.mode])+' · '+kilos(i.kg)),
 tr('الإجمالي','Total')+' — '+kilos(total()),line('الشركة','Company','company'),line('البريد الإلكتروني','Email','mail'),
 line('بلد الوصول','Destination country','country'),line('الميناء أو المدينة','Port or city','port'),
 line('موعد الوصول المطلوب','Requested arrival','when'),line('التعبئة والمواصفات','Packaging and specifications','packing'),
 tr('برجاء تأكيد التوافر والسعر وشروط الشحن.','Please confirm availability, pricing and shipment terms.')].filter(Boolean).join('\n');
}
$('order').addEventListener('input',()=>{$('result').hidden=true;});
$('order').querySelector('[type=submit]').onclick=e=>{
 if(!basket.length){e.preventDefault();$('produceWarning').hidden=false;$('empty').focus();}
};
$('order').onsubmit=e=>{
 e.preventDefault();
 if(!basket.length){$('produceWarning').hidden=false;$('empty').focus();return;}
 const msg=requestText();
 $('copy').textContent=tr('نسخ الطلب','Copy');
 $('draft').value=msg;
 $('result').hidden=false;
 $('send').hidden=!salesEmail;
 if(salesEmail)$('send').href='mailto:'+salesEmail+'?subject='+encodeURIComponent('Aradina | RFQ')+'&body='+encodeURIComponent(msg);
 $('result').scrollIntoView({block:'nearest'});
};
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('draft').value);$('copy').textContent=tr('تم النسخ','Copied');}
 catch{$('draft').select();$('copy').textContent=tr('انسخ النص المحدد','Copy selected text');}
};
$('download').onclick=()=>{
 const link=document.createElement('a');
 link.href='data:text/plain;charset=utf-8,'+encodeURIComponent('\ufeff'+$('draft').value);
 link.download='Aradina-RFQ.txt';link.click();
};
const scene=$('product'),poster=$('fallback'),host=$('showcase');
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
let crop='strawberry',detailCrop=crop,view=null,yaw=-.16,progress=0,target=0,frame,startX,visible=true,disabled=false,greensRequested=false;
const greens=()=>crop==='broccoli';
const cards={
 strawberry:['اذكر الحجم المطلوب، والوزن الصافي للعبوة، وهل تحتاج الثمار كاملة أم مقطعة.','Specify fruit size, pack weight and whether you require whole or sliced fruit.'],
 broccoli:['حدّد إن كنت تحتاج رؤوسًا كاملة أم زهرات منفصلة، ومقاس الزهرة ووزن الكرتونة.','Specify whole heads or individual florets, the preferred floret size and net carton weight.']
};
let hoverFrame=0, tiltX=0, tiltY=0, goalX=0, goalY=0, pointer=null;
function stopTilt(){
 cancelAnimationFrame(hoverFrame);
 hoverFrame=tiltX=tiltY=goalX=goalY=0;
}
function track(x,y){
 goalX=x;goalY=y;
 if(!visible||reduce.matches||!view||hoverFrame)return;
 function follow(){
   hoverFrame=0;
   if(!view||!visible||reduce.matches){stopTilt();return;}
   tiltX+=(goalX-tiltX)*.23;tiltY+=(goalY-tiltY)*.23;
   if(Math.abs(tiltX-goalX)+Math.abs(tiltY-goalY)>.007)hoverFrame=requestAnimationFrame(follow);
   else{tiltX=goalX;tiltY=goalY;}
   draw();
 }
 hoverFrame=requestAnimationFrame(follow);
}
function buttons(){
 const open=target===1;
 $('reveal').textContent=greens()?(open?tr('اجمع الزهرات','Reassemble'):tr('افصل الزهرات','Separate florets')):(open?tr('أعد التاج','Restore crown'):tr('ارفع التاج','Lift crown'));
 $('reveal').setAttribute('aria-pressed',String(open));
 $('index').textContent=greens()?'02':'01';
 $('dragHint').textContent=view?tr('اسحب للتدوير  360°','Drag to rotate  360°'):label(crop);
 scene.setAttribute('aria-label',label(crop)+tr('، الأسهم للتدوير والمسافة للتبديل',' — arrows rotate, space toggles'));
 $('reset').title=tr('إعادة زاوية العرض','Reset view');
 $('reset').setAttribute('aria-label',$('reset').title);
 $('close').setAttribute('aria-label',tr('إغلاق','Close'));
 document.querySelectorAll('[data-pick]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pick===crop)));
 host.classList.toggle('green',greens());
}
function fallback(){
 poster.hidden=false;scene.hidden=true;
 const name=greens()?(target?'florets':'broccoli'):(target?'crown':'hero');
 poster.src='generated/'+name+'.png';poster.dataset.saqlView=name;poster.alt=label(crop);
 buttons();
}
function draw(){
 if(!view||!visible)return;
 try{
   view.draw({yaw:yaw+.082*tiltX,pitch:(greens() ? .37:.22)+.064*tiltY,
     distance:greens()?4.12:3.58+.33*progress,progress,
     moving:(progress>0&&progress<1)||!!hoverFrame||pointer!==null,lightX:tiltX,lightY:tiltY});
   poster.hidden=true;
 }catch{view.dispose();view=null;disabled=true;fallback();}
}
function mount(){
 const data=greens()?window.ARADINA_GREENS:window.SAQL_SCENE;
 if(!data||disabled){fallback();return;}
 try{
   view=window.saql(scene,data);scene.hidden=false;draw();buttons();
 }catch{view=null;disabled=true;fallback();}
}
function reset(){
 stopTilt();pointer=null;
 cancelAnimationFrame(frame);progress=target=0;yaw=greens() ? .33:-.16;
 buttons();if(view)draw();else fallback();
}
function choose(key){
 if(key===crop)return;
 view?.dispose();view=null;crop=key;reset();
 if(greens()&&!window.ARADINA_GREENS&&!greensRequested&&!disabled){
   const script=document.createElement('script');greensRequested=true;
   script.onload=()=>{if(greens()&&!view)mount();};
   script.onerror=()=>{greensRequested=false;};
   script.src='generated/greens.js';document.head.appendChild(script);
 }
 mount();
}
$('reveal').onclick=()=>{
 target=1-target;buttons();cancelAnimationFrame(frame);
 if(!view){progress=target;fallback();return;}
 if(reduce.matches){progress=target;draw();return;}
 const start=performance.now(),from=progress;
 function animate(t){
   const k=reduce.matches||!visible?1:Math.max(0,Math.min(1,(t-start)/610));
   progress=from+(target-from)*k*k*(3-2*k);draw();
   if(k<1&&view)frame=requestAnimationFrame(animate);
 }
 animate(start);
};
$('reset').onclick=reset;
scene.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return;
 pointer=e.pointerId;startX=e.clientX;scene.setPointerCapture(pointer);track(0,0);
};
scene.onpointermove=e=>{
 if(!e.isPrimary)return;
 if(pointer!==null){
   if(pointer!==e.pointerId||Math.abs(e.clientX-startX)<4)return;
   yaw+=(e.clientX-startX)*.012;startX=e.clientX;draw();return;
 }
 if(e.pointerType==='mouse'){
   const r=scene.getBoundingClientRect();
   track(2*(e.clientX-r.left)/r.width-1,2*(e.clientY-r.top)/r.height-1);
 }
};
scene.onlostpointercapture=scene.onpointercancel=e=>{
 if(pointer===e.pointerId){pointer=null;startX=null;track(0,0);if(reduce.matches)draw();}
};
scene.onpointerleave=()=>track(0,0);
reduce.addEventListener('change',()=>{stopTilt();cancelAnimationFrame(frame);progress=target;draw();});
scene.onkeydown=e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){yaw+=e.key==='ArrowLeft'?-.24:.24;draw();}
 else if(e.key===' ')$('reveal').click();
 else if(e.key.toLowerCase()==='r')reset();
 else return;
 e.preventDefault();
};
scene.addEventListener('webglcontextlost',()=>{disabled=true;view=null;fallback();});
addEventListener('resize',draw);
if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(!visible)stopTilt();draw();}).observe(host);
document.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>choose(b.dataset.pick));
function details(k){
 detailCrop=k;
 $('details').innerHTML='<img data-saql-view="'+k+'" src="generated/'+k+'.png" alt=""><h3>'+label(k)+'</h3><p>'+tr(...cards[k])+'</p>';
 $('mode').replaceChildren(...['discuss','fresh','frozen'].map(m=>new Option(tr(...modes[m]),m)));
 $('amount').value='';$('amount').setCustomValidity('');
 $('detail').showModal();
}
$('close').onclick=()=>$('detail').close();
$('amount').oninput=()=>$('amount').setCustomValidity('');
$('add').onsubmit=e=>{
 e.preventDefault();
 if(!add(detailCrop,$('mode').value,$('amount').valueAsNumber)){
   $('amount').setCustomValidity(tr('راجع الكمية الإجمالية','Check the total quantity'));$('amount').reportValidity();return;
 }
 $('added').textContent=label(detailCrop)+' · '+kilos($('amount').valueAsNumber)+' · '+tr('أُضيف إلى طلب التصدير','Added to the export inquiry');
 $('detail').close();location.hash='request';$('request').scrollIntoView();
};
const translated=Array.from(document.querySelectorAll('[data-en]'),el=>[el,el.textContent]);
function language(lang){
 document.documentElement.lang=lang;
 document.documentElement.dir=lang==='ar'?'rtl':'ltr';
 document.querySelector('.picker').setAttribute('aria-label',tr('المحصول','Crop'));
 $('draft').setAttribute('aria-label',tr('ملخص الطلب','Inquiry summary'));
 document.title=tr('أراضينا | تصدير الفراولة والبروكلي من مصر','Aradina | Egyptian strawberry & broccoli exports');
 $('language').textContent=tr('EN','عربي');
 translated.forEach(([el,ar])=>el.textContent=tr(ar,el.dataset.en));
 $('cards').innerHTML=Object.keys(names).map((k,i)=>
 '<article class="card"><span class="number">0'+(i+1)+'</span><img src="generated/'+k+'.png" alt="'+label(k)+'" data-saql-view="'+k+'"><h3>'+label(k)+'</h3><p>'+tr(...cards[k])+'</p><div class="cardBottom"><button class="button" data-add="'+k+'">'+tr('حدّد الكمية','Choose quantity')+' ＋</button><a href="#top" class="textLink" data-view="'+k+'">'+tr('عرض ثلاثي الأبعاد','3D view')+'</a></div></article>').join('');
 document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>details(b.dataset.add));
 document.querySelectorAll('[data-view]').forEach(a=>a.onclick=()=>choose(a.dataset.view));
 redraw();buttons();if(!view)fallback();else draw();
}
$('language').onclick=()=>language(tr('en','ar'));
$('when').min=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
language('ar');
window.addEventListener('DOMContentLoaded',()=>{if(!view)mount();});

document.querySelectorAll('[data-kg]').forEach(b=>b.onclick=()=>{$('amount').value=b.dataset.kg;$('amount').setCustomValidity('');});