
(function () {
'use strict';
const ANAHTAR = 'arsygt.durum.v1';
const BEN = 'yerel';
const bos = () => ({ il: {}, ns: {}, rev: 1, olay: 0 });
function oku() {
  try { const d = JSON.parse(localStorage.getItem(ANAHTAR) || 'null'); return d && typeof d === 'object' ? Object.assign(bos(), d) : bos(); }
  catch (e) { return bos(); }
}
function yaz(d) { try { localStorage.setItem(ANAHTAR, JSON.stringify(d)); } catch (e) {  } }
function yanit(o) { return new Response(JSON.stringify(o), { status: 200, headers: { 'Content-Type': 'application/json' } }); }

function esitleme(govde) {
  let v = {};
  try { v = JSON.parse(govde.get('v') || '{}'); } catch (e) { v = {}; }
  const d = oku();
  if (v.sifirla) { d.il = {}; d.ns = {}; }
  if (v.ilerle && typeof v.ilerle === 'object') Object.assign(d.il, v.ilerle);
  for (const k of (v.islem || [])) {
    if (!k || !k.t) continue;
    if (k.t === 'al' && k.n) d.ns[k.n] = [BEN, k.x, k.y, 0];
    else if (k.t === 'kullan' && k.n) delete d.ns[k.n];
  }
  if (v.islem && v.islem.length) d.ns = d.ns;   
  d.olay = (d.olay || 0) + (v.olaylar ? v.olaylar.length : 0);
  yaz(d);
  return { success: true, now: Date.now(), oda: 'YEREL', ben: BEN, rev: d.rev, olayNo: d.olay, ayni: 0,
    uy: [], il: d.il, ns: d.ns, ol: [], belirtec: 'yerel', etiket: '' };
}

/* Atölye dünya verisi (tek birleşik kaynak; yayın, cevap ve 3B aynısını kullanır).
   Katmanlar: (1) Atölye katmanı = arsygt/veri/ada.json "veri" (runner yazar); yoksa taban = veri/yerlesik.json.
   (2) Taslak = localStorage 'arsygt.atolye.v1', YALNIZ 'arsygt.kilit.v1' anahtarı varken; "taslak" işaretli.
   Aynı anahtar (kaynak kimliği) taslakta varsa yayınlananı ezer. Doğru şık yanıtta gönderilmez. */
const ATOLYE_TASLAK = 'arsygt.atolye.v1', KILIT_ANAHTAR = 'arsygt.kilit.v1';
const OR_SIMGE = ['kuzey', 'ok', 'soru', 'fener', 'yaprak', 'mantar'];
const sayiAr = (v, a, b) => Number.isFinite(v) && v >= a && v <= b;
function taslakKayit() {
  try {
    if (!localStorage.getItem(KILIT_ANAHTAR)) return null;
    const d = JSON.parse(localStorage.getItem(ATOLYE_TASLAK) || 'null');
    return d && typeof d === 'object' ? d : null;
  } catch (e) { return null; }
}
/* Atölye biçimi (düz soru, 0-1000 x 0-600 uzayı) -> oyun biçimi. Geçersiz kayıt sessizce atılır. */
function atolyeKimbilir(liste, taslak) {
  const cikti = [];
  (liste || []).forEach((k, i) => {
    if (!k || !sayiAr(+k.x, 0, 1000) || !sayiAr(+k.z, 0, 600) || typeof k.soru !== 'string' || !k.soru) return;
    const sec = Array.isArray(k.secenekler) ? k.secenekler.map(String) : [];
    const dogru = Number(k.dogru);
    if (sec.length !== 3 || !Number.isInteger(dogru) || dogru < 0 || dogru > 2) return;
    cikti.push({ key: 'k' + String(k.id != null ? k.id : i), id: 0, baslik: 'Ada sorusu', kademe: '', surum: 1, taslak: !!taslak,
      yerler: [{ x: +k.x, z: +k.z }],
      sorular: [{ no: 1, soru: k.soru, yer: 0, secenekler: sec.map(m => ({ metin: m, simge: 'soru' })), dogru, aciklama: String(k.ipucu || '') }] });
  });
  return cikti;
}
function atolyeParkur(liste, taslak) {
  const cikti = [];
  (liste || []).forEach((p, i) => {
    if (!p || !Array.isArray(p.noktalar) || !['ilkokul', 'ortaokul', 'lise'].includes(p.kademe)) return;
    const n = p.noktalar.filter(q => q && sayiAr(+q.x, 0, 1000) && sayiAr(+q.z, 0, 600)).map(q => ({ x: +q.x, z: +q.z }));
    if (n.length !== p.noktalar.length) return;
    cikti.push({ key: 'p' + String(p.id != null ? p.id : i), id: 'a' + String(p.id != null ? p.id : i), sablon: 'parkur', sira: 'sirali', kademe: p.kademe, taslak: !!taslak, noktalar: n });
  });
  return cikti;
}
function atolyeOrientiring(liste, taslak) {
  const cikti = [];
  (liste || []).forEach((o, i) => {
    if (!o || !Array.isArray(o.noktalar) || !['ilkokul', 'ortaokul', 'lise'].includes(o.kademe)) return;
    const n = o.noktalar.filter(q => q && sayiAr(+q.x, 0, 1000) && sayiAr(+q.z, 0, 600));
    if (n.length !== o.noktalar.length) return;
    cikti.push({ key: 'o' + String(o.id != null ? o.id : i), id: 0, sablon: 'oryantiring', baslik: String(o.baslik || 'Oryantiring'), kademe: o.kademe,
      surum: 1, evre: 'acik', ders: 0, sure: [15, 20], tamamlayan: '', ay: '', dis: '', taslak: !!taslak,
      noktalar: n.map((q, j) => ({ x: +q.x, z: +q.z, kart: 'Nokta ' + (j + 1), simge: OR_SIMGE[j % OR_SIMGE.length] })) });
  });
  return cikti;
}
function atolyeNesne(liste, taslak) {
  const TURLER = ['bina', 'agac', 'yol', 'tabela', 'sakin', 'gorev'];
  return (liste || []).filter(n => n && TURLER.includes(n.tur) && sayiAr(+n.x, 0, 1000) && sayiAr(+n.z, 0, 600))
    .map(n => ({ key: String(n.id), tur: n.tur, x: +n.x, z: +n.z, d: +n.d || 0, s: sayiAr(+n.s, 0.5, 2) ? +n.s : 1, taslak: !!taslak }));
}
/* Bir katman (kayıt) -> anahtarlı öğe listeleri. Kayıt biçimi: {nesneler, parkurlar, kimbilir, oryantiring}. */
function katman(k, taslak) {
  return {
    nesne: atolyeNesne(k.nesneler, taslak),
    parkur: atolyeParkur(k.parkurlar, taslak),
    kb: atolyeKimbilir(k.kimbilir, taslak),
    or: atolyeOrientiring(k.oryantiring, taslak)
  };
}
function birlestir(temel, ust) {
  const m = new Map();
  temel.forEach(x => m.set(x.key, x));
  ust.forEach(x => m.set(x.key, x));
  return [...m.values()];
}
let birlesikHam = null;
function atolyeBirlesik() {
  if (birlesikHam) return birlesikHam;
  birlesikHam = Promise.all([
    orijinal('veri/yerlesik.json', { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).catch(() => null),
    orijinal('veri/ada.json', { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).catch(() => null)
  ]).then(([taban, yayin]) => {
    const pub = yayin && yayin.veri && typeof yayin.veri === 'object' ? yayin.veri : null;
    /* Katman 1: yayınlanmış Atölye verisi varsa o, yoksa taban (yerlesik, oyun biçiminde) */
    let temel;
    if (pub) temel = katman(pub, false);
    else if (taban) temel = { nesne: [], parkur: (taban.parkurlar || []).map((p, i) => Object.assign({}, p, { key: 'y' + String(p.id != null ? p.id : i), taslak: false })), or: (taban.oryantiring || []).map((o, i) => Object.assign({}, o, { key: 'y' + String(o.id != null ? o.id : i), taslak: false })),
      kb: (taban.kimbilir || []).map((k, i) => Object.assign({}, k, { key: 'y' + String(k.id != null ? k.id : i), taslak: false })) };
    else temel = { nesne: [], parkur: [], or: [], kb: [] };
    /* Katman 2: taslak (yalnız kilit açıkken) */
    const tas = taslakKayit();
    const ust = tas ? katman(tas, true) : { nesne: [], parkur: [], kb: [], or: [] };
    const nesne = birlestir(temel.nesne, ust.nesne);
    const parkur = birlestir(temel.parkur, ust.parkur);
    const kb = birlestir(temel.kb, ust.kb).map((k, i) => Object.assign(k, { id: 100 + i }));
    const or = birlestir(temel.or, ust.or).map((o, i) => Object.assign(o, { id: 300 + i }));
    return { surum: (yayin && yayin.surum) || (taban && taban.surum) || 1, nesneler: nesne, parkurlar: parkur, kimbilir: kb, oryantiring: or, taslakVar: !!tas };
  }).catch(() => null);
  return birlesikHam;
}
function atolyeYayin() {
  return atolyeBirlesik().then(d => {
    if (!d) return { success: false, message: 'Sorular şu an açılamadı.' };
    return {
      success: true, surum: d.surum || 1,
      kimbilir: d.kimbilir.map(k => Object.assign({}, k, { sorular: (k.sorular || []).map(({ dogru, aciklama, ...q }) => q) })),
      parkurlar: d.parkurlar, oryantiring: d.oryantiring, nesneler: d.nesneler
    };
  }).catch(() => ({ success: false, message: 'Sorular şu an açılamadı.' }));
}
function atolyeCevap(init) {
  const f = init.body || new FormData();
  const etk = String(f.get('etkinlik') || ''), no = Number(f.get('soru')), sec = Number(f.get('secim'));
  return atolyeBirlesik().then(d => {
    const e = d && (d.kimbilir || []).find(k => String(k.id) === etk);
    const q = e && (e.sorular || []).find(s => Number(s.no) === no);
    if (!q || !Number.isInteger(sec)) return { success: false, kod: 'yok', message: 'Soru bulunamadı.' };
    const dogru = sec === Number(q.dogru);
    return { success: true, dogru, aciklama: dogru ? (q.aciklama || '') : '' };
  }).catch(() => ({ success: false, message: 'Şimdi olmadı.' }));
}

const TABLO = [
  [/^yerel\/esitleme(\?|$)/, (init) => esitleme(init.body)],
  [/^yerel\/ada_atolye_yayin(\?|$)/, () => atolyeYayin()],
  [/^yerel\/ada_atolye_cevap(\?|$)/, (init) => atolyeCevap(init)],
];

const orijinal = window.fetch.bind(window);
window.fetch = function (girdi, init) {
  const adres = typeof girdi === 'string' ? girdi : (girdi && girdi.url) || '';
  for (const [re, isle] of TABLO) {
    if (re.test(adres)) {
      const g = isle(init || {});
      return Promise.resolve(g && g.then ? g.then(yanit) : yanit(g));
    }
  }
  if (/^yerel\//.test(adres)) return Promise.resolve(yanit({ success: false, message: 'Bu kopyada bu özellik yok.' }));
  return orijinal(girdi, init);
};
/* 3B oyunu bu sözü bekler: birleşik Atölye verisi (nesneler, parkur, Kim Bilir?, oryantiring). */
window.MaceraAtolyeHazir = atolyeBirlesik();
window.MacerayaYerelDurum = { oku, yaz, sifirla() { yaz(bos()); } };
})();
