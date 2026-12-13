

export const ADA = { x0: -1000, x1: 1000, z0: -600, z1: 600 };
export const GOL = { x: 0, z: -20, r: 150, y: 7 };            
export const SU_Y = 0;

export const BOLGELER = [
  { id: 'liman', ad: 'Liman', x: -735, z: 418, r: 70, etap: 1 },
  { id: 'koy', ad: 'Kıyı Köyü', x: -575, z: 330, r: 130, etap: 1 },
  { id: 'plaj', ad: 'Batı Plajı', x: -905, z: 80, r: 120, etap: 0 },
  { id: 'fener', ad: 'Fener Tepesi', x: -700, z: -400, r: 120, etap: 2 },
  { id: 'gol', ad: 'Göl', x: GOL.x, z: GOL.z, r: 200, etap: 0 },
  { id: 'tepe', ad: 'Büyük Tepe', x: 150, z: -420, r: 140, etap: 0 },
  { id: 'orman', ad: 'Orman', x: 640, z: -330, r: 220, etap: 0 },
  { id: 'degirmen', ad: 'Su Değirmeni', x: 450, z: -255, r: 60, etap: 3 },
  { id: 'atolye', ad: 'Atölye', x: 790, z: 60, r: 70, etap: 4 },
  { id: 'deneme', ad: 'Deneme Sahası', x: 650, z: 390, r: 90, etap: 5 },
  { id: 'meydan', ad: 'Meydan', x: 40, z: 390, r: 75, etap: 6 },
  { id: 'luna', ad: 'Şenlik Alanı', x: 255, z: 410, r: 90, etap: 0 }
];

export const YOLLAR = [
  [[-738, 432], [-700, 400], [-650, 360], [-610, 340]],                                   
  [[-600, 345], [-560, 355], [-506, 360]],                                                
  [[-560, 372], [-470, 392], [-380, 398], [-240, 402], [-90, 398], [0, 392]],             
  [[60, 392], [180, 412]],                                                                 
  [[330, 410], [470, 402], [585, 392]],                                                    
  [[655, 330], [705, 220], [765, 110]],                                                    
  [[790, 15], [720, -90], [580, -190], [478, -248]],                                      
  [[430, -240], [300, -178], [175, -112]],                                                 
  [[40, 330], [22, 230], [12, 160]],                                                       
  [[-610, 300], [-640, 200], [-600, 90], [-675, -30], [-628, -150], [-715, -255], [-668, -330], [-700, -382]], 
  [[-665, 335], [-790, 260], [-905, 150]],                                                 
  [[-905, 150], [-935, 10], [-905, -150], [-830, -260]],                                   
  [[60, -185], [120, -300], [150, -398]],                                                  
  [[-505, 300], [-360, 205], [-210, 95], [-168, 0]],                                       
  [[-830, -260], [-760, -330]]                                                              
];

{ const l = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI * 2; l.push([GOL.x + Math.cos(a) * 178, GOL.z + Math.sin(a) * 172]); } YOLLAR.push(l); }

export const DERE = [[790, -480], [640, -385], [470, -268], [300, -180], [150, -100], [95, -70]];
const DERE_Y = [44, 33, 21, 13, 8.2, 6.6];

export const DUZ = [
  { t: 'd', x0: -805, x1: -672, z0: 392, z1: 443, y: 2.1, b: 24 },     
  { t: 'c', x: -585, z: 328, r: 120, y: 5, b: 60 },                     
  { t: 'd', x0: -508, x1: -432, z0: 338, z1: 382, y: 5.4, b: 18 },     
  { t: 'c', x: 40, z: 390, r: 72, y: 8, b: 40 },                        
  { t: 'c', x: 255, z: 410, r: 88, y: 8, b: 40 },                       
  { t: 'd', x0: 575, x1: 725, z0: 325, z1: 455, y: 7, b: 35 },          
  { t: 'c', x: 790, z: 60, r: 62, y: 14, b: 40 },                       
  { t: 'c', x: 455, z: -255, r: 38, y: 21.5, b: 30 },                   
  { t: 'c', x: -700, z: -400, r: 26, y: 84, b: 22 },                    
  { t: 'c', x: 150, z: -420, r: 18, y: 104, b: 20 },                    
  { t: 'c', x: GOL.x, z: GOL.z, r: 205, y: 9.2, b: 70 },                
  { t: 'c', x: -900, z: 70, r: 80, y: 2.4, b: 60 }                      
];

export const SOKAK = [[-736, 436], [-712, 426], [-690, 418], [-672, 408], [-650, 402], [-628, 394], [-604, 388], [-586, 372], [-580, 350]];
export const SOKAK_BOY = SOKAK.slice(1).reduce((t, p, i) => t + Math.hypot(p[0] - SOKAK[i][0], p[1] - SOKAK[i][1]), 0);

export function sokakNokta(m, yan = 0) {
  let kal = Math.max(0, Math.min(SOKAK_BOY, m)), i = 0;
  while (i < SOKAK.length - 2) { const L = Math.hypot(SOKAK[i + 1][0] - SOKAK[i][0], SOKAK[i + 1][1] - SOKAK[i][1]); if (kal <= L) break; kal -= L; i++; }
  const a = SOKAK[i], b = SOKAK[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = Math.min(1, kal / L);
  const tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L, nx = -tz, nz = tx;
  return { x: a[0] + (b[0] - a[0]) * u + nx * yan, z: a[1] + (b[1] - a[1]) * u + nz * yan, tx, tz, nx, nz, ry: Math.atan2(tx, tz) };
}
for (let m = 0; m <= SOKAK_BOY + 0.01; m += 6) { const p = sokakNokta(m); DUZ.push({ t: 'c', x: p.x, z: p.z, r: 3.6, y: 2.2 + 2.2 * m / SOKAK_BOY, b: 3 }); }

const TEPE = [
  [-700, -400, 82, 95], [-610, -300, 30, 90], [150, -420, 100, 135], [-150, -470, 38, 120],
  [720, -150, 34, 120], [860, -390, 46, 110], [560, -470, 40, 120], [880, 250, 20, 110],
  [-300, -250, 18, 140], [400, 150, 12, 160], [-820, 100, 6, 90], [-300, 480, 6, 120]
];

function h2(i, j) { let h = (i * 374761393 + j * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function deger(x, y) {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = h2(i, j), b = h2(i + 1, j), c = h2(i, j + 1), d = h2(i + 1, j + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function gurultu(x, y) { return deger(x, y) * 0.55 + deger(x * 2.1 + 17, y * 2.1 + 5) * 0.3 + deger(x * 4.3 + 3, y * 4.3 + 41) * 0.15; }
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function cizgiUzak(l, x, z) {
  let en = 1e9, s = 0, top = 0, boy = 0; const uz = [];
  for (let i = 0; i < l.length - 1; i++) { const L = Math.hypot(l[i + 1][0] - l[i][0], l[i + 1][1] - l[i][1]); uz.push(L); boy += L; }
  for (let i = 0; i < l.length - 1; i++) {
    const ax = l[i][0], az = l[i][1], bx = l[i + 1][0], bz = l[i + 1][1], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz;
    let t = L2 ? ((x - ax) * dx + (z - az) * dz) / L2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
    const d = Math.hypot(x - (ax + dx * t), z - (az + dz * t));
    if (d < en) { en = d; s = (top + uz[i] * t) / boy; }
    top += uz[i];
  }
  return { d: en, s };
}

export function kiyiR(x, z) {
  const ax = Math.abs(x) / 1000, az = Math.abs(z) / 600;
  const r = Math.pow(Math.pow(ax, 2.3) + Math.pow(az, 2.3), 1 / 2.3);
  const a = Math.atan2(z, x);
  return r * (1 + Math.sin(a * 5 + 1.3) * 0.022 + Math.sin(a * 11 + 0.4) * 0.014 + (gurultu(x * 0.004 + 50, z * 0.004) - 0.5) * 0.05);
}

export function hamYukseklik(x, z) {
  const r = kiyiR(x, z);
  let h;
  if (r >= 1) h = -1.5 - Math.min(28, (r - 1) * 140);
  else {
    const t = 1 - r, kara = sstep(0, 0.05, t);
    h = -1.5 + kara * (3.5 + 9 * sstep(0.04, 0.35, t)) + (gurultu(x * 0.006, z * 0.006) - 0.5) * 7 * kara * sstep(0.03, 0.2, t);
    for (const [tx, tz, A, s] of TEPE) { const d2 = (x - tx) * (x - tx) + (z - tz) * (z - tz); if (d2 < 9 * s * s) h += A * Math.exp(-d2 / (2 * s * s)) * kara; }
    h += (gurultu(x * 0.03, z * 0.03) - 0.5) * 1.6 * kara;
  }
  
  for (const q of DUZ) {
    let d;
    if (q.t === 'c') d = Math.hypot(x - q.x, z - q.z) - q.r;
    else d = Math.max(q.x0 - x, x - q.x1, q.z0 - z, z - q.z1);
    if (d < q.b) { const m = 1 - sstep(0, q.b, d); if (h > -1 || q.y < 3) h = h + (q.y - h) * m; }
  }
  
  if (x > -812 && x < -660 && z > 443 && z < 520) { const m = sstep(-812, -790, x) * (1 - sstep(-680, -660, x)); h = h + (Math.min(h, -4.5) - h) * m; }
  
  const dg = Math.hypot(x - GOL.x, (z - GOL.z) * 1.05);
  if (dg < GOL.r + 14) { const m = 1 - sstep(GOL.r - 30, GOL.r + 14, dg); h = Math.min(h, h + (GOL.y - 3.5 - h) * m); }
  
  const dd = cizgiUzak(DERE, x, z);
  if (dd.d < 22) {
    const k = dd.s * (DERE_Y.length - 1), i = Math.min(DERE_Y.length - 2, Math.floor(k)), yat = DERE_Y[i] + (DERE_Y[i + 1] - DERE_Y[i]) * (k - i) - 1.2;
    const m = 1 - sstep(3, 22, dd.d);
    h = Math.min(h, h + (yat - h) * m);
  }
  return h;
}
export function dereYuzey(s) { const k = s * (DERE_Y.length - 1), i = Math.min(DERE_Y.length - 2, Math.floor(k)); return DERE_Y[i] + (DERE_Y[i + 1] - DERE_Y[i]) * (k - i) - 0.55; }

export const IZ = { ad: 2.5, x0: -1100, z0: -700, nx: 0, nz: 0, h: null };
IZ.nx = Math.round(2200 / IZ.ad) + 1; IZ.nz = Math.round(1400 / IZ.ad) + 1;

export async function izgaraHazirla(ilerleme) {
  IZ.h = new Float32Array(IZ.nx * IZ.nz);
  let son = performance.now();
  for (let j = 0; j < IZ.nz; j++) {
    const z = IZ.z0 + j * IZ.ad, o = j * IZ.nx;
    for (let i = 0; i < IZ.nx; i++) IZ.h[o + i] = hamYukseklik(IZ.x0 + i * IZ.ad, z);
    if (performance.now() - son > 40) { ilerleme && ilerleme(j / IZ.nz); await new Promise(r => setTimeout(r, 0)); son = performance.now(); }
  }
}
export function yukseklik(x, z) {
  const fx = (x - IZ.x0) / IZ.ad, fz = (z - IZ.z0) / IZ.ad;
  let i = Math.floor(fx), j = Math.floor(fz);
  if (i < 0 || j < 0 || i >= IZ.nx - 1 || j >= IZ.nz - 1) return -30;
  const u = fx - i, v = fz - j, o = j * IZ.nx + i, H = IZ.h;
  return H[o] * (1 - u) * (1 - v) + H[o + 1] * u * (1 - v) + H[o + IZ.nx] * (1 - u) * v + H[o + IZ.nx + 1] * u * v;
}
export function egim(x, z) { const e = 1.5; return Math.hypot(yukseklik(x + e, z) - yukseklik(x - e, z), yukseklik(x, z + e) - yukseklik(x, z - e)) / (2 * e); }
export function golde(x, z) { return Math.hypot(x - GOL.x, (z - GOL.z) * 1.05) < GOL.r - 2; }

export function suDerin(x, z) {
  const h = yukseklik(x, z);
  if (golde(x, z) || Math.hypot(x - GOL.x, (z - GOL.z) * 1.05) < GOL.r + 10) return GOL.y - h;
  return SU_Y - h;
}

export function ormanYogun(x, z) {
  const kd = sstep(260, 420, x) * sstep(-60, -180, z);
  const kb = sstep(-480, -620, x) * sstep(-120, -240, z) * 0.45;
  const bati = sstep(-200, -400, -z) * 0.25;
  return Math.max(kd, kb, bati * 0) + (gurultu(x * 0.01 + 9, z * 0.01) - 0.5) * 0.35;
}
export function yolUzak(x, z) { let en = cizgiUzak(SOKAK, x, z).d; for (const l of YOLLAR) { const d = cizgiUzak(l, x, z).d; if (d < en) en = d; } return en; }
export function bolgeBul(x, z) {
  let en = null, ed = 1e9;
  for (const b of BOLGELER) { const d = Math.hypot(x - b.x, z - b.z) / b.r; if (d < ed) { ed = d; en = b; } }
  return ed < 1.6 ? en : null;
}
