
import * as THREE from './three.module.js';
import { T, G, koy, kova, kovaAd, kati, yakinKatilar, levhaDoku } from './ada_yapi.js';
import { SERGI_YOL, SERGI_TEZGAH, ETKINLIK_PARSEL, ETKINLIK_KALIP, PARSEL_YARI, parselAcikMi } from './ada_sergi.js';

const FLAMA_RENK = ['#ffd166', '#3d9bff', '#21b89c', '#ff6f91', '#9b7bff'];   

function carpisir(x, z, r) {
  for (const o of yakinKatilar(x, z, r)) {
    if (o.daire) { if (Math.hypot(o.x - x, o.z - z) < o.r + r) return true; }
    else if (x > o.x0 - r && x < o.x1 + r && z > o.z0 - r && z < o.z1 + r) return true;
  }
  return false;
}

function renkli(geo, renk, m) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  g.applyMatrix4(m);
  if (!g.attributes.normal) g.computeVertexNormals();
  const c = new THREE.Color(renk), n = g.attributes.position.count, col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}
function birlesik(liste) {
  let n = 0; for (const g of liste) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3);
  let o = 0;
  for (const g of liste) { pos.set(g.attributes.position.array, o); nor.set(g.attributes.normal.array, o); col.set(g.attributes.color.array, o); o += g.attributes.position.count * 3; }
  const b = new THREE.BufferGeometry();
  b.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  b.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  b.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return b;
}

function ikonDoku(simge, renk) {
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
  const g = cv.getContext('2d');
  g.fillStyle = '#fffdf7'; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = renk; g.lineWidth = 12; g.strokeRect(6, 6, 116, 116);
  g.fillStyle = '#1d3a62'; g.strokeStyle = '#1d3a62';
  g.beginPath();
  if (simge === 'damla') { g.moveTo(64, 22); g.bezierCurveTo(90, 58, 104, 74, 104, 88); g.arc(64, 88, 40, 0, Math.PI, false); g.bezierCurveTo(24, 74, 38, 58, 64, 22); g.closePath(); g.fill(); }
  else if (simge === 'kus') { g.ellipse(68, 70, 34, 20, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.moveTo(52, 64); g.lineTo(22, 40); g.lineTo(70, 56); g.closePath(); g.fill(); }
  else { g.fillRect(34, 26, 60, 78); g.fillStyle = '#fffdf7'; for (let i = 0; i < 3; i++) g.fillRect(44, 42 + i * 16, 40, 5); }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}

export function sergiKur(scene, zem) {
  const onceki = kovaAd();
  const ETKI = [], tezgahlar = [], parseller = [];
  const cz = SERGI_YOL.cz;

  kova('sergi');
  
  {
    const x = SERGI_YOL.x0 - 4, y = zem(x, cz);
    koy(G.sil6, '#8a5a36', T(x - 1.1, y + 1.2, cz, 0, 0, 0, 0.14, 2.4, 0.14));
    koy(G.sil6, '#8a5a36', T(x + 1.1, y + 1.2, cz, 0, 0, 0, 0.14, 2.4, 0.14));
    const lev = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.7), new THREE.MeshLambertMaterial({ map: levhaDoku('Sergi Yolu'), side: THREE.DoubleSide }));
    lev.position.set(x, y + 2.2, cz); lev.rotation.y = Math.PI; scene.add(lev);
  }

  for (const t of SERGI_TEZGAH) {
    let x = t.x;
    for (const dx of [0, 2, -2, 4, -4]) { if (!carpisir(t.x + dx, cz, 2.8)) { x = t.x + dx; break; } }
    const y = zem(x, cz);
    koy(G.kutu, '#f4e3c1', T(x, y + 0.92, cz, 0, 0, 0, 2.7, 0.12, 1.1));              
    koy(G.kutu, t.renk, T(x, y + 0.5, cz - 0.52, 0, 0, 0, 2.6, 0.7, 0.06));             
    for (const s of [-1, 1]) koy(G.kutu, '#8a5a36', T(x + s * 1.15, y + 0.45, cz + 0.2, 0, 0, 0, 0.12, 0.9, 0.12));
    koy(G.kure, t.renk, T(x - 0.8, y + 1.1, cz, 0, 0, 0, 0.32, 0.32, 0.32));          
    koy(G.kutu, '#ffffff', T(x, y + 1.05, cz + 0.1, 0, 0, 0, 0.5, 0.25, 0.4));
    koy(G.kure, '#ffe9a0', T(x + 0.8, y + 1.1, cz, 0, 0, 0, 0.32, 0.32, 0.32));
    for (const [px, pz] of [[-1.35, -0.55], [1.35, -0.55], [-1.35, 0.55], [1.35, 0.55]]) koy(G.sil6, '#8a5a36', T(x + px, y + 1.45, cz + pz, 0, 0, 0, 0.12, 2.9, 0.12));
    kati(x, cz, 2.7, 1.1, y, y + 1.0);
    
    const ortu = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.14, 2.5), new THREE.MeshLambertMaterial({ color: t.renk, flatShading: true }));
    ortu.position.set(x, y + 2.95, cz); scene.add(ortu);
    
    const lev = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshLambertMaterial({ map: ikonDoku(t.simge, t.renk) }));
    lev.position.set(x, y + 1.9, cz - 0.62); lev.rotation.y = Math.PI; scene.add(lev);
    tezgahlar.push({ id: t.id, x, z: cz, y, ortu, baz: 2.95, sure: 0, ac: 0, acik: false, levha: lev });
    
    ETKI.push({ id: 'sergi_' + t.id, x, z: cz - 2.0, y, r: 2.4, tur: 'sergi', etiket: 'Tezgâha bak', tezgahId: t.id });
    ETKI.push({ id: 'sergi_' + t.id + '_arka', x, z: cz + 2.0, y, r: 2.4, tur: 'sergi', etiket: 'Tezgâha bak', tezgahId: t.id });
  }

  for (const p of ETKINLIK_PARSEL) {
    const y = zem(p.x, p.z), L = PARSEL_YARI, ince = 0.4, k = L - 0.8;
    koy(G.kutu, '#b5835a', T(p.x, y + 0.14, p.z - L + ince / 2, 0, 0, 0, 2 * L, 0.28, ince));
    koy(G.kutu, '#b5835a', T(p.x, y + 0.14, p.z + L - ince / 2, 0, 0, 0, 2 * L, 0.28, ince));
    koy(G.kutu, '#b5835a', T(p.x - L + ince / 2, y + 0.14, p.z, 0, 0, 0, ince, 0.28, 2 * L));
    koy(G.kutu, '#b5835a', T(p.x + L - ince / 2, y + 0.14, p.z, 0, 0, 0, ince, 0.28, 2 * L));
    koy(G.kutu, '#f1dfae', T(p.x, y + 0.06, p.z, 0, 0, 0, 2 * L - ince * 2, 0.1, 2 * L - ince * 2));
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) koy(G.sil6, '#8a5a36', T(p.x + sx * k, y + 1.9, p.z + sz * k, 0, 0, 0, 0.16, 3.8, 0.16));
    
    const texBos = levhaDoku(''), texIl = levhaDoku(p.il, '#7a4b25', '#fff6dc');
    const tabela = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.9), new THREE.MeshLambertMaterial({ map: texBos, side: THREE.DoubleSide }));
    tabela.position.set(p.x, y + 2.9, p.z - k); scene.add(tabela);
    
    const sh = new THREE.Shape(); sh.moveTo(-0.4, 0.25); sh.lineTo(0.4, 0.25); sh.lineTo(0, -0.45); sh.closePath();
    const parca = [renkli(new THREE.BoxGeometry(2 * k, 0.04, 0.04), '#6b4a2b', T(p.x, y + 3.45, p.z + k))];
    for (let i = 0; i < 5; i++) {
      const f = 0.1 + i * 0.2, fx = p.x - k + 2 * k * f, fy = y + 3.45 - 0.25 * Math.sin(Math.PI * f);
      parca.push(renkli(new THREE.ShapeGeometry(sh), FLAMA_RENK[i], T(fx, fy, p.z + k)));
    }
    const flama = new THREE.Mesh(birlesik(parca), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide }));
    flama.visible = false; scene.add(flama);
    parseller.push({ p, y, tabela, texBos, texIl, flama, acik: false });
    ETKI.push({ id: 'parsel_' + p.id, x: p.x, z: p.z + L + 1.6, y, r: 3.0, tur: 'parsel', etiket: 'Etkinliğe bak', parselId: p.id });
  }

  kova(onceki);

  return {
    ETKI, tezgahlar, parseller,
    
    ortuAc(id) { const k = tezgahlar.find(t => t.id === id); if (k) k.sure = 0.5; },
    
    parselGuncelle(dk) {
      for (const q of parseller) {
        const a = parselAcikMi(q.p, dk);
        if (a === q.acik) continue;
        q.acik = a; q.flama.visible = a; q.tabela.material.map = a ? q.texIl : q.texBos; q.tabela.material.needsUpdate = true;
      }
    },
    parselAcik: id => { const q = parseller.find(x => x.p.id === id); return !!(q && q.acik); },
    tik(dt, t) {
      for (const k of tezgahlar) {
        if (k.sure > 0) { k.sure -= dt; k.hedefY = 0.6; } else k.hedefY = 0;
        k.lift = (k.lift || 0) + ((k.hedefY || 0) - (k.lift || 0)) * Math.min(1, dt * 8);
        k.ortu.position.y = k.y + k.baz + k.lift;
      }
      for (const q of parseller) if (q.flama.visible) q.flama.rotation.z = Math.sin(t * 2.2 + q.p.x) * 0.05;
    }
  };
}
