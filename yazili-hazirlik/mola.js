// 20 dakika çalışma, 5 dakika dinlenme (bütün derslerde ortak sayaç)
(()=>{const KEY="yh-mola",CALIS=20*60e3,MOLA=5*60e3;
const oku=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}};
const yaz=s=>localStorage.setItem(KEY,JSON.stringify(s));
const cizgi=document.createElement("div");cizgi.style.cssText="position:fixed;left:0;top:0;height:3px;background:#e8a200;z-index:8;width:0";
const ort=document.createElement("div");ort.style.cssText="position:fixed;inset:0;z-index:9;background:#1d4a86;color:#fff;display:none;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;padding:20px;font-size:20px";
ort.innerHTML=`<div style="font-size:3em">🧃</div><b id="mb">Mola zamanı!</b><div id="ms" style="font-size:2.6em"></div><div id="mo">Kalk, su iç, gözlerini dinlendir.</div>
<button id="md" style="display:none;font:inherit;border:0;border-radius:14px;padding:12px 28px;background:#fff;color:#1d4a86">▶ Devam et</button>
<input id="mp" type="password" inputmode="numeric" maxlength="4" placeholder="veli şifresi" style="font:inherit;width:9em;text-align:center;border:0;border-radius:10px;padding:6px">`;
document.body.append(cizgi,ort);
const $=s=>ort.querySelector(s);let acik=false;
const kapat=()=>{acik=false;ort.style.display="none";yaz({sure:0,son:Date.now()})};
$("#md").onclick=kapat;$("#mp").oninput=e=>{if(e.target.value==="1234")kapat()};
function tik(){
  if(document.hidden)return;
  const s=oku(),now=Date.now();
  if(s.bitis){
    const kalan=s.bitis-now;
    if(!acik){acik=true;ort.style.display="flex";$("#mp").value="";window.ses&&ses("bitti")}
    const bitti=kalan<=0,sn=Math.max(0,Math.ceil(kalan/1000));
    $("#mb").textContent=bitti?"Mola bitti!":"Mola zamanı!";$("#ms").textContent=bitti?"💪":`${Math.floor(sn/60)}:${String(sn%60).padStart(2,"0")}`;
    $("#mo").hidden=bitti;$("#md").style.display=bitti?"block":"none";$("#mp").hidden=bitti;return;
  }
  if(acik){acik=false;ort.style.display="none"}
  let sure=s.sure||0;const gecen=now-(s.son||now);
  if(gecen>MOLA)sure=0;else sure+=Math.min(gecen,2000);
  yaz(sure>=CALIS?{bitis:now+MOLA}:{sure,son:now});
  cizgi.style.width=Math.min(100,100*sure/CALIS)+"%";
}
tik();setInterval(tik,1000);
})();
