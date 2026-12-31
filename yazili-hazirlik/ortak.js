// A: anlatım kartı · S: seçmeli (her yanlışın nedeni) · N: sayı yazmalı
const A=(html)=>({t:"a",html});
const S=(soru,dogru,yanlis,iyi)=>({t:"s",soru,dogru,yanlis,iyi});   // yanlis: [[seçenek, neden], ...]
const N=(soru,cevap,iyi,ipucu,hata={})=>({t:"n",soru,cevap,iyi,ipucu,hata});
const f=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,"\u00a0");
const M=(baslik,satirlar)=>A(`<p class="big">${baslik}</p>${satirlar.map(x=>`<p>${x}</p>`).join("")}`);
const Q=(soru,dogru,y1,n1,y2,n2,iyi)=>S(`<p class="big">${soru}</p>`,dogru,[[y1,n1],[y2,n2]],iyi);
// Y: kendi cümlesiyle yaz. anahtar: [[kabul edilen kökler], eksikse söylenecek ipucu]
const Y=(soru,ornek,anahtar)=>({t:"y",soru:`<p class="big">${soru}</p>`,ornek,anahtar});
const eksik=(c,yazi)=>{const y=yazi.toLocaleLowerCase("tr");return c.anahtar.filter(a=>!a[0].some(k=>y.includes(k))).map(a=>a[1])};
