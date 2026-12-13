
(function () {
'use strict';
if (window.MaceraOrtak) return;
const V = window.MaceraAdasiVeri, RV = window.MaceraRehberVeri;
const DAL = V.dallar, KAR = V.karakterler;
const dalNo = kod => DAL.findIndex(d => d.kod === kod);
const SAKLA = 'madMacera';
const DOKUN = (window.matchMedia && matchMedia('(pointer:coarse)').matches) || /[?&]dokun=1/.test(location.search);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
function hash(s) { let h = 2166136261; for (const ch of String(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { let x = seed >>> 0; return () => { x = x + 0x6D2B79F5 | 0; let t = Math.imul(x ^ x >>> 15, 1 | x); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function rr(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function lin(g, x0, y0, x1, y1, renkler) { const gr = g.createLinearGradient(x0, y0, x1, y1); renkler.forEach((c, i) => gr.addColorStop(i / (renkler.length - 1), c)); return gr; }

const Ses = (function () {
  let ctx = null, ana = null, ortam = null, acik = true;
  try { const k = JSON.parse(localStorage.getItem(SAKLA + 'Ses') || 'null'); if (k === false) acik = false; } catch (e) {  }
  function hazir() {
    if (ctx) return ctx;
    try { const C = window.AudioContext || window.webkitAudioContext; ctx = new C(); ana = ctx.createGain(); ana.gain.value = acik ? 0.9 : 0; ana.connect(ctx.destination); } catch (e) { ctx = null; }
    return ctx;
  }
  function ton(f, d, v, opt) {
    if (!ctx || !acik) return; opt = opt || {};
    const t = ctx.currentTime + (opt.gec || 0), o = ctx.createOscillator(), k = ctx.createGain();
    o.type = opt.tip || 'sine'; o.frequency.setValueAtTime(f, t);
    if (opt.f2) o.frequency.exponentialRampToValueAtTime(opt.f2, t + d);
    k.gain.setValueAtTime(0.0001, t); k.gain.exponentialRampToValueAtTime(v, t + (opt.atak || 0.01)); k.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(k).connect(ana); o.start(t); o.stop(t + d + 0.05);
  }
  let gurultu = null;
  function gurultuBuf() { if (gurultu) return gurultu; const n = ctx.sampleRate * 2; gurultu = ctx.createBuffer(1, n, ctx.sampleRate); const d = gurultu.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return gurultu; }
  function hisirti(d, v, f, q, opt) {
    if (!ctx || !acik) return; opt = opt || {};
    const t = ctx.currentTime + (opt.gec || 0), s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), k = ctx.createGain();
    s.buffer = gurultuBuf(); fl.type = opt.tip || 'bandpass'; fl.frequency.value = f; fl.Q.value = q || 1;
    if (opt.f2) fl.frequency.exponentialRampToValueAtTime(opt.f2, t + d);
    k.gain.setValueAtTime(0.0001, t); k.gain.exponentialRampToValueAtTime(v, t + 0.02); k.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(fl).connect(k).connect(ana); s.start(t, Math.random()); s.stop(t + d + 0.05);
  }
  const efekt = {
    tik() { ton(900, 0.05, 0.05); },
    adim() { hisirti(0.06, 0.035, 900, 2); },
    zipla() { ton(330, 0.16, 0.07, { f2: 620, tip: 'triangle' }); },
    kon() { hisirti(0.09, 0.06, 400, 1.2); },
    al() { ton(660, 0.1, 0.08, { tip: 'triangle' }); ton(990, 0.16, 0.07, { gec: 0.07, tip: 'triangle' }); },
    birak() { ton(520, 0.12, 0.06, { f2: 300, tip: 'triangle' }); },
    bulgu() { [523, 659, 784, 1047].forEach((f, i) => ton(f, 0.3, 0.07, { gec: i * 0.08, tip: 'triangle' })); },
    
    yanlis() { ton(440, 0.16, 0.05, { tip: 'sine' }); ton(587, 0.22, 0.05, { gec: 0.13, tip: 'sine' }); },
    kapi() { hisirti(0.9, 0.08, 220, 0.8, { f2: 500 }); ton(110, 0.5, 0.06, { tip: 'sawtooth' }); },
    kilit() { ton(1500, 0.05, 0.08, { tip: 'square' }); ton(900, 0.08, 0.07, { gec: 0.09, tip: 'square' }); },
    su() { hisirti(0.5, 0.14, 900, 0.7, { f2: 300 }); },
    zarf() { hisirti(0.35, 0.07, 3000, 0.6); hisirti(0.3, 0.05, 2200, 0.6, { gec: 0.3 }); },
    isaret() { ton(740, 0.12, 0.07); ton(1110, 0.18, 0.06, { gec: 0.1 }); },
    basari() { [523, 659, 784, 1047, 1319].forEach((f, i) => ton(f, 0.45, 0.07, { gec: i * 0.11, tip: 'triangle' })); ton(262, 1.2, 0.05, { gec: 0.1 }); },
    kol() { ton(200, 0.2, 0.07, { tip: 'square', f2: 140 }); },
    gelen() { ton(587, 0.14, 0.05); ton(880, 0.2, 0.05, { gec: 0.12 }); },
    
    tikTak() { ton(1700, 0.025, 0.025, { tip: 'triangle' }); },
    dur() { ton(660, 0.08, 0.07, { tip: 'triangle' }); ton(990, 0.14, 0.06, { gec: 0.06, tip: 'triangle' }); },
    damla() { ton(1250, 0.12, 0.05, { f2: 620 }); },
    say() { ton(880, 0.06, 0.06, { tip: 'triangle' }); },
    olcTamam() { [659, 784, 988].forEach((f, i) => ton(f, 0.22, 0.06, { gec: i * 0.07, tip: 'triangle' })); },
    not() { [1319, 1568, 1760, 2093].forEach((f, i) => ton(f, 0.35, 0.035, { gec: i * 0.06 })); hisirti(0.5, 0.02, 6000, 2, { gec: 0.05 }); },
    birlikte() { [523, 659, 784].forEach((f, i) => { ton(f, 0.7, 0.05, { gec: i * 0.05, tip: 'triangle' }); ton(f * 2, 0.5, 0.025, { gec: 0.18 + i * 0.05 }); }); ton(262, 0.9, 0.04, { gec: 0.05 }); },
    salter() { hisirti(0.04, 0.12, 2500, 1.5); ton(180, 0.08, 0.06, { tip: 'square', gec: 0.03 }); },
    salterTamam() { ton(220, 0.5, 0.05, { tip: 'sawtooth', f2: 440 }); [523, 784, 1047].forEach((f, i) => ton(f, 0.3, 0.05, { gec: 0.3 + i * 0.08, tip: 'triangle' })); },
    cikrik() { hisirti(0.05, 0.04, 1400, 3); },
    
    can() { ton(1320, 1.4, 0.07, { tip: 'sine', atak: 0.003 }); ton(1980, 1.0, 0.035, { tip: 'sine', gec: 0.01 }); },
    ahsapKapi() { hisirti(0.7, 0.05, 380, 3, { f2: 620 }); hisirti(0.5, 0.035, 900, 4, { gec: 0.25, f2: 500 }); ton(98, 0.35, 0.05, { tip: 'triangle', gec: 0.55 }); }
  };
  function ortamBaslat() {
    if (!ctx || ortam) return;
    
    const s = ctx.createBufferSource(); s.buffer = gurultuBuf(); s.loop = true;
    const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 520;
    const k = ctx.createGain(); k.gain.value = 0.028;
    const lfo = ctx.createOscillator(), lk = ctx.createGain(); lfo.frequency.value = 0.13; lk.gain.value = 0.02;
    lfo.connect(lk).connect(k.gain); s.connect(fl).connect(k).connect(ana); s.start(); lfo.start();
    ortam = { s, k };
    
    const ezgi = [523, 587, 659, 784, 880, 784, 659, 587], bas2 = [131, 165, 196, 147];
    
    const CALGI = [{ tip: 'triangle', k: 1, s: 0.016 }, { tip: 'sine', k: 1, s: 0.02 }, { tip: 'triangle', k: 0.5, s: 0.02 }];
    let v = 0;
    setInterval(() => {
      if (!acik || document.hidden) return;
      const bolum = Math.floor(v / 16) % 4, i = v % 8, c = CALGI[clamp(Ses.bolum ? Ses.bolum() : 0, 0, 2)];
      if (bolum !== 3 && (i % 2 === 0 || Math.random() < 0.45)) ton(ezgi[(i * 3 + bolum * 2) % 8] * (bolum === 2 ? 1.122 : 1) * c.k, 0.5, c.s, { tip: c.tip, atak: 0.005 });
      if (i === 0 && bolum !== 3) ton(bas2[bolum], 1.6, 0.02, { tip: 'sine', atak: 0.02 });
      v++;
    }, 300);
  }
  function marti() { if (!ctx || !acik) return; ton(1400, 0.25, 0.018, { f2: 900, tip: 'triangle' }); ton(1500, 0.3, 0.014, { f2: 950, tip: 'triangle', gec: 0.3 }); }
  return {
    bolum: null,
    hazir() { hazir(); if (ctx && ctx.state === 'suspended') ctx.resume(); ortamBaslat(); },
    cal(ad) { if (!ctx) return; try { efekt[ad] && efekt[ad](); } catch (e) {  } },
    marti,
    acik: () => acik,
    ayarla(v) { acik = v; try { localStorage.setItem(SAKLA + 'Ses', JSON.stringify(v)); } catch (e) {  } if (ana) ana.gain.value = v ? 0.9 : 0; }
  };
})();

function MaceraOrtak(OC) {
const { KOK, ARA, B, S, P } = OC;
const DOKUN = !!OC.DOKUN;
let YER = { iller: [], ilceler: {} };
try { YER = JSON.parse(KOK.dataset.yer || '{}'); } catch (e) {  }

let kayit = null;
try { kayit = JSON.parse(localStorage.getItem(SAKLA) || 'null'); } catch (e) { kayit = null; }

const ilAdi = il => { const x = (YER.iller || []).find(i => i[0] === il); return x ? x[1] : ''; };

const yerEtiketi = (il, ilceAd) => (ilAdi(il) || 'Ada') + (ilceAd ? ' ' + ilceAd : '');

const ODA_KODU = false;

const etiket = (k, il, e) => {
  if (typeof e === 'string' && e) { let n = S.ilce === e ? 1 : 0; if (S.uzak) S.uzak.forEach(u => { if (u.ilce === e) n++; }); return n > 1 ? e + ' · ' + KAR[k].ad : e; }
  return ODA_KODU ? yerEtiketi(il, '') + ' · ' + KAR[k].ad : KAR[k].ad;
};

function bulguMetni(id) {
  const b = B.gorev.bulgular[id]; if (!b) return '';
  if (b.olcum) { const v = +S.ilerleme[id] || 0; return v ? 'Okuldaki musluk 10 saniyede ' + v + ' damla sayıyor.' : ''; }
  if (b.ekranDisi) { const v = +S.ilerleme[id] || 0; return v ? b.secenekler[v - 1] || '' : ''; }
  const r = rng(hash(S.oda + '|' + id));
  let a = b.a ? Math.floor(b.a[0] + r() * (b.a[1] - b.a[0] + 1)) : '';
  if (b.kat && a) a = Math.round(a / b.kat) * b.kat; 
  return b.metin.replace('{a}', a).replace('{L}', sayiEki(a));
}

function sayiEki(n) {
  n = Math.round(+n); if (!n || n < 0) return 'da';
  const bir = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'], on = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
  const son = n % 100 ? (n % 10 ? bir[n % 10] : on[Math.floor(n / 10) % 10]) : 'yüz';
  const sesli = 'aıoueiöü', geriSesli = 'aıou', sertSessiz = 'çfhkpsşt';
  const ses = [...son]; const sonSesli = ses.filter(c => sesli.includes(c)).pop() || 'a';
  const sonHarf = ses[ses.length - 1];
  const t = sertSessiz.includes(sonHarf) ? 't' : 'd';
  return t + (geriSesli.includes(sonSesli) ? 'a' : 'e');
}

const OKUL_IKON = '<svg viewBox="0 0 24 24"><path d="M3 10l9-5 9 5-9 5z" fill="#ffd23f" stroke="#8a6a00"/><path d="M7 12.5v4c2.5 2 7.5 2 10 0v-4" fill="none" stroke="#fff" stroke-width="1.8"/><path d="M20 10v5" stroke="#ffd23f" stroke-width="1.8"/></svg>';
const bulguRenk = b => { const x = B.gorev.bulgular[b]; return x.ekranDisi ? '#ffd23f' : DAL[dalNo(x.dal)].renk; };
const bulguIkon = b => { const x = B.gorev.bulgular[b]; return x.ekranDisi ? OKUL_IKON : IKON.alet[dalNo(x.dal)]; };
const bulguKisa = b => { const x = B.gorev.bulgular[b]; return x.ekranDisi ? x.baslik : DAL[dalNo(x.dal)].kisa; };

function turkBayragi(g, x, y, G) {
  
  window.TurkBayragi.ciz(g, x, y, G);
  g.strokeStyle = 'rgba(0,0,0,.08)'; g.lineWidth = 0.6; g.strokeRect(x, y, G / 30 + 1.5 * G, G);
}

const SALTER_SIRA = () => { const r = rng(hash(S.oda + '|salter')), l = [0, 1, 2]; for (let i = 2; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l.join() === '0,1,2' ? [2, 0, 1] : l;  };

const siraGorunur = () => DAL[S.alet].kod === 'fen' || S.bot.kol === 'prob';
function evSayilari() {
  const b = B.gorev.bulgular.b_sos, r = rng(hash(S.oda + '|b_sos')), a = Math.floor(b.a[0] + r() * (b.a[1] - b.a[0] + 1));
  const r2 = rng(hash(S.oda + '|ev'));
  return { a, ev: [0, 1, 2].map(() => { const k = 1 + Math.floor(r2() * 3); return { kis: k, yaz: k * a }; }) };
}
function kisiIkon(g, x, y, s, renk) { g.fillStyle = renk; g.beginPath(); g.arc(x, y - 7 * s, 3 * s, 0, 6.28); g.fill(); rr(g, x - 3.5 * s, y - 3.5 * s, 7 * s, 8 * s, 2.5 * s); g.fill(); }
function karIkon(g, x, y) { g.strokeStyle = '#5aa8e0'; g.lineWidth = 1.8; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; g.beginPath(); g.moveTo(x - Math.cos(a) * 7, y - Math.sin(a) * 7); g.lineTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7); g.stroke(); } }
function gunesIkon(g, x, y) { g.fillStyle = '#ffc233'; g.beginPath(); g.arc(x, y, 5, 0, 6.28); g.fill(); g.strokeStyle = '#ffc233'; g.lineWidth = 1.6; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7); g.lineTo(x + Math.cos(a) * 9.5, y + Math.sin(a) * 9.5); g.stroke(); } }

function adimTamam(a) {
  const t = a.tamam;
  if (t.bayrak) return !!S.ilerleme[t.bayrak];
  if (t.bayraklar) return t.bayraklar.filter(b => S.ilerleme[b]).length >= (t.gerek || t.bayraklar.length);
  return false;
}
function suankiAdim() { return B.gorev.adimlar.find(a => !adimTamam(a)) || null; }
function tutanlar(kol) {
  const l = [];
  if (P.kol === kol) l.push('ben');
  if (S.bot.kol === kol) l.push('bot');
  for (const u of S.uzak.values()) if (u.kol === kol && (u.b === B.id || u.b === B.id + '3b')) l.push(u.id); 
  return l;
}
const tutuluyor = (kol, benHaric) => tutanlar(kol).some(x => !(benHaric && x === 'ben'));

function kapiAcikMi(k) {
  if (k.tur !== 'ikili') return !!S.ilerleme[k.bayrak];
  if (S.ilerleme.kapi_ikili2) return true;
  if (S.ilerleme[k.bayrak] && (!ODA_KODU || S.tek)) return true; 
  return B.nokta.some(n => n.tur === 'kol' && n.kapi === k.id && tutuluyor(n.kol));
}

const YARDIM_BEKLE_SN = 60;
function tekGuncelle(yakin, adimId) {
  if (ODA_KODU) { S.tek = S.uyeSayisi <= 1; return S.tek; }
  
  if (S.uyeSayisi <= 1) { S.yardimBek = null; S.tek = true; return true; }
  if (!adimId) { S.yardimBek = null; S.tek = false; return false; }
  if (!S.yardimBek || S.yardimBek.id !== adimId) S.yardimBek = { id: adimId, t: S.t };
  S.tek = S.t - S.yardimBek.t >= YARDIM_BEKLE_SN;
  return S.tek;
}

function siradakiParca(a) { return a && a.parca && a.tamam.bayraklar ? a.tamam.bayraklar.find(x => a.parca[x] && !S.ilerleme[x]) || null : null; }

const adimRehber = a => {
  const p = siradakiParca(a);
  if (p) { const q = a.parca[p], alt = q.alt && q.alt.every(b => S.ilerleme[b]); const k = alt && q.rehberAlt ? q.rehberAlt : q.rehber; if (RV && RV.parca[k]) return k; }
  return (S.tek && a.rehberTek) || a.rehber;
};

function sonrakiKisa() {
  const a = suankiAdim(); if (!a) return 'Etap tamam! Defteriniz hazır.';
  const p = siradakiParca(a);
  if (p) { const q = a.parca[p], alt = q.alt && q.alt.every(b => S.ilerleme[b]); return 'Sıradaki: ' + (alt && q.kisaAlt ? q.kisaAlt : q.kisa) + '.'; }
  return 'Sıradaki: ' + (a.kisa || 'Pusulayı izleyin') + '.';
}

function npcMetni(n) {
  if (n.tur === 'gorev') return S.ilerleme[n.bayrak] ? 'Zarf sizde. ' + sonrakiKisa() : '';
  if (n.tur === 'bulgu') {
    if (!S.ilerleme.zarf) return 'Önce limandaki Postacı\'ya uğrayın.';
    if (n.gerek && !S.ilerleme[n.gerek]) return 'Ekran kapalı. Önce şalterlerle akım gelmeli.';
    if (S.ilerleme[n.bulgu]) return 'Bu bulgu defterinizde. ' + sonrakiKisa();
    return n.metin || '';
  }
  if (n.tur === 'sohbet') return (n.metin || '') + (S.ilerleme.zarf && suankiAdim() ? ' ' + sonrakiKisa() : '');
  return n.metin || '';
}

function yerelBayrak(b, d, sunucuIslemle) {
  if (S.ilerleme[b]) return;
  S.ilerleme[b] = d || 1;
  if (S.uyeSayisi > 1) S.ortakKat = true; 
  if (!sunucuIslemle && OC.esitleme()) OC.esitleme().ilerle(b, d);
  bayrakDegisti(b, true);
}
let zarfGosterildi = false, kartGosterildi = false;
function bayrakDegisti(b, benim) {
  hudGuncelle();
  if (b === 'zarf' && !benim) { const an = 'madMaceraZarf_' + S.oda; if (!localStorage.getItem(an)) setTimeout(zarfAc, 400); }
  if (b === 'kapi_suevi') { if (R) R.soyle('kapi_acildi', { oncelik: 2 }); }
  
  if (b === 'kapi_ikili') { OC.kutla('kapi_ikili'); if (benim && R && !S.tek) setTimeout(() => R.soyle('ikili_ic', { oncelik: 2 }), 1400); }
  if (b === 'kapi_ikili2') OC.kutla('kapi_ikili2');
  if (b === 'salter') OC.kutla('salter');
  if (/^not_/.test(b) && !benim) { const u = [...S.uzak.values()].find(x => 'k' + x.k === S.ilerleme[b]); toast((u ? KAR[u.k].ad : 'Ekibin') + ' bir ada notu buldu', 'bilgi'); Ses.cal('not'); }
  if (B.gorev.defter.includes(b) && !benim) { const u = [...S.uzak.values()].find(x => 'k' + x.k === S.ilerleme[b]); bulguGoster(b, u ? u.k : null, true); }
  const dm = document.querySelector('.ma-dis'); if (dm && S.ilerleme[dm.dataset.k]) { S.onay = 0; dm.kapat(); }
  const tamam = B.gorev.defter.every(x => S.ilerleme[x]) && Object.keys(B.gorev.secimler || {}).every(x => S.ilerleme[x]);
  if (tamam && !S.ilerleme[B.gorev.bitis.bayrak]) { S.ilerleme[B.gorev.bitis.bayrak] = 1; OC.esitleme() && OC.esitleme().ilerle(B.gorev.bitis.bayrak, 1); }
  if (tamam && !S.suru) { 
    S.suru = (OC.etapTamamEfekt && OC.etapTamamEfekt()) || 1;
    Ses.cal('basari');
  }
  if (tamam) setTimeout(etapKarti, 2600);
  adimKontrol();
}
function adimKontrol() {
  const a = suankiAdim(), id = a ? a.id : 'bitti';
  if (id === S.sonAdim) return;
  const ilk = S.sonAdim === '';
  S.sonAdim = id;
  if (ilk || !a || !R) return;
  if (a.id === 'gozlem') return; 
  if (a.id === 'ikili') return; 
  if (a.ekranDisi) { S.onay = 0; setTimeout(() => { R.soyle(a.rehber, { oncelik: 1 }); disGorevAc(); }, ortakTanim(a.ekranDisi).ekranDisi ? 4600 : 2600); return; }
  setTimeout(() => R.soyle(adimRehber(a), { oncelik: 1 }), a.id === 'salter' ? 3200 : 900);
}

const MOLA_MS = 25000;
function molaBasla(k) {
  S.mola = { k, o: S.onay };
  const m = document.querySelector('.ma-dis'); if (m) molaGoster(m, S.mola);
}
function molaIptal() {
  S.mola = null;
  const m = document.querySelector('.ma-dis'); if (m) { m.kapat(); setTimeout(disGorevAc, 340); }
}
function molaGoster(m, mo) {
  m.querySelector('.ma-modal-ic').innerHTML = '<div class="ma-mola">' +
    '<div class="ma-kum" aria-hidden="true">' + KUM_SVG + '</div><h2>Biraz mola</h2>' +
    '<p>Seçiminiz kaydedildi. Bir kez daha bakın, hazır olunca Tamam deyin.</p>' +
    '<div class="ma-mola-cubuk" aria-hidden="true"><i style="animation-duration:' + (MOLA_MS / 1000) + 's"></i></div>' +
    '<button type="button" class="ma-birincil ma-mola-tamam" disabled>Tamam</button></div>' +
    '<div class="ma-dis-dug"><button type="button" class="ma-ikincil ma-dis-sonra" data-kapat>Sonra yapacağız</button></div>';
  const b = m.querySelector('.ma-mola-tamam');
  setTimeout(() => { if (S.mola === mo && b.isConnected) b.disabled = false; }, MOLA_MS);
  b.addEventListener('click', () => {
    if (b.disabled || S.mola !== mo) return;
    S.mola = null; yerelBayrak(mo.k, mo.o); S.onay = 0; m.kapat();
  });
  m.querySelector('.ma-dis-sonra').addEventListener('click', () => toast('Olur, bu görev sonra da seni bekliyor.', 'bilgi'));
}
const KUM_SVG = '<svg viewBox="0 0 24 24"><path d="M6 3h12M6 21h12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9s10 4 10 9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9.5 17.5h5l-2.5-3z" fill="currentColor"/></svg>';

function digerAletler() { const s = new Set(); for (const u of S.uzak.values()) s.add(u.a); return s; }
function aletSecilebilir(d) { return d === S.alet || !digerAletler().has(d); }
function aletDegistir(hedef) {
  if (!OC.oyunda()) return;
  const dig = digerAletler();
  let d = hedef;
  if (d == null) { for (let i = 1; i <= 4; i++) { const c = (S.alet + i) % 4; if (!dig.has(c)) { d = c; break; } } }
  if (d == null || d === S.alet) { OC.balonBen('Diğer aletler ekip arkadaşlarında', { kim: 'ben', sure: 2.6 }); Ses.cal('yanlis'); return; }
  if (dig.has(d)) return;
  S.alet = d; Ses.cal('al'); OC.efekt('alet'); ogretimTamam('G');
  OC.balonBen(DAL[d].alet, { kim: 'ben', sure: 1.6, ikon: d });
  kaydet(); hudGuncelle();
}
function isaretGonder(n, pencerede) {
  if (!OC.oyunda() && !(pencerede && S.ekran === 'oyun')) return;
  const i = V.isaretler[n]; if (!i) return;
  OC.balonBen(i.ad + '!', { kim: 'ben', renk: i.renk, sure: 2.8 });
  Ses.cal('isaret'); OC.esitleme() && OC.esitleme().isaret(n);
}

function pencereTusu(kod) {
  if (/^Digit[1-4]$/.test(kod)) { isaretGonder(+kod.slice(5) - 1, true); return; }
  const b = document.querySelector('.ma-modal:not([hidden]) .ma-birincil:not([disabled])') || document.querySelector('.ma-modal:not([hidden]) [data-kapat]');
  if (!b || b.classList.contains('nabiz')) return;
  b.classList.add('nabiz'); Ses.cal('tik'); setTimeout(() => b.classList.remove('nabiz'), 1600);
}

function asnAdim(F, dt, r) {
  if (tutuluyor('cikrik')) return clamp(F + r.yukari * dt, 0, 1);
  const a = S.asn, e = OC.esitleme();
  if (a && a.h === 1 && e) return clamp(a.f + r.yukari * Math.min(3, Math.max(0, (e.sunucuSaat() - a.t) / 1000)), 0, 1);
  return clamp(F - r.asagi * dt, 0, 1);
}

const TASIMA_NOT = { anahtar: 'Anahtar sende, su evine götür.' };
const TASIMA_VARSAYILAN = 'Eşya sende, görev yerine götür.';
const TASIMA_EL = document.createElement('div');
TASIMA_EL.className = 'ma-tasima'; TASIMA_EL.hidden = true; TASIMA_EL.setAttribute('role', 'status');
KOK.appendChild(TASIMA_EL);
function tasimaCipi() {
  if (!P.tut) { TASIMA_EL.hidden = true; return; }
  const m = TASIMA_NOT[P.tut] || TASIMA_VARSAYILAN;
  if (TASIMA_EL.dataset.m !== m) { TASIMA_EL.dataset.m = m; TASIMA_EL.textContent = m; }
  TASIMA_EL.hidden = false;
}
function tasimaIpucu() {   
  OC.balonBen(TASIMA_NOT[P.tut] || TASIMA_VARSAYILAN, { kim: 'ben', sure: 3.2 });
  if (R) R.soyle('ogretim_tasi', { oncelik: 1 });
  Ses.cal('tik');
}
function veriGeldi(j) {
  const an = performance.now(); if (S.sonAlim) S.alimArasi = S.alimArasi ? S.alimArasi * 0.8 + (an - S.sonAlim) * 0.2 : an - S.sonAlim; S.sonAlim = an;
  const ilkVeri = !S.bagliIlk; 
  S.ben = j.ben; S.bagli = true;
  if (j.asn) S.asn = j.asn;   
  if (!ODA_KODU && typeof j.etiket === 'string') S.ilce = j.etiket; 
  
  const yeni = [];
  for (const b in j.il) if (!S.ilerleme[b]) { S.ilerleme[b] = j.il[b]; yeni.push(b); }
  
  for (const id in j.ns) {
    if ((S.yerelBekle[id] || 0) > S.t) continue;
    S.ns[id] = j.ns[id];
  }
  
  if (j.ns) for (const id in S.ns) if (!(id in j.ns) && !((S.yerelBekle[id] || 0) > S.t)) delete S.ns[id];
  for (const id in S.ns) if (!(id in j.ns) && !((S.yerelBekle[id] || 0) > S.t) && S.ns[id][0] && S.ns[id][0] !== j.ben) delete S.ns[id];
  if (P.tut && !((S.yerelBekle[P.tut] || 0) > S.t)) {
    const n = S.ns[P.tut];
    if (!n || n[0] !== j.ben) { const id = P.tut; P.tut = null; if (!n && OC.nesneGeriDon) OC.nesneGeriDon(id); }   
  }
  
  if (!P.tut) for (const id in S.ns) if (S.ns[id] && S.ns[id][0] === j.ben && !S.ns[id][3]) { P.tut = id; break; }
  for (const id in S.ns) if (S.ns[id][0] === 'ben') S.ns[id][0] = j.ben;
  
  const gorulen = new Set();
  j.uy.forEach(r => {
    const [id, k, il, ilce, b, p, a, kol, t, o, iz, ae] = r;
    if (id === j.ben) return;
    gorulen.add(id);
    let u = S.uzak.get(id);
    if (!u) { u = { id, anl: [], faz: 0 }; S.uzak.set(id, u); if (S.ekran === 'oyun' && S.bagliIlk) { toast(etiket(k, il, ilce) + ' adaya geldi', 'bilgi'); Ses.cal('gelen'); } }
    u.k = k; u.il = il; u.ilce = ilce; u.b = b; u.a = a; u.kol = kol; u.o = o || 0; u.ae = ae === 1;   
    const son = u.anl.length ? u.anl[u.anl.length - 1].t : 0;
    
    (iz && iz.length ? iz.map(q => j.hep ? [q[0] + t].concat(q.slice(1)) : q) : [[t].concat(p)]).forEach(q => { if (q[0] > son + 5) u.anl.push({ t: q[0], p: q.slice(1) }); });
    while (u.anl.length > 40) u.anl.shift();
    
    u.lag = (u.lag || []).concat(j.now - u.anl[u.anl.length - 1].t).slice(-6);
    const sk = p[0] + ',' + p[1] + ',' + kol + ',' + a; if (u.sk !== sk) { u.sk = sk; S.uzakHareket = (S.uzakHareket || 0) + 1; }
  });
  
  const hep = j.hep ? new Set(j.hep) : gorulen;
  for (const id of [...S.uzak.keys()]) if (!hep.has(id)) S.uzak.delete(id);
  S.uyeSayisi = j.hep ? j.hep.length : (j.uy.length || 1);
  disGorevTazele();
  S.bagliIlk = true;
  
  (j.ol || []).forEach(([kim, m]) => {
    const u = S.uzak.get(kim); if (!u || m.t !== 'isr') return;
    const i = V.isaretler[m.n]; if (!i) return;
    OC.isaretBalon(u, i, kim);
    Ses.cal('isaret');
    if (m.n === 0) { S.gelIsareti = { u, bitis: S.t + 5 }; }
  });
  if (ilkVeri) { S.sonAdim = ''; adimKontrol(); acilisSoyle(); }   
  else yeni.forEach(b => bayrakDegisti(b, false));
  hudGuncelle();
}

const IKON = {
  alet: [
    '<svg viewBox="0 0 24 24"><rect x="6" y="3" width="12" height="18" rx="3" fill="#ffd23f" stroke="#8a6a00"/><circle cx="12" cy="10" r="4" fill="#fffbe8"/><path d="M12 10l2.4-2.4" stroke="#d43c3c" stroke-width="1.6"/><rect x="9" y="16" width="6" height="2" fill="#3a3a3a"/></svg>',
    '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="13" rx="3" fill="#4c3fa8" stroke="#d9d0ff"/><path d="M9 9l-2.5 2.5L9 14M15 9l2.5 2.5L15 14" stroke="#9dffb0" stroke-width="1.7" fill="none"/><rect x="10.5" y="18" width="3" height="3" fill="#c9c3e8"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" fill="#fff6dc" stroke="#7a4b25" stroke-width="1.2"/><path d="M9 4v14M15 6v14" stroke="#c9b48a"/><path d="M5 14q3-6 6-3t6-4" stroke="#21b89c" stroke-width="1.6" fill="none"/><circle cx="17" cy="7" r="1.6" fill="#d64545"/></svg>',
    '<svg viewBox="0 0 24 24"><ellipse cx="9" cy="14" rx="6" ry="5" fill="none" stroke="#b5834a" stroke-width="2.6"/><path d="M12 13l8-8" stroke="#ff6f91" stroke-width="3.2" stroke-linecap="round"/><path d="M19.5 5.5l1.5-1.5" stroke="#ffe0b0" stroke-width="3"/></svg>'
  ],
  defter: '<svg viewBox="0 0 24 24"><rect x="5" y="3" width="15" height="18" rx="2" fill="#fff6dc" stroke="#7a4b25" stroke-width="1.4"/><path d="M5 3v18" stroke="#c0643a" stroke-width="3"/><path d="M9 8h8M9 11h8M9 14h6" stroke="#b9a37a"/></svg>',
  ses: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8q3 4 0 8M18.5 5.5q5 6.5 0 13" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>',
  sessiz: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  kisi: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5" fill="currentColor"/><path d="M2.5 19q1-6 6.5-6t6.5 6z" fill="currentColor"/><circle cx="17" cy="9" r="2.8" fill="currentColor" opacity=".7"/><path d="M14 19q.5-4.5 3-4.8 4 .2 4.5 4.8z" fill="currentColor" opacity=".7"/></svg>',
  menu: '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  sol: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  sag: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  yukari: '<svg viewBox="0 0 24 24"><path d="M5 15l7-7 7 7" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  asagi: '<svg viewBox="0 0 24 24"><path d="M5 9l7 7 7-7" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  kilit: '<svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 10V7a4 4 0 018 0v3" stroke="currentColor" stroke-width="2" fill="none"/></svg>'
};
ARA.innerHTML =
  '<div class="ma-hud" hidden>' +
    '<div class="ma-sol-ust"><div class="ma-ekip"><span class="ma-ekip-kod"></span><span class="ma-sayac">' + IKON.kisi + '<b><span class="ma-uzun">Adada şu an </span><i>1</i> kişi</b></span><span class="ma-sure" title="Bugünkü oyun süresi"><i>0</i> dk</span></div>' +
      '<div class="ma-ilerleme" aria-label="Gözlem defteri"></div></div>' +
    '<div class="ma-sag-ust">' +
      '<button type="button" class="ma-dug ma-alet-dug" title="Aleti değiştir (G)"><span class="ma-alet-ikon"></span><span class="ma-alet-ad"></span></button>' +
      '<button type="button" class="ma-dug ma-defter-dug" title="Gözlem defteri (F)">' + IKON.defter + '<span>Defter <b>0/4</b></span></button>' +
      '<button type="button" class="ma-dug ma-ses-dug" title="Ses"></button>' +
      '<button type="button" class="ma-dug ma-tam-dug" title="Tam ekran"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>' +
      '<button type="button" class="ma-dug ma-menu-dug" title="Menü">' + IKON.menu + '</button>' +
    '</div>' +
    '<div class="ma-isaretler" role="group" aria-label="Hazır işaretler">' + V.isaretler.map((i, n) => '<button type="button" data-isaret="' + n + '" style="--r:' + i.renk + '"><kbd>' + (n + 1) + '</kbd>' + esc(i.ad) + '</button>').join('') + '</div>' +
    '<div class="ma-menu" hidden><button type="button" data-m="tam">Tam ekran</button><button type="button" data-m="karakter">Karakter / ekip değiştir</button><button type="button" data-m="takildim">Takıldım (T)</button><button type="button" data-m="nasil">Nasıl oynanır?</button>' + ((function () { try { return !!localStorage.getItem('arsygt.kilit.v1'); } catch (e) { return false; } })() ? '<a class="ma-atolye-bag" href="duzenle/">Geliştirici Atölyesi</a>' : '') + '</div>' +
      '</div>' +
  '<div class="ma-dokun" hidden>' + (typeof OC.dokunHtml === 'function' ? OC.dokunHtml(IKON) : OC.dokunHtml || '') + '</div>' +
  '<div class="ma-toastlar" aria-live="polite"></div>' +
  '<div class="ma-bulgu" hidden></div>';
const $ = s => ARA.querySelector(s);
const HUD = $('.ma-hud'), DOK = $('.ma-dokun');

function toast(m, tur) {
  const el = document.createElement('div'); el.className = 'ma-toast ma-toast-' + (tur || 'bilgi'); el.textContent = m;
  $('.ma-toastlar').append(el); setTimeout(() => el.classList.add('git'), 3200); setTimeout(() => el.remove(), 3800);
}
function hudGuncelle() {
  if (S.ekran !== 'oyun') return;
  $('.ma-ekip-kod').textContent = ODA_KODU ? 'Ekip ' + S.oda : ''; $('.ma-ekip-kod').hidden = !ODA_KODU;
  $('.ma-sayac i').textContent = S.uyeSayisi;
  $('.ma-isaretler').style.display = S.uyeSayisi <= 1 ? 'none' : ''; 
  const def = B.gorev.defter, bulunan = def.filter(b => S.ilerleme[b]).length;
  $('.ma-defter-dug b').textContent = bulunan + '/' + def.length;
  $('.ma-ilerleme').innerHTML = def.map(b => '<span class="' + (S.ilerleme[b] ? 'dolu' : '') + '" style="--r:' + bulguRenk(b) + '" title="' + esc(bulguKisa(b)) + '">' + bulguIkon(b) + '</span>').join('');
  sureYaz();
  $('.ma-alet-ikon').innerHTML = IKON.alet[S.alet];
  $('.ma-alet-ad').textContent = DAL[S.alet].alet;
  $('.ma-alet-dug').style.setProperty('--r', DAL[S.alet].renk);
  $('.ma-ses-dug').innerHTML = Ses.acik() ? IKON.ses : IKON.sessiz;
  $('.ma-ses-dug').setAttribute('aria-label', Ses.acik() ? 'Sesi kapat' : 'Sesi aç');
}
function aletDugmeNabiz() { const b = $('.ma-alet-dug'); b.classList.remove('nabiz'); void b.offsetWidth; b.classList.add('nabiz'); }
$('.ma-alet-dug').addEventListener('click', () => aletDegistir());
$('.ma-defter-dug').addEventListener('click', () => defterAc());
$('.ma-ses-dug').addEventListener('click', () => { Ses.hazir(); Ses.ayarla(!Ses.acik()); if (R) { R.ayar.ses = Ses.acik(); try { localStorage.setItem('mad_rehber', JSON.stringify(R.ayar)); } catch (e) {  } if (!Ses.acik()) R.dur(); } hudGuncelle(); });
$('.ma-menu-dug').addEventListener('click', e => { e.stopPropagation(); $('.ma-menu').hidden = !$('.ma-menu').hidden; });
$('.ma-tam-dug').addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else if (KOK.requestFullscreen) KOK.requestFullscreen().catch(() => {}); });
document.addEventListener('click', e => { if (!e.target.closest('.ma-menu,.ma-menu-dug')) $('.ma-menu').hidden = true; });
$('.ma-menu').addEventListener('click', e => {
  const b = e.target.closest('[data-m]'); if (!b) return; $('.ma-menu').hidden = true;
  if (b.dataset.m === 'tam') { if (document.fullscreenElement) document.exitFullscreen(); else if (KOK.requestFullscreen) KOK.requestFullscreen().catch(() => {}); }
  if (b.dataset.m === 'karakter') { OC.esitleme() && OC.esitleme().dur(); S.ekran = 'giris'; HUD.hidden = true; DOK.hidden = true; girisAc(); }
  if (b.dataset.m === 'takildim') takildim();
  if (b.dataset.m === 'nasil') nasilAc();
});
ARA.querySelectorAll('[data-isaret]').forEach(b => b.addEventListener('click', () => isaretGonder(+b.dataset.isaret)));

function modal(sinif, html, opt) {
  opt = opt || {};
  const m = document.createElement('div'); m.className = 'ma-modal ' + sinif; m.innerHTML = '<div class="ma-modal-ic">' + html + '</div>';
  ARA.append(m);
  m.addEventListener('click', e => { const k = e.target.closest('[data-kapat]'); if (k || (e.target === m && opt.disKapat !== false)) { kapat(); } });
  function kapat() { if (m._kapandi) return; m._kapandi = true; m.classList.add('kapan'); setTimeout(() => m.remove(), 320); if (opt.kapandi) opt.kapandi(); }
  m.kapat = kapat;
  return m;
}

function beceriSpan(b) {
  const m = /^([A-ZÇĞİÖŞÜ]{1,4}\d(?:\.\d)?)\s+(.+)$/.exec(b);
  return m ? '<span title="Beceri kodu ' + esc(m[1]) + '">' + esc(m[2]) + '</span>' : '<span>' + esc(b) + '</span>';
}

function ayrintiBagla(kok) {
  kok.querySelectorAll('[data-ayrinti]').forEach(b => b.addEventListener('click', () => {
    const p = b.nextElementSibling; p.hidden = !p.hidden; b.setAttribute('aria-expanded', String(!p.hidden));
  }));
}

async function devamBaslat() {
  const cevrimdisi = kayit.oda === 'TEK';
  if (!cevrimdisi) {
    let j = null;
    
    try { j = await window.AdaEsitleme.olustur({ uc: KOK.dataset.uc, csrf: KOK.dataset.csrf, oda: kayit.oda, sfx: S.sfx }).giris('katil'); } catch (er) { j = null; }
    if (!j || !j.success) { try { j = await window.AdaEsitleme.olustur({ uc: KOK.dataset.uc, csrf: KOK.dataset.csrf, oda: '', sfx: S.sfx }).giris('oto'); } catch (er) { j = null; } }
    if (!j || !j.success) { toast('Ada bağlantısı kurulamadı. Biraz sonra yeniden dene.', 'uyari'); kapakAc(); return; }
    S.oda = j.oda;
  } else S.oda = kayit.oda;
  S.cevrimdisi = cevrimdisi; S.il = kayit.il; S.ilce = kayit.ilce || 0; S.k = kayit.k; S.alet = kayit.alet != null ? kayit.alet : KAR[kayit.k].dal;
  OC.konumYukle(kayit); oyunaGir(true);
}
function kapakAc() {
  S.ekran = 'kapak';
  const devam = kayit && kayit.oda && KAR[kayit.k];
  const kb = V.kapakBeceriSayisi || 3;
  const beceri = V.beceriler.slice(0, kb).map(beceriSpan).join('') + (V.beceriler.length > kb ? '<span class="ma-yertutucu">ve diğerleri</span>' : '');
  const m = modal('ma-kapak',
    '<h1 class="ma-baslik"><small>Macera</small>Adası</h1>' +
    '<p class="ma-alt">Etap 1 · ' + esc(B.ad) + '</p>' +
    '<div class="ma-bilesen">' + V.bilesenler.map(b => '<span>' + esc(b) + '</span>').join('') + '</div>' +
    '<div class="ma-beceri">' + beceri + '</div>' +
    '<div class="ma-kapak-dug">' +
      (devam ? '<button type="button" class="ma-birincil" data-git="devam">Devam et<small>' + esc(etiket(kayit.k, kayit.il, kayit.ilce)) + ' · Ekip ' + esc(kayit.oda) + '</small></button><button type="button" class="ma-ikincil" data-git="giris">Yeni giriş</button><button type="button" class="ma-ikincil ma-yeniden-dug" data-git="yeniden">Baştan başla</button>'
        : '<button type="button" class="ma-birincil" data-git="giris">Adaya gir</button>') +
    '</div>' +
    '<p class="ma-motto">İnsan için birlikte düşün, tasarla, üret.</p>', { disKapat: false });
  m.addEventListener('click', e => {
    const b = e.target.closest('[data-git]'); if (!b) return;
    Ses.hazir(); Ses.cal('tik');
    if (b.dataset.git === 'yeniden') { yenidenOnay(m); return; }
    m.kapat();
    if (b.dataset.git === 'devam') { devamBaslat(); }
    else girisAc();
  });
  if (R && !devam) setTimeout(() => { if (S.ekran === 'kapak') R.soyle('kapak', { oncelik: 1 }); }, 600); 
}

function yenidenOnay(kapak) {
  const m = modal('ma-yeniden', '<h2>Baştan başlansın mı?</h2>' +
    '<p>Adadaki ilerlemeniz silinir: defteriniz, bulgularınız ve açtığınız kapılar. Başlangıç limandan olur.</p>' +
    '<div class="ma-kart-dug"><button type="button" class="ma-ikincil" data-vazgec>Vazgeç</button><button type="button" class="ma-birincil" data-tamam>Evet, sıfırdan başla</button></div>', { disKapat: false });
  m.addEventListener('click', async e => {
    if (e.target.closest('[data-vazgec]')) { m.kapat(); return; }
    const b = e.target.closest('[data-tamam]'); if (!b || b.disabled || !kayit) return;
    b.disabled = true;
    let j;
    try { j = await window.AdaEsitleme.olustur({ uc: KOK.dataset.uc, csrf: KOK.dataset.csrf, oda: kayit.oda, sfx: S.sfx }).sifirla(); }
    catch (er) { j = { success: false }; }
    if (!j.success) { b.disabled = false; toast('Sıfırlanamadı. Biraz sonra yeniden dene.', 'uyari'); return; }
    try { localStorage.removeItem(SAKLA); localStorage.removeItem('madMaceraZarf_' + kayit.oda); } catch (er) {  }
    kayit = null; m.kapat(); if (kapak) kapak.kapat();
    toast('Ada sıfırlandı. Limandan başlıyorsun.', 'bilgi');
    setTimeout(kapakAc, 340);
  });
}

function kodBicim(k) { return k ? k.slice(0, 4) + ' ' + k.slice(4) : ''; }
function kodTemizle(k) { return String(k || '').toLocaleUpperCase('en').replace(/[^A-HJKMNP-Z2-9]/g, '').slice(0, 8); }
function girisAc() {
  S.ekran = 'giris';
  const k0 = kayit || {};
  const il0 = k0.il || 0;
  const m = modal('ma-giris',
    '<h2>Adaya giriş</h2>' +
    '<p class="ma-not">Adada adın görünmez; yalnız karakter adın görünür.</p>' +
    '<div class="ma-karakterler ma-kilitli" role="radiogroup" aria-label="Karakter seç"></div>' +
    '<p class="ma-hata" hidden></p>' +
    '<button type="button" class="ma-birincil ma-cik" disabled>Adaya çık</button>', { disKapat: false });
  const inp = m.querySelector('[name=oda]'), ilS = m.querySelector('[name=il]'), kl = m.querySelector('.ma-karakterler'), hata = m.querySelector('.ma-hata');
  let secili = k0.k != null ? k0.k : -1, alinmis = new Set(), oda = '', bakZ = 0, benEtiket = '';
  const hataGoster = h => { hata.textContent = h; hata.hidden = !h; if (h) Ses.cal('yanlis'); };
  function kartlar() {
    kl.innerHTML = KAR.map((k, i) => '<button type="button" role="radio" aria-checked="' + (i === secili) + '" class="ma-kar' + (k.ozel ? ' ozel' : '') + (i === secili ? ' secili' : '') + (alinmis.has(i) ? ' alinmis' : '') + '" data-k="' + i + '" style="--r:' + DAL[k.dal].renk + '"' + (alinmis.has(i) ? ' disabled' : '') + '>' +
      '<canvas width="120" height="132"></canvas><b>' + esc(k.ad) + '</b><span class="ma-kar-dal">' + IKON.alet[k.dal] + esc(DAL[k.dal].kisa) + '</span>' + (alinmis.has(i) ? '<em>Ekipte</em>' : '') + '</button>').join('');
    kl.querySelectorAll('canvas').forEach((cv, i) => OC.karakterOnizle(cv, i));
  }
  
  function alinmisGuncelle(j) {
    alinmis = new Set((j.uy || []).filter(u => !u[0].endsWith('_' + S.sfx) && !u[0].startsWith(KOK.dataset.kimlik + '_')).map(u => u[1]));
    if (alinmis.has(secili)) secili = -1; kartlar();
  }
  const istemci = () => window.AdaEsitleme.olustur({ uc: KOK.dataset.uc, csrf: KOK.dataset.csrf, oda, sfx: S.sfx });
  async function odaIstek(is) {
    const kur = m.querySelector('.ma-oda-kur') || {}, kat = m.querySelector('.ma-oda-katil') || {};
    const kod = is === 'katil' ? kodTemizle(inp.value) : '';
    if (is === 'katil' && kod.length !== 8) { hataGoster('Kod 8 harf ve rakamdan oluşur.'); return; }
    kur.disabled = kat.disabled = true; hataGoster('');
    let j;
    try { j = await window.AdaEsitleme.olustur({ uc: KOK.dataset.uc, csrf: KOK.dataset.csrf, oda: kod, sfx: S.sfx }).giris(is); }
    catch (er) { j = { success: false, message: 'Bağlantı kurulamadı. Biraz sonra yeniden dene.' }; }
    kur.disabled = kat.disabled = false;
    if (!j.success) {
      hataGoster(j.message || 'Bağlantı sorunu.');
      if (!ODA_KODU) {
        
        if (!m.querySelector('.ma-tek-dug')) {
          const tb = document.createElement('button'); tb.type = 'button'; tb.className = 'ma-ikincil ma-tek-dug'; tb.textContent = 'Tek başına oyna';
          tb.addEventListener('click', () => { S.cevrimdisi = true; oda = 'TEK'; benEtiket = ''; m.querySelectorAll('.ma-kilitli').forEach(x => x.classList.remove('ma-kilitli')); m.querySelector('.ma-cik').disabled = false; hataGoster(''); tb.remove(); });
          hata.after(tb);
        }
        setTimeout(() => { if (document.body.contains(m) && !oda) odaIstek('oto'); }, 4000);
      }
      return;
    }
    S.cevrimdisi = false; const tb0 = m.querySelector('.ma-tek-dug'); if (tb0) tb0.remove();
    oda = j.oda; benEtiket = j.etiket || '';
    if (ODA_KODU) {
      m.querySelector('.ma-oda-sec').hidden = true;
      const t = m.querySelector('.ma-oda-tamam'); t.hidden = false; t.querySelector('.ma-oda-goster').textContent = kodBicim(oda);
    }
    m.querySelectorAll('.ma-kilitli').forEach(x => x.classList.remove('ma-kilitli'));
    m.querySelector('.ma-cik').disabled = false;
    Ses.hazir(); Ses.cal('al');
    alinmisGuncelle(j);
    
    clearInterval(bakZ);
    bakZ = setInterval(async () => {
      if (!document.body.contains(m)) { clearInterval(bakZ); return; }
      try { const b = await istemci().bak(); if (b.success) alinmisGuncelle(b); } catch (er) {  }
    }, 4000);
  }
  kartlar();
  kl.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b || b.disabled) return; secili = +b.dataset.k; Ses.hazir(); Ses.cal('tik'); kartlar(); });
  if (ODA_KODU) {
    inp.addEventListener('input', () => { const k = kodTemizle(inp.value); const v = kodBicim(k); if (inp.value !== v) inp.value = v; });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); odaIstek('katil'); } });
    m.querySelector('.ma-oda-kur').addEventListener('click', () => odaIstek('kur'));
    m.querySelector('.ma-oda-katil').addEventListener('click', () => odaIstek('katil'));
    
    if (kodTemizle(k0.oda).length === 8) odaIstek('katil');
  } else odaIstek('oto'); 
  m.querySelector('.ma-cik').addEventListener('click', () => {
    const il = ilS ? +ilS.value : 0;
    const h = !oda ? (ODA_KODU ? 'Önce oda kur ya da arkadaşının koduyla katıl.' : 'Ada hazırlanıyor, bir saniye…') : ODA_KODU && !il ? 'İlini seç.' : secili < 0 ? 'Bir karakter seç.' : '';
    if (h) { hataGoster(h); return; }
    clearInterval(bakZ);
    S.oda = oda; S.il = il; S.ilce = ODA_KODU ? 0 : benEtiket; S.k = secili; S.alet = KAR[secili].dal;
    if (!kayit || kayit.oda !== oda) OC.konumSifirla();
    Ses.hazir(); Ses.cal('basari');
    m.kapat(); oyunaGir();
  });
  if (R) setTimeout(() => { if (S.ekran === 'giris') R.soyle(ODA_KODU ? 'giris_kodlu' : 'giris', { oncelik: 1 }); }, 300); 
}

let takildimT = -99;

const OGRETIM_ANAHTAR = 'madOgretim';
let ogretimGecmis = null, ogretimSon = -99, ogretimZaman = 0;
const OGRETIM_EL = document.createElement('div');
OGRETIM_EL.className = 'ma-ogretim'; OGRETIM_EL.hidden = true; OGRETIM_EL.setAttribute('role', 'status');
KOK.appendChild(OGRETIM_EL);
function ogretimOku() {
  if (ogretimGecmis) return ogretimGecmis;
  try { ogretimGecmis = JSON.parse(localStorage.getItem(OGRETIM_ANAHTAR) || '{}') || {}; } catch (e) { ogretimGecmis = {}; }
  return ogretimGecmis;
}
function ogretimYaz(an, n) {
  ogretimOku()[an] = n;
  try { localStorage.setItem(OGRETIM_ANAHTAR, JSON.stringify(ogretimGecmis)); } catch (e) {  }
}

const ogretimGosterim = {};
function ogretimTamam(an) {
  const n = ogretimOku()[an] || 0;
  ogretimYaz(an, n + 1);
  if (OGRETIM_EL.dataset.an === an && !OGRETIM_EL.hidden) { OGRETIM_EL.hidden = true; clearTimeout(OGRETIM_EL._z); }
}

let ogretimGirisSn = -99;
let ogretimKuyruk = [];
const ogretimBos = () => OGRETIM_EL.hidden && !(R && document.querySelector('.rh-balon:not([hidden])'));
function ilkKezOgret(an, o) {
  o = o || {};
  const sn = performance.now() / 1000;
  if (an === 'X') return false;
  
  const gecmis = ogretimOku();
  if (an === 'X' && !(gecmis.E || gecmis.G)) { if (!ogretimKuyruk.some(q => q.an === an)) ogretimKuyruk.push({ an, o }); return false; }
  if (!o.takildi && (sn - ogretimGirisSn < 8 || !ogretimBos())) { if (!ogretimKuyruk.some(q => q.an === an)) ogretimKuyruk.push({ an, o }); return false; }
  if (o.takildi) { if (ogretimOku()[an + '!'] >= 3 || sn - ogretimZaman < 12) return false; }
  else if ((ogretimOku()[an] || 0) >= (o.kez || 2) || (ogretimGosterim[an] || 0) >= (o.bir ? 1 : 3)) return false;   
  if (OGRETIM_EL.hidden === false || sn - ogretimSon < 1.5) return false;   
  if (o.takildi) ogretimYaz(an + '!', (ogretimOku()[an + '!'] || 0) + 1); else ogretimGosterim[an] = (ogretimGosterim[an] || 0) + 1;
  OGRETIM_EL.dataset.an = an;
  ogretimSon = sn; ogretimZaman = sn;
  const tus = DOKUN ? (o.dokun || 'Düğmeye dokun') : (o.tus ? '<kbd>' + esc(o.tus) + '</kbd>' : '');
  OGRETIM_EL.innerHTML = tus + '<span>' + esc(o.metin || '') + '</span>';
  OGRETIM_EL.hidden = false;
  clearTimeout(OGRETIM_EL._z); OGRETIM_EL._z = setTimeout(() => { OGRETIM_EL.hidden = true; }, (o.sure || 7) * 1000);
  if (o.vurgu) { const el = document.querySelector(o.vurgu); if (el) { el.classList.add('ma-vurgu'); setTimeout(() => el.classList.remove('ma-vurgu'), (o.sure || 7) * 1000); } }
  if (o.rehber && R) R.soyle(o.rehber, { oncelik: 1 });
  return true;
}
setInterval(() => {
  if (!ogretimKuyruk.length || S.ekran !== 'oyun') return;
  const sn = performance.now() / 1000;
  if (sn - ogretimGirisSn < 8 || !ogretimBos() || sn - ogretimSon < 1.5) return;   
  const q = ogretimKuyruk.shift(); ilkKezOgret(q.an, q.o);
}, 1000);
function takildim() {
  if (S.ekran !== 'oyun' || !OC.kurtar) return;
  ogretimTamam('takildim');
  const ikinci = S.t - takildimT < 15; takildimT = S.t;
  const m = OC.kurtar(ikinci); Ses.cal('tik'); toast(typeof m === 'string' ? m : ikinci ? 'Başlangıç noktasına aldım.' : 'Sağlam yere aldım.', 'bilgi');   
}

function acilisSoyle() {
  if (!S.acilisBekle || S.ekran !== 'oyun') return;
  S.acilisBekle = false;
  S.sonAdim = ''; adimKontrol();   
  if (!R) return;
  if (!Object.keys(S.ilerleme).length) {   
    const a = suankiAdim();
    if (a && a.id === 'zarf') R.soyle(DOKUN ? 'ilk_dokun' : 'ilk', { oncelik: 2 });
    else if (a) R.soyle(adimRehber(a), { oncelik: 2 });
    return;
  }
  R.balon('Hoş geldin! ' + sonrakiKisa(), 7000);   
}
function oyunaGir(devam) {
  S.ekran = 'oyun'; S.girisT = S.t; S.ilerleme = {}; S.ns = {}; S.sonAdim = ''; S.bagliIlk = false; zarfGosterildi = false; kartGosterildi = false;
  S.acilisBekle = true;
  ogretimGirisSn = performance.now() / 1000; ogretimKuyruk = [];
  S.izBasladi = false; S.salterSira = []; S.kutlananlar = {}; S.cikrikSoylendi = false; S.suru = null;
  P.tut = null; P.kol = null;
  OC.oyunaGirOnce();
  kaydet();
  HUD.hidden = false; DOK.hidden = !DOKUN;
  KOK.classList.toggle('ma-dokunmatik', DOKUN);
  hudGuncelle();
  OC.oyunaGirSonra(); 
  S.girisT = S.t;
  
  if (R) R.dur();
  
  setTimeout(acilisSoyle, 1500);
}
function kaydet() {
  try { localStorage.setItem(SAKLA, JSON.stringify({ oda: S.oda, il: S.il, ilce: S.ilce, k: S.k, alet: S.alet, x: Math.round(OC.konum().x), y: Math.round(OC.konum().y) })); kayit = JSON.parse(localStorage.getItem(SAKLA)); } catch (e) {  }
}

setInterval(() => { if (S.ekran === 'oyun' && !document.hidden) kaydet(); }, 2000);
addEventListener('pagehide', () => { if (S.ekran === 'oyun') kaydet(); });

function zarfAc() {
  if (zarfGosterildi) return; zarfGosterildi = true;
  try { localStorage.setItem('madMaceraZarf_' + S.oda, '1'); } catch (e) {  }
  Ses.cal('zarf');
  if (R) R.soyle('zarf_geldi', { oncelik: 2 });
  const m = modal('ma-zarf',
    '<div class="ma-zarf-sahne">' +
      '<div class="ma-zarf-govde"><div class="ma-zarf-arka"></div>' +
        '<div class="ma-mektup"><div class="ma-mektup-kim">Kimden: ' + esc(B.gorev.zarfKimden) + '</div>' +
          '<span class="ma-etiket">Köyden haber</span>' +
          '<p class="ma-sorun">' + esc(B.gorev.sorun) + '</p>' +
          '<div class="ma-mektup-alt"><span>Etap 1 · Keşif</span><span>Bulgu toplayın, sorunu siz bulun</span></div></div>' +
        '<div class="ma-zarf-on"></div><div class="ma-zarf-kapak"></div><div class="ma-muhur">H</div>' +
      '</div>' +
    '</div>' +
    '<button type="button" class="ma-birincil ma-zarf-dug" data-kapat>Yola çık</button>', {
    disKapat: false,
    kapandi: () => { if (R) setTimeout(() => R.soyle('adim_gozlem', { oncelik: 2 }), 300); hudGuncelle(); }
  });
  requestAnimationFrame(() => setTimeout(() => m.classList.add('acik'), 900));
}

function bulguGoster(b, k, baskasi) {
  const bg = B.gorev.bulgular[b];
  const el = $('.ma-bulgu');
  el.innerHTML = '<div class="ma-bulgu-kart" style="--r:' + bulguRenk(b) + '"><div class="ma-bulgu-ust">' + bulguIkon(b) + '<span>Bulgu · ' + esc(bulguKisa(b)) + '</span><em>' + esc(bg.kaynak) + '</em></div>' +
    '<p>' + esc(bulguMetni(b)) + '</p><div class="ma-bulgu-alt">' + (bg.ekranDisi ? (bg.olcum ? 'Ekip saydı' : 'Ekip birlikte seçti') : k != null ? esc(KAR[k].ad) + ' buldu' : 'Ekibin buldu') + ' · deftere yazıldı</div></div>';
  el.hidden = false; el.classList.remove('uc'); void el.offsetWidth; el.classList.add('gir');
  Ses.cal('bulgu');
  clearTimeout(el._t); clearTimeout(el._t2);
  el._t = setTimeout(() => { el.classList.add('uc'); }, 3600);
  el._t2 = setTimeout(() => { el.hidden = true; el.classList.remove('gir', 'uc'); const db = $('.ma-defter-dug'); db.classList.remove('nabiz'); void db.offsetWidth; db.classList.add('nabiz'); }, 4300);
  hudGuncelle();
  if (R && !baskasi) {
    const say = B.gorev.defter.filter(x => S.ilerleme[x]).length;
    if (say < 3 && !(suankiAdim() && suankiAdim().id !== 'gozlem')) R.soyle('bulgu_iyi', { oncelik: 1 });
  }
}

function notGoster(n, k) {
  const el = $('.ma-bulgu');
  el.innerHTML = '<div class="ma-bulgu-kart ma-not-kart" style="--r:#e59a22"><div class="ma-bulgu-ust"><span class="ma-not-ikon"></span><span>Ada notu</span></div>' +
    '<p>' + esc(n.metin) + '</p><div class="ma-bulgu-alt">' + (k != null ? esc(KAR[k].ad) + ' buldu · ' : '') + 'deftere yazıldı</div></div>';
  el.hidden = false; el.classList.remove('uc'); void el.offsetWidth; el.classList.add('gir');
  clearTimeout(el._t); clearTimeout(el._t2);
  el._t = setTimeout(() => { el.classList.add('uc'); }, 4200);
  el._t2 = setTimeout(() => { el.hidden = true; el.classList.remove('gir', 'uc'); const db = $('.ma-defter-dug'); db.classList.remove('nabiz'); void db.offsetWidth; db.classList.add('nabiz'); }, 4900);
}

let mini = null;
const sec3 = (dogru, fn) => { const l = [dogru - 1, dogru, dogru + 1].filter(x => x > 0); while (l.length < 3) l.push(l[l.length - 1] + 1); const r = rng(hash(S.oda + '|sec' + dogru)); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l.map(fn); };
function bulguDeger(id) { const b = B.gorev.bulgular[id], r = rng(hash(S.oda + '|' + id)); let a = Math.floor(b.a[0] + r() * (b.a[1] - b.a[0] + 1)); if (b.kat) a = Math.round(a / b.kat) * b.kat; return a; }
function miniAc(tur, n) {
  if (S.ekran !== 'oyun' || document.querySelector('.ma-modal')) return;
  const tanim = MINI[tur]; if (!tanim) return;
  const d = DAL[dalNo(B.gorev.bulgular[n.bulgu].dal)];
  const m = modal('ma-mini ma-mini-' + tur,
    '<div class="ma-mini-ust" style="--r:' + d.renk + '">' + IKON.alet[dalNo(d.kod)] + '<b>' + esc(tanim.baslik) + '</b><span>' + esc(d.alet) + '</span></div>' +
    '<div class="ma-mini-sahne">' + (tanim.tuval ? '<canvas class="ma-mini-tuval" width="640" height="300"></canvas>' : '') + '<div class="ma-mini-ic"></div></div>' +
    '<p class="ma-mini-yon"></p><div class="ma-mini-dug"></div>' +
    '<button type="button" class="ma-ikincil ma-mini-sonra" data-kapat>Sonra</button>', { disKapat: false , kapandi: () => { if (mini && mini.m === m) mini = null; } });
  mini = { tur, n, m, t: 0, cv: m.querySelector('canvas'), yon: m.querySelector('.ma-mini-yon'), dug: m.querySelector('.ma-mini-dug'), ic: m.querySelector('.ma-mini-ic') };
  mini.yaz = (metin, tur2) => { mini.yon.textContent = metin; mini.yon.className = 'ma-mini-yon' + (tur2 ? ' ' + tur2 : ''); };
  mini.dugme = (l) => { mini.dug.innerHTML = l.map((x, i) => '<button type="button" class="' + (x.ana ? 'ma-birincil' : 'ma-mini-sec') + '" data-i="' + i + '">' + esc(x.ad) + '</button>').join(''); mini.dug.querySelectorAll('[data-i]').forEach(b => b.addEventListener('click', () => { Ses.hazir(); l[+b.dataset.i].fn(b); })); };
  mini.bitir = () => {
    mini.bitti = true; Ses.cal('olcTamam'); mini.m.classList.add('ma-mini-tamam');
    const nn = mini.n, mm = mini.m;
    setTimeout(() => { mm.kapat(); yerelBayrak(nn.bulgu, 'k' + S.k); bulguGoster(nn.bulgu, S.k); OC.efekt('bulgu', nn); }, 900);
  };
  mini.yanlis = (metin) => { Ses.cal('yanlis'); mini.yaz(metin, 'tekrar'); mini.m.querySelector('.ma-modal-ic').classList.remove('ma-salla'); void mini.m.offsetWidth; mini.m.querySelector('.ma-modal-ic').classList.add('ma-salla'); };
  tanim.kur(mini);
  if (R && tanim.rehber) R.soyle(tanim.rehber, { oncelik: 2 });
}
function miniTik(dt) {
  if (!mini || !mini.m.isConnected) return;
  mini.t += dt;
  const tanim = MINI[mini.tur];
  if (tanim.tik) tanim.tik(mini, dt);
  if (mini.cv) { const g = mini.cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 640, 300); tanim.ciz(mini, g); }
}
function saatYaz(h) { return Math.floor(h) + '.00'; }
const MINI = {
  
  depo: {
    baslik: 'Su deposu', tuval: true, rehber: 'olcum_depo',
    kur(m) {
      m.a = bulguDeger('b_fen'); m.saat = 7; m.faz = 'izle';
      m.yaz('Su bitince Dur\'a bas.');
      m.dugme([{ ad: 'Dur', ana: true, fn: () => MINI.depo.dur(m) }]);
      m.tus = kod => { if ((kod === 'Space' || kod === 'Enter') && m.faz === 'izle') MINI.depo.dur(m); };
    },
    seviye(m) { return m.saat < 9 ? 1 : clamp(1 - (m.saat - 9) / (m.a - 9), 0, 1); },
    dur(m) {
      if (m.faz !== 'izle') return;
      Ses.cal('dur');
      if (MINI.depo.seviye(m) > 0.07) { m.yanlis('Depoda hâlâ su var. İzlemeye devam!'); return; }
      if (m.saat > m.a + 0.75) { m.yanlis('Su biraz önce bitti. Baştan izleyelim.'); m.saat = 7; return; }
      m.faz = 'oku'; m.saat = Math.round(m.saat * 4) / 4; m.saatDur = m.saat; 
      m.yaz('Saat kaç? Akrebe bak.');
      m.dugme(sec3(m.a, h => ({ ad: saatYaz(h), fn: (b) => { if (h === m.a || h === Math.floor(m.saatDur)) { b.classList.add('dogru'); m.yaz('Depo saat ' + saatYaz(h) + ' civarı boşalıyor.', 'iyi'); m.faz = 'tamam'; m.bitir(); } else m.yanlis('Akrebe bir daha bak.'); } })));
    },
    tik(m, dt) { if (m.faz !== 'izle') return; const once = m.saat; m.saat += dt * 0.85; if (Math.floor(m.saat) !== Math.floor(once)) Ses.cal('tikTak'); if (m.saat >= 22) m.saat = 7; },
    ciz(m, g) {
      const sev = MINI.depo.seviye(m);
      
      g.fillStyle = '#e9f1f7'; rr(g, 70, 40, 150, 220, 18); g.fill(); g.strokeStyle = '#4f6f8a'; g.lineWidth = 4; g.stroke();
      g.save(); rr(g, 72, 42, 146, 216, 16); g.clip();
      const sy = 42 + 216 * (1 - sev); g.fillStyle = lin(g, 0, sy, 0, 258, ['#6fc3f0', '#2f8fd0']); g.fillRect(72, sy, 146, 258 - sy);
      g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.beginPath(); for (let x = 72; x <= 218; x += 8) g.lineTo(x, sy + Math.sin(x * 0.12 + m.t * 4) * 2); g.stroke(); g.restore();
      g.strokeStyle = '#d64545'; g.lineWidth = 2; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(60, 252); g.lineTo(230, 252); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#4f6f8a'; g.font = '800 15px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('BOŞ', 145, 282);
      
      if (sev > 0 && m.saat >= 9 && m.faz === 'izle') for (let k = 0; k < 2; k++) { const f = (m.t * 1.6 + k / 2) % 1; g.fillStyle = 'rgba(80,170,230,' + (1 - f) + ')'; g.beginPath(); g.ellipse(232 + f * 22, 250 + f * 30, 3, 4, 0, 0, 6.28); g.fill(); }
      
      const cx = 450, cy = 150, R0 = 110;
      g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(cx, cy, R0, 0, 6.28); g.fill(); g.strokeStyle = '#3d4450'; g.lineWidth = 5; g.stroke();
      g.fillStyle = '#2b2112'; g.font = '800 20px system-ui, sans-serif'; g.textBaseline = 'middle';
      for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6 - Math.PI / 2; g.fillText(String(i), cx + Math.cos(a) * 86, cy + Math.sin(a) * 86 + 1); }
      const h = m.saat % 12, dk = m.saat % 1;
      const ah = h * Math.PI / 6 - Math.PI / 2, am = dk * Math.PI * 2 - Math.PI / 2;
      g.lineCap = 'round'; g.strokeStyle = '#2b2112'; g.lineWidth = 9; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(ah) * 52, cy + Math.sin(ah) * 52); g.stroke();
      g.strokeStyle = '#d64545'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(am) * 82, cy + Math.sin(am) * 82); g.stroke(); g.lineCap = 'butt';
      g.fillStyle = '#2b2112'; g.beginPath(); g.arc(cx, cy, 7, 0, 6.28); g.fill();
      
      if (m.saat < 18.5) gunesIkon(g, cx + 128, 46); else { g.fillStyle = '#9fb3d6'; g.beginPath(); g.arc(cx + 128, 46, 9, 0, 6.28); g.fill(); g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(cx + 132, 43, 8, 0, 6.28); g.fill(); }
      g.fillStyle = '#6b5a43'; g.font = '700 13px system-ui, sans-serif'; g.fillText(m.saat < 12 ? 'sabah' : 'öğleden sonra', cx + 128, 70);
    }
  },
  
  damla: {
    baslik: 'Çatı tankı', tuval: true, rehber: 'olcum_damla',
    kur(m) { m.c = bulguDeger('b_san') / 6; MINI.damla.hazir(m); m.tus = kod => { if (kod === 'Space' || kod === 'Enter') { if (m.faz === 'say') MINI.damla.vur(m); else if (m.faz === 'hazir') MINI.damla.basla(m); } }; },
    hazir(m) { m.faz = 'hazir'; m.N = 0; m.yaz('10 saniye boyunca her damlada dokun.'); m.dugme([{ ad: 'Başla', ana: true, fn: () => MINI.damla.basla(m) }]); },
    basla(m) {
      m.faz = 'say'; m.t0 = m.t; m.N = 0;
      const r = rng(hash(S.oda + '|damla|' + Math.floor(m.t * 10))), ara = 9.2 / m.c;
      m.zaman = Array.from({ length: m.c }, (_, i) => 0.5 + i * ara + (r() - 0.5) * ara * 0.3);
      m.yaz('Her damlada dokun!');
      m.dugme([{ ad: 'Damla!', ana: true, fn: () => MINI.damla.vur(m) }]);
    },
    vur(m) { if (m.faz !== 'say') return; m.N++; Ses.cal('say'); },
    tik(m) {
      if (m.faz !== 'say') return;
      const s = m.t - m.t0;
      m.zaman.forEach((z, i) => { if (s >= z && !(m.calan || {})[i]) { m.calan = m.calan || {}; m.calan[i] = 1; Ses.cal('damla'); } });
      if (s >= 10) {
        m.faz = 'sonuc'; m.calan = {};
        const tol = m.c > 10 ? 2 : 1;
        if (Math.abs(m.N - m.c) > tol) { m.yanlis(m.N < m.c ? 'Birkaç damla kaçtı. Bir daha sayalım!' : 'Fazladan dokundun. Bir daha sayalım!'); m.dugme([{ ad: 'Yeniden', ana: true, fn: () => MINI.damla.basla(m) }]); return; }
        m.faz = 'soru'; m.yaz(m.N + ' damla saydın. Bir dakikada kaç damla?');
        const sec = [m.N * 6, m.N * 10, m.N + 6], r = rng(hash(S.oda + 'dk')); for (let i = 2; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [sec[i], sec[j]] = [sec[j], sec[i]]; }
        m.dugme(sec.map(v => ({ ad: String(v), fn: (b) => { if (v === m.N * 6) { b.classList.add('dogru'); m.yaz('Dakikada yaklaşık ' + v + ' damla.', 'iyi'); m.bitir(); } else m.yanlis('1 dakika = 6 kere 10 saniye.'); } })));
      }
    },
    ciz(m, g) {
      
      g.fillStyle = '#9fb6c6'; g.fillRect(40, 50, 380, 26); g.fillStyle = '#7f97a9'; g.fillRect(40, 70, 380, 6);
      g.fillStyle = '#c9a26b'; rr(g, 300, 42, 40, 42, 6); g.fill();
      g.fillStyle = '#9fb6c6'; g.fillRect(310, 84, 20, 22);
      
      g.fillStyle = '#6b7078'; g.beginPath(); g.moveTo(270, 230); g.lineTo(370, 230); g.lineTo(358, 290); g.lineTo(282, 290); g.closePath(); g.fill();
      g.fillStyle = '#5aa8e0'; g.fillRect(278, 268, 84, 18);
      
      const s = m.faz === 'say' ? m.t - m.t0 : -1;
      if (s >= 0) m.zaman.forEach(z => { const f = (s - (z - 0.55)) / 0.55; if (f >= 0 && f <= 1) { g.fillStyle = '#4fa8e8'; g.beginPath(); g.ellipse(320, 108 + f * 150, 6, 9, 0, 0, 6.28); g.fill(); } if (f > 1 && f < 1.4) { g.strokeStyle = 'rgba(79,168,232,' + (1.4 - f) * 2 + ')'; g.lineWidth = 2; g.beginPath(); g.ellipse(320, 268, (f - 1) * 60, (f - 1) * 14, 0, 0, 6.28); g.stroke(); } });
      else { const f = (m.t * 0.7) % 1; g.fillStyle = 'rgba(79,168,232,.6)'; g.beginPath(); g.ellipse(320, 108 + f * 150, 6, 9, 0, 0, 6.28); g.fill(); }
      
      const oran = s >= 0 ? clamp(s / 10, 0, 1) : 0;
      g.fillStyle = '#e8dcc6'; rr(g, 40, 14, 560, 14, 7); g.fill(); g.fillStyle = '#21b89c'; rr(g, 40, 14, 560 * oran, 14, 7); g.fill();
      
      g.strokeStyle = '#2b2112'; g.lineWidth = 4; g.lineCap = 'round';
      for (let i = 0; i < m.N; i++) { const grup = Math.floor(i / 5), j = i % 5, gx = 440 + (grup % 3) * 60, gy = 110 + Math.floor(grup / 3) * 70; if (j < 4) { g.beginPath(); g.moveTo(gx + j * 10, gy); g.lineTo(gx + j * 10, gy + 44); g.stroke(); } else { g.beginPath(); g.moveTo(gx - 6, gy + 34); g.lineTo(gx + 38, gy + 8); g.stroke(); } }
      g.lineCap = 'butt';
      g.fillStyle = '#2b2112'; g.font = '900 34px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(m.N), 520, 270);
    }
  },
  
  harita: {
    baslik: 'Köy haritası', tuval: false, rehber: 'iz_soru',
    kur(m) {
      const e = evSayilari(), kisi = (n, r) => Array.from({ length: n }, () => '<i style="--r:' + r + '"></i>').join('');
      const kapi = ['#2f6fb5', '#c2553c', '#2f8f6f'];
      m.ic.innerHTML = '<div class="ma-harita">' + e.ev.map((x, i) => '<div class="ma-harita-sat"><span class="ma-ev" style="--r:' + kapi[i] + '"></span>' +
        '<span class="ma-mevsim kis" aria-label="Kışın ' + x.kis + ' kişi"></span><span class="ma-kisiler">' + kisi(x.kis, '#5a7a9a') + '</span>' +
        '<span class="ma-mevsim yaz" aria-label="Yazın ' + x.yaz + ' kişi"></span><span class="ma-kisiler">' + kisi(x.yaz, '#e07a3a') + '</span></div>').join('') + '</div>';
      m.yaz('Yazın evlerde kaç katı kişi var?');
      m.dugme([2, 3, 4].map(v => ({ ad: v + ' katı', fn: (b) => { if (v === e.a) { b.classList.add('dogru'); m.yaz('Yazın nüfus ' + v + ' katına çıkıyor.', 'iyi'); m.bitir(); } else m.yanlis('Bir evin kış ve yaz sayısını karşılaştır.'); } })));
    }
  },
  
  kayit: {
    baslik: 'Pompa kaydı', tuval: false, rehber: 'kayit_oku',
    kur(m) {
      const a = bulguDeger('b_bil'), r = rng(hash(S.oda + '|kayit')), h0 = 10 + Math.floor(r() * 3);
      m.ic.innerHTML = '<div class="ma-kayit"><div class="ma-kayit-ust"><span class="ay"></span><span class="gun"></span><span class="ay"></span></div><div class="ma-kayit-hucre">' +
        Array.from({ length: 24 }, (_, h) => '<button type="button" class="' + (h >= h0 && h < h0 + a ? 'acik' : '') + '" aria-label="Saat ' + h + '"></button>').join('') +
        '</div><div class="ma-kayit-alt"><span>0</span><span>6</span><span>12</span><span>18</span><span>24</span></div></div>';
      m.ic.querySelectorAll('.ma-kayit-hucre button').forEach(b => b.addEventListener('click', () => { b.classList.toggle('isaret'); Ses.cal('say'); }));
      m.yaz('Zamanlayıcı pompayı kaç saat açık bırakıyor?');
      m.dugme(sec3(a, v => ({ ad: v + ' saat', fn: (b) => { if (v === a) { b.classList.add('dogru'); m.yaz('Pompa ' + v + ' saat açık kalıyor. Kapatan yok!', 'iyi'); m.bitir(); } else m.yanlis('Yeşil kutuları bir daha say.'); } })));
    }
  }
};

function defterAc() {
  if (S.ekran !== 'oyun' || document.querySelector('.ma-modal')) return;
  Ses.cal('zarf');
  modal('ma-defter',
    '<div class="ma-defter-kagit"><h2>Gözlem defteri</h2><p class="ma-defter-sorun">' + esc(B.gorev.sorunKisa) + '</p><ol>' +
    B.gorev.defter.map(b => {
      const bg = B.gorev.bulgular[b], v = S.ilerleme[b];
      const kim = typeof v === 'string' && /^k\d$/.test(v) ? KAR[+v.slice(1)].ad : '';
      const evler = b === 'b_sos' ? '<span class="ma-defter-ev">' + ['iz1', 'iz2', 'iz3'].map(x => '<i class="' + (S.ilerleme[x] ? 'dolu' : '') + '"></i>').join('') + '</span>' : '';
      const bos = bg.ekranDisi ? '<p class="bos">Ders içinde öğretmeninizle yapılır</p><button type="button" class="ma-ikincil ma-dis-ac">Görev kartını aç</button>' : '<p class="bos">' + esc(DAL[dalNo(bg.dal)].alet) + ' ile bulunur' + evler + '</p>';
      return '<li class="' + (v ? 'dolu' : '') + '" style="--r:' + bulguRenk(b) + '"><span class="ma-defter-ikon">' + bulguIkon(b) + '</span><div><b>' + esc(bulguKisa(b)) + ' · ' + esc(bg.kaynak) + '</b>' +
        (v ? '<p>' + esc(bulguMetni(b)) + '</p><small>' + esc(bg.ekranDisi ? (bg.olcum ? 'Ekip saydı' : 'Ekip birlikte seçti') : kim ? kim + ' buldu' : 'Ekip buldu') + '</small>' : bos) + '</div></li>';
    }).join('') + '</ol>' + notlarHtml() + '<button type="button" class="ma-birincil" data-kapat>Kapat</button></div>');
  const da = document.querySelector('.ma-defter .ma-dis-ac'); if (da) da.addEventListener('click', () => { document.querySelector('.ma-defter').kapat(); setTimeout(disGorevAc, 350); });
}

function notlarHtml() {
  const l = B.nokta.filter(n => n.tur === 'not' && S.ilerleme[n.id]);
  if (!l.length) return '';
  return '<div class="ma-defter-notlar"><h3>Ada notları</h3>' + l.map(n => '<p><span class="ma-not-ikon"></span>' + esc(n.metin) + '</p>').join('') + '</div>';
}

const FENER_SVG = '<svg viewBox="0 0 160 90" aria-hidden="true"><defs><linearGradient id="maSis" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe3f2"/><stop offset="1" stop-color="#eef5fa"/></linearGradient></defs>' +
  '<rect width="160" height="90" rx="10" fill="url(#maSis)"/><path d="M0 90 Q40 46 80 52 T160 60 V90Z" fill="#8fb08a"/><path d="M0 90 Q50 66 100 72 T160 78 V90Z" fill="#a7c49c"/>' +
  '<path d="M92 56 L96 26 L104 26 L108 56Z" fill="#f4efe4" stroke="#8a8f96"/><rect x="95" y="34" width="10" height="4" fill="#d8584a"/><rect x="94.5" y="44" width="11" height="4" fill="#d8584a"/>' +
  '<rect x="95.5" y="19" width="9" height="7" fill="#9aa6b2"/><path d="M94 19 L100 12 L106 19Z" fill="#d8584a"/>' +
  '<g class="ma-sis"><ellipse cx="60" cy="40" rx="50" ry="8" fill="#fff" opacity=".55"/><ellipse cx="120" cy="30" rx="36" ry="6" fill="#fff" opacity=".5"/></g>' +
  '<g transform="translate(36 70)"><circle cx="0" cy="-10" r="3.2" fill="#e2b48c"/><rect x="-3.5" y="-7" width="7" height="9" rx="2.5" fill="#2f5fa8"/><path class="ma-el" d="M3 -5 l5 -5" stroke="#e2b48c" stroke-width="2" stroke-linecap="round"/></g></svg>';

function etapKarti() {
  if (kartGosterildi || S.ekran !== 'oyun') return;
  kartGosterildi = true;
  const an = 'madMaceraKart_' + S.oda;
  S.kart = true;
  Ses.cal('basari'); OC.efekt('etap');
  if (R) R.soyle('etap_tamam', { oncelik: 2 });
  try { localStorage.setItem(an, '1'); } catch (e) {  }
  const bt = B.gorev.bitis;
  const ekipBulgu = B.gorev.defter.filter(b => !B.gorev.bulgular[b].ekranDisi);
  const ekipTek0 = B.gorev.defter.filter(b => !B.gorev.bulgular[b].ekranDisi).every(b => S.ilerleme[b] === 'k' + S.k) && !S.ortakKat;
  
  const beceri = (bt.beceri || V.beceriler).filter(b => !(ekipTek0 && /^SDB2\.2/.test(b))).map(beceriSpan).join('');
  const dt = (B.gorev.secimler || {}).durum, durumMetni = dt && S.ilerleme.durum ? dt.secenekler[(+S.ilerleme.durum || 1) - 1] : '';
  
  const ekipTek = ekipBulgu.every(b => S.ilerleme[b] === 'k' + S.k);
  const dallar = ekipTek ? '<p class="ma-kart-tek">Dört aleti sen kullandın; bir dahaki sefere ekipçe gelin!</p>'
    : '<div class="ma-kart-dallar">' + ekipBulgu.map(b => { const d = dalNo(B.gorev.bulgular[b].dal), v = S.ilerleme[b], kim = typeof v === 'string' && /^k\d$/.test(v) ? KAR[+v.slice(1)].ad : ''; return '<div style="--r:' + DAL[d].renk + '"><span>' + IKON.alet[d] + '</span><b>' + esc(DAL[d].kisa) + '</b><small>' + esc(kim) + '</small></div>'; }).join('') + '</div>';
  const YILDIZ = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" fill="#3b2104"/></svg>';
  const m = modal('ma-kart',
    '<div class="ma-konfeti" aria-hidden="true">' + Array.from({ length: 28 }, (_, i) => '<i style="--x:' + (i * 37 % 100) + '%;--d:' + (i % 7) * 0.18 + 's;--c:' + ['#ffd23f', '#ff6f91', '#3d9bff', '#21b89c', '#9b7bff'][i % 5] + '"></i>').join('') + '</div>' +
    '<div class="ma-kart-rozet">' + YILDIZ + '</div><h2>' + esc(bt.baslik) + '</h2>' +

    dallar +
    '<div class="ma-kart-blok ma-kart-beceri"><h3>Öğrenilen beceriler</h3><div class="ma-beceri">' + beceri + '</div></div>' +
    '<div class="ma-yarin ma-kanca"><div class="ma-kanca-gorsel">' + FENER_SVG + '</div><div><b>' + esc(bt.kanca || '') + '</b><span>' + esc(bt.sonraki) + '</span></div></div>' +
    '<button type="button" class="ma-ikincil ma-ayrinti-dug" data-ayrinti aria-expanded="false">Ayrıntı</button>' +
    '<div class="ma-kart-ayrinti" hidden>' +
      '<div class="ma-kart-blok"><h3>Kullandığınız bileşenler</h3><ul>' + bt.bilesen.map(h => '<li><b>' + esc(h.ad) + '</b><span>' + esc(h.aciklama.replace('{durum}', durumMetni || 'Köyün suyu')) + '</span></li>').join('') + '</ul></div>' +
      '<p class="ma-kart-sonraki">' + esc(bt.sonrakiAlt) + '</p></div>' +
    '<div class="ma-kart-dug"><button type="button" class="ma-birincil" data-kapat>Adada gezmeye devam</button></div>', {
    kapandi: () => { S.kart = false; }
  });
  ayrintiBagla(m);
}

const ortakTanim = k => (B.gorev.bulgular || {})[k] || (B.gorev.secimler || {})[k];
const ortakAdim = () => { const a = suankiAdim(); return a && a.ekranDisi ? a : null; };
const ortakKod = () => { const a = ortakAdim(); return a && S.onay ? (B.gorev.adimlar.indexOf(a) + 1) * 10 + S.onay : 0; };
const uyeSecimi = u => { const a = ortakAdim(); return a && u.o && Math.floor(u.o / 10) === B.gorev.adimlar.indexOf(a) + 1 ? u.o % 10 : 0; };

function disOlcumAc(bg, dk) {
  const m = modal('ma-dis ma-dis-olcum',
    '<div class="ma-dis-ust">' + OKUL_IKON + '<span>' + esc(bg.baslik) + '</span></div>' +
    '<p class="ma-dis-gorev">' + esc(bg.gorevKisa) + '</p>' +
    '<div class="ma-dis-say" hidden><p class="ma-dis-soru">10 saniyede kaç damla saydınız?</p><div class="ma-dis-sayilar">' +
      Array.from({ length: 30 }, (_, i) => '<button type="button" data-n="' + (i + 1) + '">' + (i + 1) + '</button>').join('') + '</div></div>' +
    '<div class="ma-dis-hesap" hidden></div>' +
    '<div class="ma-dis-dug"><button type="button" class="ma-birincil ma-dis-girdi">Sayıyı girdim</button><button type="button" class="ma-ikincil ma-dis-sonra" data-kapat>Sonra yapacağız</button></div>');
  m.dataset.k = dk;
  m.querySelector('.ma-dis-sonra').addEventListener('click', () => toast('Olur, bu görev sonra da seni bekliyor.', 'bilgi'));
  const say = m.querySelector('.ma-dis-say'), hesap = m.querySelector('.ma-dis-hesap');
  m.querySelector('.ma-dis-girdi').addEventListener('click', e => { e.currentTarget.hidden = true; say.hidden = false; });
  say.addEventListener('click', e => {
    const b = e.target.closest('[data-n]'); if (!b) return;
    Ses.hazir(); Ses.cal('tik');
    const n = +b.dataset.n;
    
    const r = rng(hash(S.oda + '|dis|' + n)), sec = [n * 5, n * 6, n * 60];
    for (let i = sec.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [sec[i], sec[j]] = [sec[j], sec[i]]; }
    say.hidden = true; hesap.hidden = false;
    hesap.innerHTML = '<p class="ma-dis-soru">Bir dakikada kaç damla eder?</p><div class="ma-dis-sayilar">' + sec.map(v => '<button type="button" data-d="' + v + '">' + v + '</button>').join('') + '</div><p class="ma-dis-ipucu"></p>';
    hesap.querySelectorAll('[data-d]').forEach(d => d.addEventListener('click', () => {
      if (+d.dataset.d !== n * 6) { hesap.querySelector('.ma-dis-ipucu').textContent = '10 saniye, dakikanın altıda biri. Bir daha düşünün.'; Ses.cal('yanlis'); return; }
      yerelBayrak(dk, n);
      m.kapat(); bulguGoster(dk, S.k);
    }));
  });
}
function disGorevAc() {
  const a = ortakAdim(); if (!a || S.ilerleme[a.ekranDisi] || S.ekran !== 'oyun') return;
  if (document.querySelector('.ma-dis')) return;
  const bg = ortakTanim(a.ekranDisi), dk = a.ekranDisi;
  if (bg.olcum) { disOlcumAc(bg, dk); return; }
  
  const m = modal('ma-dis',
    '<div class="ma-dis-ust">' + OKUL_IKON + '<span>' + esc(bg.baslik) + '</span></div>' +
    '<p class="ma-dis-gorev">' + esc(bg.gorevKisa || bg.gorev) + '</p>' +
    '<div class="ma-dis-secenek" role="radiogroup" aria-label="Bulgu seç">' + bg.secenekler.map((x, i) => '<button type="button" role="radio" data-s="' + (i + 1) + '">' + esc(x) + '</button>').join('') + '</div>' +
    '<div class="ma-dis-onay"></div>' +
    (bg.gorevKisa ? '<button type="button" class="ma-ayrinti-dug" data-ayrinti aria-expanded="false">Ayrıntı</button><p class="ma-dis-ayrinti" hidden>' + esc(bg.gorev) + '</p>' : '') +
    '<div class="ma-dis-dug"><button type="button" class="ma-ikincil ma-dis-sonra" data-kapat>Sonra yapacağız</button></div>', {
    kapandi: () => { if (S.mola && S.mola.k === dk) { S.mola = null; S.onay = 0; } }
  });
  m.dataset.k = dk;
  if (!bg.ekranDisi) m.classList.add('ma-dis-durum');
  m.querySelector('.ma-dis-sonra').addEventListener('click', () => toast('Olur, bu görev sonra da seni bekliyor.', 'bilgi'));
  ayrintiBagla(m);
  if (S.mola && S.mola.k === dk) { molaGoster(m, S.mola); return; }
  m.querySelector('.ma-dis-secenek').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; S.onay = +b.dataset.s; Ses.cal('tik'); disGorevTazele(); });
  disGorevTazele();
}
function disGorevTazele() {
  const m = document.querySelector('.ma-dis'); if (!m || !m.querySelector('.ma-dis-onay')) return;
  const ben = S.onay || 0;
  const uzaklar = [...S.uzak.values()].map(u => ({ ad: KAR[u.k] ? KAR[u.k].ad : 'Arkadaşın', o: uyeSecimi(u) }));
  
  m.querySelectorAll('[data-s]').forEach(b => {
    const s0 = +b.dataset.s, ac = s0 === ben; b.classList.toggle('secili', ac); b.setAttribute('aria-checked', ac);
    let k = b.querySelector('.ma-dis-kim'); if (!k) { k = document.createElement('span'); k.className = 'ma-dis-kim'; b.appendChild(k); }
    k.textContent = uzaklar.filter(x => x.o === s0).map(x => x.ad).join(', ');
  });
  
  let satir;
  
  if (!ODA_KODU) { const secen = uzaklar.filter(x => x.o); satir = !secen.length ? '' : !ben ? 'Arkadaşın bir seçenek seçti. Sen de seç.' : secen.some(x => x.o !== ben) ? 'Farklı seçtiniz, konuşun.' : 'Ekip aynı seçimde.'; }
  else if (!uzaklar.length) satir = '';
  else if (!ben) satir = uzaklar.some(x => x.o) ? 'Arkadaşın bir seçenek seçti. Sen de seç.' : 'Arkadaşın bekleniyor.';
  else if (uzaklar.some(x => x.o && x.o !== ben)) satir = 'Farklı seçtiniz, konuşun.';
  else if (uzaklar.every(x => x.o === ben)) satir = 'Ekip aynı seçimde.';
  else satir = 'Arkadaşın seçmesi bekleniyor.';
  m.querySelector('.ma-dis-onay').innerHTML = '<b>Ekibin ortak onayı</b>' + (satir ? '<span class="' + (uzaklar.some(x => x.o && x.o !== ben) && ben ? 'farkli' : '') + '"><i>' + esc(satir) + '</i></span>' : '');
}

const bugun = () => new Date().toISOString().slice(0, 10);

const YETISKIN = +(KOK.dataset.rol || 0) >= 2;
let sure = { gun: bugun(), sn: 0 }, sureSinir = YETISKIN ? 0 : V.sure.gunlukDk, yeterAcik = false;
try { const k = JSON.parse(localStorage.getItem(SAKLA + 'Sure') || 'null'); if (k && k.gun === sure.gun) sure = k; } catch (e) {  }
try { const k = localStorage.getItem(SAKLA + 'Sinir'); if (!YETISKIN && k != null && V.sure.secenekler.includes(+k)) sureSinir = +k; } catch (e) {  }
const sureEtiket = () => YETISKIN ? 'sınırsız' : sureSinir ? (V.sure.kademe[sureSinir] ? V.sure.kademe[sureSinir] + ' ' : '') + sureSinir + ' dk' : 'kapalı (deneme)';
function sureYaz() {
  const chip = ARA.querySelector('.ma-sure'); if (chip) chip.style.display = YETISKIN ? 'none' : '';   
  const el = ARA.querySelector('.ma-sure i'); if (!el) return;
  const dk = Math.floor(sure.sn / 60);
  el.textContent = sureSinir ? dk + '/' + sureSinir : String(dk);
  const mb = ARA.querySelector('[data-m=sure]'); if (mb) mb.textContent = 'Günlük süre: ' + sureEtiket();
}
function sureAyarDegistir() {
  if (YETISKIN) { toast('Öğretmen ve yönetici hesaplarında günlük süre sınırı yok.', 'bilgi'); return; }
  const l = V.sure.secenekler; sureSinir = l[(l.indexOf(sureSinir) + 1) % l.length];
  try { localStorage.setItem(SAKLA + 'Sinir', String(sureSinir)); } catch (e) {  }
  sureYaz(); toast('Günlük süre: ' + sureEtiket(), 'bilgi');
  if (yeterAcik && (!sureSinir || sure.sn < sureSinir * 60)) { const m = document.querySelector('.ma-yeter'); if (m) m.kapat(); }
}
function sureTik(dt) {
  if (sure.gun !== bugun()) sure = { gun: bugun(), sn: 0 };
  if (S.ekran !== 'oyun' || document.hidden || yeterAcik) return;
  sure.sn += dt;
  if (Math.floor(sure.sn) % 5 === 0 && Math.floor(sure.sn - dt) % 5 !== 0) { try { localStorage.setItem(SAKLA + 'Sure', JSON.stringify(sure)); } catch (e) {  } sureYaz(); }
  if (sureSinir && sure.sn >= sureSinir * 60) yeterAc();
}
function yeterAc() {
  if (yeterAcik) return; yeterAcik = true;
  OC.kolBirak(); kaydet();
  if (OC.esitleme()) OC.esitleme().dur();
  if (R) R.soyle('bugunluk_yeter', { oncelik: 2 });
  modal('ma-yeter', '<div class="ma-yeter-ay" aria-hidden="true"></div><h2>Bugünlük yeter!</h2><p>Harika çalıştınız. İlerlemeniz ekipte kayıtlı; kaldığınız yerden devam edeceksiniz.</p>' +
    '<div class="ma-kart-dug"></div>', {
    disKapat: false,
    kapandi: () => { yeterAcik = false; if (OC.esitleme()) OC.esitleme().baslat(); }
  });
}

function nasilAc() {
  modal('ma-nasil','<h2>Nasıl oynanır?</h2><ul class="ma-nasil-liste">' +
    (OC.nasilHtml ? OC.nasilHtml() : DOKUN ? '<li><b>Düğmeler</b> yürü, zıpla, tırman</li>' : '<li><b>Ok / WASD</b> yürü, tırman</li><li><b>Boşluk / Yukarı</b> zıpla</li>') +
    '<li><b>E</b> konuş, al, bırak, kullan</li><li><b>G / Alet</b> aleti değiştir (alet ekipte boşsa)</li><li><b>1-4</b> Gel, Bak, Bekle, Tamam işaretleri</li><li><b>F / Defter</b> gözlem defteri</li></ul>' +
    '<button type="button" class="ma-birincil" data-kapat>Tamam</button>');
}

let R = null;

const REHBER_SES = true;
const RV_GOSTER = REHBER_SES || !RV ? RV : Object.assign({}, RV, { parca: Object.fromEntries(Object.entries(RV.parca || {}).map(([k, p]) => { const q = Object.assign({}, p); delete q.sure; delete q.zarf; return [k, q]; })) });
if (window.Rehber && RV) {
  R = window.Rehber({
    kok: KOK, veri: RV_GOSTER, ad: 'Pusula',
    sfx: ad => { if (ad === 'basari') Ses.cal('basari'); else if (ad === 'tik' || ad === 'adim') Ses.cal('tik'); },
    yardim: () => { if (S.ekran === 'kapak') return 'kapak'; if (S.ekran === 'giris') return 'giris'; const a = suankiAdim(); return a ? adimRehber(a) : 'etap_tamam'; }
  });
  if (!Ses.acik()) R.ayar.ses = false;
}

return {
  $, HUD, DOK, IKON, MINI, R, Ses, OKUL_IKON, SALTER_SIRA, siraGorunur,
  toast, modal, hudGuncelle, kaydet, takildim, ilkKezOgret, ogretimTamam, tasimaIpucu, tasimaCipi, kapakAc, girisAc, oyunaGir, nasilAc, zarfAc, bulguGoster, notGoster, miniAc, miniTik, defterAc, etapKarti,
  disGorevAc, disGorevTazele, molaBasla, molaIptal, ortakKod, ortakTanim, uyeSecimi, sureTik, yeterAc, sureAyarDegistir,
  aletDegistir, aletDugmeNabiz, aletSecilebilir, isaretGonder, veriGeldi, asnAdim, yerelBayrak, bayrakDegisti, adimKontrol, tekGuncelle, pencereTusu,
  adimTamam, suankiAdim, adimRehber, siradakiParca, sonrakiKisa, npcMetni, tutanlar, tutuluyor, kapiAcikMi, bulguDeger, bulguMetni, bulguRenk, bulguIkon, bulguKisa, sayiEki, sec3, evSayilari,
  etiket, yerEtiketi, ilAdi, turkBayragi, gunesIkon, kisiIkon, karIkon,
  ogretimDurum: () => ({ gecmis: Object.assign({}, ogretimOku()), acik: !OGRETIM_EL.hidden, an: OGRETIM_EL.dataset.an || '', metin: OGRETIM_EL.textContent, kuyruk: ogretimKuyruk.map(q => q.an), rehber: !!document.querySelector('.rh-balon:not([hidden])') }),
  mini: () => mini, sure: () => sure, sureSinir: () => sureSinir, kayit: () => kayit, odaKodu: ODA_KODU   
};
}
MaceraOrtak.Ses = Ses;
MaceraOrtak.yardimci = { esc, clamp, lerp, hash, rng, rr, lin };
window.MaceraOrtak = MaceraOrtak;
})();
