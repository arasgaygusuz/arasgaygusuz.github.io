
(function (kok) {
    'use strict';

    var KARTLAR = {
        kaz: { ad: 'Toprağı kaz', ipucu: 'Tohum, önce toprak hazır olunca konur.' },
        tohum: { ad: 'Tohumu koy', ipucu: 'Tohum, çukur açıldıktan sonra konur.' },
        ortu: { ad: 'Toprağı ört', ipucu: 'Toprak, tohum konduktan sonra örtülür.' },
        sula: { ad: 'Suyu ver', ipucu: 'Su, tohum örtüldükten sonra verilir.' },
        gunes: { ad: 'Güneşte bekle', ipucu: 'Güneş, suyun ardından tohumu ısıtır.' },
        filiz: { ad: 'Filiz çıkar', ipucu: 'Filiz en son çıkar.' }
    };
    var SIRA = ['kaz', 'tohum', 'ortu', 'sula', 'gunes', 'filiz'];

    function kartSeti(n) {
        var k = Math.max(3, Math.min(6, n | 0));
        return SIRA.slice(0, k);
    }

    function karistir(liste, tohum) {
        var a = liste.slice();
        var s = (tohum | 0) || 7;
        for (var i = a.length - 1; i > 0; i--) {
            s = (s * 1103515245 + 12345) & 0x7fffffff;
            var j = s % (i + 1);
            var t = a[i]; a[i] = a[j]; a[j] = t;
        }
        var dogruMu = a.every(function (v, i) { return v === liste[i]; });
        if (dogruMu && a.length > 1) {
            var x = a[0]; a[0] = a[1]; a[1] = x;
        }
        return a;
    }

    function ilkYanlis(secilen, dogru) {
        for (var i = 0; i < dogru.length; i++) {
            if (secilen[i] !== dogru[i]) { return i; }
        }
        return -1;
    }

    function kartlariBol(kartlar, uyeSayisi) {
        var n = Math.max(1, uyeSayisi | 0);
        var parca = [];
        for (var i = 0; i < n; i++) { parca.push([]); }
        kartlar.forEach(function (k, i) { parca[i % n].push(k); });
        return parca;
    }

    function geriBildirim(yanlisSayisi) {
        if (yanlisSayisi >= 3) { return 'goster'; }
        if (yanlisSayisi === 2) { return 'ipucu'; }
        return 'yanlis';
    }

    function cizKart(g, id, w, h) {
        var sx = w / 120, sy = h / 90;
        g.save();
        g.scale(sx, sy);
        g.fillStyle = '#fff8e8'; g.fillRect(0, 0, 120, 90);
        var toprak = function () {
            g.fillStyle = '#b98a5e'; g.fillRect(0, 62, 120, 28);
            g.fillStyle = '#9c6f45'; g.fillRect(0, 62, 120, 3);
        };
        g.lineCap = 'round'; g.lineJoin = 'round';
        if (id === 'kaz') {
            toprak();
            g.strokeStyle = '#6b4f2e'; g.lineWidth = 4;
            g.beginPath(); g.moveTo(44, 16); g.lineTo(62, 58); g.stroke();
            g.fillStyle = '#8a94a0'; g.beginPath(); g.moveTo(56, 56); g.lineTo(72, 56); g.lineTo(66, 72); g.lineTo(52, 66); g.closePath(); g.fill();
        } else if (id === 'tohum') {
            toprak();
            g.fillStyle = '#5a3c20'; g.beginPath(); g.ellipse(60, 66, 12, 5, 0, 0, Math.PI * 2); g.fill();
            g.fillStyle = '#c28a4b'; g.beginPath(); g.ellipse(60, 40, 7, 5, 0, 0, Math.PI * 2); g.fill();
            g.strokeStyle = '#3d6b8a'; g.lineWidth = 3;
            g.beginPath(); g.moveTo(60, 50); g.lineTo(60, 56); g.moveTo(56, 53); g.lineTo(60, 57); g.lineTo(64, 53); g.stroke();
        } else if (id === 'ortu') {
            toprak();
            g.fillStyle = '#7c5a36'; g.beginPath(); g.ellipse(60, 62, 30, 11, 0, Math.PI, 0); g.fill();
            g.fillStyle = '#b98a5e'; g.beginPath(); g.ellipse(60, 66, 26, 6, 0, 0, Math.PI * 2); g.fill();
        } else if (id === 'sula') {
            toprak();
            g.fillStyle = '#4aa3c9'; g.fillRect(36, 40, 32, 22);
            g.strokeStyle = '#4aa3c9'; g.lineWidth = 4;
            g.beginPath(); g.moveTo(68, 50); g.lineTo(86, 34); g.stroke();
            g.beginPath(); g.arc(50, 36, 10, Math.PI, 0); g.stroke();
            g.fillStyle = '#4aa3c9';
            [[92, 48], [96, 60], [88, 66]].forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], 3.5, 0, Math.PI * 2); g.fill(); });
        } else if (id === 'gunes') {
            toprak();
            g.fillStyle = '#ffcf4a'; g.beginPath(); g.arc(60, 32, 13, 0, Math.PI * 2); g.fill();
            g.strokeStyle = '#f2a900'; g.lineWidth = 3;
            for (var a = 0; a < 8; a++) {
                var t = a * Math.PI / 4;
                g.beginPath(); g.moveTo(60 + Math.cos(t) * 18, 32 + Math.sin(t) * 18); g.lineTo(60 + Math.cos(t) * 24, 32 + Math.sin(t) * 24); g.stroke();
            }
        } else if (id === 'filiz') {
            toprak();
            g.strokeStyle = '#4c9a3a'; g.lineWidth = 4;
            g.beginPath(); g.moveTo(60, 64); g.lineTo(60, 36); g.stroke();
            g.fillStyle = '#6cc24a';
            g.beginPath(); g.ellipse(50, 40, 10, 5, -0.5, 0, Math.PI * 2); g.fill();
            g.beginPath(); g.ellipse(70, 34, 10, 5, 0.5, 0, Math.PI * 2); g.fill();
        }
        g.restore();
    }

    function kur(kapsayici, ayar) {
        var dogru = ayar.kartlar.slice();
        var n = dogru.length;
        var yanlisSayisi = 0;
        var secili = null;          
        var yerler = new Array(n).fill(null);
        var havuz = karistir(dogru, ayar.tohum || 7);
        var bitti = false;

        kapsayici.innerHTML = '';
        kapsayici.classList.add('aa-sirala');
        var baslik = document.createElement('div'); baslik.className = 'aa-sirala-baslik';
        baslik.textContent = 'Resimleri doğru sıraya dizin';
        kapsayici.appendChild(baslik);

        var sira = document.createElement('div'); sira.className = 'aa-sirala-sira';
        sira.setAttribute('role', 'list');
        var yuvalar = [];
        for (var i = 0; i < n; i++) {
            var y = document.createElement('div');
            y.className = 'aa-sirala-yuva'; y.setAttribute('role', 'listitem'); y.dataset.i = String(i);
            var no = document.createElement('span'); no.className = 'aa-sirala-no'; no.textContent = String(i + 1);
            y.appendChild(no);
            sira.appendChild(y); yuvalar.push(y);
        }
        kapsayici.appendChild(sira);

        var geri = document.createElement('div'); geri.className = 'aa-sirala-geri'; geri.setAttribute('aria-live', 'polite');
        kapsayici.appendChild(geri);

        var uyeler = kartlariBol(havuz, ayar.uyeSayisi || 1);
        var havuzKap = document.createElement('div'); havuzKap.className = 'aa-sirala-havuz';
        var kartEl = {};
        uyeler.forEach(function (parca, u) {
            var grup = document.createElement('div'); grup.className = 'aa-sirala-grup';
            if (uyeler.length > 1) {
                var etiket = document.createElement('div'); etiket.className = 'aa-sirala-uye';
                etiket.textContent = 'Üye ' + (u + 1);
                grup.appendChild(etiket);
            }
            parca.forEach(function (id) {
                var el = document.createElement('div');
                el.className = 'aa-sirala-kart'; el.dataset.id = id; el.tabIndex = 0;
                el.setAttribute('role', 'button');
                el.setAttribute('aria-label', KARTLAR[id].ad);
                var cv = document.createElement('canvas'); cv.width = 240; cv.height = 180; cv.className = 'aa-sirala-resim';
                cizKart(cv.getContext('2d'), id, 240, 180);
                el.appendChild(cv);
                grup.appendChild(el);
                kartEl[id] = el;
            });
            havuzKap.appendChild(grup);
        });
        kapsayici.appendChild(havuzKap);

        function yuvayaKoy(id, i) {
            var eski = yerler.indexOf(id);
            if (eski >= 0) { yerler[eski] = null; }
            if (yerler[i]) { yerler[i] = null; }
            yerler[i] = id;
            yenile(true);
        }
        function yenile(kontrol) {
            yuvalar.forEach(function (y, i) {
                y.classList.remove('aa-sirala-yanlis');
                var id = yerler[i];
                var mevcut = y.querySelector('.aa-sirala-tutulan');
                if (mevcut) { y.removeChild(mevcut); }
                y.classList.toggle('aa-sirala-dolu', !!id);
                if (id) {
                    var cv = document.createElement('canvas'); cv.width = 240; cv.height = 180; cv.className = 'aa-sirala-tutulan';
                    cizKart(cv.getContext('2d'), id, 240, 180);
                    y.appendChild(cv);
                }
            });
            Object.keys(kartEl).forEach(function (id) {
                kartEl[id].classList.toggle('aa-sirala-kullanildi', yerler.indexOf(id) >= 0);
                kartEl[id].classList.toggle('aa-sirala-secili', secili === id);
            });
            if (kontrol && yerler.every(function (v) { return v !== null; })) { kontrolEt(); }
        }

        function geriYaz(metin, sinif) {
            geri.textContent = metin || '';
            geri.className = 'aa-sirala-geri' + (sinif ? ' ' + sinif : '');
        }

        function kontrolEt() {
            if (bitti) { return; }
            var k = ilkYanlis(yerler, dogru);
            if (k < 0) {
                bitti = true;
                yuvalar.forEach(function (y) { y.classList.add('aa-sirala-dogru'); });
                geriYaz('Doğru sıra! Harika.', 'aa-sirala-tamam');
                if (ayar.onBitti) { ayar.onBitti(); }
                return;
            }
            yanlisSayisi++;
            yuvalar.forEach(function (y, i) { y.classList.toggle('aa-sirala-yanlis', yerler[i] !== dogru[i]); });
            var tur = geriBildirim(yanlisSayisi);
            if (tur === 'goster') {
                
                var yer = yerler.indexOf(dogru[k]);
                if (yer >= 0) { yerler[yer] = null; }
                yerler[k] = dogru[k];
                yanlisSayisi = 0;
                yenile(false);
                geriYaz('Bu adım yerine kondu: ' + KARTLAR[dogru[k]].ad + '. Sıradaki adımlara geçin.', 'aa-sirala-goster');
                return;
            }
            if (tur === 'ipucu') {
                
                yerler[k] = null;
                var konum = yerler.indexOf(dogru[k]);
                if (konum >= 0) { yerler[konum] = null; }
                yenile(false);
                if (kartEl[dogru[k]]) { kartEl[dogru[k]].classList.add('aa-sirala-ipucu'); }
                geriYaz('İpucu: ' + KARTLAR[dogru[k]].ipucu, 'aa-sirala-ipucu-kutu');
                return;
            }
            geriYaz('Sıra henüz tam değil. Kırmızı işaretli adımlara bakın: ' + KARTLAR[dogru[k]].ipucu, 'aa-sirala-yanlis-kutu');
        }

        Object.keys(kartEl).forEach(function (id) {
            var el = kartEl[id];
            el.addEventListener('click', function () {
                if (yerler.indexOf(id) >= 0 || bitti) { return; }
                kartEl[id].classList.remove('aa-sirala-ipucu');
                secili = secili === id ? null : id;
                yenile(false);
            });
            el.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); }
            });
            el.addEventListener('pointerdown', function (e) { surukBasla(e, id); });
        });
        yuvalar.forEach(function (y, i) {
            y.addEventListener('click', function () {
                if (bitti) { return; }
                if (secili) { yuvayaKoy(secili, i); secili = null; }
                else if (yerler[i]) { var t = yerler[i]; yerler[i] = null; secili = t; yenile(false); }
            });
        });

        var surukleme = null;
        function surukBasla(e, id) {
            if (yerler.indexOf(id) >= 0 || bitti) { return; }
            surukleme = { id: id, x0: e.clientX, y0: e.clientY, hayalet: null, basladi: false };
        }
        document.addEventListener('pointermove', function (e) {
            if (!surukleme) { return; }
            if (!surukleme.basladi && Math.hypot(e.clientX - surukleme.x0, e.clientY - surukleme.y0) < 8) { return; }
            if (!surukleme.basladi) {
                surukleme.basladi = true;
                var h = kartEl[surukleme.id].cloneNode(true);
                h.classList.add('aa-sirala-hayalet');
                document.body.appendChild(h);
                surukleme.hayalet = h;
            }
            surukleme.hayalet.style.left = (e.clientX - 60) + 'px';
            surukleme.hayalet.style.top = (e.clientY - 45) + 'px';
        });
        document.addEventListener('pointerup', function (e) {
            if (!surukleme) { return; }
            var s = surukleme; surukleme = null;
            if (s.hayalet) { s.hayalet.remove(); }
            if (!s.basladi) { return; }   
            var hedef = document.elementFromPoint(e.clientX, e.clientY);
            var yuva = hedef && hedef.closest ? hedef.closest('.aa-sirala-yuva') : null;
            if (yuva) { secili = null; yuvayaKoy(s.id, parseInt(yuva.dataset.i, 10)); }
        });

        yenile(false);
        return {
            dogruMu: function () { return bitti; },
            yanlisSayisi: function () { return yanlisSayisi; },
            yerler: function () { return yerler.slice(); }
        };
    }

    var api = {
        KARTLAR: KARTLAR, SIRA: SIRA, kartSeti: kartSeti, karistir: karistir, ilkYanlis: ilkYanlis,
        kartlariBol: kartlariBol, geriBildirim: geriBildirim, kur: kur
    };
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    } else {
        kok.AdaSirala = api;
    }
})(typeof window !== 'undefined' ? window : globalThis);
