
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
export function karakter(o) {
  const g = new THREE.Group(); const BOY = o.boy || 1;
  const add = (geo, renk, x, y, z, ust = g) => { const m = new THREE.Mesh(geo, mat(renk)); m.position.set(x, y, z); m.castShadow = true; ust.add(m); return m; };
  const P = {};
  for (const s of [-1, 1]) {
    const b = new THREE.Group(); b.position.set(s * 0.11, 0.42, 0); g.add(b);
    add(GK.bacak, o.alt, 0, 0, 0, b); add(GK.ayak, o.ayakkabi || '#3a4a58', 0, -0.37, 0.04, b);
    if (o.taban) add(new THREE.BoxGeometry(0.16, 0.032, 0.25), o.taban, 0, -0.418, 0.04, b);
    if (o.bol) add(new THREE.CylinderGeometry(0.105, 0.1, 0.26, 7), o.alt, 0, -0.14, 0, b);
    if (o.corap) add(new THREE.CylinderGeometry(0.072, 0.07, 0.09, 8), o.corap, 0, -0.3, 0, b);
    if (o.lastik) add(new THREE.CylinderGeometry(0.082, 0.082, 0.045, 8), o.lastik, 0, -0.27, 0, b);
    if (o.yanSerit) add(new THREE.BoxGeometry(0.014, 0.3, 0.07), o.yanSerit, s * 0.072, -0.17, 0, b);
    P[s < 0 ? 'bL' : 'bR'] = b;
  }
  const govde = new THREE.Group(); govde.position.y = 0.42; g.add(govde);
  add(GK.govde, o.ust, 0, 0.24, 0, govde);
  if (o.kapuson) { const kp = add(new THREE.SphereGeometry(0.17, 10, 7), o.ust, 0, 0.5, -0.13, govde); kp.scale.set(1.55, 0.85, 0.85); }
  if (o.kanguruCep) { const cp = add(new THREE.BoxGeometry(0.36, 0.14, 0.05), o.ust, 0, 0.1, 0.225, govde); cp.scale.set(1, 1, 1); cp.rotation.x = -0.06; add(new THREE.BoxGeometry(0.34, 0.025, 0.056), o.alt, 0, 0.02, 0.228, govde); }
  if (o.bagcik) for (const s of [-1, 1]) { add(new THREE.CylinderGeometry(0.013, 0.013, 0.26, 5), o.bagcik, s * 0.06, 0.34, 0.222, govde); add(new THREE.SphereGeometry(0.022, 5, 4), o.bagcik, s * 0.06, 0.2, 0.222, govde); }
  if (o.kulaklikBoyun) {
    const t = add(new THREE.TorusGeometry(0.205, 0.038, 6, 14), '#16161c', 0, 0.5, 0.01, govde); t.rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) {
      add(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 6), '#16161c', s * 0.19, 0.5, 0.12, govde).rotation.x = Math.PI / 2 - 0.5;
      const c = add(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 10), '#101014', s * 0.17, 0.33, 0.22, govde); c.rotation.x = Math.PI / 2;
      const c2 = add(new THREE.CylinderGeometry(0.075, 0.075, 0.09, 10), '#2b2b35', s * 0.17, 0.33, 0.228, govde); c2.rotation.x = Math.PI / 2;
    }
  }
  if (o.canta) add(new THREE.BoxGeometry(0.3, 0.32, 0.14), o.canta, 0, 0.27, -0.25, govde);
  if (o.postaCanta) { const c = add(new THREE.BoxGeometry(0.28, 0.24, 0.12), o.postaCanta, 0.24, 0.08, 0.06, govde); c.rotation.y = 0.3; }
  if (o.onluk) add(new THREE.BoxGeometry(0.34, 0.4, 0.04), o.onluk, 0, 0.14, 0.22, govde);
  for (const s of [-1, 1]) {
    const k = new THREE.Group(); k.position.set(s * 0.255, 0.84, 0); g.add(k);
    add(GK.kol, o.ust, 0, 0, 0, k); add(GK.el, o.ten, 0, -0.34, 0, k);
    k.rotation.z = s * 0.12; P[s < 0 ? 'kL' : 'kR'] = k;
  }
  const bas = new THREE.Group(); bas.position.y = 1.18; g.add(bas);
  add(GK.bas, o.ten, 0, 0, 0, bas);
  const sac = add(GK.sac, o.sac, 0, 0.04, -0.03, bas); sac.rotation.x = -0.35;
  if (o.acikAlin) { sac.rotation.x = -0.6; sac.position.z = -0.05; sac.scale.set(0.97, 0.74, 0.97); sac.position.y = 0.1; }
  if (o.kulakAcik) for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.06, 7, 5), o.ten, s * 0.33, -0.02, 0.0, bas).scale.set(0.55, 1, 0.8);
  if (o.tutam) for (let i = 0; i < 3; i++) { const t = add(new THREE.ConeGeometry(0.07, 0.2, 5), o.sac, -0.1 + i * 0.1, 0.4, 0.02 + i * 0.05, bas); t.rotation.z = -0.4 + i * 0.35; t.rotation.x = 0.3; }
  if (o.sacStil === 'yana') { sac.rotation.z = 0.14; add(new THREE.BoxGeometry(0.2, 0.05, 0.1), o.sac, -0.17, 0.2, 0.2, bas).rotation.z = -0.35; }
  if (o.kabarik) { const kb = add(new THREE.SphereGeometry(0.2, 10, 7), o.sac, 0.05, 0.3, 0.06, bas); kb.scale.set(1.25, 0.75, 1.1); kb.rotation.z = 0.2; }
  if (o.toka) add(new THREE.BoxGeometry(0.03, 0.09, 0.05), o.toka, -0.315, 0.1, 0.13, bas);
  if (o.sacStil === 'atkuyrugu' || o.sacStil === 'orgu') { const a = add(new THREE.CylinderGeometry(0.07, 0.04, 0.42, 6), o.sac, 0, -0.12, -0.34, bas); a.rotation.x = 0.4; }
  if (o.sacStil === 'topuz') add(new THREE.SphereGeometry(0.13, 8, 6), o.sac, 0, 0.3, -0.18, bas);
  if (o.basortu) { const b = add(new THREE.SphereGeometry(0.37, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.62), o.basortu, 0, 0.02, -0.04, bas); b.rotation.x = -0.25; }
  const gozler = [];
  for (const s of [-1, 1]) {
    const gz = add(GK.goz, '#26323d', s * 0.115, 0.0, 0.295, bas); gz.scale.set(1, 1.3, 0.6); gz.castShadow = false; gozler.push(gz);
    const p = add(GK.parlak, '#ffffff', s * 0.115 + 0.015, 0.025, 0.325, bas); p.castShadow = false; gozler.push(p);
    const y = add(GK.yanak, '#ffaaa5', s * 0.2, -0.1, 0.25, bas); y.scale.set(1, 0.6, 0.4); y.castShadow = false;
  }
  if (o.gozluk) {
    for (const s of [-1, 1]) {
      add(new THREE.TorusGeometry(0.078, 0.011, 6, 18), o.gozlukRenk || '#b4b9c0', s * 0.115, 0.0, 0.332, bas).castShadow = false;
      add(new THREE.BoxGeometry(0.012, 0.012, 0.24), o.gozlukRenk || '#b4b9c0', s * 0.19, 0.02, 0.215, bas).castShadow = false;
    }
    add(new THREE.BoxGeometry(0.05, 0.012, 0.012), o.gozlukRenk || '#b4b9c0', 0, 0.02, 0.335, bas).castShadow = false;
  }
  const agiz = add(new THREE.TorusGeometry(0.045, 0.013, 4, 8, Math.PI), '#7a3b2e', 0, -0.11, 0.31, bas); agiz.rotation.z = Math.PI; agiz.castShadow = false;
  if (o.sapka && o.sapka !== 'yok') sac.scale.set(0.97, 0.9, 0.97);
  const sr = o.sapkaRenk || '#24486f';
  if (o.sapka === 'posta' || o.sapka === 'kasket') {
    add(new THREE.CylinderGeometry(0.3, 0.32, 0.14, 12), sr, 0, 0.26, 0, bas);
    const v = add(new THREE.BoxGeometry(0.4, 0.035, 0.2), '#26323d', 0, 0.19, 0.3, bas); v.rotation.x = 0.15;
    if (o.sapka === 'posta') add(new THREE.BoxGeometry(0.1, 0.07, 0.02), '#ffc93c', 0, 0.27, 0.31, bas);
  } else if (o.sapka === 'bere') {
    add(new THREE.SphereGeometry(0.385, 12, 6, 0, Math.PI * 2, 0, Math.PI * 0.47), sr, 0, 0.06, -0.01, bas);
    add(new THREE.SphereGeometry(0.08, 6, 5), '#ffffff', 0, 0.44, 0, bas);
  } else if (o.sapka === 'gezgin' || o.sapka === 'hasir') {
    add(new THREE.CylinderGeometry(0.5, 0.52, 0.04, 14), sr, 0, 0.2, 0, bas);
    add(new THREE.CylinderGeometry(0.26, 0.3, 0.2, 12), sr, 0, 0.3, 0, bas);
  } else if (o.sapka === 'kulaklik') {
    add(new THREE.TorusGeometry(0.34, 0.03, 5, 14, Math.PI), '#3b3b48', 0, 0.06, 0, bas);
    for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.09, 0.09, 0.07, 10), sr, s * 0.34, 0.0, 0, bas).rotation.z = Math.PI / 2;
  } else if (o.sapka === 'bant') {
    const b = add(new THREE.TorusGeometry(0.33, 0.035, 5, 16), sr, 0, 0.12, 0, bas); b.rotation.x = Math.PI / 2 - 0.25;
  }
  if (o.biyik) add(new THREE.BoxGeometry(0.18, 0.04, 0.04), '#5a3a28', 0, -0.06, 0.315, bas);
  if (o.sakal) add(new THREE.SphereGeometry(0.2, 8, 6), o.sakal, 0, -0.2, 0.18, bas).scale.set(1, 0.7, 0.6);

  parcaBirlestir(P.bL, new Set()); parcaBirlestir(P.bR, new Set());
  parcaBirlestir(govde, new Set());
  parcaBirlestir(P.kL, new Set()); parcaBirlestir(P.kR, new Set());
  parcaBirlestir(bas, new Set(gozler));
  const el = new THREE.Group(); el.position.set(0, -0.36, 0.06); P.kR.add(el);
  const k = { grup: g, boy: BOY, P, bas, govde, gozler, el, faz: 0, kirp: 2 + Math.random() * 3, inis: 0 };
  k.anim = (dt, hiz, yerde, t, kol) => {
    const h = clamp(hiz, 0, 1.8);
    if (kol) { 
      P.kL.rotation.x = lerp(P.kL.rotation.x, -1.3, 0.2); P.kR.rotation.x = lerp(P.kR.rotation.x, -1.3 + Math.sin(t * 6) * (kol === 2 ? 0.5 : 0), 0.2);
      P.bL.rotation.x = lerp(P.bL.rotation.x, 0, 0.2); P.bR.rotation.x = lerp(P.bR.rotation.x, 0, 0.2);
    } else if (yerde) {
      k.faz += dt * (5 + 5.5 * h);
      const s = Math.sin(k.faz) * 0.75 * Math.min(h, 1.2);
      P.bL.rotation.x = lerp(P.bL.rotation.x, s, 0.4); P.bR.rotation.x = lerp(P.bR.rotation.x, -s, 0.4);
      P.kL.rotation.x = lerp(P.kL.rotation.x, -s * 0.85, 0.4); P.kR.rotation.x = lerp(P.kR.rotation.x, s * 0.85, 0.4);
      P.kL.rotation.z = lerp(P.kL.rotation.z, -0.12, 0.2); P.kR.rotation.z = lerp(P.kR.rotation.z, 0.12, 0.2);
      const bob = Math.abs(Math.sin(k.faz)) * 0.06 * Math.min(h, 1), nefes = Math.sin(t * 2.2) * 0.012 * (1 - Math.min(h, 1));
      govde.position.y = 0.42 + bob; bas.position.y = 1.18 + bob + nefes;
      govde.rotation.x = lerp(govde.rotation.x, h * 0.1, 0.2);
    } else {
      P.bL.rotation.x = lerp(P.bL.rotation.x, -0.6, 0.25); P.bR.rotation.x = lerp(P.bR.rotation.x, 0.35, 0.25);
      P.kL.rotation.z = lerp(P.kL.rotation.z, -1.2, 0.25); P.kR.rotation.z = lerp(P.kR.rotation.z, 1.2, 0.25);
    }
    if (k.inis > 0) { k.inis -= dt; const q = Math.sin((k.inis / 0.18) * Math.PI) * 0.12; g.scale.set((1 + q * 0.5) * BOY, (1 - q) * BOY, (1 + q * 0.5) * BOY); } else g.scale.set(BOY, BOY, BOY);
    k.kirp -= dt; const kapali = k.kirp < 0.12;
    for (const gz of gozler) gz.scale.y = kapali ? 0.15 : (gz.geometry === GK.goz ? 1.3 : 1);
    if (k.kirp < 0) k.kirp = 2.5 + Math.random() * 3;
  };
  return k;
}

export function oyuncuKarakteri(K) {
  return karakter({ ten: K.ten, sac: K.sac, ust: K.gomlek, alt: K.pantolon, ayakkabi: K.ayakkabi || '#ffffff', canta: K.canta === undefined ? '#f2a93b' : K.canta, sapka: K.sapka, sapkaRenk: K.gomlek, sacStil: K.sacStil,
    boy: K.boy, kapuson: K.kapuson, kanguruCep: K.kanguruCep, gozluk: K.gozluk, kabarik: K.kabarik, yanSerit: K.yanSerit, corap: K.corap, lastik: K.lastik, toka: K.toka, acikAlin: K.acikAlin, kulaklikBoyun: K.kulaklikBoyun,
    gozlukRenk: K.gozlukRenk, bagcik: K.bagcik, taban: K.taban, bol: K.bol, kulakAcik: K.kulakAcik, tutam: K.tutam });
}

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
