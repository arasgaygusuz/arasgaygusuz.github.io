
import * as THREE from './three.module.js';
import { yukseklik, dereYuzey, cizgiUzak, DERE } from './ada_arazi.js';
import { katiDaire, mat } from './ada_yapi.js';

const OK = (d, renk) => '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" fill="' + renk + '"/><path d="' + d + '" fill="#fff"/></svg>';
export const KOPRU_ZK = {
  ileri: { ad: 'İleri', simge: OK('M24 9l12 14h-8v16h-8V23h-8z', '#21b89c') },
  sol: { ad: 'Sola', simge: OK('M9 24l14-12v8h16v8H23v8z', '#4a7fd0') },
  sag: { ad: 'Sağa', simge: OK('M39 24L25 12v8H9v8h16v8z', '#e08a3a') }
};

export const KOPRU_KADEME = {
  1: { ad: 'K1', R: 3, kaya: [[1, 1]], hedef: [2, 2], bozuk: [], havuz: ['ileri1', 'sag1', 'ileri2', 'ileri3'], dogru: ['ileri1', 'sag1', 'ileri2', 'ileri3'] },
  2: { ad: 'K2', R: 4, kaya: [[1, 1], [3, 0], [2, 2]], hedef: [3, 1], bozuk: [], havuz: ['ileri1', 'sag1', 'ileri2', 'sol1', 'ileri3', 'ileri4'], dogru: ['ileri1', 'sol1', 'ileri2', 'ileri3', 'sag1', 'ileri4'] }
};
KOPRU_KADEME[3] = KOPRU_KADEME[2]; KOPRU_KADEME[4] = KOPRU_KADEME[2];
export const KOPRU_SATIR = 5;   
export const KOPRU_IPUCU = 'Kayaya değmeden: önce hangi yöne?';

export function kopruCalistir(program, K) {
  let l = 1, r = -1, hata = null, sonuc = '';
  const yol = [], adimlar = [];
  for (const c of program) {
    if (sonuc) { adimlar.push({ kart: c, gecersiz: true, hucre: null, gorsel: { yol: yol.slice(), son: [r, l], hata } }); continue; }
    let nl = l, nr = r;
    if (c === 'ileri') nr++; else if (c === 'sol') nl--; else if (c === 'sag') nl++;
    let neden = '';
    if (nl < 0 || nl > 2 || nr < 0 || nr >= K.R || (r < 0 && c !== 'ileri')) neden = 'disari';
    else if (K.kaya.some(q => q[0] === nr && q[1] === nl)) neden = 'kaya';
    if (neden) { sonuc = neden; hata = [nr, nl]; adimlar.push({ kart: c, gecersiz: true, hucre: [nr, nl], dus: true, gorsel: { yol: yol.slice(), son: [r, l], hata } }); continue; }
    l = nl; r = nr; yol.push([r, l]);
    adimlar.push({ kart: c, gecersiz: false, hucre: [r, l], gorsel: { yol: yol.slice(), son: [r, l], hata: null } });
  }
  if (!sonuc) sonuc = r === K.hedef[0] && l === K.hedef[1] ? 'akti' : 'eksik';
  const cikis = [];
  if (sonuc === 'akti') for (let i = K.hedef[0] + 1; i < KOPRU_SATIR; i++) cikis.push([i, K.hedef[1]]);
  return { adimlar, sonuc, yol, cikis, sonGorsel: { yol: yol.concat(cikis), son: sonuc === 'akti' ? [KOPRU_SATIR, K.hedef[1]] : [r, l], hata: sonuc === 'eksik' ? [r + 1, l] : hata, bitti: sonuc === 'akti' } };
}

function kopruCiz(g, d, t, K) {
  const W = 360, H = 320, satir = KOPRU_SATIR + 2, cs = Math.floor(H / satir), x0 = Math.round(W / 2 - cs * 1.5);
  const yS = r => H - (r + 2) * cs;   
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  g.fillStyle = '#fff8e8'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#9fd07a'; g.fillRect(x0 - 20, yS(-1), cs * 3 + 40, cs); g.fillRect(x0 - 20, 0, cs * 3 + 40, cs);
  g.fillStyle = '#7cc8ef'; g.fillRect(x0 - 20, cs, cs * 3 + 40, cs * KOPRU_SATIR);
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2;
  for (let i = 0; i < 4; i++) { const yy = cs + 12 + i * cs * 1.2 + Math.sin(t * 1.5 + i) * 3; g.beginPath(); g.moveTo(x0 - 14, yy); g.quadraticCurveTo(x0 + cs * 1.5, yy - 6, x0 + cs * 3 + 14, yy); g.stroke(); }
  const mx = l => x0 + l * cs + cs / 2, my = r => yS(r) + cs / 2;
  
  g.fillStyle = 'rgba(255,255,255,.55)';
  for (let r = 0; r < KOPRU_SATIR; r++) for (let l = 0; l < 3; l++) { g.beginPath(); g.arc(mx(l), my(r), 3.2, 0, 6.28); g.fill(); }
  
  g.strokeStyle = '#ffb020'; g.setLineDash([5, 4]); g.lineWidth = 3; g.beginPath(); g.arc(mx(K.hedef[1]), my(K.hedef[0]), cs * 0.42, 0, 6.28); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#ffd23f'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? cs * 0.1 : cs * 0.22; g.lineTo(mx(K.hedef[1]) + Math.cos(a) * rr, my(K.hedef[0]) + Math.sin(a) * rr); } g.fill();
  for (const [r, l] of K.kaya) { g.fillStyle = '#8a96a3'; g.beginPath(); g.ellipse(mx(l), my(r), cs * 0.4, cs * 0.34, 0, 0, 6.28); g.fill(); g.fillStyle = '#b0bac4'; g.beginPath(); g.ellipse(mx(l) - 4, my(r) - 4, cs * 0.18, cs * 0.12, 0, 0, 6.28); g.fill(); }
  const yol = (d && d.yol) || [];
  g.fillStyle = '#e3d6bf'; g.strokeStyle = '#a89878'; g.lineWidth = 2;
  for (const [r, l] of [[-1, 1], ...yol]) { if (r >= KOPRU_SATIR) continue; g.beginPath(); g.arc(mx(l), my(r), cs * 0.36, 0, 6.28); g.fill(); g.stroke(); }
  if (d && d.hata && d.hata[0] >= 0 && d.hata[0] < KOPRU_SATIR + 1) { const [r, l] = d.hata; if (l >= 0 && l <= 2) { g.strokeStyle = '#ff6f61'; g.lineWidth = 3; g.beginPath(); g.arc(mx(l), my(Math.min(r, KOPRU_SATIR)), cs * 0.34, 0, 6.28); g.stroke(); } }
  
  const iz = [[-1, 1], ...yol.filter(([r]) => r < KOPRU_SATIR)];
  if (iz.length > 1) {
    g.strokeStyle = 'rgba(43,179,170,.85)'; g.lineWidth = 3; g.setLineDash([6, 5]); g.beginPath();
    iz.forEach(([r, l], i) => (i ? g.lineTo(mx(l), my(r)) : g.moveTo(mx(l), my(r)))); g.stroke(); g.setLineDash([]);
    g.font = 'bold 13px "Segoe UI", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    iz.slice(1).forEach(([r, l], i) => { g.fillStyle = '#2bb3aa'; g.beginPath(); g.arc(mx(l) + cs * 0.27, my(r) - cs * 0.27, 8, 0, 6.28); g.fill(); g.fillStyle = '#fff'; g.fillText(String(i + 1), mx(l) + cs * 0.27, my(r) - cs * 0.26); });
  }
  const son = (d && d.son) || [-1, 1], sx = mx(son[1]), sy = son[0] >= KOPRU_SATIR ? cs / 2 : my(son[0]);
  g.fillStyle = '#2bb3aa'; g.beginPath(); g.arc(sx, sy, cs * 0.24, 0, 6.28); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(sx - 4, sy - 2, 2.6, 0, 6.28); g.arc(sx + 4, sy - 2, 2.6, 0, 6.28); g.fill();
}
export const KOPRU_GOREV = {
  ad: 'kopru', KADEME: KOPRU_KADEME, ZK: KOPRU_ZK, tuval: [360, 320], aria: 'Köprü taşları',
  gorsel0: () => ({ yol: [], son: [-1, 1], hata: null }),
  calistir: (program, K) => kopruCalistir(program, K),
  ciz: kopruCiz,
  ses: a => (a.gecersiz ? (a.dus ? 'su' : 'say') : 'salter'),
  basari: { metin: 'Köprü kuruldu!' },
  yanlis: () => ({ metin: 'Yol yarıda bitti.', replik: 'kopru_yarida' }),
  ipucu: () => ({ metin: KOPRU_IPUCU, replik: 'kopru_ipucu' })
};

export function gecitKur(scene) {
  const ekle = o => { scene.add(o); return o; };
  
  const C = { x: 300, z: -180 };
  const F = (() => { const x = 0.46, z = 0.888, L = Math.hypot(x, z); return { x: x / L, z: z / L }; })();
  const Rv = { x: -F.z, z: F.x };
  const SU = dereYuzey(cizgiUzak(DERE, C.x, C.z).s), UST = SU + 0.35;
  const yer = (d, lat) => ({ x: C.x + F.x * d + Rv.x * lat, z: C.z + F.z * d + Rv.z * lat });
  const hucreXZ = (r, l) => yer(-3.3 + r * 2.2, (l - 1) * 2.2);
  const tasGeo = new THREE.CylinderGeometry(1.0, 1.15, 1.6, 10);
  const tasMat = mat('#d9cdb4');
  const taslar = {};
  const tasYap = (r, l, kalici) => {
    const q = hucreXZ(r, l), m = new THREE.Mesh(tasGeo, tasMat); m.castShadow = true; m.receiveShadow = true;
    m.position.set(q.x, UST - 0.8, q.z); ekle(m);
    const k = katiDaire(q.x, q.z, 1.0, UST - 1.6, UST); k.acik = !kalici; k.kopru = 1;
    const t = { r, l, x: q.x, z: q.z, m, k, f: kalici ? 1 : 0, hedef: kalici ? 1 : 0, kalici: !!kalici };
    m.visible = t.f > 0.02; m.position.y = UST - 0.8 - (1 - t.f) * 1.7;
    return t;
  };
  const baslangic = tasYap(-1, 1, true);
  for (let r = 0; r < KOPRU_SATIR; r++) for (let l = 0; l < 3; l++) taslar[r + ',' + l] = tasYap(r, l, false);
  
  const kayaGeo = new THREE.IcosahedronGeometry(0.95, 0), kayalar = {};
  for (const K of [KOPRU_KADEME[1], KOPRU_KADEME[2]]) for (const [r, l] of K.kaya) {
    const a = r + ',' + l; if (kayalar[a]) continue;
    const q = hucreXZ(r, l), m = new THREE.Mesh(kayaGeo, mat('#8a96a3')); m.position.set(q.x, SU + 0.25, q.z); m.scale.set(1.1, 0.9, 1); m.castShadow = true; m.visible = false; ekle(m);
    const k = katiDaire(q.x, q.z, 0.85, SU - 1, SU + 1.4); k.acik = true;
    kayalar[a] = { m, k };
  }
  
  const pq = yer(-8.2, 3.0), py = yukseklik(pq.x, pq.z);
  const pano = new THREE.Group(); pano.position.set(pq.x, py, pq.z); pano.rotation.y = Math.atan2(-F.x, -F.z);
  { const govde = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.3, 0.3), mat('#bfb39a')); govde.position.y = 1.15; pano.add(govde);
    const ayak = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.6, 0.3), mat('#a89878')); ayak.position.y = 0.3; pano.add(ayak);
    [['#21b89c', 0], ['#4a7fd0', Math.PI / 2], ['#e08a3a', -Math.PI / 2]].forEach(([c, a], i) => { const o = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.32, 3), mat(c)); o.position.set(-0.5 + i * 0.5, 1.15, 0.17); o.rotation.z = a; pano.add(o); }); }
  ekle(pano);
  katiDaire(pq.x, pq.z, 0.5, py, py + 1.8);
  const kopru = {
    pano: { x: pq.x, y: py, z: pq.z },
    hucre(r, l) { const q = r < 0 ? hucreXZ(-1, 1) : hucreXZ(r, l); return { x: q.x, y: UST, z: q.z }; },
    dus(r, l) { const q = hucreXZ(Math.min(r, KOPRU_SATIR), Math.max(-0.3, Math.min(2.3, l))); return { x: q.x, y: Math.min(SU - 0.2, yukseklik(q.x, q.z)), z: q.z }; },
    
    suda(x, z) { const dx = x - C.x, dz = z - C.z, d = dx * F.x + dz * F.z, lat = dx * Rv.x + dz * Rv.z; return Math.abs(d) < 4.4 && Math.abs(lat) < 3.4 ? d : null; },
    kiyiA() { const q = yer(-7.4, 0); return { x: q.x, z: q.z }; },
    kiyiB(l) { const q = yer(7.6, (l - 1) * 2.2); return { x: q.x, z: q.z }; },
    yon: Math.atan2(F.x, F.z),
    kademe(K) { for (const [a, o] of Object.entries(kayalar)) { const v = K.kaya.some(q => q[0] + ',' + q[1] === a); o.m.visible = v; o.k.acik = !v; } },
    kaldir(r, l, kalici) { const t = taslar[r + ',' + l]; if (!t) return; t.hedef = 1; if (kalici) t.kalici = true; },
    indir() { for (const t of Object.values(taslar)) if (!t.kalici) t.hedef = 0; },
    kalicilar: () => Object.values(taslar).filter(t => t.kalici).map(t => [t.r, t.l]),
    yukari: () => Object.values(taslar).filter(t => t.f > 0.98).map(t => [t.r, t.l]),
    tik(dt) {
      for (const t of Object.values(taslar)) {
        if (t.f === t.hedef) continue;
        t.f = Math.max(0, Math.min(1, t.f + Math.sign(t.hedef - t.f) * dt * 2.2));
        t.m.visible = t.f > 0.02; t.m.position.y = UST - 0.8 - (1 - t.f) * 1.7; t.k.acik = t.f < 0.85;
      }
    },
    UST, SU, baslangic
  };

  const G0 = { x: -615, z: 315 }, yg = yukseklik(G0.x, G0.z);
  const v = { x: 0.7268, z: 0.6869 }, u = { x: 0.6869, z: -0.7268 };
  const RM = { x: G0.x + u.x * 3.5, z: G0.z + u.z * 3.5 };
  const rp = s => ({ x: RM.x + v.x * s, z: RM.z + v.z * s });
  const VURUS = 0.9;   
  const ritim = [];
  for (let i = 0; i < 6; i++) {
    const q = rp(-5 + i * 2), dur = i % 2 === 1;
    const m = dur ? new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.3, 1.25), mat('#f2a65a')) : new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.12, 16), mat('#4fae5b'));
    m.position.set(q.x, yg + (dur ? 0.15 : 0.24), q.z); if (dur) m.rotation.y = Math.atan2(v.x, v.z); m.receiveShadow = true; ekle(m);
    const k = katiDaire(q.x, q.z, dur ? 0.7 : 0.62, yg - 0.5, yg + 0.3);
    ritim.push({ i, x: q.x, z: q.z, dur, m, k, f: 1 });
  }
  const kiyiA = rp(-7.4), kiyiB = rp(7.4);
  
  const kurb = new THREE.Group();
  { const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), mat('#3fae3a')); b.scale.set(1, 0.7, 1.2); kurb.add(b);
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 5), mat('#ffffff')); e.position.set(s * 0.1, 0.15, 0.1); kurb.add(e); const p = new THREE.Mesh(new THREE.SphereGeometry(0.035, 5, 4), mat('#1d2a3a')); p.position.set(s * 0.1, 0.17, 0.15); kurb.add(p); } }
  ekle(kurb);
  const KYOL = [kiyiA, ...ritim.map(r => ({ x: r.x, z: r.z })), kiyiB];
  const ritimDurum = { vurus: 0, faz: 'zipla', kIdx: 0, sonVurus: -1 };
  
  const KN = KYOL.length - 1, pp = h => { const p = ((h % (2 * KN)) + 2 * KN) % (2 * KN); return p <= KN ? p : 2 * KN - p; };
  const sicrama = n => 2 * Math.floor(n / 3) + Math.min(n % 3 + 1, 2);
  const golet = {
    ritim, kiyiA, kiyiB, VURUS, durum: ritimDurum, yavasYol: [[-622, 309], [-619.5, 311.5], [-617.3, 313.4], [-612.4, 317.6], [-610, 320.3]],
    
    tik(dt, t) {
      const n = Math.floor(t / VURUS), b = n % 3, ic = (t / VURUS) - n, ev = [];
      ritimDurum.vurus = b; ritimDurum.faz = b === 2 ? 'dur' : 'zipla';
      if (n !== ritimDurum.sonVurus) { ritimDurum.sonVurus = n; ev.push(b < 2 ? 'hop' : 'dur'); }
      const h = sicrama(n); ritimDurum.kIdx = pp(h); ritimDurum.kOnce = b < 2 ? pp(h - 1) : ritimDurum.kIdx;
      
      for (const r of ritim) {
        if (r.dur) continue;
        const hedef = b === 2 ? 0 : 1;
        r.f = Math.max(0, Math.min(1, r.f + Math.sign(hedef - r.f) * dt / 0.15));
        r.m.position.y = yg + 0.24 - (1 - r.f) * 0.45; r.k.acik = r.f < 0.5;
      }
      
      const a = KYOL[ritimDurum.kOnce != null ? ritimDurum.kOnce : 0], c = KYOL[ritimDurum.kIdx], f = b < 2 ? Math.min(1, ic / 0.6) : 1;
      kurb.position.set(a.x + (c.x - a.x) * f, yg + 0.36 + Math.sin(f * Math.PI) * 0.7 * (b < 2 ? 1 : 0), a.z + (c.z - a.z) * f);
      kurb.rotation.y = Math.atan2(c.x - a.x, c.z - a.z) || kurb.rotation.y;
      return ev;
    }
  };
  return { kopru, golet };
}
