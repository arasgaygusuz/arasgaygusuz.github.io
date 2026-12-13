
import * as THREE from './three.module.js';
import { atolyeDunya, PARKUR_ALAN } from './ada_parkur.js';
import { simgeCiz } from './ada_bilbakalim.js';

export const OR_KADEME = { 1: 'ilkokul', 2: 'ortaokul', 3: 'lise' };
export const OR_HALKA_R = 3.4;
export const OR_SINIR = [4, 8];
const ADA_SINIR = { x: 990, z: 590 };
const SERGI_YER = { x: -165, z: 411 };   
const kisitla = (v, a, b) => Math.min(b, Math.max(a, v));

export const OR_ROLLER = [
  { id: 'haritaci', ad: 'Haritacı', simge: 'kuzey' }, { id: 'yon', ad: 'Yön bulucu', simge: 'ok' }, { id: 'sayici', ad: 'Sayıcı', simge: 'sayi' },
  { id: 'okuyucu', ad: 'İpucu okuyucu', simge: 'goz' }, { id: 'onaylayici', ad: 'Onaylayıcı', simge: 'onay' }
];

const EK = { 0: "'ını", 1: "'ini", 2: "'sini", 3: "'ünü", 4: "'ünü", 5: "'ini", 6: "'sını", 7: "'sini", 8: "'ini" };
export const noktadan = (n, m) => n + ' noktadan ' + m + (EK[m] || "'ini");

export function orientAyikla(j, zk, hep) {
  const cikti = [];
  if (!j || j.success !== true || !Array.isArray(j.oryantiring)) return cikti;
  const kad = hep ? null : OR_KADEME[zk] || null;
  for (const e of j.oryantiring) {
    if (!e || e.sablon !== 'oryantiring' || !Number.isFinite(+e.id) || !Array.isArray(e.noktalar)) continue;
    if (e.evre !== 'acik' && e.evre !== 'sergide') continue;
    if (kad && e.kademe !== kad) continue;
    const n = e.noktalar.filter(q => q && Number.isFinite(q.x) && Number.isFinite(q.z) && q.x >= 0 && q.x <= PARKUR_ALAN.x && q.z >= 0 && q.z <= PARKUR_ALAN.z);
    if (n.length !== e.noktalar.length || n.length < OR_SINIR[0] || n.length > OR_SINIR[1]) continue;
    cikti.push({
      id: +e.id, baslik: String(e.baslik || 'Oryantiring'), kademe: String(e.kademe || ''), surum: +e.surum || 0, evre: e.evre, ders: e.ders ? 1 : 0,
      tamamlayan: String(e.tamamlayan || ''), ay: String(e.ay || ''), sure: Array.isArray(e.sure) ? e.sure.map(Number) : [15, 20], dis: String(e.dis || ''),
      noktalar: n.map(q => Object.assign(atolyeDunya(q.x, q.z), { kart: String(q.kart || ''), simge: String(q.simge || 'soru') }))
    });
  }
  return cikti;
}

export const gerekenUye = (kademe, ekipSay) => Math.max(1, kademe === 'ilkokul' ? ekipSay : Math.min(2, ekipSay));

export function rollerim(sira, uyeSay, bulunan) {
  const n = Math.max(1, uyeSay), say = n >= 4 ? 5 : 3, l = [];
  for (let r = 0; r < say; r++) if ((r + bulunan) % n === sira) l.push(OR_ROLLER[r]);
  return l;
}
const mesafe = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export function enKisaYol(n) {
  if (n.length < 2) return 0;
  let en = Infinity; const kul = [];
  const git = (son, say, top) => {
    if (top >= en) return; if (say === n.length) { en = top; return; }
    for (let i = 0; i < n.length; i++) { if (kul[i]) continue; kul[i] = true; git(i, say + 1, son < 0 ? 0 : top + mesafe(n[son], n[i])); kul[i] = false; }
  };
  git(-1, 0, 0); return en;
}

export function rotaYorum(sirali) {
  if (sirali.length < 3) return 'cok_yakin';
  let t = 0; for (let i = 1; i < sirali.length; i++) t += mesafe(sirali[i - 1], sirali[i]);
  const o = t / (enKisaYol(sirali) || 1);
  return o <= 1.1 ? 'cok_yakin' : o <= 1.35 ? 'yakin' : 'yeni';
}
const ROTA_METIN = { cok_yakin: 'Rotanız en kısa yola çok yakın!', yakin: 'Rotanız en kısa yola yakın.', yeni: 'Bir dahaki sefere yeni bir rota deneyin.' };

export function orientKur(scene, o) {
  const grup = new THREE.Group(); scene.add(grup);
  const halkaGeo = new THREE.RingGeometry(OR_HALKA_R - 0.4, OR_HALKA_R, 48);
  const tasGeo = new THREE.CylinderGeometry(0.75, 0.95, 0.9, 7);
  const levhaGeo = new THREE.PlaneGeometry(1.0, 1.0);
  const damgaGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.12, 20);
  const sutunGeo = new THREE.CylinderGeometry(0.6, 0.35, 22, 12, 1, true);
  const MAT = {
    halka: new THREE.MeshBasicMaterial({ color: 0xffb547, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }),
    halkaOk: new THREE.MeshBasicMaterial({ color: 0x4fd17a, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }),
    tas: new THREE.MeshLambertMaterial({ color: '#cbbfa8', flatShading: true }),
    tasSoluk: new THREE.MeshLambertMaterial({ color: '#cbbfa8', flatShading: true, transparent: true, opacity: 0.45 }),
    damga: new THREE.MeshLambertMaterial({ color: '#f0b429', flatShading: true }),
    sutun: new THREE.MeshBasicMaterial({ color: 0xfff3c4, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending })
  };
  const levhaDoku = {};
  function levha(simge) {
    if (levhaDoku[simge]) return levhaDoku[simge];
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(64, 64, 60, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#b3006b'; g.lineWidth = 8; g.stroke();
    simgeCiz(g, simge, '', 64, 64, 92);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; levhaDoku[simge] = t; return t;
  }
  
  const flama = new THREE.Group(); flama.visible = false; scene.add(flama);
  {
    const direk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.2, 8), new THREE.MeshLambertMaterial({ color: '#8a6a3c' }));
    direk.position.y = 1.6; flama.add(direk);
    const renk = ['#21b89c', '#ffd23f', '#3d9bff', '#ff7a59', '#8b6cf0'];
    for (let i = 0; i < 5; i++) {
      const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0.5, 0); sh.lineTo(0.25, -0.55); sh.closePath();
      const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: renk[i], side: THREE.DoubleSide }));
      m.position.set(0.1 + i * 0.52, 3.1 - i * 0.18, 0); flama.add(m);
    }
  }
  let flamaT = -1;

  let liste = [], acik = true, yukleme = null, url0 = 'yerel/ada_atolye_yayin', zk0 = 0, hep0 = false, yenileT = -1, ilkBildirim = false;
  let K = null, yardimci = false;
  let noktalar3 = [];   

  const hud = document.createElement('div'); hud.className = 'ma3b-or'; hud.hidden = true; hud.setAttribute('role', 'region'); hud.setAttribute('aria-label', 'Oryantiring');
  hud.innerHTML = '<div class="ma3b-or-ust">' +
    '<svg class="ma3b-or-gunes" viewBox="0 0 56 30" aria-hidden="true"><path d="M4 28 A24 24 0 0 1 52 28" fill="none" stroke="#ffe3a3" stroke-width="3" stroke-linecap="round"/><circle r="5" fill="#ffc83d"/><line x1="0" y1="28.5" x2="56" y2="28.5" stroke="#9fd8e8" stroke-width="2"/></svg>' +
    '<b class="ma3b-or-sayac" aria-live="polite"></b><span class="ma3b-or-halkalar" aria-hidden="true"></span>' +
    '<span class="ma3b-or-roller"></span>' +
    '<button type="button" class="ma3b-or-dug ma3b-or-kart-dug" aria-expanded="true">Kartlar</button>' +
    '<button type="button" class="ma3b-or-dug ma3b-or-yardim" hidden>Yardımcı</button>' +
    '<button type="button" class="ma3b-or-dug ma3b-or-bitir">Bitir</button></div>' +
    '<div class="ma3b-or-kartlar"></div>';
  o.ARA.appendChild(hud);
  const $h = s => hud.querySelector(s);
  $h('.ma3b-or-kart-dug').addEventListener('click', () => { const k = $h('.ma3b-or-kartlar'); k.hidden = !k.hidden; $h('.ma3b-or-kart-dug').setAttribute('aria-expanded', k.hidden ? 'false' : 'true'); });
  $h('.ma3b-or-bitir').addEventListener('click', () => bitir());
  $h('.ma3b-or-yardim').addEventListener('click', () => { yardimci = !yardimci; $h('.ma3b-or-yardim').classList.toggle('acik', yardimci); isaretGuncelle(); });

  function ekipSay() { return K && K.mod === 'ekip' ? 1 + o.ekip().length : 1; }
  function benSira() {
    if (!K || K.mod !== 'ekip') return 0;
    const ids = [String(o.ben()), ...o.ekip().map(u => String(u.id))].sort();
    return ids.indexOf(String(o.ben()));
  }
  function kartlariCiz() {
    const kap = $h('.ma3b-or-kartlar'); kap.innerHTML = '';
    if (!K) return;
    let acikI = K.e.noktalar.map((p, i) => i).filter(i => !K.bulunan.includes(i));
    if (K.e.kademe === 'ilkokul') acikI = acikI.slice(0, 4);   
    for (const i of acikI) {
      const p = K.e.noktalar[i], hedef = K.hedef === i;
      const k = document.createElement('div'); k.className = 'ma3b-or-kart' + (hedef ? ' hedef' : ''); k.dataset.i = i;
      const cv = document.createElement('canvas'); cv.width = cv.height = 48; cv.setAttribute('aria-hidden', 'true'); simgeCiz(cv.getContext('2d'), p.simge, '', 24, 24, 42);
      const m = document.createElement('span'); m.className = 'ma3b-or-kart-metin'; m.textContent = p.kart;
      const dinle = document.createElement('button'); dinle.type = 'button'; dinle.className = 'ma3b-or-dinle'; dinle.textContent = 'Dinle'; dinle.setAttribute('aria-label', 'Yeniden dinle: ' + p.kart);
      dinle.addEventListener('click', () => kartOku(i));
      k.append(cv, m, dinle);
      if (K.e.kademe === 'ilkokul' && K.mod !== 'dolas') {
        if (!hedef) {
          const b = document.createElement('button'); b.type = 'button'; b.className = 'ma3b-or-hedef-sec'; b.textContent = 'Hedefimiz';
          b.addEventListener('click', () => hedefSec(i)); k.appendChild(b);
        } else {
          const say = document.createElement('span'); say.className = 'ma3b-or-onaylar'; const u = Math.max(1, K.u || ekipSay());
          say.setAttribute('aria-label', K.ho + ' / ' + u + ' onay');
          say.innerHTML = Array.from({ length: u }, (_, j) => '<i class="' + (j < K.ho ? 'dolu' : '') + '"></i>').join('');
          k.appendChild(say);
          if (!K.hb) { const b = document.createElement('button'); b.type = 'button'; b.className = 'ma3b-or-onayla'; b.textContent = 'Onayla'; b.addEventListener('click', () => hedefOnay()); k.appendChild(b); }
        }
      }
      kap.appendChild(k);
    }
  }
  function hudCiz() {
    hud.hidden = !K;
    if (!K) return;
    const n = K.e.noktalar.length, m = K.bulunan.length;
    $h('.ma3b-or-sayac').textContent = m + '/' + n;
    $h('.ma3b-or-halkalar').innerHTML = K.e.noktalar.map((p, i) => '<i class="' + (K.bulunan.includes(i) ? 'dolu' : '') + '"></i>').join('');
    const rk = $h('.ma3b-or-roller'); rk.innerHTML = '';
    if (K.mod !== 'dolas') {
      const l = K.mod === 'ekip' ? rollerim(benSira(), ekipSay(), m) : OR_ROLLER.slice(0, 3);
      for (const r of l) { const cv = document.createElement('canvas'); cv.width = cv.height = 34; cv.title = r.ad; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Rolün: ' + r.ad); cv.dataset.rol = r.id; simgeCiz(cv.getContext('2d'), r.simge, '', 17, 17, 30); rk.appendChild(cv); }
    }
    $h('.ma3b-or-gunes').style.display = K.e.kademe === 'ilkokul' || K.mod === 'dolas' ? 'none' : '';   
    $h('.ma3b-or-yardim').hidden = !hep0;
    $h('.ma3b-or-bitir').textContent = K.mod === 'dolas' ? 'Alıştırmayı bitir' : 'Bitir';
    hud.classList.toggle('dolas', K.mod === 'dolas');
    kartlariCiz();
  }
  function gunesCiz() {
    if (!K || K.mod === 'dolas') return;
    const bant = (K.e.sure[1] || 20) * 60, f = kisitla(K.sure / bant, 0, 1), a = Math.PI * (1 - f);
    const c = $h('.ma3b-or-gunes circle'); c.setAttribute('cx', (28 + 24 * Math.cos(a)).toFixed(1)); c.setAttribute('cy', (28 - 24 * Math.sin(a)).toFixed(1));
    c.setAttribute('fill', f >= 1 ? '#ff8a3d' : '#ffc83d');
  }
  function kartOku(i) { if (!K || !o.R || !o.R.balon || !K.e.noktalar[i]) return; if (o.R.dur) o.R.dur(); o.R.balon(K.e.noktalar[i].kart, 6000); }   

  function temizle() { while (grup.children.length) grup.remove(grup.children[0]); noktalar3 = []; }
  function isaretKur(e, soluk) {
    temizle();
    if (!e) return;
    e.noktalar.forEach((q0, i) => {
      const k = o.kuru ? o.kuru(kisitla(q0.x, -ADA_SINIR.x, ADA_SINIR.x), kisitla(q0.z, -ADA_SINIR.z, ADA_SINIR.z)) : null, q = k || q0, y = o.zemin(q.x, q.z);
      const g = new THREE.Group(); g.position.set(q.x, y + 0.05, q.z);
      const h = new THREE.Mesh(halkaGeo, MAT.halka); h.rotation.x = -Math.PI / 2; h.position.y = 0.1;
      const tas = new THREE.Mesh(tasGeo, soluk ? MAT.tasSoluk : MAT.tas); tas.position.y = 0.45; tas.castShadow = !soluk;
      const lv = new THREE.Mesh(levhaGeo, new THREE.MeshBasicMaterial({ map: levha(q0.simge), transparent: true, opacity: soluk ? 0.5 : 1 }));
      lv.position.set(0, 1.55, 0);
      const dm = new THREE.Mesh(damgaGeo, MAT.damga); dm.position.y = 0.96; dm.visible = false;
      const st = new THREE.Mesh(sutunGeo, MAT.sutun); st.position.y = 11; st.visible = false;
      g.add(h, tas, lv, dm, st); grup.add(g);
      noktalar3.push({ i, x: q.x, z: q.z, y, grup: g, halka: h, levha: lv, damga: dm, sutun: st });
    });
    isaretGuncelle();
  }
  function isaretGuncelle() {
    for (const n of noktalar3) {
      const b = !!(K && K.bulunan.includes(n.i));
      n.damga.visible = b; n.halka.material = b ? MAT.halkaOk : MAT.halka;
      n.sutun.visible = !!(yardimci && K && !b);   
    }
  }

  function yeniKosu(e, mod, sn) {
    K = { e, mod, bulunan: [], rota: [], hedef: -1, ho: 0, hb: 0, u: 1, sure: sn || 0, mola: false, bitti: false, gonderT: {}, bekleT: -9, bekleBasla: mod === 'ekip' };
    isaretKur(e, mod === 'dolas'); hudCiz(); gunesCiz();
    return K;
  }
  function basla(id) {
    const e = liste.find(x => x.id === +id);
    if (!acik || !e) return false;
    if (e.evre !== 'acik') { o.toast('Bu oryantiring şu an sergide. Dolaşabilirsiniz.', 'bilgi'); return false; }
    if (!e.ders) { o.toast('Bu oryantiring ders ya da kulüp saatinde açılır.', 'bilgi'); o.R && o.R.soyle('orient_ders', { oncelik: 1 }); return false; }
    if (o.sureKalanDk() < (e.sure[0] || 15)) { o.toast('Bugünlük süren az kaldı. Yarın birlikte deneyelim!', 'bilgi'); o.R && o.R.soyle('orient_sure_az', { oncelik: 1 }); return false; }   
    if (K && !K.bitti && K.mod !== 'dolas') return false;
    const es = o.esitleme();
    if (es && o.ekipli()) { yeniKosu(e, 'ekip'); es.islem({ t: 'or', o: 'basla', e: e.id, v: e.surum }); }
    else {   
      const kos = yeniKosu(e, 'tek'), oku = () => { if (K === kos && !K.bitti && !K.bulunan.length) kartOku(K.e.noktalar.findIndex((p, i) => !K.bulunan.includes(i))); };
      if (o.R) o.R.soyle('orient_tek', { oncelik: 1, bitti: oku });
      setTimeout(oku, 3500);
      return true;
    }
    o.R && o.R.soyle('orient_basla', { oncelik: 2 });
    return true;
  }
  function dolas(id) {
    const e = liste.find(x => x.id === +id);
    if (!e || e.evre !== 'sergide') return false;
    if (K && !K.bitti && K.mod !== 'dolas') return false;
    yeniKosu(e, 'dolas'); o.R && o.R.soyle('orient_sergi_dolas', { oncelik: 1 });
    return true;
  }
  function hedefSec(i) {
    if (!K) return;
    if (K.mod === 'ekip') { const es = o.esitleme(); if (es) es.islem({ t: 'or', o: 'hedef', i }); K.hedef = i; K.ho = 1; K.hb = 1; }
    else { K.hedef = i; K.ho = 1; K.hb = 1; if (o.R && o.R.balon) o.R.balon('Ben de onaylıyorum. Hedefimiz bu!', 4000); }   
    kartOku(i); hudCiz();
  }
  function hedefOnay() { if (!K || K.hedef < 0) return; const es = o.esitleme(); if (K.mod === 'ekip' && es) es.islem({ t: 'or', o: 'onay' }); K.hb = 1; K.ho++; hudCiz(); }
  function bulundu(i, ses) {
    if (!K || K.bulunan.includes(i)) return;
    K.bulunan.push(i); K.rota.push(i);
    if (K.hedef === i) { K.hedef = -1; K.ho = 0; K.hb = 0; }
    const n = noktalar3.find(x => x.i === i);
    if (n) { o.parilti(n.x, n.y + 1.6, n.z, o.azalt ? 8 : 26, '#ffd36b'); }
    if (ses !== false && o.Ses) o.Ses.cal('tik');
    isaretGuncelle(); hudCiz();
    if (K.bulunan.length >= K.e.noktalar.length) { if (K.mod !== 'ekip') bitti(); }
    else if (o.R) { if (K.mod === 'tek') { const s = K.e.noktalar.findIndex((p, j) => !K.bulunan.includes(j)); o.R.balon('Buldunuz! Sıradaki kart: ' + K.e.noktalar[s].kart, 6000); } else o.R.soyle('orient_nokta', { oncelik: 1 }); }
  }
  function bitir() {
    if (!K || K.bitti) return;
    if (K.mod === 'ekip') { const es = o.esitleme(); if (es) es.islem({ t: 'or', o: 'bitir' }); }
    bitti();
  }
  function bitti() {
    if (!K || K.bitti) return;
    K.bitti = true;
    const n = K.e.noktalar.length, m = K.bulunan.length, P = o.P, dol = K.mod === 'dolas';
    if (o.Ses) o.Ses.cal('basari');
    flama.position.set(P.x + 1.2, o.zemin(P.x + 1.2, P.z) , P.z); flama.visible = true; flamaT = 0;
    o.parilti(P.x, P.y + 1.4, P.z, o.azalt ? 20 : 60);
    o.R && o.R.soyle('orient_bitti', { oncelik: 2 });
    const rota = K.rota.map(i => K.e.noktalar[i]);
    const yorum = rotaYorum(rota);
    const md = o.modal('ma3b-or-bitis', '<div class="ma3b-or-flama" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>' +
      '<h3>' + o.esc(dol ? 'Alıştırma bitti!' : noktadan(n, m) + ' bulduk!') + '</h3>' +
      (dol ? '<p class="ma3b-or-not">Sergide dolaştınız; kayıt tutulmaz.</p>' :
        '<canvas class="ma3b-or-rota" width="330" height="198" role="img" aria-label="Ekibinizin rotası"></canvas><p class="ma3b-or-rota-yorum">' + o.esc(ROTA_METIN[yorum]) + '</p>') +
      (K.e.dis ? '<p class="ma3b-or-dis"><b>Ekran dışı görev:</b> ' + o.esc(K.e.dis) + '</p>' : '') +
      '<div class="ma-modal-dug"><button type="button" class="ma-birincil" data-kapat>Tamam</button></div>', { disKapat: false, kapandi: () => { K = null; temizle(); hudCiz(); } });
    const cv = md.querySelector('.ma3b-or-rota');
    if (cv) {   
      const g = cv.getContext('2d'), sx = cv.width / 2200, x = p => (p.x + 1100) * sx, z = p => (p.z + 660) * sx;
      g.fillStyle = '#e7f4f8'; g.fillRect(0, 0, cv.width, cv.height);
      K.e.noktalar.forEach((p, i) => { g.strokeStyle = '#b3006b'; g.lineWidth = 2; g.beginPath(); g.arc(x(p), z(p), 6, 0, Math.PI * 2); g.stroke(); if (K.bulunan.includes(i)) { g.fillStyle = '#b3006b'; g.fill(); } });
      if (rota.length > 1) { g.strokeStyle = '#1d6f8f'; g.lineWidth = 3; g.setLineDash([6, 4]); g.beginPath(); rota.forEach((p, i) => (i ? g.lineTo(x(p), z(p)) : g.moveTo(x(p), z(p)))); g.stroke(); g.setLineDash([]); }
    }
    hud.hidden = true;
  }

  function veri(z) {
    if (!z) return;
    const e = liste.find(x => x.id === +z.e);
    if (!e) return;
    if (!K || K.e.id !== e.id || K.mod !== 'ekip' || K.bitti) {
      if (z.bit) return;   
      if (K && !K.bitti && K.mod !== 'dolas' && K.e.id !== e.id) return;
      yeniKosu(e, 'ekip', z.sn || 0);
      o.R && o.R.soyle('orient_basla', { oncelik: 1 });
    }
    if (K.bekleBasla && z.bit) return;   
    K.bekleBasla = false;
    K.u = z.u || 1; K.ho = z.ho | 0; K.hb = z.hb | 0; K.hedef = z.h | 0;
    for (const i of z.b || []) if (!K.bulunan.includes(i)) bulundu(i);
    hudCiz();
    if (z.bit && !K.bitti) bitti();
  }

  let sonOlcum = 0;
  function tik(dt, t) {
    if (flamaT >= 0) { flamaT += dt; if (flamaT > 9) { flamaT = -1; flama.visible = false; } else flama.rotation.y += dt * 0.6; }
    if (yenileT < 0) yenileT = t + 60;
    else if (acik && t > yenileT) { yenileT = t + 60; if (K === null || K.mod !== 'dolas') yenile(); }   
    for (const n of noktalar3) n.halka.material.opacity = 0.7 + Math.sin(t * 2.4 + n.x) * 0.15;
    if (!K || K.bitti) return;
    if (K.mod !== 'dolas') {
      K.sure += dt;
      if (t - sonOlcum > 1) { sonOlcum = t; gunesCiz(); }
      if (!K.mola && K.sure > (K.e.sure[1] || 20) * 60) { K.mola = true; o.R && o.R.soyle('orient_mola', { oncelik: 1 }); }   
    }
    const P = o.P, ekip = K.mod === 'ekip' ? o.ekip() : [];
    for (const n of noktalar3) {
      if (K.bulunan.includes(n.i)) continue;
      if (Math.hypot(P.x - n.x, P.z - n.z) > OR_HALKA_R) continue;
      const icinde = 1 + ekip.filter(u => Math.hypot(u.x - n.x, u.z - n.z) <= OR_HALKA_R).length;
      const gerek = K.mod === 'ekip' ? gerekenUye(K.e.kademe, 1 + ekip.length) : 1;
      if (icinde >= gerek) {
        if (K.mod === 'ekip') {
          if (!K.bekleBasla && t - (K.gonderT[n.i] || -9) > 2) { K.gonderT[n.i] = t; const es = o.esitleme(); if (es) es.islem({ t: 'or', o: 'bul', e: K.e.id, i: n.i, gx: +n.x.toFixed(2), gz: +n.z.toFixed(2) }); }
        } else bulundu(n.i);
      } else if (t - K.bekleT > 6) { K.bekleT = t; o.R && o.R.soyle('orient_ekip_bekle', { oncelik: 1 }); }
    }
  }

  function yenile() {
    if (!acik) return Promise.resolve(0);
    const eski = liste;
    return fetch(url0 + (url0.includes('?') ? '&' : '?') + 't=' + Date.now(), { credentials: 'same-origin', cache: 'no-store' })
      .then(r => (r.ok ? r.json() : null))
      .then(j => {
        liste = orientAyikla(j, zk0, hep0);
        
        for (const a of eski) { if (a.evre === 'acik' && !liste.some(b => b.id === a.id && b.evre === 'acik') && !(K && K.e.id === a.id)) { o.toast('Oryantiring kapandı. Katılan tüm ekiplere teşekkürler!', 'bilgi'); o.parilti(o.P.x, o.P.y + 1.4, o.P.z, o.azalt ? 10 : 40); o.R && o.R.soyle('orient_kapandi', { oncelik: 1 }); } }
        if (K && !K.bitti) { const y = liste.find(x => x.id === K.e.id); if (y) { K.e.evre = y.evre; K.e.tamamlayan = y.tamamlayan; } }
        if (!K) sergiTaslari();
        if (liste.some(x => x.evre === 'acik' && x.ders) && !ilkBildirim) { ilkBildirim = true; o.toast('Haritada (M) bir oryantiring var!', 'bilgi'); }
        return liste.length;
      })
      .catch(() => { liste = eski; return liste.length; });
  }
  
  function sergiTaslari() { const s = liste.find(x => x.evre === 'sergide'); if (s) isaretKur(s, true); else temizle(); }

  return {
    ac(url, zk, hep) { if (url) url0 = url; zk0 = zk | 0; hep0 = !!hep; if (!yukleme) yukleme = yenile().then(n => { yenileT = -1; return n; }); return yukleme; },
    yeniden(zk, hep) { zk0 = zk | 0; hep0 = !!hep; yukleme = null; return this.ac(url0, zk0, hep0); },
    acKapat(v, zk, hep) { const once = acik; acik = !!v; if (!acik) { if (K && !K.bitti) bitir(); liste = []; temizle(); yukleme = null; } else if (!once) { yukleme = null; this.ac(url0, zk, hep); } },
    tik, veri, basla, dolas, bitir, hedefSec, hedefOnay,
    aktif: () => !!(K && !K.bitti && K.mod !== 'dolas'),
    dolasiyor: () => !!(K && !K.bitti && K.mod === 'dolas'),
    liste: () => liste,
    
    haritaKatman(ic, alt, hx, hz, kapat) {
      const gul = document.createElement('div'); gul.className = 'ma3b-harita-gul'; gul.setAttribute('aria-label', 'Yön gülü: kuzey yukarıda');
      gul.innerHTML = '<b class="k">K</b><b class="d">D</b><b class="g">G</b><b class="b">B</b><i></i>';
      if (K && !K.bitti) {
        ic.appendChild(gul);
        K.e.noktalar.forEach((p, i) => {
          const s = document.createElement('span'); s.className = 'ma3b-hk or-nokta' + (K.bulunan.includes(i) ? ' dolu' : '');
          s.style.left = (hx(p.x) * 100) + '%'; s.style.top = (hz(p.z) * 100) + '%'; s.setAttribute('aria-hidden', 'true'); ic.appendChild(s);
        });
        return K.mod === 'dolas' ? 'ok' : K.e.kademe === 'ilkokul' ? 'ok' : K.e.kademe === 'ortaokul' ? 'nokta' : 'yok';   
      }
      if (!acik || !liste.length) return 'ok';
      ic.appendChild(gul);
      for (const e of liste.filter(x => x.evre === 'acik').slice(0, 2)) {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'ma-birincil ma3b-or-basla'; b.dataset.id = e.id;
        b.textContent = e.ders ? 'Oryantiring başlat' : 'Oryantiring (ders saatinde)'; b.title = e.baslik; b.disabled = !e.ders;
        b.addEventListener('click', () => { kapat(); basla(e.id); });
        alt.insertBefore(b, alt.firstChild);
      }
      const sergide = liste.filter(x => x.evre === 'sergide');
      if (sergide.length) {
        const s = document.createElement('button'); s.type = 'button'; s.className = 'ma3b-hk or-sergi';
        s.style.left = (hx(SERGI_YER.x) * 100) + '%'; s.style.top = (hz(SERGI_YER.z) * 100) + '%';
        const e = sergide[0], baslik = 'Sergi: ' + e.baslik + ' · dolaş' + (e.tamamlayan ? ' (' + e.tamamlayan + ')' : '');
        s.title = baslik; s.setAttribute('aria-label', baslik); s.dataset.id = e.id;
        s.addEventListener('click', () => { kapat(); dolas(e.id); });
        ic.appendChild(s);
        if (e.tamamlayan) { const t = document.createElement('span'); t.className = 'ma3b-hk or-toplam'; t.style.left = s.style.left; t.style.top = 'calc(' + s.style.top + ' + 20px)'; t.textContent = e.tamamlayan; ic.appendChild(t); }
      }
      return 'ok';
    },
    
    durum: () => ({
      acik, liste: liste.map(e => ({ id: e.id, evre: e.evre, ders: e.ders, kademe: e.kademe, n: e.noktalar.length, tamamlayan: e.tamamlayan, baslik: e.baslik })),
      kosu: K ? { e: K.e.id, mod: K.mod, bulunan: K.bulunan.slice(), rota: K.rota.slice(), hedef: K.hedef, ho: K.ho, hb: K.hb, u: K.u, bitti: K.bitti, mola: K.mola, sure: Math.round(K.sure), bekleBasla: K.bekleBasla } : null,
      hud: !hud.hidden, halkalar: noktalar3.map(n => ({ i: n.i, x: +n.x.toFixed(2), z: +n.z.toFixed(2), damga: n.damga.visible, soluk: n.grup.children[1].material === MAT.tasSoluk })),
      flama: flama.visible, roller: [...hud.querySelectorAll('.ma3b-or-roller canvas')].map(c => c.dataset.rol), sira: benSira()
    }),
    sureEkle(sn) { if (K) K.sure += sn; }
  };
}
