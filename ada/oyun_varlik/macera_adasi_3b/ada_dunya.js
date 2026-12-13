
import * as THREE from './three.module.js';
import { atolyeDunya } from './ada_parkur.js';
import { ADA, GOL, SU_Y, BOLGELER, YOLLAR, DERE, IZ, yukseklik, egim, gurultu, cizgiUzak, yolUzak, ormanYogun, golde, dereYuzey, kiyiR, SOKAK, SOKAK_BOY, sokakNokta } from './ada_arazi.js';
import { V3, T, G, R, rng, clamp, lerp, prizma, koy, kova, kovalariKur, kati, katiDaire, KATI, karakter, mat, turkBayragiMesh, bayrakDalga, levhaDoku, mottoDoku } from './ada_yapi.js';
import { NOKTA3, KILITLI, NOTLAR_EL, POI_TUR, BANKLAR } from './ada_veri.js';
import { sergiAlanMi } from './ada_sergi.js';
import { sergiKur } from './ada_sergi_kur.js';

const zem = (x, z) => yukseklik(x, z);
export const DUNYA = {};

const HIZ = { dolap: 2 * Math.PI / 24, atli: 2 * Math.PI / 20 };   
const saniye = () => (DUNYA.saniye ? DUNYA.saniye() : (performance.now() / 1000) % 120);   

export function kur(scene, opt) {
  const ANIM = [];               
  const ZIY_G = [];              
  const ETKI = [];               
  const sahne = scene;
  const UZAK_ADAY = [];          
  const ekle = (o) => { sahne.add(o); UZAK_ADAY.push(o); return o; };

  {
    const g = new THREE.SphereGeometry(3200, 32, 16);
    const m = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { ust: { value: new THREE.Color('#6fbfee') }, ufuk: { value: new THREE.Color('#fbf1dc') }, gy: { value: opt.gunesYon } },
      vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z = gl_Position.w; }',
      fragmentShader: `uniform vec3 ust; uniform vec3 ufuk; uniform vec3 gy; varying vec3 vP;
        void main(){ float h = max(vP.y, 0.0); vec3 c = mix(ufuk, ust, pow(smoothstep(0.0, 0.5, h), 0.8));
        float s = max(dot(normalize(vP), normalize(gy)), 0.0);
        c += vec3(1.0,0.93,0.75) * (pow(s, 700.0) * 1.6 + pow(s, 30.0) * 0.22 + pow(s, 6.0) * 0.06);
        if (vP.y < 0.0) c = ufuk; gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
        }`
    });
    const sky = new THREE.Mesh(g, m); sky.renderOrder = -1; sky.frustumCulled = false; ekle(sky);
    DUNYA.gok = sky;
  }

  const PB = 200, PX0 = -1100, PZ0 = -700, PNX = 11, PNZ = 7;
  const LOD_ADIM = [2.5, 5, 12.5, 25];
  const araziMat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const C = {
    kum: new THREE.Color('#f1dfae'), kumIslak: new THREE.Color('#d9c48e'), cim: new THREE.Color('#9fd27a'), cim2: new THREE.Color('#86c46a'),
    orman: new THREE.Color('#6fae5b'), kaya: new THREE.Color('#b9b2a4'), kaya2: new THREE.Color('#a39b8c'), yol: new THREE.Color('#e3c99a'),
    tas: new THREE.Color('#d8cfbf'), dip: new THREE.Color('#9ec7c2'), zirve: new THREE.Color('#c7d9a4'), cicek: new THREE.Color('#c6dd84')
  };
  const _r = new THREE.Color();
  function araziRenk(x, z, h, e, yd) {
    const n = gurultu(x * 0.02, z * 0.02);
    if (h < 0.4) _r.copy(C.dip).lerp(C.kumIslak, clamp((h + 3) / 3.4, 0, 1));
    
    else if (h < 2.9 && kiyiR(x, z) > 0.86 && !(x > -830 && x < -480 && z > 250 && z < 470 && h >= 1.2)) _r.copy(C.kumIslak).lerp(C.kum, clamp((h - 0.4) / 1.2, 0, 1));
    else {
      _r.copy(C.cim).lerp(C.cim2, n);
      const o = clamp(ormanYogun(x, z), 0, 1); if (o > 0.3) _r.lerp(C.orman, (o - 0.3) * 1.2);
      if (h > 60) _r.lerp(C.zirve, clamp((h - 60) / 40, 0, 0.6));
      if (gurultu(x * 0.05 + 7, z * 0.05) > 0.78) _r.lerp(C.cicek, 0.5);
      if (e > 0.55) _r.lerp(n > 0.5 ? C.kaya : C.kaya2, clamp((e - 0.55) * 2.5, 0, 1));
    }
    if (yd < 3.2 && h > 0.8) _r.lerp(C.yol, 1 - clamp((yd - 1.6) / 1.6, 0, 1));
    return _r;
  }
  function araziGeo(i, j, lod) {
    const ad = LOD_ADIM[lod], n = Math.round(PB / ad), x0 = PX0 + i * PB, z0 = PZ0 + j * PB;
    const N = n + 1, ek = 4 * N; 
    const pos = new Float32Array((N * N + ek) * 3), col = new Float32Array((N * N + ek) * 3), idx = [];
    const yolVar = lod <= 1;
    for (let b = 0; b < N; b++) for (let a = 0; a < N; a++) {
      const x = x0 + a * ad, z = z0 + b * ad, h = zem(x, z), k = (b * N + a) * 3;
      pos[k] = x; pos[k + 1] = h; pos[k + 2] = z;
      const c = araziRenk(x, z, h, lod <= 2 ? egim(x, z) : 0, yolVar ? yolUzak(x, z) : 99);
      col[k] = c.r; col[k + 1] = c.g; col[k + 2] = c.b;
    }
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) { const p = b * N + a; idx.push(p, p + N, p + 1, p + 1, p + N, p + N + 1); }
    
    let o = N * N;
    const kenar = [];
    for (let a = 0; a < N; a++) kenar.push([a, 0]); for (let b = 0; b < N; b++) kenar.push([N - 1, b]);
    for (let a = N - 1; a >= 0; a--) kenar.push([a, N - 1]); for (let b = N - 1; b >= 0; b--) kenar.push([0, b]);
    const bas = o;
    for (const [a, b] of kenar) { const s = (b * N + a) * 3, k = o * 3; pos[k] = pos[s]; pos[k + 1] = pos[s + 1] - 4; pos[k + 2] = pos[s + 2]; col[k] = col[s]; col[k + 1] = col[s + 1]; col[k + 2] = col[s + 2]; o++; }
    for (let q = 0; q < kenar.length - 1; q++) {
      const [a1, b1] = kenar[q], [a2, b2] = kenar[q + 1], u1 = b1 * N + a1, u2 = b2 * N + a2, d1 = bas + q, d2 = bas + q + 1;
      idx.push(u1, d1, u2, u2, d1, d2, u1, u2, d1, u2, d2, d1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos.subarray(0, o * 3), 3));
    g.setAttribute('color', new THREE.BufferAttribute(col.subarray(0, o * 3), 3));
    g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
    return g;
  }
  const PARCA = [];
  for (let j = 0; j < PNZ; j++) for (let i = 0; i < PNX; i++) {
    const cx = PX0 + (i + 0.5) * PB, cz = PZ0 + (j + 0.5) * PB;
    
    let kara = false; for (let b = 0; b <= 4 && !kara; b++) for (let a = 0; a <= 4; a++) if (zem(PX0 + i * PB + a * 50, PZ0 + j * PB + b * 50) > -3) { kara = true; break; }
    const m = new THREE.Mesh(araziGeo(i, j, 3), araziMat); m.receiveShadow = true; m.matrixAutoUpdate = false;
    ekle(m);
    PARCA.push({ i, j, cx, cz, kara, lod: 3, m, geo: {} });
    PARCA[PARCA.length - 1].geo[3] = m.geometry;
  }
  
  DUNYA.araziGuncelle = (kx, kz, sv) => {
    const sinir = sv === 0 ? [0, 180, 420] : sv === 1 ? [0, 260, 620] : [0, 340, 820];
    let uret = null, ed = 1e9;
    for (const p of PARCA) {
      const d = Math.max(0, Math.hypot(kx - p.cx, kz - p.cz) - PB * 0.72);
      let hedef = d < sinir[1] ? (sv === 0 ? 1 : 0) : d < sinir[2] ? 1 : d < 1300 ? 2 : 3;
      if (!p.kara) hedef = 3;
      if (sv === 0 && hedef === 0) hedef = 1;
      if (p.lod !== hedef) {
        if (p.geo[hedef]) { p.m.geometry = p.geo[hedef]; p.lod = hedef; }
        else if (d < ed) { ed = d; uret = [p, hedef]; }
      }
    }
    if (uret) { const [p, h] = uret; p.geo[h] = araziGeo(p.i, p.j, h); p.m.geometry = p.geo[h]; p.lod = h; }
  };
  DUNYA.araziHepsiInce = (kx, kz, sv) => { for (let k = 0; k < 40; k++) DUNYA.araziGuncelle(kx, kz, sv); };

  const SU_U = { zaman: { value: 0 } };
  const suMat = (renk, op, dalga) => {
    const m = new THREE.MeshPhongMaterial({ color: renk, specular: '#fff6dd', shininess: 70, flatShading: true, transparent: true, opacity: op });
    if (dalga) m.onBeforeCompile = (sh) => {
      sh.uniforms.zaman = SU_U.zaman;
      sh.vertexShader = 'uniform float zaman;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        vec4 wp = modelMatrix * vec4(transformed, 1.0);
        transformed.y += sin(wp.x * 0.11 + zaman * 1.2) * 0.18 + cos(wp.z * 0.13 + zaman * 0.95) * 0.16 + sin((wp.x + wp.z) * 0.45 + zaman * 2.0) * 0.05;`);
    };
    return m;
  };
  {
    const g = new THREE.PlaneGeometry(7000, 7000, 160, 160); g.rotateX(-Math.PI / 2);
    const deniz = new THREE.Mesh(g, suMat('#5fc4dc', 0.88, true)); deniz.position.y = SU_Y; deniz.receiveShadow = true; ekle(deniz);
    const gg = new THREE.CircleGeometry(GOL.r + 16, 48); gg.rotateX(-Math.PI / 2); gg.scale(1, 1, 1 / 1.05);
    const gol = new THREE.Mesh(gg, suMat('#67c9d8', 0.86, false)); gol.position.set(GOL.x, GOL.y, GOL.z); ekle(gol);
    
    const sol = [], N = 120;
    for (let k = 0; k <= N; k++) {
      const s = k / N, seg = s * (DERE.length - 1), i = Math.min(DERE.length - 2, Math.floor(seg)), f = seg - i;
      const x = lerp(DERE[i][0], DERE[i + 1][0], f), z = lerp(DERE[i][1], DERE[i + 1][1], f);
      const dx = DERE[i + 1][0] - DERE[i][0], dz = DERE[i + 1][1] - DERE[i][1], L = Math.hypot(dx, dz), nx = -dz / L, nz = dx / L, w = 3.2 + s * 2;
      const y = Math.max(dereYuzey(cizgiUzak(DERE, x, z).s), GOL.y + 0.05);
      sol.push(x + nx * w, y, z + nz * w, x - nx * w, y, z - nz * w);
    }
    const dp = new Float32Array(sol), di = [];
    for (let k = 0; k < N; k++) { const a = k * 2; di.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3)); dg.setIndex(di); dg.computeVertexNormals();
    const dm = suMat('#74d0de', 0.85, false); dm.side = THREE.DoubleSide;
    ekle(new THREE.Mesh(dg, dm));
    DUNYA.suZaman = SU_U.zaman;
  }

  const AGAC_DOSEME = new Map();
  const agacGeo = {
    govde: new THREE.CylinderGeometry(0.22, 0.32, 1, 6).translate(0, 0.5, 0),
    cam: (() => { const a = new THREE.ConeGeometry(1.6, 3.2, 7).translate(0, 3.0, 0), b = new THREE.ConeGeometry(1.2, 2.6, 7).translate(0, 4.6, 0); return mergeGeo([a, b]); })(),
    yuvarlak: new THREE.IcosahedronGeometry(1.9, 0).translate(0, 3.4, 0),
    kavak: new THREE.CylinderGeometry(0.5, 1.0, 5.5, 6).translate(0, 4.6, 0)
  };
  const agacMat = new THREE.MeshLambertMaterial({ flatShading: true });
  const govdeMat = new THREE.MeshLambertMaterial({ color: '#8a5a36', flatShading: true });
  function agacDoseme(x, z) { const k = Math.floor((x + 1100) / 400) + ',' + Math.floor((z + 700) / 400); let d = AGAC_DOSEME.get(k); if (!d) AGAC_DOSEME.set(k, d = { liste: [], cx: Math.floor((x + 1100) / 400) * 400 - 1100 + 200, cz: Math.floor((z + 700) / 400) * 400 - 700 + 200 }); return d; }
  function agacEkle(x, z, tur, s, renk) { const y = zem(x, z); agacDoseme(x, z).liste.push({ x, y, z, tur, s, renk }); katiDaire(x, z, 0.4 * s, y, y + 4 * s); }
  const yasak = (x, z, pay) => {
    if (sergiAlanMi(x, z, 4)) return true;   
    for (const b of BOLGELER) if (b.id !== 'orman' && b.id !== 'gol' && b.id !== 'tepe' && b.id !== 'plaj' && Math.hypot(x - b.x, z - b.z) < b.r * (pay || 0.9)) return true;
    return false;
  };
  DUNYA.agacYasak = yasak;

  function ev(o) {
    const y = o.y != null ? o.y : zem(o.x, o.z), w = o.w, d = o.d, h = o.h, ka = o.kapiYon || 'g';
    koy(G.kutu, o.duvar || '#f8ead0', T(o.x, y + h / 2, o.z, 0, 0, 0, w, h, d));
    koy(G.kutu, '#d9c7a6', T(o.x, y + 0.2, o.z, 0, 0, 0, w + 0.2, 0.4, d + 0.2));
    if (o.teras) {
      koy(G.kutu, o.cati || '#e9d6b4', T(o.x, y + h + 0.1, o.z, 0, 0, 0, w + 0.3, 0.2, d + 0.3));
      for (const [px, pz, pw, pd] of [[0, -d / 2, w, 0.25], [0, d / 2, w, 0.25], [-w / 2, 0, 0.25, d], [w / 2, 0, 0.25, d]]) koy(G.kutu, o.duvar || '#f8ead0', T(o.x + px, y + h + 0.55, o.z + pz, 0, 0, 0, pw, 0.7, pd));
      kati(o.x, o.z, w, d, y, y + h + 0.2);
      for (const [px, pz, pw, pd] of [[0, -d / 2, w, 0.3], [0, d / 2, w, 0.3], [-w / 2, 0, 0.3, d], [w / 2, 0, 0.3, d]]) kati(o.x + px, o.z + pz, pw, pd, y + h, y + h + 0.9);
    } else {
      const rh = o.ch || Math.min(w, d) * 0.45;
      koy(prizma(d + 0.7, rh, w + 0.7), o.cati || '#e07a5f', T(o.x, y + h, o.z, 0, Math.PI / 2, 0));
      kati(o.x, o.z, w, d, y, y + h + rh * 0.7);
    }
    
    const kr = o.kapiRenk || '#2f6fb5';
    const yuz = { g: [0, d / 2 + 0.03, 0], k: [0, -d / 2 - 0.03, Math.PI], d: [w / 2 + 0.03, 0, Math.PI / 2], b: [-w / 2 - 0.03, 0, -Math.PI / 2] }[ka];
    const kx = o.x + yuz[0], kz = o.z + yuz[1];
    koy(G.kutu, kr, T(kx, y + 1.05, kz, 0, yuz[2], 0, 1.1, 2.1, 0.08));
    koy(G.kutu, '#ffd166', T(kx + Math.cos(yuz[2]) * 0.35, y + 1.05, kz - Math.sin(yuz[2]) * 0.35, 0, yuz[2], 0, 0.1, 0.1, 0.12));
    for (const s of [-1, 1]) {
      const px = kx + Math.cos(yuz[2]) * s * (Math.max(w, d) * 0.28), pz = kz - Math.sin(yuz[2]) * s * (Math.max(w, d) * 0.28);
      koy(G.kutu, '#8fc7e6', T(px, y + 1.6, pz, 0, yuz[2], 0, 0.9, 0.8, 0.07));
      koy(G.kutu, '#ffffff', T(px, y + 1.6, pz, 0, yuz[2], 0, 1.05, 0.95, 0.04));
      if (o.cicek) { koy(G.kutu, '#b5835a', T(px, y + 1.12, pz, 0, yuz[2], 0, 1.0, 0.18, 0.35)); for (let c = 0; c < 4; c++) koy(G.ikos, ['#ff6f91', '#ffd166', '#ffffff', '#c3a6ff'][c], T(px + Math.cos(yuz[2]) * (c - 1.5) * 0.24, y + 1.3, pz - Math.sin(yuz[2]) * (c - 1.5) * 0.24, 0, 0, 0, 0.2, 0.2, 0.2)); }
      if (h > 5) { koy(G.kutu, '#8fc7e6', T(px, y + h - 1.5, pz, 0, yuz[2], 0, 0.9, 0.8, 0.07)); koy(G.kutu, '#ffffff', T(px, y + h - 1.5, pz, 0, yuz[2], 0, 1.05, 0.95, 0.04)); }
    }
    let bacaUst = null;
    if (o.baca) {
      const [bx, bz] = o.baca, bh = o.teras ? 1.2 : (o.ch || Math.min(w, d) * 0.45) * 0.9;
      koy(G.kutu, '#c9b7a0', T(bx, y + h + bh / 2, bz, 0, 0, 0, 0.8, bh + 0.6, 0.8));
      bacaUst = { x: bx, y: y + h + bh + 0.3, z: bz };
      if (o.teras) kati(bx, bz, 0.8, 0.8, y + h, bacaUst.y);
      dumanEkle(bx, bacaUst.y, bz);
    }
    return { y, kx, kz, bacaUst, ust: y + h + (o.teras ? 0.2 : 0) };
  }
  function lamba(x, z) { const y = zem(x, z); koy(G.sil6, '#5b6670', T(x, y + 1.6, z, 0, 0, 0, 0.12, 3.2, 0.12)); koy(G.kure, '#fff3c4', T(x, y + 3.3, z, 0, 0, 0, 0.45, 0.45, 0.45)); katiDaire(x, z, 0.15, y, y + 3.3); }
  function sandik(x, y, z, w, h, d, renk = '#c98c4e', carp = true) { koy(G.kutu, renk, T(x, y + h / 2, z, 0, 0, 0, w, h, d)); koy(G.kutu, '#9c6a3a', T(x, y + h / 2, z, 0, 0, 0, w + 0.04, h * 0.18, d + 0.04)); if (carp) kati(x, z, w, d, y, y + h); }
  function varil(x, z, renk = '#3f7fbf') { const y = zem(x, z); koy(G.sil12, renk, T(x, y + 0.55, z, 0, 0, 0, 0.9, 1.1, 0.9)); koy(G.sil12, '#2b5a87', T(x, y + 0.75, z, 0, 0, 0, 0.94, 0.08, 0.94)); katiDaire(x, z, 0.45, y, y + 1.1); }
  function bank(x, z, ry = 0) { const y = zem(x, z); koy(G.kutu, '#b5835a', T(x, y + 0.5, z, 0, ry, 0, 1.8, 0.1, 0.5)); koy(G.kutu, '#b5835a', T(x - Math.sin(ry) * 0.25, y + 0.85, z - Math.cos(ry) * 0.25, 0.2, ry, 0, 1.8, 0.45, 0.08)); for (const s of [-0.75, 0.75]) koy(G.kutu, '#5b6670', T(x + Math.cos(ry) * s, y + 0.25, z - Math.sin(ry) * s, 0, ry, 0, 0.08, 0.5, 0.45)); }
  function tabela(x, z, metin, ry = 0) {
    const y = zem(x, z);
    for (const s of [-1, 1]) koy(G.kutu, '#8a5a36', T(x + Math.cos(ry) * s * 1.1, y + 1.1, z - Math.sin(ry) * s * 1.1, 0, ry, 0, 0.14, 2.2, 0.14));
    
    const tex = levhaDoku(metin), ters = tex.clone(); ters.wrapS = THREE.RepeatWrapping; ters.repeat.x = -1; ters.offset.x = 1; ters.needsUpdate = true;
    const geo = new THREE.PlaneGeometry(2.6, 0.65);
    const on = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: tex }));
    on.position.set(x, y + 1.85, z); on.rotation.y = ry; ekle(on);
    const arka = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: ters }));
    arka.position.copy(on.position); arka.rotation.y = ry + Math.PI; ekle(arka);
  }
  
  const DUMAN = [];
  function dumanEkle(x, y, z) { DUMAN.push({ x, y, z }); }

  kova('liman');
  const yL = 2.1;
  {
    
    koy(G.kutu, '#c99b68', T(-740, yL - 0.15, 461, 0, 0, 0, 4.2, 0.3, 40));
    
    for (let z = 446; z <= 480; z += 4) for (const s of [-1.9, 1.9]) koy(G.sil6, '#7a5434', T(-740 + s, yL - 2.6, z, 0, 0, 0, 0.32, 5, 0.32));
    kati(-740, 461, 4.2, 40, yL - 0.4, yL);
    
    {
      const cgx = -740, cgz = 443, cy = yL + 2.6;
      koy(G.sil8, '#8a6a45', T(cgx - 1.1, yL + 1.3, cgz, 0, 0, 0, 0.18, 2.6, 0.18)); koy(G.sil8, '#8a6a45', T(cgx + 1.1, yL + 1.3, cgz, 0, 0, 0, 0.18, 2.6, 0.18));
      koy(G.kutu, '#8a6a45', T(cgx, cy + 0.2, cgz, 0, 0, 0, 2.6, 0.18, 0.18));
      const can = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), mat('#f2c14e')); can.scale.set(1, 1.15, 1); can.position.set(cgx, cy - 0.5, cgz); ekle(can);
      DUNYA.can = { m: can, x: cgx, y: cy - 0.5, z: cgz, t0: -99 };
      ANIM.push({ x: cgx, z: cgz, r: 400, sv: 0, f: (dt, t) => { const k = t - DUNYA.can.t0; can.rotation.z = k < 4 ? Math.sin(k * 14) * Math.exp(-k * 1.1) * 0.35 : 0; can.rotation.x = 0; } });
    }

    for (let x = -804; x < -672; x += 2) { const yy = zem(x + 1, 444.5); koy(G.kutu, '#d8cfbf', T(x + 1, yy + 0.08 - 0.56, 444.5, 0, 0, 0, 2.0, 1.12, 3)); }
    
    const fx = -772, fz = 428, fy = zem(fx, fz), boy = 16;
    koy(G.sil8, '#d8d2c4', T(fx, fy + 0.25, fz, 0, 0, 0, 2.2, 0.5, 2.2));
    koy(new THREE.CylinderGeometry(0.09, 0.15, 1, 10), '#eef1f3', T(fx, fy + boy / 2, fz, 0, 0, 0, 1, boy, 1));
    koy(G.kure, '#f2c14e', T(fx, fy + boy + 0.18, fz, 0, 0, 0, 0.36, 0.36, 0.36));
    kati(fx, fz, 2.2, 2.2, fy, fy + 0.5);
    DUNYA.bayrakYer = { x: fx, y: fy + boy, z: fz };
    
    koy(G.kutu, '#e8b04a', T(-731, yL + 0.65, 421, 0, 0, 0, 0.6, 0.9, 0.5)); koy(G.sil6, '#5b6670', T(-731, yL + 0.1, 421, 0, 0, 0, 0.1, 0.4, 0.1)); kati(-731, 421, 0.6, 0.5, yL, yL + 1.1);
    tabela(-704, 400, 'LİMAN', 0.4);
    { 
      const tk = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.9), new THREE.MeshLambertMaterial({ map: mottoDoku(), side: THREE.DoubleSide }));
      tk.position.set(-704, zem(-704, 400) + 1.05, 400); tk.rotation.y = 0.4; ekle(tk);
    }
    for (const x of [-790, -755, -720, -690]) lamba(x, 440);
    varil(-760, 437); varil(-758.8, 437.6, '#e35d4f'); varil(-686, 410, '#21b89c');
    koy(G.halka, '#d9b77a', T(-725, yL + 0.15, 440, Math.PI / 2, 0, 0, 1.4, 1.4, 4));
    
    sandik(-700, yL, 438, 1.2, 0.9, 1.2); sandik(-701.3, yL, 438, 1.2, 0.9, 1.2, '#b57a42'); sandik(-700.6, yL + 0.9, 436.8, 1.2, 0.9, 1.2);
    sandik(-699.4, yL, 436.8, 1.2, 0.9, 1.2, '#b57a42'); sandik(-700.6, yL + 1.8, 436.8, 1.2, 0.9, 1.2, '#d49a5e');
    koy(G.sil8, '#3a4652', T(-700.6, yL + 2.95, 436.8, 0, 0, Math.PI / 2 - 0.3, 0.16, 0.6, 0.16));
    koy(G.sil6, '#3a4652', T(-700.6, yL + 2.75, 436.8, 0, 0, 0, 0.06, 0.4, 0.06));
    
    for (let i = 0; i < 6; i++) sandik(-788 + i * 1.3, yL, 404, 1.1, 0.5, 0.8, '#7fb7da');
    koy(G.kutu, '#6b8a99', T(-778, yL + 1.2, 401, 0, 0, 0, 6, 2.4, 0.1));
    
    ev({ x: -790, z: 405, w: 10, d: 7, h: 4.5, duvar: '#d4e7f3', cati: '#3f7fbf', kapiYon: 'g', kapiRenk: '#c2553c' });
    ev({ x: -705, z: 412, w: 8, d: 6, h: 3.6, duvar: '#fbe9b7', cati: '#e07a5f', kapiYon: 'g', cicek: 1 });
    bank(-748, 418, 0);   
  }
  
  kova('liman_dekor');
  {
    const rd = rng(7741);
    const KUTU = [[-796, -784, 400, 410], [-710, -700, 408, 416], [-733, -729, 419, 423], [-706, -702, 397, 403], [-703, -697, 434, 441],
      [-688, -684, 408, 412], [-762, -758, 435, 439], [-790, -783, 402, 406], [-685, -677, 357, 363], [-659, -652, 392, 398], [-752, -744, 416, 420], [-720, -716, 428, 432]];
    const bos = (x, z, pay) => {
      if (z > 436 && Math.abs(x + 740) < 3.5 + pay) return false;
      if (cizgiUzak(SOKAK, x, z).d < 4.5 + pay) return false;   
      for (const [a, b, c, d] of KUTU) if (x > a - pay && x < b + pay && z > c - pay && z < d + pay) return false;
      return zem(x, z) > 0.6 && zem(x, z) < 6;
    };
    const RENK_AG = ['#6fbf5a', '#5fae4f', '#78c45c', '#86c46a'];
    for (let i = 0, n = 0; i < 400 && n < 34; i++) {
      const x = -812 + rd() * 150, z = 360 + rd() * 78;
      if (!bos(x, z, 2.5)) continue;
      agacEkle(x, z, rd() < 0.4 ? 'cam' : 'yuvarlak', 0.85 + rd() * 0.5, RENK_AG[Math.floor(rd() * RENK_AG.length)]); n++;
    }
    const CICEK = ['#ff8fab', '#ffd166', '#c7a2ff', '#ffffff', '#ff9f1c', '#ef6f8a'];
    for (let i = 0, n = 0; i < 900 && n < 240; i++) {
      const x = -812 + rd() * 150, z = 360 + rd() * 78;
      if (!bos(x, z, 1.2)) continue;
      const y = zem(x, z); n++;
      koy(G.koni4, '#7cc45a', T(x, y + 0.16, z, 0, rd() * 6, 0, 0.42, 0.34, 0.42));
      if (rd() < 0.45) koy(G.kure, CICEK[Math.floor(rd() * CICEK.length)], T(x + (rd() - 0.5) * 0.5, y + 0.42, z + (rd() - 0.5) * 0.5, 0, 0, 0, 0.16, 0.16, 0.16));
    }
    
    for (let x = -772; x <= -700; x += 1.8) {
      const y = zem(x, 376);
      koy(G.kutu, '#f4f1ea', T(x, y + 0.45, 376, 0, 0, 0, 0.09, 0.9, 0.09));
      if (x + 1.8 <= -700) { koy(G.kutu, '#f4f1ea', T(x + 0.9, y + 0.62, 376, 0, 0, 0, 1.8, 0.07, 0.07)); koy(G.kutu, '#f4f1ea', T(x + 0.9, y + 0.32, 376, 0, 0, 0, 1.8, 0.07, 0.07)); }
    }
  }
  kati(-740, 452, 1.1, 1.1, yL, yL + 2.4);   
  DUNYA.oyuncuKonum = { x: 0, z: 0 };   
  
  const sunucuSn = () => (DUNYA.sunucuSn ? DUNYA.sunucuSn() : performance.now() / 1000);
  function rotaKur(g, noktalar, off, hizi = 1.3) {
    const k = g.userData.k, seg = [];
    g.userData.rota = noktalar;   
    let T = 0;
    for (let i = 0; i < noktalar.length; i++) {
      const a = noktalar[i], c = noktalar[(i + 1) % noktalar.length], L = Math.hypot(c.x - a.x, c.z - a.z);
      seg.push({ a, c, L, tb: T + a.b, t1: T + a.b + L / hizi });
      T += a.b + L / hizi;
    }
    const mx = noktalar.reduce((t, p) => t + p.x, 0) / noktalar.length, mz = noktalar.reduce((t, p) => t + p.z, 0) / noktalar.length;
    ANIM.push({ x: mx, z: mz, r: Infinity, sv: 0, f: (dt, tt) => {   
      const u = ((sunucuSn() + off) % T + T) % T;
      const s = seg.find(q => u < q.t1) || seg[seg.length - 1], a = s.a, c = s.c;
      const dx = c.x - a.x, dz = c.z - a.z;
      let x = a.x, z = a.z, yaw = (dx || dz) ? Math.atan2(dx, dz) : (a.yon || 0), yuruyor = false;
      if (u >= s.tb && s.L > 0) { const f = (u - s.tb) / (s.t1 - s.tb); x = lerp(a.x, c.x, f); z = lerp(a.z, c.z, f); yuruyor = true; }
      g.position.set(x, zem(x, z), z);
      const px = DUNYA.oyuncuKonum.x - x, pz = DUNYA.oyuncuKonum.z - z;
      if (!yuruyor && Math.hypot(px, pz) < 12) yaw = Math.atan2(px, pz);   
      g.rotation.y = yaw;
      k.anim(dt, yuruyor ? hizi / 5 : 0, true, tt, 0);
      if (yuruyor || !a.e) { k.bas.rotation.x *= 0.85; k.bas.rotation.y *= 0.85; return; }
      if (a.e === 'is') k.bas.rotation.x = 0.4 + Math.sin(tt * 0.8) * 0.04;                                   
      else if (a.e === 'bak') k.bas.rotation.y = Math.sin(tt * 0.5 + off) * 0.6;                              
      else if (a.e === 'sula') { k.bas.rotation.x = 0.2; k.P.kR.rotation.x = -1.0 + Math.sin(tt * 2.6) * 0.5; k.P.kL.rotation.x = -0.6; }   
    } });
    return T;
  }
  
  {
    const sakin = (o, x, z, yaw) => { const k = karakter(o); k.grup.position.set(x, zem(x, z), z); k.grup.rotation.y = yaw; k.grup.userData.k = k; ekle(k.grup); (DUNYA.sakinler = DUNYA.sakinler || []).push(k.grup); return k.grup; };
    const kutu = (g, renk, w, h, d, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(renk)); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; };
    const kure = (g, renk, r, x, y, z) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), mat(renk)); m.position.set(x, y, z); g.add(m); return m; };
    const cil = (g, renk, r, h, x, y, z, rx = 0, rz = 0) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 6), mat(renk)); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); g.add(m); return m; };
    
    { const bk = sokakNokta(30, 2.3); const g = sakin({ ten: '#e0a77a', sac: '#7a4b2a', ust: '#e35d4f', alt: '#3a4652', ayakkabi: '#5b3a24', sapka: 'posta', sapkaRenk: '#e8d9b5' }, bk.x, bk.z, Math.atan2(-bk.nx, -bk.nz));
      const olta = cil(g, '#8a6a3a', 0.025, 1.8, 0.45, 1.25, 0.35, 0.5, 0); cil(g, '#2f6fb5', 0.16, 0.36, 0.55, 0.12, 0.2, 0);
      ANIM.push({ x: bk.x, z: bk.z, r: 120, sv: 0, f: (dt, tt) => { olta.rotation.z = Math.sin(tt * 1.3) * 0.12; } });
      { const p18 = sokakNokta(18, 2.3); rotaKur(g, [{ x: bk.x, z: bk.z, b: 5, e: 'is' }, { x: p18.x, z: p18.z, b: 3, e: 'bak' }], 0); } }
    
    { const eg = sokakNokta(95, 2.3); const g = sakin({ ten: '#f1c6a0', sac: '#2b2b2b', ust: '#2f8f6f', alt: '#4a4a55', ayakkabi: '#333333', biyik: true }, eg.x, eg.z, Math.atan2(-eg.nx, -eg.nz));
      kutu(g, '#b5835a', 0.9, 0.18, 0.5, 0.0, 0.95, 0.55); kure(g, '#e35d4f', 0.09, -0.2, 1.1, 0.55); kure(g, '#f2c14e', 0.09, 0.05, 1.1, 0.6); kure(g, '#7cc45a', 0.09, 0.25, 1.1, 0.5); const eg2 = sokakNokta(101, 2.3); rotaKur(g, [{ x: eg.x, z: eg.z, b: 6, e: 'sula', yon: Math.atan2(-eg.nx, -eg.nz) }, { x: eg2.x, z: eg2.z, b: 5, e: 'bak' }], 0); }   
    
    { const g = sakin({ ten: '#f6d0b0', sac: '#3d2b1f', ust: '#9b7fe0', alt: '#33415c', ayakkabi: '#2b2b2b', sacStil: 'uzun' }, -646, 378, Math.PI / 2 + 0.3);
      kutu(g, '#c2553c', 0.28, 0.06, 0.2, 0.42, 1.0, 0.18); kutu(g, '#2f5f4f', 0.06, 0.9, 1.2, 1.25, 1.1, 0.0); rotaKur(g, [{ x: -560, z: 372, b: 6, e: 'bak' }, { x: -470, z: 392, b: 6, e: 'bak' }], 0); }
    
    { const g = sakin({ ten: '#d9a37a', sac: '#8a8a8a', ust: '#c99b3a', alt: '#5b4a3a', ayakkabi: '#333333', sapka: 'posta', sapkaRenk: '#6b8a3a' }, -549, 326, -Math.PI / 2);
      cil(g, '#3f7fbf', 0.14, 0.3, 0.42, 0.8, 0.12); kutu(g, '#3f7fbf', 0.08, 0.08, 0.08, 0.42, 0.95, 0.12); rotaKur(g, [{ x: -549, z: 326, b: 6, e: 'sula', yon: -Math.PI / 2 }, { x: -543, z: 322, b: 5, e: 'bak' }], 0); }   
    
    { const c1 = sakin({ ten: '#f6c9a0', sac: '#5a3a28', ust: '#f2a93b', alt: '#3f5a7a', ayakkabi: '#ffffff' }, -724, 384, 0.6);
      const c2 = sakin({ ten: '#e8b48a', sac: '#e5793a', ust: '#e35d4f', alt: '#2f6aa3', ayakkabi: '#ffffff' }, -720, 388, -0.9);
      
      const top = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), mat('#fff3c4')); ekle(top);
      const oyunYolu = [{ x: -726, z: 382, b: 0.6 }, { x: -698, z: 386, b: 0.6 }];   
      const T1 = rotaKur(c1, oyunYolu, 0, 2.2); rotaKur(c2, oyunYolu, T1 / 2, 2.2);
      ANIM.push({ x: -712, z: 388, r: 70, sv: 0, f: (dt, tt) => { const x = (c1.position.x + c2.position.x) / 2, z = (c1.position.z + c2.position.z) / 2; top.position.set(x, zem(x, z) + 0.35 + Math.abs(Math.sin(tt * 4.2)) * 0.7, z); } });
    }
  }
  
  {
    const tg = new THREE.Group(); ekle(tg);
    const tb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), mat('#f4efe6')); tb.scale.set(0.9, 0.8, 1.2); tb.position.y = 0.2; tg.add(tb);
    const th = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), mat('#f4efe6')); th.position.set(0, 0.38, 0.22); tg.add(th);
    for (const sx of [-0.05, 0.05]) { const ku = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.04), mat('#f4efe6')); ku.position.set(sx, 0.58, 0.2); ku.rotation.z = sx * 2; tg.add(ku); }
    const tk = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 4), mat('#ffffff')); tk.position.set(0, 0.2, -0.26); tg.add(tk);
    const tx0 = -700, tz0 = 372;
    const yol = { x: tx0, z: tz0, fx: tx0, fz: tz0, tx: tx0, tz: tz0, u: 1, hz: 0.4, bekle: 1.5 };
    ANIM.push({ x: tx0, z: tz0, r: 120, sv: 0, f: (dt) => {
      if (yol.u >= 1) {
        const dx = yol.x - DUNYA.oyuncuKonum.x, dz = yol.z - DUNYA.oyuncuKonum.z, dP = Math.hypot(dx, dz);
        if (dP < 4.5) { const l = dP || 1; yol.fx = yol.x; yol.fz = yol.z; yol.tx = yol.x + dx / l * 6; yol.tz = yol.z + dz / l * 6; yol.hz = 0.5; yol.u = 0; }
        else if ((yol.bekle -= dt) <= 0) { const a = Math.random() * 6.28, r = 1 + Math.random() * 2.5; yol.fx = yol.x; yol.fz = yol.z; yol.tx = tx0 + Math.cos(a) * r * 1.5; yol.tz = tz0 + Math.sin(a) * r; yol.hz = 0.45; yol.u = 0; yol.bekle = 2 + Math.random() * 4; }
      }
      if (yol.u < 1) {
        yol.u = Math.min(1, yol.u + dt / yol.hz);
        const e = yol.u, k = e * e * (3 - 2 * e);
        yol.x = yol.fx + (yol.tx - yol.fx) * k; yol.z = yol.fz + (yol.tz - yol.fz) * k;
        tg.rotation.y = Math.atan2(yol.tx - yol.fx, yol.tz - yol.fz);
        if (yol.u >= 1) { yol.x = yol.tx; yol.z = yol.tz; }
      }
      const hop = yol.u < 1 ? Math.abs(Math.sin(yol.u * Math.PI)) * (yol.hz < 0.5 ? 0.25 : 0.4) : 0;
      tg.position.set(yol.x, zem(yol.x, yol.z) + hop, yol.z);
    } });
  }
  
  function tekne(renk) {
    const g = new THREE.Group();
    const sh = new THREE.Shape(); sh.moveTo(-2.2, 0.35); sh.quadraticCurveTo(-1.6, -0.45, 0, -0.5); sh.lineTo(1.6, -0.5); sh.quadraticCurveTo(2.6, -0.3, 2.9, 0.5); sh.lineTo(-2.2, 0.5); sh.closePath();
    const gv = new THREE.ExtrudeGeometry(sh, { depth: 1.7, bevelEnabled: false, curveSegments: 4 }); gv.translate(0, 0, -0.85);
    const mk = (geo, c, x, y, z) => { const m = new THREE.Mesh(geo, mat(c)); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
    mk(gv, '#fbfaf5', 0, 0, 0); mk(new THREE.BoxGeometry(4.9, 0.14, 1.74), renk, 0.35, 0.2, 0);
    mk(new THREE.BoxGeometry(1.4, 0.8, 1.2), '#f3e6cf', -0.6, 0.9, 0); mk(new THREE.BoxGeometry(1.6, 0.1, 1.4), renk, -0.6, 1.35, 0);
    mk(new THREE.CylinderGeometry(0.05, 0.06, 3.4, 6), '#9a6534', 0.7, 2.1, 0);
    return g;
  }
  for (const [x, z, r, c] of [[-735, 462, Math.PI / 2, '#3f7fbf'], [-746, 470, -Math.PI / 2, '#e35d4f'], [-735, 486, Math.PI / 2, '#21b89c']]) {
    const t = tekne(c); t.position.set(x, 0, z); t.rotation.y = r; ekle(t);
    const f = R() * 6;
    ANIM.push({ x, z, r: 400, sv: 0, f: (dt, tt) => { t.position.y = Math.sin(tt * 1.1 + f) * 0.12; t.rotation.z = Math.sin(tt * 0.9 + f) * 0.04; } });
  }
  {
    const t = tekne('#e8b04a'); ekle(t);
    ANIM.push({ x: -700, z: 600, r: 3000, sv: 0, f: (dt, tt) => { const a = tt * 0.012; t.position.set(Math.cos(a) * 1150, Math.sin(tt) * 0.1, Math.sin(a) * 720); t.rotation.y = -a; } });
  }

  kova('koy');
  const EV = {};
  {
    EV.ev1 = ev({ x: -640, z: 355, w: 8, d: 7, h: 4, duvar: '#f8ead0', cati: '#e07a5f', kapiYon: 'g', kapiRenk: '#2f6fb5', cicek: 1, baca: [-642, 353] });
    EV.ev2 = ev({ x: -590, z: 295, w: 10, d: 8, h: 7, duvar: '#fad7bd', cati: '#e9d6b4', kapiYon: 'g', kapiRenk: '#c2553c', cicek: 1, teras: 1, baca: [-585.5, 292] });
    EV.ev3 = ev({ x: -530, z: 345, w: 8, d: 7, h: 4, duvar: '#e3f0d3', cati: '#c2553c', kapiYon: 'g', kapiRenk: '#2f8f6f', cicek: 1, baca: [-532, 343] });
    for (const [x, z, w, d, h, du, ca, ky] of [[-662, 320, 7, 6, 3.8, '#f7dde6', '#e07a5f', 'd'], [-615, 380, 8, 6, 4, '#d4e7f3', '#3f7fbf', 'g'], [-655, 395, 7, 6, 3.6, '#fbe9b7', '#c2553c', 'k'],
      [-545, 395, 7, 6, 4, '#f8ead0', '#e07a5f', 'g'], [-628, 275, 8, 7, 4.2, '#e3f0d3', '#e07a5f', 'd'], [-540, 270, 7, 6, 3.8, '#fad7bd', '#3f7fbf', 'b'], [-680, 360, 6, 6, 3.6, '#d4e7f3', '#c2553c', 'd']])
      ev({ x, z, w, d, h, duvar: du, cati: ca, kapiYon: ky, cicek: R() > 0.4, baca: R() > 0.5 ? [x + 1.5, z - 1] : null });
    
    const yt = EV.ev2.ust;
    koy(G.sil12, '#9fb6c6', T(-593, yt + 0.9, 293, 0, 0, 0, 1.6, 1.6, 1.6)); koy(G.sil12, '#7f97a9', T(-593, yt + 1.75, 293, 0, 0, 0, 1.7, 0.12, 1.7));
    koy(G.sil6, '#9fb6c6', T(-592, yt + 0.4, 294.2, Math.PI / 2, 0, 0, 0.12, 1.6, 0.12));
    kati(-593, 293, 1.6, 1.6, yt, yt + 1.8);
    for (let k = 0; k < 9; k++) koy(G.kutu, '#d9b77a', T(-584.85, EV.ev2.y + 0.5 + k * 0.78, 297, 0, 0, 0, 0.06, 0.06, 0.9));
    for (const s of [-0.45, 0.45]) koy(G.kutu, '#b5834a', T(-584.85, EV.ev2.y + 3.6, 297 + s, 0, 0, 0, 0.05, 7.2, 0.05));
    DUNYA.halat = { x: -584.2, z: 297, alt: EV.ev2.y, ust: yt, inX: -586.5, inZ: 297 };
    
    const bu = EV.ev2.bacaUst; koy(G.sil8, '#a07a4a', T(bu.x, bu.y + 0.12, bu.z, 0, 0, 0, 1.3, 0.25, 1.3));
    DUNYA.leylekYuva = bu;
    
    const yc = zem(-600, 340);
    koy(G.sil12, '#d8cfbf', T(-600, yc + 0.35, 340, 0, 0, 0, 2.6, 0.7, 2.6)); koy(G.sil8, '#c9bfae', T(-600, yc + 1.1, 340, 0, 0, 0, 0.5, 1.6, 0.5));
    koy(G.sil12, '#9ec7c2', T(-600, yc + 0.68, 340, 0, 0, 0, 2.2, 0.06, 2.2)); kati(-600, 340, 2.4, 2.4, yc, yc + 0.7);
    
    DUNYA.cicekler = [[-2.1, -1.2, '#ff8fab'], [-1.4, -2.0, '#ffd166'], [-2.4, 0.2, '#c7a2ff']].map(([dx, dz, renk]) => {
      const fy = zem(-600 + dx, 340 + dz); const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 0), mat(renk)); m.position.set(-600 + dx, fy + 0.4, 340 + dz); ekle(m); return { m, s0: 1 };
    });
    { const tm = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 10), mat('#ff6f91')); tm.position.set(-606.5, zem(-606.5, 352) + 0.45, 352); ekle(tm);
      DUNYA.top = { m: tm, x: -606.5, z: 352, hx: -606.5, hz: 352, vx: 0, vz: 0, r: 0.45 }; }
    
    const yd = zem(-560, 300);
    for (const [a, b] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) koy(G.sil6, '#8a96a3', T(-560 + a, yd + 3, 300 + b, 0, 0, 0, 0.25, 6, 0.25));
    koy(G.sil16, '#e9f1f7', T(-560, yd + 7.6, 300, 0, 0, 0, 4.4, 3.4, 4.4)); koy(G.koni12, '#3f7fbf', T(-560, yd + 9.8, 300, 0, 0, 0, 5, 1.2, 5));
    koy(G.kutu, '#ffffff', T(-560, yd + 7.6, 302.25, 0, 0, 0, 0.7, 2.6, 0.06)); koy(G.kutu, '#2f8fd0', T(-560, yd + 6.6, 302.3, 0, 0, 0, 0.5, 0.5, 0.06));
    kati(-560, 300, 3.6, 3.6, yd, yd + 6);
    
    for (let i = 0; i < 4; i++) { koy(G.kutu, '#9a6b45', T(-560 + i * 3, zem(-560, 330) + 0.15, 330, 0, 0, 0, 2.2, 0.3, 6)); for (let k = 0; k < 5; k++) koy(G.ikos, i % 2 ? '#ffb3c1' : '#ffd166', T(-560 + i * 3, zem(-560, 330) + 0.45, 327.6 + k * 1.2, 0, 0, 0, 0.45, 0.4, 0.45)); }
    
    const yg = zem(-615, 315);
    const golet = new THREE.Mesh(new THREE.CircleGeometry(8, 28).rotateX(-Math.PI / 2), suMat('#67c9d8', 0.9, false)); golet.position.set(-615, yg + 0.06, 315); ekle(golet);
    koy(G.sil16, '#8fb08a', T(-615, yg - 0.02, 315, 0, 0, 0, 17, 0.1, 17));
    DUNYA.golet = { x: -615, z: 315, r: 7.6, y: yg };
    for (const [x, z] of [[-622, 309], [-619.5, 311.5], [-617.3, 313.4], [-612.4, 317.6], [-610, 320.3]]) { koy(G.sil8, '#c9bfae', T(x, yg + 0.15, z, 0, R(), 0, 1.3, 0.3, 1.3)); kati(x, z, 1.1, 1.1, yg - 0.5, yg + 0.3); }
    koy(G.sil12, '#4fae5b', T(-615, yg + 0.2, 315, 0, 0, 0, 1.8, 0.08, 1.8)); kati(-615, 315, 1.5, 1.5, yg - 0.5, yg + 0.3);
    koy(G.ikos, '#ffb3c1', T(-614.6, yg + 0.4, 315.3, 0, 0, 0, 0.4, 0.3, 0.4));
    
    { const k = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), mat('#5fbf4a')); b.scale.set(1, 0.7, 1.2); k.add(b);
      for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 5), mat('#ffffff')); e.position.set(s * 0.08, 0.12, 0.08); k.add(e); }
      k.position.set(-615.3, yg + 0.42, 314.6); ekle(k);
      ANIM.push({ x: -615, z: 315, r: 60, sv: 0, f: (dt, t) => { const z = (t % 7) < 0.4 ? Math.sin((t % 7) / 0.4 * Math.PI) * 0.3 : 0; k.position.y = yg + 0.42 + z; } }); }
    
    const yw = zem(-505, 322);
    koy(new THREE.CylinderGeometry(2.6, 3.6, 10, 10), '#f4efe4', T(-505, yw + 5, 322));
    koy(G.koni12, '#c2553c', T(-505, yw + 11.2, 322, 0, 0, 0, 6, 2.6, 6));
    kati(-505, 322, 6, 6, yw, yw + 10);
    
    koy(G.kutu, '#b5835a', T(-505, yw + 3.4, 326.3, 0, 0, 0, 3.6, 0.2, 2.2)); kati(-505, 326.3, 3.6, 2.2, yw + 3.2, yw + 3.5);
    for (let k = 0; k < 7; k++) { koy(G.kutu, '#c99b68', T(-508.6 + 0, yw + 0.25 + k * 0.5, 333 - k * 0.9, 0, 0, 0, 1.4, 0.5, 0.9)); kati(-508.6, 333 - k * 0.9, 1.4, 0.9, yw, yw + 0.5 + k * 0.5); }
    koy(G.kutu, '#c99b68', T(-507.4, yw + 3.4, 327.3, 0, 0, 0, 1.4, 0.2, 2.4)); kati(-507.4, 327.3, 1.4, 2.4, yw + 3.2, yw + 3.5);
    
    koy(G.kutu, '#9c6a3a', T(-499.6, yw + 8.0, 323.1, 0, 0, 0, 1.8, 0.2, 2.0)); kati(-499.6, 323.1, 1.8, 2.0, yw + 7.8, yw + 8.1);
    DUNYA.raf = { x: -499.6, z: 322.8, y: yw + 8.1 };
    
    for (const s of [-1, 1]) koy(G.kutu, '#6b4527', T(-499.6 + s * 1.1, yw + 4.8, 325, 0, 0, 0, 0.18, 9.6, 0.18));
    koy(G.kutu, '#6b4527', T(-499.6, yw + 9.6, 325, 0, 0, 0, 2.4, 0.2, 0.2));
    koy(G.sil12, '#d9b77a', T(-499.6, yw + 9.4, 325, Math.PI / 2, 0, 0, 0.6, 0.15, 0.6));
    DUNYA.asansorYer = { x: -499.6, z: 325, alt: yw + 0.15, ust: yw + 8.1 };
    
    koy(G.kutu, '#8a5a36', T(-495.5, yw + 0.45, 328.5, 0, 0, 0, 1.2, 0.9, 0.6)); kati(-495.5, 328.5, 1.0, 0.5, yw, yw + 0.8);
    
    const kan = new THREE.Group(); kan.position.set(-505 - 1.3, yw + 9.2, 322 + 2.6); kan.rotation.y = -0.6;
    for (let i = 0; i < 4; i++) { const k = new THREE.Mesh(new THREE.BoxGeometry(0.5, 6.5, 0.08), mat('#fffaf0')); k.position.y = 3.3; const p = new THREE.Group(); p.rotation.z = i * Math.PI / 2; p.add(k); const ki = new THREE.Mesh(new THREE.BoxGeometry(0.12, 6.8, 0.12), mat('#8a5a36')); ki.position.y = 3.3; p.add(ki); kan.add(p); }
    const kanG = new THREE.Group(); kanG.add(kan); ekle(kanG);
    ANIM.push({ x: -505, z: 322, r: 1500, sv: 0, f: (dt) => { kan.rotation.z -= dt * 0.6; } });
    
    const yc2 = zem(-560, 385);
    koy(G.kutu, '#f6f1e6', T(-560, yc2 + 2.6, 385, 0, 0, 0, 8, 5.2, 8));
    koy(new THREE.CylinderGeometry(3.4, 3.8, 0.8, 12), '#f6f1e6', T(-560, yc2 + 5.6, 385));
    koy(G.yarim, '#9fb3c8', T(-560, yc2 + 6.0, 385, 0, 0, 0, 7, 6, 7));
    koy(G.sil8, '#f6f1e6', T(-554.8, yc2 + 7, 380, 0, 0, 0, 1.3, 14, 1.3));
    koy(G.sil8, '#e9e2d3', T(-554.8, yc2 + 11, 380, 0, 0, 0, 1.9, 0.3, 1.9));
    koy(G.koni12, '#9fb3c8', T(-554.8, yc2 + 15.4, 380, 0, 0, 0, 1.4, 2.8, 1.4));
    koy(G.sil8, '#a07a4a', T(-554.8, yc2 + 17.0, 380, 0, 0, 0, 1.5, 0.3, 1.5));
    koy(G.kutu, '#2f6f5f', T(-560, yc2 + 1.3, 389.05, 0, 0, 0, 1.6, 2.6, 0.08));
    kati(-560, 385, 8, 8, yc2, yc2 + 6); katiDaire(-554.8, 380, 0.7, yc2, yc2 + 14);
    
    for (const [yx, yz, ax] of [[-556, 383.2, 'x'], [-556, 386.8, 'x'], [-564, 383.2, 'x'], [-564, 386.8, 'x'], [-557.6, 389, 'z'], [-562.4, 389, 'z'], [-557.6, 381, 'z'], [-562.4, 381, 'z']]) {
      const ox = ax === 'x' ? 0.03 * Math.sign(yx + 560) : 0, oz = ax === 'z' ? 0.03 * Math.sign(yz - 385) : 0;   
      koy(G.kutu, '#fffaf0', T(yx + ox, yc2 + 2.9, yz + oz, 0, 0, 0, ax === 'x' ? 0.1 : 1.1, 2.0, ax === 'x' ? 1.1 : 0.1));
      koy(G.kutu, '#2f6f5f', T(yx + ox * 3, yc2 + 2.9, yz + oz * 3, 0, 0, 0, ax === 'x' ? 0.06 : 0.86, 1.72, ax === 'x' ? 0.86 : 0.06));
    }
    koy(G.kutu, '#fffaf0', T(-560, yc2 + 3.4, 389.5, 0, 0, 0, 3.0, 0.14, 0.9));
    DUNYA.leylekMinare = { x: -554.8, y: yc2 + 17.15, z: 380 };
    
    bank(-628, 364.8, Math.PI); bank(-596, 345, 0); lamba(-610, 350); lamba(-575, 360); lamba(-620, 300);
    tabela(-660, 372, 'KIYI KÖYÜ', 0.8);
    
    koy(G.kutu, '#d8cfbf', T(-524, zem(-524, 352.6) + 0.5, 352.6, 0, 0, 0, 5, 1.0, 0.6)); kati(-524, 352.6, 5, 0.6, zem(-524, 352.6), zem(-524, 352.6) + 1.0);
    
    { const k = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), mat('#f2a65a')); b.scale.set(1.6, 0.8, 0.9); k.add(b);
      const h = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), mat('#f2a65a')); h.position.set(0.35, 0.08, 0); k.add(h);
      for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 4), mat('#e08a3a')); e.position.set(0.38, 0.22, s * 0.07); k.add(e); }
      const kuy = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.45, 5), mat('#e08a3a')); kuy.position.set(-0.4, 0.1, 0); kuy.rotation.z = 1.1; k.add(kuy);
      k.position.set(-523.6, zem(-524, 352.6) + 1.15, 352.6); ekle(k);
      ANIM.push({ x: -524, z: 352, r: 80, sv: 0, f: (dt, t) => { kuy.rotation.x = Math.sin(t * 2) * 0.5; b.scale.y = 0.8 + Math.sin(t * 1.5) * 0.03; } }); }
  }

  kova('suevi');
  const SE = { x0: -500, x1: -440, z0: 345, z1: 375, y: zem(-470, 360), h: 3.2, ic: -476 };
  {
    const y = SE.y, h = SE.h, duvar = '#f2e6d0';
    const duvarKoy = (x, z, w, d) => { koy(G.kutu, duvar, T(x, y + h / 2, z, 0, 0, 0, w, h, d)); koy(G.kutu, '#cdb895', T(x, y + h + 0.1, z, 0, 0, 0, w + 0.1, 0.2, d + 0.1)); kati(x, z, w, d, y, y + h + 0.2); };
    duvarKoy((SE.x0 + SE.x1) / 2, SE.z0, SE.x1 - SE.x0, 0.5); duvarKoy((SE.x0 + SE.x1) / 2, SE.z1, SE.x1 - SE.x0, 0.5);
    duvarKoy(SE.x1, 360, 0.5, 30);
    duvarKoy(SE.x0, 351.4, 0.5, 12.8); duvarKoy(SE.x0, 368.6, 0.5, 12.8);           
    duvarKoy(SE.ic, 351.4, 0.5, 12.8); duvarKoy(SE.ic, 368.6, 0.5, 12.8);           
    koy(G.kutu, '#3f7fbf', T(SE.x0 - 0.3, y + h + 0.6, 360, 0, 0, 0, 0.2, 0.8, 5));     
    
    for (let x = SE.x0 + 4; x < SE.x1; x += 6) koy(G.kutu, '#b5835a', T(x, y + h + 0.35, 360, 0, 0, 0, 0.25, 0.25, 30));
    
    koy(G.kutu, '#7f97a9', T(-446, y + 0.8, 367, 0, 0, 0, 3, 1.6, 2.2)); koy(G.sil12, '#5b7a8c', T(-446, y + 1.9, 367, 0, 0, 0, 1.2, 0.8, 1.2));
    koy(G.sil8, '#9fb6c6', T(-458, y + 2.4, 374.4, 0, 0, Math.PI / 2, 0.25, 24, 0.25)); kati(-446, 367, 3, 2.2, y, y + 1.6);
    
    koy(G.kutu, '#e9edf0', T(-463, y + 1.6, 374.55, 0, 0, 0, 9, 2.4, 0.15));
    koy(G.kutu, '#3a4652', T(-452, y + 1.5, 374.5, 0, 0, 0, 2.6, 1.8, 0.2));
    
    koy(G.kutu, '#ffd23f', T(-443, y + 0.6, 348.2, 0, 0, 0, 1.0, 1.2, 0.5)); kati(-443, 348.2, 1.0, 0.5, y, y + 1.2);
    tabela(-504, 352, 'SU EVİ', Math.PI / 2);
    
    const flama = new THREE.Group(); flama.visible = false;
    const FR = ['#ff6f91', '#ffd23f', '#21b89c', '#4aa3ff', '#ff9f43'];
    const ucgen = new THREE.BufferGeometry(); ucgen.setAttribute('position', new THREE.Float32BufferAttribute([-0.28, 0, 0, 0.28, 0, 0, 0, -0.6, 0], 3)); ucgen.computeVertexNormals();
    const dizi = (a, b, n) => {
      for (let i = 0; i <= n; i++) {
        const f = i / n, sark = Math.sin(f * Math.PI) * 0.5;
        const x = lerp(a.x, b.x, f), yy = lerp(a.y, b.y, f) - sark, z = lerp(a.z, b.z, f);
        if (i < n) { const ip = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1, 4), mat('#7a5434')); const f2 = (i + 1) / n, x2 = lerp(a.x, b.x, f2), y2 = lerp(a.y, b.y, f2) - Math.sin(f2 * Math.PI) * 0.5, z2 = lerp(a.z, b.z, f2);
          ip.position.set((x + x2) / 2, (yy + y2) / 2, (z + z2) / 2); ip.lookAt(x2, y2, z2); ip.rotateX(Math.PI / 2); ip.scale.y = Math.hypot(x2 - x, y2 - yy, z2 - z); flama.add(ip); }
        if (i === 0 || i === n) continue;
        const m = new THREE.Mesh(ucgen, new THREE.MeshLambertMaterial({ color: FR[i % FR.length], side: THREE.DoubleSide }));
        m.position.set(x, yy, z); m.rotation.y = Math.atan2(b.x - a.x, b.z - a.z) - Math.PI / 2; flama.add(m);
      }
    };
    dizi({ x: SE.x0 - 0.4, y: y + h + 0.9, z: 356.5 }, { x: SE.x0 - 0.4, y: y + h + 0.9, z: 363.5 }, 7);   
    dizi({ x: -470, y: y + h - 0.2, z: 373.8 }, { x: -444, y: y + h - 0.2, z: 373.8 }, 13);              
    sahne.add(flama); DUNYA.flama = flama;
  }
  
  kova('sokak');
  {
    
    const uygun = (x, z, r) => {
      if (x < -728 && z > 405 && z < 445) return false;                 
      if (cizgiUzak(SOKAK, x, z).d < r + 2.0) return false;              
      for (const q of Object.values(NOKTA3)) if (Math.hypot(q.x - x, q.z - z) < r + 3) return false;
      for (const o of KATI) {
        if (o.daire) { if (Math.hypot(o.x - x, o.z - z) < o.r + r) return false; }
        else if (x + r > o.x0 && x - r < o.x1 && z + r > o.z0 && z - r < o.z1) return false;
      }
      return true;
    };
    const dondKati = (x, z, wv, wu, ry, y0, y1) => { const c = Math.abs(Math.cos(ry)), s = Math.abs(Math.sin(ry)); kati(x, z, c * wv + s * wu, s * wv + c * wu, y0, y1); };
    
    const TAS = ['#d8cfbf', '#cfc4ae', '#e3d9c6', '#c9bda6'];
    for (let m = 0, k = 0; m <= SOKAK_BOY; m += 1.1, k++) for (const v of [-0.9, 0, 0.9]) {
      const p = sokakNokta(m, v), y = zem(p.x, p.z);
      koy(G.kutu, TAS[(k + (v < 0 ? 0 : v > 0 ? 2 : 1)) % 4], T(p.x, y + 0.05, p.z, 0, p.ry, 0, 0.9, 0.1, 1.0));
    }
    
    const RENK_MEYVE = ['#e35d4f', '#f2a93b', '#7cc45a', '#c7a2ff', '#ffd166', '#ef6f8a'];
    function tezgah(m, yan, tip) {
      const p = sokakNokta(m, yan), y = zem(p.x, p.z);
      if (!uygun(p.x, p.z, 1.9)) return null;
      const ry = p.ry, f = -Math.sign(yan);
      const q = (u, v) => [p.x + p.tx * u + p.nx * v, p.z + p.tz * u + p.nz * v];
      const kutu = (u, v, h0, wu, wv, hg, renk) => { const [x, z] = q(u, v); koy(G.kutu, renk, T(x, y + h0 + hg / 2, z, 0, ry, 0, wv, hg, wu)); };
      const kure = (u, v, h, su, sv, sh, renk) => { const [x, z] = q(u, v); koy(G.kure, renk, T(x, y + h, z, 0, ry, 0, sv, sh, su)); };
      const direk = (u, v, hg, r, renk) => { const [x, z] = q(u, v); koy(G.sil8, renk, T(x, y + hg / 2, z, 0, 0, 0, r * 2, hg, r * 2)); };
      const tente = (t1, t2) => {       
        for (const u of [-1.3, 1.3]) for (const v of [-0.9, 0.9]) direk(u, v, 2.3, 0.06, '#8a5a36');
        const [x1, z1] = q(-0.72, 0), [x2, z2] = q(0.72, 0);
        koy(G.kutu, t1, T(x1, y + 2.36, z1, 0, ry, 0, 2.1, 0.08, 1.46));
        koy(G.kutu, t2, T(x2, y + 2.36, z2, 0, ry, 0, 2.1, 0.08, 1.46));
      };
      if (tip === 'balik') {
        kutu(0, 0, 0, 2.6, 1.0, 0.95, '#f4f7f9');
        kutu(0, 0, 0.95, 2.4, 0.9, 0.08, '#bfe6f5');
        const BALIK = ['#8fb7d6', '#c9d6df', '#f2c14e', '#9bb6c4', '#e8a07a'];
        for (let k = 0; k < 5; k++) kure(-0.9 + k * 0.45, 0.1 * f, 1.07, 0.3, 0.14, 0.1, BALIK[k]);
        tente('#2f6fb5', '#ffffff');
        dondKati(p.x, p.z, 1.0, 2.6, ry, y, y + 0.95);
      } else if (tip === 'firin') {
        kutu(0, 0, 0, 2.6, 1.6, 1.8, '#d08d5b');
        kure(0, 0, 1.8, 1.4, 1.2, 0.8, '#b5703f');
        direk(-0.7, 0.2, 3.2, 0.14, '#8a5a36');
        kutu(0, f * 1.2, 0.95, 1.2, 0.5, 0.1, '#b5835a');
        for (const u of [-0.4, 0, 0.4]) kure(u, f * 1.2, 1.1, 0.3, 0.26, 0.2, '#e8b04a');
        tente('#f2c14e', '#ffffff');
        dondKati(p.x, p.z, 1.6, 2.6, ry, y, y + 1.8);
      } else {                                                          
        kutu(0, 0, 0, 2.6, 0.9, 0.95, '#b5835a');
        kutu(0, f * 1.0, 0, 1.0, 0.5, 0.4, '#a9764c');
        for (let k = 0; k < 9; k++) kure(-1.0 + (k % 5) * 0.5, (k < 5 ? 0 : 0.25) * f, 1.05 + (k < 5 ? 0 : 0.15), 0.22, 0.22, 0.22, RENK_MEYVE[k % RENK_MEYVE.length]);
        tente('#f2c14e', '#ffffff');
        dondKati(p.x, p.z, 0.9, 2.6, ry, y, y + 0.95);
      }
      return p;
    }
    
    const fir = tezgah(62, -4.2, 'firin');
    tezgah(30, 4.2, 'balik');
    tezgah(95, 4.2, 'meyve');
    if (fir) {                                                          
      const sx = fir.x + fir.nx * 1.9, sz = fir.z + fir.nz * 1.9;
      const k = karakter({ ten: '#e7b98f', sac: '#6b4a2e', ust: '#ffffff', alt: '#2f5f8f', ayakkabi: '#333333', sapka: 'posta', sapkaRenk: '#ffffff', biyik: true });
      k.grup.position.set(sx, zem(sx, sz), sz); k.grup.rotation.y = Math.atan2(fir.nx, fir.nz); ekle(k.grup);
    }
    
    { const rd = rng(9127);
      for (let i = 0, n = 0; i < 1400 && n < 220; i++) {
        const m = rd() * SOKAK_BOY, yan = (rd() < 0.5 ? -1 : 1) * (2.9 + rd() * 6), p = sokakNokta(m, yan);
        if (!uygun(p.x, p.z, 0.3)) continue;
        const y = zem(p.x, p.z); n++;
        koy(G.koni4, '#7cc45a', T(p.x, y + 0.16, p.z, 0, rd() * 6, 0, 0.42, 0.34, 0.42));
        if (rd() < 0.5) koy(G.kure, RENK_MEYVE[Math.floor(rd() * RENK_MEYVE.length)], T(p.x + (rd() - 0.5) * 0.3, y + 0.42, p.z + (rd() - 0.5) * 0.3, 0, 0, 0, 0.16, 0.16, 0.16));
      } }
    
    for (let i = 0; i < 6; i++) { const m = 16 + i * 30, yan = i % 2 ? 2.9 : -2.9, p = sokakNokta(m, yan); if (uygun(p.x, p.z, 0.3)) lamba(p.x, p.z); }
    
    for (const [m, yan] of [[74, -3.2], [140, 3.2]]) { const p = sokakNokta(m, yan); if (uygun(p.x, p.z, 0.9)) bank(p.x, p.z, p.ry - Math.PI / 2); }
    
    for (let i = 0; i < 8; i++) {
      const m = 10 + i * 22, yan = i % 2 ? -2.5 : 2.5, p = sokakNokta(m, yan);
      if (!uygun(p.x, p.z, 0.5)) continue;
      const y = zem(p.x, p.z);
      koy(G.sil8, '#c2553c', T(p.x, y + 0.22, p.z, 0, 0, 0, 0.55, 0.44, 0.55));
      koy(G.kure, '#7cc45a', T(p.x, y + 0.5, p.z, 0, 0, 0, 0.6, 0.5, 0.6));
      koy(G.kure, RENK_MEYVE[i % RENK_MEYVE.length], T(p.x + 0.12, y + 0.72, p.z - 0.08, 0, 0, 0, 0.18, 0.18, 0.18));
      katiDaire(p.x, p.z, 0.3, y, y + 0.5);
    }
    
    for (const [m, yan] of [[42, -6.5], [88, 6.5], [120, -6.5], [160, 6.5]]) { const p = sokakNokta(m, yan); if (uygun(p.x, p.z, 1.5)) agacEkle(p.x, p.z, 'yuvarlak', 0.9, '#6fbf5a'); }
    
    for (const [m, yan, kapi, duvar, cati] of [[20, 9, 'k', '#fbe9b7', '#c2553c'], [60, -10, 'g', '#d4e7f3', '#3f7fbf'], [100, -9, 'g', '#f8ead0', '#e07a5f'],
      [130, 9, 'k', '#e3f0d3', '#2f8f6f'], [150, -8.5, 'g', '#fbe9b7', '#c2553c'], [172, 9, 'k', '#fad7bd', '#e07a5f']]) {
      const p = sokakNokta(m, yan); if (uygun(p.x, p.z, 4.2)) ev({ x: p.x, z: p.z, w: 6, d: 5, h: 3.6, duvar, cati, kapiYon: kapi, cicek: 1 });
    }
    
    { const p = sokakNokta(12, -3.2); if (uygun(p.x, p.z, 0.3)) tabela(p.x, p.z, 'ÇARŞI', p.ry); }
  }
  
  const kapiMat = mat('#2f6fb5'), kapiMat2 = mat('#c2553c');
  function kapiKur(x, z, renk) {
    
    const piv = new THREE.Group(); piv.position.set(x, SE.y, z - 2.2); ekle(piv);
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.3, SE.h, 4.4).translate(0, SE.h / 2, 2.2), renk); m.castShadow = true; m.receiveShadow = true; piv.add(m);
    const k = kati(x, z, 0.5, 4.4, SE.y, SE.y + SE.h, 'kapi'); return { m: piv, k, acik: 0 };
  }
  DUNYA.kapi = { kilit: kapiKur(SE.x0, 360, kapiMat), ikili: kapiKur(SE.ic, 360, kapiMat2) };
  
  function kolKur(x, z) {
    const g = new THREE.Group(); g.position.set(x, SE.y, z); ekle(g);
    const ayak = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.0, 0.4), mat('#5b6670')); ayak.position.y = 0.5; g.add(ayak);
    const kol = new THREE.Group(); kol.position.y = 1.0; g.add(kol);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 6), mat('#d64545')); c.position.y = 0.45; kol.add(c);
    const t = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), mat('#ffd23f')); t.position.y = 0.9; kol.add(t);
    kol.rotation.x = 0.6; katiDaire(x, z, 0.25, SE.y, SE.y + 1);
    return { g, kol };
  }
  DUNYA.kol = { kol: kolKur(NOKTA3.kol.x, NOKTA3.kol.z), kol_ic: kolKur(NOKTA3.kol_ic.x, NOKTA3.kol_ic.z), prob: null };
  
  { const g = new THREE.Group(); g.position.set(NOKTA3.prob.x, SE.y + 1.25, NOKTA3.prob.z - 1.4); ekle(g);
    const u = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.03, 0.5, 6), mat('#3a3a3a')); u.rotation.x = 0.5; g.add(u);
    DUNYA.kol.prob = { g, kol: g }; }
  
  DUNYA.salter = [];
  for (let i = 0; i < 3; i++) {
    const p = NOKTA3['sw' + (i + 1)];
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.2), mat('#4c3fa8')); b.position.set(p.x, SE.y + 1.3, 374.4); ekle(b);
    const isik = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshLambertMaterial({ color: '#5a6470', emissive: '#000000' })); isik.position.set(p.x, SE.y + 2.3, 374.35); ekle(isik);
    DUNYA.salter.push({ b, isik });
  }
  
  {
    const A = DUNYA.asansorYer;
    const m = new THREE.Group();
    const taban = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.2, 1.8), mat('#9c6a3a')); m.add(taban);
    for (const [a, b] of [[-0.85, 0], [0.85, 0], [0, -0.85], [0, 0.85]]) { const k = new THREE.Mesh(new THREE.BoxGeometry(a ? 0.1 : 1.8, 0.6, b ? 0.1 : 1.8), mat('#b57a42')); k.position.set(a, 0.35, b); m.add(k); }
    const ip = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 4), mat('#d9b77a')); m.add(ip);
    m.position.set(A.x, A.alt, A.z); ekle(m);
    const k = kati(A.x, A.z, 1.8, 1.8, A.alt - 0.2, A.alt, 'asansor');
    DUNYA.asansor = { m, k, ip, y: A.alt, alt: A.alt, ust: A.ust, x: A.x, z: A.z };
  }
  
  {
    const g = new THREE.Group();
    const m = new THREE.MeshLambertMaterial({ color: '#ffc93c', emissive: '#7a5a00', emissiveIntensity: 0.4 });
    const halka = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.05, 6, 14), m); g.add(halka);
    const sap = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.5, 0.05), m); sap.position.y = -0.38; g.add(sap);
    const dis = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 0.05), m); dis.position.set(0.08, -0.56, 0); g.add(dis);
    g.position.set(DUNYA.raf.x, DUNYA.raf.y + 0.7, DUNYA.raf.z); ekle(g);
    DUNYA.anahtar = g;
  }

  kova('fener');
  {
    const x = -700, z = -400, y = zem(x, z);
    koy(new THREE.CylinderGeometry(2.4, 3.4, 18, 12), '#f4efe4', T(x, y + 9, z));
    for (const h of [4, 9, 14]) koy(new THREE.CylinderGeometry(3.4 - h * 0.055, 3.4 - (h + 1.6) * 0.055, 1.6, 12), '#d8584a', T(x, y + h + 0.8, z));
    koy(G.sil12, '#9aa6b2', T(x, y + 19.2, z, 0, 0, 0, 4.4, 0.4, 4.4));
    koy(G.sil12, '#cfe3f2', T(x, y + 20.6, z, 0, 0, 0, 2.6, 2.4, 2.6));
    koy(G.koni12, '#d8584a', T(x, y + 22.8, z, 0, 0, 0, 3.4, 2.2, 3.4));
    koy(G.kutu, '#2f5fa8', T(x, y + 1.1, z + 3.0, 0, 0, 0, 1.4, 2.2, 0.2));
    kati(x, z, 5.6, 5.6, y, y + 19); bank(x + 8, z + 6, 2.4); bank(x - 7, z + 7, -2.4);
    const lamba = new THREE.Mesh(new THREE.SphereGeometry(0.8, 10, 8), new THREE.MeshLambertMaterial({ color: '#d7dde3', emissive: '#556070', emissiveIntensity: 0.15 }));
    lamba.position.set(x, y + 20.6, z); ekle(lamba);
    DUNYA.fenerLamba = lamba;
  }
  
  kova('degirmen');
  {
    const x = 455, z = -255, y = zem(x, z);
    ev({ x, z, w: 10, d: 8, h: 6, duvar: '#d8cfbf', cati: '#a8553c', kapiYon: 'g', kapiRenk: '#6b4527', baca: [x - 3, z - 2] });
    koy(new THREE.CylinderGeometry(2.4, 3, 20, 10), '#cfc5b4', T(x + 9, y + 10, z - 6));
    koy(G.koni12, '#a8553c', T(x + 9, y + 21.5, z - 6, 0, 0, 0, 6, 3.2, 6)); kati(x + 9, z - 6, 5, 5, y, y + 20);
    const cark = new THREE.Group(); cark.position.set(x + 6, y + 3, z + 7); cark.rotation.y = 0.7;
    const cm = mat('#7a5434');
    const h1 = new THREE.Mesh(new THREE.TorusGeometry(3, 0.18, 6, 20), cm), h2 = h1.clone(); h1.position.z = -0.6; h2.position.z = 0.6; cark.add(h1, h2);
    for (let i = 0; i < 12; i++) { const k = new THREE.Mesh(new THREE.BoxGeometry(0.15, 3, 1.3), cm); const p = new THREE.Group(); p.rotation.z = i * Math.PI / 6; k.position.y = 1.5; p.add(k); const kep = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.12, 1.3), mat('#9c6a3a')); kep.position.y = 3; p.add(kep); cark.add(p); }
    ekle(cark);
    ANIM.push({ x, z, r: 500, sv: 0, f: (dt) => { cark.rotation.z -= dt * 0.5; } });
    
    const bx = 300, bz = -180, by = zem(bx, bz);
    koy(G.kutu, '#b5835a', T(bx - 4, by + 1.6, bz + 5.5, 0, 0.6, 0.15, 7, 0.3, 2.6)); koy(G.kutu, '#b5835a', T(bx + 5, by + 1.2, bz - 5, 0, 0.6, -0.35, 6, 0.3, 2.6));
    for (let k = -2; k <= 2; k++) { const sx = bx + 8 + k * 2.2 * Math.cos(0.6 + 1.57), sz = bz + 4 + k * 2.2 * Math.sin(0.6 + 1.57); koy(G.sil8, '#c9bfae', T(sx, Math.max(zem(sx, sz), dereYuzey(cizgiUzak(DERE, sx, sz).s)) + 0.2, sz, 0, R(), 0, 1.4, 0.5, 1.4)); }
  }
  
  kova('atolye');
  {
    const x = 790, z = 60, y = zem(x, z);
    koy(G.kutu, '#c99b68', T(x, y + 4, z, 0, 0, 0, 22, 8, 14)); koy(prizma(15, 4, 23), '#7a5434', T(x, y + 8, z, 0, Math.PI / 2, 0));
    koy(G.kutu, '#6b4527', T(x, y + 2.6, z + 7.05, 0, 0, 0, 7, 5.2, 0.15)); kati(x, z, 22, 14, y, y + 9);
    for (const s of [-1, 1]) koy(G.kutu, '#8fc7e6', T(x + s * 7, y + 5, z + 7.06, 0, 0, 0, 3, 1.6, 0.06));
    koy(G.kutu, '#e8b04a', T(x - 16, y + 7, z - 4, 0, 0, 0, 0.6, 14, 0.6)); koy(G.kutu, '#e8b04a', T(x - 12, y + 13.6, z - 4, 0, 0, 0, 9, 0.5, 0.5));
    for (let i = 0; i < 5; i++) sandik(x + 12 + (i % 2) * 1.4, y, z + 10 + Math.floor(i / 2) * 1.4, 1.2, 1.0, 1.2);
    koy(G.kutu, '#b5835a', T(x - 6, y + 0.9, z + 11, 0, 0, 0, 4, 0.15, 1.6)); for (const s of [-1.8, 1.8]) koy(G.kutu, '#8a5a36', T(x - 6 + s, y + 0.45, z + 11, 0, 0, 0, 0.15, 0.9, 1.4));
  }
  
  kova('deneme');
  {
    const x0 = 590, x1 = 710, z0 = 335, z1 = 445, y = zem(650, 390);
    for (let x = x0; x <= x1; x += 4) for (const z of [z0, z1]) { if (z === z0 && Math.abs(x - 650) < 4) continue; koy(G.kutu, '#f4efe4', T(x, y + 0.6, z, 0, 0, 0, 0.15, 1.2, 0.15)); }
    for (let z = z0; z <= z1; z += 4) for (const x of [x0, x1]) koy(G.kutu, '#f4efe4', T(x, y + 0.6, z, 0, 0, 0, 0.15, 1.2, 0.15));
    for (const z of [z0, z1]) { koy(G.kutu, '#f4efe4', T(650, y + 0.9, z, 0, 0, 0, x1 - x0, 0.1, 0.1)); kati(650, z, x1 - x0, 0.3, y, y + 1.3); }
    for (const x of [x0, x1]) { koy(G.kutu, '#f4efe4', T(x, y + 0.9, 390, 0, 0, 0, 0.1, 0.1, z1 - z0)); kati(x, 390, 0.3, z1 - z0, y, y + 1.3); }
    koy(G.kutu, '#2f8f6f', T(650, y + 1.0, z0, 0, 0, 0, 6, 2.0, 0.2));
    for (const [a, b] of [[620, 380], [680, 400], [650, 420]]) { koy(G.sil8, '#9fb6c6', T(a, y + 1.5, b, 0, 0, 0, 3, 3, 3)); koy(G.sil6, '#5b6670', T(a + 3, y + 3, b, 0, 0, 0, 0.2, 6, 0.2)); }
    for (const [a, b] of [[605, 350], [695, 430]]) {
      koy(G.sil6, '#5b6670', T(a, y + 3, b, 0, 0, 0, 0.18, 6, 0.18));
      const g = new THREE.Group(); g.position.set(a, y + 6.2, b);
      for (let i = 0; i < 3; i++) { const k = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.2, 0.05), mat('#ffffff')); k.position.y = 1.1; const p = new THREE.Group(); p.rotation.z = i * Math.PI * 2 / 3; p.add(k); g.add(p); }
      ekle(g); ANIM.push({ x: a, z: b, r: 500, sv: 0, f: (dt) => { g.rotation.z -= dt * 2.2; } });
    }
  }
  
  kova('meydan');
  {
    const x = 40, z = 390, y = zem(x, z);
    koy(G.sil16, '#e8dfcf', T(x, y + 0.05, z, 0, 0, 0, 90, 0.1, 90));
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3, px = x + Math.cos(a) * 24, pz = z + Math.sin(a) * 24; koy(G.kutu, '#b5835a', T(px, y + 1.3, pz, 0, -a + Math.PI / 2, 0, 3, 2.2, 0.2)); koy(G.kutu, '#fffaf0', T(px, y + 1.4, pz, 0, -a + Math.PI / 2, 0, 2.6, 1.8, 0.24)); kati(px, pz, 2, 2, y, y + 2.4); }
    for (const i of [0, 3]) { 
      const a = i / 6 * Math.PI * 2 + 0.3, px = x + Math.cos(a) * 24, pz = z + Math.sin(a) * 24, th = -a + Math.PI / 2;
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshLambertMaterial({ map: mottoDoku(), side: THREE.DoubleSide }));
      pl.position.set(px + Math.sin(th) * 0.14, y + 1.4, pz + Math.cos(th) * 0.14); pl.rotation.y = th; ekle(pl);
    }
    koy(G.sil16, '#d8cfbf', T(x, y + 0.4, z, 0, 0, 0, 7, 0.8, 7)); koy(G.sil16, '#9ec7c2', T(x, y + 0.82, z, 0, 0, 0, 6.2, 0.06, 6.2)); koy(G.sil8, '#c9bfae', T(x, y + 1.6, z, 0, 0, 0, 0.8, 2.4, 0.8)); kati(x, z, 6.4, 6.4, y, y + 0.8);
    koy(G.kutu, '#f4efe4', T(x - 30, y + 7, z - 18, 0, 0, 0, 4, 14, 4)); koy(prizma(5, 3, 5), '#c2553c', T(x - 30, y + 14, z - 18)); kati(x - 30, z - 18, 4, 4, y, y + 14);
    koy(G.sil16, '#ffffff', T(x - 30, y + 11, z - 15.95, Math.PI / 2, 0, 0, 2.4, 0.1, 2.4)); koy(G.kutu, '#2b2112', T(x - 30, y + 11.4, z - 15.85, 0, 0, 0, 0.12, 0.9, 0.05));
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; bank(x + Math.cos(a) * 14, z + Math.sin(a) * 14, -a - Math.PI / 2); }
    const fx = x + 30, fz = z - 20, fy = zem(fx, fz), boy = 13;
    koy(G.sil8, '#d8d2c4', T(fx, fy + 0.25, fz, 0, 0, 0, 2, 0.5, 2)); koy(new THREE.CylinderGeometry(0.08, 0.13, 1, 10), '#eef1f3', T(fx, fy + boy / 2, fz, 0, 0, 0, 1, boy, 1));
    koy(G.kure, '#f2c14e', T(fx, fy + boy + 0.16, fz, 0, 0, 0, 0.3, 0.3, 0.3)); kati(fx, fz, 2, 2, fy, fy + 0.5);
    DUNYA.bayrakYer2 = { x: fx, y: fy + boy, z: fz };
  }

  kova('luna');
  const LUNA = { isiklar: [] };
  {
    const cx = 255, cz = 410, y = zem(cx, cz);
    koy(G.sil16, '#efe3c8', T(cx, y + 0.04, cz, 0, 0, 0, 170, 0.08, 170));
    
    for (const s of [-1, 1]) koy(G.sil8, '#ff6f91', T(cx - 75, y + 3, cz + s * 5, 0, 0, 0, 0.6, 6, 0.6));
    koy(new THREE.TorusGeometry(5, 0.35, 6, 20, Math.PI), '#ffd23f', T(cx - 75, y + 6, cz, 0, Math.PI / 2, 0));
    
    const dd = new THREE.Group(); dd.position.set(cx + 35, y + 18.5, cz + 25); ekle(dd);
    for (const s of [-1, 1]) { koy(G.kutu, '#e9edf0', T(cx + 35 - 6, y + 9.25, cz + 25 + s * 2.2, 0, 0, s * 0.0, 0.5, 18.5, 0.5, 0, 0, 0), T(0, 0, 0, 0, 0, 0.32)); koy(G.kutu, '#e9edf0', T(cx + 35 + 6, y + 9.25, cz + 25 + s * 2.2), T(0, 0, 0, 0, 0, -0.32), T(0, 0, 0, 0, 0, 0, 0.5, 18.5, 0.5)); }
    kati(cx + 35, cz + 25, 13, 5, y, y + 3);
    const ddRot = new THREE.Group(); dd.add(ddRot);
    const rm = mat('#ffffff');
    for (const zz of [-1.6, 1.6]) { const h = new THREE.Mesh(new THREE.TorusGeometry(15, 0.22, 6, 48), rm); h.position.z = zz; ddRot.add(h); }
    const kabinler = [];
    const KR = ['#ff6f91', '#ffd23f', '#3d9bff', '#21b89c', '#9b7bff', '#ff9a5a'];
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2;
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.16, 15, 0.16), rm); sp.position.set(Math.cos(a) * 7.5, Math.sin(a) * 7.5, 0); sp.rotation.z = a - Math.PI / 2; ddRot.add(sp);
      const kb = new THREE.Group(); kb.position.set(Math.cos(a) * 15, Math.sin(a) * 15, 0); ddRot.add(kb);
      const gv = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 0.8, 1.4, 8), mat(KR[i % 6])); gv.position.y = -1.3; kb.add(gv);
      const ct = new THREE.Mesh(new THREE.ConeGeometry(1.15, 0.6, 8), mat('#ffffff')); ct.position.y = -0.3; kb.add(ct);
      kabinler.push(kb);
    }
    const gobek = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 4, 12), mat('#ffd23f')); gobek.rotation.x = Math.PI / 2; ddRot.add(gobek);
    ANIM.push({ x: cx + 35, z: cz + 25, r: 3000, sv: 0, f: () => { ddRot.rotation.z = saniye() * HIZ.dolap; for (const k of kabinler) k.rotation.z = -ddRot.rotation.z; } });
    
    DUNYA.binme = { dolap: { n: 12, R: 15, hiz: HIZ.dolap, c: { x: cx + 35, y: y + 18.5, z: cz + 25 }, giris: { x: cx + 35, z: cz + 32 }, yuk: 0 },
      atli: { n: 8, R: 5, hiz: HIZ.atli, c: { x: cx - 25, y: y, z: cz - 25 }, giris: { x: cx - 25, z: cz + 8 }, yuk: 1.6 } };
    
    const ak = new THREE.Group(); ak.position.set(cx - 25, y, cz - 25); ekle(ak);
    const plat = new THREE.Group(); ak.add(plat);
    const tab = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 0.5, 24), mat('#fff3d6')); tab.position.y = 0.4; plat.add(tab);
    const dir = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 5, 12), mat('#ff6f91')); dir.position.y = 3; plat.add(dir);
    for (let i = 0; i < 12; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(7.6, 2.4, 3, 1, false, i / 12 * Math.PI * 2, Math.PI / 6), mat(i % 2 ? '#ffffff' : '#ff6f91')); t.position.y = 6.4; plat.add(t); }
    const atlar = [];
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2, g = new THREE.Group(); g.position.set(Math.cos(a) * 5, 1.6, Math.sin(a) * 5); g.rotation.y = -a; plat.add(g);
      const at = new THREE.Group(); g.add(at);
      const gv = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, 1.4), mat(KR[i % 6])); at.add(gv);
      const bs = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.7, 0.45), mat(KR[i % 6])); bs.position.set(0, 0.5, 0.75); bs.rotation.x = -0.4; at.add(bs);
      for (const [p, q] of [[-0.18, -0.5], [0.18, -0.5], [-0.18, 0.5], [0.18, 0.5]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.7, 0.1), mat('#ffffff')); b.position.set(p, -0.6, q); at.add(b); }
      const dk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 4.6, 5), mat('#ffd23f')); dk.position.y = 1.6; g.add(dk);
      atlar.push(at);
    }
    kati(cx - 25, cz - 25, 12, 12, y, y + 0.65);
    ANIM.push({ x: cx - 25, z: cz - 25, r: 900, sv: 0, f: (dt, t) => { plat.rotation.y = saniye() * HIZ.atli; atlar.forEach((a, i) => { a.position.y = Math.sin(t * 2.2 + i * 1.3) * 0.35; }); } });
    
    const zs = new THREE.Group(); zs.position.set(cx + 30, y, cz - 35); ekle(zs);
    const kule = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1, 10, 10), mat('#3d9bff')); kule.position.y = 5; zs.add(kule);
    const tepe = new THREE.Group(); tepe.position.y = 10; zs.add(tepe);
    const sem = new THREE.Mesh(new THREE.ConeGeometry(4.5, 1.6, 12), mat('#ffd23f')); tepe.add(sem);
    const kollar = [];
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, p = new THREE.Group(); p.position.set(Math.cos(a) * 4, -0.6, Math.sin(a) * 4); tepe.add(p);
      const zn = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 4.5, 4), mat('#d0d6dc')); zn.position.y = -2.25; p.add(zn);
      const kt = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.12, 0.6), mat(KR[i % 6])); kt.position.y = -4.5; p.add(kt); p.userData.a = a; kollar.push(p); }
    katiDaire(cx + 30, cz - 35, 1.1, y, y + 10);
    ANIM.push({ x: cx + 30, z: cz - 35, r: 900, sv: 0, f: (dt, t) => { const h = 0.7 + Math.sin(t * 0.25) * 0.3; tepe.rotation.y += dt * 1.1 * h; for (const p of kollar) { p.rotation.x = 0; p.rotation.z = 0; const e = 0.55 * h; p.rotation.set(Math.sin(p.userData.a) * e * 0, 0, 0); p.lookAt(p.parent.localToWorld(new V3(0, -0.6, 0))); p.rotation.set(0, 0, 0); p.rotation.order = 'YXZ'; p.rotation.y = -p.userData.a; p.rotation.z = e; } } });
    
    const direkler = [[cx - 70, cz - 40], [cx - 40, cz - 70], [cx, cz - 76], [cx + 40, cz - 66], [cx + 70, cz - 30], [cx + 72, cz + 20], [cx + 50, cz + 62], [cx, cz + 72], [cx - 45, cz + 60], [cx - 72, cz + 25]];
    const ip = [];
    for (const [a, b] of direkler) { koy(G.sil6, '#5b6670', T(a, zem(a, b) + 3, b, 0, 0, 0, 0.2, 6, 0.2)); }
    for (let i = 0; i < direkler.length; i++) { const [a, b] = direkler[i], [c, d] = direkler[(i + 1) % direkler.length]; for (let k = 1; k < 12; k++) { const f = k / 12; ip.push([lerp(a, c, f), y + 5.8 - Math.sin(f * Math.PI) * 1.2, lerp(b, d, f)]); } }
    const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.22, 6, 5), new THREE.MeshBasicMaterial({ color: '#ffffff' }), ip.length);
    const m4 = new THREE.Matrix4(); ip.forEach((p, i) => { m4.makeTranslation(p[0], p[1], p[2]); im.setMatrixAt(i, m4); im.setColorAt(i, new THREE.Color(KR[i % 6])); });
    ekle(im); LUNA.isiklar = im;
    const tc = new THREE.Color();
    ANIM.push({ x: cx, z: cz, r: 700, sv: 1, f: (dt, t) => { const k = Math.floor(t * 3); for (let i = 0; i < ip.length; i++) { tc.set(KR[(i + k) % 6]); im.setColorAt(i, tc); } im.instanceColor.needsUpdate = true; } });
    
    ev({ x: cx - 55, z: cz + 20, w: 5, d: 4, h: 3, duvar: '#ffe9a0', cati: '#ff6f91', kapiYon: 'd' });
    ev({ x: cx - 50, z: cz - 15, w: 4, d: 4, h: 2.8, duvar: '#d4f0ff', cati: '#3d9bff', kapiYon: 'd' });
    for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(G.kure, mat(KR[i])); b.scale.set(0.7, 0.85, 0.7); const bx = cx - 40 + (i % 3) * 0.5, bz = cz + (i > 2 ? 0.5 : 0); b.position.set(bx, y + 3.2 + (i % 3) * 0.3, bz); ekle(b); ANIM.push({ x: bx, z: bz, r: 200, sv: 0, f: (dt, t) => { b.position.y = y + 3.2 + (i % 3) * 0.3 + Math.sin(t * 1.5 + i) * 0.12; } }); }
    koy(G.kutu, '#ffffff', T(cx - 40.3, y + 0.6, cz + 0.2, 0, 0, 0, 1.6, 1.2, 1)); koy(G.sil6, '#5b6670', T(cx - 40.3, y + 2, cz + 0.2, 0, 0, 0, 0.05, 2.8, 0.05)); kati(cx - 40.3, cz + 0.2, 1.6, 1, y, y + 1.2);
    
    const ZIYARETCI = [
      [cx - 14, cz + 12, 0.6, 1, { ten: '#c98f63', sac: '#2b1d14', ust: '#ff6f91', alt: '#2f4a6b', sapka: 'yok', sacStil: 'topuz' }],
      [cx - 10, cz + 15, -0.4, 0.7, { ten: '#f1c7a5', sac: '#c9a34a', ust: '#3d9bff', alt: '#333b4a', sapka: 'bere', sapkaRenk: '#ffd23f' }],
      [cx + 6, cz - 8, 2.2, 1, { ten: '#8d5a3b', sac: '#1d1d1d', ust: '#ffffff', alt: '#1f3b57', sapka: 'kasket', sapkaRenk: '#21b89c' }],
      [cx + 18, cz + 26, -1.2, 1, { ten: '#e0ac80', sac: '#5a3a22', ust: '#ffd23f', alt: '#6b4f3a', sapka: 'gezgin', sapkaRenk: '#c2553c' }]
    ];
    for (const [px, pz, yaw, olcek, k] of ZIYARETCI) {
      const g = karakter(k).grup; g.position.set(px, zem(px, pz), pz); g.scale.setScalar(olcek); g.rotation.y = yaw; ekle(g); ZIY_G.push(g);
      ANIM.push({ x: px, z: pz, r: 140, sv: 0, f: (dt, t) => { g.rotation.y = yaw + Math.sin(t * 0.6 + px) * 0.25; } });
    }
  }

  {
    const r = rng(77);
    const AR = ['#5fae4f', '#6fbf5a', '#4f9e48', '#7cc65e', '#8fce62'];
    for (let z = -590; z < 590; z += 7) for (let x = -990; x < 990; x += 7) {
      const px = x + (r() - 0.5) * 6, pz = z + (r() - 0.5) * 6;
      const h = zem(px, pz); if (h < 3.2 || egim(px, pz) > 0.9) continue;
      if (golde(px, pz) || Math.hypot(px - GOL.x, pz - GOL.z) < GOL.r + 22) continue;
      if (cizgiUzak(DERE, px, pz).d < 9) continue;
      const o = ormanYogun(px, pz);
      const p = o > 0.35 ? 0.55 : o > 0.15 ? 0.08 : 0.018;
      if (r() > p) continue;
      if (yasak(px, pz, 1.0) || yolUzak(px, pz) < 5) continue;
      const tur = o > 0.35 ? (r() < 0.6 ? 'cam' : 'yuvarlak') : (r() < 0.25 ? 'kavak' : 'yuvarlak');
      agacEkle(px, pz, tur, 0.8 + r() * 0.6, AR[Math.floor(r() * AR.length)]);
    }

    const limanMeyve = sokakNokta(95, 8.6);
    const MEYVE_AGAC = [[-650, 340], [-610, 395], [-575, 285], [-520, 320], [-545, 365], [-680, 330], [-600, 260], [10, 350], [70, 430], [-5, 430], [80, 350], [430, -235], [480, -280],
      [-603, 326], [-507, 350], [285, -170], [limanMeyve.x, limanMeyve.z]];
    DUNYA.meyveAgac = [];
    for (const [x, z] of MEYVE_AGAC) { agacEkle(x, z, 'yuvarlak', 1.1, '#78c45c'); DUNYA.meyveAgac.push({ x, z, y: zem(x, z), s: 1.1 }); }
    {
      const MR = ['#ff5a4e', '#ffa630', '#ffd23f', '#ff7aa8', '#c86bff'], N = 7, rf = rng(912);
      const mm = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.26, 1), new THREE.MeshLambertMaterial({ flatShading: true }), DUNYA.meyveAgac.length * N);
      const m4 = new THREE.Matrix4(), c = new THREE.Color(); let i = 0;
      for (const a of DUNYA.meyveAgac) for (let k = 0; k < N; k++) {
        const t = (k / N) * Math.PI * 2 + rf() * 0.6, e = -0.15 + rf() * 0.75, d = 1.78 * a.s;   
        m4.makeTranslation(a.x + Math.cos(t) * Math.cos(e) * d, a.y + 3.4 * a.s + Math.sin(e) * d, a.z + Math.sin(t) * Math.cos(e) * d);
        mm.setMatrixAt(i, m4); mm.setColorAt(i, c.set(MR[(k + Math.floor(a.x)) % MR.length])); i++;
      }
      mm.castShadow = false; ekle(mm); DUNYA.meyveMesh = mm;
    }
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new V3(), p = new V3(), c = new THREE.Color();
    for (const d of AGAC_DOSEME.values()) {
      d.mesh = [];
      const gr = { cam: [], yuvarlak: [], kavak: [] };
      for (const a of d.liste) gr[a.tur].push(a);
      const gov = new THREE.InstancedMesh(agacGeo.govde, govdeMat, d.liste.length);
      d.liste.forEach((a, i) => { m4.compose(p.set(a.x, a.y - 0.2, a.z), q.identity(), s.set(a.s, a.s * (a.tur === 'cam' ? 2.0 : 2.4), a.s)); gov.setMatrixAt(i, m4); });
      gov.castShadow = true; gov.receiveShadow = true; ekle(gov); d.gov = gov;
      for (const t in gr) {
        if (!gr[t].length) continue;
        const im = new THREE.InstancedMesh(agacGeo[t], agacMat, gr[t].length);
        gr[t].forEach((a, i) => { m4.compose(p.set(a.x, a.y, a.z), q.setFromAxisAngle(new V3(0, 1, 0), a.x * 13.1), s.set(a.s, a.s, a.s)); im.setMatrixAt(i, m4); im.setColorAt(i, c.set(a.renk)); });
        im.castShadow = true; ekle(im); d.mesh.push(im);
      }
    }
    DUNYA.agacSay = [...AGAC_DOSEME.values()].reduce((a, d) => a + d.liste.length, 0);
  }
  DUNYA.agacGuncelle = (kx, kz, sv) => {
    const uzak = sv === 0 ? 420 : sv === 1 ? 800 : 1400, govdeUzak = sv === 0 ? 160 : 320;
    for (const d of AGAC_DOSEME.values()) {
      const u = Math.max(0, Math.hypot(kx - d.cx, kz - d.cz) - 283);
      const gor = u < uzak; for (const m of d.mesh) m.visible = gor; d.gov.visible = u < govdeUzak;
      for (const m of d.mesh) m.castShadow = u < 120;
    }
  };

  const OT = { n: 5000, im: null, cicek: null, merkez: new V3(1e9, 0, 1e9) };
  {
    OT.im = new THREE.InstancedMesh(new THREE.ConeGeometry(0.07, 0.45, 3).translate(0, 0.2, 0), new THREE.MeshLambertMaterial({ color: '#7cc65e', flatShading: true }), OT.n);
    OT.cicek = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.1, 0), new THREE.MeshLambertMaterial({ flatShading: true }), 900);
    OT.im.frustumCulled = false; OT.cicek.frustumCulled = false; ekle(OT.im); ekle(OT.cicek);
    const KR = ['#ff8fa3', '#ffd166', '#ffffff', '#c3a6ff', '#f78c6b'].map(c => new THREE.Color(c));
    for (let i = 0; i < 900; i++) OT.cicek.setColorAt(i, KR[i % 5]);
  }
  DUNYA.otGuncelle = (px, pz, sv) => {
    OT.im.visible = OT.cicek.visible = sv > 0;
    if (sv === 0 || Math.hypot(px - OT.merkez.x, pz - OT.merkez.z) < 25) return;
    OT.merkez.set(px, 0, pz);
    const r = rng(Math.floor(px / 10) * 7919 + Math.floor(pz / 10)), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new V3(), p = new V3();
    let n = 0, c = 0;
    for (let k = 0; k < OT.n * 1.6 && (n < OT.n || c < 900); k++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 70, x = px + Math.cos(a) * d, z = pz + Math.sin(a) * d, h = zem(x, z);
      if (h < 3 || egim(x, z) > 0.8 || golde(x, z) || yolUzak(x, z) < 2.2) continue;
      m4.compose(p.set(x, h - 0.05, z), q.setFromAxisAngle(new V3(0, 1, 0), r() * 6), s.set(1, 0.6 + r() * 0.9, 1));
      if (n < OT.n) OT.im.setMatrixAt(n++, m4);
      if (c < 900 && r() < 0.18) { m4.compose(p.set(x + 0.1, h + 0.28, z), q, s.set(1, 1, 1)); OT.cicek.setMatrixAt(c++, m4); }
    }
    OT.im.count = n; OT.cicek.count = c; OT.im.instanceMatrix.needsUpdate = true; OT.cicek.instanceMatrix.needsUpdate = true;
  };

  const CANLI = {};
  
  // ---- Siyah ejderhalar (havada, 5 tane) ve limanda yüzen orkalar (kullanıcı isteği 12-13) ----
  // Hareket yalnız saniye t'ye bağlı (herkes aynı yerde görür). Ejderhalar dost bakışlı, ateş püskürtmez.
  function ejderha(olcek) {
    const g = new THREE.Group();
    const M = (c, e) => new THREE.MeshLambertMaterial({ color: c, emissive: e || '#000000', emissiveIntensity: e ? 0.7 : 0, flatShading: true, side: THREE.DoubleSide });
    const SIYAH = M('#14151b'), KOYU = M('#23242d'), ZAR = M('#2e2f3b'), GOZ = M('#ffb62e', '#ffb62e'), BOYNUZ = M('#d8cfbd');
    const P = (geo, m, x, y, z, ust) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); (ust || g).add(o); return o; };
    P(new THREE.SphereGeometry(0.9, 10, 8), SIYAH, 0, 0, 0).scale.set(0.85, 0.8, 1.9);
    P(new THREE.SphereGeometry(0.7, 8, 6), ZAR, 0, -0.38, 0.1).scale.set(0.8, 0.5, 1.7);
    for (let i = 0; i < 5; i++) P(new THREE.ConeGeometry(0.12, 0.34, 4), KOYU, 0, 0.74 - i * 0.04, 1.1 - i * 0.55);
    const boyun = new THREE.Group(); boyun.position.set(0, 0.2, 1.5); boyun.rotation.x = -0.4; g.add(boyun);
    P(new THREE.CylinderGeometry(0.27, 0.42, 1.2, 7).rotateX(Math.PI / 2).translate(0, 0, 0.5), SIYAH, 0, 0, 0, boyun);
    const bas = new THREE.Group(); bas.position.set(0, 0.04, 1.15); bas.rotation.x = 0.4; boyun.add(bas);
    P(new THREE.SphereGeometry(0.4, 9, 7), SIYAH, 0, 0, 0.1, bas).scale.set(0.95, 0.8, 1.25);
    P(new THREE.SphereGeometry(0.22, 7, 6), ZAR, 0, -0.1, 0.62, bas).scale.set(1, 0.7, 1.3);
    for (const s of [-1, 1]) {
      P(new THREE.SphereGeometry(0.075, 6, 5), GOZ, s * 0.25, 0.1, 0.32, bas);
      const bz = P(new THREE.ConeGeometry(0.09, 0.55, 5), BOYNUZ, s * 0.2, 0.38, -0.1, bas); bz.rotation.x = -0.85; bz.rotation.z = -s * 0.25;
    }
    const kuyruk = []; let ust = g, z0 = -1.7, r0 = 0.5;
    for (let i = 0; i < 7; i++) {
      const sg = new THREE.Group(); sg.position.set(0, i ? 0 : -0.05, z0); ust.add(sg);
      const L = 0.85, r1 = Math.max(0.05, r0 * 0.72);
      P(new THREE.CylinderGeometry(r1, r0, L, 6).rotateX(-Math.PI / 2).translate(0, 0, -L / 2), SIYAH, 0, 0, 0, sg);
      if (i === 6) P(new THREE.ConeGeometry(0.34, 0.8, 4), KOYU, 0, 0, -L - 0.3, sg).rotation.x = -Math.PI / 2;
      kuyruk.push(sg); ust = sg; z0 = -L; r0 = r1;
    }
    const kanatlar = [];
    for (const s of [-1, 1]) {
      const omuz = new THREE.Group(); omuz.position.set(s * 0.5, 0.45, 0.3); omuz.scale.x = s; g.add(omuz);
      P(new THREE.CylinderGeometry(0.09, 0.11, 3.0, 5).rotateZ(-Math.PI / 2).translate(1.5, 0.05, 0), SIYAH, 0, 0, 0, omuz);
      const ic = new THREE.BufferGeometry();
      ic.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.6, 0, 0, -1.2, 3.0, 0.2, 0.1, 2.3, 0.1, -1.5], 3)); ic.setIndex([0, 2, 1, 1, 2, 3]); ic.computeVertexNormals();
      P(ic, ZAR, 0, 0, 0, omuz);
      const dirsek = new THREE.Group(); dirsek.position.set(3.0, 0.2, 0.1); omuz.add(dirsek);
      P(new THREE.CylinderGeometry(0.06, 0.09, 3.6, 5).rotateZ(-Math.PI / 2).translate(1.8, -0.1, -0.2), SIYAH, 0, 0, 0, dirsek);
      const dis = new THREE.BufferGeometry();
      dis.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, -1.3, 3.7, -0.35, -0.5, 2.4, -0.2, -1.6, 1.2, -0.1, -1.4], 3)); dis.setIndex([0, 2, 1, 1, 2, 4, 2, 3, 4]); dis.computeVertexNormals();
      P(dis, ZAR, 0, 0, 0, dirsek);
      kanatlar.push({ omuz, dirsek });
    }
    g.scale.setScalar(olcek); g.userData = { kuyruk, kanatlar, boyun, bas };
    return g;
  }
  {
    const EJD = [[0, -20, 190, 70, 1.9], [-600, 330, 110, 48, 1.5], [600, -300, 230, 80, 2.0], [250, 400, 140, 56, 1.6], [-760, 440, 85, 38, 1.4]];
    EJD.forEach(([cx, cz, rr, hh, ol], i) => {
      const d = ejderha(ol); sahne.add(d); /* uzak-gizleme listesine EKLENMEZ: konumu animasyonla değişir */ const f = i * 1.7 + R() * 2, hz = (0.05 + R() * 0.03) * (i % 2 ? -1 : 1), U = d.userData;
      ANIM.push({ x: cx, z: cz, r: 2600, sv: 0, f: (dt, t) => {
        const a = t * hz + f, x = cx + Math.cos(a) * rr, z = cz + Math.sin(a) * rr, w = t * 2.0 + f;
        d.position.set(x, Math.max(zem(x, z) + 28, hh) + Math.sin(t * 0.5 + f) * 3 + Math.sin(w) * 0.35 * ol, z);
        d.rotation.y = hz > 0 ? -a : Math.PI - a; d.rotation.z = (hz > 0 ? 1 : -1) * 0.22; d.rotation.x = -Math.cos(w) * 0.05;
        for (const k of U.kanatlar) { k.omuz.rotation.z = Math.sin(w) * 0.55; k.dirsek.rotation.z = Math.sin(w - 0.9) * 0.5; }
        U.kuyruk.forEach((sg, j) => { sg.rotation.y = Math.sin(t * 2.2 - j * 0.7 + f) * 0.22; sg.rotation.x = Math.sin(t * 1.4 - j * 0.5 + f) * 0.08; });
        U.boyun.rotation.x = -0.4 + Math.sin(w - 0.5) * 0.06;
      } });
    });
  }

  function orka(olcek) {
    const g = new THREE.Group();
    const M = (c) => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
    const SIYAH = M('#12161d'), BEYAZ = M('#f4f6f8'), GRI = M('#8c97a3');
    const P = (geo, m, x, y, z, ust) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); (ust || g).add(o); return o; };
    P(new THREE.SphereGeometry(1, 12, 9), SIYAH, 0, 0, 0).scale.set(0.75, 0.7, 2.6);
    P(new THREE.SphereGeometry(1, 10, 7), BEYAZ, 0, -0.34, 0.15).scale.set(0.62, 0.45, 2.15);
    P(new THREE.SphereGeometry(0.2, 8, 6), GRI, 0, 0.62, -0.3).scale.set(1.6, 0.4, 1.8);
    for (const s of [-1, 1]) {
      P(new THREE.SphereGeometry(0.2, 8, 6), BEYAZ, s * 0.6, 0.18, 1.35).scale.set(0.5, 0.55, 1.5);
      P(new THREE.SphereGeometry(0.045, 6, 5), SIYAH, s * 0.67, 0.18, 1.55);
      const y = P(new THREE.ConeGeometry(0.24, 1.0, 4), SIYAH, s * 0.62, -0.38, 0.9); y.scale.set(1, 1, 0.3); y.rotation.z = s * 1.15; y.rotation.x = 0.4;
    }
    const sirt = P(new THREE.ConeGeometry(0.3, 1.35, 5), SIYAH, 0, 1.0, 0.15); sirt.rotation.x = -0.28;
    const kuyruk = new THREE.Group(); kuyruk.position.set(0, 0, -2.3); g.add(kuyruk);
    P(new THREE.CylinderGeometry(0.1, 0.4, 1.2, 7).rotateX(-Math.PI / 2).translate(0, 0, -0.6), SIYAH, 0, 0, 0, kuyruk);
    for (const s of [-1, 1]) { const f = P(new THREE.BoxGeometry(0.95, 0.07, 0.5), SIYAH, s * 0.5, 0, -1.25, kuyruk); f.rotation.y = s * 0.4; }
    g.scale.setScalar(olcek); g.userData = { kuyruk };
    return g;
  }
  {
    // Liman koyunun derin suyu (iskeleler/tekneler kuzeyde, z<490): iki sürü
    const SURULER = [[-775, 545, 48, 3, 1.15], [-700, 565, 62, 3, 1.0], [-800, 580, 30, 2, 0.8]];
    SURULER.forEach(([cx, cz, rr, n, ol], si) => {
      for (let i = 0; i < n; i++) {
        const o = orka(ol * (i === n - 1 && n > 2 ? 0.6 : 1)); sahne.add(o); const U = o.userData;
        const f = si * 2.1 + i * (6.28 / n) + R() * 0.4, hz = (0.075 + R() * 0.02) * (si % 2 ? -1 : 1), r1 = rr * (0.85 + i * 0.12), per = 15 + R() * 6, ofs = R() * per;
        ANIM.push({ x: cx, z: cz, r: 500, sv: 0, f: (dt, t) => {
          const a = t * hz + f, x = cx + Math.cos(a) * r1, z = cz + Math.sin(a) * r1, p = t * 0.85 + f * 2;
          const k = (((t + ofs) % per) / 2.2), ziplama = k < 1 ? Math.sin(k * Math.PI) : 0;
          o.position.set(x, -0.35 + Math.sin(p) * 0.6 + ziplama * 3.0 * ol, z);
          o.rotation.y = hz > 0 ? -a : Math.PI - a; o.rotation.x = -Math.cos(p) * 0.3 - (ziplama ? Math.cos(k * Math.PI) * 0.7 : 0);
          U.kuyruk.rotation.x = Math.sin(t * 3.4 + f) * 0.3;
        } });
      }
    });
  }

  function kus(renk, olcek) {
    const g = new THREE.Group(); const km = new THREE.MeshLambertMaterial({ color: renk, side: THREE.DoubleSide });
    const kan = new THREE.BufferGeometry(); kan.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0.6, 0.06, -0.14, 0.6, 0.06, 0.14], 3)); kan.computeVertexNormals();
    const l = new THREE.Mesh(kan, km), r2 = new THREE.Mesh(kan, km); r2.scale.x = -1;
    const gv = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 4), km); gv.scale.set(0.8, 0.8, 2);
    g.add(l, r2, gv); g.scale.setScalar(olcek); g.userData = { l, r: r2 }; return g;
  }
  for (const [cx, cz, n, rr, hh, renk] of [[-740, 440, 6, 40, 22, '#f4f6f8'], [-900, 100, 4, 60, 18, '#f4f6f8'], [0, -20, 5, 120, 35, '#4a5a68'], [600, -300, 7, 160, 55, '#4a5a68'], [-600, 330, 4, 70, 30, '#4a5a68'], [250, 400, 4, 90, 40, '#4a5a68']]) {
    for (let i = 0; i < n; i++) {
      const k = kus(renk, 2.2); ekle(k); const f = R() * 6, r0 = rr * (0.6 + R() * 0.5), hz = 0.12 + R() * 0.1, y0 = zem(cx, cz) + hh + R() * 8;
      ANIM.push({ x: cx, z: cz, r: 1600, sv: 0, f: (dt, t) => { const kk = DUNYA.kacisT != null ? t - DUNYA.kacisT : 99; const ka = kk < 9 ? Math.sin(Math.min(1, kk / 9) * Math.PI) : 0; const a = t * (hz + ka * 0.5) + f; const rr = r0 + ka * 30; k.position.set(cx + Math.cos(a) * rr, y0 + Math.sin(t * 0.7 + f) * 2 + ka * 26, cz + Math.sin(a) * rr); k.rotation.y = -a; const c = Math.sin(t * (9 + ka * 12) + f) * 0.6; k.userData.l.rotation.z = c; k.userData.r.rotation.z = -c; } });
    }
  }
  
  {
    const balikGeo = new THREE.ConeGeometry(0.16, 0.7, 5); balikGeo.rotateX(Math.PI / 2);
    const halkaMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6, depthWrite: false });
    for (const [cx, cz, rr, sy, renk] of [[-740, 490, 25, SU_Y, '#9fb8c8'], [-700, 470, 30, SU_Y, '#e8a05a'], [0, -20, 110, GOL.y, '#9fb8c8'], [40, 40, 90, GOL.y, '#e8a05a'], [-980, 200, 60, SU_Y, '#9fb8c8'], [-1060, -60, 50, SU_Y, '#7f97a9']]) {
      const b = new THREE.Mesh(balikGeo, mat(renk)); ekle(b);
      const h = new THREE.Mesh(new THREE.RingGeometry(0.4, 0.6, 16).rotateX(-Math.PI / 2), halkaMat.clone()); ekle(h);
      let t0 = R() * 5, px = cx, pz = cz, yon = 0;
      const dolfin = cx < -1000;
      if (dolfin) b.scale.set(4, 4, 5);
      ANIM.push({ x: cx, z: cz, r: dolfin ? 1500 : 500, sv: 0, f: (dt, t) => {
        const per = dolfin ? 4 : 6, s = ((t + t0) % per);
        if (s < dt * 1.5) { const a = R() * 6.28, d = Math.sqrt(R()) * rr; px = cx + Math.cos(a) * d; pz = cz + Math.sin(a) * d; yon = R() * 6.28; }
        const u = s / (dolfin ? 1.6 : 0.9);
        if (u <= 1) { b.visible = true; const L = dolfin ? 6 : 1.6; b.position.set(px + Math.cos(yon) * (u - 0.5) * L, sy + Math.sin(u * Math.PI) * (dolfin ? 2.6 : 1.1), pz + Math.sin(yon) * (u - 0.5) * L); b.rotation.set(Math.cos(u * Math.PI) * 0.9, -yon + Math.PI / 2, 0); }
        else b.visible = false;
        const hv = (s - (dolfin ? 1.6 : 0.9)) / 1.2;
        if (hv > 0 && hv < 1) { h.visible = true; h.position.set(px + Math.cos(yon) * (dolfin ? 3 : 0.8), sy + 0.12, pz + Math.sin(yon) * (dolfin ? 3 : 0.8)); h.scale.setScalar(1 + hv * (dolfin ? 6 : 3)); h.material.opacity = 0.6 * (1 - hv); } else h.visible = false;
      } });
    }
  }
  
  for (let i = 0; i < 9; i++) {
    const d = new THREE.Group(); const gv = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 6), mat(i % 3 ? '#f4efe4' : '#8a6a4a')); gv.scale.set(0.8, 0.6, 1.2); d.add(gv);
    const bs = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), mat(i % 3 ? '#f4efe4' : '#2f7f5f')); bs.position.set(0, 0.28, 0.28); d.add(bs);
    const ga = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18, 4), mat('#ffb547')); ga.rotation.x = Math.PI / 2; ga.position.set(0, 0.26, 0.48); d.add(ga);
    ekle(d); const f = i * 0.5, r0 = 30 + (i % 3) * 12;
    ANIM.push({ x: GOL.x, z: GOL.z, r: 500, sv: 0, f: (dt, t) => { const a = t * 0.05 + f; d.position.set(GOL.x + 40 + Math.cos(a) * r0, GOL.y + 0.05 + Math.sin(t * 2 + i) * 0.03, GOL.z + 30 + Math.sin(a) * r0); d.rotation.y = -a; } });
  }
  
  function dolasan(tur, cx, cz, n, rr) {
    for (let i = 0; i < n; i++) {
      const g = new THREE.Group();
      if (tur === 'koyun') { const y = new THREE.Mesh(G.dodek, mat('#fbf8f0')); y.scale.set(1.1, 0.8, 1.4); y.position.y = 0.75; g.add(y); const b = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.4, 0.45), mat('#3a3434')); b.position.set(0, 0.85, 0.75); g.add(b); for (const [a, c] of [[-0.3, -0.4], [0.3, -0.4], [-0.3, 0.4], [0.3, 0.4]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.45, 0.1), mat('#3a3434')); l.position.set(a, 0.22, c); g.add(l); } }
      else if (tur === 'tavsan') { const y = new THREE.Mesh(new THREE.SphereGeometry(0.22, 7, 5), mat('#c9a27a')); y.scale.set(1, 0.9, 1.3); y.position.y = 0.22; g.add(y); for (const s of [-1, 1]) { const k = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.3, 0.1), mat('#c9a27a')); k.position.set(s * 0.06, 0.55, 0.18); g.add(k); } }
      else if (tur === 'geyik') { const y = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, 1.4), mat('#b07a48')); y.position.y = 1.1; g.add(y); const b = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.6, 0.35), mat('#b07a48')); b.position.set(0, 1.6, 0.75); b.rotation.x = -0.4; g.add(b); for (const s of [-1, 1]) { const bo = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.5, 4), mat('#7a5434')); bo.position.set(s * 0.12, 2.05, 0.8); bo.rotation.z = s * 0.4; g.add(bo); } for (const [a, c] of [[-0.18, -0.55], [0.18, -0.55], [-0.18, 0.55], [0.18, 0.55]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.85, 0.1), mat('#8a5a36')); l.position.set(a, 0.42, c); g.add(l); } }
      else if (tur === 'keci') { const y = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.45, 0.9), mat('#e8e0d0')); y.position.y = 0.65; g.add(y); const b = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.35, 0.35), mat('#e8e0d0')); b.position.set(0, 0.95, 0.5); g.add(b); for (const [a, c] of [[-0.15, -0.35], [0.15, -0.35], [-0.15, 0.35], [0.15, 0.35]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.08), mat('#6b5a4a')); l.position.set(a, 0.22, c); g.add(l); } }
      ekle(g);
      const kara = (x, z) => zem(x, z) > SU_Y + 0.35 && !golde(x, z);
      const nokta = () => { for (let k = 0; k < 24; k++) { const x = cx + (R() - 0.5) * rr, z = cz + (R() - 0.5) * rr; if (kara(x, z)) return [x, z]; } return [cx, cz]; };
      const p0 = nokta();
      const st = { x: p0[0], z: p0[1], hx: 0, hz: 0, bek: R() * 4, yaw: R() * 6, zipla: 0, kac: 0 };
      st.hx = st.x; st.hz = st.z;
      const hiz = tur === 'tavsan' ? 2.5 : tur === 'geyik' ? 1.6 : 0.8;
      ANIM.push({ x: cx, z: cz, r: 260, sv: 0, f: (dt, t) => {
        st.bek -= dt;
        if (st.bek <= 0) { const q = nokta(); st.hx = q[0]; st.hz = q[1]; st.bek = 3 + R() * 6; }
        /* Oyuncu yaklaşınca tavşan ve geyik kaçar (kısa süre hızlı koşar, kıyıya/suya girmez) */
        const ben = DUNYA.ben;
        if (ben && (tur === 'tavsan' || tur === 'geyik')) {
          const bx = st.x - ben.x, bz = st.z - ben.z, bd = Math.hypot(bx, bz);
          if (bd < (tur === 'tavsan' ? 9 : 14) && bd > 0.01) {
            const ax = st.x + bx / bd * 6, az = st.z + bz / bd * 6;
            if (kara(ax, az)) { st.hx = ax; st.hz = az; st.bek = 1.2; st.kac = 1.2; }
          }
        }
        if (st.kac > 0) st.kac -= dt;
        const dx = st.hx - st.x, dz = st.hz - st.z, d = Math.hypot(dx, dz);
        let yur = false;
        const hizN = hiz * (st.kac > 0 ? 3 : 1);
        if (d > 0.5) { st.x += dx / d * hizN * dt; st.z += dz / d * hizN * dt; st.yaw += (Math.atan2(dx, dz) - st.yaw) * Math.min(1, dt * 3); yur = true; }
        const zp = tur === 'tavsan' && yur ? Math.abs(Math.sin(t * 9)) * 0.25 : 0;
        g.position.set(st.x, zem(st.x, st.z) + zp, st.z); g.rotation.y = st.yaw;
      } });
    }
  }
  dolasan('koyun', -330, 300, 7, 40); dolasan('koyun', 420, 230, 6, 40); dolasan('koyun', -250, -330, 6, 50);
  dolasan('keci', -640, -260, 4, 30); dolasan('keci', 830, -330, 4, 40);
  dolasan('geyik', 700, -265, 3, 30); dolasan('geyik', 560, -440, 3, 40);
  dolasan('tavsan', -700, 430, 3, 40); dolasan('koyun', -690, 400, 4, 50); dolasan('tavsan', -760, 380, 2, 30);
  dolasan('tavsan', -120, 200, 3, 30); dolasan('tavsan', 520, 120, 3, 30); dolasan('tavsan', -760, 120, 2, 20);
  
  function leylek(p) {
    const g = new THREE.Group(); const gv = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), mat('#ffffff')); gv.scale.set(0.9, 0.9, 1.5); gv.position.y = 0.75; g.add(gv);
    const kn = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.15, 0.6), mat('#2b2b2b')); kn.position.set(0, 0.8, -0.2); g.add(kn);
    const bo = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.5, 5), mat('#ffffff')); bo.position.set(0, 1.1, 0.3); bo.rotation.x = 0.4; g.add(bo);
    const bs = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 5), mat('#ffffff')); bs.position.set(0, 1.35, 0.42); g.add(bs);
    const ga = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.45, 4), mat('#e8553c')); ga.rotation.x = Math.PI / 2 + 0.3; ga.position.set(0, 1.28, 0.68); g.add(ga);
    for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 4), mat('#e8553c')); b.position.set(s * 0.08, 0.3, 0); g.add(b); }
    g.position.set(p.x, p.y, p.z); ekle(g);
    ANIM.push({ x: p.x, z: p.z, r: 400, sv: 0, f: (dt, t) => { const k = (t % 9) < 1.2; bs.position.y = 1.35 + (k ? Math.abs(Math.sin(t * 20)) * 0.05 : 0); g.rotation.y = Math.sin(t * 0.2) * 0.8; } });
  }
  leylek(DUNYA.leylekMinare);
  leylek({ x: DUNYA.leylekYuva.x, y: DUNYA.leylekYuva.y + 0.2, z: DUNYA.leylekYuva.z });
  
  {
    const kanat = new THREE.PlaneGeometry(0.22, 0.16); const KR = ['#ffd166', '#ff8fa3', '#c3a6ff', '#ffffff', '#7fd1ff'];
    const kel = []; for (let i = 0; i < 18; i++) { const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: KR[i % 5], side: THREE.DoubleSide }); const a = new THREE.Mesh(kanat, m), b = new THREE.Mesh(kanat, m); a.position.x = 0.11; b.position.x = -0.11; g.add(a, b); g.userData = { a, b, f: R() * 6, ox: (R() - 0.5) * 30, oz: (R() - 0.5) * 30 }; ekle(g); kel.push(g); }
    CANLI.kelebek = kel;
  }
  
  {
    const N = DUMAN.length * 5; const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.4, 0), new THREE.MeshLambertMaterial({ color: '#f4f4f4', transparent: true, opacity: 0.55, depthWrite: false }), N);
    im.frustumCulled = false; ekle(im); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new V3(), p = new V3();
    ANIM.push({ x: -580, z: 330, r: 900, sv: 1, f: (dt, t) => { let i = 0; for (const d of DUMAN) for (let k = 0; k < 5; k++) { const u = ((t * 0.25 + k / 5 + d.x * 0.01) % 1); m4.compose(p.set(d.x + u * 1.6 + Math.sin(t + k) * 0.2, d.y + u * 5, d.z + u * 0.6), q, s.setScalar(0.6 + u * 1.6)); im.setMatrixAt(i++, m4); } im.instanceMatrix.needsUpdate = true; } });
  }
  
  kova('plaj');
  {
    const KR = ['#ff6f91', '#ffd23f', '#3d9bff', '#21b89c'];
    for (let i = 0; i < 6; i++) { const x = -930 + (i % 2) * 8, z = 20 + i * 24, y = zem(x, z); koy(G.sil6, '#ffffff', T(x, y + 1.3, z, 0, 0, 0, 0.08, 2.6, 0.08)); for (let k = 0; k < 8; k++) koy(new THREE.ConeGeometry(1.8, 0.7, 8, 1, false, k * Math.PI / 4, Math.PI / 4), k % 2 ? '#ffffff' : KR[i % 4], T(x, y + 2.7, z)); koy(G.kutu, '#ffffff', T(x + 1.5, y + 0.3, z + 1, 0, 0.3, 0, 0.7, 0.12, 1.8)); }
    const kx = -930, kz = 120, ky = zem(kx, kz); koy(G.sil8, '#e8cf9a', T(kx, ky + 0.4, kz, 0, 0, 0, 2, 0.8, 2)); for (const [a, b] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) koy(G.koni7, '#e8cf9a', T(kx + a, ky + 1.1, kz + b, 0, 0, 0, 0.6, 1.0, 0.6));
    for (let i = 0; i < 10; i++) { const x = -948 + R() * 10, z = 190 + R() * 25; koy(G.ikos, ['#ffd6c9', '#fff1d6', '#e8c3ff'][i % 3], T(x, zem(x, z) + 0.05, z, 0, R(), 0, 0.3, 0.12, 0.3)); }
    const tx = -936, tz = 40;
    const kap = new THREE.Group(); const k1 = new THREE.Mesh(G.yarim, mat('#6b8f4a')); k1.scale.set(1.0, 0.5, 1.2); kap.add(k1); const kb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 7, 5), mat('#8fae6a')); kb.position.set(0, 0.1, 0.7); kap.add(kb);
    kap.position.set(tx, zem(tx, tz), tz); ekle(kap);
    ANIM.push({ x: tx, z: tz, r: 200, sv: 0, f: (dt, t) => { const u = (t * 0.02) % 1, a = u * Math.PI * 2; kap.position.set(tx + Math.cos(a) * 6, zem(tx + Math.cos(a) * 6, tz + Math.sin(a) * 6), tz + Math.sin(a) * 6); kap.rotation.y = -a; kb.position.z = 0.7 + Math.sin(t * 2) * 0.05; } });
    for (let i = 0; i < 8; i++) { const x = -860 + R() * 12, z = -255 + R() * 12; koy(G.dodek, '#a39b8c', T(x, zem(x, z) + 0.3, z, R(), R(), R(), 1.6, 1.0, 1.6)); }
    koy(G.ikos, '#ff7f50', T(-858, zem(-858, -250) + 0.1, -250, 0, 0, 0, 0.4, 0.1, 0.4));
  }
  
  kova('tepe');
  { const x = 150, z = -420, y = zem(x, z); bank(x + 4, z + 3, 0.6); koy(G.sil6, '#5b6670', T(x + 1, y + 0.6, z + 5, 0, 0, 0, 0.12, 1.2, 0.12)); koy(G.sil8, '#3a4652', T(x + 1, y + 1.3, z + 5, 0.3, 0, Math.PI / 2, 0.2, 0.6, 0.2)); }
  
  kova('gol');
  { const x = 25, z = 125, y = GOL.y; koy(G.kutu, '#c99b68', T(x, y + 0.6, z - 10, 0, 0, 0, 2.5, 0.25, 22)); for (let k = 0; k < 6; k++) for (const s of [-1, 1]) koy(G.sil6, '#7a5434', T(x + s, y - 0.5, z - 20 + k * 4, 0, 0, 0, 0.2, 2.4, 0.2)); kati(x, z - 10, 2.5, 22, y + 0.3, y + 0.72); }

  kova('poi');
  function notTasi(x, z) { const y = zem(x, z); koy(G.kutu, '#b5835a', T(x, y + 0.6, z, 0, 0, 0, 0.14, 1.2, 0.14)); koy(G.kutu, '#fff6dc', T(x, y + 1.25, z, 0, 0.3, 0, 0.8, 0.55, 0.08)); return y; }
  for (const n of NOTLAR_EL) { const y = notTasi(n.x, n.z); ETKI.push({ id: n.id, x: n.x, z: n.z, y, r: 2.6, tur: 'not', metin: n.metin }); }
  
  DUNYA.bancak = {};
  for (const b of BANKLAR) {
    const y = zem(b.x, b.z);
    bank(b.x, b.z, b.ry);
    DUNYA.bancak[b.id] = { x: b.x, z: b.z, ry: b.ry, y };
    ETKI.push({ id: 'bk_' + b.id, x: b.x, z: b.z, y, r: 2.6, tur: 'bank', bankId: b.id });
  }
  const POI_KUR = {
    kovan: (x, z, y) => { for (let i = 0; i < 3; i++) { koy(G.kutu, '#f2c14e', T(x + i * 1.1, y + 0.45, z, 0, 0, 0, 0.8, 0.9, 0.7)); koy(G.kutu, '#e8a33a', T(x + i * 1.1, y + 0.95, z, 0, 0, 0, 0.95, 0.12, 0.85)); } },
    bank: (x, z, y) => { bank(x, z, R() * 6); koy(G.kutu, '#b5835a', T(x + 1.8, y + 0.4, z, 0, 0, 0, 0.6, 0.8, 0.6)); },
    koyun: (x, z) => dolasan('koyun', x, z, 3, 14),
    kelebek: (x, z, y) => { for (let i = 0; i < 14; i++) koy(G.ikos, ['#ff8fa3', '#ffd166', '#c3a6ff'][i % 3], T(x + (R() - 0.5) * 6, y + 0.3, z + (R() - 0.5) * 6, 0, 0, 0, 0.3, 0.3, 0.3)); },
    gunes_saati: (x, z, y) => { koy(G.sil16, '#d8cfbf', T(x, y + 0.4, z, 0, 0, 0, 1.6, 0.8, 1.6)); koy(G.kutu, '#5b6670', T(x, y + 1.0, z, 0, 0, 0.6, 0.06, 0.8, 0.5)); },
    tavsan: (x, z) => dolasan('tavsan', x, z, 2, 10),
    kuyu: (x, z, y) => { koy(G.sil12, '#c9bfae', T(x, y + 0.5, z, 0, 0, 0, 1.8, 1.0, 1.8)); for (const s of [-1, 1]) koy(G.kutu, '#8a5a36', T(x + s * 0.8, y + 1.5, z, 0, 0, 0, 0.12, 2, 0.12)); koy(prizma(2, 0.8, 1.6), '#c2553c', T(x, y + 2.4, z, 0, Math.PI / 2, 0)); katiDaire(x, z, 0.9, y, y + 1); },
    salincak: (x, z, y) => { agacEkle(x + 1.5, z, 'yuvarlak', 1.3, '#6fbf5a'); koy(G.kutu, '#b5835a', T(x, y + 0.6, z, 0, 0, 0, 0.8, 0.08, 0.35)); for (const s of [-0.35, 0.35]) koy(G.kutu, '#d9b77a', T(x + s, y + 2.2, z, 0, 0, 0, 0.03, 3.2, 0.03)); },
    ruzgar_gulu: (x, z, y) => { koy(G.sil6, '#5b6670', T(x, y + 1.5, z, 0, 0, 0, 0.1, 3, 0.1)); const g = new THREE.Group(); g.position.set(x, y + 3.1, z); const ok = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.6, 4), mat('#d64545')); ok.rotation.z = -Math.PI / 2; ok.position.x = 0.5; g.add(ok); const ku = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.4, 0.04), mat('#d64545')); ku.position.x = -0.4; g.add(ku); ekle(g); ANIM.push({ x, z, r: 200, sv: 0, f: (dt, t) => { g.rotation.y = 2.3 + Math.sin(t * 0.7) * 0.4; } }); },
    mantar: (x, z, y) => { for (let i = 0; i < 5; i++) { const a = x + (R() - 0.5) * 2, b = z + (R() - 0.5) * 2; koy(G.sil6, '#fff6dc', T(a, y + 0.15, b, 0, 0, 0, 0.12, 0.3, 0.12)); koy(G.yarim, '#d64545', T(a, y + 0.28, b, 0, 0, 0, 0.45, 0.3, 0.45)); } },
    lavanta: (x, z, y) => { for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) koy(G.koni7, '#a98bd8', T(x + i * 1.2, y + 0.35, z + k * 0.8, 0, 0, 0, 0.5, 0.7, 0.5)); },
    can: (x, z, y) => { for (const s of [-0.8, 0.8]) koy(G.kutu, '#8a5a36', T(x + s, y + 1.2, z, 0, 0, 0, 0.15, 2.4, 0.15)); koy(G.kutu, '#8a5a36', T(x, y + 2.4, z, 0, 0, 0, 1.9, 0.15, 0.15)); koy(G.koni12, '#e8b04a', T(x, y + 1.95, z, 0, 0, 0, 0.6, 0.7, 0.6)); },
    karinca: (x, z, y) => { koy(G.koni12, '#b08560', T(x, y + 0.25, z, 0, 0, 0, 1.4, 0.5, 1.4)); },
    cinar: (x, z) => agacEkle(x, z, 'yuvarlak', 2.4, '#5fae4f'),
    korkuluk: (x, z, y) => { koy(G.kutu, '#8a5a36', T(x, y + 1.0, z, 0, 0, 0, 0.12, 2, 0.12)); koy(G.kutu, '#8a5a36', T(x, y + 1.5, z, 0, 0, 0, 1.6, 0.1, 0.1)); koy(G.kutu, '#d64545', T(x, y + 1.3, z, 0, 0, 0, 0.6, 0.7, 0.3)); koy(G.kure, '#f2d7a8', T(x, y + 1.9, z, 0, 0, 0, 0.4, 0.4, 0.4)); koy(new THREE.ConeGeometry(0.45, 0.35, 8), '#e8cf6a', T(x, y + 2.15, z)); for (let i = 0; i < 6; i++) koy(G.kutu, '#9a6b45', T(x - 3 + i, y + 0.12, z + 3, 0, 0, 0, 0.6, 0.25, 4)); },
    kertenkele: (x, z, y) => { koy(G.dodek, '#b9b2a4', T(x, y + 0.35, z, 0, 0, 0, 1.4, 0.7, 1.2)); koy(G.kutu, '#7fbf4a', T(x, y + 0.75, z, 0, 0.5, 0, 0.08, 0.06, 0.4)); },
    piknik: (x, z, y) => { koy(G.kutu, '#b5835a', T(x, y + 0.8, z, 0, 0, 0, 2.2, 0.1, 1.0)); for (const s of [-1, 1]) koy(G.kutu, '#b5835a', T(x, y + 0.45, z + s * 0.9, 0, 0, 0, 2.2, 0.08, 0.35)); koy(G.sil8, '#3f7fbf', T(x + 2, y + 0.4, z, 0, 0, 0, 0.5, 0.8, 0.5)); },
    incir: (x, z) => agacEkle(x, z, 'yuvarlak', 1.0, '#4f8f3a'),
    yagmur_olcer: (x, z, y) => { koy(G.sil6, '#5b6670', T(x, y + 0.5, z, 0, 0, 0, 0.08, 1.0, 0.08)); koy(G.sil12, '#cfe3f2', T(x, y + 1.15, z, 0, 0, 0, 0.3, 0.5, 0.3)); koy(G.sil12, '#3d9bff', T(x, y + 0.98, z, 0, 0, 0, 0.26, 0.12, 0.26)); },
    aycicegi: (x, z, y) => { for (let i = 0; i < 9; i++) { const a = x + (i % 3) * 1, b = z + Math.floor(i / 3) * 1; koy(G.sil6, '#5f9e3f', T(a, y + 0.8, b, 0, 0, 0, 0.06, 1.6, 0.06)); koy(G.sil12, '#ffd23f', T(a, y + 1.65, b + 0.05, Math.PI / 2 - 0.3, 0, 0, 0.6, 0.06, 0.6)); koy(G.sil12, '#6b4527', T(a, y + 1.66, b + 0.08, Math.PI / 2 - 0.3, 0, 0, 0.3, 0.07, 0.3)); } },
    baykus: (x, z, y) => { agacEkle(x, z, 'yuvarlak', 1.4, '#5fae4f'); koy(G.kure, '#a08060', T(x + 0.6, y + 2.4, z + 0.5, 0, 0, 0, 0.35, 0.45, 0.3)); for (const s of [-1, 1]) koy(G.kure, '#ffd23f', T(x + 0.6 + s * 0.08, y + 2.5, z + 0.64, 0, 0, 0, 0.09, 0.09, 0.05)); },
    tas_duvar: (x, z, y) => { for (let i = 0; i < 10; i++) koy(G.dodek, '#c9bfae', T(x + i * 0.9 - 4, y + 0.3 + (i % 2) * 0.35, z, R(), R(), R(), 0.9, 0.6, 0.7)); kati(x, z, 9, 0.8, y, y + 0.8); },
    kus_yemligi: (x, z, y) => { koy(G.sil6, '#8a5a36', T(x, y + 0.8, z, 0, 0, 0, 0.1, 1.6, 0.1)); koy(G.kutu, '#c99b68', T(x, y + 1.7, z, 0, 0, 0, 0.6, 0.4, 0.6)); koy(prizma(0.8, 0.3, 0.8), '#c2553c', T(x, y + 1.9, z)); },
    marti_direk: (x, z, y) => { koy(G.sil6, '#e8ecef', T(x, y + 1.5, z, 0, 0, 0, 0.18, 3, 0.18)); koy(G.kure, '#f4f6f8', T(x, y + 3.2, z, 0, 0, 0, 0.3, 0.3, 0.45)); },
    cesme_tas: (x, z, y) => { koy(G.kutu, '#d8cfbf', T(x, y + 0.7, z, 0, 0, 0, 1.4, 1.4, 0.5)); koy(G.kutu, '#9ec7c2', T(x, y + 0.25, z + 0.5, 0, 0, 0, 1.2, 0.3, 0.6)); kati(x, z, 1.4, 0.5, y, y + 1.4); }
  };
  const SERGI = sergiKur(sahne, zem);   
  {
    const ilk = new Set(); let tipNo = 0;
    const doluMu = (x, z) => sergiAlanMi(x, z, 6) || ETKI.some(e => Math.hypot(e.x - x, e.z - z) < 30) || BOLGELER.some(b => (b.id === 'liman' || b.id === 'koy' || b.id === 'meydan' || b.id === 'luna' || b.id === 'deneme' || b.id === 'atolye' || b.id === 'degirmen') && Math.hypot(x - b.x, z - b.z) < b.r);
    for (const yol of YOLLAR) {
      let birik = 40;
      for (let i = 0; i < yol.length - 1; i++) {
        const [ax, az] = yol[i], [bx, bz] = yol[i + 1], L = Math.hypot(bx - ax, bz - az);
        for (let d = 0; d < L; d += 5) {
          birik += 5; if (birik < 42) continue;   
          const f = d / L, x0 = lerp(ax, bx, f), z0 = lerp(az, bz, f), nx = -(bz - az) / L, nz = (bx - ax) / L, yan = (tipNo % 2 ? 1 : -1) * 8;
          
          let x = 0, z = 0, bulundu = false;
          for (const yy of [yan, -yan]) {
            x = x0 + nx * yy; z = z0 + nz * yy;
            if (!(doluMu(x, z) || zem(x, z) < 2.6 || golde(x, z) || cizgiUzak(DERE, x, z).d < 8)) { bulundu = true; break; }
          }
          if (!bulundu) continue;
          birik = 0;
          const tp = POI_TUR[tipNo++ % POI_TUR.length], y = zem(x, z);
          POI_KUR[tp.t](x, z, y);
          const e = { id: 'poi' + ETKI.length, x, z, y, r: 3.2, tur: 'poi', poi: tp.t };
          if (tp.not && !ilk.has(tp.not)) { ilk.add(tp.not); e.tur = 'not'; e.id = tp.not; e.metin = tp.metin; notTasi(x + 2.2, z + 1.2); e.x += 2.2; e.z += 1.2; e.r = 2.6; }
          else if (tp.eylem) { e.eylem = tp.eylem; }
          ETKI.push(e);
        }
      }
    }
  }
  for (const e of SERGI.ETKI) ETKI.push(e);
  
  for (const k of KILITLI) { const y = zem(k.x, k.z); koy(G.kutu, '#8a5a36', T(k.x, y + 0.9, k.z, 0, 0, 0, 0.14, 1.8, 0.14)); koy(G.kutu, '#ffe9a0', T(k.x, y + 1.6, k.z, 0, 0, 0, 1.2, 0.9, 0.1)); koy(G.kutu, '#3b2104', T(k.x, y + 1.65, k.z + 0.06, 0, 0, 0, 0.36, 0.42, 0.04)); ETKI.push({ id: 'kilit_' + k.id, x: k.x, z: k.z, y, r: 3.4, tur: 'kilitli', metin: k.metin, etap: k.etap }); }
  
  kova('genel');

  /* Atölye nesneleri (yayınlanmış + kilit açıkken taslak). Uzay: Atölye 0-1000 x 0-600 -> atolyeDunya.
     Taslak öğe "TASLAK" rozetiyle belirir. Bina ve tabela çarpışır; yol ve görev noktası geçilebilir. */
  const ATOLYE_NESNE = (opt.atolye && Array.isArray(opt.atolye.nesneler)) ? opt.atolye.nesneler : [];
  const taslakRozet = (x, y, z) => {
    const c = document.createElement('canvas'); c.width = 128; c.height = 40;
    const g = c.getContext('2d');
    g.fillStyle = '#ffe9a8'; g.beginPath(); g.roundRect(4, 4, 120, 32, 12); g.fill();
    g.fillStyle = '#7a4b12'; g.font = 'bold 22px "Segoe UI", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TASLAK', 64, 21);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
    sp.position.set(x, y, z); sp.scale.set(5, 1.6, 1); sp.renderOrder = 10; ekle(sp);
  };
  for (const n of ATOLYE_NESNE) {
    const w = atolyeDunya(n.x, n.z), x = w.x, z = w.z, y = zem(x, z);
    const ry = (n.d || 0) * Math.PI / 180, s = n.s || 1;
    let tepe = 2;
    if (n.tur === 'bina') {
      const bw = 12 * s, bd = 9 * s, bh = 6 * s; tepe = bh + 3 * s;
      koy(G.kutu, '#c99b68', T(x, y + bh / 2, z, 0, ry, 0, bw, bh, bd));
      koy(prizma(bd + 1, 3 * s, bw + 1), '#7a5434', T(x, y + bh + 1.5 * s, z, 0, ry + Math.PI / 2, 0));
      kati(x, z, bw, bd, y, y + bh);
    } else if (n.tur === 'agac') {
      agacEkle(x, z, 'yuvarlak', 0.9 * s, '#6fbf5a'); tepe = 5 * s;
    } else if (n.tur === 'yol') {
      koy(G.kutu, '#d9c7a0', T(x, y + 0.06, z, 0, ry, 0, 4 * s, 0.12, 2.2 * s)); tepe = 0.6;
    } else if (n.tur === 'tabela') {
      tabela(x, z, 'Atölye', ry); tepe = 2.6;
    } else if (n.tur === 'sakin') {
      koy(G.kutu, '#4a6a8a', T(x, y + 0.8, z, 0, ry, 0, 0.6 * s, 1.0 * s, 0.4 * s));
      koy(G.kure, '#f1c9a5', T(x, y + 1.7, z, 0, 0, 0, 0.5 * s, 0.5 * s, 0.5 * s)); tepe = 2.4;
    } else if (n.tur === 'gorev') {
      koy(G.kutu, '#8a5a36', T(x, y + 1.2, z, 0, 0, 0, 0.14, 2.4, 0.14));
      const h = new THREE.Mesh(new THREE.RingGeometry(1.2 * s, 1.6 * s, 24), new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }));
      h.rotation.x = -Math.PI / 2; h.position.set(x, y + 0.12, z); ekle(h); tepe = 2.8;
    } else continue;
    if (n.taslak) taslakRozet(x, y + tepe, z);
  }

  const kovalar = kovalariKur(sahne);
  DUNYA.kovalar = kovalar;
  DUNYA.sergi = SERGI; DUNYA.ETKI = ETKI; DUNYA.ANIM = ANIM; DUNYA.CANLI = CANLI; DUNYA.SE = SE; DUNYA.EV = EV; DUNYA.PARCA = PARCA;

  const UZAK = [];
  for (const kok of UZAK_ADAY) kok.updateMatrixWorld(true);   
  for (const kok of UZAK_ADAY) kok.traverse(c => {
    if (!c.isMesh || c.isInstancedMesh || !c.frustumCulled) return;
    const b = new THREE.Box3().setFromObject(c), ce = b.getCenter(new V3());
    UZAK.push({ o: c, cx: ce.x, cz: ce.z, r: Math.max(0.5, b.getSize(new V3()).length() / 2), gizli: false });
  });
  
  const UZAK_TABAN = [90, 120, 150, 200], UZAK_KAT = [15, 20, 25, 30];
  const uzakGuncelle = (kx, kz, sv) => {
    for (const u of UZAK) {
      const uzak = Math.hypot(kx - u.cx, kz - u.cz) - u.r > UZAK_TABAN[sv] + UZAK_KAT[sv] * u.r;
      if (uzak === u.gizli) continue;
      u.gizli = uzak; u.o.layers.set(uzak ? 1 : 0);
    }
  };
  DUNYA.kovaGuncelle = (kx, kz, sv) => {
    const sinir = sv === 0 ? 650 : sv === 1 ? 1100 : 2400;
    for (const k of kovalar) { const buyuk = k.ad === 'luna' || k.ad === 'fener' || k.ad === 'degirmen' || k.ad === 'genel'; k.mesh.visible = buyuk || Math.hypot(kx - k.merkez.x, kz - k.merkez.z) - k.yaricap < sinir; }
    uzakGuncelle(kx, kz, sv);
  };
  DUNYA.animasyon = (dt, t, kx, kz, sv, px, pz) => {
    SU_U.zaman.value = t;
    for (const g of ZIY_G) g.visible = sv > 0;   
    for (const a of ANIM) { if (sv < a.sv) continue; if (Math.hypot(kx - a.x, kz - a.z) > a.r * (sv === 0 ? 0.6 : 1)) continue; a.f(dt, t); }
    if (CANLI.kelebek) for (const g of CANLI.kelebek) {
      g.visible = sv >= 2; if (!g.visible) continue;
      const u = g.userData, a = t * 0.4 + u.f, x = px + u.ox + Math.cos(a) * 3, z = pz + u.oz + Math.sin(a * 1.3) * 3;
      g.position.set(x, zem(x, z) + 0.8 + Math.sin(t * 2 + u.f) * 0.3, z); g.rotation.y = -a;
      const c = Math.sin(t * 18 + u.f) * 1.1; u.a.rotation.y = c; u.b.rotation.y = -c;
    }
  };

  const bankKonum = (id, ks) => {
    const b = DUNYA.bancak && DUNYA.bancak[id];
    if (!b) return null;
    const s = ks ? 0.45 : -0.45, fx = Math.sin(b.ry), fz = Math.cos(b.ry);
    return { x: b.x + Math.cos(b.ry) * s + fx * 0.12, y: b.y + 0.2, z: b.z - Math.sin(b.ry) * s + fz * 0.12, yaw: b.ry, ust: false };
  };
  DUNYA.binmeKonum = (oy, ks) => {
    const s = saniye(), b = DUNYA.binme && DUNYA.binme[oy];
    if (!b) return bankKonum(oy, ks);
    if (oy === 'dolap') { const f = ks / b.n * Math.PI * 2 + s * b.hiz; return { x: b.c.x + b.R * Math.cos(f), y: b.c.y + b.R * Math.sin(f) - 1.5, z: b.c.z, yaw: 0, ust: Math.sin(f) > 0.95 }; }
    const a = ks / b.n * Math.PI * 2 - s * b.hiz;   
    return { x: b.c.x + b.R * Math.cos(a), y: b.c.y + b.yuk, z: b.c.z + b.R * Math.sin(a), yaw: Math.PI - a, ust: false };   
  };
  
  for (const oy of ['dolap', 'atli']) {
    const g = DUNYA.binme[oy].giris, gy = zem(g.x, g.z);
    const halka = new THREE.Mesh(new THREE.RingGeometry(1.6, 2.3, 32), new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }));
    halka.rotation.x = -Math.PI / 2; halka.position.set(g.x, gy + 0.12, g.z); ekle(halka);
    ANIM.push({ x: g.x, z: g.z, r: 400, sv: 0, f: (dt, t) => { const k = 1 + Math.sin(t * 3) * 0.08; halka.scale.set(k, k, 1); halka.material.opacity = 0.55 + Math.sin(t * 3) * 0.3; } });
    tabela(g.x - 3.5, g.z + 2.5, oy === 'dolap' ? 'Dönme dolap' : 'Atlıkarınca', 0);
  }
  
  DUNYA.binmeCikisAci = (oy, ks) => {
    if (oy === 'dolap') { const f = ks / DUNYA.binme.dolap.n * Math.PI * 2 + saniye() * DUNYA.binme.dolap.hiz; return Math.abs(Math.atan2(Math.sin(f), Math.cos(f)) + Math.PI / 2) < 0.22; }
    const a = ks / DUNYA.binme.atli.n * Math.PI * 2 - saniye() * DUNYA.binme.atli.hiz; return Math.abs(Math.atan2(Math.sin(a), Math.cos(a)) - Math.PI / 2) < 0.2;
  };
  return DUNYA;
}

function mergeGeo(liste) {
  const g2 = liste.map(g => g.index ? g.toNonIndexed() : g);
  let n = 0; for (const g of g2) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let o = 0;
  for (const g of g2) { if (!g.attributes.normal) g.computeVertexNormals(); pos.set(g.attributes.position.array, o); nor.set(g.attributes.normal.array, o); o += g.attributes.position.count * 3; }
  const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(pos, 3)); b.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); return b;
}
