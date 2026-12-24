/* Geliştirici girişi: şifre bir kez sorulur, doğruysa tarayıcıda hatırlanır (localStorage, çıkışta silinir).
   Veri: arsygt/veri/kilit.json = {tuz, tur, iv, sifreli} (base64). Şifre → PBKDF2-SHA256 → AES-GCM çözer.
   Bu bir güvenlik duvarı değildir: kilit.json herkese açıktır; gerçek sınır GitHub yetkisi ve Actions kurallarıdır.
   Kullanım: ArsyKilit.hazir.then(function (d) { d.kurulum; ArsyKilit.acik(); ArsyKilit.girisDene(sifre); ArsyKilit.belirtec(); })
   Kayıt anahtarları: arsygt.kilit.v1 (açıkken {b: belirteç}), arsygt.kilit.deneme ({n, sonraki}). */
(function (kok) {
  'use strict';
  var ANAHTAR = 'arsygt.kilit.v1', DENEME = 'arsygt.kilit.deneme';
  var kilitAdres = null;
  var kurulum = false;

  function b64(s) { var bin = atob(s), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
  function depoOku(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function depoYaz(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* depolama kapalı */ } }

  var hazir = (function () {
    var src = (document.currentScript && document.currentScript.src) || '';
    kilitAdres = src ? src.replace(/js\/kilit\.js(\?.*)?$/, 'veri/kilit.json') : 'veri/kilit.json';
    return fetch(kilitAdres, { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('yok'); return r.json(); })
      .then(function (j) {
        if (!j || !j.tuz || !j.iv || !j.sifreli || !(j.tur >= 600000)) throw new Error('bozuk');
        kurulum = true; return j;
      })
      .catch(function () { kurulum = false; return null; })
      .then(function (j) { return { kurulum: kurulum, kilit: j }; });
  })();

  function bekleme() {
    var d = depoOku(DENEME);
    if (!d || !d.sonraki) return 0;
    return Math.max(0, Math.ceil((d.sonraki - Date.now()) / 1000));
  }

  function girisDene(sifre) {
    var kalan = bekleme();
    if (kalan > 0) return Promise.resolve({ ok: false, bekle: kalan, neden: 'bekle' });
    return hazir.then(function (d) {
      if (!d.kurulum || !d.kilit) return { ok: false, neden: 'kurulum' };
      if (!window.crypto || !crypto.subtle) return { ok: false, neden: 'tarayici' };
      var k = d.kilit, tur = k.tur;
      var enc = new TextEncoder();
      return crypto.subtle.importKey('raw', enc.encode(String(sifre || '')), 'PBKDF2', false, ['deriveKey'])
        .then(function (anahtar) {
          return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(k.tuz), iterations: tur, hash: 'SHA-256' },
            anahtar, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
        })
        .then(function (aes) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(k.iv) }, aes, b64(k.sifreli)); })
        .then(function (buf) {
          var belirtec = new TextDecoder().decode(buf);
          depoYaz(DENEME, null);
          depoYaz(ANAHTAR, { b: belirtec });
          return { ok: true };
        }, function () {
          var n = ((depoOku(DENEME) || {}).n || 0) + 1;
          depoYaz(DENEME, { n: n, sonraki: Date.now() + Math.pow(2, Math.min(n - 1, 10)) * 1000 });
          return { ok: false, neden: 'yanlis', sonraki: Math.pow(2, Math.min(n - 1, 10)) };
        });
    });
  }

  function acik() { var d = depoOku(ANAHTAR); return !!(d && d.b); }
  function belirtec() { var d = depoOku(ANAHTAR); return d && d.b ? d.b : null; }
  function cikis() { depoYaz(ANAHTAR, null); }

  /* GitHub istekleri: yalnız kilit açıkken; belirteç yalnız istek deposuna ve yalnız Issues yazma için.
     İstekler (geliştiricinin metni) ÖZEL istek deposunda açılır; adı sinirlar.json "istek_deposu" alanındadır (tek kaynak). */
  /* Kök klasör adı koda gömülü değil: yol bu betiğin konumundan (…/<klasör>/js/kilit.js) türetilir. */
  var SINIR_YOLU = (function () { var c = document.currentScript; try { return new URL('../.runner/sinirlar.json', c && c.src ? c.src : location.href).pathname; } catch (e) { return '../.runner/sinirlar.json'; } })();
  var istekDepoSoz = null;
  function istekDepo() {
    if (!istekDepoSoz) istekDepoSoz = fetch(SINIR_YOLU, { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('sinir'); return r.json(); })
      .then(function (d) { if (!d || !d.istek_deposu) throw new Error('sinir'); return d.istek_deposu; });
    return istekDepoSoz;
  }
  function gh(depo, yol, govde) {
    var b = belirtec();
    if (!b) return Promise.reject(new Error('kilit'));
    return fetch('https://api.github.com/repos/' + depo + yol, {
      method: govde ? 'POST' : 'GET',
      headers: { 'Accept': 'application/vnd.github+json', 'Authorization': 'Bearer ' + b, 'X-GitHub-Api-Version': '2022-11-28', 'Content-Type': 'application/json' },
      body: govde ? JSON.stringify(govde) : undefined
    }).then(function (r) { if (!r.ok) throw new Error('gh ' + r.status); return r.json(); });
  }
  function issueAc(baslik, govde, etiket) {
    return istekDepo().then(function (depo) { return gh(depo, '/issues', { title: baslik, body: govde, labels: [etiket] }); });
  }
  function yorumEkle(no, metin) {
    return istekDepo().then(function (depo) { return gh(depo, '/issues/' + no + '/comments', { body: metin }); });
  }

  kok.ArsyKilit = { hazir: hazir, kurulumVar: function () { return kurulum; }, acik: acik, belirtec: belirtec,
    girisDene: girisDene, cikis: cikis, bekleme: bekleme, issueAc: issueAc, yorumEkle: yorumEkle, istekDepo: istekDepo };
})(typeof window !== 'undefined' ? window : this);
