

export const SERGI_YOL = { x0: -244, x1: -86, z: 402, cz: 411 };

export const SERGI_TEZGAH = [
  { id: 'damla', x: -212, kategori: 'Araç ve simülasyon', ad: 'Damla Sayacı', il: 'Atölye 1', ekip: 'Damla Ekibi', karakter: 'Nil',
    sorun: 'Musluktan damlayan su fark edilmeden çok harcanıyor.',
    beceri: ['KB3.2 Problem Çözme', 'OB7 Veri Okuryazarlığı', 'Sistem Düşüncesi'],
    bilesen: ['Hayatın İçinden Sorun (HİS)', 'Problem ve alt problem'],
    yz: 'Yapay zekâ kullanılmadı.', renk: '#3d9bff', simge: 'damla',
    birlikte: null },
  { id: 'kus', x: -168, kategori: 'Oyun', ad: 'Kuş Yuvası Haritası', il: 'Atölye 2', ekip: 'Kanat Ekibi', karakter: 'Derin',
    sorun: 'Kuşların yuva yerleri bilinmediği için bahçe bakımı yuvaları bozuyor.',
    beceri: ['SDB2.2 İş Birliği', 'E2.5 Oyunseverlik'],
    bilesen: ['Hayatın İçinden Sorun (HİS)', 'Araştırma ve geliştirme'],
    yz: 'Yapay zekâ kullanılmadı.', renk: '#21b89c', simge: 'kus' },
  { id: 'pazar', x: -124, kategori: 'Araç ve simülasyon', ad: 'Pazar Hesap Tezgâhı', il: 'Atölye 3', ekip: 'Çarşı Ekibi', karakter: 'Lale',
    sorun: 'Pazarda fiyatlar değişince hangi ürünün daha uygun olduğunu görmek zorlaşıyor.',
    beceri: ['KB3.1 Karar Verme', 'OB7 Veri Okuryazarlığı'],
    bilesen: ['Problem ve alt problem', 'Araştırma ve geliştirme'],
    yz: 'Yapay zekâ kullanılmadı.', renk: '#ffd166', simge: 'kitap' }
];

export const GERI_BILDIRIM = [
  { id: 'begendim', simge: '♥', etiket: 'Beğendiğim bir şey' },
  { id: 'merak', simge: '?', etiket: 'Merak ettiğim bir şey' },
  { id: 'onerim', simge: '✎', etiket: 'Önerim' }
];

export const ETKINLIK_KALIP = {
  kule: { ad: 'Soru Kulesi', not: 'Tüm ekipler birlikte zirveye çıkmayı hedefler. Sorular sesli sorulur.' },
  magara: { ad: 'Bilmece Mağarası', not: 'Bilmece ekipçe çözülür. Işık, herkes birlikte durunca yanar.' },
  gelenek: { ad: 'Geleneksel oyun', not: 'Rol sayışmayla seçilir, oyun sırayla oynanır.' },
  atolye: { ad: 'Atölye Tezgâhı', not: 'Bir ekip kendi hayatından bir sorunu başka ekiplere verir.' }
};

export const ETKINLIK_PARSEL = [
  { id: 'p1', x: -95, z: 255, il: 'Parsel 1', kalip: 'kule', saat: ['14:00', '14:40'], kademe: 'Ortaokul' },
  { id: 'p2', x: -50, z: 262, il: 'Parsel 2', kalip: 'magara', saat: ['14:00', '14:40'], kademe: 'Ortaokul' },
  { id: 'p3', x: -140, z: 232, il: 'Parsel 3', kalip: 'gelenek', saat: ['16:00', '16:40'], kademe: 'İlkokul' }
];
export const PARSEL_YARI = 6.5;

export function sergiAlanMi(x, z, pay = 0) {
  if (x > SERGI_YOL.x0 - pay && x < SERGI_YOL.x1 + pay && Math.abs(z - SERGI_YOL.cz) < 3 + pay) return true;
  for (const p of ETKINLIK_PARSEL) if (Math.abs(x - p.x) < PARSEL_YARI + pay && Math.abs(z - p.z) < PARSEL_YARI + pay) return true;
  return false;
}

export const dakikaCevir = s => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(s || '')); return m ? +m[1] * 60 + +m[2] : null; };
export function parselAcikMi(p, dk) {
  const a = dakikaCevir(p.saat[0]), b = dakikaCevir(p.saat[1]);
  return dk != null && a != null && b != null && dk >= a && dk < b;
}

const ANAHTAR = 'macera_3b_sergi_v1';
export function sergiOku() {
  try { const d = JSON.parse(localStorage.getItem(ANAHTAR)); return d && Array.isArray(d.ziyaret) ? d : { ziyaret: [], geri: {} }; }
  catch (e) { return { ziyaret: [], geri: {} }; }
}
export function sergiYaz(d) { try { localStorage.setItem(ANAHTAR, JSON.stringify(d)); } catch (e) {  } }
