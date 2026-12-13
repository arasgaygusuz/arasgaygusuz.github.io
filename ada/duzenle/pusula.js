/* Pusula'ya iş ver: Geliştiricinin istek yazdığı ekran. Yayın onaysız, otomatiktir (sistem denetler, geçerse yayınlar).
   İstek, Geliştirici girişi açıkken (ArsyKilit) ÖZEL istek deposuna (sinirlar.json istek_deposu) issue olarak açılır; metin süzgeçten geçmeden gönderilmez.
   Durum: arsygt/veri/pusula_durum.json (sadece okunur). Ayrıntı ekranı "Nasıl oldu?" altında. */
(function () {
  'use strict';

  var ANAHTAR = 'arsygt.pusula.v1';
  var DURUM_YOLU = '../veri/pusula_durum.json';
  var GUNLUK_HAK = 5;
  var SURUM = 1;

  var ADIMLAR = [
    ['İstek', 'Ne istediğini yazarsın.'],
    ['Plan', 'Yapay zekâ ne yapacağını kısaca planlar.'],
    ['Yapım', 'Kod değişikliği yapılır.'],
    ['Test', 'Sistem değişikliği denetler: yalnız bu klasör, güvenli kod, yasak metin yok mu.'],
    ['Yayın', 'Geçerse değişiklik siteye otomatik gönderilir. Buna "deploy" denir.'],
    ['Canlı', 'Birkaç dakika sonra sayfayı yenileyince yeni hâli görürsün.']
  ];
  var SOZLUK = [
    ['Yapay zekâ (Claude)', 'Kodu senin yerine yazmaya yardım eden bir asistan.'],
    ['İstek (prompt)', 'Yapay zekâya verdiğin iş cümlesi.'],
    ['Plan ve test', 'Önce ne yapılacağı anlatılır, sonra her şey denetlenir.'],
    ['Yayın (deploy)', 'Yapılan değişikliği siteye koyma işi.'],
    ['Günlük hak: 5', 'Bir günde en fazla 5 istek gönderilebilir.'],
    ['Büyük iş = onay', 'Büyük bir değişiklik, babanın onayı olmadan yayına girmez.']
  ];
  var UYARI = {
    kufur: 'Bu sözcük olmaz, başka bir şey yazalım.',
    kisisel: 'Telefon, adres, okul ya da e-posta yazma. Başka bir şey yazalım.',
    baglanti: 'Bağlantı (link) yazma. Başka bir şey yazalım.',
    yuklenmedi: 'Kontrol modülü yüklenemedi. Sayfayı yenileyip tekrar dene.'
  };

  function el(etiket, ozellik, metin) {
    var e = document.createElement(etiket);
    if (ozellik) Object.keys(ozellik).forEach(function (k) {
      if (k === 'class') e.className = ozellik[k];
      else if (k === 'hidden' || k === 'disabled') { if (ozellik[k]) e.setAttribute(k, ''); }
      else e.setAttribute(k, ozellik[k]);
    });
    if (metin !== undefined && metin !== null) e.textContent = String(metin);
    return e;
  }
  function suzgecHazir() { return !!(window.Suzgec && typeof window.Suzgec.sayilar === 'function' && window.Suzgec.sayilar() !== null); }
  function kilitAcik() { return !!(window.ArsyKilit && window.ArsyKilit.acik()); }

  function oku() {
    try { var d = JSON.parse(localStorage.getItem(ANAHTAR) || 'null'); if (d && Array.isArray(d.gecmis)) return d; } catch (e) { /* sıfırdan */ }
    return { gecmis: [] };
  }
  function yaz(d) { try { localStorage.setItem(ANAHTAR, JSON.stringify(d)); } catch (e) { /* depolama kapalı */ } }

  var kok, metinKutusu, gonderDugme, uyariKutusu, sayacKutusu, durumKutusu, gecmisListe, acDugme, geriDugme, hakKutusu, notu;
  var sorguZamanlayici = null;

  function kur() {
    kok = document.getElementById('pusula');
    if (!kok) { kok = el('div', { id: 'pusula' }); document.body.appendChild(kok); }
    kok.className = 'pusula';
    kok.setAttribute('data-acik', '0');

    kok.appendChild(el('h2', null, "Pusula'ya iş ver"));
    kok.appendChild(el('p', { class: 'pusula-kucuk' }, 'Ne istediğini yaz. Sistem kendi işini yapar; sen sayfayı yenilemen yeter.'));
    acDugme = el('button', { id: 'pusula-ac', class: 'pusula-ana', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'pusula-panel' }, "Pusula'ya iş ver");
    kok.appendChild(acDugme);

    var panel = el('div', { id: 'pusula-panel', class: 'pusula-panel' });
    panel.appendChild(el('label', { for: 'pusula-metin' }, '1. Ne istiyorsun?'));
    metinKutusu = el('textarea', { id: 'pusula-metin', maxlength: '300', rows: '4', placeholder: 'Örn: Ada girişine bir deniz feneri koy.' });
    panel.appendChild(metinKutusu);
    sayacKutusu = el('span', { class: 'pusula-sayac', id: 'pusula-sayac' }, '0 / 300');
    uyariKutusu = el('div', { id: 'pusula-uyari', class: 'pusula-uyari', role: 'alert', hidden: true });
    panel.appendChild(uyariKutusu);
    var ipucu = el('div', { class: 'pusula-ipucu' });
    ipucu.appendChild(el('b', null, 'İyi istek nasıl yazılır?'));
    ipucu.appendChild(el('span', null, 'Ne istediğini, nerede olsun ve nasıl görünsün, tek cümlede yaz.'));
    ipucu.appendChild(el('div', { class: 'pusula-iyi' }, 'İyi: "Ada girişine kırmızı bir deniz feneri koy, gece yansın."'));
    ipucu.appendChild(el('div', { class: 'pusula-kotu' }, 'Kötü: "Güzel olsun."'));
    panel.appendChild(ipucu);
    var satir = el('div', { class: 'pusula-satir' });
    satir.appendChild(sayacKutusu);
    gonderDugme = el('button', { id: 'pusula-gonder', type: 'button', disabled: true }, "Pusula'ya gönder");
    satir.appendChild(gonderDugme);
    panel.appendChild(satir);
    notu = el('p', { class: 'pusula-kucuk', id: 'pusula-hak' }, 'Günde en fazla ' + GUNLUK_HAK + ' istek.');
    panel.appendChild(notu);
    kok.appendChild(panel);

    kok.appendChild(el('h3', null, 'Şu an ne oluyor?'));
    durumKutusu = el('div', { id: 'pusula-durum', class: 'pusula-durum', 'data-tur': 'bekliyor', 'aria-live': 'polite' }, 'Kurulum bekliyor.');
    kok.appendChild(durumKutusu);
    hakKutusu = el('p', { class: 'pusula-kucuk', id: 'pusula-kalan' }, '');
    kok.appendChild(hakKutusu);
    geriDugme = el('button', { id: 'pusula-geri-al', type: 'button', disabled: true }, 'Son isteği geri al');
    kok.appendChild(geriDugme);

    var nasil = el('details', { id: 'pusula-nasil', class: 'pusula-nasil' });
    nasil.appendChild(el('summary', null, 'Nasıl oldu?'));
    var ol = el('ol', { class: 'pusula-adimlar' });
    ADIMLAR.forEach(function (a, i) {
      var li = el('li', { class: 'pusula-adim' });
      li.appendChild(el('span', { class: 'pusula-no' }, String(i + 1)));
      var g = el('div');
      g.appendChild(el('b', null, a[0]));
      g.appendChild(el('span', { class: 'pusula-aciklama' }, a[1]));
      li.appendChild(g);
      ol.appendChild(li);
    });
    nasil.appendChild(ol);
    var sozluk = el('dl', { class: 'pusula-sozluk' });
    SOZLUK.forEach(function (p) { sozluk.appendChild(el('dt', null, p[0])); sozluk.appendChild(el('dd', null, p[1])); });
    nasil.appendChild(sozluk);
    kok.appendChild(nasil);

    kok.appendChild(el('h3', null, 'Geçmiş isteklerin'));
    gecmisListe = el('ul', { id: 'pusula-gecmis', class: 'pusula-gecmis' });
    kok.appendChild(gecmisListe);

    acDugme.addEventListener('click', function () {
      var acik = kok.getAttribute('data-acik') !== '1';
      kok.setAttribute('data-acik', acik ? '1' : '0');
      acDugme.setAttribute('aria-expanded', acik ? 'true' : 'false');
      if (acik) metinKutusu.focus();
    });
    metinKutusu.addEventListener('input', dogrula);
    gonderDugme.addEventListener('click', gonder);
    geriDugme.addEventListener('click', geriAl);

    dogrula();
    gecmisCiz();
    durumYenile();
    sorguZamanlayici = setInterval(durumYenile, 20000);
  }

  function uyariMetni(nedenler) {
    if (nedenler.indexOf('kufur') >= 0) return UYARI.kufur;
    if (nedenler.indexOf('kisisel') >= 0) return UYARI.kisisel;
    if (nedenler.indexOf('baglanti') >= 0) return UYARI.baglanti;
    return UYARI.yuklenmedi;
  }

  /* Süzgeç: metin yalnız geçerse gönder etkinleşir. Takılan metin hiçbir yere yazılmaz. */
  function denetle(metin) {
    var t = String(metin || '').trim();
    if (!suzgecHazir()) return { gecer: false, mesaj: UYARI.yuklenmedi };
    if (t.length < 8) return { gecer: false, mesaj: '' };
    var s = window.Suzgec.kontrol(t);
    if (!s.gecer) return { gecer: false, mesaj: uyariMetni(s.nedenler || []) };
    return { gecer: true, mesaj: '' };
  }

  function dogrula() {
    var metin = metinKutusu.value;
    sayacKutusu.textContent = metin.length + ' / 300';
    var s = denetle(metin);
    uyariKutusu.hidden = !s.mesaj;
    uyariKutusu.textContent = s.mesaj;
    gonderDugme.disabled = !(s.gecer && kilitAcik());
    return s;
  }

  /* Issue gövdesi: sabit şablon. Runner yalnız "## Pusula isteği" ile "---" arasını istek olarak okur. */
  function govdeOlustur(metin) {
    return '<!-- arsygt:pusula-talep sema=1 -->\n## Pusula isteği\n\n' + metin + '\n\n---\nİmza: Geliştirici sayfası (sürüm ' + SURUM + ')';
  }

  function durumYaz(tur, metin) {
    durumKutusu.setAttribute('data-tur', tur);
    durumKutusu.textContent = metin;
  }

  function gonder() {
    var s = dogrula();
    if (!s.gecer || !kilitAcik()) return;
    var metin = metinKutusu.value.trim();
    gonderDugme.disabled = true;
    durumYaz('surer', 'İşlem sürüyor…');
    window.ArsyKilit.issueAc('[pusula-talep] ' + metin.slice(0, 60), govdeOlustur(metin), 'pusula-talep')
      .then(function (issue) {
        var d = oku();
        d.gecmis.unshift({ no: issue.number, metin: metin, zaman: new Date().toISOString(), durum: 'gonderildi' });
        d.gecmis = d.gecmis.slice(0, 30);
        d.bekleyen = { no: issue.number, zaman: Date.now() };
        yaz(d);
        metinKutusu.value = '';
        dogrula();
        gecmisCiz();
        durumYenile();
      })
      .catch(function () {
        durumYaz('hata', 'Olmadı: istek gönderilemedi. Birazdan tekrar dene.');
        dogrula();
      });
  }

  /* Son isteği geri al: son yayından önceki hâle dönmesi için issue'ya "geri al" yazılır. */
  function geriAl() {
    var d = oku();
    var k = d.gecmis[0];
    if (!k || !kilitAcik()) return;
    geriDugme.disabled = true;
    window.ArsyKilit.yorumEkle(k.no, 'geri al')
      .then(function () { k.durum = 'geri_alma_istendi'; yaz(d); gecmisCiz(); durumYaz('surer', 'Geri alma istendi. Birazdan önceki hâle döner.'); })
      .catch(function () { durumYaz('hata', 'Olmadı: geri alma gönderilemedi.'); geriDugme.disabled = false; });
  }

  var DURUM_ETIKET = { gonderildi: 'Gönderildi', geri_alma_istendi: 'Geri alma istendi', geri_alindi: 'Geri alındı' };
  function gecmisCiz() {
    var d = oku();
    gecmisListe.textContent = '';
    if (!d.gecmis.length) { gecmisListe.appendChild(el('li', { class: 'pusula-bos' }, 'Henüz istek yok.')); }
    d.gecmis.forEach(function (k) {
      var li = el('li');
      li.appendChild(el('span', { class: 'pusula-kisa' }, k.metin.length > 90 ? k.metin.slice(0, 90) + '…' : k.metin));
      var t = new Date(k.zaman);
      li.appendChild(el('span', { class: 'pusula-kucuk' }, (DURUM_ETIKET[k.durum] || k.durum) + ' · ' + (isNaN(t) ? '' : t.toLocaleString('tr-TR'))));
      gecmisListe.appendChild(li);
    });
    geriDugme.disabled = !(d.gecmis.length && d.gecmis[0].durum === 'gonderildi' && kilitAcik());
  }

  /* Durum metinleri: sade. Ayrıntı yalnız "Nasıl oldu?" altında. */
  function durumMetni(d) {
    if (!d || d.durum === 'kurulum_bekliyor') return { tur: 'bekliyor', metin: 'Kurulum bekliyor.' };
    switch (d.durum) {
      case 'plan': case 'yapim': case 'test': return { tur: 'surer', metin: 'İşlem sürüyor…' };
      case 'bitti': return { tur: 'tamam', metin: 'Bitti! Sayfayı yenile.' };
      case 'olmadi': return { tur: 'hata', metin: 'Olmadı: ' + (d.mesaj || 'kısa bir neden yok.') };
      case 'buyuk_onay': return { tur: 'buyuk', metin: 'Büyük iş: babanın onayı bekleniyor.' };
      case 'kuyrukta': return { tur: 'bekliyor', metin: 'Sıra bekliyor. ' + (d.mesaj || '') };
      case 'sinir': return { tur: 'bekliyor', metin: 'Bugünlük hak bitti. Yarın yeniden dene.' };
      case 'geri_alindi': return { tur: 'tamam', metin: 'Önceki hâline döndü. Sayfayı yenile.' };
      default: return { tur: 'bekliyor', metin: 'Kurulum bekliyor.' };
    }
  }

  /* Gönderilen istek henüz çalıştırıcıya ulaşmadıysa (durum dosyasında o talep yok) "sıraya alındı" gösterilir.
     6 saat sonra düşer. */
  function bekleyenMetni(d) {
    var s = oku();
    var b = s.bekleyen;
    if (!b) return null;
    if (d && Number(d.talep_id) === Number(b.no)) { delete s.bekleyen; yaz(s); return null; }
    if (Date.now() - b.zaman > 6 * 3600 * 1000) { delete s.bekleyen; yaz(s); return null; }
    return { tur: 'bekliyor', metin: 'Sıraya alındı, birazdan başlıyor.' };
  }

  function durumYenile() {
    if (typeof fetch !== 'function') { durumYaz('bekliyor', 'Kurulum bekliyor.'); return; }
    fetch(DURUM_YOLU, { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('yok'); return r.json(); })
      .then(function (d) {
        var m = bekleyenMetni(d) || durumMetni(d);
        durumYaz(m.tur, m.metin);
        if (typeof d.kalan_gunluk === 'number') hakKutusu.textContent = 'Bugün kalan hak: ' + d.kalan_gunluk + ' / ' + GUNLUK_HAK;
      })
      .catch(function () {
        var m = bekleyenMetni(null);
        if (m) { durumYaz(m.tur, m.metin); return; }
        durumYaz('bekliyor', 'Kurulum bekliyor.');
      });
  }

  function baslat() {
    kur();
    if (suzgecHazir() === false && window.Suzgec && window.Suzgec.hazir) window.Suzgec.hazir.then(dogrula);
    if (window.ArsyKilit) window.ArsyKilit.hazir.then(function () { dogrula(); durumYenile(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', baslat);
  else baslat();
})();
