
(function(){
'use strict';
const ANAHTAR='mad_rehber',ZHZ=12.5,KAR_SN=.062;
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function ayarOku(){let a={};try{a=JSON.parse(localStorage.getItem(ANAHTAR)||'{}')||{}}catch(e){}return{ses:a.ses!==false,hiz:[.8,.9,1,1.15].includes(a.hiz)?a.hiz:.9,altyazi:a.altyazi!==false}}

function pusulaSVG(){return'<svg class="rh-pusula" viewBox="0 0 120 132" aria-hidden="true"><defs>'+
 '<radialGradient id="rhG1" cx="40%" cy="32%" r="75%"><stop offset="0" stop-color="#7ff0e4"/><stop offset=".55" stop-color="#2bb3aa"/><stop offset="1" stop-color="#156a70"/></radialGradient>'+
 '<radialGradient id="rhG2" cx="45%" cy="35%" r="70%"><stop offset="0" stop-color="#fffdf6"/><stop offset="1" stop-color="#e7eef0"/></radialGradient>'+
 '<linearGradient id="rhG3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd27a"/><stop offset="1" stop-color="#e59a22"/></linearGradient></defs>'+
 '<g class="rh-igne"><path d="M60 4l7 22H53z" fill="#ff5a61"/><path d="M60 4l7 22H60z" fill="#d13a42"/><circle cx="60" cy="27" r="5" fill="url(#rhG3)" stroke="#b97710" stroke-width="1.5"/></g>'+
 '<g class="rh-govde"><circle cx="60" cy="74" r="50" fill="url(#rhG3)"/><circle cx="60" cy="74" r="44" fill="url(#rhG1)"/>'+
 '<g stroke="#e6fffb" stroke-width="3" stroke-linecap="round" opacity=".75"><path d="M60 33v6"/><path d="M60 109v6"/><path d="M19 74h6"/><path d="M95 74h6"/></g>'+
 '<circle cx="60" cy="76" r="31" fill="url(#rhG2)"/><path d="M36 58q24-20 48 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/>'+
 '<g class="rh-goz"><ellipse cx="48" cy="73" rx="6.4" ry="8" fill="#16243a"/><ellipse cx="72" cy="73" rx="6.4" ry="8" fill="#16243a"/><circle cx="50.2" cy="70" r="2.4" fill="#fff"/><circle cx="74.2" cy="70" r="2.4" fill="#fff"/></g>'+
 '<ellipse cx="39" cy="85" rx="5" ry="3" fill="#ff9aa8" opacity=".55"/><ellipse cx="81" cy="85" rx="5" ry="3" fill="#ff9aa8" opacity=".55"/>'+
 '<path class="rh-gulus" d="M52 88q8 7 16 0" fill="none" stroke="#16243a" stroke-width="3" stroke-linecap="round"/>'+
 '<ellipse class="rh-agiz" cx="60" cy="90" rx="6" ry="4" fill="#7a2733"/></g></svg>'}

const SES_ANAHTAR='mad_ses';
function sesOku(){let a={};try{a=JSON.parse(localStorage.getItem(SES_ANAHTAR)||'{}')||{}}catch(e){}return{muzik:a.muzik===true,efekt:a.efekt!==false}}
const MadSes={ayar:sesOku(),anlatiyor:false,dinleyen:[]};
MadSes.kat=tip=>{const k=tip==='muzik'?(MadSes.ayar.muzik?1:0):(MadSes.ayar.efekt?1:0);return k*(MadSes.anlatiyor?.25:1)};
MadSes.ayarla=(tip,acik)=>{MadSes.ayar[tip]=!!acik;try{localStorage.setItem(SES_ANAHTAR,JSON.stringify(MadSes.ayar))}catch(e){}MadSes.bildir()};
MadSes.durum=v=>{MadSes.anlatiyor=!!v;MadSes.bildir()};
MadSes.bildir=()=>MadSes.dinleyen.forEach(f=>{try{f(MadSes.ayar,MadSes.anlatiyor)}catch(e){}});
MadSes.dinle=f=>{MadSes.dinleyen.push(f);try{f(MadSes.ayar,MadSes.anlatiyor)}catch(e){}};
window.MadSes=MadSes;

function Rehber(o){
 const kok=o.kok||document.body,V=o.veri||{parca:{}},ad=o.ad||'Pusula';
 const R={ayar:ayarOku(),ad};
 const kaydet=()=>{try{localStorage.setItem(ANAHTAR,JSON.stringify(R.ayar))}catch(e){}};
 const au=new Audio();au.preload='auto';R._au=au;
 let aktif=null,sira=[],sonId='',raf=0,kilitli=true,isaretler=[],ogr=null,kanca=null,gizleT=0,anlatSon=null,anlatOn=false,isik=null,isikRaf=0,altSat=null;

 const w=document.createElement('div');w.className='rh';w.setAttribute('aria-live','polite');
 w.innerHTML='<div class="rh-balon" hidden><div class="rh-ad">'+esc(ad)+'</div><p class="rh-yazi"></p><div class="rh-dug"></div></div>'+
  '<button type="button" class="rh-abc" aria-label="Yazıyı aç/kapat" aria-pressed="true" title="Yazıyı aç/kapat">abc</button>'+'<button type="button" class="rh-kim" aria-label="'+esc(ad)+': ne yapacağımı söyle">'+pusulaSVG()+'<span class="rh-dalga" aria-hidden="true"></span></button>'+
  '<div class="rh-menu" hidden><b>'+esc(ad)+'</b><button type="button" data-rh="tekrar">Tekrar söyle</button><button type="button" data-rh="ses"></button><button type="button" data-rh="hiz"></button><button type="button" data-rh="altyazi"></button><button type="button" data-rh="muzik"></button><button type="button" data-rh="efekt"></button></div>';
 kok.append(w);
 const $=s=>w.querySelector(s),balonEl=$('.rh-balon'),yaziEl=$('.rh-yazi'),dugEl=$('.rh-dug'),menu=$('.rh-menu'),agizlar=()=>document.querySelectorAll('.rh-agiz');
 function menuYaz(){$('[data-rh=ses]').textContent='Ses: '+(R.ayar.ses?'Açık':'Kapalı');$('[data-rh=hiz]').textContent='Hız: '+String(R.ayar.hiz).replace('.',',')+'x';$('[data-rh=altyazi]').textContent='Altyazı: '+(R.ayar.altyazi?'Açık':'Kapalı');$('[data-rh=muzik]').textContent='Müzik: '+(MadSes.ayar.muzik?'Açık':'Kapalı');$('[data-rh=efekt]').textContent='Efektler: '+(MadSes.ayar.efekt?'Açık':'Kapalı')}
 menuYaz();
 /* v2: sürüklenebilir yüzer pusula, abc (yazı aç/kapat), menü ekran içinde */
 (function(){const kim=$('.rh-kim'),abc=$('.rh-abc'),YER='madRehberYer';let s=null;
  function abcYaz(){abc.setAttribute('aria-pressed',R.ayar.altyazi?'true':'false');abc.classList.toggle('kapali',!R.ayar.altyazi)}
  abc.addEventListener('click',e=>{e.stopPropagation();R.ayar.altyazi=!R.ayar.altyazi;w.classList.toggle('rh-altyazisiz',!R.ayar.altyazi);kaydet();menuYaz();abcYaz();if(o.ayarDegisti)o.ayarDegisti(R.ayar)});
  abcYaz();
  function uygula(x,y){const r=w.getBoundingClientRect(),W=innerWidth,H=innerHeight;x=Math.max(4,Math.min(W-r.width-4,x));y=Math.max(4,Math.min(H-r.height-4,y));w.style.left=x+'px';w.style.top=y+'px';w.style.right='auto';w.style.bottom='auto';w.classList.toggle('rh-sag',x+r.width/2>W/2);w.classList.toggle('rh-alt-yarim',y+r.height/2>H/2)}
  try{const k=JSON.parse(localStorage.getItem(YER)||'null');if(k&&typeof k.x==='number'&&typeof k.y==='number')requestAnimationFrame(()=>uygula(k.x*innerWidth,k.y*innerHeight))}catch(e){}
  kim.addEventListener('pointerdown',e=>{e.stopPropagation();s={x:e.clientX,y:e.clientY,r:w.getBoundingClientRect(),h:false};try{kim.setPointerCapture(e.pointerId)}catch(x){}});
  kim.addEventListener('pointermove',e=>{if(!s)return;const dx=e.clientX-s.x,dy=e.clientY-s.y;if(!s.h&&Math.hypot(dx,dy)<8)return;s.h=true;uygula(s.r.left+dx,s.r.top+dy)});
  const bit=()=>{if(!s)return;if(s.h){R._surukle=true;const r=w.getBoundingClientRect();try{localStorage.setItem(YER,JSON.stringify({x:r.left/innerWidth,y:r.top/innerHeight}))}catch(e){}}s=null};
  kim.addEventListener('pointerup',bit);kim.addEventListener('pointercancel',bit);
  addEventListener('resize',()=>{if(w.style.top){const r=w.getBoundingClientRect();uygula(r.left,r.top)}});
  function menuKonum(){if(menu.hidden)return;const b=kim.getBoundingClientRect(),W=innerWidth,H=innerHeight;menu.style.position='fixed';menu.style.maxHeight=(H-16)+'px';menu.style.overflow='auto';const mw=menu.offsetWidth,mh=menu.offsetHeight;const x=Math.max(8,Math.min(W-mw-8,b.left));let y=b.top-mh-8;if(y<8)y=Math.min(H-mh-8,b.bottom+8);menu.style.left=x+'px';menu.style.top=Math.max(8,y)+'px';menu.style.right='auto';menu.style.bottom='auto'}
  new MutationObserver(menuKonum).observe(menu,{attributes:true,attributeFilter:['hidden']});
  addEventListener('resize',menuKonum)})();
 $('.rh-kim').addEventListener('click',e=>{e.stopPropagation();if(R._surukle){R._surukle=false;return}sfx('tik');if(aktif||ogr){menu.hidden=!menu.hidden;return}
  if(anlatSon){R.anlat(anlatSon.id,anlatSon.op);return}
  const id=o.yardim?o.yardim():sonId;if(id&&P(id)){soyle(id,{oncelik:2});return}
  menu.hidden=!menu.hidden});
 menu.addEventListener('click',e=>{const b=e.target.closest('[data-rh]');if(!b)return;e.stopPropagation();const k=b.dataset.rh;
  if(k==='tekrar'){menu.hidden=true;if(sonId)soyle(sonId,{oncelik:2});return}
  if(k==='ses'){R.ayar.ses=!R.ayar.ses;if(!R.ayar.ses)au.pause();else if(aktif)baslatSes()}
  if(k==='hiz'){const h=[.8,.9,1,1.15];R.ayar.hiz=h[(h.indexOf(R.ayar.hiz)+1)%h.length];au.playbackRate=R.ayar.hiz}
  if(k==='altyazi'){R.ayar.altyazi=!R.ayar.altyazi;w.classList.toggle('rh-altyazisiz',!R.ayar.altyazi)}
  if(k==='muzik')MadSes.ayarla('muzik',!MadSes.ayar.muzik);
  if(k==='efekt')MadSes.ayarla('efekt',!MadSes.ayar.efekt);
  kaydet();menuYaz();if(o.ayarDegisti)o.ayarDegisti(R.ayar)});
 w.classList.toggle('rh-altyazisiz',!R.ayar.altyazi);
 dugEl.addEventListener('click',e=>{const b=e.target.closest('[data-rh]');if(!b)return;e.stopPropagation();
  if(b.dataset.rh==='dur')dur();else if(b.dataset.rh==='menu')menu.hidden=!menu.hidden;else if(b.dataset.rh==='ileri'&&ogr)ogr.ileri();else if(b.dataset.rh==='atla'&&ogr)ogr.bitir();else if(b.dataset.rh==='tekrar'&&anlatSon)R.anlat(anlatSon.id,anlatSon.op)});
 document.addEventListener('pointerdown',kilidiAc,true);document.addEventListener('keydown',kilidiAc,true);
 document.addEventListener('click',e=>{if(!menu.hidden&&!e.target.closest('.rh-menu'))menu.hidden=true},true);

 function kilidiAc(){if(!kilitli)return;kilitli=false;try{const s=au.src,m=au.muted;au.muted=true;au.src=o.sessiz||'assets/audio/rehber_sessiz.mp3';const p=au.play();const hala=()=>au.src.indexOf('rehber_sessiz')>=0;if(p)p.then(()=>{au.muted=m;if(!hala())return;au.pause();if(aktif&&aktif.ses)baslatSes();else if(s)au.src=s}).catch(()=>{au.muted=m})}catch(e){}}  

 let ctx=null;
 function sfx(ad){if(o.sfx){try{o.sfx(ad)}catch(e){}return}if(!R.ayar.ses)return;
  try{if(!ctx){const C=window.AudioContext||window.webkitAudioContext;ctx=new C()}}catch(e){return}
  const ton=(f,d,v,g)=>{const t=ctx.currentTime+(g||0),x=ctx.createOscillator(),k=ctx.createGain();x.type='sine';x.frequency.value=f;k.gain.setValueAtTime(.0001,t);k.gain.exponentialRampToValueAtTime(v,t+.01);k.gain.exponentialRampToValueAtTime(.0001,t+d);x.connect(k).connect(ctx.destination);x.start(t);x.stop(t+d+.05)};
  if(ad==='tik')ton(880,.06,.04);else if(ad==='adim'){ton(660,.1,.06);ton(990,.14,.05,.07)}else if(ad==='basari'){[523,659,784,1047].forEach((f,i)=>ton(f,.25,.06,i*.07))}else if(ad==='yildiz'){ton(1319,.3,.06);ton(1760,.4,.05,.08)}}
 R.sfx=sfx;

 function balonGoster(metin,dug){clearTimeout(gizleT);menu.hidden=true;yaziEl.textContent=metin||'';dugEl.innerHTML=dug||'';balonEl.hidden=!metin&&!dug;w.classList.toggle('rh-acik',!balonEl.hidden)}
 function balonKapat(gec){clearTimeout(gizleT);gizleT=setTimeout(()=>{if(aktif||ogr)return;balonEl.hidden=true;w.classList.remove('rh-acik')},gec==null?4500:gec)}
 R.balon=(metin,sure)=>{if(aktif&&aktif.oncelik>0)return;balonGoster(metin);balonKapat(sure||6000)};

 const P=id=>V.parca&&V.parca[id];
 R.var=id=>!!P(id);
 R.sesVar=id=>!!(P(id)&&P(id).sure);
 function zamanlar(p){let t=.06;return p.c.map(c=>{const x=c.t!=null?c.t:t;t=x+String(c.y).length*KAR_SN+.3;return x})}
 function soyle(id,op){op=op||{};const p=P(id);if(!p){if(op.bitti)op.bitti();return false}
  const onc=op.oncelik==null?1:op.oncelik;
  if(aktif){if(onc===0)return false;if(onc===1&&aktif.oncelik>=1&&!aktif.kuyrukDisi){sira.push([id,op]);return true}bitir(true)}
  sonId=op.tekrarEtme?sonId:id;
  const ts=zamanlar(p);let son=p.sure||ts[ts.length-1]+String(p.c[p.c.length-1].y).length*KAR_SN+.4;
  let cs=p.c.length;if(op.ipucuYok){const i=p.c.findIndex(c=>c.ip);if(i>0){cs=i;son=ts[i]-.05}}
  aktif={id,p,op,ts,son,cs,oncelik:onc,i:-1,ses:R.ayar.ses&&!!p.sure&&!kilitli,t0:performance.now(),sTop:0};
  w.classList.add('rh-konusuyor');kok.classList.add('rh-anlatiyor');
  aktif.kartEl=null;kartTazele(aktif);
  if(o.olay)o.olay('basla',id);
  if(aktif.ses)baslatSes();
  cancelAnimationFrame(raf);raf=requestAnimationFrame(dongu);return true}
 R.soyle=soyle;
 function baslatSes(){const a=aktif;if(!a)return;a.ses=true;const src=(V.klasor||'')+a.id.replace(/\./g,'_')+'.mp3';
  if(!au.src.endsWith(src)){au.src=src}
  try{au.currentTime=Math.max(0,simdi(a))}catch(e){}
  au.playbackRate=R.ayar.hiz;
  const p=au.play();if(p)p.catch(()=>{if(aktif===a){a.ses=false;a.t0=performance.now()-simdi(a)*1000/R.ayar.hiz;a.sTop=0}})}
 au.addEventListener('error',()=>{if(aktif&&aktif.ses){const t=simdi(aktif);aktif.ses=false;aktif.sTop=t;aktif.t0=performance.now()}});
 function simdi(a){if(a.ses&&!au.paused&&au.src)return au.currentTime;return a.sTop+(performance.now()-a.t0)/1000*R.ayar.hiz}
 function dongu(){const a=aktif;if(!a)return;
  if(a.ses&&!R.ayar.ses){a.sTop=au.currentTime;a.t0=performance.now();a.ses=false;au.pause()}
  const t=simdi(a);let i=0;for(let k=0;k<a.cs;k++)if(t>=a.ts[k]-.02)i=k;
  if(i!==a.i){a.i=i;const c=a.p.c[i];if(!a.op.anlat)balonGoster(R.ayar.altyazi||!a.ses?c.y:'',a.op.durdurulabilir===false?'':'<button type="button" data-rh="dur" aria-label="Sesi durdur" title="Konuşmayı durdur">■ Sesi durdur</button><button type="button" data-rh="menu">Ayarlar</button>');
   if(a.kartEl)vurgu(a.kartEl,c.h);if(a.op.cumle)a.op.cumle(i,c);if(kanca)kancaSahne(c.s)}
  if(a.op.kart&&performance.now()-(a.kt||0)>400){a.kt=performance.now();if(kartTazele(a)&&a.i>=0)vurgu(a.kartEl,a.p.c[a.i].h)}
  const z=a.p.zarf;let ag=0;if(z){const k=Math.floor(t*ZHZ);ag=k<z.length?+z[k]/9:0}else ag=a.ses||t>a.son?0:(.35+.35*Math.sin(t*18))*(Math.sin(t*5.3)>-.6?1:0);
  agizlar().forEach(e=>{e.setAttribute('ry',(1+ag*7).toFixed(1));e.setAttribute('rx',(4.5+ag*2.5).toFixed(1))});
  if(kanca)kanca.ilerleme(t/Math.max(.1,a.son));
  const bitti=a.ses?(au.ended||t>=a.son+.05):t>=a.son;
  if(bitti){bitir(false);return}
  raf=requestAnimationFrame(dongu)}
 function bitir(kesildi){const a=aktif;if(!a)return;aktif=null;cancelAnimationFrame(raf);
  try{au.pause()}catch(e){}
  w.classList.remove('rh-konusuyor');kok.classList.remove('rh-anlatiyor');agizlar().forEach(e=>e.setAttribute('ry','0'));
  if(a.kartEl){a.kartEl.classList.remove('rh-odak');vurgu(a.kartEl,null)}
  if(o.olay)o.olay('bitti',a.id);
  if(!kesildi&&a.op.bitti)a.op.bitti();
  if(a.op.kapat)a.op.kapat(kesildi);
  if(!ogr&&!a.op.anlat)balonKapat();
  if(!kesildi&&sira.length){const [id,op]=sira.shift();setTimeout(()=>soyle(id,op),250)}else if(kesildi)sira=[]}
 
 function kartTazele(a){const k=typeof a.op.kart==='function'?a.op.kart():a.op.kart;if(!k||k===a.kartEl)return false;
  if(a.kartEl){a.kartEl.classList.remove('rh-odak');vurgu(a.kartEl,null)}a.kartEl=k;if(k.classList)k.classList.add('rh-odak');return true}
 function dur(){sira=[];bitir(true);if(R._diziKes)R._diziKes()}
 R.dur=dur;R.caliyor=()=>aktif?aktif.id:'';R.mesgul=()=>!!(aktif||ogr||kanca);

 function vurgu(kart,sec){let h=kart.querySelector(':scope>.rh-halka');
  kart.querySelectorAll('.rh-vurgu').forEach(e=>e.classList.remove('rh-vurgu'));
  if(!sec){if(h)h.remove();return}
  let el=[];try{el=[...kart.querySelectorAll(sec)]}catch(e){}
  el=el.filter(e=>e.getClientRects().length&&!e.closest('button'));if(!el.length){if(h)h.classList.add('rh-sonuk');return}
  if(!h){h=document.createElement('div');h.className='rh-halka';kart.append(h)}
  h.classList.remove('rh-sonuk');
  const kr=kart.getBoundingClientRect();let x1=1e9,y1=1e9,x2=-1e9,y2=-1e9;
  el.forEach(e=>{e.classList.add('rh-vurgu');const r=e.getBoundingClientRect();x1=Math.min(x1,r.left);y1=Math.min(y1,r.top);x2=Math.max(x2,r.right);y2=Math.max(y2,r.bottom)});
  const pad=7,mn=26,cx=(x1+x2)/2,cy=(y1+y2)/2,ww=Math.max(mn,x2-x1+pad*2),hh=Math.max(mn,y2-y1+pad*2);
  h.style.left=(cx-ww/2-kr.left+kart.scrollLeft)+'px';h.style.top=(cy-hh/2-kr.top+kart.scrollTop)+'px';h.style.width=ww+'px';h.style.height=hh+'px';
  const lim=balonEl.hidden?innerHeight-90:Math.min(innerHeight-90,balonEl.getBoundingClientRect().top-12),yy=y1,yb=y2;
  if(yy<70||yb>lim){const hd=Math.min(yb-yy,lim-70);window.scrollBy({top:yy-(70+Math.max(0,(lim-70-hd)/2)),behavior:'smooth'})}}

 R.dizi=function(liste,op){op=op||{};dur();let i=0,kes=false;R._diziKes=()=>{kes=true;R._diziKes=null;if(op.kapat)op.kapat(true)};
  const sonraki=()=>{if(kes)return;if(i>=liste.length){R._diziKes=null;if(op.kapat)op.kapat(false);return}const x=liste[i++];const el=x.odak?x.odak():null;
   if(op.adim)op.adim(x,el);
   soyle(x.id,{oncelik:2,kart:el,tekrarEtme:true,bitti:()=>setTimeout(sonraki,180),kapat:k=>{if(k&&R._diziKes)R._diziKes()}})};
  sonraki()};

 function hedefBul(h){return typeof h==='function'?h():typeof h==='string'?kok.querySelector(h):h}
 R.isaret=function(h,op){op=op||{};R.isaretKaldir();const el=hedefBul(h);if(!el)return;
  const d=document.createElement('div');d.className='rh-isaret';d.innerHTML='<i></i>'+(op.ok===false?'':'<b aria-hidden="true"></b>');kok.append(d);
  const x={d,h,el,bit:Date.now()+(op.sure||9000)};isaretler.push(x);
  const kapat=e=>{const t=hedefBul(x.h);if(t&&e.target&&t.contains(e.target))R.isaretKaldir()};x.kapat=kapat;document.addEventListener('click',kapat,true);
  konumla();return x};
 R.isaretKaldir=function(){isaretler.forEach(x=>{x.d.remove();document.removeEventListener('click',x.kapat,true)});isaretler=[]};
 function konumla(){isaretler=isaretler.filter(x=>{if(Date.now()>x.bit){x.d.remove();document.removeEventListener('click',x.kapat,true);return false}return true});
  isaretler.forEach(x=>{const el=hedefBul(x.h);if(!el||!el.getClientRects().length){x.d.style.opacity=0;return}const r=el.getBoundingClientRect();x.d.style.opacity=1;
   x.d.style.left=(r.left-6)+'px';x.d.style.top=(r.top-6)+'px';x.d.style.width=(r.width+12)+'px';x.d.style.height=(r.height+12)+'px';x.d.classList.toggle('ust',r.top>innerHeight*.55)});
  if(ogr)ogr.konumla();
  if(isaretler.length||ogr)requestAnimationFrame(konumla)}

 R.ogretici=function(adimlar,op){op=op||{};if(ogr)ogr.bitir(true);R.isaretKaldir();let i=-1;
  const sp=document.createElement('div');sp.className='rh-spot';kok.append(sp);
  const say=document.createElement('span');say.className='rh-adimsay';const adEl=$('.rh-ad');adEl.append(say);
  const tikla=e=>{const a=adimlar[i];if(!a)return;const el=hedefBul(a.hedef);if(a.dokun!==false&&el&&el.contains(e.target)){setTimeout(()=>ogr&&ogr.ileri(),a.gecikme||60)}};
  document.addEventListener('click',tikla,true);
  ogr={adim:()=>i,ileri(){i++;if(i>=adimlar.length){ogr.bitir();return}const a=adimlar[i];sfx('adim');
    const el=hedefBul(a.hedef);if(el)el.scrollIntoView({block:'center',behavior:'smooth'});
    say.innerHTML=adimlar.map((_,k)=>'<i class="'+(k<i?'ok':k===i?'su':'')+'"></i>').join('');
    if(a.once)a.once();
    soyle(a.id,{oncelik:2,durdurulabilir:false,cumle:()=>balonGoster(P(a.id)?P(a.id).c.map(c=>c.y).join(' '):'',dugmeler(a))});
    if(!P(a.id))balonGoster(a.metin||'',dugmeler(a))},
   konumla(){const a=adimlar[i];const el=a&&hedefBul(a.hedef);if(!el||!el.getClientRects().length){sp.style.opacity=0;return}const r=el.getBoundingClientRect();sp.style.opacity=1;
    sp.style.left=(r.left-8)+'px';sp.style.top=(r.top-8)+'px';sp.style.width=(r.width+16)+'px';sp.style.height=(r.height+16)+'px';sp.classList.toggle('ust',r.top>innerHeight*.55)},
   bitir(sessiz){if(!ogr)return;document.removeEventListener('click',tikla,true);sp.remove();say.remove();ogr=null;if(aktif&&aktif.oncelik>=2)bitir(true);balonKapat(1500);if(!sessiz&&op.bitti)op.bitti()}};
  function dugmeler(a){return(a.dokun===false?'<button type="button" class="rh-birincil" data-rh="ileri">Anladım</button>':'<span class="rh-ipucu">Parlayan yere dokun</span>')+'<button type="button" data-rh="atla">Öğreticiyi atla</button>'}
  ogr.ileri();requestAnimationFrame(konumla);return ogr};
 R.ogreticiVar=()=>!!ogr;
 R.ogreticiBitir=()=>{if(ogr)ogr.bitir()};

 function kancaSahne(s){if(!kanca||s==null)return;kanca.el.querySelectorAll('.rh-sahne').forEach(e=>e.classList.toggle('aktif',+e.dataset.s===+s))}
 R.kanca=function(id,sahneler,op){op=op||{};if(kanca)return;const p=P(id);
  const el=document.createElement('div');el.className='rh-kanca';el.setAttribute('role','dialog');el.setAttribute('aria-label',op.baslik||'Açılış');
  el.innerHTML='<div class="rh-kanca-sahne">'+sahneler.map((h,i)=>'<div class="rh-sahne'+(i?'':' aktif')+'" data-s="'+i+'">'+h+'</div>').join('')+'</div>'+
   '<div class="rh-kanca-alt"><div class="rh-kanca-kim">'+pusulaSVG()+'</div><p class="rh-kanca-yazi"></p></div>'+
   '<div class="rh-kanca-cubuk"><i></i></div><button type="button" class="rh-kanca-atla">'+esc(op.gecYazi||'Atla')+'</button>'+(op.tekrar?'<button type="button" class="rh-kanca-tekrar">Tekrar dinle</button>':'')+
   '<div class="rh-kanca-basla" hidden><button type="button" class="rh-birincil rh-buyuk">Dinle ve başla</button><button type="button" class="rh-kanca-sessiz">Sessiz izle</button></div>';
  kok.append(el);const yazi=el.querySelector('.rh-kanca-yazi'),cub=el.querySelector('.rh-kanca-cubuk i');
  const kapat=bitti=>{if(!kanca)return;kanca=null;el.classList.add('kapan');setTimeout(()=>el.remove(),450);if(aktif&&aktif.id===id)bitir(true);if(op.bitti)op.bitti(bitti)};
  kanca={el,ilerleme:f=>{cub.style.width=Math.min(100,f*100).toFixed(1)+'%'}};
  el.querySelector('.rh-kanca-atla').onclick=e=>{e.stopPropagation();sfx('tik');kapat(false)};
  const oynat=()=>{el.querySelector('.rh-kanca-basla').hidden=true;el.classList.add('oynuyor');
   soyle(id,{oncelik:2,durdurulabilir:false,cumle:(i,c)=>{yazi.textContent=c.y;yazi.classList.remove('gir');void yazi.offsetWidth;yazi.classList.add('gir')},bitti:()=>setTimeout(()=>kapat(true),700)})};
  if(!p){kapat(false);return}
  const tk=el.querySelector('.rh-kanca-tekrar');if(tk)tk.onclick=e=>{e.stopPropagation();sfx('tik');if(aktif&&aktif.id===id)bitir(true);kancaSahne(0);cub.style.width='0';setTimeout(oynat,80)}; 
  const etkin=navigator.userActivation?navigator.userActivation.hasBeenActive:false;
  if(R.ayar.ses&&p.sure&&(!etkin||kilitli)){const b=el.querySelector('.rh-kanca-basla');b.hidden=false;
   b.querySelector('.rh-buyuk').onclick=e=>{e.stopPropagation();kilidiAc();setTimeout(oynat,60)};
   b.querySelector('.rh-kanca-sessiz').onclick=e=>{e.stopPropagation();R.ayar.ses=false;menuYaz();oynat();setTimeout(()=>{R.ayar=ayarOku();menuYaz()},50)}}
  else oynat();
  return{kapat}};
 
 function altSatir(m){if(!altSat){altSat=document.createElement('div');altSat.className='rh-altsatir';altSat.setAttribute('aria-live','polite');document.body.append(altSat)}altSat.textContent=m||'';altSat.hidden=!m}
 function isikKonum(){isikRaf=0;if(!isik||!anlatOn)return;const el=isik._el;
  if(!el||!el.isConnected||!el.getClientRects().length){isik.style.opacity=0}else{const r=el.getBoundingClientRect();isik.style.opacity=1;isik.style.left=(r.left-8)+'px';isik.style.top=(r.top-8)+'px';isik.style.width=(r.width+16)+'px';isik.style.height=(r.height+16)+'px'}
  isikRaf=requestAnimationFrame(isikKonum)}
 function isikHedef(c){if(!isik)return;let el=null;if(c&&c.g){try{el=document.querySelector(c.g)}catch(e){}}
  if(el&&el.getClientRects().length){isik._el=el;el.scrollIntoView({block:'center',behavior:'smooth'})}else{isik._el=null;isik.style.opacity=0}
  if(!isikRaf)isikRaf=requestAnimationFrame(isikKonum)}
 function anlatCumle(c){if(!isik){isik=document.createElement('div');isik.className='rh-isik';document.body.append(isik)}isikHedef(c);altSatir(aktif&&!aktif.ses?c.y:'')}
 function anlatBitir(){anlatOn=false;MadSes.durum(false);if(isik)isik.style.opacity=0;altSatir('')}
 R.anlat=function(id,op){op=op||{};if(!P(id))return false;anlatSon={id,op};anlatOn=true;MadSes.durum(true);if(!aktif)balonGoster(''); 
  const ok=soyle(id,{oncelik:op.oncelik==null?2:op.oncelik,anlat:true,durdurulabilir:true,cumle:(i,c)=>anlatCumle(c),
   bitti:()=>{if(op.bitti)op.bitti();balonGoster('','<button type="button" data-rh="tekrar">Tekrar dinle</button>');balonKapat(9000)},
   kapat:()=>anlatBitir()});
  if(!ok)anlatBitir();return ok};
 R.anlatDurdur=()=>{if(aktif&&aktif.op.anlat)dur()};
 
 let canliEl=null,canliT=0;
 R.canlandir=function(svg,metin,sure){if(!svg)return;if(!canliEl){canliEl=document.createElement('div');canliEl.className='rh-canli';canliEl.setAttribute('aria-hidden','true');document.body.append(canliEl)}
  canliEl.innerHTML='<div class="rh-canli-kutu">'+svg+(metin?'<p>'+esc(metin)+'</p>':'')+'</div>';canliEl.classList.remove('kapan');void canliEl.offsetWidth;canliEl.classList.add('acik');
  clearTimeout(canliT);canliT=setTimeout(()=>{canliEl.classList.remove('acik');canliEl.classList.add('kapan')},sure||2600)};
 
 R.ilk=function(anahtar,fn){let g={};try{g=JSON.parse(sessionStorage.getItem('mad_ilk')||'{}')||{}}catch(e){}if(g[anahtar])return false;g[anahtar]=1;try{sessionStorage.setItem('mad_ilk',JSON.stringify(g))}catch(e){}if(fn)fn();return true};
 R.kancaAcik=()=>!!kanca;
 R.pusulaSVG=pusulaSVG;
 return R}
window.Rehber=Rehber;
})();
