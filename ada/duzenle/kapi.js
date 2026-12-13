/* Geliştirici girişi ekranı: şifre bir kez sorulur (Atölye, Ayarlar ve Pusula için). Kilit kurulu değilse
   ekran "Kurulum bekliyor" der; yerel Atölye yine çalışır. Mantık ArsyKilit'te (../js/kilit.js). */
(function () {
  'use strict';
  var kapi = document.getElementById('gkKapi'), mesaj = document.getElementById('gkMesaj');
  var sifre = document.getElementById('gkSifre'), gir = document.getElementById('gkGir'), cikis = document.getElementById('atCikis');
  if (!window.ArsyKilit) return;

  function acikGoster() {
    kapi.hidden = true;
    cikis.hidden = false;
  }
  function kapiGoster(metin) {
    kapi.hidden = false;
    cikis.hidden = true;
    mesaj.textContent = metin || 'Şifreyi bir kez yaz; bu tarayıcı hatırlar.';
    sifre.value = '';
    sifre.focus();
  }

  function dene() {
    var s = sifre.value;
    if (!s) { mesaj.textContent = 'Şifreyi yaz.'; return; }
    gir.disabled = true;
    window.ArsyKilit.girisDene(s).then(function (r) {
      gir.disabled = false;
      if (r.ok) return acikGoster();
      if (r.neden === 'bekle') return (mesaj.textContent = 'Çok denedin. ' + r.bekle + ' sn sonra tekrar dene.');
      if (r.neden === 'kurulum') return kapiGoster('Kurulum bekliyor. Yerel Atölye çalışır.');
      mesaj.textContent = 'Şifre yanlış. Tekrar dene.';
      sifre.value = '';
      sifre.focus();
    });
  }

  gir.addEventListener('click', dene);
  sifre.addEventListener('keydown', function (e) { if (e.key === 'Enter') dene(); });
  cikis.addEventListener('click', function () { window.ArsyKilit.cikis(); location.reload(); });

  window.ArsyKilit.hazir.then(function (d) {
    if (!d.kurulum) {
      mesaj.textContent = 'Kurulum bekliyor. Yerel Atölye çalışır; yayın Geliştirici girişi kurulunca açılır.';
      kapi.hidden = true;
      return;
    }
    if (window.ArsyKilit.acik()) return acikGoster();
    kapiGoster();
  });
})();
