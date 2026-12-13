/* Macera Adası 3B · KARAKTER: "yumuşak oyuncak" stili. Yumuşak gölge, boyun, kulak, yüz, saç / kıyafet / aksesuar kitaplığı.
   Arayüz: karakter(o) -> { grup, P:{bL,bR,kL,kR}, bas, govde, gozler, el, anim(dt,hiz,yerde,t,kol), inis, boy }.
   Bayrak, yazı, logo YOK. */
import * as THREE from './three.module.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const PI = Math.PI;
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
const M = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) =>
  new THREE.Matrix4().compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz));

/* tek ortak malzeme: köşe rengi, yumuşak gölge; çift yüz (açık kabuklar: yelek, etek, önlük içten de aydınlanır) */
const KM = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });

/* geometri önbelleği: aynı ölçü bir kez üretilir, tüm karakterler paylaşır (birleştirmede kopyalanır) */
const GC = new Map();
const geo = (k, f) => { let g = GC.get(k); if (!g) { g = f(); GC.set(k, g); } return g; };
const kure = (n = 12) => { n = n >= 24 ? 18 : n >= 20 ? 16 : n >= 12 ? 10 : n >= 10 ? 8 : 6; return geo('k' + n, () => new THREE.SphereGeometry(1, n, n >= 16 ? Math.round(n * 0.66) : Math.max(4, Math.round(n * 0.6)))); };
const kureDilim = (n, p0, pl, t0, tl) => geo('kd' + [n, p0, pl, t0, tl].map(v => v.toFixed(3)).join(), () => new THREE.SphereGeometry(1, Math.round(n * 0.75), Math.max(4, Math.round(n * 0.34)), p0, pl, t0, tl));
const kapsul = (r, l, n = 8) => geo('c' + r + '_' + l + '_' + n, () => new THREE.CapsuleGeometry(r, l, 2, n >= 8 ? 8 : 5));
const halka = (r, t, n = 16, yay = PI * 2) => geo('t' + r + '_' + t + '_' + n + '_' + yay.toFixed(3), () => new THREE.TorusGeometry(r, t, n >= 100 ? 5 : 4, n >= 100 ? n - 100 : Math.max(8, Math.round(n * 0.75)), yay));
const silindir = (r1, r2, h, n = 14, acik = false) => geo('s' + [r1, r2, h, n, acik].join(), () => new THREE.CylinderGeometry(r1, r2, h, Math.max(8, Math.round(n * 0.75)), 1, acik));
const yarimDisk = (r, h) => geo('yd' + r + '_' + h, () => new THREE.CylinderGeometry(r, r, h, 14, 1, false, -PI / 2, PI));
const koni = (r, h, n = 8) => geo('ko' + r + '_' + h + '_' + n, () => new THREE.ConeGeometry(r, h, n));
const torna = (k, nok, n = 16, p0 = 0, pl = PI * 2) => geo('l' + k + '_' + n + '_' + p0.toFixed(2) + '_' + pl.toFixed(2), () => new THREE.LatheGeometry(nok.map(p => new THREE.Vector2(p[0], p[1])), Math.max(8, Math.round(n * 0.8)), p0, pl));

const _c = new THREE.Color(), _c2 = new THREE.Color(), _v = new THREE.Vector3(), _n = new THREE.Vector3(), _nm = new THREE.Matrix3();
const koyu = (hex, f) => '#' + _c.set(hex).multiplyScalar(f).getHexString();
const karis = (a, b, t) => '#' + _c.set(a).lerp(_c2.set(b), t).getHexString();

/* parça listesi -> tek ağ (konum, normal, köşe rengi; dizinli) */
function agKur(L, golge) {
  let nv = 0, ni = 0;
  for (const p of L) { nv += p.g.attributes.position.count; ni += p.g.index ? p.g.index.count : p.g.attributes.position.count; }
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let ov = 0, oi = 0;
  for (const p of L) {
    const pos = p.g.attributes.position, nor = p.g.attributes.normal, n = pos.count;
    _nm.getNormalMatrix(p.m); _c.set(p.c);
    for (let i = 0; i < n; i++) {
      _v.fromBufferAttribute(pos, i).applyMatrix4(p.m); _n.fromBufferAttribute(nor, i).applyMatrix3(_nm).normalize();
      const j = (ov + i) * 3;
      P[j] = _v.x; P[j + 1] = _v.y; P[j + 2] = _v.z; N[j] = _n.x; N[j + 1] = _n.y; N[j + 2] = _n.z; C[j] = _c.r; C[j + 1] = _c.g; C[j + 2] = _c.b;
    }
    if (p.g.index) { const ix = p.g.index.array; for (let i = 0; i < ix.length; i++) I[oi + i] = ix[i] + ov; oi += ix.length; }
    else { for (let i = 0; i < n; i++) I[oi + i] = ov + i; oi += n; }
    ov += n;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3));
  g.setIndex(new THREE.BufferAttribute(I, 1));
  const m = new THREE.Mesh(g, KM); m.castShadow = !!golge; m.userData.ucgen = ni / 3;
  return m;
}

/* ölçüler (kök 0; boy=1) */
const KALCA = 0.46, BAS = 1.18, OMUZ_X = 0.225, OMUZ_Y = 0.8;
const BR = [0.315, 0.285, 0.30];                                   /* baş yarıçapları */
const yuz = (x, y) => BR[2] * Math.sqrt(Math.max(0, 1 - (x / BR[0]) ** 2 - (y / BR[1]) ** 2));   /* baş ön yüzeyi z */
const GOV = [[-0.05, 0.13], [-0.02, 0.19], [0.03, 0.2], [0.14, 0.19], [0.24, 0.198], [0.31, 0.186], [0.36, 0.14], [0.385, 0.08]];
const GZ = 0.78;                                                   /* gövde derinlik ölçeği */
function govR(y) { for (let i = 1; i < GOV.length; i++) if (y <= GOV[i][0]) { const a = GOV[i - 1], b = GOV[i]; return lerp(a[1], b[1], clamp((y - a[0]) / (b[0] - a[0]), 0, 1)); } return 0.08; }
const govZ = (y, x = 0) => { const r = govR(y); return GZ * Math.sqrt(Math.max(0, r * r - x * x)); };   /* gövde ön yüzeyi z */

const ESKI_SAC = { uzun: 'bob', daginik: 'kabarik', orgu: 'ikiOrgu', yana: 'kisaYana', uzunYana: 'percem' };

export function karakter(o) {
  const g = new THREE.Group();
  const bs = o.boy || 1;
  const basOlc = o.yas === 'kucuk' ? 1.06 : o.yas === 'buyuk' ? 0.96 : 1, bacOlc = o.yas === 'kucuk' ? 0.94 : o.yas === 'buyuk' ? 1.06 : 1;
  const kalca = KALCA * bacOlc, dy = kalca - KALCA, basY = BAS + dy;
  const ten = o.ten || '#f2c7a0', ust = o.ust || '#3d9bff', alt = o.alt || '#2a3d66', sacR = o.sac || '#3b2416', sac2 = o.sac2 || sacR;
  const LB = [[], []], LK = [[], []], LG = [], LH = [], LE = [], LS = [];
  const ek = (L, gg, c, ...t) => L.push({ g: gg, c, m: t[0] && t[0].isMatrix4 ? t[0] : M(...t) });

  /* ---------------- BACAKLAR + AYAKKABI ---------------- */
  const ayk = o.ayakkabi || '#ffffff', taban = o.taban || '#f4f1ea';
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1, L = LB[i];
    if (o.altTip === 'sort') {
      ek(L, kapsul(0.079, 0.07), alt, 0, -0.085, 0);
      ek(L, kapsul(0.058, 0.2), ten, 0, -0.2, 0);
      if (o.corap) ek(L, silindir(0.064, 0.062, o.uzunCorap ? 0.13 : 0.07), o.corap, 0, o.uzunCorap ? -0.295 : -0.325, 0);
    } else if (o.altTip === 'bol') {
      ek(L, torna('bol', [[0.074, 0.0], [0.08, -0.1], [0.094, -0.24], [0.097, -0.29], [0.086, -0.322], [0.066, -0.34]], 12), alt, 0, 0, 0);
      ek(L, kure(10), alt, 0, 0, 0, 0, 0, 0, 0.074, 0.05, 0.074);
      ek(L, halka(0.064, 0.02, 12), o.lastik || koyu(alt, 0.85), 0, -0.34, 0, PI / 2, 0, 0);
      if (o.corap) ek(L, silindir(0.058, 0.06, 0.05), o.corap, 0, -0.36, 0);
    } else {
      ek(L, kapsul(0.07, 0.22), alt, 0, -0.17, 0);
      if (o.lastik) ek(L, halka(0.063, 0.019, 12), o.lastik, 0, -0.335, 0, PI / 2, 0, 0);
      if (o.corap) ek(L, silindir(0.058, 0.06, 0.05), o.corap, 0, -0.36, 0);
    }
    if (o.serit) ek(L, kapsul(0.012, 0.24, 6), o.serit, s * (o.altTip === 'bol' ? 0.084 : 0.066), -0.165, 0, 0, 0, s * (o.altTip === 'bol' ? 0.07 : 0), 1, 1, 2.6);
    /* spor ayakkabı: yatık kapsül gövde, burun kapağı, taban, bağcık şeridi */
    ek(L, kapsul(0.075, 0.12), ayk, 0, -0.4, 0.04, PI / 2, 0, 0, 1.05, 1, 0.72);
    ek(L, kure(10), o.ayakkabi2 || koyu(ayk, 0.88), 0, -0.408, 0.125, 0, 0, 0, 0.074, 0.046, 0.06);
    ek(L, kapsul(0.075, 0.12), taban, 0, -0.443, 0.04, PI / 2, 0, 0, 1.13, 1.04, 0.22);
    ek(L, kapsul(0.012, 0.05, 6), o.bagAyk || koyu(ayk, 0.7), 0, -0.352, 0.075, 0, 0, PI / 2);
    if (o.bot) ek(L, silindir(0.074, 0.078, 0.07), ayk, 0, -0.335, 0);
  }

  /* ---------------- GÖVDE ---------------- */
  const kalcaR = o.etek ? (o.tayt || alt) : alt;
  ek(LG, torna('kalca', [[0.001, -0.05], [0.13, -0.05], [0.19, -0.02], [0.2, 0.03], [0.199, 0.07]], 16), kalcaR, 0, 0, 0, 0, 0, 0, 1, 1, GZ);
  ek(LG, torna('gogus', [[0.203, 0.02], [0.19, 0.14], [0.198, 0.24], [0.186, 0.31], [0.14, 0.36], [0.08, 0.385], [0.001, 0.392]], 16), ust, 0, 0, 0, 0, 0, 0, 1, 1, GZ);
  ek(LG, silindir(0.065, 0.068, 0.13, 12), ten, 0, 0.42, 0);                                             /* boyun */
  if (o.ustTip === 'sweat' || o.kapuson) ek(LG, halka(0.196, 0.027, 18), koyu(ust, 0.85), 0, 0.005, 0, PI / 2, 0, 0, 1, GZ, 1);   /* etek lastiği */
  else if (!o.salopet && !o.etek) ek(LG, halka(0.197, 0.014, 18), koyu(alt, 0.8), 0, 0.03, 0, PI / 2, 0, 0, 1, GZ, 1);              /* kemer çizgisi */
  if (o.kapuson) {
    const ky = o.kulaklikBoyun ? 0.352 : 0.368;
    ek(LG, halka(0.112, 0.042, 18), o.kapuson, 0, ky, -0.012, PI / 2, 0, 0);                              /* önden görünen kapüşon kenarı */
    ek(LG, kure(12), koyu(ust, 0.93), 0, 0.325, -0.15, 0, 0, 0, 0.19, 0.115, 0.12);                       /* sırtta yığılmış kapüşon */
    if (o.bagcik) for (const s of [-1, 1]) {
      ek(LG, kapsul(0.011, 0.1, 6), o.bagcik, s * 0.045, 0.255, govZ(0.255, 0.045) + 0.012, 0.1, 0, s * -0.06);
      ek(LG, kure(8), o.bagcik, s * 0.049, 0.195, govZ(0.195, 0.05) + 0.016, 0, 0, 0, 0.016, 0.022, 0.016);
    }
  } else if (o.ustTip !== 'gomlek') ek(LG, halka(0.078, 0.02, 14), koyu(ust, 0.86), 0, 0.383, 0, PI / 2, 0, 0);   /* yaka */
  if (o.yaka) for (const s of [-1, 1]) ek(LG, kure(10), o.yaka, s * 0.055, 0.365, 0.075, 0.5, 0, s * 0.5, 0.06, 0.03, 0.04);
  if (o.cep) ek(LG, kure(12), koyu(ust, 0.86), 0, 0.095, govZ(0.095) - 0.012, 0, 0, 0, 0.14, 0.062, 0.034);       /* kanguru cep */
  if (o.ustSerit) ek(LG, halka(0.196, 0.014, 18), o.ustSerit, 0, 0.2, 0, PI / 2, 0, 0, 1, GZ, 1);
  if (o.yelek) {
    const sis = o.yelekSisme ? 1.12 : 1.06;
    ek(LG, torna('yelek', [[0.2, 0.03], [0.198, 0.14], [0.206, 0.24], [0.194, 0.31], [0.15, 0.36], [0.1, 0.378]], 16, 0.42, PI * 2 - 0.84), o.yelek, 0, 0.004, 0, 0, 0, 0, sis, 1, GZ * sis);
    if (o.yelekSisme) for (const y of [0.11, 0.2, 0.29]) ek(LG, halka(0.205 * sis, 0.006, 18), koyu(o.yelek, 0.82), 0, y, 0, PI / 2, 0, 0, 1, GZ, 1);   /* dikiş çizgileri */
    if (o.yelekCep) for (const s of [-1, 1]) ek(LG, kure(10), koyu(o.yelek, 0.84), s * 0.115, 0.09, govZ(0.09, 0.115) * sis + 0.004, 0, s * 0.5, 0, 0.05, 0.04, 0.014);
  }
  if (o.onluk) {
    ek(LG, torna('onluk', [[0.203, -0.03], [0.204, 0.06], [0.194, 0.14], [0.202, 0.24], [0.192, 0.3]], 12, -1.05, 2.1), o.onluk, 0, 0, 0, 0, 0, 0, 1.05, 1, GZ * 1.07);
    for (const s of [-1, 1]) ek(LG, kapsul(0.016, 0.1, 6), o.onluk, s * 0.085, 0.34, govZ(0.34, 0.085) + 0.012, -0.5, 0, s * 0.25);
    ek(LG, kure(10), koyu(o.onluk, 0.9), 0.0, 0.1, govZ(0.1) * 1.07 + 0.006, 0, 0, 0, 0.09, 0.05, 0.012);                    /* önlük cebi */
    if (o.onlukLeke) [['#3d9bff', -0.09, 0.2], ['#ffc93c', 0.07, 0.23], ['#21b89c', 0.1, 0.05], ['#9b7bff', -0.06, 0.02]].forEach(([c, x, y]) =>
      ek(LG, kure(8), c, x, y, govZ(y, x) * 1.07 + 0.012, 0, 0, 0, 0.026, 0.022, 0.008));
  }
  if (o.salopet) {
    ek(LG, torna('salopet', [[0.203, 0.02], [0.194, 0.14], [0.2, 0.24], [0.196, 0.275]], 10, -0.66, 1.32), o.salopet, 0, 0, 0, 0, 0, 0, 1.045, 1, GZ * 1.06);
    ek(LG, halka(0.2, 0.018, 18), o.salopet, 0, 0.045, 0, PI / 2, 0, 0, 1, GZ, 1);
    for (const s of [-1, 1]) {
      ek(LG, kapsul(0.02, 0.1, 6), o.salopet, s * 0.1, 0.32, govZ(0.32, 0.1) + 0.014, -0.45, 0, s * -0.08, 1, 1, 0.6);
      ek(LG, kapsul(0.02, 0.3, 6), o.salopet, s * 0.1, 0.22, -govZ(0.22, 0.1) - 0.012, 0.12, 0, 0, 1, 1, 0.6);
      ek(LG, kure(8), '#ffd23f', s * 0.105, 0.262, govZ(0.262, 0.105) * 1.06 + 0.014, 0, 0, 0, 0.018, 0.018, 0.01);          /* düğme */
    }
  }
  if (o.etek) ek(LG, silindir(0.196, 0.275, 0.17, 18, true), o.etek, 0, -0.045, 0, 0, 0, 0, 1, 1, 0.82);
  if (o.rozet) {                                                                                       /* yuvarlak dal rozeti (bayrak biçimi değil) */
    const rx = o.rozetX != null ? o.rozetX : -0.095, ry = o.rozetY != null ? o.rozetY : 0.265, kat = (o.yelek ? 1.07 : o.onluk || o.salopet ? 1.07 : 1), rz = govZ(ry, rx) * kat + 0.006;
    ek(LG, kure(10), '#ffffff', rx, ry, rz, 0, rx * -2.2, 0, 0.04, 0.04, 0.008);
    ek(LG, kure(10), o.rozet, rx, ry, rz + 0.005, 0, rx * -2.2, 0, 0.029, 0.029, 0.008);
  }
  if (o.kolye) {
    ek(LG, halka(0.1, 0.008, 16), o.kolye, 0, 0.35, 0.03, PI / 2 + 0.62, 0, 0, 1, 1.25, 1);
    ek(LG, kapsul(0.014, 0.035, 6), o.kolye, 0, 0.245, govZ(0.245) + 0.014);
    ek(LG, halka(0.02, 0.008, 8), o.kolye, 0, 0.292, govZ(0.29) + 0.014);
  }
  if (o.canta) {                                                                                       /* sırt çantası + askılar */
    ek(LG, kure(12), o.canta, 0, 0.2, -0.205, 0, 0, 0, 0.155, 0.175, 0.095);
    ek(LG, kure(10), koyu(o.canta, 0.84), 0, 0.29, -0.225, 0, 0, 0, 0.135, 0.075, 0.085);
    ek(LG, kure(8), koyu(o.canta, 0.78), 0, 0.12, -0.285, 0, 0, 0, 0.075, 0.06, 0.03);
    for (const s of [-1, 1]) ek(LG, kapsul(0.02, 0.24, 6), koyu(o.canta, 0.8), s * 0.128, 0.24, govZ(0.24, 0.128) + 0.008, -0.1, 0, 0, 1, 1, 0.55);
    if (o.harita) { ek(LG, silindir(0.034, 0.034, 0.3, 10), '#fff6dc', 0, 0.395, -0.215, 0, 0, PI / 2); ek(LG, halka(0.036, 0.008, 10), '#e0603f', 0, 0.395, -0.215, 0, PI / 2, 0); }
  }
  if (o.postaCanta) {                                                                                  /* çapraz omuz çantası */
    ek(LG, kapsul(0.014, 0.44, 6), koyu(o.postaCanta, 0.8), 0.02, 0.215, govZ(0.2, 0.02) + 0.012, -0.05, 0, 0.82, 1, 1, 0.6);
    ek(LG, kapsul(0.014, 0.44, 6), koyu(o.postaCanta, 0.8), 0.02, 0.215, -govZ(0.2, 0.02) - 0.012, 0.05, 0, 0.82, 1, 1, 0.6);
    ek(LG, kure(12), o.postaCanta, 0.2, 0.0, 0.05, 0, 0.25, 0, 0.075, 0.1, 0.12);
    ek(LG, kure(10), koyu(o.postaCanta, 0.84), 0.213, 0.045, 0.05, 0, 0.25, 0, 0.07, 0.06, 0.125);
    if (o.defter) ek(LG, kure(8), '#fff6dc', 0.2, 0.1, 0.03, 0, 0.25, 0.1, 0.03, 0.045, 0.08);
  }
  if (o.halat) {                                                                                       /* omuzda çapraz halat bobini */
    const hm = M(0, 0.2, 0, 0, 0, 0.72).multiply(M(0, 0, 0, PI / 2, 0, 0, 1.12, 0.84, 1));
    ek(LG, halka(0.21, 0.024, 20), o.halat, hm);
    ek(LG, halka(0.21, 0.024, 20), koyu(o.halat, 0.88), M(0.012, 0.176, 0, 0, 0, 0.72).multiply(M(0, 0, 0, PI / 2, 0, 0, 1.12, 0.84, 1)));
  }
  if (o.buyutec) {
    ek(LG, halka(0.045, 0.011, 12), '#c9a24a', 0.17, 0.02, 0.105, 0, 0.5, 0);
    ek(LG, kure(8), '#cfefff', 0.17, 0.02, 0.105, 0, 0.5, 0, 0.04, 0.04, 0.006);
    ek(LG, kapsul(0.012, 0.06, 6), '#7a4b25', 0.17, -0.055, 0.105, 0, 0, 0);
  }
  if (o.cetvel) { ek(LG, geo('cetvel', () => new THREE.BoxGeometry(0.034, 0.13, 0.008)), '#ffd23f', 0.03, 0.165, govZ(0.165, 0.03) * 1.07 + 0.016, 0, 0, -0.18); }
  if (o.kulaklikBoyun) {                                                                               /* BOYUN KULAKLIĞI: önden iki ayrı yuvarlak, çenenin altında */
    const kg = '#121216', disk = typeof o.kulaklikBoyun === 'string' ? o.kulaklikBoyun : '#8d939c';
    ek(LG, halka(0.118, 0.021, 18, PI * 1.25), kg, 0, 0.428, -0.004, -PI / 2, 0, -PI * 0.125);            /* bant: ensede, ağzı öne açık */
    for (const s of [-1, 1]) {
      const K = M(s * 0.108, 0.335, 0.158, -0.28, s * 0.42, 0);
      ek(LG, silindir(0.086, 0.086, 0.05, 18), kg, K.clone().multiply(M(0, 0, 0, PI / 2, 0, 0)));        /* kupa gövdesi */
      ek(LG, halka(0.072, 0.013, 18), '#9aa0aa', K.clone().multiply(M(0, 0, 0.027)));                     /* dış halka: koyu giysi üstünde kenarı okutur */
      ek(LG, kure(10), disk, K.clone().multiply(M(0, 0, 0.026, 0, 0, 0, 0.04, 0.04, 0.01)));              /* orta disk */
      ek(LG, kapsul(0.014, 0.07, 6), '#6f7580', s * 0.112, 0.4, 0.085, 0.95, 0, 0);                       /* kızak: bandı kupaya bağlar */
    }
  }

  /* ---------------- KOLLAR ---------------- */
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1, L = LK[i];
    if (o.ustTip === 'tisort') {
      ek(L, kapsul(0.063, 0.055), ust, 0, -0.05, 0);
      ek(L, halka(0.056, 0.012, 10), koyu(ust, 0.86), 0, -0.125, 0, PI / 2, 0, 0);
      ek(L, kapsul(0.047, 0.17), ten, 0, -0.17, 0);
    } else {
      ek(L, kapsul(0.056, 0.2), ust, 0, -0.13, 0);
      if (o.ustTip === 'sweat' || o.kapuson) ek(L, halka(0.05, 0.017, 10), koyu(ust, 0.85), 0, -0.262, 0, PI / 2, 0, 0);
    }
    if (o.ustSerit) ek(L, halka(o.ustTip === 'tisort' ? 0.062 : 0.056, 0.01, 10), o.ustSerit, 0, -0.085, 0, PI / 2, 0, 0);
    if (o.bilekBant && s < 0) ek(L, halka(0.05, 0.016, 10), o.bilekBant, 0, -0.25, 0, PI / 2, 0, 0);
    ek(L, kure(10), ten, 0, -0.312, 0, 0, 0, 0, 0.063, 0.07, 0.055);                                    /* el */
  }

  /* ---------------- BAŞ ---------------- */
  ek(LH, kure(24), ten, 0, 0, 0, 0, 0, 0, BR[0], BR[1], BR[2]);
  for (const s of [-1, 1]) ek(LH, kure(8), koyu(ten, 0.96), s * 0.303, -0.035, 0.0, 0, 0, 0, 0.05, 0.062, 0.036);               /* kulak */
  ek(LH, kure(8), koyu(ten, 0.93), 0, -0.07, yuz(0, -0.07) + 0.002, 0, 0, 0, 0.022, 0.02, 0.02);                                  /* burun */
  const yanak = karis(ten, '#ff8f8f', 0.45);
  for (const s of [-1, 1]) ek(LH, kure(8), yanak, s * 0.188, -0.11, yuz(0.188, -0.11) - 0.003, 0.1, s * 0.7, 0, 0.05, 0.03, 0.012);
  const agizY = -0.128;
  if (o.sirit) ek(LH, halka(0.04, 0.011, 12, PI), '#7a3b2e', 0.012, agizY + 0.012, yuz(0, agizY) + 0.001, 0.42, 0, PI + 0.2);       /* asimetrik sırıtış */
  else ek(LH, halka(0.038, 0.011, 12, PI), '#7a3b2e', 0, agizY + 0.012, yuz(0, agizY) + 0.001, 0.42, 0, PI);
  const kasR = koyu(sacR, o.kasKoyu || 0.7);
  for (const s of [-1, 1]) ek(LH, kapsul(0.011, 0.065, 6), kasR, s * 0.108, 0.082, yuz(0.108, 0.082) + 0.003, -0.25, s * 0.36, PI / 2 + s * (o.kasAci != null ? o.kasAci : 0.1));
  if (o.biyik) ek(LH, kapsul(0.018, 0.1, 6), o.biyikRenk || koyu(sacR, 0.8), 0, -0.095, yuz(0, -0.095) + 0.006, 0, 0, PI / 2, 1, 1, 0.6);
  if (o.sakal) ek(LH, kure(10), o.sakal, 0, -0.2, 0.17, 0, 0, 0, 0.2, 0.14, 0.12);
  /* gözler: tek ağ; grup göz hizasında (kırpmada grubun y ölçeği değişir) */
  const GY = -0.03;
  for (const s of [-1, 1]) {
    const gz = yuz(0.105, GY) - 0.006;
    ek(LE, kure(10), '#2b2230', s * 0.105, 0, gz, 0, s * 0.34, 0, 0.052, 0.07, 0.022);
    ek(LE, kure(8), '#ffffff', s * 0.105 - 0.017, 0.027, gz + 0.019, 0, 0, 0, 0.018, 0.018, 0.01);
    ek(LE, kure(8), '#ffffff', s * 0.105 + 0.02, -0.028, gz + 0.017, 0, 0, 0, 0.009, 0.009, 0.006);
  }
  if (o.gozluk) {                                                                                      /* yuvarlak metal gözlük */
    for (const s of [-1, 1]) {
      ek(LH, halka(0.08, 0.0125, 116), o.gozluk, s * 0.108, GY, yuz(0.108, GY) + 0.02, 0, s * 0.36, 0);
      ek(LH, kapsul(0.009, 0.17, 6), o.gozluk, s * 0.235, GY + 0.005, 0.155, PI / 2, 0, 0);
    }
    ek(LH, kapsul(0.01, 0.04, 6), o.gozluk, 0, GY + 0.012, yuz(0, GY) + 0.03, 0, 0, PI / 2);
  }

  /* ---------------- SAÇ ---------------- */
  const stil = o.basortu ? 'yok' : (ESKI_SAC[o.sacStil] || o.sacStil || 'kisa');
  const sapka = o.sapka && o.sapka !== 'yok' ? o.sapka : null;
  const kap = (tl, egim, ek2 = 0.018, renk = sacR, dy2 = 0, dz2 = 0) => {                                /* kafa derisini saran kabuk */
    const m = M(0, dy2, dz2, 0, 0, 0, BR[0] + ek2, BR[1] + ek2, BR[2] + ek2).multiply(M(0, 0, 0, egim, 0, 0));
    ek(LH, kureDilim(24, 0, PI * 2, 0, PI * tl), renk, m);
  };
  const hacim = (yuk = 0.27, renk = sacR) => ek(LH, kure(20), renk, 0, 0.075, -0.03, 0, 0, 0, 0.326, yuk, 0.316);                /* kafadan yumuşakça taşan saç hacmi (şapka kenarı gibi basamak yapmaz) */
  const kakul = (rz, t1, renk = sacR, p = 0.95) => ek(LH, kureDilim(16, PI / 2 - p, p * 2, PI * 0.08, PI * (t1 - 0.08)), renk, M(0, 0, 0, 0, 0, rz, BR[0] + 0.016, BR[1] + 0.016, BR[2] + 0.02));   /* alına inen perçem yaması */
  const tutam = (x, y, z, rx, ry, rz, r, l, renk = sacR, yas = 0.62) => ek(LH, kapsul(r, l, 8), renk, x, y, z, rx, ry, rz, 1, 1, yas);
  if (stil !== 'yok') {
    if (stil === 'bob') {
      kap(0.5, -0.3, 0.022);
      ek(LH, kureDilim(24, PI / 2 + 0.98, PI * 2 - 1.96, 0, PI * 0.8), sacR, 0, 0, 0, 0, 0, 0, BR[0] + 0.03, BR[1] + 0.03, BR[2] + 0.034);        /* çene hizasına inen çan (ön açık) */
      ek(LH, kureDilim(16, PI / 2 - 0.98, 1.96, PI * 0.14, PI * 0.25), sacR, 0, 0, 0, 0, 0, 0, BR[0] + 0.024, BR[1] + 0.024, BR[2] + 0.026);    /* düz kesik kakül */
    } else {
      kap(0.56, -0.6, 0.012);
    }
    if (stil === 'kisa') { if (!sapka) ek(LH, kure(12), sacR, 0, 0.2, 0.14, -0.3, 0, 0, 0.2, 0.09, 0.16); }
    if (stil === 'kisaYana') {
      hacim(0.285);
      kakul(-0.32, 0.285);                                                                                                               /* yana taranmış ön */
      [[0.14, 0.168, 0.232, -0.55], [0.2, 0.125, 0.19, -0.8]].forEach(([x, y, z, rz]) => ek(LH, koni(0.05, 0.12, 6), sac2, x, y, z, PI - 0.35, 0, rz, 1, 1, 0.5));   /* perçem ucu */
      [[-0.08, 0.37, 0.02, 0.55, 0.35], [0.03, 0.385, 0.0, 0.2, -0.1], [0.12, 0.36, -0.03, -0.1, -0.5]].forEach(([x, y, z, rx, rz]) => ek(LH, koni(0.07, 0.13, 6), sac2, x, y, z, rx, 0, rz));   /* tepede dağınık tutamlar */
      for (const s of [-1, 1]) ek(LH, kure(8), sacR, s * 0.296, 0.06, 0.055, 0, 0, 0, 0.028, 0.055, 0.045);                              /* favori */
    }
    if (stil === 'percem') {
      hacim(0.275);
      kakul(0.16, 0.37, sacR, 1.05);                                                                                                   /* alnı örten düz perçem */
      [[-0.17, 0.11, 0.212, 0.5], [-0.06, 0.098, 0.262, 0.3], [0.05, 0.096, 0.266, 0.2], [0.15, 0.085, 0.232, 0.05]].forEach(([x, y, z, rz], j) =>
        ek(LH, koni(0.055, 0.1, 6), j % 2 ? sacR : sac2, x, y, z, PI - 0.3, 0, rz, 1, 1, 0.45));                                         /* kademeli perçem uçları */
      ek(LH, koni(0.06, 0.12, 6), sac2, -0.05, 0.36, -0.06, -0.5, 0, 0.3);                                                             /* tepede tek asi tutam */
    }
    if (stil === 'kabarik') {
      [[0, 0.3, 0.1, 0.5, 0], [-0.13, 0.27, 0.07, 0.4, 0.5], [0.13, 0.27, 0.07, 0.4, -0.5], [-0.07, 0.31, -0.03, -0.1, 0.25], [0.07, 0.31, -0.03, -0.1, -0.25], [-0.2, 0.2, 0.0, 0, 0.9], [0.2, 0.2, 0.0, 0, -0.9], [0, 0.28, -0.14, -0.6, 0]]
        .forEach(([x, y, z, rx, rz], j) => ek(LH, koni(0.075, 0.17, 8), j % 2 ? sac2 : sacR, x, y, z, rx, 0, rz));
      hacim(0.27);
    }
    if (stil === 'kivircik' || stil === 'kivircikPonpon') {
      const B = sapka ? [[-0.27, 0.0, 0.1, 0.085], [0.27, 0.0, 0.1, 0.085], [-0.29, -0.04, -0.06, 0.09], [0.29, -0.04, -0.06, 0.09], [-0.2, -0.1, -0.2, 0.09], [0.2, -0.1, -0.2, 0.09], [0, -0.12, -0.28, 0.09], [-0.19, 0.1, 0.2, 0.07], [0.19, 0.1, 0.2, 0.07]]
        : [[0, 0.27, 0.13, 0.1], [-0.15, 0.24, 0.12, 0.095], [0.15, 0.24, 0.12, 0.095], [-0.25, 0.14, 0.06, 0.09], [0.25, 0.14, 0.06, 0.09], [-0.09, 0.3, -0.02, 0.1], [0.09, 0.3, -0.02, 0.1], [-0.22, 0.2, -0.12, 0.1], [0.22, 0.2, -0.12, 0.1], [0, 0.24, -0.2, 0.11], [-0.28, 0.02, -0.08, 0.085], [0.28, 0.02, -0.08, 0.085], [0, 0.03, -0.3, 0.09]];
      B.forEach(([x, y, z, r], j) => ek(LH, kure(8), j % 3 === 1 ? sac2 : sacR, x, y, z, 0, 0, 0, r, r, r));
      if (stil === 'kivircikPonpon') {                                                                    /* tepede yüksek kıvırcık ponpon */
        ek(LH, halka(0.07, 0.02, 10), o.sacBag || '#ff9a5a', 0, 0.31, -0.06, PI / 2 - 0.2, 0, 0);
        [[0, 0.43, -0.09, 0.115], [-0.09, 0.4, -0.06, 0.085], [0.09, 0.4, -0.06, 0.085], [0, 0.4, -0.18, 0.085], [0, 0.5, -0.1, 0.07]].forEach(([x, y, z, r]) => ek(LH, kure(8), sacR, x, y, z, 0, 0, 0, r, r, r));
      }
    }
    if (stil === 'atkuyrugu') {
      ek(LH, kure(12), sacR, 0, 0.2, 0.13, -0.3, 0, 0, 0.21, 0.08, 0.16);
      ek(LH, halka(0.052, 0.022, 10), o.sacBag || sacR, 0, 0.25, -0.24, PI / 2 - 0.75, 0, 0);
      ek(LS, kapsul(0.07, 0.11, 8), sacR, 0, -0.06, -0.03, 0.25, 0, 0);                                     /* sallanan kuyruk (pivot lastikte) */
      ek(LS, kapsul(0.055, 0.12, 8), sac2, 0, -0.2, -0.045, -0.1, 0, 0);
      ek(LS, kure(8), sacR, 0, -0.3, -0.03, 0, 0, 0, 0.035, 0.05, 0.035);
    }
    if (stil === 'ikiOrgu') {
      ek(LH, kure(12), sacR, 0, 0.2, 0.13, -0.3, 0, 0, 0.22, 0.07, 0.16);
      for (const s of [-1, 1]) {
        [[0.27, -0.13, 0.06, 0.062], [0.262, -0.225, 0.1, 0.057], [0.25, -0.315, 0.135, 0.052], [0.24, -0.395, 0.155, 0.046]].forEach(([x, y, z, r]) => ek(LH, kure(8), sacR, s * x, y, z, 0, 0, 0, r, r * 1.05, r));
        ek(LH, halka(0.036, 0.016, 8), o.sacBag || '#4fd1b5', s * 0.236, -0.44, 0.162, PI / 2, 0, 0);
        ek(LH, kure(8), sacR, s * 0.234, -0.475, 0.165, 0, 0, 0, 0.032, 0.04, 0.032);
      }
    }
    if (stil === 'ikiPonpon') {
      ek(LH, kure(12), sacR, 0, 0.2, 0.13, -0.3, 0, 0, 0.21, 0.07, 0.16);
      for (const s of [-1, 1]) {
        ek(LH, halka(0.055, 0.02, 10), o.sacBag || '#b99bff', s * 0.2, 0.235, -0.03, PI / 2, 0, s * 0.75);
        [[0.275, 0.3, -0.04, 0.115], [0.34, 0.345, -0.02, 0.07], [0.22, 0.375, -0.06, 0.07], [0.3, 0.26, -0.12, 0.07], [0.31, 0.28, 0.05, 0.065]].forEach(([x, y, z, r]) => ek(LH, kure(8), sacR, s * x, y, z, 0, 0, 0, r, r, r));
      }
    }
    if (stil === 'topuz') {
      ek(LH, kure(12), sacR, 0, 0.2, 0.13, -0.3, 0, 0, 0.21, 0.07, 0.16);
      ek(LH, kure(12), sacR, 0, 0.33, -0.14, 0, 0, 0, 0.125, 0.12, 0.125);
      ek(LH, halka(0.085, 0.02, 12), o.sacBag || sac2, 0, 0.255, -0.11, PI / 2 - 0.45, 0, 0);
    }
    if (o.toka) ek(LH, kapsul(0.02, 0.085, 6), o.toka, -0.262, 0.14, 0.135, 0.1, -1.0, 1.25, 1, 1, 0.7);    /* sol şakakta, saça gömülü */
  }
  if (o.basortu) {
    ek(LH, kureDilim(24, PI / 2 + 1.0, PI * 2 - 2.0, 0, PI * 0.86), o.basortu, 0, 0, 0, 0, 0, 0, BR[0] + 0.03, BR[1] + 0.03, BR[2] + 0.032);
    ek(LH, kureDilim(16, PI / 2 - 1.0, 2.0, 0, PI * 0.3), o.basortu, 0, 0, 0, 0, 0, 0, BR[0] + 0.03, BR[1] + 0.03, BR[2] + 0.032);
    ek(LG, torna('ortu', [[0.11, 0.44], [0.15, 0.39], [0.2, 0.33], [0.215, 0.28]], 16), o.basortu, 0, 0, 0, 0, 0, 0, 1, 1, 0.86);
  }
  if (o.kalem) { ek(LH, kapsul(0.012, 0.13, 6), '#ffd23f', 0.325, 0.03, 0.03, 1.25, 0, 0); ek(LH, koni(0.013, 0.035, 6), '#3b2c2c', 0.325, 0.058, 0.118, 1.25, 0, 0); }

  /* ---------------- ŞAPKA / BAŞ AKSESUARI ---------------- */
  const sr = o.sapkaRenk || '#24486f';
  if (sapka === 'posta' || sapka === 'kasket') {
    ek(LH, kureDilim(20, 0, PI * 2, 0, PI * 0.42), sr, M(0, 0.03, 0, 0, 0, 0, 0.345, 0.33, 0.335).multiply(M(0, 0, 0, -0.22, 0, 0)));
    ek(LH, halka(0.3, 0.022, 20), koyu(sr, 0.85), M(0, 0.03, 0, -0.22, 0, 0).multiply(M(0, 0.094, 0, PI / 2, 0, 0, 1.08, 1.03, 1)));
    ek(LH, yarimDisk(0.2, 0.03), sapka === 'posta' ? '#26323d' : koyu(sr, 0.8), 0, 0.17, 0.235, 0.2, 0, 0, 1.25, 1, 1.05);                     /* siper */
    ek(LH, kure(8), koyu(sr, 0.8), 0, 0.37, -0.075, 0, 0, 0, 0.03, 0.02, 0.03);
    if (sapka === 'posta') ek(LH, kure(8), '#ffc93c', 0, 0.24, 0.295, -0.3, 0, 0, 0.035, 0.035, 0.012);                                         /* yuvarlak rozet */
  } else if (sapka === 'bere') {
    ek(LH, kure(16), sr, -0.03, 0.2, -0.03, -0.2, 0, 0.18, 0.37, 0.2, 0.36);
    ek(LH, halka(0.292, 0.03, 20), koyu(sr, 0.88), M(0, 0.02, 0, -0.28, 0, 0.06).multiply(M(0, 0.118, 0, PI / 2, 0, 0, 1.07, 1.03, 1)));
    ek(LH, kure(8), koyu(sr, 0.8), -0.06, 0.4, -0.04, 0, 0, 0, 0.035, 0.045, 0.035);
  } else if (sapka === 'gezgin' || sapka === 'hasir') {
    ek(LH, silindir(0.47, 0.49, 0.03, 22), sr, 0, 0.175, 0.0, -0.1, 0, 0);
    ek(LH, kureDilim(18, 0, PI * 2, 0, PI * 0.5), sr, M(0, 0.17, 0.016, -0.1, 0, 0, 0.3, 0.23, 0.3));
    ek(LH, halka(0.3, 0.026, 20), o.sapkaBant || '#7a4b25', M(0, 0.195, 0.014, -0.1, 0, 0).multiply(M(0, 0, 0, PI / 2, 0, 0)));
  } else if (sapka === 'kulaklik') {
    ek(LH, halka(0.345, 0.03, 20, PI), '#3b3b48', 0, 0.0, 0.0);
    ek(LH, kure(8), '#4b4b5c', 0, 0.345, 0, 0, 0, 0, 0.09, 0.03, 0.05);
    for (const s of [-1, 1]) {
      ek(LH, silindir(0.1, 0.1, 0.07, 16), '#3b3b48', s * 0.335, -0.03, 0, 0, 0, PI / 2);
      ek(LH, silindir(0.075, 0.075, 0.02, 16), sr, s * 0.375, -0.03, 0, 0, 0, PI / 2);
    }
  } else if (sapka === 'bant') {
    ek(LH, halka(0.305, 0.034, 20), sr, M(0, 0.0, 0, -0.32, 0, 0).multiply(M(0, 0.14, 0, PI / 2, 0, 0, 1.06, 1.02, 1)));
  }

  /* ---------------- GRUPLAR, AĞLAR ---------------- */
  const P = {};
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1;
    const b = new THREE.Group(); b.position.set(s * 0.095, kalca, 0); b.scale.y = bacOlc; b.add(agKur(LB[i], false)); g.add(b); P[i ? 'bR' : 'bL'] = b;
  }
  const govde = new THREE.Group(); govde.position.y = kalca; govde.add(agKur(LG, true)); g.add(govde);
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1;
    const k = new THREE.Group(); k.position.set(s * OMUZ_X, OMUZ_Y + dy, 0); k.rotation.z = s * 0.12; k.add(agKur(LK[i], false)); g.add(k); P[i ? 'kR' : 'kL'] = k;
  }
  const bas = new THREE.Group(); bas.position.y = basY; bas.scale.setScalar(basOlc); bas.add(agKur(LH, true)); g.add(bas);
  const gozGrup = new THREE.Group(); gozGrup.position.y = GY; gozGrup.add(agKur(LE, false)); bas.add(gozGrup);
  let salGrup = null;
  if (LS.length) { salGrup = new THREE.Group(); salGrup.position.set(0, 0.25, -0.26); salGrup.add(agKur(LS, false)); bas.add(salGrup); }
  const el = new THREE.Group(); el.position.set(0, -0.34, 0.06); P.kR.add(el);                           /* elde taşınan şey için tutamak */
  g.scale.setScalar(bs);

  let ucgen = 0; g.traverse(n => { if (n.isMesh) ucgen += n.userData.ucgen || 0; });
  const k = { grup: g, P, bas, govde, gozler: [gozGrup], gozGrup, el, faz: 0, kirp: 2 + Math.random() * 3, inis: 0, boy: bs, salla: 0, ucgen, KALCA: kalca, BAS: basY };
  const cepSol = o.durus === 'cep2', cepSag = o.durus === 'cep1' || o.durus === 'cep2', zip = o.zipzip || 1, egik = o.basEgik || 0;
  let dur = 0;                                                                                         /* 0..1 bekleme duruşu ağırlığı */
  k.selam = (sn = 1.2) => { k.salla = sn; };
  k.anim = (dt, hiz, yerde, t, kol) => {
    const h = clamp(hiz, 0, 1.8);
    if (k.salla > 0) k.salla -= dt;
    if (kol) { // kol/çıkrık tutma duruşu
      P.kL.rotation.x = lerp(P.kL.rotation.x, -1.3, 0.2); P.kR.rotation.x = lerp(P.kR.rotation.x, -1.3 + Math.sin(t * 6) * (kol === 2 ? 0.5 : 0), 0.2);
      P.kL.rotation.z = lerp(P.kL.rotation.z, -0.12, 0.2); P.kR.rotation.z = lerp(P.kR.rotation.z, 0.12, 0.2);
      P.bL.rotation.x = lerp(P.bL.rotation.x, 0, 0.2); P.bR.rotation.x = lerp(P.bR.rotation.x, 0, 0.2);
      govde.rotation.z = lerp(govde.rotation.z, 0, 0.2); bas.rotation.z = lerp(bas.rotation.z, 0, 0.2);
    } else if (yerde) {
      k.faz += dt * (5 + 5.5 * h);
      const hh = Math.min(h, 1.2), s = Math.sin(k.faz) * 0.75 * hh;
      dur = lerp(dur, h < 0.05 ? 1 : 0, h < 0.05 ? 0.06 : 0.25);
      P.bL.rotation.x = lerp(P.bL.rotation.x, s, 0.4); P.bR.rotation.x = lerp(P.bR.rotation.x, -s, 0.4);
      /* kollar: yürüyüş salınımı; beklemede "el cepte" duruşu (ayrıntılı karakterler) */
      const cL = cepSol ? dur : 0, cR = cepSag ? dur : 0;
      P.kL.rotation.x = lerp(P.kL.rotation.x, -s * 0.85 - 0.42 * cL, 0.4); P.kL.rotation.z = lerp(P.kL.rotation.z, -0.12 + 0.42 * cL, 0.2);
      if (k.salla > 0) { P.kR.rotation.x = lerp(P.kR.rotation.x, 0, 0.3); P.kR.rotation.z = lerp(P.kR.rotation.z, 2.6 + Math.sin(t * 9) * 0.35, 0.35); }
      else { P.kR.rotation.x = lerp(P.kR.rotation.x, s * 0.85 - 0.42 * cR, 0.4); P.kR.rotation.z = lerp(P.kR.rotation.z, 0.12 - 0.42 * cR, 0.2); }
      const bob = Math.abs(Math.sin(k.faz)) * 0.06 * Math.min(h, 1) * zip, nefes = Math.sin(t * 2.2) * 0.012 * (1 - Math.min(h, 1));
      govde.position.y = kalca + bob; bas.position.y = basY + bob + nefes;
      govde.scale.y = 1 + Math.sin(t * 2.2) * 0.012 * (1 - Math.min(h, 1));
      govde.rotation.x = lerp(govde.rotation.x, h * 0.1 - 0.04 * dur * (egik ? 1 : 0), 0.2);
      const yalpa = Math.sin(k.faz) * 0.04 * Math.min(h, 1);
      govde.rotation.z = lerp(govde.rotation.z, yalpa, 0.3); bas.rotation.z = lerp(bas.rotation.z, -yalpa * 0.75 + egik * dur, 0.2);
    } else {
      P.bL.rotation.x = lerp(P.bL.rotation.x, -0.6, 0.25); P.bR.rotation.x = lerp(P.bR.rotation.x, 0.35, 0.25);
      P.kL.rotation.z = lerp(P.kL.rotation.z, -1.2, 0.25); P.kR.rotation.z = lerp(P.kR.rotation.z, 1.2, 0.25);
    }
    if (salGrup) salGrup.rotation.x = lerp(salGrup.rotation.x, yerde ? Math.sin(k.faz * 2) * 0.22 * Math.min(h, 1) + 0.12 * Math.min(h, 1) : -0.5, 0.15);
    if (k.inis > 0) { k.inis -= dt; const q = Math.sin((k.inis / 0.18) * PI) * 0.1; g.scale.set((1 + q * 0.5) * bs, (1 - q) * bs, (1 + q * 0.5) * bs); } else g.scale.setScalar(bs);
    k.kirp -= dt; gozGrup.scale.y = k.kirp < 0.12 ? 0.12 : 1;
    if (k.kirp < 0) k.kirp = 2.5 + Math.random() * 3;
  };
  return k;
}

/* Oyuncu karakterleri: veri dosyasındaki kartlar (assets/js/pages/macera_adasi_veri.js "karakterler"). dalRenk: göğüs rozeti */
export function oyuncuKarakteri(K, dalRenk) {
  return karakter({
    ten: K.ten, sac: K.sac, sac2: K.sac2, sacStil: K.sacStil, sacBag: K.sacBag, toka: K.toka, kasKoyu: K.kasKoyu,
    ust: K.gomlek, ustTip: K.ustTip, ustSerit: K.ustSerit, yaka: K.yaka, kapuson: K.kapuson, bagcik: K.bagcik, cep: K.cep,
    yelek: K.yelek, yelekSisme: K.yelekSisme, yelekCep: K.yelekCep, onluk: K.onluk, onlukLeke: K.onlukLeke, salopet: K.salopet,
    alt: K.pantolon, altTip: K.altTip, etek: K.etek, tayt: K.tayt, serit: K.serit, lastik: K.lastik, corap: K.corap, uzunCorap: K.uzunCorap,
    ayakkabi: K.ayakkabi || '#ffffff', ayakkabi2: K.ayakkabi2, taban: K.taban, bot: K.bot,
    sapka: K.sapka, sapkaRenk: K.sapkaRenk || K.gomlek, sapkaBant: K.sapkaBant,
    gozluk: K.gozluk, kulaklikBoyun: K.kulaklikBoyun, canta: K.canta, harita: K.harita, postaCanta: K.postaCanta, defter: K.defter,
    kolye: K.kolye, bilekBant: K.bilekBant, cetvel: K.cetvel, buyutec: K.buyutec, kalem: K.kalem, halat: K.halat,
    rozet: K.rozetYok ? null : dalRenk, rozetX: K.rozetX, rozetY: K.rozetY,
    boy: K.boy, yas: K.yas, durus: K.durus, zipzip: K.zipzip, sirit: K.sirit, basEgik: K.basEgik
  });
}
