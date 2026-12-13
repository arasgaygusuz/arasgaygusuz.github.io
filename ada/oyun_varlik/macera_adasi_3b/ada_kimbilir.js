
import * as THREE from './three.module.js';
import { atolyeDunya, PARKUR_ALAN } from './ada_parkur.js';
import { simgeCiz, BB_AD } from './ada_bilbakalim.js';

export const KB_KADEME = { 1: 'ilkokul', 2: 'ortaokul', 3: 'lise' };
export const KB_HALKA_R = 3.0;
const ADA_SINIR = { x: 990, z: 590 };
const kisitla = (v, a, b) => Math.min(b, Math.max(a, v));

export function kimbilirAyikla(j, zk, hep) {
  const cikti = [];
  if (!j || j.success !== true || !Array.isArray(j.kimbilir)) return cikti;
  const kad = hep ? null : KB_KADEME[zk] || null;
  for (const e of j.kimbilir) {
    if (!e || !Number.isFinite(+e.id) || !Array.isArray(e.yerler) || !Array.isArray(e.sorular)) continue;
    if (kad && e.kademe && e.kademe !== kad) continue;
    const yerler = e.yerler.filter(q => q && Number.isFinite(q.x) && Number.isFinite(q.z) && q.x >= 0 && q.x <= PARKUR_ALAN.x && q.z >= 0 && q.z <= PARKUR_ALAN.z);
    if (yerler.length !== e.yerler.length || !yerler.length) continue;
    const sorular = e.sorular.filter(s => s && Number.isFinite(+s.no) && typeof s.soru === 'string' && Array.isArray(s.secenekler) && s.secenekler.length === 3 && s.yer >= 0 && s.yer < yerler.length)
      .map(s => ({ no: +s.no, soru: s.soru, yer: s.yer, secenekler: s.secenekler.map(c => ({ metin: String((c && c.metin) || ''), simge: String((c && c.simge) || 'soru') })) }));
    if (!sorular.length) continue;
    cikti.push({ id: +e.id, baslik: String(e.baslik || BB_AD), kademe: String(e.kademe || ''), surum: +e.surum || 0, taslak: !!e.taslak, yerler: yerler.map(q => atolyeDunya(q.x, q.z)), sorular });
  }
  return cikti;
}

function tabelaDoku() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 160;
  const g = c.getContext('2d');
  g.fillStyle = '#fff6dc'; g.beginPath(); g.roundRect(6, 6, 244, 148, 18); g.fill();
  g.strokeStyle = '#f0a43a'; g.lineWidth = 6; g.stroke();
  simgeCiz(g, 'soru', '', 64, 80, 96);
  g.fillStyle = '#7a4b12'; g.font = 'bold 34px "Segoe UI", Arial, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillText('Kim', 122, 58); g.fillText('Bilir?', 122, 100);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

/* "TASLAK" rozeti: yalnız kilit açıkken görünen Atölye taslağı öğelerinde */
let taslakDokuV = null;
function taslakDoku() {
  if (taslakDokuV) return taslakDokuV;
  const c = document.createElement('canvas'); c.width = 128; c.height = 40;
  const g = c.getContext('2d');
  g.fillStyle = '#ffe9a8'; g.beginPath(); g.roundRect(4, 4, 120, 32, 12); g.fill();
  g.fillStyle = '#7a4b12'; g.font = 'bold 22px "Segoe UI", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TASLAK', 64, 21);
  taslakDokuV = new THREE.CanvasTexture(c); taslakDokuV.colorSpace = THREE.SRGBColorSpace;
  return taslakDokuV;
}

export function kimbilirKur(scene, o) {
  const grup = new THREE.Group(); scene.add(grup);
  const halkaGeo = new THREE.RingGeometry(KB_HALKA_R - 0.4, KB_HALKA_R, 48), icGeo = new THREE.CircleGeometry(KB_HALKA_R - 0.45, 48);
  const halkaMat = new THREE.MeshBasicMaterial({ color: 0xff9a3c, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false });
  const icMat = new THREE.MeshBasicMaterial({ color: 0xffe2a8, transparent: true, opacity: 0.2, depthWrite: false });
  const cozuldu = new THREE.MeshBasicMaterial({ color: 0x4fd17a, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false });
  let doku = null, liste = [], noktalar = [], yukleme = null, url0 = '';
  function temizle() { while (grup.children.length) grup.remove(grup.children[0]); noktalar = []; }
  function kur() {
    temizle();
    if (!doku && liste.length) doku = tabelaDoku();
    for (const e of liste) e.yerler.forEach((q0, yi) => {
      const k = o.kuru ? o.kuru(kisitla(q0.x, -ADA_SINIR.x, ADA_SINIR.x), kisitla(q0.z, -ADA_SINIR.z, ADA_SINIR.z)) : null, q = k || q0, y = o.zemin(q.x, q.z);
      const n = new THREE.Group(); n.position.set(q.x, y + 0.05, q.z);
      const h = new THREE.Mesh(halkaGeo, halkaMat); h.rotation.x = -Math.PI / 2; h.position.y = 0.08;
      const ic = new THREE.Mesh(icGeo, icMat); ic.rotation.x = -Math.PI / 2; ic.position.y = 0.07;
      const tas = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.0, 0.28), new THREE.MeshLambertMaterial({ color: '#c9bfae', flatShading: true }));
      tas.position.set(0, 0.95, -KB_HALKA_R - 0.4); tas.castShadow = true;
      const yuz = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.85), new THREE.MeshBasicMaterial({ map: doku }));
      yuz.position.set(0, 0.95, -KB_HALKA_R - 0.4 + 0.15);
      const ayak = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.5, 0.3), new THREE.MeshLambertMaterial({ color: '#a89878', flatShading: true })); ayak.position.set(0, 0.25, -KB_HALKA_R - 0.4);
      n.add(ic, h, ayak, tas, yuz);
      if (e.taslak) { const rz = new THREE.Sprite(new THREE.SpriteMaterial({ map: taslakDoku(), depthTest: false, transparent: true })); rz.position.set(0, 3.2, 0); rz.scale.set(3.6, 0.9, 1); rz.renderOrder = 10; n.add(rz); }
      grup.add(n);
      noktalar.push({ etk: e, yer: yi, x: q.x, z: q.z, y, sorular: e.sorular.filter(s => s.yer === yi), grup: n, halka: h });
    });
  }
  return {
    
    ac(url, zk, hep) {
      url0 = url || url0 || 'yerel/ada_atolye_yayin';
      if (!yukleme) {
        yukleme = fetch(url0 + (url0.includes('?') ? '&' : '?') + 't=' + Date.now(), { credentials: 'same-origin', cache: 'no-store' })
          .then(r => (r.ok ? r.json() : null))
          .then(j => { liste = kimbilirAyikla(j, zk, hep); kur(); return liste.length; })
          .catch(() => { yukleme = null; liste = []; kur(); return 0; });
      }
      return yukleme;
    },
    yeniden(zk, hep) { yukleme = null; return this.ac(url0, zk, hep); },
    kapat() { liste = []; yukleme = null; temizle(); },
    yakin(x, z) { let en = null, ed = KB_HALKA_R; for (const n of noktalar) { const d = Math.hypot(n.x - x, n.z - z); if (d < ed) { ed = d; en = n; } } return en; },
    yakinR(x, z, r) { return noktalar.filter(n => Math.abs(n.x - x) < r && Math.abs(n.z - z) < r); },
    cozulduIsaretle(n, tamam) { n.halka.material = tamam ? cozuldu : halkaMat; },
    tik(t) { for (const n of noktalar) n.grup.children[0].material.opacity = 0.16 + Math.sin(t * 2 + n.x) * 0.06; },
    liste: () => liste, noktalar: () => noktalar
  };
}
