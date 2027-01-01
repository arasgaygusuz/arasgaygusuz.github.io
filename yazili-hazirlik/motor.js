const $=s=>document.querySelector(s),KEY=DERS.key;
if(location.search==="?sifirla"){localStorage.removeItem(KEY);history.replaceState(null,"",location.pathname)}
let K={yer:{},uzak:{},bitti:{}};try{K=Object.assign(K,JSON.parse(localStorage.getItem(KEY)))}catch(e){}
const sakla=()=>localStorage.setItem(KEY,JSON.stringify(K));
// veli için: ?buraya=5 → ilk 4 seviye bitti sayılır, 5'ten devam eder (var olan kayıt silinmez)
const buraya=+new URLSearchParams(location.search).get("buraya");
if(buraya>=1&&buraya<=SEVIYE.length){SEVIYE.slice(0,buraya-1).forEach(x=>{K.bitti[x.id]=true;if(x.kart){K.yer[x.id]=K.uzak[x.id]=x.kart.length}});K.son=SEVIYE[buraya-1].id;sakla();history.replaceState(null,"",location.pathname)}
let sv=null,yer=0;   // her soru bir kez sorulur
sesDugmesi($("#ses"));

function durum(s){
  if(K.bitti[s.id])return ["bitti","✅ Bitti",100];
  const yer=s.oyun?(K.bolme?K.bolme.enUzak:0):K.uzak[s.id]||0,n=s.oyun?32:s.kart.length;
  if(yer||K.son===s.id&&s.oyun&&K.bolme)return ["yarim",`⏳ Yarım · %${Math.round(100*yer/n)}`,100*yer/n];
  return ["yeni",SEVIYE.length>14?"":"Başlanmadı",0];
}
function harita(){
  sv=null;document.onkeydown=null;$("#u").classList.add("haritada");
  const biten=SEVIYE.filter(s=>K.bitti[s.id]).length;
  $("#bas").innerHTML=`<b>${DERS.ad} · ${biten} / ${SEVIYE.length} bitti</b><div id="cubuk"><i style="width:${100*biten/SEVIYE.length}%"></i></div>`;
  $("#geri").disabled=$("#ileri").disabled=true;
  $("#kart").innerHTML=`<div class="harita">${SEVIYE.map((s,i)=>{const [d,yazi,yuzde]=durum(s);return `<button data-i="${i}" class="${d} ${K.son===s.id?"simdi":""}" style="--p:${yuzde}%"><span>${s.sim}</span><span>${i+1}. ${s.ad}<small>${K.son===s.id&&d!=="bitti"?(d==="yarim"?`👉 %${Math.round(yuzde)}`:"👉 Buradasın"):yazi}</small></span></button>`}).join("")}</div>`;
  $("#kart").querySelectorAll("button").forEach(b=>b.onclick=()=>{ses("tik");ac(SEVIYE[+b.dataset.i])});
  $("#kontrol").innerHTML=K.son?`<button class="ana">▶ Kaldığım yerden devam</button>`:`<button class="ana">▶ Başla</button>`;
  $("#kontrol button").onclick=()=>{ses("tik");ac(SEVIYE.find(s=>s.id===K.son)||SEVIYE[0])};
}
// bitmemiş sıradaki seviye
const sirada=s=>{const i=SEVIYE.indexOf(s);return [...SEVIYE.slice(i+1),...SEVIYE.slice(0,i)].find(x=>!K.bitti[x.id])};
function bitis(s){
  const sonraki=sirada(s),kart=$("#kart"),k=$("#kontrol");
  kart.innerHTML=`<div class="rozet">🏅</div><p class="cok">Seviye ${SEVIYE.indexOf(s)+1} tamam!</p><p>${s.ad} bitti. Aferin Aras!</p>`;
  k.innerHTML=`<button class="ana">${sonraki?`Sıradaki: ${sonraki.ad} →`:"Haritaya dön"}</button>`;
  k.firstChild.onclick=()=>{ses("tik");sonraki?ac(sonraki):harita()};
}
function ac(s){
  K.son=s.id;sakla();
  if(s.oyun){if(!K.bitti[s.id]){location.href=s.oyun;return}
    sv=null;$("#u").classList.remove("haritada");document.onkeydown=null;$("#bas").innerHTML=`<b>${s.sim} ${s.ad}</b>`;$("#geri").disabled=$("#ileri").disabled=true;return bitis(s)}
  sv=s;yer=Math.min(K.yer[s.id]||0,s.kart.length);
  goster();
}
function sifre(c){
  document.onkeydown=null;const k=$("#kontrol");let v="";
  $("#nb").className="";$("#nb").innerHTML="Büyüğünden şifreyi iste.";
  k.innerHTML=`<output id="ekran">🔒</output><div class="tus">${[1,2,3,4,5,6,7,8,9,0,"⌫","✕"].map(t=>`<button data-t="${t}">${t}</button>`).join("")}</div>`;
  k.querySelectorAll(".tus button").forEach(b=>b.onclick=()=>{const t=b.dataset.t;ses("tik");
    if(t==="✕")return goster();v=t==="⌫"?v.slice(0,-1):v+t;$("#ekran").textContent=v?"•".repeat(v.length):"🔒";
    if(v.length===4){if(v==="1234")coz(c);else{ses("yanlis");v="";$("#ekran").textContent="Yanlış şifre"}}});
}
function coz(c){
  const adim=c.coz||(c.t==="s"?[...c.yanlis.map(x=>`<b>${x[0]}</b> olmaz: ${x[1]}`),c.iyi,`Doğru cevap: <b>${c.dogru}</b>`]
                              :c.t==="y"?[c.anahtar.map(a=>a[1]).join("<br>"),`Örnek cevap: <b>${c.ornek}</b>`,"Şimdi kendi cümlenle yaz."]
                              :[c.ipucu,c.iyi,`Cevap: <b>${f(c.cevap)}</b>`]);
  const kart=$("#kart"),k=$("#kontrol");let i=0;
  kart.innerHTML=c.soru+`<div class="adim"></div>`;
  const ciz=()=>{const a=kart.querySelector(".adim");a.style.animation="none";void a.offsetWidth;a.style.animation="";a.innerHTML=`${i+1}/${adim.length} · ${adim[i]}`;
    k.innerHTML=`<button class="ana">${i<adim.length-1?"Sonraki adım":"Anladım, şimdi ben çözeyim"}</button>`;
    k.firstChild.onclick=()=>{ses("tik");if(i<adim.length-1){i++;ciz()}else goster()}};
  ciz();
}
function goster(){
  $("#u").classList.remove("haritada");document.onkeydown=null;
  const n=sv.kart.length,id=sv.id,c=sv.kart[yer];
  K.yer[id]=yer;K.son=id;K.uzak[id]=Math.max(K.uzak[id]||0,yer);sakla();
  $("#bas").innerHTML=`<b>${sv.sim} ${sv.ad}</b><div id="cubuk"><i style="width:${100*yer/n}%"></i></div>`;
  $("#geri").disabled=!yer;$("#ileri").disabled=yer>=K.uzak[id];
  const kart=$("#kart"),k=$("#kontrol");kart.style.animation="none";void kart.offsetWidth;kart.style.animation="";
  if(!c){K.bitti[id]=true;const x=sirada(sv);if(x)K.son=x.id;sakla();ses("bitti");return bitis(sv)}
  if(c.t==="a"){
    kart.innerHTML=c.html;k.innerHTML=`<button class="ana">Tamam, anladım</button>`;
    k.firstChild.onclick=()=>{ses("tik");yer++;goster()};return;
  }
  kart.innerHTML=c.soru+`<div id="nb"></div>`;
  if(yer<K.uzak[id]){   // çözülmüş soru tekrar sorulmaz
    const dogrusu=c.t==="s"?c.dogru:c.t==="y"?c.ornek:f(c.cevap);
    $("#nb").className="iyi";$("#nb").innerHTML=`✅ Bunu çözdün.<br><b>${dogrusu}</b>`;
    k.innerHTML=`<button class="ana">Devam</button>`;k.firstChild.onclick=()=>{ses("tik");yer++;goster()};return}
  let hata=0;
  const not=(m,iyi)=>{const e=$("#nb");e.className=iyi?"iyi":"";e.innerHTML="";void e.offsetWidth;e.innerHTML=m;
    if(!iyi&&++hata>=2){const b=document.createElement("button");b.className="yardim";b.textContent="🔒 Çözemedim, anlat";b.onclick=()=>{ses("tik");sifre(c)};e.append(b)}};
  const dogru=()=>{ses("dogru");not(c.iyi,true);document.onkeydown=null;
    K.uzak[id]=Math.max(K.uzak[id],yer+1);K.yer[id]=yer+1;sakla();$("#ileri").disabled=false;
    k.innerHTML=`<button class="ana">Devam</button>`;k.firstChild.onclick=()=>{ses("tik");yer++;goster()}};
  if(c.t==="s"){
    const l=[[c.dogru,null],...c.yanlis].sort(()=>Math.random()-.5);
    k.innerHTML=`<div class="sec">${l.map((x,i)=>`<button data-i="${i}">${x[0]}</button>`).join("")}</div>`;
    k.querySelectorAll("button").forEach(b=>b.onclick=()=>{const x=l[b.dataset.i];if(x[1]===null)return dogru();ses("yanlis");b.disabled=true;not(x[1])});
    return;
  }
  if(c.t==="y"){
    k.innerHTML=`<textarea id="yazi" rows="3" placeholder="Cevabını yaz…" autocomplete="off"></textarea><button class="ana">Kontrol et</button>`;
    k.lastChild.onclick=()=>{const v=$("#yazi").value.trim();if(v.length<8){ses("yanlis");const e=$("#nb");e.className="";e.textContent="Bir cümle yaz.";return}
      const e=eksik(c,v);if(!e.length){$("#yazi").blur();c.iyi=`Örnek cevap: ${c.ornek}`;return dogru()}ses("yanlis");not("Eksik var: "+e[0])};
    return;
  }
  let v="",yanlis=0;
  k.innerHTML=`<output id="ekran">&nbsp;</output><div class="tus">${[1,2,3,4,5,6,7,8,9,0,"⌫","✓"].map(t=>`<button data-t="${t}" class="${t==="✓"?"ana":""}">${t}</button>`).join("")}</div>`;
  const bas=t=>{
    if(t==="✓"){if(!v)return;const g=Number(v);if(g===c.cevap)return dogru();
      ses("yanlis");not(c.hata[g]||(yanlis++?`${c.ipucu} Kâğıda yazıp adım adım dene.`:c.ipucu));v="";$("#ekran").innerHTML="&nbsp;";return}
    ses("tik");v=t==="⌫"?v.slice(0,-1):(v+t).slice(0,12);$("#ekran").innerHTML=v?f(v):"&nbsp;";
  };
  k.querySelectorAll(".tus button").forEach(b=>b.onclick=()=>bas(b.dataset.t));
  document.onkeydown=e=>{if(/^\d$/.test(e.key))bas(e.key);else if(e.key==="Backspace")bas("⌫");else if(e.key==="Enter"){e.preventDefault();bas("✓")}};
}
$("#harita").onclick=()=>{ses("tik");harita()};
$("#geri").onclick=()=>{if(yer){ses("tik");yer--;goster()}};
$("#ileri").onclick=()=>{if(yer<K.uzak[sv.id]){ses("tik");yer++;goster()}};
$("#kart").addEventListener("click",e=>{const b=e.target.closest("[data-say]");if(!b||!window.speechSynthesis)return;
  speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(b.dataset.say);u.lang="en-GB";u.rate=.8;speechSynthesis.speak(u)});
// açılışta kaldığı yere git
let son=SEVIYE.find(s=>s.id===K.son);
if(son&&K.bitti[son.id])son=sirada(son);
const nereye=location.hash;if(nereye)history.replaceState(null,"",location.pathname);
if(nereye==="#harita"||!son)harita();else ac(son);
addEventListener("pageshow",e=>{if(e.persisted)location.reload()});
