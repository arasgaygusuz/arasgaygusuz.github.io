

const S_ = (yol, renk) => '<svg viewBox="0 0 48 48" aria-hidden="true">' + yol + '</svg>';
const DEPO = '<rect x="10" y="10" width="20" height="28" rx="4" fill="#e9f1f7" stroke="#4f6f8a" stroke-width="2.5"/><rect x="12" y="24" width="16" height="12" rx="2" fill="#4aa3dc"/>';
const POMPA = '<rect x="8" y="20" width="22" height="18" rx="4" fill="#7f97a9"/><rect x="14" y="13" width="10" height="8" rx="2" fill="#5b7a8c"/><path d="M30 28h8" stroke="#9fb6c6" stroke-width="4"/>';
export const ZK = {
  depoya_bak: { ad: 'Depoya bak', simge: S_(DEPO + '<circle cx="36" cy="16" r="8" fill="#fff" stroke="#1d3a62" stroke-width="2.5"/><circle cx="36" cy="16" r="3.5" fill="#1d3a62"/>') },
  dolu_mu: { ad: 'Depo dolu mu?', simge: S_(DEPO + '<circle cx="37" cy="15" r="9" fill="#ffd23f"/><path d="M33.5 12.5q0-4 3.5-4t3.5 3.5q0 2.5-3.5 3.5v2" fill="none" stroke="#2b1a08" stroke-width="2.4" stroke-linecap="round"/><circle cx="37" cy="21" r="1.4" fill="#2b1a08"/>') },
  pompa_ac: { ad: 'Pompayı aç', simge: S_(POMPA + '<circle cx="38" cy="13" r="8" fill="#21b89c"/><path d="M38 8v5M34.5 10.5a5 5 0 1 0 7 0" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>') },
  bekle: { ad: 'Bekle', simge: S_('<path d="M14 6h20M14 42h20M16 6q0 12 8 18q-8 6-8 18M32 6q0 12-8 18q8 6 8 18" fill="#fff6dc" stroke="#7a4b25" stroke-width="2.6" stroke-linejoin="round"/><path d="M19 38q5-6 10 0z" fill="#e0a24a"/><path d="M20 14h8l-4 5z" fill="#e0a24a"/>') },
  pompa_kapat: { ad: 'Pompayı kapat', simge: S_(POMPA + '<circle cx="38" cy="13" r="8" fill="#ff6f61"/><rect x="34" y="11.5" width="8" height="3" rx="1.5" fill="#fff"/>') },
  vana_ac: { ad: 'Köy vanasını aç', simge: S_('<path d="M4 30h40" stroke="#9fb6c6" stroke-width="7"/><circle cx="24" cy="18" r="9" fill="none" stroke="#d64545" stroke-width="3"/><path d="M24 9v18M15 18h18" stroke="#d64545" stroke-width="3"/><path d="M24 27v3" stroke="#5b7a8c" stroke-width="3"/><path d="M40 36q-3 5 0 7q3-2 0-7z" fill="#4aa3dc"/>') },
  sula: { ad: 'Bahçeyi sula', simge: S_('<rect x="8" y="22" width="20" height="14" rx="3" fill="#4aa3c9"/><path d="M28 27l10-8" stroke="#4aa3c9" stroke-width="4"/><path d="M6 42h36" stroke="#7cc45a" stroke-width="4"/><circle cx="40" cy="26" r="2" fill="#4aa3dc"/><circle cx="43" cy="32" r="2" fill="#4aa3dc"/>') }   
};
export const DONGU_SIMGE = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="9" fill="#ffcf4a"/><g stroke="#f2a900" stroke-width="3" stroke-linecap="round"><path d="M24 6v6M24 36v6M6 24h6M36 24h6M11 11l4 4M33 33l4 4M37 11l-4 4M15 33l-4 4"/></g></svg>';

export const KADEME = {
  1: { ad: 'K1', dogru: ['pompa_ac', 'bekle', 'pompa_kapat', 'vana_ac'], bozuk: ['vana_ac', 'pompa_ac', 'bekle'], havuz: ['pompa_kapat'], dongu: false },
  2: { ad: 'K2', dogru: ['depoya_bak', 'dolu_mu', 'pompa_ac', 'bekle', 'pompa_kapat', 'vana_ac'], bozuk: ['vana_ac', 'depoya_bak', 'dolu_mu', 'pompa_ac', 'bekle'], havuz: ['pompa_kapat'], dongu: true },
  3: { ad: 'K3', dogru: ['depoya_bak', 'dolu_mu', 'pompa_ac', 'bekle', 'pompa_kapat', 'vana_ac'], bozuk: ['depoya_bak', 'pompa_ac', 'dolu_mu', 'bekle', 'vana_ac'], havuz: ['pompa_kapat'], dongu: true, kosul: true },
  4: { ad: 'K4', dogru: ['depoya_bak', 'pompa_ac', 'bekle', 'pompa_kapat', 'vana_ac'], bozuk: ['vana_ac', 'pompa_ac', 'depoya_bak', 'bekle'], havuz: ['pompa_kapat', 'sula'], dongu: true }
};
export const IPUCU = { tasti: 'Su hiç durmuyor, neden?', kuru: 'Çeşmeye su gitmedi. Vana ne zaman açılmalı?' };

export function calistir(program, dogru) {
  const set = new Set(dogru);
  const st = { depo: 0.3, pompa: false, vana: false, cesme: false, tasti: false, bakildi: false, kontrol: false };
  const adimlar = [];
  for (const k of program) {
    let gecersiz = false;
    if (k === 'depoya_bak') st.bakildi = true;
    else if (k === 'dolu_mu') { if (set.has('depoya_bak') && !st.bakildi) gecersiz = true; else st.kontrol = true; }
    else if (k === 'pompa_ac') { const on = set.has('dolu_mu') ? st.kontrol : set.has('depoya_bak') ? st.bakildi : true; if (on) st.pompa = true; else gecersiz = true; }
    else if (k === 'bekle') { if (st.pompa) st.depo = Math.min(1, st.depo + 0.7); else gecersiz = true; if (st.vana && st.depo >= 1) st.cesme = true; }   
    else if (k === 'pompa_kapat') { if (st.pompa) st.pompa = false; else gecersiz = true; }
    else if (k === 'vana_ac') { st.vana = true; st.cesme = st.depo >= 1 && !st.pompa; if (!st.cesme) gecersiz = true; }
    else if (k === 'sula') { st.depo = Math.max(0, st.depo - 0.5); }
    adimlar.push({ kart: k, depo: st.depo, pompa: st.pompa, cesme: st.cesme, gecersiz });
  }
  if (st.pompa) st.tasti = true;   
  const tam = program.length === dogru.length && program.every((k, i) => k === dogru[i]);
  const sonuc = tam && st.cesme && !st.tasti ? 'akti' : st.tasti ? 'tasti' : 'kuru';
  return { adimlar, sonuc, son: Object.assign({}, st) };
}

function kartlariBol(kartlar, n) {
  if (typeof window !== 'undefined' && window.AdaSirala && window.AdaSirala.kartlariBol) return window.AdaSirala.kartlariBol(kartlar, n);
  const p = []; for (let i = 0; i < Math.max(1, n); i++) p.push([]); kartlar.forEach((k, i) => p[i % p.length].push(k)); return p;
}

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function ciz(g, d, t) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 640, 200);
  const gok = g.createLinearGradient(0, 0, 0, 200); gok.addColorStop(0, '#dff3ff'); gok.addColorStop(1, '#fff8e8'); g.fillStyle = gok; g.fillRect(0, 0, 640, 200);
  g.fillStyle = '#9fd07a'; g.fillRect(0, 170, 640, 30);
  
  g.fillStyle = '#ffcf4a'; g.beginPath(); g.arc(600, 32, 16, 0, 6.28); g.fill();
  
  g.strokeStyle = '#9fb6c6'; g.lineWidth = 10; g.beginPath(); g.moveTo(150, 150); g.lineTo(200, 150); g.lineTo(200, 60); g.lineTo(240, 60); g.stroke();
  g.beginPath(); g.moveTo(330, 140); g.lineTo(470, 140); g.stroke();
  
  g.fillStyle = '#7f97a9'; g.fillRect(70, 120, 80, 50); g.fillStyle = '#5b7a8c'; g.fillRect(90, 100, 40, 22);
  g.fillStyle = d.pompa ? '#21e0a0' : '#ff6f61'; g.beginPath(); g.arc(110, 140, 9, 0, 6.28); g.fill();
  
  g.fillStyle = '#8a96a3'; g.fillRect(250, 120, 8, 50); g.fillRect(312, 120, 8, 50);
  g.fillStyle = '#e9f1f7'; g.strokeStyle = '#4f6f8a'; g.lineWidth = 4; g.beginPath(); g.roundRect ? g.roundRect(240, 30, 90, 95, 10) : g.rect(240, 30, 90, 95); g.fill(); g.stroke();
  const sev = Math.max(0, Math.min(1, d.depo)), sy = 123 - 91 * sev;
  g.fillStyle = '#4aa3dc'; g.fillRect(243, sy, 84, 123 - sy);
  if (d.pompa && sev >= 1 || d.tasti) {   
    g.fillStyle = '#7cc8ef';
    for (let i = 0; i < 8; i++) { const f = ((t * 1.3 + i / 8) % 1); g.beginPath(); g.ellipse(236 + (i % 2 ? 98 : 0), 32 + f * 130, 4, 6, 0, 0, 6.28); g.fill(); }
    g.fillStyle = 'rgba(124,200,239,.6)'; g.beginPath(); g.ellipse(285, 172, 80, 7, 0, 0, 6.28); g.fill();
  }
  
  g.fillStyle = '#d8cfbf'; g.fillRect(470, 130, 80, 40); g.fillStyle = '#c9bfae'; g.fillRect(500, 80, 20, 52);
  g.fillStyle = '#9ec7c2'; g.fillRect(474, 128, 72, 6);
  if (d.cesme) { g.strokeStyle = '#4aa3dc'; g.lineWidth = 5; g.beginPath(); g.moveTo(520, 90); g.quadraticCurveTo(545, 88 + Math.sin(t * 8) * 2, 540, 128); g.stroke();
    g.fillStyle = '#7cc8ef'; for (let i = 0; i < 4; i++) { const f = (t * 1.5 + i / 4) % 1; g.beginPath(); g.arc(530 + i * 6, 128 - f * 10, 2.5, 0, 6.28); g.fill(); } }
}

export const SU_GOREV = {
  ad: 'su', KADEME, ZK, tuval: [640, 200], aria: 'Su Evi saati',
  gorsel0: () => ({ depo: 0.3, pompa: false, cesme: false, tasti: false }),
  calistir(program, K) { const r = calistir(program, K.dogru); r.adimlar.forEach(a => { a.gorsel = { depo: a.depo, pompa: a.pompa, cesme: a.cesme, tasti: false }; }); r.sonGorsel = Object.assign({}, r.adimlar.length ? r.adimlar[r.adimlar.length - 1].gorsel : { depo: 0.3, pompa: false, cesme: false }, { tasti: r.sonuc === 'tasti' }); return r; },
  ciz: (g, d, t) => ciz(g, d, t),
  ses: a => (a.gecersiz ? 'say' : a.kart === 'bekle' ? 'tikTak' : a.kart === 'vana_ac' && a.cesme ? 'su' : 'salter'),
  basari: { metin: 'Çeşme akıyor! Hata Avcısı!' },
  yanlis: sonuc => (sonuc === 'tasti' ? { metin: 'Depo taştı!', replik: 'su_tasti' } : { metin: 'Çeşme kuru kaldı.', replik: 'su_kuru' }),
  ipucu: (sonuc, program) => (sonuc === 'tasti' || !program.includes('pompa_kapat') ? { metin: IPUCU.tasti, replik: 'su_ipucu_tasti' } : { metin: IPUCU.kuru, replik: 'su_ipucu_kuru' })
};
export const kartTip = k => String(k).replace(/\d+$/, '');   

export function kartGoreviKur(kok, o, GV) {
  const K = GV.KADEME[o.kademe] || GV.KADEME[2];
  const KUME = [...K.bozuk, ...K.havuz];
  const Z = k => GV.ZK[kartTip(k)];
  const D = { program: K.bozuk.slice(), havuz: K.havuz.slice(), secili: null, yanlis: o.yanlis0 | 0, ipucu: o.ipucu0 || '', calisiyor: false, bekliyor: false, bitti: false, sonuc: '', adim: -1, r: -1, cn: -1, bekleyen: null, gorsel: GV.gorsel0(K) };
  const uyeN = Math.max(1, o.uyeSayisi | 0);
  const sahip = {};   
  kartlariBol(KUME, uyeN).forEach((p, u) => p.forEach(k => { sahip[k] = u; }));
  const benim = k => uyeN <= 1 || sahip[k] === o.benSira;
  const [TW, TH] = GV.tuval || [640, 200];
  kok.innerHTML =
    '<div class="ma-zam-sahne"><canvas width="' + TW + '" height="' + TH + '" style="aspect-ratio:' + TW + '/' + TH + '" aria-hidden="true"></canvas></div>' +
    '<div class="ma-zam-prog' + (K.dongu ? ' dongu' : '') + '">' + (K.dongu ? '<span class="ma-zam-dongu" title="Her sabah tekrarla">' + DONGU_SIMGE + '<b>Her sabah</b></span>' : '') + '<div class="ma-zam-yuva" role="list" aria-label="' + esc(GV.aria || 'Program') + '"></div></div>' +
    '<div class="ma-zam-havuz" role="list" aria-label="Dışarıdaki kartlar"></div>' +
    '<p class="ma-zam-geri" aria-live="polite"></p>' +
    '<div class="ma-zam-dug"><button type="button" class="ma-birincil ma-zam-calistir">▶ Çalıştır</button></div>';
  const cv = kok.querySelector('canvas'), g = cv.getContext('2d');
  const yuvaEl = kok.querySelector('.ma-zam-yuva'), havuzEl = kok.querySelector('.ma-zam-havuz'), geriEl = kok.querySelector('.ma-zam-geri'), calBtn = kok.querySelector('.ma-zam-calistir');
  const kartHtml = (k, yer, i) => {
    const u = sahip[k], rozet = uyeN > 1 ? '<i class="ma-zam-uye u' + (u % 6) + (u === o.benSira ? ' ben' : '') + '">' + (u === o.benSira ? 'Sen' : 'Üye ' + (u + 1)) + '</i>' : '';
    return '<button type="button" class="ma-zam-kart' + (benim(k) ? '' : ' kilitli') + (D.secili && D.secili.yer === yer && D.secili.i === i ? ' secili' : '') + '" data-yer="' + yer + '" data-i="' + i + '" data-k="' + k + '" data-tip="' + kartTip(k) + '" aria-label="' + esc(Z(k).ad) + '">' + Z(k).simge + '<span>' + esc(Z(k).ad) + '</span>' + rozet + '</button>';
  };
  function yenile() {
    yuvaEl.innerHTML = D.program.map((k, i) => kartHtml(k, 'p', i)).join('') + '<button type="button" class="ma-zam-sona" data-yer="son" aria-label="Sona koy"><b>+</b></button>';
    havuzEl.innerHTML = D.havuz.length ? D.havuz.map((k, i) => kartHtml(k, 'h', i)).join('') : '';
    havuzEl.classList.toggle('bos', !D.havuz.length);
    havuzEl.classList.toggle('hedef', !!(D.secili && D.secili.yer === 'p'));
    yuvaEl.classList.toggle('hedef', !!D.secili);
    calBtn.disabled = D.calisiyor || D.bekliyor || D.bitti || !D.program.length;
    if (D.adim >= 0) { const e = yuvaEl.querySelectorAll('.ma-zam-kart')[D.adim]; if (e) e.classList.add('oynuyor'); }
  }
  function al(sec) { return sec.yer === 'p' ? D.program.splice(sec.i, 1)[0] : D.havuz.splice(sec.i, 1)[0]; }
  const gonder = (k, hedef) => { if (o.ortak) o.ortak.gonder({ k, o: hedef }); };
  function tikla(e) {
    if (D.calisiyor || D.bitti) return;
    const b = e.target.closest('[data-yer]');
    if (!b) { if (D.secili && D.secili.yer === 'p' && e.target.closest('.ma-zam-havuz')) { const k = al(D.secili); D.havuz.push(k); D.secili = null; o.sesCal('birak'); gonder(k, 'havuz'); yenile(); } return; }
    const yer = b.dataset.yer, i = +b.dataset.i;
    if (yer === 'son') { if (!D.secili) return; const k = al(D.secili); D.program.push(k); D.secili = null; o.sesCal('al'); gonder(k, 'son'); yenile(); return; }
    const kk = b.dataset.k;
    if (!D.secili) {
      if (!benim(kk)) { geri('Bu kart Üye ' + (sahip[kk] + 1) + '\'de. Ona söyle!', 'tekrar'); o.sesCal('yanlis'); return; }
      D.secili = { yer, i }; o.sesCal('tik'); yenile(); return;
    }
    if (D.secili.yer === yer && D.secili.i === i) { D.secili = null; yenile(); return; }
    if (yer === 'h') { if (!benim(kk)) return; D.secili = { yer, i }; o.sesCal('tik'); yenile(); return; }
    
    const hedefK = D.program[i], k = al(D.secili); let j = D.program.indexOf(hedefK); if (j < 0) j = D.program.length;
    D.program.splice(j, 0, k); D.secili = null; o.sesCal('al'); gonder(k, hedefK); yenile();
  }
  kok.addEventListener('click', tikla);
  function geri(metin, sinif) { geriEl.textContent = metin || ''; geriEl.className = 'ma-zam-geri' + (sinif ? ' ' + sinif : ''); }
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  
  async function oynat(program, ekipY) {
    D.calisiyor = true; D.bekliyor = false; D.secili = null; geri('');
    D.program = program.filter(k => KUME.includes(k)); D.havuz = KUME.filter(k => !D.program.includes(k));
    const r = GV.calistir(D.program.map(kartTip), K);
    D.gorsel = GV.gorsel0(K); yenile();
    if (o.onBasla) o.onBasla(r);
    for (let i = 0; i < r.adimlar.length; i++) {
      if (!kok.isConnected) { D.calisiyor = false; return; }
      const a = r.adimlar[i]; D.adim = i; D.gorsel = a.gorsel; yenile();
      const e = yuvaEl.querySelectorAll('.ma-zam-kart')[i]; if (e && a.gecersiz) e.classList.add('bosa');
      o.sesCal(GV.ses(a)); if (o.onAdim) o.onAdim(a, i, r);
      await bekle(o.adimMs || 650);
    }
    D.adim = -1; if (r.sonGorsel) D.gorsel = r.sonGorsel; D.sonuc = r.sonuc; D.calisiyor = false;
    if (o.onSonuc) o.onSonuc(r.sonuc, r);
    if (r.sonuc === 'akti') { D.bitti = true; yenile(); geri(GV.basari.metin, 'iyi'); o.sesCal('basari'); if (o.onBitti) setTimeout(() => o.onBitti(), 1400); return; }
    D.yanlis = ekipY != null ? ekipY : D.yanlis + 1;
    o.sesCal('yanlis');
    if (D.yanlis >= 2 && !D.ipucu) { const ip = GV.ipucu(r.sonuc, D.program.map(kartTip)); D.ipucu = ip.metin; geri(D.ipucu, 'ipucu'); o.soyle(ip.replik); }
    else if (D.ipucu) geri(D.ipucu, 'ipucu');
    else { const y = GV.yanlis(r.sonuc); geri(y.metin, 'tekrar'); o.soyle(y.replik); }
    yenile();
    if (D.bekleyen) { const z = D.bekleyen; D.bekleyen = null; sunucu(z); }
  }
  function calistirBas() {
    if (D.calisiyor || D.bekliyor || D.bitti || !D.program.length) return;
    o.sesCal('tik');
    if (o.ortak) { D.bekliyor = true; geri('…'); yenile(); o.ortak.calistir(); return; }   
    oynat(D.program, null);
  }
  
  function sunucu(z) {
    if (!z || !Array.isArray(z.p)) return;
    if (D.calisiyor) { D.bekleyen = z; return; }
    const c = z.c || { n: 0, y: 0, s: '', p: [] };
    if (D.cn < 0) {   
      D.cn = c.n; D.yanlis = c.y | 0;
      if (D.yanlis >= 2 && c.s && c.s !== 'akti') { const ip = GV.ipucu(c.s, (c.p || []).map(kartTip)); D.ipucu = ip.metin; geri(D.ipucu, 'ipucu'); }
    }
    if (z.r !== D.r) {
      D.r = z.r; const p = z.p.filter(k => KUME.includes(k));
      if (JSON.stringify(p) !== JSON.stringify(D.program)) { D.program = p; D.havuz = KUME.filter(k => !p.includes(k)); D.secili = null; }
      yenile();
    }
    if (c.n > D.cn) { D.cn = c.n; oynat(c.p || [], c.y | 0); }
  }
  calBtn.addEventListener('click', calistirBas);
  let raf = 0; const t0 = performance.now();
  const dongu = () => { if (!kok.isConnected) return; GV.ciz(g, D.gorsel, (performance.now() - t0) / 1000, K); raf = requestAnimationFrame(dongu); };
  raf = requestAnimationFrame(dongu);
  yenile();
  if (D.ipucu) geri(D.ipucu, 'ipucu');   
  return {
    durum: () => ({ program: D.program.slice(), havuz: D.havuz.slice(), sonuc: D.sonuc, yanlis: D.yanlis, ipucu: D.ipucu, bitti: D.bitti, calisiyor: D.calisiyor, bekliyor: D.bekliyor, kademe: K.ad, dogru: (K.dogru || []).slice(), sahip: Object.assign({}, sahip), r: D.r, cn: D.cn, ortak: !!o.ortak }),
    
    programKur(l) { if (D.calisiyor) return; const hep = [...D.program, ...D.havuz]; D.program = l.filter(k => hep.includes(k)); D.havuz = hep.filter(k => !D.program.includes(k)); D.secili = null;
      if (o.ortak) { D.havuz.forEach(k => gonder(k, 'havuz')); D.program.forEach(k => gonder(k, 'son')); } yenile(); },
    calistir: calistirBas,
    sunucu,
    kapat() { cancelAnimationFrame(raf); }
  };
}

export function zamanlayiciKur(kok, o) { return kartGoreviKur(kok, o, SU_GOREV); }
