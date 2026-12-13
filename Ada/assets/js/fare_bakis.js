
(function () {
  'use strict';
  var HIZ = [{ ad: 'Yavaş', k: 0.0012 }, { ad: 'Orta', k: 0.0022 }, { ad: 'Hızlı', k: 0.0036 }];
  window.FareBakis = function (o) {
    var t = o.tuval, bos = { kilitli: function () { return false; }, yakala: function () {}, iste: function () {}, birak: function () {} };
    var dokun = matchMedia('(pointer:coarse)').matches && !matchMedia('(pointer:fine)').matches;
    if (!t || !t.requestPointerLock || dokun) return bos;
    var hiz = 1; try { hiz = Math.min(2, Math.max(0, +(localStorage.getItem('mad_fare_hiz') || 1))); } catch (e) {  }
    var kilit = false, geriAl = false, ilkKez = true, gizleT = 0;
    var cip = document.createElement('div'); cip.className = 'fb-cip'; cip.hidden = true;
    cip.innerHTML = '<span class="fb-yazi"></span><button type="button" class="fb-hiz" title="Fare duyarlılığı"></button>';
    document.body.appendChild(cip);
    var yazi = cip.querySelector('.fb-yazi'), hizDug = cip.querySelector('.fb-hiz');
    function hizYaz() { hizDug.textContent = 'Fare: ' + HIZ[hiz].ad; }
    hizYaz();
    hizDug.addEventListener('click', function (e) { e.stopPropagation(); hiz = (hiz + 1) % 3; hizYaz(); try { localStorage.setItem('mad_fare_hiz', String(hiz)); } catch (x) {  } });
    function goster(metin, sure) {
      yazi.textContent = metin; cip.hidden = false; clearTimeout(gizleT);
      if (sure) gizleT = setTimeout(function () { cip.hidden = true; }, sure);
    }
    function yakala() {
      if (kilit || !o.aktif()) return;
      try { var p = t.requestPointerLock(); if (p && p.catch) p.catch(function () {  }); } catch (e) {  }
    }
    function birak(geri) { geriAl = !!geri; if (kilit && document.exitPointerLock) document.exitPointerLock(); }
    document.addEventListener('pointerlockchange', function () {
      var once = kilit; kilit = document.pointerLockElement === t;
      document.body.classList.toggle('fb-kilitli', kilit);
      if (kilit) {
        if (ilkKez) { ilkKez = false; goster('Fare = bakış · Esc = imleç' + (o.kisayol ? ' · ' + o.kisayol : ''), 5000); } else cip.hidden = true;
      } else if (once && o.aktif()) goster('Tıkla = fare bakışı' + (o.kisayol ? ' · ' + o.kisayol : ''), 0);
      else cip.hidden = true;
    });
    t.addEventListener('click', function () { if (!kilit && o.aktif()) yakala(); });
    document.addEventListener('mousemove', function (e) {
      if (!kilit) return;
      var dx = e.movementX || 0, dy = e.movementY || 0;
      if (Math.abs(dx) > 400 || Math.abs(dy) > 400) return; 
      o.donus(dx * HIZ[hiz].k, dy * HIZ[hiz].k);
    });
    document.addEventListener('keydown', function (e) { if (kilit && e.code === 'Tab') { e.preventDefault(); birak(false); } }, true);
    setInterval(function () {
      var a = o.aktif();
      if (kilit && !a) birak(true);
      else if (!kilit && geriAl && a) { geriAl = false; yakala(); }
      else if (!kilit && !a && !cip.hidden && !gizleT) cip.hidden = true;
    }, 150);
    
    return { kilitli: function () { return kilit; }, yakala: yakala, iste: function () { geriAl = true; yakala(); }, birak: function () { birak(false); } };
  };
})();
