
(function () {
'use strict';
const ARALIK = 1000, EN_AZ_ARA = 667, BIRLESTIR = 250, ARKA_ARALIK = 5000, BOS_ARALIK = 3000, BOS_SURE = 5000;

const PID = Math.random().toString(36).slice(2, 8);
function Yoklama(o) {
  const a = { bagli: false };
  let ucusta = false, dongu = null, durdu = true, kopuk = 0, son = 0, bilOlay = 0, fark = null, durumFn = null;
  let ilerle = {}, islemler = [], olaylar = [], kuyrukT = 0, sonHareket = Date.now(), sonKonum = '', bilRev = -1, bilT = 0, geri = 0;
  const aralik = Math.max(o.aralik || ARALIK, EN_AZ_ARA);
  a.aralik = () => aralik;
  a.durum = fn => { durumFn = fn; };
  a.sunucuSaat = () => Date.now() + (fark || 0);
  function govde(v) { v.pid = PID; const fd = new FormData(); fd.append('csrf_token', window.AdaEsitleme.belirtec || o.csrf); fd.append('v', JSON.stringify(v)); return fd; }
  async function istek(v) {
    const r = await fetch(o.uc, { method: 'POST', body: govde(v), credentials: 'same-origin' });
    let j; try { j = await r.json(); } catch (e) {
      
      const neden = (r.redirected && (/[?&]code=(\d+)/.exec(r.url) || [])[1]) || r.status;
      console.warn('Ada ucu yanıtı JSON değil: durum ' + r.status + (r.redirected ? ' → ' + r.url : ''));
      j = { success: false, message: 'Bağlantı sorunu (' + neden + ')' };
    }
    if (!j.success && (j.kod || j.durum)) console.warn('Ada ucu: ' + (j.kod || '') + (j.durum ? ' ' + j.durum : '') + (j.message ? ' · ' + j.message : ''));
    if (j.belirtec) window.AdaEsitleme.belirtec = j.belirtec;
    return j;
  }
  a.bak = () => istek({ oda: o.oda, sfx: o.sfx, bak: 1 });
  a.sifirla = () => istek({ oda: o.oda, sfx: o.sfx, sifirla: 1 });   
  a.giris = async is => {
    let j;
    for (let i = 0; i < 4; i++) { 
      j = await istek({ is, oda: o.oda, sfx: o.sfx });
      if (j.success || (j.kod !== 'mesgul' && !(j.kod === 'yavas' && (j.bekle || 0) <= 5000))) break;
      await new Promise(r => setTimeout(r, (j.bekle || 500) * (i + 1)));
    }
    if (j.success) o.oda = j.oda;
    return j;
  };
  async function esitle() {
    if (ucusta || durdu) return;
    ucusta = true; const onceki = son; son = Date.now();
    const v = Object.assign({ oda: o.oda, sfx: o.sfx, bilOlay, bilRev, bilT, dlt: 1 }, durumFn ? durumFn(onceki) : {});
    kuyrukT = 0;
    const gIl = ilerle, gIs = islemler, gOl = olaylar;
    if (Object.keys(gIl).length) v.ilerle = gIl;
    if (gIs.length) v.islem = gIs.slice(0, 4);
    if (gOl.length) v.olaylar = gOl.slice(0, 3);
    ilerle = {}; islemler = gIs.slice(4); olaylar = gOl.slice(3);
    const t0 = Date.now();
    try {
      const j = await istek(v);
      if (!j.success) {
        if (j.kod === 'yavas' || j.kod === 'mesgul') {
          
          geri = Math.min(8000, Math.max(geri * 2, j.bekle || 500));
          ilerle = Object.assign(gIl, ilerle); islemler = gIs.concat(islemler); olaylar = gOl.concat(olaylar);
        } else {
          if (j.kod) { durdu = true; clearInterval(dongu); }
          if (!kopuk++ || j.kod) o.hata && o.hata(j.message || 'Bağlantı sorunu', !!j.kod);
          ilerle = Object.assign(gIl, ilerle);
        }
      } else {
        const t1 = Date.now(), f = j.now - (t0 + t1) / 2;
        fark = fark === null ? f : (Math.abs(f - fark) > 1500 ? f : fark * 0.9 + f * 0.1);
        kopuk = 0; geri = 0; a.bagli = true;
        if (!j.ayni) { bilOlay = j.olayNo || bilOlay; bilRev = j.rev; bilT = j.now; o.veri && o.veri(j); }
      }
    } catch (e) {
      if (++kopuk === 4) o.hata && o.hata('Bağlantı kesildi, yeniden deneniyor…', false);
      ilerle = Object.assign(gIl, ilerle); islemler = gIs.concat(islemler); olaylar = gOl.concat(olaylar);
    }
    ucusta = false;
  }
  function tik() {
    if (durdu) return;
    const simdi = Date.now(), gecen = simdi - son;
    if (o.hareket) { const h = o.hareket(); if (h !== sonKonum) { sonKonum = h; sonHareket = simdi; } }
    const bos = !(o.hizli && o.hizli()) && simdi - sonHareket > BOS_SURE;   
    let bekle = Math.max(geri, document.hidden ? ARKA_ARALIK : bos ? BOS_ARALIK : aralik);
    const kuyruk = islemler.length || olaylar.length || Object.keys(ilerle).length;
    if (kuyruk && !geri) { if (!kuyrukT) kuyrukT = simdi; if (simdi - kuyrukT >= BIRLESTIR) bekle = Math.min(bekle, EN_AZ_ARA); }
    if (gecen >= Math.max(bekle, EN_AZ_ARA)) esitle();
  }
  a.ilerle = (b, d) => { ilerle[b] = d == null ? 1 : d; };
  a.islem = x => { islemler.push(x); };
  a.isaret = n => { olaylar.push({ t: 'isr', n }); };
  a.baslat = () => { durdu = false; bilRev = -1; bilT = 0; clearInterval(dongu); dongu = setInterval(tik, 50); esitle(); };
  a.dur = () => { durdu = true; clearInterval(dongu); };
  a.oda = (yeni) => { o.oda = yeni; };
  return a;
}
window.AdaEsitleme = {
  olustur(o) {
    const t = o.tasiyici || 'yoklama';
    if (t === 'yoklama') return Yoklama(o);
    throw new Error('Bilinmeyen taşıyıcı: ' + t);
  }
};
})();
