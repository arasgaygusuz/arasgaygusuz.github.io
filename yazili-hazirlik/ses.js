// kısa ve yumuşak etkileşim sesleri (dosyasız)
(()=>{let ac,acik=localStorage.getItem("yh-ses")!=="0";
const N={tik:[[520,0,.05,.04]],yaz:[[760,0,.05,.025]],dogru:[[660,0,.1,.07],[880,.09,.16,.07]],yanlis:[[240,0,.18,.06],[190,.1,.2,.05]],bitti:[[523,0,.12,.07],[659,.11,.12,.07],[784,.22,.12,.07],[1047,.33,.3,.07]]};
window.ses=ad=>{if(!acik)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==="suspended")ac.resume();
 for(const [f,t,u,g] of N[ad]){const o=ac.createOscillator(),v=ac.createGain(),b=ac.currentTime+t;o.frequency.value=f;v.gain.setValueAtTime(0,b);v.gain.linearRampToValueAtTime(g,b+.012);v.gain.exponentialRampToValueAtTime(.001,b+u);o.connect(v).connect(ac.destination);o.start(b);o.stop(b+u+.02)}}catch(e){}};
window.sesDugmesi=b=>{const c=()=>{b.textContent=acik?"🔊":"🔇";b.setAttribute("aria-label",acik?"Sesi kapat":"Sesi aç")};c();b.onclick=()=>{acik=!acik;localStorage.setItem("yh-ses",acik?"1":"0");c();ses("tik")}};
})();
