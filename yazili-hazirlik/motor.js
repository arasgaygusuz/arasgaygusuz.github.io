const $=s=>document.querySelector(s),KEY=DERS.key;
if(location.search==="?sifirla"){localStorage.removeItem(KEY);history.replaceState(null,"",location.pathname)}
let K={yer:{},uzak:{},bitti:{},zayif:{}};try{K=Object.assign(K,JSON.parse(localStorage.getItem(KEY)))}catch(e){}
const sakla=()=>localStorage.setItem(KEY,JSON.stringify(K));
K.zayif=K.zayif||{};
let sv=null,yer=0,bulasti=null,hatirladi=false,sorulan=0;   // zayif: yardımsız bilinene kadar seviye bitmez
sesDugmesi($("#ses"));

function durum(s){
  if(K.bitti[s.id])return ["bitti","✅ Bitti",100];
  const z=(K.zayif[s.id]||[]).length;
  if(z&&(K.uzak[s.id]||0)>=s.kart.length)return ["yarim",`🔁 Tekrar: ${z} soru`,100];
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
  if(K.son){const k=$("#kontrol"),r=document.createElement("button");r.textContent="↺ Baştan başla (sıfırla)";r.style.cssText="width:100%;margin-top:6px";k.append(r);
    r.onclick=()=>{ses("tik");if(!r.dataset.emin){r.dataset.emin=1;r.textContent="Emin misin? Bir daha dokun";return}localStorage.removeItem(KEY);K={yer:{},uzak:{},bitti:{},zayif:{}};harita()}}
}
function ac(s){
  K.son=s.id;bulasti=null;hatirladi=false;sakla();
  if(s.oyun){location.href=s.oyun;return}
  sv=s;yer=Math.min(K.yer[s.id]||0,s.kart.length);if(K.bitti[s.id]&&yer>=s.kart.length)yer=0;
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
  const n=sv.kart.length,id=sv.id,z=K.zayif[id]=K.zayif[id]||[];
  let c=sv.kart[yer],tk=null;
  K.yer[id]=yer;K.son=id;K.uzak[id]=Math.max(K.uzak[id]||0,yer);sakla();
  $("#bas").innerHTML=`<b>${sv.sim} ${sv.ad}</b><div id="cubuk"><i style="width:${100*yer/n}%"></i></div>`;
  $("#geri").disabled=!yer;$("#ileri").disabled=yer>=K.uzak[id];
  const kart=$("#kart"),k=$("#kontrol");kart.style.animation="none";void kart.offsetWidth;kart.style.animation="";
  if(!c&&z.length){   // tekrar turu: önce hatırlat, sonra yeniden sor
    tk=z[0];c=sv.kart[tk];
    $("#bas").innerHTML=`<b>🔁 Tekrar · ${z.length} soru kaldı</b><div id="cubuk"><i style="width:${100*(1-z.length/n)}%"></i></div>`;
    $("#geri").disabled=$("#ileri").disabled=true;
    if(!hatirladi){let a=tk;while(a>0&&sv.kart[a].t!=="a")a--;
      if(sv.kart[a].t==="a"){kart.innerHTML=`<p><b>Hatırlayalım</b></p>`+sv.kart[a].html;k.innerHTML=`<button class="ana">Şimdi tekrar dene</button>`;
        k.firstChild.onclick=()=>{ses("tik");hatirladi=true;goster()};return}}
  }
  sorulan=tk===null?yer:tk;
  if(!c){   // seviye bitti
    const sira=SEVIYE.indexOf(sv),sonraki=SEVIYE[sira+1];K.bitti[id]=true;if(sonraki){K.son=sonraki.id}sakla();ses("bitti");
    kart.innerHTML=`<div class="rozet">🏅</div><p class="cok">Seviye ${sira+1} tamam!</p><p>${sv.ad} bitti. Aferin Aras!</p>`;
    k.innerHTML=`<button class="ana">${sonraki?`Sıradaki: ${sonraki.ad} →`:"Haritaya dön"}</button>`;
    k.firstChild.onclick=()=>{ses("tik");sonraki?ac(sonraki):harita()};return;
  }
  if(c.t==="a"){
    kart.innerHTML=c.html;k.innerHTML=`<button class="ana">Tamam, anladım</button>`;
    k.firstChild.onclick=()=>{ses("tik");yer++;goster()};return;
  }
  kart.innerHTML=c.soru+`<div id="nb"></div>`;
  let hata=0;
  const not=(m,iyi)=>{const e=$("#nb");if(!iyi){bulasti=sorulan;if(!z.includes(sorulan)){z.push(sorulan);sakla()}}e.className=iyi?"iyi":"";e.innerHTML="";void e.offsetWidth;e.innerHTML=m;
    if(!iyi&&++hata>=2){const b=document.createElement("button");b.className="yardim";b.textContent="🔒 Çözemedim, anlat";b.onclick=()=>{ses("tik");sifre(c)};e.append(b)}};
  const dogru=()=>{ses("dogru");not(bulasti===sorulan?c.iyi+"<br>🔁 Bunu sonda bir kez daha soracağım.":c.iyi,true);
    if(tk!==null){z.splice(z.indexOf(tk),1);if(bulasti===tk)z.push(tk)}
    bulasti=null;hatirladi=false;sakla();document.onkeydown=null;K.uzak[id]=Math.max(K.uzak[id],yer+1);sakla();$("#ileri").disabled=false;
    k.innerHTML=`<button class="ana">Devam</button>`;k.firstChild.onclick=()=>{ses("tik");if(tk===null)yer++;goster()}};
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
const son=SEVIYE.find(s=>s.id===K.son);
// her girişte sor: devam mı, baştan mı
function karsila(s){
  document.onkeydown=null;$("#u").classList.add("haritada");
  const biten=SEVIYE.filter(x=>K.bitti[x.id]).length,z=(K.zayif[s.id]||[]).length;
  $("#bas").innerHTML=`<b>${DERS.ad}</b><div id="cubuk"><i style="width:${100*biten/SEVIYE.length}%"></i></div>`;
  $("#geri").disabled=$("#ileri").disabled=true;
  $("#kart").innerHTML=`<div class="rozet">${s.sim}</div><p class="big">Tekrar hoş geldin!</p><p>Kaldığın yer: <b>${SEVIYE.indexOf(s)+1}. ${s.ad}</b></p><p>${s.oyun?"":K.uzak[s.id]>=s.kart.length&&z?`🔁 Tekrar: ${z} soru`:`Adım ${Math.min((K.yer[s.id]||0)+1,s.kart.length)} / ${s.kart.length}`}</p><p>${biten} / ${SEVIYE.length} seviye bitti</p>`;
  const k=$("#kontrol");k.innerHTML=`<button class="ana">▶ Kaldığım yerden devam et</button><button style="width:100%;margin-top:8px">↺ Baştan başla</button>`;
  const r=k.lastChild;k.firstChild.onclick=()=>{ses("tik");ac(s)};
  r.onclick=()=>{ses("tik");if(!r.dataset.emin){r.dataset.emin=1;r.textContent="Emin misin? İlerleme silinir. Bir daha dokun";return}
    localStorage.removeItem(KEY);K={yer:{},uzak:{},bitti:{},zayif:{}};ac(SEVIYE[0])};
}
const nereye=location.hash;if(nereye)history.replaceState(null,"",location.pathname);
if(nereye==="#harita"||!son)harita();else if(nereye==="#devam")ac(son);else karsila(son);
addEventListener("pageshow",e=>{if(e.persisted)location.reload()});
