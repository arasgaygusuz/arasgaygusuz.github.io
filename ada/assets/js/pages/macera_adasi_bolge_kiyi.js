
(window.MaceraBolgeleri = window.MaceraBolgeleri || {}).kiyi = {
  id: 'kiyi',
  ad: 'Liman ve Kıyı Köyü',
  etap: 1,
  sinir: { sol: 175, sag: 4725, ust: -700, alt: 760 },
  dogus: { x: 380, y: 430 },
  ufuk: 300,
  bolumler: [
    { ad: 'Liman', x: 175, x2: 1040 },
    { ad: 'Kıyı Köyü', x: 1040, x2: 3880 },
    { ad: 'Su Evi', x: 3880, x2: 4740 }
  ],
  kat: [
    { x: 160, y: 430, w: 880, h: 26, c: 'iskele' },
    { x: 1040, y: 420, w: 30, h: 340, c: 'tas' },
    { x: 1070, y: 410, w: 30, h: 350, c: 'tas' },
    { x: 1100, y: 400, w: 840, h: 360, c: 'cimen' },
    { x: 1940, y: 520, w: 300, h: 240, c: 'dip' },
    { x: 2240, y: 400, w: 2520, h: 360, c: 'cimen' },
    { x: 3880, y: 172, w: 880, h: 108, c: 'suevi_tavan' },
    { x: 4722, y: 280, w: 40, h: 120, c: 'suevi_duvar' }
  ],
  platform: [
    { x: 452, y: 390, w: 44, c: 'sandik' },
    { x: 496, y: 390, w: 44, c: 'sandik' },
    { x: 474, y: 346, w: 44, c: 'sandik' },
    { x: 496, y: 302, w: 44, c: 'sandik' },            
    { x: 1250, y: 282, w: 230, c: 'teras' },
    { x: 2000, y: 418, w: 58, c: 'kaya' },
    { x: 2098, y: 404, w: 58, c: 'kaya' },
    { x: 2178, y: 420, w: 50, c: 'kaya' },
    { x: 2610, y: 200, w: 260, c: 'teras' },
    { x: 2652, y: 128, w: 48, c: 'baca' },             
    { x: 3108, y: 272, w: 160, c: 'iskele_dar' },
    { x: 3300, y: 252, w: 180, c: 'balkon' },
    { x: 3416, y: 104, w: 66, c: 'raf' },              
    { x: 3560, y: 290, w: 210, c: 'teras' }
  ],
  merdiven: [
    { x: 1488, y: 282, h: 118, c: 'merdiven' },
    { x: 2590, y: 200, h: 200, c: 'halat', alet: 'san' },
    { x: 3130, y: 272, h: 128, c: 'merdiven' }
  ],
  
  asansor: { x: 3486, w: 60, alt: 400, ust: 120, kol: 'cikrik', cikrik: { x: 3430, y: 400 } },
  su: [
    { x: 1940, y: 436, w: 300, h: 84 }
  ],
  dekor: [
    { t: 'tekne', x: 70, y: 452 },
    { t: 'bayrak', x: 300, y: 430, h: 240 }, 
    { t: 'fener_lamba', x: 410, y: 430 },
    { t: 'durbun', x: 522, y: 302 },
    { t: 'tabela', x: 620, y: 430, yazi: 'LİMAN' },
    { t: 'halat_kangal', x: 700, y: 430 },
    { t: 'posta_kutusu', x: 880, y: 430 },
    { t: 'pano', x: 975, y: 430, yazi: 'TOPLANMA YERİ' },
    { t: 'varil', x: 560, y: 430 },
    { t: 'fener_lamba', x: 1010, y: 430 },
    { t: 'ev', x: 1250, y: 400, w: 230, h: 118, kapi: '#2f6fb5', cicek: 1, ip: 1 },
    { t: 'bank', x: 1545, y: 400 },
    { t: 'agac', x: 1660, y: 400, s: 1.1 },
    { t: 'cesme', x: 1780, y: 400 },
    { t: 'tabela', x: 1880, y: 400, yazi: 'KIYI KÖYÜ' },
    { t: 'nilufer', x: 2060, y: 436 },
    { t: 'saz', x: 1950, y: 436 },
    { t: 'saz', x: 2222, y: 436 },
    { t: 'depo', x: 2330, y: 400 },
    { t: 'agac', x: 2520, y: 400, s: 0.9 },
    { t: 'ev', x: 2610, y: 400, w: 260, h: 200, kapi: '#c2553c', kat2: 1, cicek: 1 },
    { t: 'cati_tank', x: 2790, y: 200 },
    { t: 'bahce', x: 2910, y: 400, w: 160 },
    { t: 'agac', x: 3075, y: 400, s: 1.25 },
    { t: 'yel_degirmeni', x: 3300, y: 400 },
    { t: 'iskele_dar', x: 3108, y: 272, w: 160 },
    { t: 'ev', x: 3560, y: 400, w: 210, h: 110, kapi: '#2f8f6f', cicek: 1 },
    { t: 'kedi', x: 3700, y: 290 },
    { t: 'agac', x: 3820, y: 400, s: 1 },
    { t: 'suevi', x: 3880, y: 400, w: 860 },
    { t: 'pompa', x: 4610, y: 400 },
    { t: 'lamba_ic', x: 4100, y: 280 },
    { t: 'lamba_ic', x: 4500, y: 280 }
  ],
  npc: [
    { id: 'postaci', ad: 'Postacı', x: 830, y: 430, gorunum: 'postaci', yon: -1 },
    { id: 'nine', ad: 'Balıkçı Nine', x: 1560, y: 400, gorunum: 'nine', yon: -1 },
    { id: 'bahcivan', ad: 'Bahçıvan', x: 2990, y: 400, gorunum: 'bahcivan', yon: -1 }
  ],
  nesne: [
    { id: 'anahtar', tur: 'anahtar', x: 3446, y: 104 }
  ],
  kapi: [
    { id: 'kilit', x: 3920, y: 280, w: 26, h: 120, tur: 'kilit', bayrak: 'kapi_suevi', anahtar: 'anahtar' },
    { id: 'ikili', x: 4300, y: 280, w: 30, h: 120, tur: 'ikili', bayrak: 'kapi_ikili', kol: { x: 4225, y: 400 } }
  ],
  nokta: [
    { id: 'postaci', tur: 'gorev', x: 830, y: 430, etiket: 'Zarfı al', bayrak: 'zarf' },
    { id: 'nine', tur: 'bulgu', x: 1560, y: 400, bulgu: 'b_sos', etiket: 'Konuş', mini: 'harita' },
    { id: 'cesme', tur: 'sohbet', x: 1780, y: 400, etiket: 'Bak', metin: 'Çeşme kupkuru. Dün akşam da erkenden kurumuş.' },
    { id: 'depo', tur: 'bulgu', x: 2400, y: 400, bulgu: 'b_fen', etiket: 'Ölç', mini: 'depo' },
    { id: 'catitank', tur: 'bulgu', x: 2790, y: 200, bulgu: 'b_san', etiket: 'Damlaları say', mini: 'damla' },
    { id: 'bahcivan', tur: 'sohbet', x: 2990, y: 400, etiket: 'Konuş', metin: 'Bahçeleri öğlen sularım; o saatte su çok gidiyor.' },
    
    { id: 'ev1', tur: 'iz', x: 1309, y: 400, bayrak: 'iz1', etiket: 'Haritaya işle' },
    { id: 'ev2', tur: 'iz', x: 2675, y: 400, bayrak: 'iz2', etiket: 'Haritaya işle' },
    { id: 'ev3', tur: 'iz', x: 3616, y: 400, bayrak: 'iz3', etiket: 'Haritaya işle' },
    { id: 'cikrik', tur: 'kol', kol: 'cikrik', x: 3430, y: 400, etiket: 'Çıkrığı çevir' },
    { id: 'kilit', tur: 'kilit', x: 3896, y: 400, kapi: 'kilit', etiket: 'Anahtarı sok' },
    { id: 'kol', tur: 'kol', kol: 'ikili', x: 4225, y: 400, kapi: 'ikili', etiket: 'Kolu tut' },
    { id: 'kol_ic', tur: 'kol', kol: 'ikili_ic', x: 4374, y: 400, kapi: 'ikili', ic: 1, etiket: 'İç kolu tut' },
    
    { id: 'sw1', tur: 'salter', no: 0, x: 4428, y: 400, etiket: 'Şaltere bas' },
    { id: 'sw2', tur: 'salter', no: 1, x: 4462, y: 400, etiket: 'Şaltere bas' },
    { id: 'sw3', tur: 'salter', no: 2, x: 4496, y: 400, etiket: 'Şaltere bas' },
    { id: 'prob', tur: 'kol', kol: 'prob', alet: 'fen', x: 4690, y: 400, etiket: 'Probu tut' },
    { id: 'panel', tur: 'bulgu', x: 4545, y: 400, bulgu: 'b_bil', etiket: 'Kaydı oku', mini: 'kayit', gerek: 'salter' },
    
    { id: 'not_durbun', tur: 'not', x: 518, y: 302, metin: 'Dürbünle bakınca uzak tepede bir fener görünüyor. Işığı neden yanmıyor acaba?' },
    { id: 'not_kurbaga', tur: 'not', x: 2127, y: 404, metin: 'Nilüferin altında minik bir kurbağa saklanıyor. Göletin suyu onun da evi.' },
    { id: 'not_leylek', tur: 'not', x: 2676, y: 128, metin: 'Bacanın yanında leylek yuvası var. Leylekler her bahar aynı yuvaya döner.' },
    { id: 'not_ruzgar', tur: 'not', x: 3330, y: 252, metin: 'Gündüz rüzgâr denizden karaya eser; değirmenin kanatları bu yüzden denize bakar.' },
    { id: 'not_kedi', tur: 'not', x: 3700, y: 290, metin: 'Kedi gölgede uyuyor. Güneşte taşlar ısınır, gölge serin kalır.' }
  ],
  gorev: {
    
    sorun: 'Köyde bir şeyler değişti: çeşme akşamları susuyor, bahçelerde çiçekler soluyor. Gidip bakar mısınız?',
    sorunKisa: 'Çeşme akşamları susuyor',
    zarfKimden: 'Kıyı Köyü Muhtarlığı',
    
    bulgular: {
      b_sos: { dal: 'sos', kaynak: 'Balıkçı Nine', metin: 'Yazın köye misafir geliyor; nüfus {a} katına çıkıyor.', a: [2, 3] },
      b_fen: { dal: 'fen', kaynak: 'Su deposu', metin: 'Depo sabah dolu; akşam saat {a}\'{L} boşalıyor.', a: [16, 19] },
      b_san: { dal: 'san', kaynak: 'Çatı tankı', metin: 'Çatıdaki borudan dakikada {a} damla su kaçıyor.', a: [42, 90], kat: 6 },
      b_bil: { dal: 'bil', kaynak: 'Pompa kaydı', metin: 'Zamanlayıcı pompayı {a} saat açık bırakıyor; depo taşıyor.', a: [2, 4] },

      b_dis: { ekranDisi: true, olcum: true, kaynak: 'Okulumuzdan', baslik: 'Ekran dışı görev', gorevKisa: 'Okulda bir musluğu 10 saniye izleyin, damlaları sayın.',
        gorev: 'Öğretmeninizle okulda bir musluğu izleyin. 10 saniye boyunca damlaları sayın ve sayıyı not edin. Döndüğünüzde sayıyı girin.' }
    },
    defter: ['b_sos', 'b_fen', 'b_san', 'b_bil', 'b_dis'],
    
    secimler: {
      durum: { baslik: 'Köyde ne oluyor?', kaynak: 'Ekibin kararı', gorevKisa: 'Bulgulara bakın, ekipçe bir durum seçin.',
        gorev: 'Defterinizdeki bulgulara birlikte bakın. Sizce köyde ne oluyor? Konuşun ve bir durum seçin.',
        secenekler: ['Yazın nüfus artınca depodaki su yetmiyor.', 'Borulardan ve çatıdan su boşa kaçıyor.', 'Su Evi\'nin sırası karışık, su boşa taşıyor.'] }
    },
    adimlar: [
      { id: 'zarf', tamam: { bayrak: 'zarf' }, hedef: ['postaci'], rehber: 'adim_zarf', kisa: 'Postacının yanına gidin, E\'ye basın' },
      
      { id: 'gozlem', tamam: { bayraklar: ['b_sos', 'b_fen', 'b_san'], gerek: 3 }, hedef: ['nine', 'ev1', 'ev2', 'ev3', 'depo', 'catitank'], rehber: 'adim_gozlem', kisa: 'Gözlem defterine üç bulgu yazın',
        parca: {
          b_sos: { kisa: 'haritadaki üç evi işleyin', kisaAlt: 'Balıkçı Nine\'ye dönün', rehber: 'gozlem_b_sos', rehberAlt: 'gozlem_b_sos_don', alt: ['iz1', 'iz2', 'iz3'] },
          b_fen: { kisa: 'su deposunu ölçün', rehber: 'gozlem_b_fen' },
          b_san: { kisa: 'çatı tankındaki damlaları sayın', rehber: 'gozlem_b_san' }
        } },
      { id: 'anahtar', tamam: { bayrak: 'kapi_suevi' }, hedef: ['@anahtar', 'kilit'], rehber: 'adim_anahtar', kisa: 'Anahtar değirmenin rafında; çıkrığı çevirip kovayla yukarı çıkın, sonra Su Evi kilidine sokun' },
      { id: 'ikili', tamam: { bayrak: 'kapi_ikili' }, hedef: ['kol', '#ikili'], rehber: 'adim_ikili', kisa: 'Su Evi kapısında kolu tutun; biri geçince içerideki kolu tutun' },
      { id: 'salter', tamam: { bayrak: 'salter' }, hedef: ['#ikili', 'kol_ic', 'prob', 'sw2'], rehber: 'adim_salter', rehberTek: 'salter_solo', kisa: 'Probu ölçüm aletiyle tutun, şalterlere ışık sırasıyla basın' },
      { id: 'pompa', tamam: { bayrak: 'b_bil' }, hedef: ['#ikili', 'kol_ic', 'panel'], rehber: 'adim_pompa', kisa: 'Panelden pompa kaydını okuyun' },
      { id: 'disari', tamam: { bayrak: 'b_dis' }, hedef: [], rehber: 'adim_disari', ekranDisi: 'b_dis', kisa: 'Okulda bir musluğu 10 saniye izleyip damlaları sayın' },
      { id: 'durum', tamam: { bayrak: 'durum' }, hedef: [], rehber: 'adim_durum', ekranDisi: 'durum', kisa: 'Defterdeki bulgulara bakıp ekiple bir durum seçin' }
    ],
    bitis: {
      bayrak: 'etap1',
      baslik: 'Etap 1 tamam!',
      bilesen: [
        { ad: 'Hayatın içinden sorun', aciklama: '{durum}' },
        { ad: 'Dört bilim dalı', aciklama: 'Dört alet, dört ölçüm + okulunuzdan bir gözlem' },
        { ad: 'Problem ve alt problem', aciklama: 'Sonraki etapta problemi alt problemlere ayıracaksınız' }
      ],
      beceri: ['KB2.2 Gözlemleme', 'OB7.3 Verileri Sayısallaştırma ve Ölçme', 'SDB2.2 İş Birliği', 'E1.1 Merak'],
      kanca: 'Fener neden sönük?',
      sonraki: 'Öğretmeniniz açınca yeni zarf gelecek.',
      sonrakiAlt: 'Etap 2 · Fener Tepesi · Problem ve alt problem'
    },
    
    etaplar: [
      { no: 1, ad: 'Liman ve Kıyı Köyü', acik: true, acan: 'ogretmen' },
      { no: 2, ad: 'Fener Tepesi', acik: false, acan: 'ogretmen' }
    ]
  }
};
