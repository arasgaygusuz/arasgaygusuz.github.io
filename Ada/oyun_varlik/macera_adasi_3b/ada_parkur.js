
import * as THREE from './three.module.js';

export const PARKUR_ALAN = { x: 2200, z: 1320 };
export const PARKUR_KADEME = { ilkokul: [3, 5], ortaokul: [4, 7], lise: [5, 8] };   
const HALKA_R = 3.4;          
const YANMA_SN = 1.2;         
const SIRA_SOGUMA_SN = 4;     
const ADA_SINIR = { x: 990, z: 590 };   

export function atolyeDunya(px, pz) {
    return { x: px - 1100, z: pz - 660 };
}

export function parkurlariAyikla(j) {
    const cikti = [];
    if (!j || j.success !== true || !Array.isArray(j.parkurlar)) return cikti;
    for (const p of j.parkurlar) {
        if (!p || p.sablon !== 'parkur' || p.sira !== 'sirali' || !PARKUR_KADEME[p.kademe]) continue;
        const ar = PARKUR_KADEME[p.kademe], n = Array.isArray(p.noktalar) ? p.noktalar : [];
        if (n.length < ar[0] || n.length > ar[1]) continue;
        const gecerli = n.every(q => q && Number.isFinite(q.x) && Number.isFinite(q.z) &&
            q.x >= 0 && q.x <= PARKUR_ALAN.x && q.z >= 0 && q.z <= PARKUR_ALAN.z);
        if (!gecerli) continue;
        cikti.push({ id: String(p.id), kademe: p.kademe, noktalar: n.map(q => atolyeDunya(q.x, q.z)) });
    }
    return cikti;
}

const mesafe2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const kisitla = (v, a, b) => Math.min(b, Math.max(a, v));

export function parkurKur(scene, o) {
    const grup = new THREE.Group();
    grup.visible = false;
    scene.add(grup);
    const halka = new THREE.Mesh(new THREE.RingGeometry(HALKA_R - 0.45, HALKA_R, 56),
        new THREE.MeshBasicMaterial({ color: 0xffd36b, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }));
    halka.rotation.x = -Math.PI / 2; halka.position.y = 0.12;
    const ic = new THREE.Mesh(new THREE.CircleGeometry(HALKA_R - 0.5, 56),
        new THREE.MeshBasicMaterial({ color: 0xfff3c4, transparent: true, opacity: 0.18, depthWrite: false }));
    ic.rotation.x = -Math.PI / 2; ic.position.y = 0.11;
    const sutun = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.4, 18, 16, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xfff3c4, transparent: true, opacity: 0.32, depthWrite: false, blending: THREE.AdditiveBlending }));
    sutun.position.y = 9;
    grup.add(ic, halka, sutun);

    let liste = [], yukleme = null, aktif = false, pIdx = 0, nIdx = 0, yanma = null;
    let gosterim = null, soguma = {};   

    function hedefHam() {
        if (!aktif || pIdx >= liste.length) return null;
        const p = liste[pIdx];
        return { pid: p.id, kademe: p.kademe, parkurNo: pIdx + 1, parkurSay: liste.length, no: nIdx + 1, sayi: p.noktalar.length, nokta: p.noktalar[nIdx] };
    }

    function yerlestir(h) {
        const k = o.kuru ? o.kuru(kisitla(h.nokta.x, -ADA_SINIR.x, ADA_SINIR.x), kisitla(h.nokta.z, -ADA_SINIR.z, ADA_SINIR.z)) : null;
        gosterim = k || { x: h.nokta.x, z: h.nokta.z };
        grup.position.set(gosterim.x, o.zemin(gosterim.x, gosterim.z) + 0.05, gosterim.z);
        grup.visible = true;
    }

    function ac(url) {
        aktif = true;
        if (!yukleme) {
            yukleme = fetch(url || 'yerel/ada_atolye_yayin?v=0', { credentials: 'same-origin' })
                .then(r => (r.ok ? r.json() : null))
                .then(j => { liste = parkurlariAyikla(j); pIdx = 0; nIdx = 0; return liste.length; })
                .catch(() => { yukleme = null; liste = []; return 0; });
        }
        return yukleme;
    }

    function kapat() {
        aktif = false; yanma = null; grup.visible = false;
    }

    function tik(dt, t, ekip) {
        const olay = [];
        const h = hedefHam();
        if (!h) { grup.visible = false; return olay; }
        if (!grup.visible || !gosterim) { yerlestir(h); }
        if (yanma) {
            const k = (t - yanma.t) / YANMA_SN;
            halka.scale.setScalar(1 + 0.35 * Math.sin(Math.min(1, k) * Math.PI));
            halka.material.opacity = 0.9;
            if (k >= 1) {
                yanma = null;
                nIdx++;
                olay.push({ tur: 'nokta', no: nIdx, sayi: h.sayi });
                if (nIdx >= h.sayi) {
                    olay.push({ tur: 'parkur_bitti', pid: h.pid, parkurNo: h.parkurNo, parkurSay: h.parkurSay });
                    pIdx++; nIdx = 0;
                }
                const sonraki = hedefHam();
                if (sonraki) yerlestir(sonraki);
                else { gosterim = null; grup.visible = false; olay.push({ tur: 'hepsi_bitti' }); }
            }
            return olay;
        }
        halka.scale.setScalar(1 + 0.05 * Math.sin(t * 3));
        const nk = h.nokta;
        if (ekip.length && ekip.every(p => mesafe2(p, nk) <= HALKA_R)) {
            yanma = { t };
            olay.push({ tur: 'yandi', pid: h.pid, no: h.no, sayi: h.sayi, konum: gosterim });
            return olay;
        }
        
        const p = liste[pIdx];
        for (const q of ekip) {
            for (let j = nIdx + 1; j < p.noktalar.length; j++) {
                if (mesafe2(q, p.noktalar[j]) > HALKA_R) continue;
                const anahtar = p.id + ':' + j;
                if (soguma[anahtar] === undefined || t - soguma[anahtar] > SIRA_SOGUMA_SN) {
                    soguma[anahtar] = t;
                    olay.push({ tur: 'sira' });
                }
            }
        }
        return olay;
    }

    return {
        ac, kapat, tik,
        aktif: () => aktif,
        yuklu: () => liste.length,
        
        hedef: () => { const h = hedefHam(); return h ? { pid: h.pid, no: h.no, sayi: h.sayi, parkurNo: h.parkurNo, parkurSay: h.parkurSay, x: h.nokta.x, z: h.nokta.z } : null; },
        durum: () => ({ aktif, yuklu: liste.length, pIdx, nIdx, gorunur: grup.visible, halkaX: grup.position.x, halkaZ: grup.position.z, yanma: !!yanma }),
        sifirla() { pIdx = 0; nIdx = 0; yanma = null; soguma = {}; gosterim = null; grup.visible = false; },
        yayinSatirlari: () => liste.map(p => ({ id: p.id, kademe: p.kademe, n: p.noktalar.length }))
    };
}
