
import * as THREE from './three.module.js';
import { izgaraHazirla, yukseklik, yolUzak, sokakNokta, SOKAK_BOY, GOL, SU_Y, golde, bolgeBul, BOLGELER, IZ, YOLLAR } from './ada_arazi.js';
import { V3, clamp, lerp, aciFark, yakinKatilar, oyuncuKarakteri, karakter, pusula3B, turkBayragiMesh, bayrakDalga } from './ada_yapi.js';
import { NOKTA3, DOGUS, KILITLI } from './ada_veri.js';
import { kur as dunyaKur } from './ada_dunya.js';
import { SERGI_TEZGAH, ETKINLIK_PARSEL, ETKINLIK_KALIP, GERI_BILDIRIM, sergiOku, sergiYaz, parselAcikMi, dakikaCevir } from './ada_sergi.js';
import { bbKur } from './ada_bilbakalim.js';
import { parkurKur } from './ada_parkur.js';
import { zamanlayiciKur, kartGoreviKur, kartTip } from './ada_zamanlayici.js';
import { kimbilirKur } from './ada_kimbilir.js';
import { orientKur } from './ada_orient.js';
import { cokOyuncuKur } from './ada_cok.js';
import { COK_AYAR } from './ada_cok_ayar.js';
import { simgeCiz } from './ada_bilbakalim.js';
import { gecitKur, KOPRU_GOREV, KOPRU_KADEME, kopruCalistir } from './ada_gecit.js';

const KOK = document.getElementById('maKok');
const ARA = document.getElementById('maArayuz');
const SAHNE = document.getElementById('ma3bSahne'), ETK = document.getElementById('ma3bEtiket');
const YUK = document.getElementById('ma3bYukle'), yukBar = YUK.querySelector('em'), yukYazi = YUK.querySelector('span');
const V = window.MaceraAdasiVeri, B = (window.MaceraBolgeleri || {}).kiyi;
const DAL = V.dallar, KAR = V.karakterler;
let COK_ACIK = true; try { COK_ACIK = localStorage.getItem('madMacera3bCok') !== '0'; } catch (e) {  }
if (/[?&]cevrimdisi\b/.test(location.search)) COK_ACIK = false;
const COK = cokOyuncuKur(Object.assign({ karakterSayisi: KAR.length }, COK_AYAR));
const COK_AV = new Map();
const dalNo = kod => DAL.findIndex(d => d.kod === kod);
const B3 = B.id + '3b';

{ const a = B.gorev.adimlar.find(x => x.id === 'pompa'); if (a) { a.kisa = 'Panelde Su Evi saatini düzeltin, Çalıştır\'a basın'; a.rehber = 'adim_zamanlayici'; }
  const n = B.nokta.find(x => x.id === 'panel'); if (n) n.etiket = 'Saati aç'; }
const DOKUN = (window.matchMedia && matchMedia('(pointer:coarse)').matches) || /[?&]dokun=1/.test(location.search);
const PARAM = new URLSearchParams(location.search);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const IYIMSER_SN = 3;
const yukle = (f, m) => { yukBar.style.width = Math.round(f * 100) + '%'; if (m) yukYazi.textContent = m; };
const bekle = () => new Promise(r => setTimeout(r, 0));

const S = {
  ekran: 'kapak', oda: '', il: 0, ilce: 0, k: 0, alet: 0, sfx: '',
  ilerleme: {}, ns: {}, uzak: new Map(), uyeSayisi: 1, tek: true, ben: '', bagli: false,
  balonlar: [], parcaciklar: [], isaretlerim: [], t: 0, sonAdim: '', yerelBekle: {},
  bot: { x: 0, y: 0, hedef: null, kol: '' }, kart: false,
  izBasladi: false, salterSira: [], kutlananlar: {}, evKart: null, olay: []
};
const P = { x: DOGUS.x, y: 3, z: DOGUS.z, vx: 0, vy: 0, vz: 0, yaw: DOGUS.yaw, yer: true, ustu: null, kol: null, tut: null, tirman: null,
  guvenli: { x: DOGUS.x, y: 3, z: DOGUS.z }, coyote: 0, ziplaTampon: 0, havadaT: 0, adimT: 0, hiz: 0, hareketEtti: false, dokundu: false };
try { const k = JSON.parse(sessionStorage.getItem('madMaceraSfx') || 'null'); if (k) S.sfx = k; } catch (e) {  }
if (!S.sfx) S.sfx = Math.random().toString(36).slice(2, 7);
try { sessionStorage.setItem('madMaceraSfx', JSON.stringify(S.sfx)); } catch (e) {  }

yukle(0.05, 'Ada hazırlanıyor…');
await izgaraHazirla(f => yukle(0.05 + f * 0.45));
yukle(0.5, 'Köy kuruluyor…'); await bekle();

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
SAHNE.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const SIS = new THREE.Color('#fbf1dc');
scene.fog = new THREE.Fog(SIS, 130, 1100);   
scene.background = SIS;
const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 3600);
const hemi = new THREE.HemisphereLight('#cdeaff', '#f2dcb4', 1.55); scene.add(hemi);
const GUNES_YON = new V3(-0.45, 0.8, 0.38).normalize();
const gunes = new THREE.DirectionalLight('#fff0d4', 2.3); gunes.castShadow = true; scene.add(gunes); scene.add(gunes.target);
const SC = gunes.shadow.camera; SC.left = -45; SC.right = 45; SC.top = 45; SC.bottom = -45; SC.near = 1; SC.far = 260;
gunes.shadow.bias = -0.0006; gunes.shadow.normalBias = 0.04; gunes.shadow.mapSize.set(2048, 2048);

/* Atölye verisi (yayınlanmış + kilit açıksa taslak) dünya kurulmadan önce hazır olmalı */
const ATOLYE = await (window.MaceraAtolyeHazir || Promise.resolve(null));
const DUNYA = dunyaKur(scene, { gunesYon: GUNES_YON, atolye: ATOLYE });
DUNYA.ben = P; /* hayvanlar oyuncuya göre kaçar */
const GEC = gecitKur(scene);   
yukle(0.85, 'Bayrak göndere çekiliyor…'); await bekle();
const SE = DUNYA.SE;

const DOKUN_HTML = IKON => '<div class="ma-sol-bolge" aria-hidden="true"></div><div class="ma3b-cubuk" aria-label="Yürü"><i></i></div>' +
  '<div class="ma-eylem"><button type="button" class="ma-e" data-t="e" aria-label="Etkileş"><svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11V5.5a1.5 1.5 0 013 0V10m0-1.5a1.5 1.5 0 013 0V11m0-1a1.5 1.5 0 013 0v5c0 3-2 5-5 5h-1.5c-2 0-3.3-1-4.5-2.7L4.7 14a1.4 1.4 0 012.2-1.7L9 14"/></svg><i>E</i></button><button type="button" class="ma-zipla" data-t="zipla" aria-label="Zıpla"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 12.5l6-6 6 6"/><path d="M6 19l6-6 6 6" opacity=".6"/></svg></button></div>';
const O = window.MaceraOrtak({
  
  nesneGeriDon: id => { const n0 = NESNE0[id]; if (!n0) return; delete S.ns[id]; if (R) R.soyle('ogretim_yeniden', { oncelik: 1 }); },   
  KOK, ARA, B, S, P, DOKUN, dokunHtml: DOKUN_HTML,
  esitleme: () => esitleme, esitlemeKur: () => esitlemeKur(), oyunda: () => oyunda(), kutla: an => kutla(an), kolBirak: () => kolBirak(),
  nasilHtml: () => DOKUN ? '<li><b>Sol çubuk</b> yürü</li><li><b>Zıpla</b> zıpla · <b>E</b> etkileş</li><li><b>Ekranı sürükle</b> kamerayı çevir</li>'
    : '<li><b>WASD / Oklar</b> yürü · <b>Shift</b> hızlı</li><li><b>Boşluk</b> zıpla · <b>E</b> etkileş</li><li><b>Fare sürükle</b> kamera · <b>M</b> harita</li>',
  balonBen: (metin, opt) => balon(() => ustNokta(P, 2.1), metin, opt),
  isaretBalon: (u, i, kim) => balon(() => u.m3 ? ustNokta(u.m3, 2.1) : ustNokta(P, 2.6), i.ad + '!', { kim: 'u' + kim, renk: i.renk, sure: 3 }),
  efekt(tur, n) {
    if (tur === 'alet') parilti(P.x, P.y + 1.2, P.z, 10, '#ffffff');
    else if (tur === 'bulgu' && n) { const q = noktaYer(n.id); if (q) parilti(q.x, q.y + 1.5, q.z, 30); }
    else if (tur === 'etap') { parilti(P.x, P.y + 1.4, P.z, 60); parilti(P.x, P.y + 1.4, P.z, 40, '#ff6f91'); kusSurusu(); }
  },
  karakterOnizle: (cv, i) => karakterOnizle(cv, i),
  konum: () => ({ x: P.guvenli.x + 100000, y: P.guvenli.z }),       
  konumYukle(k) { if (k.x >= 90000) { const g = enYakinKuru(k.x - 100000, k.y); if (g) yerlestir(g.x, g.z); } },   
  konumSifirla() { yerlestir(DOGUS.x, DOGUS.z, DOGUS.yaw); },
  oyunaGirOnce() { karakterKur(); S.kapiSol = P.x < SE.ic; P.vx = P.vy = P.vz = 0; avluSoylendi = false; },
  kurtar(ikinci) { return takildimKurtar(ikinci); },
  oyunaGirSonra() { if (PARKUR_EKIP) PARKUR.ac(); ORIENT.ac(null, S.zk | 0, !!S.yk || !(S.zk >= 1)); FARE.iste(); kamera.ani = true; kamera.yaw = P.yaw; kamera.ekYaw = kamera.ekPitch = 0; esitlemeKur(); baglam = null; HARITA_DUG.hidden = false; },
  etapTamamEfekt: () => null
});
const { $, HUD, DOK, IKON, R, Ses, SALTER_SIRA, siraGorunur, toast, modal, kaydet, kapakAc, defterAc, zarfAc, bulguGoster, notGoster,
  miniAc, miniTik, molaBasla, molaIptal, ortakKod, ortakTanim, uyeSecimi, sureTik,
  aletDegistir, aletDugmeNabiz, aletSecilebilir, isaretGonder, veriGeldi, yerelBayrak, adimKontrol, tekGuncelle,
  suankiAdim, adimRehber, tutanlar, tutuluyor, kapiAcikMi, bulguMetni, evSayilari, etiket, turkBayragi, gunesIkon, kisiIkon, karIkon } = O;
let avluSoylendi = false;
const NOKTA = {}; B.nokta.forEach(n => { NOKTA[n.id] = n; });
const KAPI = {}; B.kapi.forEach(k => { KAPI[k.id] = k; });
const NPC = {}; B.npc.forEach(n => { NPC[n.id] = n; });
const NESNE0 = {}; B.nesne.forEach(n => { NESNE0[n.id] = n; });

const BAYRAKLAR = [];
for (const [yer, eni] of [[DUNYA.bayrakYer, 2.4], [DUNYA.bayrakYer2, 1.8]]) {
  const b = turkBayragiMesh(turkBayragi, eni); b.mesh.position.set(yer.x + 0.1, yer.y - 0.15, yer.z); b.mesh.rotation.y = 0.5; scene.add(b.mesh); BAYRAKLAR.push(b);
}

function bayrakEkranKutusu() {
  const b = BAYRAKLAR[0], g = b.geo; g.computeBoundingBox(); const bb = g.boundingBox, r = renderer.domElement.getBoundingClientRect();
  b.mesh.updateMatrixWorld(true);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) {
    const v = new THREE.Vector3(x, y, z).applyMatrix4(b.mesh.matrixWorld).project(camera);
    const px = r.left + (v.x + 1) / 2 * r.width, py = r.top + (1 - v.y) / 2 * r.height;
    x0 = Math.min(x0, px); y0 = Math.min(y0, py); x1 = Math.max(x1, px); y1 = Math.max(y1, py);
  }
  const onde = x0 >= 0 && y0 >= 0 && x1 <= innerWidth && y1 <= innerHeight;
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0, tam: onde && x0 >= 6 && y0 >= 6 && x1 <= innerWidth - 6 && y1 <= innerHeight - 6 };
}

const YER_ON = {};
function noktaYer(id) {
  if (YER_ON[id]) return YER_ON[id];
  const n = NOKTA3[id]; if (!n) return null;
  let y = yukseklik(n.x, n.z);
  if (n.yUst === 'cati') y = DUNYA.EV.ev2.ust;
  else if (n.yUst === 'baca') y = DUNYA.leylekYuva.y - 1.2;
  else if (typeof n.yUst === 'number') y += n.yUst;
  if (/^(kol|kol_ic|sw\d|prob|panel|kilit)$/.test(id)) y = SE.y;
  if (id === 'postaci') y = 2.1;   
  return (YER_ON[id] = { x: n.x, y, z: n.z });
}
const ETIKET_YUK = 1.62;   
const ustNokta = (o, ek) => { const v = new V3(o.x, o.y + ek, o.z); return v; };
const icerde = (x, z) => x > SE.ic && x < SE.x1 && z > SE.z0 && z < SE.z1;
const avluda = (x, z) => x > SE.x0 && x < SE.ic && z > SE.z0 && z < SE.z1;

let BEN = null;
function karakterKur() {
  if (BEN && BEN.k === S.k) return;
  if (BEN) scene.remove(BEN.grup);
  BEN = oyuncuKarakteri(KAR[S.k], DAL[KAR[S.k].dal].renk); BEN.k = S.k; scene.add(BEN.grup);
}
function yerlestir(x, z, yaw) {
  P.x = x; P.z = z; P.y = zeminBul(x, z, 200)[0]; P.vx = P.vy = P.vz = 0; if (yaw != null) P.yaw = yaw;
  P.guvenli = { x, y: P.y, z }; P.tirman = null; kamera.ani = true;
}
karakterKur();
const ANAHTAR_EL = DUNYA.anahtar;
let anahtarAnim = null;   
const ANAHTAR_ISIK = new THREE.PointLight('#ffd36b', 1.6, 5, 2); ANAHTAR_ISIK.position.set(0, 0.3, 0.4); ANAHTAR_EL.add(ANAHTAR_ISIK);
ANAHTAR_EL.scale.setScalar(1.3);   

const POSTACI_K = karakter({ ten: '#f6c9a0', sac: '#5a3a28', ust: '#2f6aa3', alt: '#24486f', ayakkabi: '#24486f', sapka: 'posta', sapkaRenk: '#24486f', postaCanta: '#a0703f', biyik: true });
scene.add(POSTACI_K.grup);   

const PUSULA = pusula3B(); PUSULA.scale.setScalar(0.5); /* kullanıcı kararı 12-13: karakterin yanındaki pusula görünmez (sahneye eklenmez); yoldaş mantığı sürer */   
const PB = { x: P.x, y: P.y + 2, z: P.z };

const tus = { ileri: false, geri: false, sol: false, sag: false, zipla: false, ziplaBas: false, kos: false, hizli: false };
const TUSLAR = { ArrowUp: 'ileri', KeyW: 'ileri', ArrowDown: 'geri', KeyS: 'geri', ArrowLeft: 'sol', KeyA: 'sol', ArrowRight: 'sag', KeyD: 'sag', Space: 'zipla', ShiftLeft: 'kos', ShiftRight: 'kos', KeyX: 'hizli' };
const cubuk = { x: 0, y: 0, aktif: false };
function oyunda() { return S.ekran === 'oyun' && !document.querySelector('.ma-modal:not([hidden])') && !HARITA.acik; }
document.addEventListener('keydown', e => {
  if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
  Ses.hazir();
  if (S.ekran !== 'oyun') return;
  if (HARITA.acik) { if (e.code === 'Escape' || e.code === 'KeyM') { e.preventDefault(); haritaKapat(); } return; }
  if (document.querySelector('.ma-modal:not([hidden])')) {
    const mini = O.mini();
    if (mini && mini.m.isConnected && e.code !== 'Escape') { if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) { e.preventDefault(); if (mini.tus && !mini.bitti) mini.tus(e.code); } return; }
    if (e.code === 'Escape' || e.code === 'Enter' || e.code === 'Space') { const m = document.querySelector('.ma-modal:not([hidden]) [data-kapat]'); if (m) { e.preventDefault(); m.click(); } }
    else if (!e.repeat && (TUSLAR[e.code] || /^Digit[1-4]$/.test(e.code))) O.pencereTusu(e.code);
    return;
  }
  const ad = TUSLAR[e.code];
  if (ad) { e.preventDefault(); if (ad === 'zipla' && !tus.zipla) tus.ziplaBas = true; tus[ad] = true; P.hareketEtti = true; }
  else if (e.code === 'KeyE' || e.code === 'Enter') { e.preventDefault(); if (!e.repeat) etkiles(); }
  else if (e.code === 'KeyG') { e.preventDefault(); if (!e.repeat) aletDegistir(); }
  else if (/^Digit[1-4]$/.test(e.code)) { if (!e.repeat) isaretGonder(+e.code.slice(5) - 1); }
  else if (e.code === 'KeyF') { if (!e.repeat) defterAc(); }
  else if (e.code === 'KeyM') { if (!e.repeat) haritaAc(); }
  else if (e.code === 'KeyT') { if (!e.repeat) O.takildim(); }
  else if (e.code === 'KeyK') { if (!e.repeat) { KALITE.secim = 'el'; kaliteUygula((KALITE.seviye + 1) % SEVIYE.length); toast('Görüntü: ' + SEVIYE[KALITE.seviye].etiket, 'bilgi'); } }
});
document.addEventListener('keyup', e => { const ad = TUSLAR[e.code]; if (ad) tus[ad] = false; });
window.addEventListener('blur', () => { for (const k in tus) tus[k] = false; cubuk.aktif = false; cubuk.x = cubuk.y = 0; });

const kamera = { yaw: DOGUS.yaw, ekYaw: 0, ekPitch: 0, bosta: 0, mesafe: 6.0, ani: true, pos: new V3(), bak: new V3() };
{
  let surukle = null;
  renderer.domElement.addEventListener('pointerdown', e => { if (S.ekran !== 'oyun') return; Ses.hazir(); surukle = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
  renderer.domElement.addEventListener('pointermove', e => {
    if (!surukle || surukle.id !== e.pointerId) return;
    const dx = e.clientX - surukle.x, dy = e.clientY - surukle.y; surukle.x = e.clientX; surukle.y = e.clientY;
    const hs = window.MaceraMobil ? window.MaceraMobil.hassasiyet() : 1;
    kamera.yaw -= dx * 0.006 * hs; kamera.ekPitch = clamp(kamera.ekPitch + dy * 0.004 * hs, -0.5, 0.85); kamera.bosta = 0;
  });
  addEventListener('pointerup', () => { surukle = null; }); addEventListener('pointercancel', () => { surukle = null; });
  kamera.surukluyor = () => !!surukle;
}

const FARE = window.FareBakis ? window.FareBakis({ tuval: renderer.domElement, aktif: () => oyunda(),
  donus: (dx, dy) => { kamera.yaw -= dx; kamera.ekPitch = clamp(kamera.ekPitch + dy * 0.8, -0.5, 0.85); kamera.bosta = 0; },
  kisayol: 'E · G alet · M harita · T takıldım' }) : { kilitli: () => false, yakala() {}, iste() {}, birak() {} };

function dokunKur() {
  const c = DOK.querySelector('.ma3b-cubuk'), top = c && c.querySelector('i'), zon = DOK.querySelector('.ma-sol-bolge');
  if (c && zon) {
    /* Yüzen çubuk: sol yarıda parmağın dokunduğu yerde doğar; uzağa itilince koşar (Shift eşdeğeri) */
    let id = null, ox = 0, oy = 0;
    const R0 = 46;
    zon.addEventListener('pointerdown', e => { if (id !== null) return; e.preventDefault(); Ses.hazir(); id = e.pointerId; zon.setPointerCapture(id); ox = e.clientX; oy = e.clientY; c.style.left = (ox - 60) + 'px'; c.style.top = (oy - 60) + 'px'; c.classList.add('aktif'); cubuk.aktif = true; P.hareketEtti = true; hareket(e); });
    const hareket = e => { if (e.pointerId !== id) return; let dx = e.clientX - ox, dy = e.clientY - oy; const d = Math.hypot(dx, dy); tus.kos = d > R0 * 0.92; if (d > R0) { dx *= R0 / d; dy *= R0 / d; } cubuk.x = dx / R0; cubuk.y = dy / R0; top.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; };
    const bit = e => { if (e.pointerId !== id) return; id = null; cubuk.aktif = false; cubuk.x = cubuk.y = 0; tus.kos = false; c.classList.remove('aktif'); top.style.transform = ''; };
    zon.addEventListener('pointermove', hareket); zon.addEventListener('pointerup', bit); zon.addEventListener('pointercancel', bit);
  }
  DOK.querySelectorAll('[data-t]').forEach(b => {
    const ad = b.dataset.t;
    const bas = e => { e.preventDefault(); Ses.hazir(); b.classList.add('basili'); P.hareketEtti = true; if (ad === 'e') { etkiles(); return; } if (!tus.zipla) tus.ziplaBas = true; tus.zipla = true; };
    const birak2 = e => { e.preventDefault(); b.classList.remove('basili'); if (ad === 'zipla') tus.zipla = false; };
    b.addEventListener('pointerdown', bas); b.addEventListener('pointerup', birak2); b.addEventListener('pointercancel', birak2); b.addEventListener('pointerleave', birak2);
    b.addEventListener('contextmenu', e => e.preventDefault());
  });
}
dokunKur();

const YONETICI_HIZ = 30.0;   
const ADIM = 1 / 60, YURU = 5.0, HIZLI = 7.0, YERCEKIM = 19, ZIPLA = 6.8, YAR = 0.32, BOY = 1.6, BASAMAK = 0.55;

function enYakinKuru(x, z) {
  if (!Number.isFinite(x) || !Number.isFinite(z) || Math.abs(x) >= 1000 || Math.abs(z) >= 600) return null;
  for (let r = 0; r <= 12; r += 2) {
    for (let a = 0; a < (r ? 8 : 1); a++) {
      const px = x + r * Math.cos(a * Math.PI / 4), pz = z + r * Math.sin(a * Math.PI / 4);
      if (zeminBul(px, pz, 200)[0] > 0.8) return { x: px, z: pz };
    }
  }
  return null;
}

function saglamMi(x, z) {
  if (!Number.isFinite(x) || !Number.isFinite(z)) return false;
  const h = zeminBul(x, z, 200)[0];
  if (h <= 0.8 || derinSu(x, z, h)) return false;
  const [ix, iz] = it(x, z, h);
  return Math.hypot(ix - x, iz - z) < 0.05;
}

function takildimKurtar(ikinci) {
  P.kol = null; if (BIN) { if (esitleme) esitleme.islem({ t: 'in' }); BIN = null; }
  if (!ikinci) {
    let g = P.guvenli && saglamMi(P.guvenli.x, P.guvenli.z) && Math.hypot(P.guvenli.x - P.x, P.guvenli.z - P.z) > 0.6 ? P.guvenli : null;
    for (let r = 1.5; !g && r <= 40; r += 1.5) for (let a = 0; a < 12 && !g; a++) { const x = P.x + r * Math.cos(a * Math.PI / 6), z = P.z + r * Math.sin(a * Math.PI / 6); if (saglamMi(x, z)) g = { x, z }; }
    if (g) { yerlestir(g.x, g.z); balon(() => new V3(PB.x, PB.y + 0.7, PB.z), 'Buradan devam!', { kim: 'npc', sure: 3, ozel: true }); return 'Sağlam yere aldım.'; }
  }
  yerlestir(DOGUS.x, DOGUS.z, DOGUS.yaw);
  balon(() => new V3(PB.x, PB.y + 0.7, PB.z), 'Baştan yürüyelim, buradayım!', { kim: 'npc', sure: 3, ozel: true });
  return 'Başlangıç noktasına aldım.';
}
function zeminBul(x, z, y) {
  let h = yukseklik(x, z), ustu = null;
  for (const o of yakinKatilar(x, z, 0.5)) {
    if (o.acik) continue;
    const ic = o.daire ? Math.hypot(x - o.x, z - o.z) < o.r + 0.12 : (x > o.x0 - 0.12 && x < o.x1 + 0.12 && z > o.z0 - 0.12 && z < o.z1 + 0.12);
    if (ic && o.y1 <= y + BASAMAK && o.y1 > h) { h = o.y1; ustu = o; }
  }
  return [h, ustu];
}
function it(x, z, y) {
  for (let tekrar = 0; tekrar < 2; tekrar++) for (const o of yakinKatilar(x, z, 1)) {
    if (o.acik || o.y1 <= y + BASAMAK || o.y0 >= y + BOY) continue;
    if (o.daire) { const dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz), m = o.r + YAR; if (d < m && d > 1e-5) { x = o.x + dx / d * m; z = o.z + dz / d * m; } }
    else if (x > o.x0 - YAR && x < o.x1 + YAR && z > o.z0 - YAR && z < o.z1 + YAR) {
      const a = x - (o.x0 - YAR), b = o.x1 + YAR - x, c = z - (o.z0 - YAR), d = o.z1 + YAR - z, m = Math.min(a, b, c, d);
      if (m === a) x = o.x0 - YAR; else if (m === b) x = o.x1 + YAR; else if (m === c) z = o.z0 - YAR; else z = o.z1 + YAR;
    }
  }
  return [x, z];
}
const derinSu = (x, z, h) => golde(x, z) ? h < GOL.y - 1.3 : h < SU_Y - 1.1;
let aletUyariT = 0, suUyariT = 0, guvenT = 0, suDusme = 0;

const ISLAK = { sayac: 0, usudu: false, kuruT: 0, ESIK: 3, KURU_SN: 60 };
function islakEkle() {
  ISLAK.sayac++; ISLAK.kuruT = 0;
  if (ISLAK.sayac < ISLAK.ESIK) { for (let i = 0; i < 10; i++) parcEkle(P.x, P.y + 1.6, P.z, (Math.random() - 0.5) * 1.2, 1 + Math.random() * 1.5, (Math.random() - 0.5) * 1.2, '#9fdcff', 6); }   
}
function islakTik(dt) {
  if (S.ekran !== 'oyun') return;
  if (!ISLAK.usudu && ISLAK.sayac >= ISLAK.ESIK && !P.kol) usumeBasla();
  if (ISLAK.sayac > 0 && P.yer && !P.kol && !BIN) {   
    ISLAK.kuruT += dt;
    if (ISLAK.kuruT >= ISLAK.KURU_SN) { ISLAK.kuruT = 0; ISLAK.sayac--; if (ISLAK.usudu && ISLAK.sayac <= 0) usumeBit(); }
  }
}
function usumeBasla() {
  ISLAK.usudu = true; KOK.classList.add('ma3b-usudu');
  if (R) R.soyle('usudun', { oncelik: 2 });
  O.ilkKezOgret('meyve', { tus: 'E', dokun: 'Ağaca gidip E\'ye dokun', metin: 'Işıklı meyve ağacına git, E ile meyve ye.', vurgu: '.ma-e', sure: 6 });
}
function usumeBit() { ISLAK.usudu = false; KOK.classList.remove('ma3b-usudu'); MEYVE_SUTUN.visible = false; }
function meyveYe(q) {
  ISLAK.sayac = 0; ISLAK.kuruT = 0; const vardi = ISLAK.usudu; usumeBit(); O.ogretimTamam('meyve');
  for (const r of ['#ff5a4e', '#ffa630', '#ffd23f']) parilti(q.x, q.y + 3.2, q.z, 8, r);
  parilti(P.x, P.y + 1.2, P.z, vardi ? 26 : 10, '#ffe9a0'); Ses.cal(vardi ? 'olcTamam' : 'al');
  yerBalon({ x: P.x, y: P.y, z: P.z }, 2.3, vardi ? 'Güç geldi!' : 'Mmm, meyve!', { kim: 'npc', sure: 2.2 });
}
function enYakinMeyve() { let en = null, d0 = 1e9; for (const a of DUNYA.meyveAgac || []) { const d = Math.hypot(a.x - P.x, a.z - P.z); if (d < d0) { d0 = d; en = a; } } return en; }
function girdiYonu() {
  let ix = (tus.sag ? 1 : 0) - (tus.sol ? 1 : 0), iz = (tus.ileri ? 1 : 0) - (tus.geri ? 1 : 0);
  if (cubuk.aktif) { ix = cubuk.x; iz = -cubuk.y; }
  const m = Math.min(1, Math.hypot(ix, iz)); if (m < 0.12) return null;
  const fy = kamera.yaw + kamera.ekYaw, fx = Math.sin(fy), fz = Math.cos(fy);   
  const rx = -fz, rz = fx;                                                     
  const wx = fx * iz + rx * ix, wz = fz * iz + rz * ix, L = Math.hypot(wx, wz) || 1;
  return { x: wx / L, z: wz / L, m, ileri: iz };
}
function fizik(dt) {
  if (BIN && BIN.durum === 'bin') { binKonumla(); return; }
  const yon = girdiYonu();
  if (P.kol && (yon || tus.ziplaBas)) kolBirak();
  
  const A = DUNYA.asansor;
  if (P.yer && P.ustu === A.k) P.y = A.k.y1;
  
  const H = DUNYA.halat;
  if (P.tirman) {
    const v = yon ? (yon.m * (Math.abs(aciFark(Math.atan2(yon.x, yon.z), Math.atan2(-1, 0))) < 1.6 ? 1 : -1)) : 0;
    P.x = lerp(P.x, H.x, 0.3); P.z = lerp(P.z, H.z, 0.3); P.vx = P.vz = 0; P.vy = 0;
    P.y += v * 2.2 * dt; P.hiz = Math.abs(v) * 2;
    if (P.y >= H.ust - 0.05) { P.tirman = null; P.x = H.inX; P.z = H.inZ; P.y = H.ust; P.yer = true; }
    else if (P.y <= H.alt) { P.tirman = null; P.y = H.alt; P.x = H.x + 0.6; P.yer = true; }
    else if (tus.ziplaBas) { P.tirman = null; P.vy = 3; P.vx = 2; P.x += 0.4; }
    tus.ziplaBas = false;
    return;
  }
  if (Math.hypot(P.x - H.x, P.z - H.z) < 0.95 && P.y < H.alt + 1 && yon && yon.x < -0.4) {
    if (DAL[S.alet].kod !== 'san') { if (S.t > aletUyariT) { aletUyariT = S.t + 3; aletGerekli('san', { x: H.x, y: H.alt + 2.6, z: H.z }); } }
    else { P.tirman = true; P.yaw = -Math.PI / 2; tus.ziplaBas = false; return; }
  }
  const hiz = P.kol ? 0 : (ykAcik() && tus.hizli ? YONETICI_HIZ : tus.kos ? HIZLI : YURU) * (yon ? yon.m : 0) * (ISLAK.usudu ? 0.85 : 1);   
  const tx = yon ? yon.x * hiz : 0, tz = yon ? yon.z * hiz : 0;
  const k = Math.min(1, dt * (P.yer ? 14 : 4));
  P.vx += (tx - P.vx) * k; P.vz += (tz - P.vz) * k;
  if (yon && !P.kol) P.yaw += aciFark(P.yaw, Math.atan2(yon.x, yon.z)) * Math.min(1, dt * 12);
  if (tus.ziplaBas) { P.ziplaTampon = 0.14; tus.ziplaBas = false; }
  P.ziplaTampon -= dt; P.coyote -= dt; if (P.yer) P.coyote = 0.1;
  if (P.ziplaTampon > 0 && P.coyote > 0 && !P.kol) { P.vy = ZIPLA; P.yer = false; P.coyote = 0; P.ziplaTampon = 0; P.ustu = null; Ses.cal('zipla'); }
  if (!tus.zipla && P.vy > 3.2) P.vy = 3.2;
  P.vy = Math.max(P.vy - YERCEKIM * dt, -40);
  
  let nx = P.x + P.vx * dt, nz = P.z + P.vz * dt;
  [nx, nz] = it(nx, nz, P.y);
  if (derinSu(nx, nz, zeminBul(nx, nz, P.y)[0])) {
    if (!derinSu(nx, P.z, zeminBul(nx, P.z, P.y)[0])) nz = P.z;
    else if (!derinSu(P.x, nz, zeminBul(P.x, nz, P.y)[0])) nx = P.x;
    else { nx = P.x; nz = P.z; }
  }
  P.hiz = Math.hypot(nx - P.x, nz - P.z) / dt;
  P.x = nx; P.z = nz;
  
  const [h, ustu] = zeminBul(P.x, P.z, P.y);
  const havadaydi = !P.yer;
  P.y += P.vy * dt;
  if (P.y <= h) { P.y = h; P.vy = 0; P.yer = true; P.ustu = ustu; }
  else if (P.yer && P.vy <= 0 && P.y - h < 0.6) { P.y = h; P.vy = 0; P.ustu = ustu; }
  else { P.yer = false; P.ustu = null; }
  if (P.yer && havadaydi && P.havadaT > 0.3) { Ses.cal('kon'); if (BEN) BEN.inis = 0.18; }
  P.havadaT = P.yer ? 0 : P.havadaT + dt;
  if (P.yer && P.hiz > 1) { P.adimT -= dt; if (P.adimT <= 0) { P.adimT = 0.34; Ses.cal('adim'); } }
  
  const G0 = DUNYA.golet;
  if (P.yer && !P.ustu && Math.hypot(P.x - G0.x, P.z - G0.z) < G0.r - 0.4) {
    Ses.cal('su'); sicrat(P.x, G0.y, P.z); islakEkle();
    yerlestir(P.guvenli.x, P.guvenli.z);
    if (S.t - RITIM.tasT < 1.5) { RITIM.tasT = -9; RITIM.dusSay++; if (R) R.soyle('golet_ritim', { oncelik: 2 }); }   
    else if (S.t > suUyariT) { suUyariT = S.t + 25; R && R.soyle('su_dustu', { oncelik: 1 }); }
    return;
  }
  
  const kd = GEC.kopru.suda(P.x, P.z);
  if (kd !== null && P.yer && P.y < GEC.kopru.SU + 0.15) { kopruDus(kd); return; }
  
  const [hSu, destek] = zeminBul(P.x, P.z, P.y), yuzey = golde(P.x, P.z) ? GOL.y : SU_Y;
  if (!destek && derinSu(P.x, P.z, hSu) && P.y < yuzey + 0.3) {
    Ses.cal('su'); sicrat(P.x, P.y, P.z); suDusme++; islakEkle();
    const g = P.guvenli && saglamMi(P.guvenli.x, P.guvenli.z) ? P.guvenli : (enYakinKuru(P.x, P.z) || { x: DOGUS.x, z: DOGUS.z });   
    yerlestir(g.x, g.z);
    if (S.t > suUyariT) { suUyariT = S.t + 25; R && R.soyle('su_dustu', { oncelik: 1 }); }
    return;
  }
  if (P.y < -15) { yerlestir(P.guvenli.x, P.guvenli.z); return; }
  guvenT -= dt;
  if (guvenT <= 0 && P.yer && P.ustu !== A.k && P.y > 0.8 && Math.hypot(P.x - G0.x, P.z - G0.z) > G0.r + 1.5) { guvenT = 0.5; P.guvenli = { x: P.x, y: P.y, z: P.z }; }
}

let asCarkT = 0;
function asansorTik(dt) {
  const A = DUNYA.asansor, once = A.y;
  A.f = O.asnAdim(A.f || 0, dt, { yukari: 0.2516, asagi: 0.3774 });   
  A.y = A.alt + A.f * (A.ust - A.alt);
  A.k.y1 = A.y; A.k.y0 = A.y - 0.25;
  A.m.position.y = A.y - 0.1;
  A.ip.scale.y = Math.max(0.1, A.ust + 1.3 - A.y); A.ip.position.y = (A.ust + 1.3 - A.y) / 2 + 0.3;
  if (Math.abs(A.y - once) > 1e-4) { asCarkT += Math.abs(A.y - once); if (asCarkT > 0.7) { asCarkT = 0; if (Math.hypot(P.x - A.x, P.z - A.z) < 60) Ses.cal('cikrik'); } }
  if (P.yer && P.ustu === A.k) P.y = A.y;
}

function kapiTik(dt) {
  for (const [id, d] of Object.entries(DUNYA.kapi)) {
    const hedef = kapiAcikMi(KAPI[id]) ? 1 : 0, onceki = d.acik;
    d.acik += clamp(hedef - d.acik, -dt * 1.3, dt * 1.3);
    
    const e = d.acik * d.acik * (3 - 2 * d.acik);
    d.m.rotation.y = e * Math.PI / 2;
    if (onceki < 0.5 && d.acik >= 0.5) { Ses.cal('kapi'); parilti(SE.x0 + (id === 'kilit' ? 0 : SE.ic - SE.x0), SE.y + 1.6, 360, 14, '#ffe9a0'); }
    d.k.acik = d.acik > 0.97;   
  }
  
  for (const [id, n] of [['kol', 'ikili'], ['kol_ic', 'ikili_ic']]) { const k = DUNYA.kol[id]; k.kol.rotation.x = lerp(k.kol.rotation.x, tutuluyor(n) ? -0.7 : 0.6, Math.min(1, dt * 8)); }
}

const _v = new V3();
function ekranda(v) { _v.copy(v).project(camera); if (_v.z > 1) return null; return { x: (_v.x * 0.5 + 0.5) * W, y: (-_v.y * 0.5 + 0.5) * H, ic: Math.abs(_v.x) < 1 && Math.abs(_v.y) < 1 }; }
let alandaMi = () => false;   
function balon(takip, metin, opt) {
  opt = opt || {};
  if (!opt.ozel && alandaMi()) return;   
  S.balonlar = S.balonlar.filter(b => { if (opt.kim && b.kim === opt.kim) { b.el.remove(); return false; } return true; });
  const el = document.createElement('div'); el.className = 'ma3b-balon';
  el.innerHTML = (opt.ikon != null ? '<span class="ma3b-balon-ikon">' + (IKON.alet[opt.ikon] || '') + '</span>' : '') + '<span>' + esc(metin) + '</span>';
  if (opt.renk) el.style.background = opt.renk;
  ETK.appendChild(el);
  const t = typeof takip === 'function' ? takip : () => takip;
  S.balonlar.push({ el, takip: t, bitis: S.t + (opt.sure || 3.6), kim: opt.kim || '' });
}
const yerBalon = (q, ek, metin, opt) => balon(new V3(q.x, q.y + ek, q.z), metin, opt);
function balonlarTik() {
  S.balonlar = S.balonlar.filter(b => {
    if (S.t > b.bitis) { b.el.remove(); return false; }
    const e = ekranda(b.takip());
    if (!e) { b.el.style.display = 'none'; return true; }
    b.el.style.display = ''; b.el.style.transform = 'translate(' + Math.round(e.x) + 'px,' + Math.round(e.y) + 'px) translate(-50%,-100%)';
    return true;
  });
}
const IPUCU = document.createElement('div'); IPUCU.className = 'ma3b-ipucu'; IPUCU.hidden = true; ETK.appendChild(IPUCU);
const OK_EL = document.createElement('div'); OK_EL.className = 'ma3b-kenar-ok'; OK_EL.hidden = true; ETK.appendChild(OK_EL);
const EVKART = document.createElement('canvas'); EVKART.className = 'ma3b-evkart'; EVKART.width = 300; EVKART.height = 108; EVKART.hidden = true; ETK.appendChild(EVKART);
const SALTER_NO = [0, 1, 2].map(() => { const e = document.createElement('div'); e.className = 'ma3b-salterno'; e.hidden = true; ETK.appendChild(e); return e; });
const BEN_ETIKET = document.createElement('div'); BEN_ETIKET.className = 'ma3b-ad ben'; BEN_ETIKET.hidden = true; ETK.appendChild(BEN_ETIKET);
const HARITA_DUG = document.createElement('button'); HARITA_DUG.type = 'button'; HARITA_DUG.className = 'ma3b-harita-dug'; HARITA_DUG.hidden = true; HARITA_DUG.setAttribute('aria-label', 'Harita (M)');
HARITA_DUG.innerHTML = '<svg viewBox="0 0 24 24"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" fill="#fff6dc" stroke="#7a4b25" stroke-width="1.4"/><path d="M9 4v14M15 6v14" stroke="#c9b48a"/></svg>';
HARITA_DUG.addEventListener('click', () => haritaAc());
KOK.appendChild(HARITA_DUG);

const HEDEF = new THREE.Group();
{ const m = new THREE.MeshBasicMaterial({ color: '#ffd23f' }); const k = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.75, 4), m); k.rotation.x = Math.PI; HEDEF.add(k); const c = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.55, 0.3), m); c.position.y = 0.6; HEDEF.add(c); }
HEDEF.visible = false; scene.add(HEDEF);

const ISIK_U = { zaman: { value: 0 } };
const HEDEF_SUTUN = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.7, 12, 20, 1, true).translate(0, 6, 0), new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: ISIK_U,
  vertexShader: 'varying float vY; void main(){ vY = position.y; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'uniform float zaman; varying float vY; void main(){ float u = clamp(vY/12.0, 0.0, 1.0); float a = pow(1.0-u, 1.6) * 0.45 * (0.85 + 0.15*sin(zaman*2.0)); gl_FragColor = vec4(1.0, 0.86, 0.45, a); }',
}));
HEDEF_SUTUN.visible = false; scene.add(HEDEF_SUTUN);
const HEDEF_HALKA = new THREE.Mesh(new THREE.RingGeometry(0.7, 0.95, 28), new THREE.MeshBasicMaterial({ color: '#ffd36b', transparent: true, opacity: 0.65, depthWrite: false }));
HEDEF_HALKA.rotation.x = -Math.PI / 2; HEDEF_HALKA.visible = false; scene.add(HEDEF_HALKA);

const MEYVE_SUTUN = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.6, 14, 20, 1, true).translate(0, 7, 0), new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: ISIK_U,
  vertexShader: 'varying float vY; void main(){ vY = position.y; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'uniform float zaman; varying float vY; void main(){ float u = clamp(vY/14.0, 0.0, 1.0); float a = pow(1.0-u, 1.4) * 0.42 * (0.8 + 0.2*sin(zaman*2.6)); gl_FragColor = vec4(1.0, 0.62, 0.42, a); }',
}));
MEYVE_SUTUN.visible = false; scene.add(MEYVE_SUTUN);
let meyveSutunT = 0;
function meyveSutunTik(dt, t) {
  if (!ISLAK.usudu || S.ekran !== 'oyun') { MEYVE_SUTUN.visible = false; return; }
  meyveSutunT -= dt; if (meyveSutunT <= 0) { meyveSutunT = 1; const a = enYakinMeyve(); if (a) { MEYVE_SUTUN.position.set(a.x, a.y, a.z); MEYVE_SUTUN.visible = true; } }
  
  if (BEN && BEN.grup.visible) { BEN.grup.position.x += Math.sin(t * 47) * 0.025; BEN.grup.position.z += Math.cos(t * 41) * 0.02; }
}

const PARC = { n: 400, i: 0, l: [] };
{
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PARC.n * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(PARC.n * 3), 3));
  PARC.m = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.22, vertexColors: true, transparent: true, depthWrite: false })); PARC.m.frustumCulled = false; scene.add(PARC.m);
  for (let i = 0; i < PARC.n; i++) PARC.l.push({ o: 0, x: 0, y: -999, z: 0, vx: 0, vy: 0, vz: 0, g: 0 });
}
const _c = new THREE.Color();
function parcEkle(x, y, z, vx, vy, vz, renk, g) { const p = PARC.l[PARC.i++ % PARC.n]; Object.assign(p, { x, y, z, vx, vy, vz, o: 1, g }); _c.set(renk); const c = PARC.m.geometry.attributes.color; c.setXYZ(PARC.l.indexOf(p), _c.r, _c.g, _c.b); }
function parilti(x, y, z, n, renk) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, b = Math.random() * 3.14, h = 1.5 + Math.random() * 3; parcEkle(x, y, z, Math.cos(a) * Math.sin(b) * h, Math.cos(b) * h + 1, Math.sin(a) * Math.sin(b) * h, renk || '#ffd666', 2); } }
function sicrat(x, y, z) { for (let i = 0; i < 24; i++) { const a = Math.random() * 6.28; parcEkle(x, y + 0.1, z, Math.cos(a) * 1.5, 3 + Math.random() * 3, Math.sin(a) * 1.5, '#c8f0ff', 9); } }
function parcTik(dt) {
  const p = PARC.m.geometry.attributes.position;
  PARC.l.forEach((q, i) => { if (q.o <= 0) { p.setXYZ(i, 0, -999, 0); return; } q.vy -= q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.o -= dt * 0.9; p.setXYZ(i, q.x, q.y, q.z); });
  p.needsUpdate = true; PARC.m.geometry.attributes.color.needsUpdate = true;
}

let EFEKT_AZALT = false;
try { EFEKT_AZALT = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || localStorage.getItem('madEfektAzalt') === '1'; } catch (e) {  }
const BBM = bbKur(scene, { yukseklik, KAR, parilti: (x, y, z, n, r) => parilti(x, y, z, n, r), azalt: EFEKT_AZALT });

let PARKUR_EKIP = false;
const PARKUR = parkurKur(scene, { zemin: (x, z) => zeminBul(x, z, 200)[0], kuru: (x, z) => enYakinKuru(x, z), parilti: (x, y, z, n, r) => parilti(x, y, z, n, r) });
const ykAcik = () => false;   /* kopyada yönetici kısayolu yok */   
const PARKUR_ROZET = new THREE.Mesh(new THREE.OctahedronGeometry(0.55), new THREE.MeshBasicMaterial({ color: '#ffd36b' }));
PARKUR_ROZET.visible = false; scene.add(PARKUR_ROZET);
let parkurRozetT = -1;
function parkurEkipKonum() { const e = [{ x: P.x, z: P.z }]; for (const [, u] of S.uzak) if (u.m3 && u.b === B3 && u.ae) e.push({ x: u.m3.x, z: u.m3.z }); return e; }

function parkurKilavuzMu() { for (const [, u] of S.uzak) if (u.m3 && u.b === B3 && u.ae && String(u.id) < String(S.ben)) return false; return true; }
function parkurTik(dt) {
  if (S.ekran !== 'oyun') return;
  if (parkurRozetT >= 0) {
    parkurRozetT += dt; const k = parkurRozetT / 3.5;
    if (k >= 1) { parkurRozetT = -1; PARKUR_ROZET.visible = false; }
    else { PARKUR_ROZET.visible = true; PARKUR_ROZET.position.set(P.x, P.y + 3.2 + Math.sin(S.t * 3) * 0.2, P.z); PARKUR_ROZET.rotation.y += dt * 2; }
  }
  if (!PARKUR.aktif()) return;
  for (const e of PARKUR.tik(dt, S.t, parkurEkipKonum())) parkurOlay(e);
}
function parkurOlay(e) {
  if (e.tur === 'yandi') { const y = yukseklik(e.konum.x, e.konum.z) + 1.5; parilti(e.konum.x, y, e.konum.z, 24, '#ffd36b'); Ses.cal('tik'); }
  else if (e.tur === 'sira') { toast('Sıra başka', 'bilgi'); Ses.cal('yanlis'); }
  else if (e.tur === 'parkur_bitti') { toast('Parkur tamam!', 'bilgi'); parkurRozetT = 0; parilti(P.x, P.y + 1.4, P.z, 60); Ses.cal('basari'); }
  else if (e.tur === 'hepsi_bitti') { toast('Tüm parkurlar tamam!', 'bilgi'); parkurRozetT = 0; parilti(P.x, P.y + 1.4, P.z, 80); Ses.cal('basari'); }
}
alandaMi = () => S.ekran === 'oyun' && BBM.icinde(P.x, P.z);
function bbVeri(j) {
  if (!j.bb) return;
  const ol = BBM.veri(j.bb), b = j.bb;
  if (!ol || !ol.yeni || !b.ben || !BBM.icinde(P.x, P.z) || S.ekran !== 'oyun') return;
  if (ol.faz === 'geri') Ses.cal('hazir');
  else if (ol.faz === 'soru' && b.soru) {
    Ses.cal('zarf');
    const id = 'bb_' + b.soru.i; if (R.sesVar(id)) R.soyle(id, { oncelik: 2 });   
    else if (R.sesVar('bb_yuru')) R.soyle('bb_yuru', { oncelik: 2 });   
    if (b.n === 1 && b.sira === 1) { balon(() => new V3(PB.x, PB.y + 0.7, PB.z), 'Ben de düşünüyorum. Kararı sen ver!', { kim: 'npc', sure: 4, ozel: true }); }   
  } else if (ol.faz === 'sonuc') {
    Ses.cal(ol.artti ? 'basari' : 'tik');
    const id = 'bb_' + (b.soru ? b.soru.i : '') + '_a'; if (R.sesVar(id)) R.soyle(id, { oncelik: 2 });
    if (ol.tamam) { BBM.kutla(S.t); R.soyle('bb_isik', { oncelik: 1 }); }
    else if (ol.artti && !EFEKT_AZALT) { const f = BBM.BB.fener; parilti(f.x, yukseklik(f.x, f.z) + 7.2, f.z, 16, '#ffd36b'); }   
    const sik = BBM.sikOf(P.x, P.z);   
    if (sik >= 0) { const sid = sik === b.dogru ? 'bb_dogru' : 'bb_yanlis'; if (R.sesVar(sid)) R.soyle(sid, { oncelik: 2 }); }
  }
}
function bbTik() {
  if (S.ekran !== 'oyun' || !BBM.icinde(P.x, P.z)) return;
  O.ilkKezOgret('bb', { tus: '', dokun: 'Çubukla yürü', metin: 'Halkada bekle. Soru gelince doğru resmin üstüne yürü.', rehber: R.sesVar('bb_gel') ? 'bb_gel' : '', sure: 6 });
  if (BBM.faz() === 'soru' && BBM.sikOf(P.x, P.z) >= 0) O.ogretimTamam('bb');
}
function kusSurusu() { for (let i = 0; i < 30; i++) parcEkle(P.x + (Math.random() - 0.5) * 20, P.y + 4 + Math.random() * 3, P.z + (Math.random() - 0.5) * 20, 3 + Math.random() * 2, 2 + Math.random(), 1, '#ffffff', 0); }

function karakterOnizle(cv, i) {
  const g = cv.getContext('2d'), K = KAR[i], w = cv.width, h = cv.height;
  g.clearRect(0, 0, w, h); const s = Math.min(w, h) / 64, bs = K.boy || 1; g.save(); g.translate(w / 2, h * 0.95); g.scale(s * bs, s * bs);
  g.fillStyle = K.pantolon; g.fillRect(-7, -22, 6, 20); g.fillRect(1, -22, 6, 20);
  g.fillStyle = K.ayakkabi || '#ffffff'; g.fillRect(-8, -3, 7, 3); g.fillRect(1, -3, 7, 3);
  if (K.taban) { g.fillStyle = K.taban; g.fillRect(-8.5, -0.2, 8, 1); g.fillRect(0.5, -0.2, 8, 1); }
  if (K.corap) { g.fillStyle = K.corap; g.fillRect(-8, -5, 7, 2); g.fillRect(1, -5, 7, 2); }
  g.fillStyle = K.gomlek; g.beginPath(); g.moveTo(-10, -22); g.lineTo(10, -22); g.lineTo(8, -40); g.lineTo(-8, -40); g.closePath(); g.fill();
  if (K.cep) { g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(-5, -30, 10, 4); }
  if (K.serit) { g.fillStyle = K.serit; g.fillRect(-7.8, -21, 1, 18); g.fillRect(6.8, -21, 1, 18); }
  if (K.kapuson) { g.fillStyle = K.kapuson; g.beginPath(); g.ellipse(0, -41, 10, 6, 0, 0, 6.28); g.fill(); }
  g.fillStyle = K.ten; g.beginPath(); g.arc(0, -50, 11, 0, 6.28); g.fill();
  g.fillStyle = K.sac; g.beginPath(); g.arc(0, -52, 11.5, Math.PI, 0); g.fill();
  if (K.sacStil === 'yana' || K.sacStil === 'uzunYana') { g.beginPath(); g.ellipse(-3, -56, 7, 2.6, -0.4, 0, 6.28); g.fill(); }
  g.fillStyle = '#16243a'; g.beginPath(); g.arc(-4, -49, 1.6, 0, 6.28); g.arc(4, -49, 1.6, 0, 6.28); g.fill();
  if (K.gozluk) { g.strokeStyle = K.gozluk; g.lineWidth = 1.1; g.beginPath(); g.arc(-4, -49, 3.3, 0, 6.28); g.arc(4, -49, 3.3, 0, 6.28); g.moveTo(-0.7, -49); g.lineTo(0.7, -49); g.stroke(); }
  if (K.toka) { g.fillStyle = K.toka; g.fillRect(5, -56, 4.5, 2); }
  if (K.kulaklikBoyun) { g.strokeStyle = '#121216'; g.lineWidth = 2.2; g.beginPath(); g.arc(0, -40, 10, 0.2, Math.PI - 0.2); g.stroke(); g.fillStyle = '#121216'; g.beginPath(); g.arc(-7, -37, 3, 0, 6.28); g.arc(7, -37, 3, 0, 6.28); g.fill(); }
  g.restore();
}

let baglam = null;
const bulguAlindi = kod => B.gorev.defter.some(b => B.gorev.bulgular[b].dal === kod && S.ilerleme[b]);
function baglamSoyle(id, kod) {
  const d = dalNo(kod);
  baglam = { id, gecerli: id === 'alet_degis' ? () => S.alet !== d && aletSecilebilir(d) && !bulguAlindi(kod) : () => !aletSecilebilir(d) && !bulguAlindi(kod) };
  R.soyle(id, { oncelik: 1 });
}
function baglamKontrol() {
  if (!baglam || !R || R.caliyor() !== baglam.id || baglam.gecerli()) return;
  baglam = null; R.dur();
  const a = suankiAdim(); if (a) R.soyle(adimRehber(a), { oncelik: 2 });
}
function aletGerekli(kod, q) {
  const d = DAL[dalNo(kod)];
  yerBalon(q, 0, d.alet + ' gerekli', { ikon: dalNo(kod), kim: 'uyari', sure: 3 });
  Ses.cal('yanlis');
  if (!R) return;
  baglamSoyle(aletSecilebilir(dalNo(kod)) ? 'alet_degis' : 'alet_arkadas', kod);
  aletDugmeNabiz(dalNo(kod));
}
const izHepsi = () => ['iz1', 'iz2', 'iz3'].every(b => S.ilerleme[b]);
const anahtarYerde = () => !S.ilerleme.kapi_suevi && !(S.ns.anahtar && (S.ns.anahtar[0] || S.ns.anahtar[3])) && P.tut !== 'anahtar';

const anahtarYer = () => {
  const n = S.ns.anahtar;
  if (n && !n[0] && !n[3] && Number.isFinite(n[1]) && Number.isFinite(n[2])) {
    const x = n[1] / 4 - 1000, z = n[2] / 4;
    if (Math.abs(x) < 1000 && Math.abs(z) < 600) return { x, y: zeminBul(x, z, 200)[0] + 0.3, z };
  }
  return { x: DUNYA.raf.x, y: DUNYA.raf.y, z: DUNYA.raf.z };
};
function uzakYer(id) { const u = S.uzak.get(id); return u && u.m3 ? u.m3 : null; }

function hedefNokta() {
  const a = suankiAdim(); if (!a) return null;
  const disarida = !icerde(P.x, P.z), izVar = ['iz1', 'iz2', 'iz3'].some(b => S.ilerleme[b]);
  let en = null, enD = 1e9;
  for (const h of a.hedef) {
    let p = null, onc = 0;
    if (h[0] === '@') {
      const id = h.slice(1), n = S.ns[id];
      if (P.tut === id) continue;
      if (n && n[0]) p = uzakYer(n[0]); else if (!(n && n[3])) p = anahtarYer();
      onc = 1;
    } else if (h[0] === '#') {
      const k = KAPI[h.slice(1)]; if (P.kol) continue;
      const kp = { x: SE.ic, y: SE.y, z: 360 };
      if (a.id === 'ikili') { if (!kapiAcikMi(k)) continue; p = kp; onc = 2; }
      else { if (!disarida || S.ilerleme.kapi_ikili2 || S.tek) continue; p = kp; onc = 4; }
    } else {
      const n = NOKTA[h]; if (!n) continue;
      if (n.tur === 'bulgu' && S.ilerleme[n.bulgu]) continue;
      if (n.id === 'nine' && (izVar || S.izBasladi) && !izHepsi()) continue; 
      if (n.tur === 'iz' && (S.ilerleme[n.bayrak] || S.ilerleme.b_sos || !(S.izBasladi || izVar))) continue;
      if (n.tur === 'kilit' && P.tut !== 'anahtar') continue;
      if (n.id === 'kol' && (P.kol || S.bot.kol || S.bot.hedefKol === 'ikili' || kapiAcikMi(KAPI[n.kapi]))) continue; 
      if (n.id === 'kol_ic' && (disarida || P.kol || S.ilerleme.kapi_ikili2 || S.tek || !S.ilerleme.kapi_ikili || tutuluyor('ikili_ic'))) continue;
      if (n.id === 'prob' && (disarida || DAL[S.alet].kod !== 'fen' || S.tek || tutuluyor('prob'))) continue;
      if (n.tur === 'salter' && (disarida || P.kol || (!S.tek && DAL[S.alet].kod === 'fen'))) continue;
      if (n.id === 'panel' && disarida) continue;
      p = noktaYer(n.id);
      if (n.tur === 'kilit' || n.id === 'kol_ic') onc = 3;
    }
    if (!p) continue;
    const d = Math.hypot(p.x - P.x, p.z - P.z) - onc * 100000;
    if (d < enD) { enD = d; en = p; }
  }
  return en;
}
function yakinEtkilesim() {
  let en = null, enD = 1e9;
  const al = (q, r, nesne) => { const dh = Math.hypot(q.x - P.x, q.z - P.z), dy = Math.abs(q.y - P.y); if (dh < r && dy < 2.4) { const d = dh + dy * 0.3; if (d < enD) { enD = d; en = Object.assign(nesne, { q }); } } };
  B.nokta.forEach(n => {
    const q = noktaYer(n.id); if (!q) return;
    const r = n.tur === 'not' ? 1.7 : n.tur === 'kol' || n.tur === 'salter' ? 1.5 : n.tur === 'iz' ? 3.2 : 2.6;
    if (n.tur === 'kol') {
      if (n.id === 'kol' && S.ilerleme[KAPI[n.kapi].bayrak]) return;
      if (n.id === 'kol_ic' && (!S.ilerleme.kapi_ikili || S.ilerleme.kapi_ikili2 || S.tek)) return;
      if (n.id === 'prob' && S.ilerleme.salter) return;
      if (n.kol !== P.kol && tutanlar(n.kol).some(x => x !== 'ben')) return;
    }
    if (n.tur === 'kilit' && S.ilerleme[KAPI[n.kapi].bayrak]) return;
    if ((n.tur === 'gorev' && S.ilerleme[n.bayrak]) || (n.tur === 'bulgu' && (!S.ilerleme.zarf || S.ilerleme[n.bulgu] || (n.gerek && !S.ilerleme[n.gerek])))) { al(q, r, { tur: 'sohbet', n }); return; }
    if (n.tur === 'iz' && (!S.ilerleme.zarf || S.ilerleme[n.bayrak] || S.ilerleme.b_sos)) return;
    if (n.tur === 'salter' && S.ilerleme.salter) return;
    if (n.tur === 'not' && S.ilerleme[n.id]) return;
    al(q, r, { tur: n.tur, n });
  });
  if (!P.tut && anahtarYerde()) al(anahtarYer(), 2.2, { tur: 'nesne', id: 'anahtar' });
  if (DUNYA.can) al(DUNYA.can, 2.6, { tur: 'd_can', n: {} });
  if (!BIN) for (const oy of ['dolap', 'atli']) { const g = DUNYA.binme[oy].giris; al({ x: g.x, y: yukseklik(g.x, g.z), z: g.z }, 3.2, { tur: 'd_bin', n: { oy } }); }
  if (KB.acik) { const n = KBM.yakin(P.x, P.z); if (n) al({ x: n.x, y: n.y, z: n.z }, 3.2, { tur: 'd_kb', n }); }   
  { const q = GEC.kopru.pano; if (Math.abs(q.x - P.x) < 4 && Math.abs(q.z - P.z) < 4) al(q, 2.6, { tur: 'd_kopru', n: { id: 'kopru' } }); }   
  for (const a of DUNYA.meyveAgac || []) { if (Math.abs(a.x - P.x) > 4 || Math.abs(a.z - P.z) > 4) continue; al({ x: a.x, y: a.y, z: a.z }, 2.4, { tur: 'd_meyve', n: { id: 'meyve' } }); }   
  for (const e of DUNYA.ETKI) {
    if (Math.abs(e.x - P.x) > 5 || Math.abs(e.z - P.z) > 5) continue;
    if (e.tur === 'not' && S.ilerleme[e.id]) continue;
    if (e.tur === 'poi' && !e.eylem) continue;
    al(e, e.r, { tur: 'd_' + e.tur, n: e });
  }
  return en;
}
const EYLEM_AD = { sallan: 'Sallan', can: 'Çal', yem: 'Yem koy', su: 'Su iç' };
function etkilesimEtiketi(e) {
  if (BIN) return BIN.bank ? 'Kalk' : 'İn';
  if (!e) return '';
  if (e.tur === 'd_can') return 'Çal';
  if (e.tur === 'd_bin') return 'Bin';
  if (e.tur === 'd_meyve') return 'Meyve ye';
  if (e.tur === 'd_kb') return 'Soru';
  if (e.tur === 'd_kopru') return kopruKurulu() ? 'Bak' : 'Okları diz';
  if (e.tur === 'd_bank') return 'Otur';
  if (e.tur === 'nesne') return 'Anahtarı al';
  if (e.tur === 'kol') return P.kol === e.n.kol ? 'Bırak' : e.n.etiket;
  if (e.tur === 'kilit') return P.tut === 'anahtar' ? 'Anahtarı sok' : 'Kilitli';
  if (e.tur === 'd_not') return 'Oku';
  if (e.tur === 'd_kilitli') return 'Bak';
  if (e.tur === 'd_poi') return EYLEM_AD[e.n.eylem] || 'Bak';
  if (e.tur === 'sohbet' && e.n.tur !== 'sohbet') return 'Konuş';
  return e.n.etiket || 'Bak';
}
let yakin = null, yakinT = 0;
function etkiles() {
  if (!oyunda()) return;
  P.dokundu = true;
  if (BIN) {   
    if (BIN.bank) { bankKalk(); return; }
    if (BIN.durum === 'bin' && !BIN.cik) { BIN.cik = true; yerBalon({ x: P.x, y: P.y, z: P.z }, 2.6, 'En alta gelince ineceksin', { kim: 'npc', sure: 2.8 }); }
    return;
  }
  const e = yakinEtkilesim();
  if (!e) { if (P.tut) O.tasimaIpucu(); else if (P.kol) kolBirak(); return; }   
  if (e.tur !== 'd_bin' && e.tur !== 'd_bank') O.ogretimTamam('E');
  const q = e.q;
  if (e.tur === 'gorev') {
    if (!S.ilerleme[e.n.bayrak]) { yerelBayrak(e.n.bayrak, 'k' + S.k); yerBalon(q, 2.3, 'Size bir zarf var!', { kim: 'npc', sure: 2.5 }); setTimeout(zarfAc, 700); }
    return;
  }
  if (e.tur === 'sohbet') { yerBalon(q, 2.4, O.npcMetni(e.n), { kim: 'npc', sure: 4.2 }); Ses.cal('tik'); return; }
  if (e.tur === 'd_can') { DUNYA.can.t0 = S.t; DUNYA.kacisT = S.t; Ses.cal('can'); parilti(DUNYA.can.x, DUNYA.can.y + 0.8, DUNYA.can.z, 16, '#f2c14e'); return; }
  if (e.tur === 'd_bin') { binmeBas(e.n.oy); O.ogretimTamam('bin'); return; }
  if (e.tur === 'd_meyve') { meyveYe(q); return; }
  if (e.tur === 'd_kb') { kbAc(e.n); return; }
  if (e.tur === 'd_kopru') { if (kopruKurulu()) { yerBalon(q, 2.4, 'Köprü kuruldu!', { kim: 'npc', sure: 2.4 }); return; } kopruAc(); return; }
  if (e.tur === 'd_bank') { oturBas(e.n.bankId); return; }
  if (e.tur === 'bulgu') {
    const b = B.gorev.bulgular[e.n.bulgu];
    if (S.ilerleme[e.n.bulgu]) { yerBalon(q, 2.4, bulguMetni(e.n.bulgu), { kim: 'npc', sure: 4 }); return; }
    if (DAL[S.alet].kod !== b.dal) { aletGerekli(b.dal, { x: q.x, y: q.y + 2.6, z: q.z }); return; }
    if (e.n.mini === 'harita' && !izHepsi()) {
      S.izBasladi = true; Ses.cal('tik');
      yerBalon(q, 2.3, 'Yazın evler doluyor. Haritadaki üç eve bakar mısın?', { kim: 'npc', sure: 4.5 });
      if (R) R.soyle('iz_harita', { oncelik: 2 });
      return;
    }
    if (e.n.mini === 'kayit') { zamanlayiciAc(e.n); return; }   
    if (e.n.mini) { miniAc(e.n.mini, e.n); return; }
    yerelBayrak(e.n.bulgu, 'k' + S.k); bulguGoster(e.n.bulgu, S.k); parilti(q.x, q.y + 1.5, q.z, 26);
    return;
  }
  if (e.tur === 'iz') {
    if (DAL[S.alet].kod !== 'sos') { aletGerekli('sos', { x: q.x, y: q.y + 2.6, z: q.z }); return; }
    const i = ['ev1', 'ev2', 'ev3'].indexOf(e.n.id);
    S.izBasladi = true;
    yerelBayrak(e.n.bayrak, 'k' + S.k);
    S.evKart = { id: e.n.id, i, bas: S.t, bitis: S.t + 5.5 };
    Ses.cal('say'); setTimeout(() => Ses.cal('olcTamam'), 250); parilti(q.x, q.y + 2.5, q.z, 14, '#21b89c');
    if (izHepsi()) setTimeout(() => { if (!S.ilerleme.b_sos) miniAc('harita', NOKTA.nine); }, 2200);
    return;
  }
  if (e.tur === 'not') { notBul(e.n, q); return; }
  if (e.tur === 'd_not') { notBul(e.n, q); return; }
  if (e.tur === 'd_kilitli') {
    yerBalon(q, 2.4, e.n.metin, { kim: 'npc', sure: 5 }); Ses.cal('tik');
    if (R && !S.kilitliSoylendi) { S.kilitliSoylendi = true; R.soyle('kilitli_bolge', { oncelik: 1 }); }
    return;
  }
  if (e.tur === 'd_sergi') { sergiAc(e.n.tezgahId); return; }
  if (e.tur === 'd_parsel') { parselAc(e.n.parselId); return; }
  if (e.tur === 'd_poi') {
    const ev = e.n.eylem;
    if (ev === 'su') { sicrat(q.x, q.y + 0.8, q.z + 0.5); suAc(); } else parilti(q.x, q.y + 1.5, q.z, 14, ev === 'yem' ? '#ffe9a0' : '#ffffff');
    Ses.cal(ev === 'can' ? 'olcTamam' : ev === 'sallan' ? 'zipla' : 'tik');
    return;
  }
  if (e.tur === 'salter') { salterBas(e.n, q); return; }
  if (e.tur === 'nesne') {
    S.yerelBekle[e.id] = S.t + IYIMSER_SN;
    const n0 = NESNE0[e.id];
    S.ns[e.id] = [S.ben || 'ben', n0.x, n0.y, 0]; P.tut = e.id;
    esitleme && esitleme.islem({ t: 'al', n: e.id, x: n0.x, y: n0.y });
    Ses.cal('al'); parilti(P.x, P.y + 1.2, P.z, 12);
    if (P.ustu === DUNYA.asansor.k && P.y > DUNYA.asansor.alt + 3 && tutuluyor('cikrik', true)) kutla('anahtar');
    if (R && !S.ilerleme.kapi_suevi) R.soyle('anahtar_al', { oncelik: 2 });
    return;
  }
  if (e.tur === 'kilit') {
    const k = KAPI[e.n.kapi];
    if (P.tut !== k.anahtar) { yerBalon(q, 2.6, 'Kapı kilitli. Anahtar gerekli.', { kim: 'npc', sure: 3 }); Ses.cal('yanlis'); return; }
    S.yerelBekle[k.anahtar] = S.t + IYIMSER_SN;
    S.ns[k.anahtar] = ['', 0, 0, 1]; P.tut = null;
    
    anahtarAnim = { t: 0, from: ANAHTAR_EL.position.clone(), to: new V3(SE.x0 + (P.x < SE.x0 ? -0.22 : 0.22), SE.y + 1.4, 360.6) }; ANAHTAR_EL.visible = true;
    esitleme && esitleme.islem({ t: 'kullan', n: k.anahtar, f: k.bayrak });
    yerelBayrak(k.bayrak, 'k' + S.k, true);
    Ses.cal('kilit'); parilti(SE.x0, SE.y + 1.5, 360, 24);
    return;
  }
  if (e.tur === 'kol') {
    if (P.kol) { kolBirak(); return; }
    if (S.tek && e.n.kol === 'ikili' && S.bot.hedefKol === 'ikili') { yerBalon(q, 2.4, 'Kolu ben tutarım. Sen kapıdan geç!', { kim: 'npc', sure: 3.5 }); Ses.cal('tik'); return; }
    if (e.n.alet && DAL[S.alet].kod !== e.n.alet) { aletGerekli(e.n.alet, { x: q.x, y: q.y + 2.4, z: q.z }); return; }
    P.kol = e.n.kol; P.x = q.x - 0.7; P.z = q.z; P.yaw = Math.PI / 2; P.vx = P.vz = 0; Ses.cal('kol');
    if (R && e.n.kol === 'ikili') R.soyle('kol_tut', { oncelik: 1 });
  }
}

let etkinlikDk = (() => { const m = /^\d{1,2}:\d{2}$/.test(PARAM.get('etkinlik_saat') || '') ? dakikaCevir(PARAM.get('etkinlik_saat')) : null; return m; })();
let parselT = -9;
const simdiDk = () => { if (etkinlikDk != null) return etkinlikDk; const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const SERGI_SIMGE = {
  damla: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3C9 8 6 11 6 15a6 6 0 0 0 12 0c0-4-3-7-6-12z"/></svg>',
  kus: '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="13" rx="8" ry="5"/><path d="M9 11 3 6l10 4z"/></svg>',
  kitap: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="13" height="18" rx="2"/><path d="M8 8h7M8 12h7M8 16h5" stroke="#fff" stroke-width="1.6" fill="none"/></svg>'
};
function sergiAc(id) {
  const t = SERGI_TEZGAH.find(x => x.id === id); if (!t) return;
  DUNYA.sergi.ortuAc(id);
  const d = sergiOku(); if (!d.ziyaret.includes(id)) { d.ziyaret.push(id); sergiYaz(d); }
  Ses.cal('tik');
  setTimeout(() => sergiKartAc(t), 260);
  if (R && !S.sergiSoylendi) { S.sergiSoylendi = true; R.soyle('sergi_ilk', { oncelik: 1 }); }
}
function sergiKartAc(t) {
  const d = sergiOku(), secili = d.geri[t.id] || '';
  
  const liste = a => '<ul class="ma-sergi-liste">' + a.map(x => '<li>' + esc(x.replace(/^[A-ZÇĞİÖŞÜ]{1,4}\d(\.\d)?\s+/, '')) + '</li>').join('') + '</ul>';
  const damga = SERGI_TEZGAH.map(x => { const acik = d.ziyaret.includes(x.id); return '<span class="ma-sergi-damga' + (acik ? ' acik' : '') + '" aria-label="' + (acik ? 'Gezildi' : 'Henüz gezilmedi') + '">' + SERGI_SIMGE[x.simge] + (acik ? '<i aria-hidden="true">✓</i>' : '') + '</span>'; }).join('');
  const geri = GERI_BILDIRIM.map(g => '<button type="button" class="ma-sergi-geri-dug' + (secili === g.id ? ' secili' : '') + '" data-geri="' + g.id + '" aria-pressed="' + (secili === g.id) + '"><b aria-hidden="true">' + g.simge + '</b><span>' + esc(g.etiket) + '</span></button>').join('');
  
  const m = modal('ma-sergi', '<div class="ma-sergi-kart">' +
    '<div class="ma-sergi-ust"><span class="ma-sergi-simge">' + SERGI_SIMGE[t.simge] + '</span><div><h2>' + esc(t.ad) + '</h2></div></div>' +
    '<p class="ma-sergi-kim">' + esc(t.il) + ' · ' + esc(t.ekip) + ' · ' + esc(t.karakter) + '</p>' +
    '<p class="ma-sergi-sorun"><b>Sorun:</b> ' + esc(t.sorun) + '</p>' +
    '<p class="ma-sergi-yz">' + esc(t.yz) + '</p>' +
    '<p class="ma-sergi-onay">Örnek tezgâh: gerçek ekip ürünü değil.</p>' +
    '<details class="ma-sergi-ayrinti"><summary>Ayrıntı</summary>' +
    '<p class="ma-sergi-kat">' + esc(t.kategori) + '</p>' +
    '<div class="ma-kart-blok"><h3>Öğrenilen beceriler</h3>' + liste(t.beceri) + '</div>' +
    '<div class="ma-kart-blok"><h3>Kullanılan bileşenler</h3>' + liste(t.bilesen) + '</div>' +
    '<div class="ma-sergi-geri" role="group" aria-label="Geri bildirim">' + geri + '</div>' +
    '<p class="ma-sergi-not" hidden></p>' +
    '<div class="ma-sergi-pasaport"><span>Gezdiğiniz tezgâhlar</span>' + damga + '</div>' +
    '' +
    '<button type="button" class="ma-ikincil" data-bildir>Sorun bildir</button>' +
    '<p class="ma-sergi-bildir" hidden>Öğretmeninize söyleyin.</p></details>' +
    '<div class="ma-sergi-alt"><button type="button" class="ma-ikincil" data-kapat>Kapat</button></div></div>');
  m.querySelectorAll('[data-geri]').forEach(b => b.addEventListener('click', () => {
    const d2 = sergiOku(); d2.geri[t.id] = b.dataset.geri; sergiYaz(d2);
    m.querySelectorAll('[data-geri]').forEach(x => { const on = x === b; x.classList.toggle('secili', on); x.setAttribute('aria-pressed', String(on)); });
    const n = m.querySelector('.ma-sergi-not'); n.textContent = 'Seçiminiz bu cihazda kaldı.'; n.hidden = false; Ses.cal('tik');
  }));
  m.querySelector('[data-bildir]').addEventListener('click', () => { m.kapat(); if (window.MaceraGeriBildirim) window.MaceraGeriBildirim('bozuk', 'sergi_' + t.id); });
}
function parselAc(id) {
  const p = ETKINLIK_PARSEL.find(x => x.id === id); if (!p) return;
  const k = ETKINLIK_KALIP[p.kalip];
  const durum = parselAcikMi(p, simdiDk()) ? 'Şu an açık.' : 'Şu an kapalı. Açılış ' + p.saat[0] + '.';
  const m = modal('ma-sergi ma-sergi-parsel', '<div class="ma-sergi-kart">' +
    '<p class="ma-sergi-kat">Şenlik alanı · ' + esc(p.kademe) + '</p><h2>' + esc(p.il) + '</h2>' +
    '<p class="ma-sergi-sorun"><b>' + esc(k.ad) + '</b></p><p>' + esc(k.not) + '</p>' +
    '<p class="ma-sergi-kim">Saat: ' + p.saat[0] + ' – ' + p.saat[1] + '</p>' +
    '<p class="ma-sergi-onay">' + durum + '</p>' +
    '<div class="ma-sergi-alt"><button type="button" class="ma-birincil" data-kapat>Tamam</button><button type="button" class="ma-ikincil" data-bildir>Sorun bildir</button></div></div>');
  m.querySelector('[data-bildir]').addEventListener('click', () => { m.kapat(); if (window.MaceraGeriBildirim) window.MaceraGeriBildirim('bozuk', 'parsel_' + p.id); });
}
function notBul(n, q) {
  yerelBayrak(n.id, 'k' + S.k);
  notGoster(n, S.k);
  Ses.cal('not'); parilti(q.x, q.y + 1.2, q.z, 22, '#ffec96');
  if (R && !S.notSoylendi) { S.notSoylendi = true; R.soyle('not_buldu', { oncelik: 1 }); }
}
let salterYanlisT = 0;
function salterBas(n, q) {
  if (DAL[S.alet].kod !== 'bil') { aletGerekli('bil', { x: q.x, y: q.y + 2.8, z: q.z }); return; }
  if (!tutuluyor('prob')) { yerBalon(q, 2.8, 'Akım yok. Biri ölçüm aletiyle probu tutmalı.', { kim: 'npc', sure: 3.2 }); Ses.cal('yanlis'); if (R && !S.tek && S.t > salterYanlisT) { salterYanlisT = S.t + 12; R.soyle('adim_salter', { oncelik: 1 }); } return; }
  if (S.salterSira.includes(n.no)) return;
  const sira = SALTER_SIRA();
  S.salterSira.push(n.no); Ses.cal('salter');
  const dogru = S.salterSira.every((x, i) => x === sira[i]);
  if (!dogru) {
    setTimeout(() => { S.salterSira = []; }, 450);
    yerBalon(q, 2.8, 'Sıra başka. Işıklara bir daha bakın.', { kim: 'npc', sure: 2.8 }); Ses.cal('yanlis');
    if (R && S.t > salterYanlisT) { salterYanlisT = S.t + 15; R.soyle('salter_yanlis', { oncelik: 1 }); }
    return;
  }
  if (S.salterSira.length === sira.length) { yerelBayrak('salter', 'k' + S.k); Ses.cal('salterTamam'); parilti(q.x, q.y + 2, q.z, 30); kutla('salter'); }
}
function kutla(an) {
  if (S.kutlananlar[an]) return; S.kutlananlar[an] = 1;
  Ses.cal('birlikte');
  parilti(P.x, P.y + 1.4, P.z, 24); parilti(P.x, P.y + 1.4, P.z, 12, '#ff6f91');
  for (const u of S.uzak.values()) if (u.m3) { parilti(u.m3.x, u.m3.y + 1.4, u.m3.z, 18); }
  if (S.tek) parilti(PB.x, PB.y, PB.z, 14, '#7ef0e4');
  balon(() => ustNokta(P, 2.3), S.tek ? 'Pusula ile birlikte!' : 'Birlikte!', { kim: 'kutla', renk: '#ffe9a0', sure: 2.4, ozel: true });
  S.birlikteSay = (S.birlikteSay || 0) + 1;
}
function kolBirak() { if (!P.kol) return; P.kol = null; Ses.cal('kol'); }

let ZAM = null, depoTasmaT = -1, cesmeT = 0;
let ZAM_KADEME = (() => { const k = +PARAM.get('kademe'); return k >= 1 && k <= 4 ? k : 2; })();
const ZAM_KADEME_ELLE = PARAM.has('kademe');      
function zamanlayiciAc(n) {
  if (S.ekran !== 'oyun' || document.querySelector('.ma-modal')) return;
  const d = DAL[dalNo('bil')];
  const m = modal('ma-zam-modal', '<div class="ma-mini-ust" style="--r:' + d.renk + '">' + IKON.alet[dalNo('bil')] + '<b>Su Evi saati</b><span>' + esc(d.alet) + '</span></div>' +
    '<div class="ma-zam"></div><button type="button" class="ma-ikincil ma-zam-sonra" data-kapat>Sonra</button>', { disKapat: false, kapandi: () => { document.body.classList.remove('ma-pano-acik'); if (ZAM && ZAM.m === m) { ZAM.c.kapat(); ZAM = null; } } });
  document.body.classList.add('ma-pano-acik');   
  
  const ids = [String(S.ben || 'ben'), ...[...S.uzak.entries()].filter(([, u]) => u.ae).map(([id]) => String(id))].sort();
  
  const ortak = !!(S.zm && esitleme);
  const uye = ortak ? Math.max(1, Math.min(6, ids.length)) : S.tek ? 1 : Math.max(1, Math.min(6, ids.length));
  const c = zamanlayiciKur(m.querySelector('.ma-zam'), {
    ortak: ortak ? { gonder: op => esitleme && esitleme.islem(Object.assign({ t: 'zam' }, op)), calistir: () => esitleme && esitleme.islem({ t: 'zcal' }) } : null,
    kademe: ortak && S.zm.k ? S.zm.k : ZAM_KADEME, uyeSayisi: uye, benSira: uye > 1 ? Math.max(0, ids.indexOf(String(S.ben || 'ben'))) % uye : 0, tek: S.tek, adimMs: ZAM_HIZ.ms,
    sesCal: ad => Ses.cal(ad), soyle: id => { if (R) R.soyle(id, { oncelik: 2 }); },
    onSonuc(sonuc) {
      if (sonuc === 'tasti') { depoTasmaT = S.t + 5; }
      if (sonuc === 'akti' && !S.ilerleme[n.bulgu]) { yerelBayrak(n.bulgu, 'k' + S.k); if (R) R.soyle('su_akti', { oncelik: 2 }); }
    },
    onBitti() { if (ZAM && ZAM.m === m) m.kapat(); bulguGoster(n.bulgu, S.k); const q = noktaYer(n.id); if (q) parilti(q.x, q.y + 1.5, q.z, 30); parilti(P.x, P.y + 1.4, P.z, 30, '#ff6f91'); }
  });
  ZAM = { m, c, n, ortak };
  if (ortak) c.sunucu(S.zm);
  if (R) { R.soyle('su_zamanlayici', { oncelik: 2 }); if (S.tek) R.soyle('su_pusula_depo', { oncelik: 1 }); }
}
const ZAM_HIZ = { ms: 650 };

const KBM = kimbilirKur(scene, { zemin: (x, z) => zeminBul(x, z, 200)[0], kuru: (x, z) => enYakinKuru(x, z) });
const KB = { acik: false, yuklendi: false, cozum: {}, son: null, kart: null, url: 'yerel/ada_atolye_yayin', cevapUrl: 'yerel/ada_atolye_cevap' };
const KB_SIK = [{ r: '#ff7a59', a: '#ffd9cc', b: 'daire' }, { r: '#16a99a', a: '#c9f2ec', b: 'ucgen' }, { r: '#8b6cf0', a: '#e3dbff', b: 'kare' }];
const kbAnahtar = (e, q) => e + ':' + q;
const kbEkip = () => (S.kg && S.kg.kb ? S.kg.kb : null);
function kbDurum(e, q) { const a = kbAnahtar(e, q), ek = kbEkip(); if (KB.cozum[a]) return { cozuldu: true, s: KB.cozum[a].s, ac: KB.cozum[a].ac, ekip: false }; const x = ek && ek[a]; return x ? { cozuldu: x.d === 1, s: x.s, ekip: true, yanlis: x.d === 0 } : null; }
function kbYukle() { if (!KB.acik || KB.yuklendi) return; KB.yuklendi = true; KBM.ac(KB.url, S.zk | 0, !!S.yk || !(S.zk >= 1)).then(() => kbHalkaGuncelle()); }
function kbHalkaGuncelle() { for (const n of KBM.noktalar()) KBM.cozulduIsaretle(n, n.sorular.every(q => { const d = kbDurum(n.etk.id, q.no); return d && d.cozuldu; })); }
async function kbCevapGonder(e, q, secim) {
  const fd = new FormData();
  fd.append('csrf_token', (window.AdaEsitleme && window.AdaEsitleme.belirtec) || KOK.dataset.csrf);
  fd.append('etkinlik', String(e.id)); fd.append('surum', String(e.surum)); fd.append('soru', String(q.no)); fd.append('secim', String(secim));
  try { const r = await fetch(KB.cevapUrl, { method: 'POST', body: fd, credentials: 'same-origin' }); return await r.json(); } catch (x) { return null; }
}
function kbAc(n) {
  if (S.ekran !== 'oyun' || document.querySelector('.ma-modal')) return;
  const sira = n.sorular.find(q => { const d = kbDurum(n.etk.id, q.no); return !d || !d.cozuldu; }) || n.sorular[n.sorular.length - 1];
  const e = n.etk, q = sira, idx = n.sorular.indexOf(q);
  const m = modal('ma-kb-modal', '<div class="ma-kb-ust"><b>' + esc(e.baslik) + '</b>' + (n.sorular.length > 1 ? '<span class="ma-kb-sira">' + (idx + 1) + ' / ' + n.sorular.length + '</span>' : '') + '</div>' +
    '<p class="ma-kb-soru">' + esc(q.soru) + '</p>' +
    '<div class="ma-kb-birlikte" hidden><canvas width="64" height="64"></canvas><span>Birlikte karar verin</span></div>' +
    '<div class="ma-kb-siklar" role="list">' + q.secenekler.map((c, i) => '<button type="button" class="ma-kb-sik" data-i="' + i + '" style="--r:' + KB_SIK[i].r + ';--a:' + KB_SIK[i].a + '"><i class="ma-kb-bicim ' + KB_SIK[i].b + '"></i><canvas width="120" height="120" aria-hidden="true"></canvas><span>' + esc(c.metin) + '</span></button>').join('') + '</div>' +
    '<p class="ma-kb-geri" aria-live="polite"></p>' +
    '<div class="ma-kb-dug"><button type="button" class="ma-birincil ma-kb-sonraki" hidden>Sıradaki soru</button><button type="button" class="ma-ikincil ma-kb-kapat" data-kapat>Kapat</button></div>',
    { disKapat: false, kapandi: () => { if (KB.kart && KB.kart.m === m) KB.kart = null; } });
  m.querySelectorAll('.ma-kb-sik canvas').forEach((cv, i) => simgeCiz(cv.getContext('2d'), q.secenekler[i].simge, q.secenekler[i].metin, 60, 60, 104));
  simgeCiz(m.querySelector('.ma-kb-birlikte canvas').getContext('2d'), 'ekip', '', 32, 32, 58);
  const geri = m.querySelector('.ma-kb-geri'), sonrakiB = m.querySelector('.ma-kb-sonraki');
  const K = { m, n, e, q, bekliyor: false, yanlis: new Set(), ekipGosterildi: '' };
  KB.kart = K;
  const goster = (metin, sinif) => { geri.textContent = metin || ''; geri.className = 'ma-kb-geri' + (sinif ? ' ' + sinif : ''); };
  function bitti(s, ac, ekipten) {
    m.querySelectorAll('.ma-kb-sik').forEach((b, i) => { b.disabled = true; b.classList.toggle('dogru', i === s); });
    goster((ekipten ? 'Ekibiniz buldu! ' : 'Doğru! ') + (ac || ''), 'iyi');
    if (R && R.balon) R.balon((ekipten ? 'Ekibiniz buldu! ' : 'Doğru! ') + (ac || ''), 7000);
    const kalan = n.sorular.some(x => x !== q && !(kbDurum(e.id, x.no) || {}).cozuldu);
    sonrakiB.hidden = !kalan;
    kbHalkaGuncelle(); parilti(n.x, n.y + 1.5, n.z, 24, '#ffd36b');
  }
  K.ekipGuncelle = async () => {   
    const d = kbDurum(e.id, q.no); if (!d || !d.ekip) return;
    const imza = d.s + ':' + (d.cozuldu ? 1 : 0); if (imza === K.ekipGosterildi) return; K.ekipGosterildi = imza;
    const b = m.querySelector('.ma-kb-sik[data-i="' + d.s + '"]'); if (b) b.classList.add('ekip');
    if (d.cozuldu) { const j = await kbCevapGonder(e, q, d.s); if (j && j.success && j.dogru) { KB.cozum[kbAnahtar(e.id, q.no)] = { s: d.s, ac: j.aciklama }; bitti(d.s, j.aciklama, true); } }
    else if (b && !K.yanlis.has(d.s)) { K.yanlis.add(d.s); b.classList.add('yanlis'); b.disabled = true; goster('Ekibiniz bunu denedi. Yine deneyin!', 'tekrar'); }
  };
  m.querySelector('.ma-kb-siklar').addEventListener('click', async ev => {
    const b = ev.target.closest('.ma-kb-sik'); if (!b || b.disabled || K.bekliyor) return;
    const i = +b.dataset.i; K.bekliyor = true; Ses.cal('tik'); goster('…');
    const j = await kbCevapGonder(e, q, i); K.bekliyor = false;
    if (!j || (!j.success && j.kod === 'hiz')) { goster('Biraz bekleyin.', 'tekrar'); return; }
    if (!j.success && j.kod === 'surum') { m.kapat(); toast('Sorular güncellendi', 'bilgi'); KB.yuklendi = false; KBM.kapat(); kbYukle(); return; }
    if (!j.success) { goster(j.message || 'Şimdi olmadı.', 'tekrar'); return; }
    if (esitleme && S.kg) esitleme.islem({ t: 'kb', e: e.id, v: e.surum, q: q.no, s: i });   
    if (j.dogru) { KB.cozum[kbAnahtar(e.id, q.no)] = { s: i, ac: j.aciklama }; Ses.cal('basari'); bitti(i, j.aciklama, false); }
    else { K.yanlis.add(i); b.classList.add('yanlis'); b.disabled = true; Ses.cal('yanlis'); goster('Yine dene!', 'tekrar'); if (R && R.balon) R.balon('Yine dene! Bir daha düşünelim.', 4000); }
  });
  sonrakiB.addEventListener('click', () => { m.kapat(); let k = 0; const dene = () => { if (document.querySelector('.ma-modal') && k++ < 30) setTimeout(dene, 50); else kbAc(n); }; setTimeout(dene, 50); });   
  const d0 = kbDurum(e.id, q.no);
  if (d0 && d0.cozuldu && !d0.ekip) bitti(d0.s, d0.ac, false); else K.ekipGuncelle();
  if (R && R.balon && !(d0 && d0.cozuldu)) { if (R.dur) R.dur(); R.balon(q.soru, 8000); }   
  O.ilkKezOgret('kimbilir', { tus: '', dokun: 'Bir resme dokun', metin: 'Soruyu okuyun, birlikte konuşun, bir resme dokunun.', sure: 6 });
  kbBirlikte();
}
function kbBirlikte() {   
  const K = KB.kart; if (!K) return;
  let var_ = false; for (const [, u] of S.uzak) if (u.ae && u.m3 && Math.hypot(u.m3.x - K.n.x, u.m3.z - K.n.z) < 10) var_ = true;
  const el = K.m.querySelector('.ma-kb-birlikte'); if (el) el.hidden = !var_;
}
function kbTik() {
  if (!KB.acik || S.ekran !== 'oyun') return;
  KBM.tik(S.t);
  const n = KBM.yakin(P.x, P.z);
  const an = n ? n.etk.id + ':' + n.yer : null;   
  if (n && an !== KB.son && !document.querySelector('.ma-modal') && oyunda()) { KB.son = an; kbAc(n); }
  if (!n) KB.son = null;
  if (KB.kart) kbBirlikte();
}

let KOP = null;
const KOPRU = { kalici: false, kademe: 0, dusT: -1, dusH: null, indirT: -1, kd: 0, yanlis: 0, ipucu: '' };   
const kopruKademe = () => (S.kg && S.kg.kopru && S.kg.kopru.k ? (S.kg.kopru.k === 1 ? 1 : 2) : (ZAM_KADEME === 1 ? 1 : 2));
const kopruKurulu = () => !!(S.ilerleme.g_kopru || (S.kg && S.kg.kopru && S.kg.kopru.b));
function kopruAc() {
  if (S.ekran !== 'oyun' || document.querySelector('.ma-modal')) return;
  const m = modal('ma-zam-modal ma-kopru-modal', '<div class="ma-mini-ust" style="--r:#21b89c"><b>Kırık köprü</b><span>Ok kartları</span></div>' +
    '<div class="ma-zam"></div><button type="button" class="ma-ikincil ma-zam-sonra" data-kapat>Sonra</button>', { disKapat: false, kapandi: () => { document.body.classList.remove('ma-pano-acik'); if (KOP && KOP.m === m) { if (!KOP.ortak) { const d = KOP.c.durum(); KOPRU.yanlis = d.yanlis; KOPRU.ipucu = d.ipucu; } KOP.c.kapat(); KOP = null; } } });
  document.body.classList.add('ma-pano-acik');
  const ids = [String(S.ben || 'ben'), ...[...S.uzak.entries()].filter(([, u]) => u.ae).map(([id]) => String(id))].sort();
  const ortak = !!(S.kg && S.kg.kopru && esitleme);
  const uye = S.tek && !ortak ? 1 : Math.max(1, Math.min(6, ids.length));
  const kad = kopruKademe();
  const c = kartGoreviKur(m.querySelector('.ma-zam'), {
    ortak: ortak ? { gonder: op => esitleme && esitleme.islem(Object.assign({ t: 'zam', g: 'kopru' }, op)), calistir: () => esitleme && esitleme.islem({ t: 'zcal', g: 'kopru' }) } : null,
    kademe: kad, yanlis0: ortak ? 0 : KOPRU.yanlis, ipucu0: ortak ? '' : KOPRU.ipucu, uyeSayisi: uye, benSira: uye > 1 ? Math.max(0, ids.indexOf(String(S.ben || 'ben'))) % uye : 0, tek: S.tek, adimMs: ZAM_HIZ.ms,
    sesCal: ad => Ses.cal(ad), soyle: id => { if (R) R.soyle(id, { oncelik: 2 }); },
    onBasla() { GEC.kopru.indir(); KOPRU.indirT = -1; },
    onAdim(a) { if (a.hucre && !a.gecersiz) GEC.kopru.kaldir(a.hucre[0], a.hucre[1]); },
    onSonuc(sonuc, r) {
      if (sonuc === 'akti') { r.cikis.forEach(([a, b]) => GEC.kopru.kaldir(a, b)); if (!S.ilerleme.g_kopru) yerelBayrak('g_kopru', 'k' + S.k); kopruKaliciKur(); if (R) R.soyle('kopru_kuruldu', { oncelik: 2 }); return; }
      
      const son = r.yol.length ? r.yol[r.yol.length - 1] : [-1, 1];
      KOPRU.dusT = S.t + 2.2; KOPRU.dusH = { son, hata: r.sonGorsel.hata || [son[0] + 1, son[1]] }; KOPRU.indirT = S.t + 4.5;
    },
    onBitti() { if (KOP && KOP.m === m) m.kapat(); const q = GEC.kopru.pano; parilti(q.x, q.y + 1.5, q.z, 30); parilti(P.x, P.y + 1.4, P.z, 30, '#7ef0e4'); }
   }, KOPRU_GOREV);
  KOP = { m, c, ortak, kad };
  if (ortak) c.sunucu(S.kg.kopru);
  if (R) R.soyle('kopru_pano', { oncelik: 2 });
  GEC.kopru.kademe(KOPRU_KADEME[kad]);
}
function kopruKaliciKur() {
  const K = KOPRU_KADEME[kopruKademe()], r = kopruCalistir(K.dogru.map(kartTip), K);
  GEC.kopru.kademe(K);
  r.yol.concat(r.cikis).forEach(([a, b]) => GEC.kopru.kaldir(a, b, true));
  KOPRU.kalici = true;
}

function kopruDus(d) {
  Ses.cal('su'); sicrat(P.x, GEC.kopru.SU, P.z); islakEkle();
  const k = d < 0 ? GEC.kopru.kiyiA() : GEC.kopru.kiyiB(1); yerlestir(k.x, k.z, GEC.kopru.yon);
  if (S.t > suUyariT) { suUyariT = S.t + 25; R && R.soyle('su_dustu', { oncelik: 1 }); }
}
function kopruTik(dt) {
  GEC.kopru.tik(dt);
  const kad = kopruKademe(); if (kad !== KOPRU.kd) { KOPRU.kd = kad; GEC.kopru.kademe(KOPRU_KADEME[kad]); }
  if (!KOPRU.kalici && kopruKurulu()) kopruKaliciKur();
  if (KOPRU.dusT > 0 && S.t >= KOPRU.dusT) {   
    const h = KOPRU.dusH; KOPRU.dusT = -1; KOPRU.dusH = null;
    if (KOP) KOP.m.kapat();
    const q = GEC.kopru.hucre(h.son[0], h.son[1]); yerlestir(q.x, q.z, GEC.kopru.yon);
    KOPRU.dusT2 = S.t + 0.8; KOPRU.dusYer = GEC.kopru.dus(h.hata[0], h.hata[1]);
  }
  if (KOPRU.dusT2 > 0 && S.t >= KOPRU.dusT2) { KOPRU.dusT2 = -1; const q = KOPRU.dusYer; P.x = q.x; P.z = q.z; P.y = q.y; kopruDus(-1); }
  if (KOPRU.indirT > 0 && S.t >= KOPRU.indirT && !(KOP && KOP.c.durum().calisiyor)) { KOPRU.indirT = -1; if (!KOPRU.kalici) GEC.kopru.indir(); }
  
  const q = GEC.kopru.pano;
  if (!KOPRU.kalici && !KOPRU.soylendi && Math.abs(q.x - P.x) < 9 && Math.abs(q.z - P.z) < 9) {
    KOPRU.soylendi = true;
    O.ilkKezOgret('kopru', { tus: 'E', dokun: 'Panoya gidip E\'ye dokun', metin: 'Taş panoda okları diz, köprü taşları yükselsin.', vurgu: '.ma-e', rehber: 'kopru_pano', sure: 6 });
  }
}

const RITIM = { soylendi: false, son: [], tasT: -9, dusSay: 0 };
function ritimTik(dt) {
  const ev = GEC.golet.tik(dt, DUNYA.sunucuSn());   
  if (ev.length) RITIM.son = ev;
  if (P.ustu && GEC.golet.ritim.some(r => r.k === P.ustu)) RITIM.tasT = S.t;   
  const g = GEC.golet.ritim[0];
  if (!RITIM.soylendi && Math.hypot(g.x - P.x, g.z - P.z) < 10) {
    RITIM.soylendi = true;
    O.ilkKezOgret('ritim', { tus: '', dokun: 'Kurbağayı izle', metin: 'Zıpla, zıpla, dur! Turuncu taşta bekle.', rehber: 'golet_ritim', sure: 6 });
  }
}

function suEviSonucTik(dt) {
  if (DUNYA.flama) DUNYA.flama.visible = !!S.ilerleme.b_bil;
  if (depoTasmaT > S.t && Math.random() < dt * 12) { const yd = yukseklik(-560, 300); const a = Math.random() * 6.28; parcEkle(-560 + Math.cos(a) * 2.3, yd + 9.4, 300 + Math.sin(a) * 2.3, Math.cos(a) * 0.8, 0.5, Math.sin(a) * 0.8, '#9fdcff', 7); }
  if (S.ilerleme.b_bil && Math.hypot(P.x + 600, P.z - 340) < 120) { cesmeT -= dt; if (cesmeT <= 0) { cesmeT = 0.3; const yc = yukseklik(-600, 340) + 1.9; for (let i = 0; i < 6; i++) { const a = Math.random() * 6.28; parcEkle(-600, yc, 340, Math.cos(a) * 1.2, 2.2 + Math.random(), Math.sin(a) * 1.2, '#c8f0ff', 9); } } }
}
function botAday() {
  const a = suankiAdim(), A = DUNYA.asansor;
  if (!S.ilerleme.kapi_suevi && P.tut !== 'anahtar' && !(S.ns.anahtar && S.ns.anahtar[3]) && Math.hypot(P.x - A.x, P.z - A.z) < 22) {
    const c = noktaYer('cikrik'), kovada = P.ustu === A.k;
    return { tur: 'cikrik', x: c.x + 0.5, y: c.y + 1.3, z: c.z + 0.6, kol: kovada ? 'cikrik' : '' };
  }
  if (a && a.id === 'ikili' && (avluda(P.x, P.z) || icerde(P.x, P.z))) { const n = noktaYer('kol'); return { tur: 'ikili', x: n.x - 0.6, y: n.y + 1.3, z: n.z, kol: 'ikili' }; }
  if (a && a.id === 'salter' && icerde(P.x, P.z)) { const n = noktaYer('prob'); return { tur: 'prob', x: n.x, y: n.y + 1.3, z: n.z - 0.6, kol: 'prob' }; }
  return null;
}

function yakinArkadas() { let n = 0; for (const u of S.uzak.values()) if (u.m3 && Math.hypot(u.m3.x - P.x, u.m3.z - P.z) < 30) n++; return n; }
function botGorevi() { const b = botAday(); return b && S.tek ? b : null; }
function gorevTik() {
  { const b = botAday(); tekGuncelle(yakinArkadas(), b ? b.tur : ''); }
  const a = suankiAdim(), bg = botGorevi();
  if (bg) { if (!S.bot.hedef || S.bot.hedefKol !== bg.kol) { S.bot.hedef = { x: bg.x, y: bg.y, z: bg.z }; S.bot.hedefKol = bg.kol; S.bot.kol = ''; } }
  else if (S.bot.hedef || S.bot.kol) { S.bot.hedef = null; S.bot.kol = ''; S.bot.hedefKol = ''; }
  const A = DUNYA.asansor;
  if (!S.cikrikSoylendi && !S.ilerleme.kapi_suevi && P.tut !== 'anahtar' && Math.hypot(P.x - A.x, P.z - A.z) < 18 && S.ilerleme.zarf) { S.cikrikSoylendi = true; if (R) R.soyle(S.tek ? 'cikrik_solo' : 'cikrik', { oncelik: 2 }); }
  if (a && a.id === 'ikili' && avluda(P.x, P.z) && !avluSoylendi) { avluSoylendi = true; if (R) R.soyle(S.tek ? 'ikili_solo' : 'adim_ikili', { oncelik: 2 }); }
  
  if (P.z > SE.z0 && P.z < SE.z1) {
    if (P.x < SE.ic - 1.2 && P.x > SE.x0) S.kapiSol = true;
    if (P.x > SE.ic + 1.2 && S.kapiSol) {
      S.kapiSol = false;
      const k = KAPI.ikili;
      if (!S.ilerleme.kapi_ikili && S.ilerleme.kapi_suevi && kapiAcikMi(k)) yerelBayrak('kapi_ikili', 'k' + S.k);
      else if (S.ilerleme.kapi_ikili && !S.ilerleme.kapi_ikili2 && !S.tek && tutuluyor('ikili_ic', true)) yerelBayrak('kapi_ikili2', 'k' + S.k);
    }
  }
  if (!S.tek && S.bot.kol) { S.bot.kol = ''; S.bot.hedef = null; }
  if (a && a.ekranDisi && S.onay && S.bagli) {
    const hepsi = [...S.uzak.values()].filter(u => O.odaKodu || uyeSecimi(u)).every(u => uyeSecimi(u) === S.onay); 
    const molada = S.mola && S.mola.k === a.ekranDisi;
    if (hepsi && !molada && ortakTanim(a.ekranDisi).ekranDisi) molaBasla(a.ekranDisi);
    else if (!hepsi && molada) molaIptal();
    else if (hepsi && !ortakTanim(a.ekranDisi).ekranDisi) { yerelBayrak(a.ekranDisi, S.onay); S.onay = 0; }
  }
}

let esitleme = null;
const pKod = () => [Math.round((P.x + 1000) * 4), Math.round(P.z * 4), Math.round(P.y * 10), Math.round(P.yaw * 500) | 0,
  (P.yer ? 1 : 0) | (P.tirman ? 2 : 0) | (P.kol ? 4 : 0) | (P.hiz > 5.5 ? 8 : 0) | (P.ustu === DUNYA.asansor.k ? 16 : 0), 1];
const IZ_L = [];
function esitlemeKur() {
  if (esitleme) esitleme.dur();
  for (const u of S.uzak.values()) uzakSil(u);
  S.uzak.clear();
  if (S.cevrimdisi) { esitleme = null; S.uyeSayisi = 1; return; } 
  esitleme = window.AdaEsitleme.olustur({
    uc: KOK.dataset.uc, csrf: KOK.dataset.csrf, oda: S.oda, sfx: S.sfx,
    hareket: () => Math.round(P.x) + ',' + Math.round(P.z) + ',' + Math.round(P.y) + ',' + S.alet + ',' + (P.kol || '') + ',' + ortakKod() + ',' + (S.uzakHareket || 0),
    veri: j => { veriGeldi(j); uzakTemizle(); binmeVeri(j); bbVeri(j); },
    hizli: () => BBM.hizli(P.x, P.z),   
    hata: (m, kalici) => { toast(m, kalici ? 'hata' : 'uyari'); if (kalici && !document.querySelector('.ma-dusme')) { kolBirak(); modal('ma-dusme', '<h2>Adadan çıktın</h2><p>' + esc(m) + '</p><div class="ma-kart-dug"><button type="button" class="ma-birincil" onclick="location.reload()">Yeniden başla</button></div>', { disKapat: false }); } }
  });
  IZ_L.length = 0;
  BBM.saat(() => (esitleme ? esitleme.sunucuSaat() : Date.now()));
  esitleme.durum(son => ({ k: S.k, il: S.il, ilce: 0, b: B3, a: S.alet, kol: P.kol || '', o: ortakKod(), iz: izAl(son), p: pKod(), bbIsr: BBM.isrGonder() }));
  esitleme.baslat();
}
function izTik() {
  if (S.ekran !== 'oyun') return;
  const s = Date.now();
  if (IZ_L.length && s - IZ_L[IZ_L.length - 1][0] < 150) return;
  IZ_L.push([s].concat(pKod())); if (IZ_L.length > 40) IZ_L.shift();
}
function izAl(son) { const s = Date.now(); return IZ_L.filter(r => r[0] > (son || 0) - 1).slice(-8).map(r => [s - r[0]].concat(r.slice(1))); }

function uzakSil(u) { if (u.kar) scene.remove(u.kar.grup); if (u.el) u.el.remove(); u.kar = null; u.el = null; u.m3 = null; }
function uzakTemizle() { for (const el of ETK.querySelectorAll('.ma3b-ad[data-u]')) if (!S.uzak.has(el.dataset.u)) el.remove(); for (const [, kar] of UZAK_KAR) if (kar.u && !S.uzak.has(kar.u.id)) { scene.remove(kar.grup); UZAK_KAR.delete(kar.u.id); } }
const UZAK_KAR = new Map();
const coz = p => ({ x: p[0] / 4 - 1000, z: p[1] / 4, y: p[2] / 10, yaw: p[3] / 500, f: p[4] });
function uzakTik(dt, t) {
  const sSaat = esitleme ? esitleme.sunucuSaat() : 0;
  for (const u of S.uzak.values()) {
    if (u.b !== B3 || !u.anl.length) { if (u.kar) { scene.remove(u.kar.grup); UZAK_KAR.delete(u.id); u.kar = null; } if (u.el) { u.el.remove(); u.el = null; } u.m3 = null; continue; }
    const hedefD = clamp(Math.max(...(u.lag || [0])) + (S.alimArasi || 1000) + 80, 300, 4000);
    u.D = u.D ? u.D + (hedefD - u.D) * Math.min(1, dt * 0.8) : hedefD;
    const simdi = sSaat - u.D, a = u.anl;
    let i = a.length - 1; while (i > 0 && a[i].t > simdi) i--;
    const s0 = coz(a[i].p), s1 = a[i + 1] ? coz(a[i + 1].p) : null;
    let q;
    if (s1 && a[i + 1].t > a[i].t) { const k = clamp((simdi - a[i].t) / (a[i + 1].t - a[i].t), 0, 1); q = { x: lerp(s0.x, s1.x, k), y: lerp(s0.y, s1.y, k), z: lerp(s0.z, s1.z, k), yaw: s0.yaw + aciFark(s0.yaw, s1.yaw) * k, f: s1.f }; }
    else q = s0;
    
    if (q.f & 16) { const son = coz(a[a.length - 1].p); q = Object.assign({}, q, { x: son.x, y: DUNYA.asansor.y, z: son.z }); }
    const koltuk = seatOf(u.id);
    if (koltuk) { const sq = DUNYA.binmeKonum(koltuk.oy, koltuk.ks); if (sq) q = { x: sq.x, y: sq.y, z: sq.z, yaw: sq.yaw, f: 0 }; }
    const onceki = u.m3; u.m3 = q;
    if (onceki && !koltuk && Math.hypot(q.x - onceki.x, q.z - onceki.z) > 40) telSutun(q.x, q.y, q.z);   
    const hiz = onceki ? Math.hypot(q.x - onceki.x, q.z - onceki.z) / Math.max(dt, 1e-3) : 0;
    if (!u.kar || u.kar.k !== u.k) { if (u.kar) scene.remove(u.kar.grup); { const uK = KAR[u.k] || KAR[0]; u.kar = oyuncuKarakteri(uK, DAL[uK.dal].renk); } u.kar.k = u.k; u.kar.u = u; scene.add(u.kar.grup); UZAK_KAR.set(u.id, u.kar); }
    u.kar.grup.position.set(q.x, q.y, q.z); u.kar.grup.rotation.y = q.yaw;
    u.kar.anim(dt, Math.min(hiz, 8) / 5, !!(q.f & 1) || !!(q.f & 4), t, !!u.kol);
    if (koltuk && DUNYA.bancak && DUNYA.bancak[koltuk.oy]) sitPoz(u.kar, t, koltuk.oy);
    const uzak = Math.hypot(q.x - P.x, q.z - P.z);
    u.kar.grup.visible = uzak < 900;
    if (!u.el) { u.el = document.createElement('div'); u.el.className = 'ma3b-ad'; u.el.dataset.u = u.id; ETK.appendChild(u.el); }
    const metin = etiket(u.k, u.il, u.ilce); if (u.el.textContent !== metin) u.el.textContent = metin;
    u.el.style.setProperty('--r', DAL[u.a] ? DAL[u.a].renk : '#fff');
    const e = uzak < 160 ? ekranda(ustNokta(q, ETIKET_YUK * ((u.kar && u.kar.boy) || 1))) : null;
    if (e && e.ic && !koltuk && !BBM.etiketGizle(q.x, q.z)) { u.el.style.display = ''; u.el.style.transform = 'translate(' + Math.round(e.x) + 'px,' + Math.round(e.y) + 'px) translate(-50%,-100%)'; } else u.el.style.display = 'none';
  }
}

DUNYA.sunucuSn = () => (esitleme ? esitleme.sunucuSaat() : Date.now()) / 1000;   
DUNYA.saniye = () => (esitleme ? esitleme.sunucuSaat() : Date.now()) / 1000 % 120;   
const BIN_TUR = { dolap: 24, atli: 20 };   

const ORIENT = orientKur(scene, {
  zemin: (x, z) => zeminBul(x, z, 200)[0], kuru: (x, z) => enYakinKuru(x, z), parilti: (x, y, z, n, r) => parilti(x, y, z, n, r),
  ARA, toast, modal, R, Ses, esc, P, S, azalt: EFEKT_AZALT,
  esitleme: () => esitleme, ekipli: () => !!S.kg, ben: () => S.ben,
  ekip: () => { const l = []; for (const [id, u] of S.uzak) if (u.ae && u.m3 && u.b === B3) l.push({ id: u.id || id, x: u.m3.x, z: u.m3.z }); return l; },
  sureKalanDk: () => { const s = O.sure ? O.sure() : null, sinir = O.sureSinir ? O.sureSinir() : 0; return sinir && s ? Math.max(0, sinir - (s.sn || 0) / 60) : Infinity; }   
});
let BIN = null, MANZARA_T = -9, SABIT = false, BIN_BIRAKT = -9;
try { SABIT = localStorage.getItem('madMacera3bSabit') === '1'; } catch (e) {  }
DUNYA.suAkis = -1;
function seatOf(id) {
  const kt = S.kt || {};
  for (const k in kt) if (kt[k] === id) { const i = k.indexOf(':'); return { oy: k.slice(0, i), ks: +k.slice(i + 1) }; }
  return null;
}
function binmeVeri(j) {
  if (j.kt) S.kt = j.kt;
  if (j.kbe) S.kbe = j.kbe;   
  if (j.bn && BIN && BIN.durum === 'bekle') {   
    if (BIN.bank && j.bn === 'komsu') bankDoluBildir(BIN.oy);   
    else {
      const m = { uzak: 'Giriş halkasına daha yakın dur.', dolu: 'Yer dolmuş, tekrar dene.', komsu: 'Yan koltukta başka ekipten biri var.' }[j.bn];
      if (m) toast(m, 'uyari');
    }
    BIN = null; Ses.cal('yanlis');
  }
  if (j.zk >= 1 && j.zk <= 4 && !ZAM_KADEME_ELLE) ZAM_KADEME = j.zk;
  if (j.zm !== undefined) {   
    const eski = S.zm; S.zm = j.zm || null;
    if (S.zm && eski && S.zm.c && eski.c && S.zm.c.n > eski.c.n && S.zm.c.s === 'tasti' && !ZAM) depoTasmaT = S.t + 5;   
    if (ZAM && ZAM.ortak && S.zm) ZAM.c.sunucu(S.zm);
  }
  if (j.kgm !== undefined) {   
    const eski = S.kg && S.kg.kopru, yeni = j.kgm && j.kgm.kopru;
    S.kg = j.kgm || null;
    if (!KOP && eski && yeni && yeni.c && eski.c && yeni.c.n > eski.c.n && !yeni.b) {   
      const K = KOPRU_KADEME[kopruKademe()], r = kopruCalistir((yeni.c.p || []).map(kartTip), K);
      r.yol.forEach(([a, b]) => GEC.kopru.kaldir(a, b)); KOPRU.indirT = S.t + 4.5;
    }
    if (KOP && KOP.ortak && S.kg && S.kg.kopru) KOP.c.sunucu(S.kg.kopru);
    if (S.kg && S.kg.kb) { kbHalkaGuncelle(); if (KB.kart && KB.kart.ekipGuncelle) KB.kart.ekipGuncelle(); }
    ORIENT.veri(S.kg ? S.kg.or : null);   
  }
  if (j.ok !== undefined) ORIENT.acKapat(!!j.ok, S.zk | 0, !!S.yk || !(S.zk >= 1));   
  if (j.pk !== undefined && !!j.pk !== PARKUR_EKIP) { PARKUR_EKIP = !!j.pk; if (PARKUR_EKIP && S.ekran === 'oyun') PARKUR.ac(); }   
  if (j.yk !== undefined) { const eski = S.yk; S.yk = !!j.yk; if (ykAcik() && !eski) toast('Yönetici kısayolları: X hızlı koşu · haritada (M) bir yere tıkla, ışınlan', 'bilgi'); O.ilkKezOgret('X', { tus: 'X', dokun: 'Hızlı koşu', metin: 'Hızlı koşmak için X.', rehber: 'ogretim_x', bir: true }); }
  if (j.zk !== undefined) S.zk = j.zk | 0;
  if (j.kbk !== undefined && !!j.kbk !== KB.acik) { KB.acik = !!j.kbk; if (KB.acik) kbYukle(); else { KBM.kapat(); KB.yuklendi = false; } }   
}
function binmeBas(oy) {
  if (BIN) return;
  const b = DUNYA.binme[oy], g = b.giris;
  let ks = -1, en = 1e9;
  for (let k = 0; k < b.n; k++) {
    if ((S.kt || {})[oy + ':' + k]) continue;
    const q = DUNYA.binmeKonum(oy, k), d = Math.hypot(q.x - g.x, q.z - g.z);
    if (d < en) { en = d; ks = k; }
  }
  if (ks < 0) { toast('Bu oyuncak şu an dolu. Biraz sonra tekrar dene.', 'uyari'); Ses.cal('yanlis'); return; }
  BIN = { oy, ks, durum: 'bekle', bas: S.t, ankor: b.c, cik: false };
  if (esitleme) esitleme.islem({ t: 'bin', oy, ks });
  else { BIN.durum = 'bin'; BIN.tBin = S.t; }   
  Ses.cal('tik');
}
function binKonumla() {
  const q = DUNYA.binmeKonum(BIN.oy, BIN.ks);
  P.x = q.x; P.y = q.y; P.z = q.z; P.vx = P.vz = P.vy = 0; P.yer = false; P.yaw = BIN.oy === 'dolap' ? P.yaw : q.yaw;
}
function binmeIn() {
  const g = DUNYA.binme[BIN.oy].giris;
  if (esitleme) esitleme.islem({ t: 'in' });
  BIN = null; MANZARA_T = -9; BIN_BIRAKT = S.t;
  yerlestir(g.x, g.z + 3.5);
  Ses.cal('birak');
}
function binTik() {
  if (!BIN) {   
    BEN_ETIKET.style.visibility = '';
    const se = S.ben && S.t - BIN_BIRAKT > 3 ? seatOf(S.ben) : null;
    if (se) BIN = { oy: se.oy, ks: se.ks, durum: 'bin', tBin: S.t, ankor: ankorOf(se.oy), cik: false, bank: !!(DUNYA.bancak && DUNYA.bancak[se.oy]) };
    return;
  }
  if (BIN.durum === 'bin' && S.t - BIN.tBin > 2 && !seatOf(S.ben)) {   
    BIN = null; MANZARA_T = -9; toast('Koltuktan kalktın: oyuncaktan uzaklaştın.', 'uyari'); return;
  }
  BEN_ETIKET.style.visibility = 'hidden';   
  if (BIN.durum === 'bekle') {
    const se = seatOf(S.ben);
    if (se) { BIN.oy = se.oy; BIN.ks = se.ks; BIN.durum = 'bin'; BIN.tBin = S.t; BIN.ankor = ankorOf(se.oy); BIN.bank = !!(DUNYA.bancak && DUNYA.bancak[se.oy]); Ses.cal('al'); }
    else if (S.t - BIN.bas > 3) { toast('Yer dolmuş, tekrar dene.', 'uyari'); BIN = null; Ses.cal('yanlis'); }
    return;
  }
  if (BIN.bank) { bankTik(); return; }
  const el = S.t - BIN.tBin;
  if (BIN.oy === 'dolap' && !BIN.manz && DUNYA.binmeKonum(BIN.oy, BIN.ks).ust) { BIN.manz = true; MANZARA_T = S.t + 2; }   
  if (el > BIN_TUR[BIN.oy]) BIN.cik = true;
  if (BIN.cik && (DUNYA.binmeCikisAci(BIN.oy, BIN.ks) || el > BIN_TUR[BIN.oy] + 6)) binmeIn();
}

const MANZARA_BANK = ['Deniz hafifçe esiyor.', 'Martılar sahil boyunca süzülüyor.', 'Uzaktan bir tekne düdüğü geliyor.', 'Güneş suya değiyor gibi.'];
let BANK_ORTAK = {}, MARTI = null, MARTI_T = -9, MARTI_ID = '';
function ankorOf(oy) {
  if (DUNYA.binme && DUNYA.binme[oy]) return DUNYA.binme[oy].c;
  const b = DUNYA.bancak && DUNYA.bancak[oy];
  return b ? { x: b.x, y: b.y + 0.6, z: b.z } : null;
}
function benchDolu(id) { let n = 0; for (const k in (S.kt || {})) if (k.startsWith(id + ':') && S.kt[k]) n++; return n; }

function bankDoluBildir(id) {
  const P0 = { x: P.x, y: P.y + 2.6, z: P.z };
  yerBalon(P0, 2.6, 'Bu bank dolu, yandaki bankı dene.', { kim: 'npc', sure: 4.5 });
  let en = null, enD = 1e9;
  for (const b of Object.keys(DUNYA.bancak || {})) {
    if (b === id || benchDolu(b) >= 2) continue;
    const a = ankorOf(b); if (!a) continue;
    const d = Math.hypot(a.x - P.x, a.z - P.z); if (d < enD) { enD = d; en = b; }
  }
  if (en) yerBalon(ankorOf(en), 3.2, 'Boş bank burada.', { kim: 'gosterge', sure: 4.5 });   
}
function oturBas(id) {
  if (BIN || !DUNYA.bancak || !DUNYA.bancak[id]) return;
  let ks = -1;
  for (const k of [0, 1]) if (!(S.kt || {})[id + ':' + k]) { ks = k; break; }
  if (ks < 0) { bankDoluBildir(id); Ses.cal('yanlis'); return; }
  BIN = { oy: id, ks, durum: 'bekle', bas: S.t, ankor: ankorOf(id), cik: false, bank: true, manz: false };
  if (esitleme) esitleme.islem({ t: 'bin', oy: id, ks });
  else { BIN.durum = 'bin'; BIN.tBin = S.t; }
  Ses.cal('tik'); O.ogretimTamam('bank');
}
function bankKalk() {
  const q = DUNYA.binmeKonum(BIN.oy, BIN.ks);
  if (esitleme) esitleme.islem({ t: 'in' });
  BIN = null; MANZARA_T = -9; BIN_BIRAKT = S.t;
  if (q) yerlestir(q.x + Math.sin(q.yaw) * 1.4, q.z + Math.cos(q.yaw) * 1.4);   
  Ses.cal('birak');
}
function bankTik() {
  if (BIN.durum === 'bin' && !BIN.manz && S.t - BIN.tBin > 2.5) {   
    BIN.manz = true;
    const a = ankorOf(BIN.oy);
    if (a && BANK_ORTAK[BIN.oy] === undefined) yerBalon(a, 3.2, MANZARA_BANK[(BIN.oy.charCodeAt(2) + BIN.ks) % MANZARA_BANK.length], { kim: 'npc', sure: 3.5 });
  }
}
function sitPoz(k, t, oy) {
  
  const P = k.P;
  P.bL.rotation.x = lerp(P.bL.rotation.x, -1.45, 0.25); P.bR.rotation.x = lerp(P.bR.rotation.x, -1.45, 0.25);
  P.kL.rotation.x = lerp(P.kL.rotation.x, -0.5, 0.25); P.kL.rotation.z = lerp(P.kL.rotation.z, -0.15, 0.25);
  const dalga = oy && BANK_ORTAK[oy] !== undefined && S.t - BANK_ORTAK[oy] < 4;
  if (dalga) { P.kR.rotation.x = 0; P.kR.rotation.z = 2.5 + Math.sin(t * 7) * 0.3; }
  else { P.kR.rotation.x = lerp(P.kR.rotation.x, -0.5, 0.25); P.kR.rotation.z = lerp(P.kR.rotation.z, 0.15, 0.25); }
  k.bas.rotation.y = Math.sin(t * 0.35) * 0.18;
}

function ayniEkipDolu(id) {
  return benchDolu(id) >= 2 && !!(S.kbe || {})[id];
}
function bankOrtakTik() {
  for (const id in (DUNYA.bancak || {})) {
    const dolu = ayniEkipDolu(id);
    if (dolu && BANK_ORTAK[id] === undefined) {
      BANK_ORTAK[id] = S.t;
      if (BIN && BIN.oy === id) {
        const a = ankorOf(id);
        if (a) yerBalon(a, 3.4, 'Birlikte oturuyorsunuz. Güzel bir an!', { kim: 'npc', sure: 4 });
        MARTI_T = S.t + 5; MARTI_ID = id; Ses.cal('tik');
      }
    } else if (!dolu && BANK_ORTAK[id] !== undefined) delete BANK_ORTAK[id];
  }
}
function martiTik() {
  if (!MARTI) {
    MARTI = new THREE.Group();
    const gov = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 5), new THREE.MeshBasicMaterial({ color: '#ffffff' })); gov.scale.set(1, 0.6, 2.2); MARTI.add(gov);
    const kn = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.04, 0.35), new THREE.MeshBasicMaterial({ color: '#f6f6f6' })); MARTI.add(kn);
    scene.add(MARTI);
  }
  const on = S.t < MARTI_T;
  MARTI.visible = on;
  if (!on) return;
  const c = ankorOf(MARTI_ID); if (!c) return;
  const u = (MARTI_T - S.t) * 1.1, r = 9;
  MARTI.position.set(c.x + Math.cos(u) * r, c.y + 6 + Math.sin(u * 2) * 0.6, c.z + Math.sin(u) * r);
  MARTI.rotation.y = -u + Math.PI / 2;
}

function binKamera() {
  const q = DUNYA.binmeKonum(BIN.oy, BIN.ks), c = BIN.ankor;
  let pos, bak;
  if (BIN.bank) { const f = DUNYA.binmeKonum(BIN.oy, BIN.ks), fx = Math.sin(f.yaw), fz = Math.cos(f.yaw); pos = new V3(f.x - fx * 3.4, f.y + 2.4, f.z - fz * 3.4); bak = new V3(f.x + fx * 4, f.y + 0.6, f.z + fz * 4); }
  else if (BIN.oy === 'atli') { bak = new V3(c.x, c.y + 2.5, c.z); pos = new V3(c.x, yukseklik(c.x, c.z) + 9, c.z + 21); }
  else if (SABIT) { bak = new V3(c.x, c.y, c.z); pos = new V3(c.x, c.y, c.z + 15); }
  else { bak = new V3(q.x, q.y + 0.5, q.z); pos = new V3(q.x, q.y + 1.5 + (MANZARA_T > S.t ? 4 : 0), q.z + 13); }
  camera.position.copy(pos); camera.lookAt(bak);
}

function topTik(dt) {
  const T = DUNYA.top;
  if (!T) return;
  const dx = T.x - P.x, dz = T.z - P.z, d = Math.hypot(dx, dz), sp = Math.hypot(P.vx, P.vz);
  if (!BIN && d < T.r + 0.75 && sp > 1.0 && P.yer) {
    const ux = P.vx / sp, uz = P.vz / sp, v = Math.min(sp * 1.5, 12);
    T.vx = ux * v; T.vz = uz * v; Ses.cal('kon');
  }
  T.x += T.vx * dt; T.z += T.vz * dt;
  const sr = Math.exp(-dt * 1.4); T.vx *= sr; T.vz *= sr;
  if (Math.hypot(T.vx, T.vz) < 0.05) { T.vx = T.vz = 0; }
  const fx = -600, fz = 340, fr = 1.95;   
  const ex = T.x - fx, ez = T.z - fz, fd = Math.hypot(ex, ez);
  if (fd < fr && fd > 1e-3) {
    const nx = ex / fd, nz = ez / fd, vn = T.vx * nx + T.vz * nz;
    T.x = fx + nx * fr; T.z = fz + nz * fr;
    if (vn < 0) { T.vx -= 1.5 * vn * nx; T.vz -= 1.5 * vn * nz; if (-vn > 1) Ses.cal('su'); }
  }
  if (Math.hypot(T.x - T.hx, T.z - T.hz) > 40) { T.x = T.hx; T.z = T.hz; T.vx = T.vz = 0; }
  const yg = yukseklik(T.x, T.z);
  T.m.position.set(T.x, yg + T.r, T.z);
  T.m.rotation.x += T.vz * dt * 2; T.m.rotation.z -= T.vx * dt * 2;
}

function suAc() { DUNYA.suAkis = S.t + 5; Ses.cal('su'); }
function cicekTik(dt) {
  const hedef = S.t < DUNYA.suAkis ? 1.6 : 1;
  for (const c of DUNYA.cicekler) { const sc = c.m.scale.x; c.m.scale.setScalar(sc + (hedef - sc) * Math.min(1, dt * 4)); }
  if (S.t < DUNYA.suAkis && S.t - (DUNYA.suSon || 0) > 0.25) { DUNYA.suSon = S.t; sicrat(-600, yukseklik(-600, 340) + 1.9, 340); }
}

const TEL = [];
function telSutun(x, y, z) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 16, 14, 1, true), new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: 0.9, depthWrite: false }));
  m.position.set(x, yukseklik(x, z) + 8, z); scene.add(m); TEL.push({ m, bas: S.t });
}
function telTik(t) {
  for (let i = TEL.length - 1; i >= 0; i--) {
    const k = (t - TEL[i].bas) / 1.6, m = TEL[i].m;
    if (k >= 1) { scene.remove(m); m.geometry.dispose(); m.material.dispose(); TEL.splice(i, 1); continue; }
    const belirme = Math.min(1, (t - TEL[i].bas) / 0.2);
    m.material.opacity = 0.9 * (1 - k); m.scale.set(belirme * (1 + k * 0.6), 1, belirme * (1 + k * 0.6));
  }
}

function yoneticiIzTik() {}
function yonetIsinla(x, z) {
  if (!ykAcik()) return;
  telSutun(P.x, P.y, P.z);
  if (BIN) { BIN = null; MANZARA_T = -9; BIN_BIRAKT = S.t; if (esitleme) esitleme.islem({ t: 'in' }); }
  kolBirak();
  yerlestir(x, z);
  telSutun(P.x, P.y, P.z);
  Ses.cal('zarf');
}

(function menuKur() {
  const mn = ARA.querySelector('.ma-menu');
  if (!mn) return;
  const cb = document.createElement('button'); cb.type = 'button'; cb.dataset.m = 'cok';
  const cYaz = () => { cb.textContent = 'Diğer oyuncular: ' + (COK_ACIK ? 'açık' : 'kapalı'); };
  cYaz(); mn.insertBefore(cb, mn.querySelector('[data-m=takildim]') || null);
  mn.addEventListener('click', e => {
    if (!e.target.closest('[data-m=cok]')) return;
    COK_ACIK = !COK_ACIK; try { localStorage.setItem('madMacera3bCok', COK_ACIK ? '1' : '0'); } catch (x) {  } cYaz();
  });
  const gb = document.createElement('button'); gb.type = 'button'; gb.dataset.m = 'gyro';
  let GYRO = false, gAlfa = null; try { GYRO = localStorage.getItem('madMacera3bGyro') === '1'; } catch (x) {  }
  const gYaz = () => { gb.textContent = 'Telefonu çevir: ' + (GYRO ? 'açık' : 'kapalı'); };
  /* Telefonun arka yüzünün baktığı yön (W3C pusula formülü): telefon dik tutulurken de doğru çalışır (alfa tek başına dik tutuşta bozulur). */
  const yonDerece = (al, be, ga) => {
    const r = Math.PI / 180, x = be * r, y = ga * r, z = al * r, cY = Math.cos(y), cZ = Math.cos(z), sX = Math.sin(x), sY = Math.sin(y), sZ = Math.sin(z);
    const vx = -cZ * sY - sZ * sX * cY, vy = -sZ * sY + cZ * sX * cY;
    let h = Math.atan(vx / vy); if (vy < 0) h += Math.PI; else if (vx < 0) h += 2 * Math.PI;
    return h / r;
  };
  let gGeldi = 0;
  const gOlay = ev => {
    if (ev.alpha == null || ev.beta == null || ev.gamma == null) return;
    gGeldi++;
    const h = yonDerece(ev.alpha, ev.beta, ev.gamma);
    if (GYRO && !SABIT && gAlfa != null) { let d = h - gAlfa; if (d > 180) d -= 360; if (d < -180) d += 360; kamera.yaw -= d * Math.PI / 180; kamera.bosta = 0; }
    gAlfa = h;
  };
  const gBaslat = () => {
    gAlfa = null; gGeldi = 0; window.removeEventListener('deviceorientation', gOlay); window.removeEventListener('deviceorientationabsolute', gOlay);
    if (!GYRO) return;
    window.addEventListener('deviceorientation', gOlay);
    setTimeout(() => { if (GYRO && !gGeldi) { window.addEventListener('deviceorientationabsolute', gOlay); setTimeout(() => { if (GYRO && !gGeldi) gb.textContent = 'Telefonu çevir: sensör yok'; }, 1500); } }, 1500);
  };
  gYaz(); gBaslat();
  mn.insertBefore(gb, mn.querySelector('[data-m=takildim]') || null);
  mn.addEventListener('click', e => {
    if (!e.target.closest('[data-m=gyro]')) return;
    const ac = () => { GYRO = !GYRO; try { localStorage.setItem('madMacera3bGyro', GYRO ? '1' : '0'); } catch (x) {  } gYaz(); gBaslat(); };
    if (!GYRO && window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') {
      DeviceOrientationEvent.requestPermission().then(r => { if (r === 'granted') ac(); }).catch(() => {});
    } else ac();
  });
  const b = document.createElement('button'); b.type = 'button'; b.dataset.m = 'sabitkam';
  b.textContent = SABIT ? 'Kamera: sabit' : 'Kamera: serbest';
  const tk = mn.querySelector('[data-m=takildim]'); mn.insertBefore(b, tk || null);
  mn.addEventListener('click', e => {
    const t = e.target.closest('[data-m=sabitkam]'); if (!t) return;
    SABIT = !SABIT; try { localStorage.setItem('madMacera3bSabit', SABIT ? '1' : '0'); } catch (x) {  }
    t.textContent = SABIT ? 'Kamera: sabit' : 'Kamera: serbest';
  });
})();

const HARITA = { acik: false, cv: null, el: null };
function haritaCiz() {
  const w = 440, h = 264, cv = document.createElement('canvas'); cv.width = w * 2; cv.height = h * 2;
  const g = cv.getContext('2d'), img = g.createImageData(w * 2, h * 2), d = img.data;
  for (let j = 0; j < h * 2; j++) for (let i = 0; i < w * 2; i++) {
    const x = -1100 + i / (w * 2) * 2200, z = -660 + j / (h * 2) * 1320, y = yukseklik(x, z), o = (j * w * 2 + i) * 4;
    let r, gg, b;
    if (golde(x, z)) { r = 120; gg = 205; b = 220; }
    else if (y < 0.3) { const k = clamp(-y / 8, 0, 1); r = 150 - 60 * k; gg = 215 - 40 * k; b = 230 - 20 * k; }
    else if (y < 2.8) { r = 240; gg = 222; b = 172; }
    else { const k = clamp(y / 100, 0, 1); r = 160 - 30 * k + 40 * k * k; gg = 205 - 25 * k; b = 120 + 30 * k; }
    d[o] = r; d[o + 1] = gg; d[o + 2] = b; d[o + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return cv;
}
const hx = x => (x + 1100) / 2200, hz = z => (z + 660) / 1320;
function haritaAc() {
  if (S.ekran !== 'oyun' || HARITA.acik || document.querySelector('.ma-modal:not([hidden])')) return;
  if (!HARITA.cv) HARITA.cv = haritaCiz();
  HARITA.acik = true; for (const k in tus) tus[k] = false; O.ogretimTamam('M');
  const el = document.createElement('div'); el.className = 'ma3b-harita'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Ada haritası');
  const ic = document.createElement('div'); ic.className = 'ma3b-harita-ic';
  const tuval = HARITA.cv.cloneNode(); tuval.getContext('2d').drawImage(HARITA.cv, 0, 0); ic.appendChild(tuval);
  for (const oy of ['dolap', 'atli']) { const g = DUNYA.binme[oy].giris, d = document.createElement('div'); d.className = 'ma3b-harita-simge'; d.title = oy === 'dolap' ? 'Dönme dolap' : 'Atlıkarınca'; d.style.left = (hx(g.x) * 100) + '%'; d.style.top = (hz(g.z) * 100) + '%'; ic.appendChild(d); }
  if (ykAcik()) tuval.addEventListener('click', e => { const r = tuval.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width * 2200 - 1100, z = (e.clientY - r.top) / r.height * 1320 - 660; haritaKapat(); yonetIsinla(x, z); });
  const yer = (x, z, sinif, html, baslik) => { const s = document.createElement(baslik ? 'button' : 'span'); s.className = 'ma3b-hk ' + sinif; s.style.left = (hx(x) * 100) + '%'; s.style.top = (hz(z) * 100) + '%'; s.innerHTML = html; if (baslik) { s.type = 'button'; s.title = baslik; s.setAttribute('aria-label', baslik); } ic.appendChild(s); return s; };
  for (const b of BOLGELER) yer(b.x, b.z, 'bolge' + (b.etap > 1 ? ' kilitli' : ''), esc(b.ad) + (b.etap > 1 ? ' <i>' + IKON.kilit + '</i>' : ''));
  const ork = ORIENT.aktif() || ORIENT.dolasiyor();   
  const pk = PARKUR.hedef();
  const hd = pk || ork ? null : hedefNokta(); if (hd) yer(hd.x, hd.z, 'hedef', '');   
  if (pk && !ork && parkurKilavuzMu()) yer(pk.x, pk.z, 'hedef', '');   
  const alt = document.createElement('div'); alt.className = 'ma3b-harita-alt';
  alt.innerHTML = '<button type="button" class="ma-ikincil" data-git="liman">Limana dön</button><button type="button" class="ma-birincil" data-kapat>Kapat</button>';
  const konumIsaret = ORIENT.haritaKatman(ic, alt, hx, hz, haritaKapat);   
  if (konumIsaret !== 'yok') { const bn = yer(P.x, P.z, 'ben' + (konumIsaret === 'nokta' ? ' nokta' : ''), ''); if (konumIsaret === 'ok') bn.style.setProperty('--a', (-P.yaw * 180 / Math.PI) + 'deg'); }
  for (const u of S.uzak.values()) {
    if (!u.m3) continue;
    if (ork) { if (u.ae) yer(u.m3.x, u.m3.z, 'arkadas kapali', '').style.setProperty('--r', DAL[u.a] ? DAL[u.a].renk : '#fff'); continue; }   
    const b = yer(u.m3.x, u.m3.z, 'arkadas', '', etiket(u.k, u.il, u.ilce) + ': yanına git');
    b.style.setProperty('--r', DAL[u.a] ? DAL[u.a].renk : '#fff');
    b.addEventListener('click', () => { const m = u.m3; haritaKapat(); yerlestir(m.x + 1.5, m.z + 1.5); kolBirak(); });
  }
  if (ork) alt.querySelector('[data-git]').remove();
  else alt.querySelector('[data-git]').addEventListener('click', () => { haritaKapat(); kolBirak(); yerlestir(DOGUS.x, DOGUS.z - 60); });
  alt.querySelector('[data-kapat]').addEventListener('click', haritaKapat);
  el.appendChild(ic); el.appendChild(alt);
  el.addEventListener('click', e => { if (e.target === el) haritaKapat(); });
  KOK.appendChild(el); HARITA.el = el;
  alt.querySelector('[data-kapat]').focus();
}
function haritaKapat() { if (!HARITA.acik) return; HARITA.acik = false; HARITA.el.remove(); HARITA.el = null; HARITA_DUG.focus(); }

const SEVIYE = [
  { ad: 'dusuk', etiket: 'Hafif', pr: 0.8, golge: false, harita: 1024, sis: 800 },
  { ad: 'orta', etiket: 'Dengeli', pr: 1.0, golge: true, harita: 1024, sis: 1300 },
  { ad: 'yuksek', etiket: 'Zengin', pr: 2.0, golge: true, harita: 2048, sis: 1900 },
  { ad: 'pro', etiket: 'Pro', pr: 2.5, golge: true, harita: 4096, sis: 2600 }   
];
const KALITE = { secim: PARAM.get('kalite') || 'oto', seviye: 3, sayac: 0, toplam: 0, dusurme: 0 };
let W = 1, H = 1;
function boyutla() {
  W = SAHNE.clientWidth || innerWidth; H = SAHNE.clientHeight || innerHeight;
  renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
}
function kaliteUygula(sv) {
  KALITE.seviye = sv; const Q = SEVIYE[sv];
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, Q.pr, DOKUN ? 1.5 : 4));
  gunes.castShadow = Q.golge;
  if (gunes.shadow.mapSize.x !== Q.harita) { gunes.shadow.mapSize.set(Q.harita, Q.harita); if (gunes.shadow.map) { gunes.shadow.map.dispose(); gunes.shadow.map = null; } }
  scene.fog.near = Q.sis * 0.18; scene.fog.far = Q.sis; camera.far = Math.max(3600, Q.sis + 200); camera.updateProjectionMatrix();
  boyutla();
  KOK.dataset.kalite = Q.ad;
}
{ const i = SEVIYE.findIndex(s => s.ad === KALITE.secim); kaliteUygula(i >= 0 ? i : (DOKUN ? 1 : 3)); if (i >= 0) KALITE.secim = 'el'; }
window.addEventListener('resize', boyutla);
function kaliteIzle(dt) {
  if (KALITE.secim !== 'oto' || S.ekran !== 'oyun' || document.hidden) return;
  KALITE.sayac++; KALITE.toplam += dt;
  if (KALITE.toplam < 4) return;
  const fps = KALITE.sayac / KALITE.toplam; KALITE.sayac = 0; KALITE.toplam = 0;
  if (fps < 42 && KALITE.seviye > 0) { KALITE.dusurme++; kaliteUygula(KALITE.seviye - 1); }
}

const KAPAK_KAM = { pos: new V3(), bak: new V3(), dy: 0, ofs: -1, gorunum: false };
const KAPAK_DAR = 900, KAPAK_BAYRAK_UST = 14;

function kapakKadraj(dar) {
  const f = bayrakEkranKutusu(), wpp = 2 * KAPAK_KAM.pos.distanceTo(KAPAK_KAM.bak) * Math.tan(camera.fov * Math.PI / 360) / H;
  if (dar) {
    if (KAPAK_KAM.gorunum) kapakCik();
    
    const hedefY = document.querySelector('.ma-giris') ? -(f.h + 40) : KAPAK_BAYRAK_UST;
    KAPAK_KAM.dy = clamp(KAPAK_KAM.dy - (f.y - hedefY) * wpp * 0.6, -40, 40);
    KOK.style.setProperty('--ma-bayrak-alt', Math.max(0, Math.round(f.y + f.h + 12)) + 'px');
    return;
  }
  if (KAPAK_KAM.ofs < 0) KAPAK_KAM.ofs = W * 0.75;
  KAPAK_KAM.ofs = clamp(KAPAK_KAM.ofs + (f.x + f.w / 2 - W * 0.25), 0, W);
  camera.setViewOffset(2 * W, H, KAPAK_KAM.ofs, 0, W, H); camera.aspect = 2 * W / H; camera.updateProjectionMatrix();
  KAPAK_KAM.gorunum = true; KOK.style.setProperty('--ma-bayrak-alt', '0px');
}
function kapakCik() {
  camera.clearViewOffset(); camera.aspect = W / H; camera.updateProjectionMatrix();
  KAPAK_KAM.gorunum = false; KAPAK_KAM.dy = 0; KOK.style.removeProperty('--ma-bayrak-alt');
}
function kameraTik(dt) {
  if (S.ekran !== 'oyun') {
    
    const dar = W < KAPAK_DAR, b = DUNYA.bayrakYer, a = 0.35 + Math.sin(S.t * 0.08) * 0.08;
    KAPAK_KAM.pos.set(b.x + 1.8 + Math.sin(a) * 20, b.y - 4, b.z + Math.cos(a) * 20);
    KAPAK_KAM.bak.set(b.x + 1.8, b.y - 8 + KAPAK_KAM.dy, b.z);   
    camera.position.copy(KAPAK_KAM.pos); camera.lookAt(KAPAK_KAM.bak);
    kapakKadraj(dar);
    return;
  }
  if (KAPAK_KAM.gorunum) kapakCik();
  kamera.bosta += dt;
  if (!kamera.surukluyor() && !FARE.kilitli() && kamera.bosta > 2.5) { kamera.ekYaw *= Math.pow(0.35, dt); kamera.ekPitch *= Math.pow(0.35, dt); }
  
  const yon = oyunda() ? girdiYonu() : null;
  
  const bbKam = S.ekran === 'oyun' && BBM.kameraSabit(P.x, P.z);
  if (bbKam) { kamera.yaw += aciFark(kamera.yaw, 0) * Math.min(1, dt * 3); kamera.ekYaw *= Math.pow(0.05, dt); kamera.ekPitch *= Math.pow(0.05, dt); }
  if (yon && yon.ileri > -0.2 && !P.kol && !FARE.kilitli() && !bbKam) {
    const fy0 = kamera.yaw + kamera.ekYaw, ileriB = Math.max(0, yon.x * Math.sin(fy0) + yon.z * Math.cos(fy0));
    kamera.yaw += aciFark(kamera.yaw, P.yaw) * Math.min(1, (0.9 + 1.6 * ileriB) * yon.m * dt);
  }
  if (BIN && BIN.durum === 'bin') { binKamera(); return; }   
  const manz = MANZARA_T > S.t && !SABIT;
  const yaw = kamera.yaw + kamera.ekYaw, pitch = 0.2 + kamera.ekPitch + (manz ? 0.28 : 0), D = kamera.mesafe + (manz ? 7 : 0) + (bbKam ? (camera.aspect < 1 ? 16 : 4) : 0);   
  
  const bak = BIN && BIN.durum === 'bin' && SABIT ? new V3(BIN.ankor.x, BIN.ankor.y + 1.55, BIN.ankor.z) : new V3(bbKam ? BBM.BB.ekran.x : P.x, P.y + 1.55, P.z);   
  const pos = new V3(bak.x - Math.sin(yaw) * Math.cos(pitch) * D, bak.y + Math.sin(pitch) * D + 0.3, bak.z - Math.cos(yaw) * Math.cos(pitch) * D);
  const zemin = Math.max(yukseklik(pos.x, pos.z), SU_Y + 0.4) + 0.6; if (pos.y < zemin) pos.y = zemin;
  if (kamera.ani) { kamera.pos.copy(pos); kamera.bak.copy(bak); kamera.ani = false; }
  else { kamera.pos.lerp(pos, Math.min(1, dt * 7)); kamera.bak.lerp(bak, Math.min(1, dt * 10)); }
  camera.position.copy(kamera.pos); camera.lookAt(kamera.bak);
}

/* Çok oyunculu: diğer oyuncular "Oyuncu N" etiketiyle görünür; konum paylaşımı menüden kapatılabilir (?cevrimdisi ile de kapalı). */
function cokSayi(id) { let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 90; return h + 10; }
function cokTemizle() { COK_AV.forEach(a => { scene.remove(a.av.grup); a.et.remove(); }); COK_AV.clear(); }
function cokTik(dt, t) {
  const oyunda = S.ekran === 'oyun' && COK_ACIK && BEN;
  if (!oyunda) { if (COK.acikMi() || COK_AV.size) { COK.kapat(); cokTemizle(); } return; }
  COK.ac();
  COK.gonder({ k: S.k, x: P.x, y: P.y, z: P.z, yaw: P.yaw, hiz: P.hiz || 0 });
  COK.temizle().forEach(o => { const a = COK_AV.get(o.id); if (a) { scene.remove(a.av.grup); a.et.remove(); COK_AV.delete(o.id); } });
  COK.uzak.forEach(o => {
    let a = COK_AV.get(o.id);
    if (!a) {
      const av = oyuncuKarakteri(KAR[o.k], DAL[KAR[o.k].dal].renk); scene.add(av.grup);
      const et = document.createElement('div'); et.className = 'ma3b-ad'; et.textContent = 'Oyuncu ' + cokSayi(o.id); ETK.appendChild(et);
      a = { av, et, x: o.x, y: o.y, z: o.z, r: o.r }; COK_AV.set(o.id, a);
    }
    const k = Math.min(1, dt * 8);
    a.x += (o.x - a.x) * k; a.y += (o.y - a.y) * k; a.z += (o.z - a.z) * k; a.r += aciFark(a.r, o.r) * k;
    a.av.grup.position.set(a.x, a.y, a.z); a.av.grup.rotation.y = a.r;
    a.av.anim(dt, Math.min(1.5, (o.h || 0) / 5), true, t, false);
    const e = ekranda(ustNokta({ x: a.x, y: a.y, z: a.z }, ETIKET_YUK * (a.av.boy || 1))); a.et.hidden = !e;
    if (e) a.et.style.transform = 'translate(' + Math.round(e.x) + 'px,' + Math.round(e.y) + 'px) translate(-50%,-100%)';
  });
}
function benTik(dt, t) {
  if (!BEN) return;
  BEN.grup.visible = S.ekran === 'oyun';
  BEN.grup.position.set(P.x, P.y, P.z); BEN.grup.rotation.y = P.yaw;
  BEN.anim(dt, P.tirman ? 0.6 : P.hiz / 5, P.yer || !!P.tirman, t, !!P.kol);
  if (BIN && BIN.bank && BIN.durum === 'bin') sitPoz(BEN, t, BIN.oy);
  
  const yerde = anahtarYerde();
  if (anahtarAnim) {
    anahtarAnim.t += dt; const u = clamp(anahtarAnim.t / 0.5, 0, 1), s = u * u * (3 - 2 * u);
    ANAHTAR_EL.position.lerpVectors(anahtarAnim.from, anahtarAnim.to, s); ANAHTAR_EL.rotation.y = s * Math.PI * 2;
    ANAHTAR_EL.visible = u < 1; if (u >= 1) anahtarAnim = null;
  } else {
    ANAHTAR_EL.visible = yerde || P.tut === 'anahtar';
    if (P.tut === 'anahtar') { BEN.el.getWorldPosition(_v); ANAHTAR_EL.position.copy(_v); ANAHTAR_EL.rotation.y = P.yaw; }
    else if (yerde) { const r = anahtarYer(); ANAHTAR_EL.position.set(r.x, r.y + 0.75 + Math.sin(t * 2) * 0.08, r.z); ANAHTAR_EL.rotation.y += dt * 1.5; }
  }
  
  ANAHTAR_ISIK.intensity = KALITE.seviye === 0 ? 0 : (yerde ? 1.6 : 0.7) * (0.9 + 0.1 * Math.sin(t * 3));
  if (S.ekran === 'oyun' && S.t - (S.girisT || 0) < 5) {
    const e = ekranda(ustNokta(P, ETIKET_YUK * ((BEN && BEN.boy) || 1))); BEN_ETIKET.hidden = !e;
    if (e) { BEN_ETIKET.textContent = etiket(S.k, S.il, S.ilce); BEN_ETIKET.style.transform = 'translate(' + Math.round(e.x) + 'px,' + Math.round(e.y) + 'px) translate(-50%,-100%)'; }
  } else BEN_ETIKET.hidden = true;
}
function pusulaTik(dt, t) {
  PUSULA.visible = S.ekran === 'oyun';
  if (!PUSULA.visible) return;
  const bt = S.bot;
  let hx2, hy, hz2;
  const bbH = bt.hedef ? null : BBM.pusulaHedef();   
  if (bt.hedef) { hx2 = bt.hedef.x; hy = bt.hedef.y; hz2 = bt.hedef.z; }
  else if (bbH) { hx2 = bbH.x; hy = bbH.y + Math.sin(t * 2.2) * 0.12; hz2 = bbH.z; }
  else { const a = P.yaw + 2.3; hx2 = P.x + Math.sin(a) * 1.1; hz2 = P.z + Math.cos(a) * 1.1; hy = P.y + 2.0 + Math.sin(t * 2.2) * 0.12; }
  const k = Math.min(1, dt * (bt.hedef || bbH ? 2.5 : 4));
  PB.x += (hx2 - PB.x) * k; PB.y += (hy - PB.y) * k; PB.z += (hz2 - PB.z) * k;
  if (Math.hypot(PB.x - P.x, PB.z - P.z) > 40 && !bt.hedef && !bbH) { PB.x = hx2; PB.y = hy; PB.z = hz2; }
  if (bt.hedef && Math.hypot(PB.x - hx2, PB.y - hy, PB.z - hz2) < 0.3 && !bt.kol && bt.hedefKol) { bt.kol = bt.hedefKol; Ses.cal('kol'); }
  PUSULA.position.set(PB.x, PB.y, PB.z);
  PUSULA.lookAt(camera.position.x, PB.y, camera.position.z);
  const hd = hedefNokta();
  const igne = PUSULA.children.find(c => c.geometry && c.geometry.type === 'ConeGeometry');
  if (igne) igne.rotation.z = hd ? Math.sin(t * 3) * 0.15 : 0;
  PUSULA.userData.isik.intensity = bt.kol ? 1.5 : 0.4;
}
function duzenekTik(t) {
  
  const guc = tutuluyor('prob'), tamam = !!S.ilerleme.salter, sira = SALTER_SIRA();
  DUNYA.salter.forEach((s, i) => {
    const basildi = tamam || S.salterSira.includes(i);
    s.isik.material.color.set(basildi ? '#5dff7a' : guc ? '#fff1c4' : '#5a6470');
    s.isik.material.emissive.set(basildi ? '#2a9a3a' : guc ? '#7a6a20' : '#000000');
    s.b.position.y = SE.y + (basildi ? 1.1 : 1.3);
    const el = SALTER_NO[i];
    if (guc && !tamam && siraGorunur() && Math.hypot(P.x - s.isik.position.x, P.z - s.isik.position.z) < 14) {
      const e = ekranda(new V3(s.isik.position.x, s.isik.position.y + 0.6, s.isik.position.z));
      el.hidden = !e; if (e) { el.textContent = String(sira.indexOf(i) + 1); el.style.transform = 'translate(' + Math.round(e.x) + 'px,' + Math.round(e.y) + 'px) translate(-50%,-100%)'; }
    } else el.hidden = true;
  });
  
  const pt = tutanlar('prob')[0], pr = DUNYA.kol.prob.g;
  if (pt === 'ben' && BEN) { BEN.el.getWorldPosition(_v); pr.position.copy(_v); }
  else if (pt === 'bot') pr.position.set(PB.x, PB.y - 0.3, PB.z);
  else { const q = noktaYer('prob'); pr.position.set(q.x, SE.y + 1.25, q.z - 1.4); }
  
  if (S.evKart && S.t < S.evKart.bitis) {
    const q = noktaYer(S.evKart.id), e = ekranda(new V3(q.x, q.y + 4.2, q.z));
    EVKART.hidden = !e;
    if (e) {
      if (EVKART.dataset.id !== S.evKart.id) {
        EVKART.dataset.id = S.evKart.id;
        const g = EVKART.getContext('2d'), sayi = evSayilari().ev[S.evKart.i];
        g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 150, 54);
        karIkon(g, 14, 17); for (let i = 0; i < sayi.kis; i++) kisiIkon(g, 30 + i * 9, 23, 0.9, '#5a7a9a');
        gunesIkon(g, 14, 41); for (let i = 0; i < sayi.yaz; i++) kisiIkon(g, 30 + (i % 13) * 9, 47, 0.9, '#e07a3a');
      }
      EVKART.style.transform = 'translate(' + Math.round(e.x) + 'px,' + Math.round(e.y) + 'px) translate(-50%,-100%)';
    }
  } else { EVKART.hidden = true; EVKART.dataset.id = ''; }
}

let gAletT = 0, takSonAdim = null, takSonT = 0;
function ogretimZamanli(e, t) {
  if (e && oyunda() && !BIN) {
    if (e.tur === 'd_bin') O.ilkKezOgret('bin', { tus: 'E', dokun: 'E düğmesine dokun', metin: 'Dönme dolaba binmek için E.', rehber: 'ogretim_bin', vurgu: '.ma-e' });
    else if (e.tur === 'd_bank') O.ilkKezOgret('bank', { tus: 'E', dokun: 'E düğmesine dokun', metin: 'Bankta oturmak için E. Kalkmak için yine E.', rehber: 'ogretim_bank', vurgu: '.ma-e' });
    else O.ilkKezOgret('E', { tus: 'E', dokun: 'E düğmesine dokun', metin: 'Etkileşim için E.', rehber: 'ogretim_e', vurgu: '.ma-e' });
  }
  const b = e && e.tur === 'bulgu' ? B.gorev.bulgular[e.n.bulgu] : null;
  const yanlis = !!(b && !S.ilerleme[e.n.bulgu] && DAL[S.alet].kod !== b.dal);
  if (yanlis) {
    
    if (!gAletT) { gAletT = t; O.ilkKezOgret('G', { tus: 'G', dokun: 'Alet düğmesine dokun', metin: 'Bu iş için başka bir alet gerekli. G ile değiştir.', rehber: 'ogretim_g', vurgu: '.ma-alet-dug' }); }
    if (t - gAletT > 10 && O.ilkKezOgret('G', { takildi: true, tus: 'G', dokun: 'Alet düğmesine dokun', metin: 'Aletini değiştirmek için G.', rehber: 'ogretim_g', vurgu: '.ma-alet-dug' })) gAletT = t;   
  } else gAletT = 0;
  if (S.izBasladi && !izHepsi() && !HARITA.acik) O.ilkKezOgret('M', { tus: 'M', dokun: 'Harita düğmesine dokun', metin: 'Haritayı açmak için M. Ev işaretleri orada.', rehber: 'ogretim_m', vurgu: '.ma3b-harita-dug' });
  const ad = (suankiAdim() && suankiAdim().id) || '';
  if (ad !== takSonAdim) { takSonAdim = ad; takSonT = t; }
  else if (t - takSonT > 90 && !alandaMi()) { takSonT = t; O.ilkKezOgret('takildim', DOKUN ? { tus: '', dokun: 'Menüden Takıldım', metin: 'Takıldıysan menüden Takıldım\'a dokun, seni sağlam yere alırım.', rehber: 'ogretim_takildim' } : { tus: 'T', dokun: 'Menüden Takıldım', metin: 'Takıldıysan T ile seni sağlam yere alırım.', rehber: 'ogretim_takildim' }); }   
}
function isaretTik(t) {
  O.tasimaCipi();
  ogretimZamanli(yakin, t);
  
  const hd = S.ekran === 'oyun' && !S.kart ? hedefNokta() : null;
  const yakinda = hd && Math.hypot(hd.x - P.x, hd.z - P.z) < 3 && Math.abs(hd.y - P.y) < 2.5;
  HEDEF.visible = !!hd && !yakinda;
  ISIK_U.zaman.value = t;
  HEDEF_SUTUN.visible = HEDEF_HALKA.visible = !!hd && !yakinda && S.ekran === 'oyun';
  if (hd) {
    HEDEF_SUTUN.position.set(hd.x, hd.y, hd.z); HEDEF_SUTUN.scale.set(1 + 0.05 * Math.sin(t * 2), 1, 1 + 0.05 * Math.sin(t * 2));
    HEDEF_HALKA.position.set(hd.x, hd.y + 0.06, hd.z); const hs = 1 + 0.12 * Math.sin(t * 2.2); HEDEF_HALKA.scale.set(hs, hs, 1);
    HEDEF.position.set(hd.x, hd.y + 3.2 + Math.sin(t * 4) * 0.15, hd.z); HEDEF.rotation.y = t * 1.5;
    const e = ekranda(HEDEF.position);
    if (!e || !e.ic) {
      const v = _v.copy(HEDEF.position).project(camera); let x = v.x, y = v.y; if (v.z > 1) { x = -x; y = -y; }
      const a = Math.atan2(-y, x), kx = clamp((Math.cos(a) * 0.5 + 0.5) * W, 44, W - 44), ky = clamp((Math.sin(a) * 0.5 + 0.5) * H, 110, H - (DOKUN ? 230 : 120));
      OK_EL.hidden = false; OK_EL.style.transform = 'translate(' + Math.round(kx) + 'px,' + Math.round(ky) + 'px) translate(-50%,-50%) rotate(' + a + 'rad)';
    } else OK_EL.hidden = true;
  } else OK_EL.hidden = true;
  yakinT -= 1; if (yakinT <= 0) { yakinT = 5; yakin = S.ekran === 'oyun' ? yakinEtkilesim() : null; }
  KOK.classList.toggle('ma-e-var', (!!yakin && !alandaMi()) || !!P.tut);   
  if (yakin && oyunda()) {
    const q = yakin.q, e = ekranda(new V3(q.x, q.y + (yakin.tur === 'kol' ? 1.8 : 2.4), q.z));
    if (e) {
      const lbl = etkilesimEtiketi(yakin);
      if (IPUCU.dataset.l !== lbl) { IPUCU.dataset.l = lbl; IPUCU.innerHTML = '<b>' + (DOKUN ? 'E' : 'E') + '</b><span>' + esc(lbl) + '</span>'; }
      IPUCU.hidden = false; IPUCU.style.transform = 'translate(' + Math.round(e.x) + 'px,' + Math.round(e.y) + 'px) translate(-50%,-100%)';
    } else IPUCU.hidden = true;
  } else IPUCU.hidden = true;
}

let onceki = performance.now(), birikim = 0, kayitT = 0, araziT = 0;
const fpsOlc = { kare: 0, t0: performance.now(), deger: 0 };
function dongu(simdi) {
  let dt = (simdi - onceki) / 1000; onceki = simdi; if (dt > 0.1) dt = 0.1;
  KOK.classList.toggle('ma3b-bulanik', S.ekran === 'kapak');
  if (kapakRepBekle && S.ekran !== 'kapak') { const [id, o] = kapakRepBekle; kapakRepBekle = null; R_soyle0(id, o); }
  S.t += dt;
  if (S.ekran === 'oyun') {
    asansorTik(dt);
    if (oyunda()) { birikim += dt; while (birikim >= ADIM) { fizik(ADIM); birikim -= ADIM; } }
    else { for (const k in tus) tus[k] = false; birikim = 0; P.hiz = 0; }
    kapiTik(dt);
    gorevTik(); baglamKontrol(); sureTik(dt); izTik(); islakTik(dt); suEviSonucTik(dt); kopruTik(dt); ritimTik(dt); kbTik();
    kayitT += dt; if (kayitT > 2) { kayitT = 0; kaydet(); }
    if (Math.random() < dt * 0.05 && P.x < -600) Ses.marti();
  }
  miniTik(dt);
  kameraTik(dt);
  const kx = camera.position.x, kz = camera.position.z, sv = KALITE.seviye;
  araziT -= dt; if (araziT <= 0) { araziT = 0.12; DUNYA.araziGuncelle(kx, kz, sv); DUNYA.agacGuncelle(kx, kz, sv); DUNYA.kovaGuncelle(kx, kz, sv); }
  DUNYA.otGuncelle(P.x, P.z, sv);
  DUNYA.oyuncuKonum.x = P.x; DUNYA.oyuncuKonum.z = P.z;
  DUNYA.animasyon(dt, S.t, kx, kz, sv, P.x, P.z);
  DUNYA.sergi.tik(dt, S.t);
  if (S.t - parselT > 1) { parselT = S.t; DUNYA.sergi.parselGuncelle(simdiDk()); }
  DUNYA.gok.position.copy(camera.position);
  for (const b of BAYRAKLAR) if (sv > 0 || Math.hypot(b.mesh.position.x - kx, b.mesh.position.z - kz) < 120) bayrakDalga(b, S.t, 1);
  gunes.position.set(P.x + GUNES_YON.x * 120, P.y + GUNES_YON.y * 120, P.z + GUNES_YON.z * 120); gunes.target.position.set(P.x, P.y, P.z);
  if (S.ekran !== 'oyun') { const b = DUNYA.bayrakYer; gunes.position.set(b.x + GUNES_YON.x * 120, b.y + GUNES_YON.y * 120, b.z + GUNES_YON.z * 120); gunes.target.position.set(b.x, b.y - 8, b.z); }
  benTik(dt, S.t); cokTik(dt, S.t); meyveSutunTik(dt, S.t); pusulaTik(dt, S.t); uzakTik(dt, S.t); duzenekTik(S.t); parcTik(dt);
  binTik(dt); topTik(dt); cicekTik(dt); telTik(S.t); yoneticiIzTik();
  isaretTik(S.t); balonlarTik(); bankOrtakTik(); martiTik();
  BBM.tik(dt, S.t, P); bbTik(); parkurTik(dt); if (S.ekran === 'oyun') ORIENT.tik(dt, S.t);
  renderer.render(scene, camera);
  fpsOlc.kare++; if (simdi - fpsOlc.t0 > 1000) { fpsOlc.deger = fpsOlc.kare * 1000 / (simdi - fpsOlc.t0); fpsOlc.kare = 0; fpsOlc.t0 = simdi; }
  kaliteIzle(dt);
  requestAnimationFrame(dongu);
}
Ses.bolum = () => { const b = S.ekran === 'oyun' ? bolgeBul(P.x, P.z) : null; return b ? Math.max(0, BOLGELER.indexOf(b)) % 4 : 0; };

yerlestir(DOGUS.x, DOGUS.z, DOGUS.yaw);   
{ const q = noktaYer('postaci'); POSTACI_K.grup.position.set(q.x, q.y, q.z); POSTACI_K.grup.rotation.y = 0; }   
DUNYA.araziHepsiInce(DOGUS.x, DOGUS.z, KALITE.seviye);
yukle(1, 'Hazır!');
boyutla();
renderer.compile(scene, camera);
YUK.hidden = true;

const R_soyle0 = R.soyle.bind(R); let kapakRepBekle = null;
R.soyle = (id, o) => { if (id === 'kapak' && S.ekran === 'kapak') { kapakRepBekle = [id, o]; return; } return R_soyle0(id, o); };
kapakAc();
{ const bb = ARA.querySelector('.ma-kapak [data-git="giris"]'); if (bb) bb.textContent = 'Başlat'; }
requestAnimationFrame(dongu);

window.oyunAsama = () => {
  if (S.ekran !== 'oyun') return S.ekran || 'kapak';
  if (KB.kart) return 'kimbilir_atolye';
  if (ORIENT.aktif() || ORIENT.dolasiyor()) return 'atolye_oryantiring';
  if (KOP) return 'kopru_pano';
  if (ZAM) return 'su_evi';
  if (BBM.icinde(P.x, P.z)) return 'kimbilir';
  if (PARKUR.hedef && PARKUR.hedef()) return 'atolye_parkur';
  const a = suankiAdim(); return a ? 'etap_' + String(a.id || a.ad || a).slice(0, 24) : 'serbest';
};
window.__ada3b = {
  S, P, B, tus, cubuk, kamera, FARE, etkiles, aletDegistir, isaretGonder, suankiAdim, hedefNokta, yakinEtkilesim, anahtarYer, noktaYer, anahtarYerde, O, kapiAcikMi: id => kapiAcikMi(KAPI[id]), tutanlar,
  isinla(x, z, yaw) { yerlestir(x, z, yaw); },
  parkur: () => PARKUR, parkurEkip(v) { PARKUR_EKIP = !!v; if (v) PARKUR.ac(); }, ykAcik, parkurKilavuz: () => parkurKilavuzMu(),
  isinDurum: () => ({ sutun: HEDEF_SUTUN.visible, halka: HEDEF_HALKA.visible, konum: HEDEF_SUTUN.position.toArray().map(v => +v.toFixed(1)) }),
  kapiDonus: id => +DUNYA.kapi[id].m.rotation.y.toFixed(2), anahtarIsik: () => +ANAHTAR_ISIK.intensity.toFixed(2),
  noktaYer, fps: () => fpsOlc.deger, kalite: () => ({ seviye: SEVIYE[KALITE.seviye].ad, secim: KALITE.secim, dusurme: KALITE.dusurme }), kaliteUygula,
  scene, camera, THREE, yukseklik, yolUzak, sokakNokta, SOKAK_BOY, zeminTaban: (x, z) => zeminBul(x, z, yukseklik(x, z) + 0.1)[0], yollar: () => YOLLAR, 
  bayrakEkran: bayrakEkranKutusu,
  
  cizimMs(n = 20) {
    const gl = renderer.getContext(), t0 = performance.now();
    for (let i = 0; i < n; i++) { renderer.render(scene, camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); }
    return (performance.now() - t0) / n;
  },
  sure: () => O.sure(), mini: () => { if (KOP) { const z = KOP.c.durum(); return { tur: 'kopru', bitti: z.bitti, faz: z.calisiyor ? 'calisiyor' : z.sonuc }; } if (ZAM) { const z = ZAM.c.durum(); return { tur: 'zaman', bitti: z.bitti, faz: z.calisiyor ? 'calisiyor' : z.sonuc }; } const m = O.mini(); return m ? { tur: m.tur, faz: m.faz, bitti: !!m.bitti, a: m.a, c: m.c, N: m.N, saat: m.saat, seviye: m.tur === 'depo' ? O.MINI.depo.seviye(m) : null } : null; },
  asansor: () => ({ y: DUNYA.asansor.y, alt: DUNYA.asansor.alt, ust: DUNYA.asansor.ust }), salterSira: () => SALTER_SIRA(), evSayilari: () => evSayilari(),
  onayla: n => { S.onay = n; O.disGorevTazele(); }, haritaAc, haritaKapat, DUNYA, renderer, camera,
  sergi: () => ({ tezgah: SERGI_TEZGAH.map(t => { const k = DUNYA.sergi.tezgahlar.find(x => x.id === t.id); return { id: t.id, x: +k.x.toFixed(1), z: k.z }; }), parsel: ETKINLIK_PARSEL.map(p => ({ id: p.id, acik: DUNYA.sergi.parselAcik(p.id) })) }),
  sergiAc, parselAc, sergiSaat(s) { etkinlikDk = s == null ? null : dakikaCevir(s); DUNYA.sergi.parselGuncelle(simdiDk()); },
  bilgi: () => ({ cizim: renderer.info.render.calls, ucgen: renderer.info.render.triangles, agac: DUNYA.agacSay, etki: DUNYA.ETKI.length }),
  
  sakinler: () => (DUNYA.sakinler || []).map(g => ({ x: +g.position.x.toFixed(3), y: +g.position.y.toFixed(3), z: +g.position.z.toFixed(3), rota: g.userData.rota, sn: DUNYA.sunucuSn() })),
  martiAcik: () => !!(MARTI && MARTI.visible), etiketOf: e => etkilesimEtiketi(e), yakinBul: () => yakinEtkilesim(),
  katiAt: (x, z, y) => [...yakinKatilar(x, z, 1)].filter(o => !o.acik && o.y1 > y + BASAMAK && o.y0 < y + BOY).map(o => (o.daire ? { daire: 1, x: o.x, z: o.z, r: o.r, id: o.id } : { x0: o.x0, x1: o.x1, z0: o.z0, z1: o.z1, id: o.id })),
  icerde: (x, z, y) => { const r = it(x, z, y); return Math.hypot(r[0] - x, r[1] - z) > 0.05; },
  suda: (x, z) => derinSu(x, z, yukseklik(x, z)), suDusmeSay: () => suDusme, takildimKurtar, saglamMi, dogus: () => ({ x: DOGUS.x, z: DOGUS.z }),
  bb: () => BBM.test(), BB: BBM.BB, bbSik: () => BBM.sikOf(P.x, P.z), pusulaYer: () => ({ x: PB.x, y: PB.y, z: PB.z }), etiketGorunur: id => { const u = S.uzak.get(id); return !!(u && u.el && u.el.style.display !== 'none'); },
  
  islak: () => ({ sayac: ISLAK.sayac, usudu: ISLAK.usudu, kuruT: +ISLAK.kuruT.toFixed(2), sutun: MEYVE_SUTUN.visible, sutunKonum: MEYVE_SUTUN.position.toArray().map(v => +v.toFixed(1)), sinif: KOK.classList.contains('ma3b-usudu') }),
  islakAyar(o) { Object.assign(ISLAK, o || {}); if (!ISLAK.usudu) usumeBit(); },
  meyveAgac: () => (DUNYA.meyveAgac || []).map(a => ({ x: a.x, z: a.z, y: +a.y.toFixed(2) })), enYakinMeyve: () => { const a = enYakinMeyve(); return a ? { x: a.x, z: a.z } : null; },
  zamanlayiciAc: () => zamanlayiciAc(NOKTA.panel), zam: () => (ZAM ? ZAM.c.durum() : null), zamKur: l => ZAM && ZAM.c.programKur(l), zamCalistir: () => ZAM && ZAM.c.calistir(), zamHiz: ms => { ZAM_HIZ.ms = ms; },
  
  kopruAc, kopru: () => (KOP ? KOP.c.durum() : null), kopruKur: l => KOP && KOP.c.programKur(l), kopruCalistir: () => KOP && KOP.c.calistir(),
  kopruBilgi: () => ({ pano: GEC.kopru.pano, kurulu: kopruKurulu(), kalici: KOPRU.kalici, kalicilar: GEC.kopru.kalicilar(), yukari: GEC.kopru.yukari(), kademe: kopruKademe(), kiyiA: GEC.kopru.kiyiA(), kiyiB: GEC.kopru.kiyiB(1), SU: GEC.kopru.SU, UST: GEC.kopru.UST, kg: S.kg || null }),
  kopruHucre: (r, l) => GEC.kopru.hucre(r, l), kopruSuda: (x, z) => GEC.kopru.suda(x, z),
  kb: () => ({ acik: KB.acik, yuklendi: KB.yuklendi, zk: S.zk | 0, liste: KBM.liste(), noktalar: KBM.noktalar().map(n => ({ x: n.x, z: n.z, etk: n.etk.id, yer: n.yer, sorular: n.sorular.map(q => q.no) })), kart: KB.kart ? { etk: KB.kart.e.id, soru: KB.kart.q.no } : null, cozum: Object.assign({}, KB.cozum), ekip: kbEkip() }),
  orient: () => ORIENT, orientUrl(u) { ORIENT.ac(u, S.zk | 0, !!S.yk || !(S.zk >= 1)); return ORIENT.yeniden(S.zk | 0, !!S.yk || !(S.zk >= 1)); },
  kbAc: i => { const n = KBM.noktalar()[i || 0]; if (n) kbAc(n); }, kbUrl(u, c) { if (u) KB.url = u; if (c) KB.cevapUrl = c; KB.yuklendi = false; KBM.kapat(); kbYukle(); },
  ritim: () => ({ dusSay: RITIM.dusSay, sn: DUNYA.sunucuSn(), n: Math.floor(DUNYA.sunucuSn() / GEC.golet.VURUS), vurus: GEC.golet.durum.vurus, faz: GEC.golet.durum.faz, kurb: GEC.golet.durum.kIdx, taslar: GEC.golet.ritim.map(r => ({ x: r.x, z: r.z, dur: r.dur, acik: r.k.acik })), yavas: GEC.golet.yavasYol, kiyiA: GEC.golet.kiyiA, kiyiB: GEC.golet.kiyiB, VURUS: GEC.golet.VURUS }),
  katiAcik: (x, z) => [...yakinKatilar(x, z, 0.3)].filter(o => o.daire && Math.hypot(o.x - x, o.z - z) < 0.3).map(o => !!o.acik),
  flama: () => !!(DUNYA.flama && DUNYA.flama.visible), depoTasma: () => depoTasmaT > S.t,
  esitleme: () => esitleme, binDurum: () => (BIN ? { oy: BIN.oy, ks: BIN.ks, durum: BIN.durum } : null), kt: () => S.kt || {}, yk: () => !!S.yk, telSayi: () => TEL.length, seatOf, sabit: () => SABIT, ben: () => S.ben, uzakNesne: id => { const u = S.uzak.get(id); return u && u.m3 ? { x: u.m3.x, y: u.m3.y, z: u.m3.z } : null; }, binmeKonum: (oy, ks) => DUNYA.binmeKonum(oy, ks), dunya: () => DUNYA, binme: () => DUNYA.binme, kacis: () => DUNYA.kacisT, suAkis: () => DUNYA.suAkis
};
