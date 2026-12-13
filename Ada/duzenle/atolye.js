/* Geliştirici Atölyesi: harita düzenleyici. Yerelde yapay zekâ yok; yayın yalnız Geliştirici girişi açıkken, bir issue ile yapılır.
   Her metin Suzgec'ten geçer; takılan metin kaydedilmez. */
(function () {
'use strict';
var ANAHTAR = 'arsygt.atolye.v1';
var W = 1000, H = 600, GECMIS_SINIR = 60;
var MESAJ = {
  kufur: 'Bu sözcük olmaz, başka bir şey yazalım.',
  kisisel: 'Kişisel bilgi yazma, yer adı ve karakter adı yeter.',
  baglanti: 'Bağlantı yazma, yer adı ve karakter adı yeter.',
  yuklenmedi: 'Süzgeç yüklenemedi. Sayfayı yenileyip tekrar dene.'
};
var TUR = { bina: 'Bina', agac: 'Ağaç', yol: 'Yol', tabela: 'Tabela', sakin: 'Sakin', gorev: 'Görev' };
var RENKLER = { yesil: ['Yeşil', '#cfe9c9'], mavi: ['Mavi', '#c9e3f5'], kum: ['Kum', '#f3e6c3'], mor: ['Mor', '#e5d6f4'] };
var KADEME = { ilkokul: [3, 5], ortaokul: [4, 7], lise: [5, 8] };
var ORI_SINIR = [4, 8];
var KB_SIMGE = ['gunes', 'bulut', 'damla'];
var OR_SIMGE = ['kuzey', 'ok', 'soru', 'fener', 'yaprak', 'mantar'];

function ozgun() {
  return {
    v: 1, ad: 'Macera Adası', renk: 'yesil', zaman: 'gunduz',
    nesneler: [
      { id: 'n1', tur: 'bina', x: 420, z: 260, d: 0, s: 1 },
      { id: 'n2', tur: 'agac', x: 330, z: 380, d: 0, s: 1 },
      { id: 'n3', tur: 'agac', x: 560, z: 420, d: 90, s: 1 },
      { id: 'n4', tur: 'yol', x: 480, z: 330, d: 0, s: 1 }
    ],
    parkurlar: [], kimbilir: [], oryantiring: []
  };
}
var kayit = ozgun(), gecmis = [], ileri = [];
var arac = null, taslak = null, kbNokta = null, secili = null, surukleme = null, sonSurukleme = 0, hazirMi = false;
var sayac = 0;

function yeniId(on) { sayac += 1; return on + Date.now().toString(36) + sayac; }
function $(id) { return document.getElementById(id); }
function el(tag, cls, metin) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (metin !== undefined) e.textContent = metin;
  return e;
}
function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

function msg(metin) { var m = $('atMesaj'); m.textContent = metin; m.hidden = !metin; }
function balon(metin) {
  if (window.Pusula && typeof window.Pusula.anlat === 'function') { window.Pusula.anlat(metin); return; }
  var b = $('atBalon'); b.textContent = metin; b.hidden = false;
  clearTimeout(balon.t); balon.t = setTimeout(function () { b.hidden = true; }, 4500);
}

/* Süzgeç yardımcıları */
function metinHatasi(m) {
  if (!m) return null;
  if (!window.Suzgec || !hazirMi) return MESAJ.yuklenmedi;
  var r = window.Suzgec.kontrol(m);
  if (r.gecer) return null;
  return MESAJ[r.nedenler[0]] || MESAJ.kisisel;
}
function kayitMetinHatasi(k) {
  var metinler = [k.ad];
  (k.kimbilir || []).forEach(function (q) { metinler.push(q.soru, q.ipucu || ''); metinler = metinler.concat(q.secenekler || []); });
  (k.oryantiring || []).forEach(function (o) { metinler.push(o.baslik || ''); });
  for (var i = 0; i < metinler.length; i++) { var h = metinHatasi(String(metinler[i] || '')); if (h) return h; }
  return null;
}
function uyariYaz(girdi, hata) {
  var u = document.querySelector('[data-uyari-icin="' + girdi.id + '"]') || (girdi.id === 'atAd' ? $('atAdUyari') : null);
  girdi.classList.toggle('bozuk', !!hata);
  if (u) u.textContent = hata || '';
}

/* Geri al / yinele */
function anlikAl() { return JSON.stringify(kayit); }
function gecmise(snap) { gecmis.push(snap); if (gecmis.length > GECMIS_SINIR) gecmis.shift(); ileri = []; }
function degistir(fn) { gecmise(anlikAl()); fn(); guncelle(); }
function geriAl() {
  if (!gecmis.length) return msg('Geri alınacak bir şey yok.');
  ileri.push(anlikAl()); kayit = JSON.parse(gecmis.pop()); guncelle(); msg('');
}
function yinele() {
  if (!ileri.length) return msg('Yinelenecek bir şey yok.');
  gecmis.push(anlikAl()); kayit = JSON.parse(ileri.pop()); guncelle(); msg('');
}

/* Kayıt */
function gecerliKayit(o) {
  return !!o && typeof o === 'object' && o.v === 1 && Array.isArray(o.nesneler) && Array.isArray(o.parkurlar) &&
    Array.isArray(o.kimbilir) && Array.isArray(o.oryantiring) && typeof o.ad === 'string';
}
function kaydet() {
  var bozuk = document.querySelector('.bozuk');
  if (bozuk) { msg('Kaydedilmedi: ' + (bozuk.dataset.hata || 'bir yazı olmaz. Düzelt ve tekrar dene.')); return false; }
  var h = kayitMetinHatasi(kayit);
  if (h) { msg('Kaydedilmedi. ' + h); return false; }
  try { localStorage.setItem(ANAHTAR, JSON.stringify(kayit)); } catch (e) { msg('Kaydedilemedi: bu tarayıcıda depolama kapalı.'); return false; }
  msg('Kaydedildi.');
  return true;
}
function yukle() {
  try {
    var s = JSON.parse(localStorage.getItem(ANAHTAR) || 'null');
    if (gecerliKayit(s)) kayit = s;
  } catch (e) { kayit = ozgun(); }
}
function sifirla() {
  gecmise(anlikAl()); kayit = ozgun();
  try { localStorage.removeItem(ANAHTAR); } catch (e) {}
  secili = null; taslak = null; kbNokta = null; arac = null; guncelle();
  msg('Özgün ada geri geldi.');
}
function disaAktar() {
  var blob = new Blob([JSON.stringify(kayit, null, 2)], { type: 'application/json' });
  var a = el('a'); a.href = URL.createObjectURL(blob); a.download = 'atolye-taslak.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  msg('Dosya indirildi.');
}
function iceAktar(dosya) {
  var okuyucu = new FileReader();
  okuyucu.onload = function () {
    var o = null;
    try { o = JSON.parse(String(okuyucu.result || '')); } catch (e) { o = null; }
    if (!gecerliKayit(o)) return msg('Bu dosya okunamadı.');
    var h = kayitMetinHatasi(o);
    if (h) return msg('Bu dosya alınmadı. ' + h);
    degistir(function () { kayit = o; });
    msg('Dosya yüklendi. Kaydetmek için Kaydet düğmesine dokun.');
  };
  okuyucu.readAsText(dosya);
}

/* Yayın: Geliştirici girişi açıkken bir "atolye-yayin" issue'su açar. Runner onu denetleyip ada.json'a yazar. */
function yayinla(k) {
  if (!window.ArsyKilit || !window.ArsyKilit.kurulumVar()) return msg('Kurulum bekliyor. Yayın bu sayfada henüz bağlı değil; yerel Atölye çalışır.');
  if (!window.ArsyKilit.acik()) return msg('Önce Geliştirici girişi yap.');
  var veri = { ad: k.ad, renk: k.renk, zaman: k.zaman, nesneler: k.nesneler, parkurlar: k.parkurlar, kimbilir: k.kimbilir, oryantiring: k.oryantiring };
  var govde = '<!-- arsygt:atolye-yayin sema=1 -->\n```json\n' + JSON.stringify(veri) + '\n```';
  if (govde.length > 60000) return msg('Harita çok büyük. Bazı nesneleri silip tekrar dene.');
  msg('Yayın gönderiliyor…');
  window.ArsyKilit.issueAc('[atolye-yayin] Harita', govde, 'atolye-yayin')
    .then(function () { msg('Yayın gönderildi. Birkaç dakika içinde sitede görünür.'); })
    .catch(function () { msg('Olmadı: yayın gönderilemedi. Birazdan tekrar dene.'); });
}

/* Harita */
function noktaAl(e) {
  var r = $('atHarita').getBoundingClientRect();
  return { x: clamp(Math.round((e.clientX - r.left) / r.width * W), 0, W), z: clamp(Math.round((e.clientY - r.top) / r.height * H), 0, H) };
}
function nesneBul(id) { for (var i = 0; i < kayit.nesneler.length; i++) if (kayit.nesneler[i].id === id) return kayit.nesneler[i]; return null; }
function yuzde(v, t) { return (v / t * 100) + '%'; }
function markerCiz(harita, x, z, cls, metin) {
  var m = el('div', 'at-nokta ' + cls, metin);
  m.style.left = yuzde(x, W); m.style.top = yuzde(z, H);
  harita.appendChild(m);
}
function cizgiCiz(harita, noktalar, cls) {
  if (noktalar.length < 2) return;
  var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('class', 'at-cizgi ' + cls);
  var pl = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
  pl.setAttribute('points', noktalar.map(function (p) { return p.x + ',' + p.z; }).join(' '));
  svg.appendChild(pl); harita.appendChild(svg);
}
function haritaCiz() {
  var h = $('atHarita');
  h.innerHTML = '';
  h.classList.toggle('gece', kayit.zaman === 'gece');
  h.style.background = RENKLER[kayit.renk] ? RENKLER[kayit.renk][1] : RENKLER.yesil[1];
  kayit.parkurlar.forEach(function (p) { cizgiCiz(h, p.noktalar, 'parkur'); });
  kayit.oryantiring.forEach(function (o) { cizgiCiz(h, o.noktalar, 'oryantiring'); });
  if (taslak) cizgiCiz(h, taslak.noktalar, taslak.tip);
  kayit.nesneler.forEach(function (n) {
    var d = el('div', 'at-nesne tur-' + n.tur + (secili === n.id ? ' secili' : ''), TUR[n.tur] || '');
    d.dataset.id = n.id;
    d.style.left = yuzde(n.x, W); d.style.top = yuzde(n.z, H);
    d.style.transform = 'translate(-50%, -50%) rotate(' + (n.d || 0) + 'deg) scale(' + (n.s || 1) + ')';
    h.appendChild(d);
  });
  kayit.kimbilir.forEach(function (q) { markerCiz(h, q.x, q.z, 'kb', '?'); });
  kayit.parkurlar.forEach(function (p) { p.noktalar.forEach(function (q, i) { markerCiz(h, q.x, q.z, 'pk', String(i + 1)); }); });
  kayit.oryantiring.forEach(function (o) { o.noktalar.forEach(function (q, i) { markerCiz(h, q.x, q.z, 'or', String(i + 1)); }); });
  if (taslak) taslak.noktalar.forEach(function (q, i) { markerCiz(h, q.x, q.z, 'taslak', String(i + 1)); });
}
function haritaTikla(e) {
  if (Date.now() - sonSurukleme < 350) return;
  var nk = e.target.closest('.at-nesne');
  if (taslak) { taslak.noktalar.push(noktaAl(e)); return guncelle(); }
  if (nk) { secili = nk.dataset.id; return guncelle(); }
  if (arac === 'kb') {
    kbNokta = noktaAl(e); arac = null; return guncelle();
  }
  if (arac) {
    var p = noktaAl(e), tur = arac;
    degistir(function () { kayit.nesneler.push({ id: yeniId('n'), tur: tur, x: p.x, z: p.z, d: 0, s: 1 }); });
    arac = null; secili = null; return balon('Nesne eklendi. Taşımak için sürükle.');
  }
  secili = null; guncelle();
}
function haritaBas(e) {
  if (taslak || arac) return;
  var nk = e.target.closest('.at-nesne');
  if (!nk) return;
  var n = nesneBul(nk.dataset.id); if (!n) return;
  secili = n.id;
  surukleme = { id: n.id, snap: anlikAl(), hareket: false, sx: e.clientX, sy: e.clientY };
  guncelle();
  document.addEventListener('pointermove', surukle);
  document.addEventListener('pointerup', surukleBitir);
  document.addEventListener('pointercancel', surukleBitir);
}
function surukle(e) {
  if (!surukleme) return;
  var n = nesneBul(surukleme.id); if (!n) return;
  var p = noktaAl(e);
  if (Math.abs(e.clientX - surukleme.sx) + Math.abs(e.clientY - surukleme.sy) > 4) surukleme.hareket = true;
  if (!surukleme.hareket) return;
  n.x = p.x; n.z = p.z;
  haritaCiz();
}
function surukleBitir() {
  document.removeEventListener('pointermove', surukle);
  document.removeEventListener('pointerup', surukleBitir);
  document.removeEventListener('pointercancel', surukleBitir);
  if (surukleme && surukleme.hareket) { gecmise(surukleme.snap); sonSurukleme = Date.now(); }
  surukleme = null; guncelle();
}

function secimGuncelle() {
  var n = secili ? nesneBul(secili) : null;
  $('atSecim').hidden = !n;
  if (n) $('atSecimAd').textContent = (TUR[n.tur] || 'Nesne') + ' seçili';
}
function taslakGuncelle() {
  var sec = !!taslak;
  $('atTaslak').hidden = !sec;
  if (!sec) return;
  var orient = taslak.tip === 'orient';
  var sinir = orient ? ORI_SINIR : KADEME[taslak.kademe];
  $('atTaslakAd').textContent = orient ? 'Yeni oryantiring' : 'Yeni parkur';
  $('atTaslakBaslikKap').hidden = !orient;
  $('atTaslakIpucu').textContent = 'Haritaya dokun, noktalar sırayla eklenir. ' + taslak.noktalar.length + ' nokta (' + sinir[0] + '-' + sinir[1] + ' olmalı).';
}
function kbGuncelle() {
  $('atKB').hidden = !kbNokta;
}
function listeGuncelle() {
  var l = $('atListe'); l.innerHTML = '';
  function satir(metin, silKimlik, tip) {
    var li = el('li', 'at-satir');
    li.appendChild(el('span', '', metin));
    var b = el('button', 'at-dug at-tehlike', 'Sil');
    b.type = 'button'; b.addEventListener('click', function () { degistir(function () { kayit[tip] = kayit[tip].filter(function (x) { return x.id !== silKimlik; }); }); });
    li.appendChild(b); l.appendChild(li);
  }
  kayit.parkurlar.forEach(function (p) { satir('Parkur (' + (KADEME[p.kademe] ? p.kademe : '') + '): ' + p.noktalar.length + ' nokta', p.id, 'parkurlar'); });
  kayit.kimbilir.forEach(function (q) { satir('Kim Bilir?: ' + q.soru.slice(0, 30), q.id, 'kimbilir'); });
  kayit.oryantiring.forEach(function (o) { satir('Oryantiring: ' + (o.baslik || 'adsız') + ' (' + o.noktalar.length + ' nokta)', o.id, 'oryantiring'); });
  if (!l.children.length) l.appendChild(el('li', 'at-bos', 'Henüz eklenen yok.'));
}
function araclarGuncelle() {
  document.querySelectorAll('.at-arac').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.arac === arac || (b.dataset.arac === 'parkur' && taslak && taslak.tip === 'parkur') || (b.dataset.arac === 'orient' && taslak && taslak.tip === 'orient') ? 'true' : 'false'); });
  var ip = $('atAracIpucu');
  ip.textContent = taslak ? 'Noktaları haritaya dokunarak ekle, bitince Bitti.'
    : arac === 'kb' ? 'Kim Bilir? soruyu koymak için haritada bir yere dokun.'
    : arac ? 'Haritada bir yere dokun.' : 'Bir nesne seç, sonra haritada bir yere dokun.';
}
function ayarlarGuncelle() {
  var ad = $('atAd');
  if (document.activeElement !== ad && !ad.classList.contains('bozuk')) ad.value = kayit.ad;
  var rk = $('atRenkler'); rk.innerHTML = '';
  Object.keys(RENKLER).forEach(function (k) {
    var b = el('button', 'at-dug at-renk' + (kayit.renk === k ? ' secili' : ''), RENKLER[k][0]);
    b.type = 'button'; b.style.background = RENKLER[k][1]; b.setAttribute('aria-pressed', kayit.renk === k ? 'true' : 'false');
    b.addEventListener('click', function () { degistir(function () { kayit.renk = k; }); });
    rk.appendChild(b);
  });
  document.querySelectorAll('[data-zaman]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.zaman === kayit.zaman ? 'true' : 'false'); });
  $('atGeriAl').disabled = !gecmis.length; $('atYinele').disabled = !ileri.length;
}
function guncelle() {
  haritaCiz(); secimGuncelle(); taslakGuncelle(); kbGuncelle(); listeGuncelle(); araclarGuncelle(); ayarlarGuncelle();
}

/* Olay bağları */
function bagla() {
  $('atHarita').addEventListener('click', haritaTikla);
  $('atHarita').addEventListener('pointerdown', haritaBas);
  document.querySelectorAll('.at-arac').forEach(function (b) {
    b.addEventListener('click', function () {
      var a = b.dataset.arac;
      secili = null; kbNokta = null;
      if (a === 'parkur' || a === 'orient') {
        if (taslak) { taslak = null; arac = null; return guncelle(); }
        arac = null; taslak = { tip: a === 'parkur' ? 'parkur' : 'orient', noktalar: [], kademe: 'ilkokul', baslik: '' };
        $('atKademe').value = 'ilkokul';
        return guncelle();
      }
      taslak = null; arac = arac === a ? null : a; guncelle();
    });
  });
  $('atKademe').addEventListener('change', function () { if (taslak) { taslak.kademe = $('atKademe').value; guncelle(); } });
  $('atTaslakBaslik').addEventListener('input', function () {
    var v = $('atTaslakBaslik').value, h = metinHatasi(v); uyariYaz($('atTaslakBaslik'), h);
    $('atTaslakBaslik').dataset.hata = h || '';
    if (taslak && !h) taslak.baslik = v;
  });
  $('atTaslakIptal').addEventListener('click', function () { taslak = null; arac = null; guncelle(); });
  $('atTaslakBitir').addEventListener('click', function () {
    if (!taslak) return;
    var orient = taslak.tip === 'orient', sinir = orient ? ORI_SINIR : KADEME[taslak.kademe];
    var n = taslak.noktalar.length;
    if (n < sinir[0] || n > sinir[1]) return msg('Bu parkur ' + sinir[0] + '-' + sinir[1] + ' nokta olmalı. Şu an ' + n + ' nokta var.');
    var ad = orient ? $('atTaslakBaslik').value : '';
    if (orient && (!ad || metinHatasi(ad))) return msg(metinHatasi(ad) || 'Oryantiring için bir ad yaz.');
    var t = taslak;
    degistir(function () {
      if (orient) kayit.oryantiring.push({ id: yeniId('o'), kademe: t.kademe, baslik: ad, noktalar: t.noktalar.slice() });
      else kayit.parkurlar.push({ id: yeniId('p'), kademe: t.kademe, noktalar: t.noktalar.slice() });
    });
    taslak = null; arac = null; $('atTaslakBaslik').value = ''; msg('Eklendi.');
  });
  $('atDondur').addEventListener('click', function () { var n = nesneBul(secili); if (n) degistir(function () { n.d = ((n.d || 0) + 90) % 360; }); });
  $('atBuyut').addEventListener('click', function () { var n = nesneBul(secili); if (n) degistir(function () { n.s = clamp((n.s || 1) + 0.25, 0.5, 2); }); });
  $('atKucult').addEventListener('click', function () { var n = nesneBul(secili); if (n) degistir(function () { n.s = clamp((n.s || 1) - 0.25, 0.5, 2); }); });
  $('atNesneSil').addEventListener('click', function () { var id = secili; degistir(function () { kayit.nesneler = kayit.nesneler.filter(function (x) { return x.id !== id; }); }); secili = null; guncelle(); });
  $('atNesneKapat').addEventListener('click', function () { secili = null; guncelle(); });

  /* Kim Bilir formu */
  ['atKbSoru', 'atKbS0', 'atKbS1', 'atKbS2', 'atKbIpucu'].forEach(function (id) {
    $(id).addEventListener('input', function () { var g = $(id); uyariYaz(g, metinHatasi(g.value)); });
  });
  $('atKbVazgec').addEventListener('click', function () { kbNokta = null; kbFormTemizle(); guncelle(); });
  $('atKbEkle').addEventListener('click', function () {
    if (!kbNokta) return;
    var soru = $('atKbSoru').value.trim(), sik = [$('atKbS0').value.trim(), $('atKbS1').value.trim(), $('atKbS2').value.trim()];
    var ipucu = $('atKbIpucu').value.trim();
    if (!soru || sik.some(function (s) { return !s; })) return msg('Soruyu ve üç seçeneği yaz.');
    var alanlar = ['atKbSoru', 'atKbS0', 'atKbS1', 'atKbS2', 'atKbIpucu'], vals = [soru].concat(sik, [ipucu]);
    for (var i = 0; i < alanlar.length; i++) { var h = metinHatasi(vals[i]); if (h) { uyariYaz($(alanlar[i]), h); return msg('Kaydedilmedi. ' + h); } }
    var dogru = parseInt(document.querySelector('input[name="atDogru"]:checked').value, 10), nk = kbNokta;
    degistir(function () { kayit.kimbilir.push({ id: yeniId('k'), x: nk.x, z: nk.z, soru: soru, secenekler: sik, dogru: dogru, ipucu: ipucu, simge: KB_SIMGE }); });
    kbNokta = null; kbFormTemizle(); msg('Soru eklendi.');
  });

  /* Ayarlar */
  $('atAd').addEventListener('focus', function () { gecmise(anlikAl()); });
  $('atAd').addEventListener('input', function () {
    var g = $('atAd'), h = metinHatasi(g.value);
    uyariYaz(g, h); g.dataset.hata = h || '';
    $('atAdUyari').textContent = h || '';
    if (!h) { kayit.ad = g.value; haritaCiz(); }
  });
  document.querySelectorAll('[data-zaman]').forEach(function (b) {
    b.addEventListener('click', function () { degistir(function () { kayit.zaman = b.dataset.zaman; }); });
  });

  /* Üst düğmeler */
  $('atGeriAl').addEventListener('click', geriAl);
  $('atYinele').addEventListener('click', yinele);
  $('atKaydet').addEventListener('click', kaydet);
  $('atSifirla').addEventListener('click', sifirla);
  $('atDisa').addEventListener('click', disaAktar);
  $('atIce').addEventListener('click', function () { $('atIceDosya').click(); });
  $('atIceDosya').addEventListener('change', function () { if (this.files && this.files[0]) iceAktar(this.files[0]); this.value = ''; });
  $('atYayinla').addEventListener('click', function () {
    var h = kayitMetinHatasi(kayit);
    if (h) return msg('Yayınlanmadı. ' + h);
    yayinla(kayit);
  });
}
function kbFormTemizle() {
  $('atKbSoru').value = ''; $('atKbS0').value = ''; $('atKbS1').value = ''; $('atKbS2').value = ''; $('atKbIpucu').value = '';
  ['atKbSoru', 'atKbS0', 'atKbS1', 'atKbS2', 'atKbIpucu'].forEach(function (id) { uyariYaz($(id), null); });
  document.querySelector('input[name="atDogru"][value="0"]').checked = true;
}

function baslat() {
  yukle();
  bagla();
  guncelle();
  if (window.Suzgec && window.Suzgec.hazir) {
    window.Suzgec.hazir.then(function () { hazirMi = !!(window.Suzgec.sayilar && window.Suzgec.sayilar()); guncelle(); });
  }
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', baslat); else baslat();
})();
