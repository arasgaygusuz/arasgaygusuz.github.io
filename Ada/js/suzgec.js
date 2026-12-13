/* Süzgeç: Atölye ve ileride yayın kanalı için metin kontrolü.
   Kullanım (tarayıcı): Suzgec.hazir.then(function () { Suzgec.kontrol(metin); })
   Kullanım (Node): require('./suzgec.js').kontrol(metin) */
(function (kok) {
  'use strict';
  var HARF = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u', 'é': 'e', 'è': 'e' };
  var LEET = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '@': 'a', '$': 's' };

  function normal(s) {
    s = String(s || '').replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase();
    s = s.replace(/[çğıöşüâîûéè]/g, function (c) { return HARF[c]; });
    s = s.replace(/[01345@$]/g, function (c) { return LEET[c]; });
    return s.replace(/(.)\1+/g, '$1');
  }
  function belirteler(s) {
    return normal(s).split(/[^a-z]+/).filter(Boolean);
  }

  var liste = null;
  function yukle(j) {
    var n = function (a) { return (a || []).map(normal).filter(function (w) { return w.length > 0; }); };
    liste = {
      kufurTam: n(j.kufur.tam).concat(n(j.ingilizce.tam)),
      kufurKok: n(j.kufur.kok).concat(n(j.ingilizce.kok)),
      adres: n(j.adres),
      okulSon: n(j.okul_son),
      saglayici: n(j.eposta_saglayici),
      kalip: j.kalip,
      sayi: { tam: j.kufur.tam.length + j.ingilizce.tam.length, kok: j.kufur.kok.length + j.ingilizce.kok.length, adres: j.adres.length, kalip: Object.keys(j.kalip).length }
    };
    return liste;
  }

  var kok_dosya = null;
  if (typeof module === 'object' && module.exports) {
    yukle(require('./suzgec_liste.json'));
    kok_dosya = Promise.resolve(liste);
  } else if (typeof document !== 'undefined') {
    var src = (document.currentScript && document.currentScript.src) || '';
    var adres = src.replace(/suzgec\.js(\?.*)?$/, 'suzgec_liste.json');
    kok_dosya = fetch(adres, { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(yukle).catch(function () { liste = null; return null; });
  } else {
    kok_dosya = Promise.resolve(null);
  }

  function kontrol(metin) {
    var s = String(metin || '');
    var nedenler = [], ayrinti = [];
    if (!liste) return { gecer: false, nedenler: ['yuklenmedi'], ayrinti: [] };
    var ekle = function (neden, ay) { if (nedenler.indexOf(neden) < 0) nedenler.push(neden); if (ay && ayrinti.indexOf(ay) < 0) ayrinti.push(ay); };
    var t = belirteler(s);
    var bitisik = t.join('');
    var kalip = liste.kalip;

    /* Küfür: tam sözcük, sözcük başı (ek alan), harf oyunu (noktalama/boşlukla bölünmüş) */
    t.forEach(function (w) {
      if (liste.kufurTam.indexOf(w) >= 0) ekle('kufur', 'kufur');
      liste.kufurKok.forEach(function (k) { if (w.indexOf(k) === 0) ekle('kufur', 'kufur'); });
    });
    liste.kufurKok.forEach(function (k) { if (k.length >= 5 && bitisik.indexOf(k) >= 0) ekle('kufur', 'kufur'); });

    /* Bağlantı */
    if (new RegExp(kalip.baglanti, 'i').test(s) || new RegExp(kalip.baglanti_bosluk, 'i').test(normal(s))) ekle('baglanti', 'baglanti');

    /* Kişisel bilgi: e-posta */
    if (new RegExp(kalip.eposta, 'i').test(s) || t.some(function (w) { return liste.saglayici.indexOf(w) >= 0; })) ekle('kisisel', 'eposta');

    /* Kişisel bilgi: telefon ve TC (ayırıcılı rakam dizileri; harfle yazılmış 'o' ve 'i' rakam sayılır) */
    var rakamMetin = s.replace(/[oO]/g, '0').replace(/[iIl]/g, '1');
    var eslesme = rakamMetin.match(/\+?\d[\d\s().\-\/]{6,}\d/g) || [];
    eslesme.forEach(function (p) {
      var hane = p.replace(/\D/g, '').length;
      if (hane === kalip.tc_hane && !/[\s().\-\/+]/.test(p.trim())) ekle('kisisel', 'tc');
      else if (hane >= kalip.telefon_min_hane) ekle('kisisel', 'telefon');
    });
    if (/\b\d{11}\b/.test(rakamMetin)) ekle('kisisel', 'tc');

    /* Kişisel bilgi: adres sözcükleri */
    if (t.some(function (w) { return liste.adres.indexOf(w) >= 0; })) ekle('kisisel', 'adres');

    /* Kişisel bilgi: okul adı kalıbı (Büyük harfle başlayan ad + okul türü) */
    var okulRe = /(\S+)\s+(ilkokulu|ortaokulu|lisesi|anaokulu)\b/gi, m;
    while ((m = okulRe.exec(s)) !== null) {
      var ilk = m[1].charAt(0);
      if (ilk !== ilk.toLowerCase()) { ekle('kisisel', 'okul'); break; }
    }

    return { gecer: nedenler.length === 0, nedenler: nedenler, ayrinti: ayrinti };
  }

  var Suzgec = { kontrol: kontrol, normal: normal, yukle: yukle, hazir: kok_dosya, sayilar: function () { return liste ? liste.sayi : null; } };
  if (typeof module === 'object' && module.exports) module.exports = Suzgec;
  else kok.Suzgec = Suzgec;
})(typeof window !== 'undefined' ? window : this);
