/* YatayZeka sayfası: şifreyle giriş → sohbet (özel depodaki issue) → yanıt Actions'tan gelir (1-2 dk; canlı yazıyormuş gibi yapılmaz).
   Kullanıcının metni yalnız ÖZEL depoya (dar belirteçle) gider. Şifresiz ziyaretçi yalnız yayınlanmış üretimleri görür.
   Protokol (yorum başlıkları): yz:mesaj / yz:ozetle / yz:yayinla (kullanıcı) ve yz:yanit ref=<yorum no> durum=... (bot). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var BEKLE_MS = window.YZ_BEKLE_MS || 5000,ZAMAN_ASIMI_MS = 9 * 60 * 1000, YANITSIZ_MS = 30 * 60 * 1000, YUKLEME_METIN = 30000, GOVDE_MAX = 60000;
  var METIN_UZ = ['txt', 'md', 'html', 'htm', 'css', 'js', 'json', 'csv'], RESIM_UZ = ['png', 'jpg', 'jpeg', 'webp', 'gif'];
  var durum = { baslik: '', basliklar: {}, no: null, yorumlar: [], ekler: [], bekleyen: null, bekleBasla: 0, benimIstek: null, zamanlayici: null, mesgul: false };

  function uz(ad) { var m = /\.([A-Za-z0-9]+)$/.exec(ad); return m ? m[1].toLowerCase() : ''; }
  function el(tag, sinif, metin) { var e = document.createElement(tag); if (sinif) e.className = sinif; if (metin != null) e.textContent = metin; return e; }
  function baslikAlan(satir) { var o = {}; (satir.match(/(\w+)=([\w.-]*)/g) || []).forEach(function (p) { var i = p.indexOf('='); o[p.slice(0, i)] = p.slice(i + 1); }); return o; }

  /* ---- Yorum çözümleme ---- */
  var RE_BLOK = /<!-- yz:(dosya|resim) ad="([^"]{1,40})" -->\n````\n([\s\S]*?)\n````/g;
  function cozYorum(y) {
    var b = String(y.body || '').replace(/\r\n/g, '\n'), ilk = b.split('\n')[0];
    var tur = /^<!-- yz:mesaj/.test(ilk) ? 'mesaj' : /^<!-- yz:yanit /.test(ilk) ? 'yanit' : /^<!-- yz:ozetle/.test(ilk) ? 'ozetle' : /^<!-- yz:yayinla/.test(ilk) ? 'yayinla' : null;
    if (!tur) return null;
    var dosyalar = [], m;
    RE_BLOK.lastIndex = 0;
    while ((m = RE_BLOK.exec(b)) !== null) dosyalar.push({ tur: m[1], ad: m[2], icerik: m[3] });
    var ilkBlok = b.search(/<!-- yz:(dosya|resim) /);
    var metin = b.slice(b.indexOf('\n') + 1, ilkBlok < 0 ? undefined : ilkBlok).trim();
    return { id: String(y.id), tur: tur, ozellik: tur === 'yanit' ? baslikAlan(ilk) : {}, metin: tur === 'mesaj' || tur === 'yanit' ? metin : '', dosyalar: dosyalar };
  }

  /* ---- Metin gösterimi (yalnız textContent; HTML yorumlanmaz) ---- */
  function satirIci(kap, s) {
    s.split(/(\*\*[^*]+\*\*|`[^`]+`)/).forEach(function (p) {
      if (!p) return;
      if (/^\*\*[^*]+\*\*$/.test(p)) kap.appendChild(el('strong', null, p.slice(2, -2)));
      else if (/^`[^`]+`$/.test(p)) kap.appendChild(el('code', null, p.slice(1, -1)));
      else kap.appendChild(document.createTextNode(p));
    });
  }
  function metinYaz(kap, metin) {
    var parcalar = String(metin || '').split(/```[^\n]*\n?/);
    parcalar.forEach(function (p, i) {
      if (i % 2 === 1) kap.appendChild(el('pre', null, p.replace(/\n$/, '')));
      else if (p.trim()) satirIci(kap, p.replace(/^\n+|\n+$/g, ''));
    });
  }

  /* ---- Ekran ---- */
  function durumYaz(m, dikkat) { var d = $('durum'); d.textContent = m || ''; d.className = 'durum' + (dikkat ? ' dikkat' : ''); }
  function altaKaydir() { var a = $('akis'); a.scrollTop = a.scrollHeight; }
  function onizle(dosya, tumu) {
    var html = tumu.filter(function (d) { return /^html?$/.test(uz(d.ad)); });
    var kaynak = (tumu.filter(function (d) { return d.ad === 'index.html'; })[0] || html[0] || dosya).icerik;
    var csp = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; img-src data:">';
    $('onizlemeBaslik').textContent = 'Önizleme: ' + dosya.ad;
    $('onizlemeCerceve').srcdoc = csp + kaynak;
    $('onizleme').hidden = false;
  }

  function ciz() {
    var akis = $('akis'); akis.textContent = '';
    var liste = durum.yorumlar.map(cozYorum).filter(Boolean);
    if (!liste.length) {
      akis.appendChild(el('div', 'bos', 'Merhaba! Bir şey sor ya da bir sayfa yaptır. Yazarken ilk cevap 1-2 dakika sürebilir.'));
    }
    var yanitli = {}; liste.forEach(function (c) { if (c.tur === 'yanit') yanitli[c.ozellik.ref] = c; });
    var sonYanit = null, sonIstek = null;
    liste.forEach(function (c) {
      if (c.tur === 'mesaj') {
        var k = el('div', 'mesaj aras'); metinYaz(k, c.metin);
        if (c.dosyalar.length) k.appendChild(el('div', 'dosyaSatir', '📎 ' + c.dosyalar.map(function (d) { return d.ad; }).join(', ')));
        akis.appendChild(k); sonIstek = c;
      } else if (c.tur === 'ozetle') { akis.appendChild(el('div', 'not', 'Hafızayı özetleme istendi.')); sonIstek = c; }
      else if (c.tur === 'yayinla') { akis.appendChild(el('div', 'not', 'Yayınlama istendi.')); sonIstek = c; }
      else {
        var d = c.ozellik.durum || 'ok', k2 = el('div', 'mesaj yz ' + d); metinYaz(k2, c.metin);
        if (c.ozellik.bekle && Number(c.ozellik.bekle) > 0) k2.appendChild(el('div', 'soluk', 'Yaklaşık ' + c.ozellik.bekle + ' dakika sonra yeniden dene.'));
        if (c.dosyalar.length) {
          var s = el('div', 'dosyaSatir');
          var htmlVar = c.dosyalar.some(function (x) { return /^html?$/.test(uz(x.ad)); });
          c.dosyalar.forEach(function (f) {
            if (/^html?$/.test(uz(f.ad))) { var b = el('button', null, '▶ Önizle: ' + f.ad); b.type = 'button'; b.onclick = function () { onizle(f, c.dosyalar); }; s.appendChild(b); }
            else { s.appendChild(el('span', 'soluk', f.ad)); }
          });
          if (htmlVar) { var y = el('button', null, 'Yayınla'); y.type = 'button'; y.onclick = yayinlaIste; s.appendChild(y); }
          k2.appendChild(s);
        }
        akis.appendChild(k2); sonYanit = c;
      }
    });
    // Bekleyen istek: son istek (mesaj/özetle/yayınla) için yanıt yok
    durum.bekleyen = (sonIstek && !yanitli[sonIstek.id]) ? sonIstek.id : null;
    // Çok eski yanıtsız istek sohbeti sonsuza dek kilitlemesin (12-13'te "Yayınla" yanıtsız kaldı, Gönder kapalı kalmıştı)
    var yanitsiz = false;
    if (durum.bekleyen) {
      var ham = durum.yorumlar.filter(function (y) { return String(y.id) === String(durum.bekleyen); })[0], an = ham && Date.parse(ham.created_at);
      // Bu sekmeden yeni gönderilende cihaz saatine değil gönderme anına bak (saati ileri cihaz)
      var bas = durum.benimIstek === String(durum.bekleyen) ? durum.bekleBasla : an;
      if (bas && Date.now() - bas > YANITSIZ_MS) { durum.bekleyen = null; yanitsiz = true; }
    }
    var rozet = '';
    if (sonYanit) {
      var o = sonYanit.ozellik;
      if (o.hafiza) rozet += 'Hafıza %' + Math.min(100, Number(o.hafiza));
      if (o.kalan !== undefined && o.kalan !== '' && Number(o.kalan) <= 25) rozet += (rozet ? ' · ' : '') + 'Kalan hak: %' + o.kalan; // yalnız azalınca göster; çocuğu soğutma
    }
    $('rozet').textContent = rozet;
    if (durum.bekleyen) durumYaz('Düşünüyor… (cevap 1-2 dakika sürebilir)');
    else if (yanitsiz) durumYaz('Son isteğine cevap gelmedi. Yeniden deneyebilirsin.', true);
    else if (sonYanit && sonYanit.ozellik.durum === 'buyuk') durumYaz('Büyük iş: babanın onayı bekleniyor', true);
    else if (sonYanit && sonYanit.ozellik.durum === 'sinir') durumYaz('Bugünlük hakkın bitti', true);
    else durumYaz(sonYanit ? 'Hazır' : '');
    $('gonder').disabled = !!durum.bekleyen || durum.mesgul;
    altaKaydir();
  }

  /* ---- GitHub ---- */
  function apiHata(e) {
    if (e && (e.durum === 401 || e.durum === 403)) return 'Giriş geçersiz olabilir. Çıkış yapıp şifreyi yeniden yaz.';
    if (e && e.durum === 404) return 'Kayıt bulunamadı. Kurulum tamam mı? Babana sor.';
    return 'Bağlantı kurulamadı. İnterneti kontrol edip tekrar dene.';
  }
  function yorumlariYukle() {
    if (!durum.no) { durum.yorumlar = []; ciz(); return Promise.resolve(); }
    return YzKilit.api('/issues/' + durum.no + '/comments?per_page=100').then(function (y) { durum.yorumlar = y; ciz(); planla(); });
  }
  function planla() {
    clearTimeout(durum.zamanlayici);
    var son = durum.yorumlar.slice(-1)[0];
    var bekliyor = durum.bekleyen || (son && /^<!-- yz:yanit [^\n]*durum=buyuk\b/.test(String(son.body || '')));
    if (!bekliyor) return;
    if (durum.bekleyen && Date.now() - durum.bekleBasla > ZAMAN_ASIMI_MS) { durumYaz('Cevap gecikti. Birkaç dakika sonra sayfayı yenile.', true); durum.zamanlayici = setTimeout(function () { yorumlariYukle().catch(function () {}); }, YANITSIZ_MS - ZAMAN_ASIMI_MS); return; }
    durum.zamanlayici = setTimeout(function () { yorumlariYukle().catch(function (e) { durumYaz(apiHata(e), true); planla(); }); }, durum.bekleyen ? BEKLE_MS : 6 * BEKLE_MS);
  }
  function sohbetleriYukle() {
    return YzKilit.api('/issues?labels=yz-sohbet&state=all&per_page=100&sort=updated&direction=desc').then(function (liste) {
      var ul = $('sohbetler'); ul.textContent = '';
      if (!durum.no) { var yl = el('li'), yb = el('button', 'yeniOge', '✨ Yeni sohbet (yazmaya başla)'); yb.type = 'button'; yb.setAttribute('aria-current', 'true'); yb.onclick = function () { $('yan').classList.remove('acik'); $('metin').focus(); }; yl.appendChild(yb); ul.appendChild(yl); }
      liste.filter(function (i) { return !i.pull_request; }).forEach(function (i) {
        durum.basliklar[i.number] = i.title || 'Sohbet';
        var li = el('li'), b = el('button', null, (i.title || 'Sohbet').slice(0, 40)); b.type = 'button';
        if (String(i.number) === String(durum.no)) b.setAttribute('aria-current', 'true');
        b.onclick = function () { sohbetSec(i.number); };
        li.appendChild(b); ul.appendChild(li);
      });
      baslikGoster();
      return liste;
    });
  }
  function baslikGoster() {
    var h = $('sohbetAd'); if (!h) return;
    h.textContent = durum.no ? (durum.basliklar[durum.no] || 'Sohbet') : 'Yeni sohbet';
    $('adDegis').hidden = !durum.no;
  }
  function adDegistir() {
    if (!durum.no) return;
    var eski = durum.basliklar[durum.no] || '';
    var yeni = window.prompt('Sohbetin yeni adı:', eski);
    if (yeni === null) return;
    yeni = yeni.replace(/\s+/g, ' ').trim().slice(0, 40);
    if (!yeni) return;
    if (!window.Suzgec || !Suzgec.kontrol(yeni).gecer) { durumYaz('Bu ad olmaz: küfür, bağlantı ya da kişisel bilgi (isim, adres, telefon, e-posta, okul) olabilir.', true); return; }
    YzKilit.api('/issues/' + durum.no, 'PATCH', { title: yeni }).then(function () { durum.basliklar[durum.no] = yeni; return sohbetleriYukle(); }).catch(function (e) { durumYaz(apiHata(e), true); });
  }
  function sohbetSec(no) {
    durum.no = no; durum.bekleBasla = Date.now(); $('yan').classList.remove('acik');
    return sohbetleriYukle().then(yorumlariYukle).catch(function (e) { durumYaz(apiHata(e), true); });
  }
  function yeniSohbet() { clearTimeout(durum.zamanlayici); durum.no = null; durum.yorumlar = []; durum.bekleyen = null; $('yan').classList.remove('acik'); ciz(); $('rozet').textContent = ''; baslikGoster(); sohbetleriYukle().catch(function () {}); $('metin').focus(); }
  function otomatikBaslik(m) {
    var t = String(m || '').replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (t.length <= 32) return t.replace(/[.!?…]+$/, '') || 'Sohbet';
    t = t.slice(0, 32); var son = t.lastIndexOf(' ');
    return (son > 12 ? t.slice(0, son) : t) + '…';
  }
  function sohbetAc() {
    var t = new Date(), ad = 'Sohbet ' + t.getDate() + '.' + (t.getMonth() + 1) + ' ' + String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0');
    return YzKilit.api('/issues', 'POST', { title: ad, body: 'YatayZeka sohbeti. Ham mesajlar yalnız bu özel depoda kalır.', labels: ['yz-sohbet'] }).then(function (i) { durum.no = i.number; durum.baslik = ''; return i.number; });
  }
  function yorumGonder(govde) {
    durum.mesgul = true; $('gonder').disabled = true;
    var oncesi = durum.no ? Promise.resolve() : sohbetAc();
    return oncesi.then(function () { return YzKilit.api('/issues/' + durum.no + '/comments', 'POST', { body: govde }); })
      .then(function (y) { durum.bekleBasla = Date.now(); durum.benimIstek = String(y && y.id); durum.mesgul = false; return sohbetleriYukle(); })
      .then(yorumlariYukle)
      .catch(function (e) { durum.mesgul = false; $('gonder').disabled = false; durumYaz(apiHata(e), true); });
  }

  /* ---- Gönder ---- */
  function oku(f) {
    return new Promise(function (ok, hata) {
      var e = uz(f.name), ad = f.name.replace(/[^A-Za-z0-9._-]/g, '_').replace(/^[._-]+/, '').slice(-40) || 'dosya.' + e;
      if (METIN_UZ.indexOf(e) >= 0) {
        if (f.size > YUKLEME_METIN) return hata(new Error('Dosya çok büyük (en çok ' + YUKLEME_METIN + ' karakter): ' + f.name));
        var r = new FileReader(); r.onload = function () { var t = String(r.result); if (t.indexOf('````') >= 0) hata(new Error('Dosya uygun değil: ' + f.name)); else ok({ tur: 'dosya', ad: ad, icerik: t }); }; r.onerror = function () { hata(new Error('Okunamadı: ' + f.name)); }; r.readAsText(f);
      } else if (RESIM_UZ.indexOf(e) >= 0) {
        var u = URL.createObjectURL(f), img = new Image();
        img.onload = function () {
          var oran = Math.min(1, 800 / Math.max(img.width, img.height)), c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(img.width * oran)); c.height = Math.max(1, Math.round(img.height * oran));
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
          var b64 = c.toDataURL('image/jpeg', 0.6).split(',')[1];
          if (b64.length > 55000) return hata(new Error('Resim çok büyük: ' + f.name));
          ok({ tur: 'resim', ad: ad.replace(/\.[A-Za-z0-9]+$/, '') + '.jpg', icerik: b64.replace(/(.{76})/g, '$1\n') });
        };
        img.onerror = function () { hata(new Error('Resim açılamadı: ' + f.name)); }; img.src = u;
      } else hata(new Error('Bu dosya türü desteklenmiyor: ' + f.name));
    });
  }
  function ekleriCiz() {
    var k = $('ekler'); k.textContent = '';
    durum.ekler.forEach(function (d, i) {
      var s = el('span', null, d.ad), b = el('button', null, '✕'); b.type = 'button'; b.setAttribute('aria-label', 'Kaldır: ' + d.ad);
      b.onclick = function () { durum.ekler.splice(i, 1); ekleriCiz(); }; s.appendChild(b); k.appendChild(s);
    });
  }
  function gonder(ev) {
    ev.preventDefault();
    var metin = $('metin').value.trim();
    if (!metin || durum.bekleyen || durum.mesgul) return;
    if (!window.Suzgec || !Suzgec.kontrol(metin).gecer) { durumYaz('Bu mesajı gönderemem: küfür, bağlantı ya da kişisel bilgi (isim, adres, telefon, e-posta, okul) olabilir. Onlar olmadan yaz.', true); return; }
    var govde = '<!-- yz:mesaj sema=1 -->\n' + metin;
    durum.ekler.forEach(function (d) { govde += '\n<!-- yz:' + d.tur + ' ad="' + d.ad + '" -->\n````\n' + d.icerik + '\n````'; });
    if (govde.length > GOVDE_MAX) { durumYaz('Mesaj ve dosyalar toplamda çok büyük. Birkaç dosyayı çıkar.', true); return; }
    if (!durum.no) durum.baslik = otomatikBaslik(metin);
    $('metin').value = ''; durum.ekler = []; ekleriCiz(); metinBoyu();
    durumYaz('Gönderiliyor…');
    yorumGonder(govde);
  }
  function ozetleIste() {
    if (!durum.no) { durumYaz('Önce bir sohbet başlat.', true); return; }
    $('yan').classList.remove('acik'); yorumGonder('<!-- yz:ozetle -->');
  }
  function yayinlaIste() {
    if (!durum.no || durum.bekleyen) return;
    if (!window.confirm('Bu sayfa herkese açık yayınlansın mı? (Önce güvenlik denetiminden geçer.)')) return;
    yorumGonder('<!-- yz:yayinla -->');
  }
  function metinBoyu() { var t = $('metin'); t.style.height = 'auto'; t.style.height = Math.min(160, t.scrollHeight) + 'px'; }

  /* ---- Giriş, galeri ---- */
  function galeriYukle() {
    fetch('uretim/dizin.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }).then(function (liste) {
      var ul = $('galeri'); ul.textContent = '';
      if (!liste.length) { ul.appendChild(el('li', 'soluk', 'Henüz yok.')); return; }
      liste.slice().reverse().forEach(function (u) {
        var li = el('li'), a = el('a', null, String(u.baslik || 'Üretim ' + u.n)); a.href = 'uretim/' + encodeURIComponent(u.n) + '/'; li.appendChild(a); ul.appendChild(li);
      });
    });
  }
  function kapiGoster(m) { $('kapi').hidden = false; $('uygulama').hidden = true; if (m) $('kapiMesaj').textContent = m; }
  function uygulamaGoster() {
    $('kapi').hidden = true; $('uygulama').hidden = false;
    sohbetleriYukle().then(function (liste) { var son = liste.filter(function (i) { return !i.pull_request; })[0]; return son ? sohbetSec(son.number) : ciz(); })
      .catch(function (e) { ciz(); durumYaz(apiHata(e), true); });
  }
  function girisDene(ev) {
    ev.preventDefault();
    var s = $('sifre').value; if (!s) { $('kapiMesaj').textContent = 'Şifreyi yaz.'; return; }
    $('gir').disabled = true;
    YzKilit.girisDene(s).then(function (r) {
      $('gir').disabled = false;
      if (r.ok) { $('sifre').value = ''; return uygulamaGoster(); }
      if (r.neden === 'bekle') return ($('kapiMesaj').textContent = 'Çok denedin. ' + r.bekle + ' sn sonra tekrar dene.');
      if (r.neden === 'kurulum') return ($('kapiMesaj').textContent = 'Kurulum bekliyor.');
      $('kapiMesaj').textContent = 'Şifre yanlış. Tekrar dene.'; $('sifre').value = ''; $('sifre').focus();
    });
  }

  function basla() {
    $('kapiForm').addEventListener('submit', girisDene);
    $('gonderForm').addEventListener('submit', gonder);
    $('metin').addEventListener('input', metinBoyu);
    $('metin').addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && window.matchMedia('(min-width: 761px)').matches) { e.preventDefault(); $('gonderForm').requestSubmit(); } });
    $('dosya').addEventListener('change', function (e) {
      var dosyalar = Array.prototype.slice.call(e.target.files); e.target.value = '';
      dosyalar.reduce(function (p, f) { return p.then(function () { if (durum.ekler.length >= 5) throw new Error('En çok 5 dosya ekleyebilirsin.'); return oku(f).then(function (d) { durum.ekler.push(d); ekleriCiz(); }); }); }, Promise.resolve())
        .catch(function (err) { durumYaz(err.message, true); });
    });
    $('yeniSohbet').addEventListener('click', yeniSohbet);
    $('ozetle').addEventListener('click', ozetleIste);
    $('adDegis').addEventListener('click', adDegistir);
    $('menu').addEventListener('click', function () { $('yan').classList.toggle('acik'); });
    $('cikis').addEventListener('click', function () { YzKilit.cikis(); location.reload(); });
    $('onizlemeKapat').addEventListener('click', function () { $('onizleme').hidden = true; $('onizlemeCerceve').srcdoc = ''; });
    galeriYukle();
    YzKilit.hazir.then(function (d) {
      if (!d.kurulum) return kapiGoster('Kurulum bekliyor.');
      if (YzKilit.acik()) return uygulamaGoster();
      kapiGoster();
    });
  }
  basla();
})();
