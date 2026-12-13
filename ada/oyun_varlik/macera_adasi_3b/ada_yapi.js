
import * as THREE from './three.module.js';

export const V3 = THREE.Vector3;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export function aciFark(a, b) { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; }
export function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const R = rng(20261210);

const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new V3(), _p = new V3();
export function T(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  return new THREE.Matrix4().compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz));
}
export const G = {
  kutu: new THREE.BoxGeometry(1, 1, 1),
  sil6: new THREE.CylinderGeometry(0.5, 0.5, 1, 6),
  sil8: new THREE.CylinderGeometry(0.5, 0.5, 1, 8),
  sil12: new THREE.CylinderGeometry(0.5, 0.5, 1, 12),
  sil16: new THREE.CylinderGeometry(0.5, 0.5, 1, 16),
  koni4: new THREE.ConeGeometry(0.5, 1, 4),
  koni7: new THREE.ConeGeometry(0.5, 1, 7),
  koni12: new THREE.ConeGeometry(0.5, 1, 12),
  ikos: new THREE.IcosahedronGeometry(0.5, 0),
  ikos1: new THREE.IcosahedronGeometry(0.5, 1),
  kure: new THREE.SphereGeometry(0.5, 10, 8),
  yarim: new THREE.SphereGeometry(0.5, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2),
  dodek: new THREE.DodecahedronGeometry(0.5, 0),
  halka: new THREE.TorusGeometry(0.5, 0.06, 6, 24)
};
export function prizma(w, h, d) {
  const a = w / 2, z = d / 2;
  const v = [-a, 0, z, a, 0, z, 0, h, z, a, 0, -z, -a, 0, -z, 0, h, -z,
    -a, 0, -z, -a, 0, z, 0, h, z, -a, 0, -z, 0, h, z, 0, h, -z,
    a, 0, z, a, 0, -z, 0, h, -z, a, 0, z, 0, h, -z, 0, h, z];
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals();
  return g;
}

export const statikMat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
const KOVA = {};
let aktif = 'genel';
export function kova(ad) { aktif = ad; if (!KOVA[ad]) KOVA[ad] = { golgeli: [], golgesiz: [] }; }
export const kovaAd = () => aktif;   
kova('genel');
const _c = new THREE.Color();
export function koy(geo, renk, ...mats) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  const M = new THREE.Matrix4(); for (const m of mats) M.multiply(m);
  g.applyMatrix4(M);
  if (!g.attributes.normal) g.computeVertexNormals();
  _c.set(renk);
  const n = g.attributes.position.count, col = new Float32Array(n * 3);
  for (let i = 0; i < n; i += 3) {
    const j = 1 + (R() - 0.5) * 0.07;
    for (let k = 0; k < 3 && i + k < n; k++) { col[(i + k) * 3] = _c.r * j; col[(i + k) * 3 + 1] = _c.g * j; col[(i + k) * 3 + 2] = _c.b * j; }
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  KOVA[aktif][koy.golgesiz ? 'golgesiz' : 'golgeli'].push(g);
  return g;
}
koy.golgesiz = false;
function birlestir(liste) {
  let n = 0; for (const g of liste) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3);
  let o = 0;
  for (const g of liste) { pos.set(g.attributes.position.array, o); nor.set(g.attributes.normal.array, o); col.set(g.attributes.color.array, o); o += g.attributes.position.count * 3; }
  const b = new THREE.BufferGeometry();
  b.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  b.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  b.setAttribute('color', new THREE.BufferAttribute(col, 3));
  b.computeBoundingSphere();
  return b;
}

export function kovalariKur(scene) {
  const l = [];
  for (const ad in KOVA) {
    for (const tur of ['golgeli', 'golgesiz']) {
      const k = KOVA[ad][tur]; if (!k.length) continue;
      const m = new THREE.Mesh(birlestir(k), statikMat);
      m.castShadow = tur === 'golgeli'; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix();
      scene.add(m);
      l.push({ ad, mesh: m, merkez: m.geometry.boundingSphere.center, yaricap: m.geometry.boundingSphere.radius });
      k.length = 0;
    }
  }
  return l;
}

export const KATI = [];
const HUCRE = 16, IZG = new Map();
const hk = (i, j) => i * 100003 + j;
function izgaraEkle(o, x0, x1, z0, z1) {
  for (let i = Math.floor(x0 / HUCRE); i <= Math.floor(x1 / HUCRE); i++) for (let j = Math.floor(z0 / HUCRE); j <= Math.floor(z1 / HUCRE); j++) {
    const k = hk(i, j); let a = IZG.get(k); if (!a) IZG.set(k, a = []); a.push(o);
  }
}

export function kati(x, z, w, d, y0, y1, id) {
  const o = { x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y0, y1, id, acik: false, kutu: 1 };
  KATI.push(o); izgaraEkle(o, o.x0, o.x1, o.z0, o.z1); return o;
}
export function katiDaire(x, z, r, y0, y1) { const o = { x, z, r, y0, y1, daire: 1 }; izgaraEkle(o, x - r, x + r, z - r, z + r); return o; }
export function yakinKatilar(x, z, r = 1) {
  const s = new Set();
  for (let i = Math.floor((x - r) / HUCRE); i <= Math.floor((x + r) / HUCRE); i++) for (let j = Math.floor((z - r) / HUCRE); j <= Math.floor((z + r) / HUCRE); j++) {
    const a = IZG.get(hk(i, j)); if (a) for (const o of a) s.add(o);
  }
  return s;
}

const MAT = {};
export const mat = (c) => MAT[c] || (MAT[c] = new THREE.MeshLambertMaterial({ color: c, flatShading: true }));
const GK = {
  bacak: new THREE.CylinderGeometry(0.075, 0.068, 0.34, 7).translate(0, -0.17, 0),
  ayak: new THREE.BoxGeometry(0.15, 0.1, 0.24),
  govde: new THREE.CylinderGeometry(0.19, 0.25, 0.46, 9),
  kol: new THREE.CylinderGeometry(0.058, 0.052, 0.32, 7).translate(0, -0.16, 0),
  el: new THREE.SphereGeometry(0.068, 7, 5),
  bas: new THREE.SphereGeometry(0.33, 14, 11),
  sac: new THREE.SphereGeometry(0.35, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
  goz: new THREE.SphereGeometry(0.05, 8, 6),
  parlak: new THREE.SphereGeometry(0.016, 5, 4),
  yanak: new THREE.SphereGeometry(0.06, 8, 5)
};

const VMAT = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
function parcaBirlestir(grup, tut) {
  const ler = grup.children.filter(c => c.isMesh && !tut.has(c));
  if (ler.length < 2) return;
  const pos = [], nor = [], col = [], tmp = new THREE.Color();
  for (const m of ler) {
    m.updateMatrix();
    const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    geo.applyMatrix4(m.matrix);
    if (!geo.attributes.normal) geo.computeVertexNormals();
    const n = geo.attributes.position.count;
    tmp.copy(m.material.color);
    const c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { c[i * 3] = tmp.r; c[i * 3 + 1] = tmp.g; c[i * 3 + 2] = tmp.b; }
    pos.push(geo.attributes.position.array); nor.push(geo.attributes.normal.array); col.push(c);
  }
  const top = pos.reduce((t, a) => t + a.length, 0);
  const P = new Float32Array(top), N = new Float32Array(top), C = new Float32Array(top);
  let o = 0;
  pos.forEach((a, i) => { P.set(a, o); N.set(nor[i], o); C.set(col[i], o); o += a.length; });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(C, 3));
  for (const m of ler) grup.remove(m);
  const birlesik = new THREE.Mesh(geo, VMAT); birlesik.castShadow = true; grup.add(birlesik);
}
/* Karakter: ayrı modülde (ada_karakter.js) */
export { karakter, oyuncuKarakteri } from './ada_karakter.js';

export function pusula3B() {
  const g = new THREE.Group();
  const M = (c, e) => new THREE.MeshLambertMaterial({ color: c, emissive: e || '#000000', emissiveIntensity: e ? 0.25 : 0 });
  const halka = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.06, 8, 24), M('#f2b33d', '#f2b33d')); g.add(halka);
  const govde = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.12, 24), M('#2bb3aa', '#2bb3aa')); govde.rotation.x = Math.PI / 2; g.add(govde);
  const yuz = new THREE.Mesh(new THREE.CircleGeometry(0.2, 20), M('#fffdf6', '#ffffff')); yuz.position.z = 0.065; g.add(yuz);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), M('#16243a')); e.scale.set(1, 1.25, 0.5); e.position.set(s * 0.075, 0.01, 0.08); g.add(e); }
  const igne = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18, 4), M('#ff5a61', '#ff5a61')); igne.position.y = 0.43; g.add(igne);
  const tepe = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), M('#ffd27a')); tepe.position.y = 0.34; g.add(tepe);
  const isik = new THREE.PointLight('#7ff0e4', 0, 4); g.add(isik);
  g.userData.isik = isik;
  return g;
}

export function turkBayragiMesh(turkBayragi, eni) {
  const Gp = 512, U = Gp / 30, L = 1.5 * Gp;
  const cv = document.createElement('canvas'); cv.width = Math.ceil(U + L); cv.height = Gp;
  turkBayragi(cv.getContext('2d'), 0, 0, Gp);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const WB = eni * (1 / 30 + 1.5);
  const geo = new THREE.PlaneGeometry(WB, eni, 16, 5); geo.translate(WB / 2, -eni / 2, 0);
  const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide }));
  mesh.castShadow = true;
  return { mesh, geo, ilk: Float32Array.from(geo.attributes.position.array), WB };
}

export function bayrakDalga(b, t, guc = 1) {
  const p = b.geo.attributes.position, a = b.ilk;
  for (let i = 0; i < p.count; i++) {
    const x = a[i * 3], k = x / b.WB, y = a[i * 3 + 1];
    p.array[i * 3 + 2] = Math.sin(x * 2.2 - t * 3.1 + y * 0.6) * 0.09 * k * k * guc * b.WB / 2.5;
  }
  p.needsUpdate = true; b.geo.computeVertexNormals();
}

export function levhaDoku(metin, renk = '#7a4b25', zemin = '#fff6dc') {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128;
  const g = cv.getContext('2d'); g.fillStyle = zemin; g.fillRect(0, 0, 512, 128);
  g.strokeStyle = renk; g.lineWidth = 10; g.strokeRect(5, 5, 502, 118);
  g.fillStyle = renk; g.font = '800 64px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(metin, 256, 68);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function mottoDoku(satirlar = ['İnsan için birlikte', 'düşün, tasarla, üret.'], renk = '#5a3a1e', zemin = '#fff6dc') {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256;
  const g = cv.getContext('2d'); g.fillStyle = zemin; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = renk; g.lineWidth = 10; g.strokeRect(5, 5, 502, 246);
  g.fillStyle = renk; g.font = '800 44px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  satirlar.forEach((s, i) => g.fillText(s, 256, 84 + i * 88));
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
