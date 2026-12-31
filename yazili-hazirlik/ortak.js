// A: anlatım kartı · S: seçmeli (her yanlışın nedeni) · N: sayı yazmalı
const A=(html)=>({t:"a",html});
const S=(soru,dogru,yanlis,iyi)=>({t:"s",soru,dogru,yanlis,iyi});   // yanlis: [[seçenek, neden], ...]
const N=(soru,cevap,iyi,ipucu,hata={})=>({t:"n",soru,cevap,iyi,ipucu,hata});
const f=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,"\u00a0");
