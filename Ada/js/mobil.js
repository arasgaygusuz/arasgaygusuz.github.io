/* Macera Adası mobil katmanı: kamera hassasiyeti, ekran kilidi, tam ekran uyumu, menü ekleri, jest engeli.
   Oyun girdisi (yüzen çubuk, kamera sürükleme) oyun.js'te; bu dosya yalnız ek davranışları ekler. */
(function () {
  'use strict';
  var ANAHTAR = 'arsygt.hassasiyet';
  var SEV = [{ ad: 'dusuk', etiket: 'Yavaş', c: 0.6 }, { ad: 'orta', etiket: 'Orta', c: 1 }, { ad: 'yuksek', etiket: 'Hızlı', c: 1.6 }];
  var KALITE_AD = { dusuk: 'Hafif', orta: 'Dengeli', yuksek: 'Zengin', pro: 'Pro' };
  var sev = 1;
  try { var k = localStorage.getItem(ANAHTAR); for (var i = 0; i < SEV.length; i++) if (SEV[i].ad === k) sev = i; } catch (e) { }

  window.MaceraMobil = { hassasiyet: function () { return SEV[sev].c; } };

  var KOK = document.getElementById('maKok');
  var fsOk = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  if (KOK) KOK.classList.add(fsOk ? 'ma-tam-var' : 'ma-tam-yok');

  /* Menüye iki ek: kamera hızı (kalıcı) ve görüntü kalitesi (oyundaki K kısayolunu taklit eder) */
  /* Menü, MaceraOrtak kurulunca (oyun modülü yüklenince) oluşur; hazır olana kadar yokla */
  var menuDene = 0;
  (function menuKurGec() {
    var mn = document.querySelector('.ma-menu');
    if (!mn) { if (++menuDene < 300) setTimeout(menuKurGec, 100); return; }
    menuEkle(mn);
  })();
  function menuEkle(mn) {
    var hiz = document.createElement('button'), gor = document.createElement('button');
    hiz.type = gor.type = 'button'; hiz.className = gor.className = 'ma-mob-m';
    var tk = mn.querySelector('[data-m=takildim]');
    mn.insertBefore(hiz, tk || null); mn.insertBefore(gor, tk || null);
    var hizYaz = function () { hiz.textContent = 'Kamera hızı: ' + SEV[sev].etiket; };
    var gorYaz = function () { var q = KOK && KOK.dataset.kalite; gor.textContent = 'Görüntü: ' + (KALITE_AD[q] || 'Dengeli') + ' (değiştir)'; };
    hizYaz(); gorYaz();
    hiz.addEventListener('click', function () {
      sev = (sev + 1) % SEV.length;
      try { localStorage.setItem(ANAHTAR, SEV[sev].ad); } catch (e) { }
      hizYaz(); mn.hidden = true;
    });
    gor.addEventListener('click', function () {
      document.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyK', bubbles: true }));
      mn.hidden = true; setTimeout(gorYaz, 0);
    });
  }

  /* Ekran kapanmasın: oyun sırasında Wake Lock; görünürlük değişince yeniden iste */
  var kilit = null, istek = false;
  function oyunda() { return !!(window.__ada3b && window.__ada3b.S && window.__ada3b.S.ekran === 'oyun'); }
  function kilitAl() {
    if (!('wakeLock' in navigator) || kilit || istek || document.visibilityState !== 'visible') return;
    istek = true;
    navigator.wakeLock.request('screen').then(function (l) {
      kilit = l; l.addEventListener('release', function () { kilit = null; });
    }).catch(function () { }).then(function () { istek = false; });
  }
  function kilitBirak() { if (kilit) { var l = kilit; kilit = null; l.release().catch(function () { }); } }
  setInterval(function () { if (oyunda()) kilitAl(); else kilitBirak(); }, 1000);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && oyunda()) kilitAl(); });

  /* Uzun basma menüsü ve iOS pinch-zoom kapalı; metin alanları hariç */
  document.addEventListener('contextmenu', function (e) {
    if (/INPUT|TEXTAREA/.test(e.target && e.target.tagName)) return;
    if (window.matchMedia && matchMedia('(pointer:coarse)').matches) e.preventDefault();
  });
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (t) {
    document.addEventListener(t, function (e) { e.preventDefault(); }, { passive: false });
  });
})();
