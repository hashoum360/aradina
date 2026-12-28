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
 $('count').textContent=basket.length;$('count').hidden=!basket.length;
 $('added').textContent='';
 $('requestTotal').textContent=kilos(total());
 $('lines').replaceChildren();
 $('empty').hidden=!!basket.length;
 $('produceWarning').hidden=true;
 for(const [idx,i] of basket.entries()){
    const row=document.createElement('div');
    row.className='line';
    row.innerHTML='<img src="assets/'+i.crop+'.webp" alt=""><div><strong>'+label(i.crop)+'</strong><small>'+tr(...modes[i.mode])+'</small></div><label><span>'+tr('الكمية بالكيلو','Weight in kg')+'</span><input type="number" required min="1" max="10000000" step="1" value="'+i.kg+'"></label><button type="button" class="remove" aria-label="'+tr('حذف ','Remove ')+label(i.crop)+'">×</button>';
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
let detailCrop;
function details(k){
 detailCrop=k;
 $('details').innerHTML='<img src="assets/'+k+'.webp" alt=""><h3 id="detail-name">'+label(k)+'</h3><p>' + $(k+'-description').textContent + '</p>';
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

 $('process').setAttribute('aria-label',tr('مجالاتنا','What we do'));
 $('close').setAttribute('aria-label',tr('إغلاق','Close'));
 $('menu').setAttribute('aria-label',tr('القائمة','Menu'));
 $('draft').setAttribute('aria-label',tr('ملخص الطلب','Inquiry summary'));
 document.title=tr('أراضينا | زراعة وتصنيع وتجميد المحاصيل المصرية','Aradina | Egyptian produce, processing and freezing');
 $('langName').textContent=tr('EN','عربي');
 translated.forEach(([el,ar])=>el.textContent=tr(ar,el.dataset.en));
 redraw();
}
function menu(open){
 $('navigation').classList.toggle('expanded',open);
 $('menu').setAttribute('aria-expanded',String(open));
}
$('menu').onclick=()=>menu($('menu').getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if(!$('menu').contains(e.target))menu(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('menu').getAttribute('aria-expanded')==='true'){menu(false);$('menu').focus();}});
document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>details(b.dataset.add));
$('language').onclick=()=>language(tr('en','ar'));
$('when').min=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
language('ar');
document.querySelectorAll('[data-kg]').forEach(b=>b.onclick=()=>{$('amount').value=b.dataset.kg;$('amount').setCustomValidity('');});
