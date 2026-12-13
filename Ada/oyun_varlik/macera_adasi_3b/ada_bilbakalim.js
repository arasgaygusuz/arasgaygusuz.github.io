
import * as THREE from './three.module.js';
import { katiDaire } from './ada_yapi.js';

export const BB_AD = 'Kim Bilir?';
export const BB = {
  merkez: { x: 122, z: 421 }, r: 13,
  
  sik: [{ x: 131, z: 425 }, { x: 122, z: 425 }, { x: 113, z: 425 }], sikR: 2.8,
  halka: { x: 122, z: 414, r: 3.4 },
  ekran: { x: 122, z: 442, en: 13, boy: 7.3, alt: 1.3 },
  fener: { x: 134, z: 443 }
};

const SIK = [{ r: '#ff7a59', a: '#ffd9cc', bicim: 'daire' }, { r: '#16a99a', a: '#c9f2ec', bicim: 'ucgen' }, { r: '#8b6cf0', a: '#e3dbff', bicim: 'kare' }];
const YAZI = '"Segoe UI", "Helvetica Neue", Arial, sans-serif';

function yol(g, nk, kapat) { g.beginPath(); nk.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (kapat) g.closePath(); }
function daire(g, x, y, r, dolgu, cizgi, kal) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); if (dolgu) { g.fillStyle = dolgu; g.fill(); } if (cizgi) { g.strokeStyle = cizgi; g.lineWidth = kal || 3; g.stroke(); } }
function elips(g, x, y, rx, ry, dolgu, a = 0) { g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, Math.PI * 2); g.fillStyle = dolgu; g.fill(); }
function kutuC(g, x, y, w, h, r, dolgu, cizgi) { g.beginPath(); g.roundRect(x, y, w, h, r); if (dolgu) { g.fillStyle = dolgu; g.fill(); } if (cizgi) { g.strokeStyle = cizgi; g.lineWidth = 3; g.stroke(); } }
function ciz(g, nk, renk, kal) { yol(g, nk); g.strokeStyle = renk; g.lineWidth = kal || 5; g.lineCap = g.lineJoin = 'round'; g.stroke(); }
function okC(g, x0, y0, x1, y1, renk, kal = 8) {
  ciz(g, [[x0, y0], [x1, y1]], renk, kal);
  const a = Math.atan2(y1 - y0, x1 - x0), u = kal * 2.2;
  yol(g, [[x1 + Math.cos(a) * u * 0.6, y1 + Math.sin(a) * u * 0.6], [x1 + Math.cos(a + 2.4) * u, y1 + Math.sin(a + 2.4) * u], [x1 + Math.cos(a - 2.4) * u, y1 + Math.sin(a - 2.4) * u]], true); g.fillStyle = renk; g.fill();
}
function kisiC(g, x, y, s, renk) { daire(g, x, y - 18 * s, 9 * s, '#f2c7a0'); g.beginPath(); g.roundRect(x - 12 * s, y - 7 * s, 24 * s, 30 * s, 9 * s); g.fillStyle = renk; g.fill(); }
function bulutC(g, x, y, s, dolgu, kenar) { g.beginPath(); g.arc(x - 16 * s, y + 4 * s, 13 * s, 0, 7); g.arc(x, y - 6 * s, 18 * s, 0, 7); g.arc(x + 18 * s, y + 4 * s, 13 * s, 0, 7); g.rect(x - 16 * s, y + 4 * s, 34 * s, 13 * s); g.fillStyle = dolgu; g.fill(); if (kenar) { g.strokeStyle = kenar; g.lineWidth = 2; g.stroke(); } }
function pusulaGul(g, yon) {
  daire(g, 0, 0, 40, '#fff8e6', '#c9a25a', 4);
  const Y = { kuzey: [0, -1], dogu: [1, 0], bati: [-1, 0], guney: [0, 1] };
  for (const k in Y) { const [dx, dy] = Y[k], on = k === yon; yol(g, [[dx * 34, dy * 34], [dy * 7, -dx * 7], [-dy * 7, dx * 7]], true); g.fillStyle = on ? '#e8413c' : '#c8c2b4'; g.fill(); }
  daire(g, 0, 0, 6, '#5a4a32');
}
const SIMGE = {
  gunes(g) { g.strokeStyle = '#ffb31a'; g.lineWidth = 6; g.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(Math.cos(a) * 30, Math.sin(a) * 30); g.lineTo(Math.cos(a) * 44, Math.sin(a) * 44); g.stroke(); } daire(g, 0, 0, 24, '#ffd23f', '#ffb31a', 4); },
  bulut(g) { bulutC(g, 2, 9, 1.35, '#a9cdee'); bulutC(g, 0, 4, 1.35, '#ffffff'); },   
  buz(g) { yol(g, [[-26, -14], [4, -30], [32, -14], [2, 2]], true); g.fillStyle = '#e9f8ff'; g.fill(); yol(g, [[-26, -14], [2, 2], [2, 36], [-26, 20]], true); g.fillStyle = '#a9dcf5'; g.fill(); yol(g, [[2, 2], [32, -14], [32, 20], [2, 36]], true); g.fillStyle = '#7cc3ea'; g.fill(); ciz(g, [[-18, -2], [-12, 12]], '#ffffff', 4); },
  boya(g) { yol(g, [[-26, -10], [26, -10], [20, 36], [-20, 36]], true); g.fillStyle = '#9aa7b8'; g.fill(); elips(g, 0, -10, 26, 8, '#ff5d73'); elips(g, -30, 14, 7, 9, '#3d9bff'); elips(g, 32, 4, 6, 8, '#ffd23f'); daire(g, 16, -28, 7, '#4fd17a'); },
  damla(g) { g.beginPath(); g.moveTo(0, -40); g.bezierCurveTo(22, -12, 30, 6, 30, 14); g.arc(0, 14, 30, 0, Math.PI); g.bezierCurveTo(-30, 6, -22, -12, 0, -40); g.fillStyle = '#3fa4ef'; g.fill(); elips(g, -10, 12, 6, 10, '#bfe4ff', -0.4); },
  soru(g) { daire(g, 0, 0, 40, '#ffe2a8', '#f0a43a', 4); g.fillStyle = '#c46d12'; g.font = 'bold 60px ' + YAZI; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 0, 4); },
  fener(g) { yol(g, [[-16, 40], [16, 40], [10, -16], [-10, -16]], true); g.fillStyle = '#ffffff'; g.fill(); for (const y of [26, 6]) { yol(g, [[-15 + (40 - y) * 0.02, y + 7], [15 - (40 - y) * 0.02, y + 7], [14 - (40 - y) * 0.05, y - 4], [-14 + (40 - y) * 0.05, y - 4]], true); g.fillStyle = '#e8413c'; g.fill(); } kutuC(g, -12, -30, 24, 14, 4, '#ffd23f', '#d99a14'); yol(g, [[-14, -30], [14, -30], [0, -42]], true); g.fillStyle = '#e8413c'; g.fill(); g.strokeStyle = '#ffd23f'; g.lineWidth = 4; for (const s of [-1, 1]) ciz(g, [[s * 18, -23], [s * 42, -32]], '#ffd23f', 4); },
  golge(g) { elips(g, 18, 30, 30, 8, 'rgba(60,70,90,0.45)'); kutuC(g, -30, -20, 30, 50, 3, '#d8b48a', '#a07a50'); daire(g, 30, -32, 10, '#ffd23f'); },
  kutu(g) { yol(g, [[-30, -12], [0, -26], [30, -12], [0, 2]], true); g.fillStyle = '#4a4f5a'; g.fill(); yol(g, [[-30, -12], [0, 2], [0, 34], [-30, 20]], true); g.fillStyle = '#2b2f37'; g.fill(); yol(g, [[0, 2], [30, -12], [30, 20], [0, 34]], true); g.fillStyle = '#383d47'; g.fill(); },
  ayna(g) { kutuC(g, -5, 22, 10, 22, 4, '#a0703f'); elips(g, 0, -6, 26, 32, '#cfd8e3'); elips(g, 0, -6, 21, 27, '#eef6ff'); ciz(g, [[-10, -20], [4, -30]], '#ffffff', 5); ciz(g, [[-12, -8], [8, -24]], '#ffffff', 3); },
  battaniye(g) { kutuC(g, -38, -22, 76, 48, 10, '#e87d6b'); g.strokeStyle = '#ffd7b8'; g.lineWidth = 5; for (const x of [-20, 0, 20]) ciz(g, [[x, -22], [x, 26]], '#ffd7b8', 5); ciz(g, [[-38, 0], [38, 0]], '#c95a4a', 6); },
  ruzgar(g) { for (const [y, w] of [[-18, 60], [0, 74], [18, 52]]) { g.beginPath(); g.moveTo(-40, y); g.lineTo(-40 + w - 10, y); g.arc(-40 + w - 10, y - 8, 8, Math.PI / 2, -Math.PI * 0.9, true); g.strokeStyle = '#5aa8e0'; g.lineWidth = 6; g.lineCap = 'round'; g.stroke(); } },
  yaprak(g) { g.beginPath(); g.moveTo(-34, 30); g.bezierCurveTo(-36, -20, 10, -40, 38, -36); g.bezierCurveTo(34, -6, 14, 34, -34, 30); g.fillStyle = '#4cbf5d'; g.fill(); ciz(g, [[-34, 30], [24, -24]], '#2f8a3e', 4); },
  dalga(g) { for (const y of [-12, 12]) { g.beginPath(); for (let x = -42; x <= 42; x += 2) { const yy = y + Math.sin(x / 9) * 8; x === -42 ? g.moveTo(x, yy) : g.lineTo(x, yy); } g.strokeStyle = '#2f8fd8'; g.lineWidth = 7; g.lineCap = 'round'; g.stroke(); } },
  ok(g) { okC(g, -36, 0, 30, 0, '#f08a24', 10); },
  karisim(g) { okC(g, -6, 6, -34, -26, '#e8413c', 6); okC(g, 6, 6, 36, -20, '#3d9bff', 6); okC(g, 0, 10, 4, 40, '#4fd17a', 6); },
  olcu(g) { yol(g, [[-24, -34], [24, -34], [20, 38], [-20, 38]], true); g.fillStyle = 'rgba(210,235,255,0.9)'; g.fill(); yol(g, [[-22, 0], [22, 0], [20, 38], [-20, 38]], true); g.fillStyle = '#5ab4f0'; g.fill(); yol(g, [[-24, -34], [24, -34], [20, 38], [-20, 38]], true); g.strokeStyle = '#6b8aa8'; g.lineWidth = 3; g.stroke(); for (const y of [-20, -8, 4, 16, 28]) ciz(g, [[8, y], [18, y]], '#2b5d86', 3); },
  terazi(g) { ciz(g, [[0, -34], [0, 34]], '#8a6a3a', 6); ciz(g, [[-34, -24], [34, -24]], '#8a6a3a', 6); ciz(g, [[-18, 36], [18, 36]], '#8a6a3a', 8); for (const s of [-1, 1]) { ciz(g, [[s * 34, -24], [s * 24, 4]], '#b0946a', 2); ciz(g, [[s * 34, -24], [s * 44, 4]], '#b0946a', 2); g.beginPath(); g.arc(s * 34, 4, 12, 0, Math.PI); g.fillStyle = '#d9a441'; g.fill(); } },
  cetvel(g) { g.save(); g.rotate(-0.35); kutuC(g, -44, -12, 88, 24, 3, '#ffd23f', '#c99a10'); for (let x = -36; x <= 36; x += 8) ciz(g, [[x, -12], [x, x % 16 === 0 ? 2 : -4]], '#7a5a10', 2.5); g.restore(); },
  halka(g) { daire(g, 0, 0, 40, '#c98a4a', '#8a5a2a', 4); for (const r of [31, 22, 13]) daire(g, 0, 0, r, null, '#8a5a2a', 3); daire(g, 0, 0, 5, '#8a5a2a'); },
  
  kuzey(g) { okC(g, 0, 36, 0, -36, '#f08a24', 10); }, guney(g) { okC(g, 0, -36, 0, 36, '#16a99a', 10); },
  dogu(g) { okC(g, -36, 0, 36, 0, '#3d9bff', 10); }, bati(g) { okC(g, 36, 0, -36, 0, '#8b6cf0', 10); },
  tavsan(g) { for (const s of [-1, 1]) { elips(g, s * 12, -24, 8, 22, '#e6e1dc', s * 0.15); elips(g, s * 12, -24, 4, 15, '#ffb6c1', s * 0.15); } daire(g, 0, 12, 26, '#e6e1dc'); daire(g, -9, 8, 3.5, '#333'); daire(g, 9, 8, 3.5, '#333'); daire(g, 0, 18, 4, '#ff8fa3'); },
  kus(g) { elips(g, 0, 6, 22, 14, '#5b7fd6'); daire(g, 20, -6, 11, '#5b7fd6'); yol(g, [[29, -8], [42, -4], [29, -1]], true); g.fillStyle = '#ffb31a'; g.fill(); daire(g, 23, -9, 2.6, '#fff'); yol(g, [[-8, 2], [-30, -30], [6, -4]], true); g.fillStyle = '#3f63b8'; g.fill(); yol(g, [[-20, 6], [-42, 0], [-22, 14]], true); g.fill(); },
  mantar(g) { kutuC(g, -10, 0, 20, 34, 6, '#fff2dc', '#d8c0a0'); g.beginPath(); g.arc(0, 4, 36, Math.PI, 0); g.closePath(); g.fillStyle = '#e8413c'; g.fill(); daire(g, -16, -14, 5, '#fff'); daire(g, 8, -22, 6, '#fff'); daire(g, 20, -6, 4, '#fff'); },
  geyik(g) { for (const s of [-1, 1]) { ciz(g, [[s * 10, -14], [s * 22, -38], [s * 34, -44]], '#8a5a2a', 5); ciz(g, [[s * 18, -30], [s * 32, -26]], '#8a5a2a', 5); } elips(g, 0, 8, 18, 26, '#b9824a'); for (const s of [-1, 1]) elips(g, s * 22, -6, 10, 5, '#b9824a', s * 0.4); daire(g, -7, 2, 3, '#2b1a12'); daire(g, 7, 2, 3, '#2b1a12'); daire(g, 0, 28, 5, '#2b1a12'); },
  kok(g) { daire(g, 0, -26, 22, '#4cbf5d'); kutuC(g, -6, -10, 12, 22, 2, '#8a5a2a'); ciz(g, [[-44, 12], [44, 12]], '#a5794a', 4); for (const [x, y] of [[-26, 40], [-10, 44], [8, 44], [26, 40]]) ciz(g, [[0, 12], [x * 0.5, (12 + y) / 2], [x, y]], '#6b4423', 4); },
  ekip(g) { kisiC(g, -26, 10, 1, '#ff7a59'); kisiC(g, 26, 10, 1, '#8b6cf0'); kisiC(g, 0, 4, 1.15, '#16a99a'); },
  kisi(g) { kisiC(g, 0, 8, 1.4, '#3d9bff'); },
  kapali(g) { g.beginPath(); g.arc(0, -8, 16, Math.PI, 0); g.strokeStyle = '#8a95a5'; g.lineWidth = 8; g.stroke(); kutuC(g, -26, -8, 52, 42, 8, '#ffb31a', '#c98a10'); daire(g, 0, 10, 6, '#7a5010'); },
  onay(g) { daire(g, 0, 0, 40, '#4fd17a'); ciz(g, [[-18, 2], [-4, 16], [20, -14]], '#ffffff', 9); },
  goz(g) { g.beginPath(); g.moveTo(-42, 0); g.quadraticCurveTo(0, -36, 42, 0); g.quadraticCurveTo(0, 36, -42, 0); g.fillStyle = '#ffffff'; g.fill(); g.strokeStyle = '#3a4a5a'; g.lineWidth = 4; g.stroke(); daire(g, 0, 0, 15, '#3d9bff'); daire(g, 0, 0, 7, '#16243a'); daire(g, 5, -5, 3, '#ffffff'); },
  kazma(g) { ciz(g, [[-26, 34], [18, -20]], '#a0703f', 8); g.beginPath(); g.moveTo(-6, -40); g.quadraticCurveTo(22, -30, 40, -6); g.strokeStyle = '#8a95a5'; g.lineWidth = 9; g.lineCap = 'round'; g.stroke(); },
  kosu(g) { daire(g, 8, -30, 9, '#f2c7a0'); ciz(g, [[4, -18], [-4, 8]], '#3d9bff', 9); ciz(g, [[-4, 8], [-22, 22], [-30, 38]], '#2a3d66', 7); ciz(g, [[-4, 8], [12, 22], [26, 30]], '#2a3d66', 7); ciz(g, [[2, -12], [-18, -2]], '#3d9bff', 6); ciz(g, [[2, -12], [20, -2], [30, -12]], '#3d9bff', 6); for (const y of [-8, 6, 20]) ciz(g, [[-44, y], [-30, y]], '#9ab', 3); }
};

export function simgeCiz(g, anahtar, metin, x, y, boy) {
  g.save(); g.translate(x, y); const s = boy / 100; g.scale(s, s);
  if (anahtar === 'sayi') {
    const m = /\d+/.exec(String(metin || '')), y = m ? m[0] : '123'; daire(g, 0, 0, 44, '#fff6dc', '#e0b04a', 4);   
    g.fillStyle = '#7a4b12'; g.font = 'bold ' + (y.length > 2 ? 36 : 48) + 'px ' + YAZI; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(y, 0, 3);
  } else (SIMGE[anahtar] || SIMGE.soru)(g);
  g.restore();
}
function bicimCiz(g, b, x, y, r, renk) {
  g.fillStyle = renk; g.beginPath();
  if (b === 'daire') g.arc(x, y, r, 0, Math.PI * 2);
  else if (b === 'ucgen') { g.moveTo(x, y - r * 1.1); g.lineTo(x + r, y + r * 0.75); g.lineTo(x - r, y + r * 0.75); g.closePath(); }
  else g.rect(x - r * 0.85, y - r * 0.85, r * 1.7, r * 1.7);
  g.fill();
}
function sar(g, metin, en) {
  const k = String(metin || '').split(/\s+/), l = []; let s = '';
  for (const w of k) { const d = s ? s + ' ' + w : w; if (g.measureText(d).width > en && s) { l.push(s); s = w; } else s = d; }
  if (s) l.push(s); return l;
}

export function bbKur(scene, o) {
  const yk = o.yukseklik, KAR = o.KAR || [];
  const AZALT = !!o.azalt;
  const grup = new THREE.Group(); grup.name = 'bilBakalim'; scene.add(grup);
  
  function zeminDisk(geo, ek) {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setXYZ(i, x, yk(geo.userData.cx + x, geo.userData.cz - y) + ek, -y); }
    p.needsUpdate = true; geo.computeVertexNormals(); return geo;
  }
  const diskGeo = (cx, cz, r0, r1, n) => { const g = r0 > 0 ? new THREE.RingGeometry(r0, r1, n, 2) : new THREE.CircleGeometry(r1, n); g.userData = { cx, cz }; return zeminDisk(g, 0.07); };

  const E = BB.ekran, yE = Math.min(yk(E.x - E.en / 2, E.z), yk(E.x + E.en / 2, E.z), yk(E.x, E.z));
  const tuval = document.createElement('canvas'); tuval.width = 1024; tuval.height = 576;
  const gx = tuval.getContext('2d');
  const doku = new THREE.CanvasTexture(tuval); doku.colorSpace = THREE.SRGBColorSpace; doku.anisotropy = 4;
  const ekran = new THREE.Mesh(new THREE.PlaneGeometry(E.en, E.boy), new THREE.MeshBasicMaterial({ map: doku, toneMapped: false }));
  ekran.position.set(E.x, yE + E.alt + E.boy / 2, E.z - 0.18); ekran.rotation.y = Math.PI; grup.add(ekran);
  const ahsap = new THREE.MeshLambertMaterial({ color: '#c98a4a' }), krem = new THREE.MeshLambertMaterial({ color: '#fff3d6' });
  const cerceve = new THREE.Mesh(new THREE.BoxGeometry(E.en + 0.7, E.boy + 0.7, 0.3), ahsap); cerceve.position.set(E.x, ekran.position.y, E.z); cerceve.castShadow = true; grup.add(cerceve);
  const tepe = new THREE.Mesh(new THREE.BoxGeometry(E.en + 1.4, 0.35, 0.9), krem); tepe.position.set(E.x, ekran.position.y + E.boy / 2 + 0.5, E.z); grup.add(tepe);
  for (const s of [-1, 1]) {
    const x = E.x + s * (E.en / 2 - 0.4), yy = yk(x, E.z);
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, E.alt + E.boy + 0.6, 10), ahsap);
    d.position.set(x, yy + (E.alt + E.boy + 0.6) / 2 - 0.2, E.z + 0.3); d.castShadow = true; grup.add(d);
    katiDaire(x, E.z + 0.3, 0.45, yy - 1, yy + E.alt + E.boy);
  }

  const H = BB.halka;
  const halkaMat = new THREE.MeshBasicMaterial({ color: '#ffd36b', transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, toneMapped: false });
  const halka = new THREE.Mesh(diskGeo(H.x, H.z, H.r - 0.35, H.r, 48), halkaMat); halka.position.set(H.x, 0, H.z); grup.add(halka);
  const halkaIc = new THREE.Mesh(diskGeo(H.x, H.z, 0, H.r - 0.35, 40), new THREE.MeshBasicMaterial({ color: '#fff6dc', transparent: true, opacity: 0.35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }));
  halkaIc.position.set(H.x, 0, H.z); grup.add(halkaIc);

  const pad = BB.sik.map((s, i) => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 256;
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
    const geo = diskGeo(s.x, s.z, 0, BB.sikR, 40);
    
    const uv = geo.attributes.uv, p = geo.attributes.position;
    for (let k = 0; k < p.count; k++) uv.setXY(k, 0.5 - p.getX(k) / (2 * BB.sikR), 0.5 + p.getZ(k) / (2 * BB.sikR));
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, toneMapped: false }));
    m.position.set(s.x, 0, s.z); grup.add(m);
    const isik = new THREE.PointLight(SIK[i].r, 0, 9, 2); isik.position.set(s.x, yk(s.x, s.z) + 2.2, s.z); grup.add(isik);
    return { cv, g: cv.getContext('2d'), tx, m, isik, imza: '' };
  });
  function padCiz(i, durum, soru, parla) {
    const P = pad[i], g = P.g, k = SIK[i];
    const imza = durum + '|' + (soru ? soru.i : '') + '|' + parla;
    if (P.imza === imza) return; P.imza = imza;
    g.clearRect(0, 0, 256, 256);
    const sonuk = durum === 'sonuk';
    g.globalAlpha = sonuk ? 0.45 : 1;
    daire(g, 128, 128, 124, parla ? '#fff6c8' : k.a); daire(g, 128, 128, 118, null, parla ? '#ffd23f' : k.r, parla ? 14 : 9);
    if (soru) {
      simgeCiz(g, soru.s[i][1], soru.s[i][0], 128, 118, 150);
      bicimCiz(g, k.bicim, 128, 214, 17, k.r);
    } else bicimCiz(g, k.bicim, 128, 128, 46, k.r);
    g.globalAlpha = 1; P.tx.needsUpdate = true;
  }

  const F = BB.fener, yF = yk(F.x, F.z);
  const fener = new THREE.Group(); fener.position.set(F.x, yF, F.z); grup.add(fener);
  const govde = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.15, 6.4, 16), new THREE.MeshLambertMaterial({ color: '#fffaf0' })); govde.position.y = 3.2; govde.castShadow = true; fener.add(govde);
  const kusak = [];
  for (let i = 0; i < 5; i++) {
    const r = 1.13 - (i + 0.5) / 5 * 0.38;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r - 0.06, r + 0.02, 0.62, 16, 1, true), new THREE.MeshLambertMaterial({ color: '#e8b04a', emissive: '#000000' }));
    m.position.y = 0.6 + i * 1.18; fener.add(m); kusak.push(m);
  }
  const balkon = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.18, 16), new THREE.MeshLambertMaterial({ color: '#c94a3c' })); balkon.position.y = 6.5; fener.add(balkon);
  const lamba = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.9, 12), new THREE.MeshBasicMaterial({ color: '#fff1b8', transparent: true, opacity: 0.85 })); lamba.position.y = 7.05; fener.add(lamba);
  const kubbe = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.7, 12), new THREE.MeshLambertMaterial({ color: '#c94a3c' })); kubbe.position.y = 7.85; fener.add(kubbe);
  const fIsik = new THREE.PointLight('#ffd36b', 0.4, 26, 2); fIsik.position.y = 7.1; fener.add(fIsik);
  katiDaire(F.x, F.z, 1.2, yF - 1, yF + 8);
  
  const yolMat = new THREE.MeshBasicMaterial({ color: '#fff1b8', transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false });
  const yolMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1, 8), yolMat); yolMesh.visible = false; grup.add(yolMesh);

  const D = { bb: null, sonNo: -1, fG: 0, fHedef: 0, imza: '', kutlaT: -99, yerel: -1, sSaat: () => Date.now(), sonFaz: '', fenerOnce: 0 };
  const icinde = (x, z) => Math.hypot(x - BB.merkez.x, z - BB.merkez.z) <= BB.r;
  const sikOf = (x, z) => { for (let i = 0; i < 3; i++) if (Math.hypot(x - BB.sik[i].x, z - BB.sik[i].z) <= BB.sikR) return i; return -1; };
  
  function sikHal(b, i) {
    if (!b) return '';
    if (b.faz === 'sonuc') return i === b.dogru ? 'dogru' : 'sonuk';
    if (b.faz === 'soru') { if (b.asama === 'konus' || b.sondur === i) return 'sonuk'; }
    return '';
  }

  function fenerCubuk(g, x, y, w, h, f) {
    simgeCiz(g, 'fener', '', x + 22, y + h / 2, 52);
    
    const sg = (w - 64 - 4 * 10) / 5;
    for (let i = 0; i < 5; i++) {
      const sx = x + 60 + i * (sg + 10), a = Math.max(0, Math.min(1, f / 20 - i));
      kutuC(g, sx, y + 10, sg, h - 20, (h - 20) / 2, 'rgba(255,255,255,0.75)', '#e0b04a');
      if (a > 0.02) { const gr = g.createLinearGradient(sx, 0, sx + sg * a, 0); gr.addColorStop(0, '#ffd23f'); gr.addColorStop(1, '#ffb31a'); kutuC(g, sx, y + 10, sg * a, h - 20, (h - 20) / 2, gr); }
    }
  }
  function kafa(g, x, y, k, bos) {
    if (bos) { daire(g, x, y, 30, 'rgba(255,255,255,0.35)', 'rgba(150,120,80,0.5)', 3); return; }
    const K = KAR[k] || KAR[0] || { ten: '#f2c7a0', sac: '#3b2416', gomlek: '#3d9bff' };
    g.beginPath(); g.roundRect(x - 26, y + 12, 52, 30, 14); g.fillStyle = K.gomlek; g.fill();
    daire(g, x, y, 24, K.ten); g.beginPath(); g.arc(x, y - 2, 25, Math.PI * 1.05, Math.PI * 1.95); g.fillStyle = K.sac; g.fill();
    daire(g, x - 8, y + 2, 3, '#16243a'); daire(g, x + 8, y + 2, 3, '#16243a');
    g.beginPath(); g.arc(x, y + 9, 6, 0.2, Math.PI - 0.2); g.strokeStyle = '#16243a'; g.lineWidth = 2.5; g.stroke();
  }
  function kart(g, i, x, y, w, h, soru, hal) {
    const k = SIK[i], parla = hal === 'dogru', sonuk = hal === 'sonuk';
    g.save(); g.globalAlpha = sonuk ? 0.38 : 1;
    if (parla) { g.shadowColor = '#ffd23f'; g.shadowBlur = 34; }
    kutuC(g, x, y, w, h, 22, parla ? '#fff6c8' : '#ffffff', null); g.shadowBlur = 0;
    g.lineWidth = parla ? 10 : 6; g.strokeStyle = parla ? '#ffb31a' : k.r; g.beginPath(); g.roundRect(x, y, w, h, 22); g.stroke();
    bicimCiz(g, k.bicim, x + 30, y + 30, 13, k.r);
    simgeCiz(g, soru.s[i][1], soru.s[i][0], x + w / 2, y + 88, 120);
    g.fillStyle = '#2c3e50'; g.font = 'bold 26px ' + YAZI; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    sar(g, soru.s[i][0], w - 24).slice(0, 2).forEach((s, j) => g.fillText(s, x + w / 2, y + 178 + j * 30));
    g.restore();
  }
  function ekranCiz(t) {
    const b = D.bb || { faz: 'bekle', bas: 0 }, g = gx, W = 1024, Hh = 576, simdi = D.sSaat();
    const kalan = Math.max(0, (b.bit - simdi) / 1000);
    const faz = b.faz;
    const imza = [faz, b.no, Math.ceil(kalan), b.n, (b.ks || []).join(''), Math.round(D.fG), b.ben, faz === 'soru' ? Math.floor(kalan * 4) : 0, faz === 'sonuc' ? Math.floor(t * 2) % 2 * (AZALT ? 0 : 1) : 0].join('|');
    if (imza === D.imza) return; D.imza = imza;
    const gr = g.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, '#dff3ff'); gr.addColorStop(1, '#fff3d6');
    g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    
    fenerCubuk(g, 40, 500, 944, 58, D.fG);
    if (faz === 'bekle' && !b.bas) {
      g.fillStyle = '#e06a1f'; g.font = 'bold 96px ' + YAZI; g.fillText(BB_AD, W / 2, 170);
      g.fillStyle = '#2c3e50'; g.font = 'bold 40px ' + YAZI; g.fillText('Halkaya gel, birlikte yanıtlayalım.', W / 2, 290);
      daire(g, W / 2, 400, 46, null, '#ffb31a', 10); daire(g, W / 2, 400, 30, 'rgba(255,211,107,0.4)');
    } else if (faz === 'bekle') {
      g.fillStyle = '#e06a1f'; g.font = 'bold 60px ' + YAZI; g.fillText(BB_AD, W / 2, 70);
      const ks = b.ks || [], hedef = Math.max(b.hedef || 5, ks.length);
      const ara = Math.min(130, 880 / hedef), x0 = W / 2 - (hedef - 1) * ara / 2;
      for (let i = 0; i < hedef; i++) kafa(g, x0 + i * ara, 190, ks[i], i >= ks.length);
      
      const oran = Math.min(1, kalan / 60);
      daire(g, W / 2, 365, 82, 'rgba(255,255,255,0.8)', '#f0d9a8', 10);
      g.beginPath(); g.arc(W / 2, 365, 82, -Math.PI / 2, -Math.PI / 2 + oran * Math.PI * 2); g.strokeStyle = '#16a99a'; g.lineWidth = 12; g.lineCap = 'round'; g.stroke();
      g.fillStyle = '#2c3e50'; g.font = 'bold 72px ' + YAZI; g.fillText(String(Math.ceil(kalan)), W / 2, 368);
    } else if (faz === 'geri') {
      const s = Math.ceil(kalan - 0.5);
      g.fillStyle = '#e06a1f'; g.font = 'bold ' + (s > 0 ? 260 : 130) + 'px ' + YAZI; g.fillText(s > 0 ? String(Math.min(3, s)) : 'Hadi!', W / 2, 250);
      g.fillStyle = '#2c3e50'; g.font = 'bold 34px ' + YAZI; g.fillText(b.sira > 0 ? 'Sıradaki soru' : 'Birlikte düşünelim', W / 2, 440);
    } else if ((faz === 'soru' || faz === 'sonuc') && b.soru) {
      g.fillStyle = '#1f3347'; g.font = 'bold 44px ' + YAZI;
      const l = sar(g, b.soru.m, 900).slice(0, 2);
      l.forEach((s, j) => g.fillText(s, W / 2, (l.length > 1 ? 50 : 72) + j * 52));
      const kw = 300, kh = 236, ky = 140;
      for (let i = 0; i < 3; i++) {
        kart(g, i, 32 + i * (kw + 30), ky, kw, kh, b.soru, sikHal(b, i));
      }
      if (faz === 'soru') {
        const toplam = Math.max(1, (b.bit - b.bas) / 1000), o = Math.min(1, kalan / toplam);
        kutuC(g, 40, 400, 944, 22, 11, 'rgba(255,255,255,0.8)', null);
        kutuC(g, 40, 400, 944 * o, 22, 11, kalan < 5 ? '#ff7a59' : '#16a99a', null);
        g.fillStyle = '#2c3e50'; g.font = 'bold 34px ' + YAZI;
        g.fillText(b.asama === 'konus' ? 'Konuşun! Birlikte karar verin.' : 'Doğru bildiğin resmin üstüne yürü!', W / 2, 462);
      } else {
        g.fillStyle = '#2c3e50'; g.font = 'bold 30px ' + YAZI;
        const a = sar(g, b.ac || '', 940).slice(0, 2);
        a.forEach((s, j) => g.fillText(s, W / 2, (a.length > 1 ? 416 : 440) + j * 38));
      }
    }
    if (b.ben === 0 && faz !== 'bekle') { kutuC(g, 200, 4, 624, 40, 12, 'rgba(255,255,255,0.9)', null); g.fillStyle = '#7a4b12'; g.font = 'bold 24px ' + YAZI; g.fillText('Bu tur başka bir grup için. Sonraki turu bekle.', W / 2, 25); }
    if (faz === 'sonuc') {   
      const satir = b.tamam ? 'Fener ışıl ışıl!' : b.turKus !== undefined ? (b.turKus > 0 ? 'Bu tur ' + b.turKus + ' kuşak kattınız' : 'Bu tur kuşak eklenmedi, sıradaki turda dene!') : (b.fener >= 100 ? 'Fener ışıl ışıl!' : '');
      if (satir) { g.fillStyle = '#e06a1f'; g.font = 'bold 36px ' + YAZI; g.fillText(satir, W / 2, 482); }
    }
    doku.needsUpdate = true;
  }

  function kutla(t) {
    D.kutlaT = t;
    if (AZALT || !o.parilti) return;
    for (let i = 0; i < 5; i++) setTimeout(() => o.parilti(F.x + (Math.random() - 0.5) * 6, yF + 9 + Math.random() * 3, F.z + (Math.random() - 0.5) * 4, 26, ['#ffd23f', '#ff9ab0', '#9be7ff', '#b8f5a0', '#ffffff'][i]), i * 650);
  }

  let isrSec = -1, isrEl = null, isrImza = '';
  const isrDug = [];
  function isrKur() {
    const kok = document.getElementById('maKok'); if (!kok || isrEl) return;
    isrEl = document.createElement('div'); isrEl.className = 'ma-bb-isr'; isrEl.hidden = true;
    isrEl.setAttribute('role', 'group'); isrEl.setAttribute('aria-label', 'Bence bu');
    const baslik = document.createElement('div'); baslik.className = 'ma-bb-isr-baslik'; baslik.textContent = 'Bence bu?';
    isrEl.appendChild(baslik);
    ['Daire', 'Üçgen', 'Kare'].forEach((ad, i) => {
      const d = document.createElement('button'); d.type = 'button'; d.className = 'ma-bb-isr-dug ma-bb-isr-' + SIK[i].bicim;
      d.innerHTML = '<span class="ma-bb-isr-bicim" aria-hidden="true"></span><span class="ma-bb-isr-ad"></span><span class="ma-bb-isr-say"></span>';
      d.querySelector('.ma-bb-isr-ad').textContent = ad;
      d.addEventListener('click', () => {
        if (!D.bb || D.bb.faz !== 'soru' || D.bb.asama !== 'konus') return;
        isrSec = isrSec === i ? -1 : i; isrImza = ''; isrCiz(D.bb);
      });
      isrDug.push(d); isrEl.appendChild(d);
    });
    kok.appendChild(isrEl);
  }
  function isrCiz(b) {
    isrKur(); if (!isrEl) return;
    const acik = !!b && b.faz === 'soru' && b.ben === 1, konus = acik && b.asama === 'konus';
    const imza = [acik, konus, isrSec, b && b.isr ? b.isr.join('.') : '-'].join('|');
    if (imza === isrImza) return; isrImza = imza;
    isrEl.hidden = !acik;
    isrDug.forEach((d, i) => {
      d.classList.toggle('secili', isrSec === i);
      d.setAttribute('aria-pressed', String(isrSec === i));
      d.disabled = !konus;
      d.lastElementChild.textContent = b && b.isr ? String(b.isr[i]) : '';
    });
  }

  return {
    BB, icinde, sikOf, grup,
    saat(fn) { D.sSaat = fn; },
    
    veri(bb) {
      if (!bb) return null;
      const once = D.bb, olay = { yeni: !once || once.no !== bb.no, faz: bb.faz, onceFaz: once ? once.faz : '' };
      D.bb = bb; D.fHedef = bb.fener;
      if (!once || once.no !== bb.no || bb.faz !== 'soru') isrSec = -1;   
      isrCiz(bb);
      if (!once) D.fG = bb.fener;
      if (olay.yeni && bb.faz === 'sonuc') { olay.artti = bb.fener > (once ? once.fener : 0); if (bb.tamam) olay.tamam = true; }
      return olay;
    },
    durum: () => D.bb,
    isrGonder: () => isrSec,   
    faz: () => (D.bb ? D.bb.faz : 'bekle'),
    
    hizli: (x, z) => !!D.bb && ['geri', 'soru', 'sonuc'].includes(D.bb.faz) && icinde(x, z),
    
    etiketGizle: (x, z) => !!D.bb && (D.bb.faz === 'soru' || D.bb.faz === 'sonuc') && icinde(x, z),
    
    pusulaHedef() {
      const b = D.bb; if (!b || b.faz !== 'soru' || b.n !== 1 || !b.ben) return null;
      
      const h = BB.halka;
      return { x: h.x, y: yk(h.x, h.z) + 2.2, z: h.z };
    },
    
    kameraSabit: (x, z) => !!D.bb && (D.bb.faz === 'soru' || D.bb.faz === 'sonuc') && icinde(x, z),
    kutla,
    tik(dt, t, P) {
      const yakin = Math.hypot(P.x - BB.merkez.x, P.z - BB.merkez.z) < 170;
      grup.visible = yakin || Math.hypot(P.x - BB.merkez.x, P.z - BB.merkez.z) < 600;
      if (!yakin) return;
      const b = D.bb, faz = b ? b.faz : 'bekle';
      
      D.fG += (D.fHedef - D.fG) * Math.min(1, dt * (faz === 'sonuc' ? 1.2 : 4));
      if (D.fHedef < D.fG - 0.5) D.fG = D.fHedef;   
      ekranCiz(t);
      const ben = sikOf(P.x, P.z);
      for (let i = 0; i < 3; i++) {
        const soruVar = b && (faz === 'soru' || faz === 'sonuc') && b.soru;
        const hal = sikHal(b, i), yurur = faz === 'soru' && b && b.asama === 'yuru';
        padCiz(i, hal, soruVar ? b.soru : null, hal === 'dogru' || (yurur && ben === i));
        const hedefI = hal === 'dogru' ? (AZALT ? 2.2 : 2.2 + Math.sin(t * 2.4) * 0.6) : (yurur && ben === i ? 1.2 : 0);
        pad[i].isik.intensity += (hedefI - pad[i].isik.intensity) * Math.min(1, dt * 4);
      }
      
      halkaMat.opacity = faz === 'bekle' ? (AZALT ? 0.85 : 0.6 + Math.sin(t * 1.8) * 0.25) : 0.35;
      
      const f = D.fG / 100, kut = t - D.kutlaT < 6;
      kusak.forEach((m, i) => { const a = Math.max(0, Math.min(1, f * 5 - i)); m.material.emissive.setRGB(a * 0.95, a * 0.7, a * 0.15); });
      fIsik.intensity = 0.4 + f * 3 + (kut ? 4 : 0);
      lamba.material.color.set(kut || f >= 1 ? '#fff6c8' : f > 0.5 ? '#ffe9a0' : '#fff1b8');
      
      const yolAc = faz === 'sonuc' && !!b && b.dogru >= 0 && b.dogru < 3;
      yolMesh.visible = yolAc;
      if (yolAc) {
        const s = BB.sik[b.dogru], A = new THREE.Vector3(F.x, yF + 7.1, F.z), Z = new THREE.Vector3(s.x, yk(s.x, s.z) + 0.3, s.z);
        const dir = Z.clone().sub(A), len = dir.length();
        yolMesh.position.copy(A).addScaledVector(dir, 0.5);
        yolMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        yolMesh.scale.set(1, len, 1);
        yolMat.opacity = AZALT ? 0.5 : 0.35 + 0.25 * Math.sin(t * 3);
      }
    },
    test: () => ({ bb: D.bb, fG: D.fG, pad: pad.map(p => p.imza), ekranImza: D.imza, kutlaT: D.kutlaT })
  };
}
