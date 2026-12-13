/* YatayZeka girişi: şifre bir kez sorulur, doğruysa tarayıcıda hatırlanır (localStorage; çıkışta silinir).
   veri/kilit.json = {tuz, tur, iv, sifreli} (base64). Şifre → PBKDF2-SHA256 (>=600k) → AES-GCM; içindeki dar belirteç
   yalnız özel istek deposunda Issues okuma/yazma yetkisi taşır. kilit.json herkese açıktır: gerçek sınır GitHub yetkisidir.
   Kullanım: YzKilit.hazir.then(d => d.kurulum); YzKilit.acik(); YzKilit.girisDene(sifre); YzKilit.api(yol, yontem, govde). */
(function (kok) {
  'use strict';
  var ANAHTAR = 'yz.kilit.v1', DENEME = 'yz.kilit.deneme';
  var src = (document.currentScript && document.currentScript.src) || '';
  var kilitAdres = src ? src.replace(/js\/kilit\.js(\?.*)?$/, 'veri/kilit.json') : 'veri/kilit.json';
  var sinirAdres = src ? src.replace(/js\/kilit\.js(\?.*)?$/, '.runner/sinirlar.json') : '.runner/sinirlar.json';
  var kurulum = false;

  function b64(s) { var bin = atob(s), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
  function depoOku(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function depoYaz(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* depolama kapalı */ } }

  var hazir = fetch(kilitAdres, { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw new Error('yok'); return r.json(); })
    .then(function (j) { if (!j || !j.tuz || !j.iv || !j.sifreli || !(j.tur >= 600000)) throw new Error('bozuk'); kurulum = true; return j; })
    .catch(function () { kurulum = false; return null; })
    .then(function (j) { return { kurulum: kurulum, kilit: j }; });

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
      var k = d.kilit;
      return crypto.subtle.importKey('raw', new TextEncoder().encode(String(sifre || '')), 'PBKDF2', false, ['deriveKey'])
        .then(function (a) { return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(k.tuz), iterations: k.tur, hash: 'SHA-256' }, a, { name: 'AES-GCM', length: 256 }, false, ['decrypt']); })
        .then(function (aes) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(k.iv) }, aes, b64(k.sifreli)); })
        .then(function (buf) { depoYaz(DENEME, null); depoYaz(ANAHTAR, { b: new TextDecoder().decode(buf) }); return { ok: true }; },
          function () {
            var n = ((depoOku(DENEME) || {}).n || 0) + 1, s = Math.pow(2, Math.min(n - 1, 10));
            depoYaz(DENEME, { n: n, sonraki: Date.now() + s * 1000 });
            return { ok: false, neden: 'yanlis', sonraki: s };
          });
    });
  }

  function belirtec() { var d = depoOku(ANAHTAR); return d && d.b ? d.b : null; }
  function acik() { return !!belirtec(); }
  function cikis() { depoYaz(ANAHTAR, null); }

  var depoSoz = null;
  function istekDepo() {
    if (!depoSoz) depoSoz = fetch(sinirAdres, { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('sinir'); return r.json(); })
      .then(function (d) { if (!d || !/^[\w.-]+\/[\w.-]+$/.test(d.istek_deposu || '')) throw new Error('sinir'); return d.istek_deposu; });
    return depoSoz;
  }
  /* Yalnız özel istek deposuna: api('/issues', 'POST', {...}) */
  function api(yol, yontem, govde) {
    var b = belirtec();
    if (!b) return Promise.reject(new Error('kilit'));
    return istekDepo().then(function (depo) {
      return fetch('https://api.github.com/repos/' + depo + yol, {
        method: yontem || 'GET',
        headers: { 'Accept': 'application/vnd.github+json', 'Authorization': 'Bearer ' + b, 'X-GitHub-Api-Version': '2022-11-28', 'Content-Type': 'application/json' },
        body: govde ? JSON.stringify(govde) : undefined,
        cache: 'no-store'
      }).then(function (r) { if (!r.ok) { var e = new Error('gh ' + r.status); e.durum = r.status; throw e; } return r.json(); });
    });
  }

  kok.YzKilit = { hazir: hazir, kurulumVar: function () { return kurulum; }, acik: acik, belirtec: belirtec, girisDene: girisDene, cikis: cikis, bekleme: bekleme, api: api, istekDepo: istekDepo };
})(window);
