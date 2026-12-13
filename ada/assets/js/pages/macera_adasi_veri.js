
window.MaceraAdasiVeri = {
  oyunAdi: 'Macera Adası',
  bilesenler: ['Dört bilim dalı', 'Hayatın içinden sorun', 'Problem ve alt problem', 'Araştırma ve geliştirme'],
  beceriler: ['KB3.2 Problem Çözme', 'KB3.1 Karar Verme', 'SDB2.2 İş Birliği', 'OB7 Veri Okuryazarlığı', 'Sistem Düşüncesi', 'E2.5 Oyunseverlik'],
  kapakBeceriSayisi: 3,
  dallar: [
    { kod: 'fen', ad: 'Fen ve Matematik Bilimleri', kisa: 'Fen-Mat', alet: 'Ölçüm aleti', renk: '#3d9bff' },
    { kod: 'bil', ad: 'Bilgisayar Bilimleri', kisa: 'Bilgisayar', alet: 'Kod anahtarı', renk: '#9b7bff' },
    { kod: 'sos', ad: 'Sosyal Bilimler', kisa: 'Sosyal', alet: 'Harita-defter', renk: '#21b89c' },
    { kod: 'san', ad: 'Sanat ve Tasarım ile Spor Bilimleri', kisa: 'Sanat-Spor', alet: 'Kalem ve halat', renk: '#ff6f91' }
  ],
  
  karakterler: [
    { ad: 'Pergel', dal: 0, ten: '#eec3a0', sac: '#4a2e1c', sacStil: 'kisa', sapka: 'kasket', sapkaRenk: '#3d9bff', gomlek: '#3d9bff', ustTip: 'tisort', onluk: '#f4f7fb', cetvel: true, pantolon: '#2a3d66', altTip: 'sort', corap: '#ffffff', ayakkabi: '#ffffff', ayakkabi2: '#3d9bff', rozetY: 0.2, rozetX: 0.07 },
    { ad: 'Terazi', dal: 0, ten: '#c98e62', sac: '#1d1d24', sacStil: 'atkuyrugu', sacBag: '#3d9bff', sapka: 'yok', gomlek: '#fff3c4', ustTip: 'tisort', salopet: '#3d7bd9', pantolon: '#3d7bd9', ayakkabi: '#ffffff', ayakkabi2: '#3d9bff', buyutec: true, rozetY: 0.18, rozetX: 0, boy: 0.97 },
    { ad: 'Şalter', dal: 1, ten: '#f5d2b3', sac: '#c96b2c', sac2: '#de8440', sacStil: 'kabarik', sapka: 'kulaklik', sapkaRenk: '#9b7bff', gomlek: '#9b7bff', ustTip: 'sweat', pantolon: '#4a4560', lastik: '#3b374d', ayakkabi: '#c6f36b', kolye: '#ffd23f', rozetYok: true, boy: 0.95 },
    { ad: 'Devre', dal: 1, ten: '#8d5a3b', sac: '#1c120d', sacStil: 'ikiPonpon', sacBag: '#b99bff', sapka: 'yok', gomlek: '#ffffff', yelek: '#b99bff', yelekSisme: true, pantolon: '#3a3366', ayakkabi: '#ffffff', ayakkabi2: '#b99bff', bilekBant: '#3fe0e0', kasKoyu: 1, boy: 0.98 },
    { ad: 'Rota', dal: 2, ten: '#d9a27a', sac: '#5a3a22', sacStil: 'kivircik', sapka: 'gezgin', sapkaRenk: '#e9d6a8', sapkaBant: '#21b89c', gomlek: '#fff3c4', ustTip: 'tisort', yelek: '#21b89c', yelekCep: true, pantolon: '#8b7a55', altTip: 'sort', corap: '#f4f1ea', uzunCorap: true, ayakkabi: '#7a5230', taban: '#3b2c2c', bot: true, canta: '#f2a93b', harita: true, boy: 1.02 },
    { ad: 'Kervan', dal: 2, ten: '#c98e62', sac: '#120d0b', sacStil: 'ikiOrgu', sacBag: '#4fd1b5', sapka: 'yok', gomlek: '#4fd1b5', ustTip: 'gomlek', yaka: '#ffffff', etek: '#245550', tayt: '#1b3f3b', pantolon: '#1b3f3b', ayakkabi: '#f4f1ea', postaCanta: '#a0703f', defter: true, rozetX: -0.1, boy: 1 },
    { ad: 'Fırça', dal: 3, ten: '#f7d7bd', sac: '#5b3a29', sacStil: 'bob', sapka: 'bere', sapkaRenk: '#ff6f91', gomlek: '#ff6f91', ustTip: 'tisort', onluk: '#fff4e0', onlukLeke: true, pantolon: '#5a2440', ayakkabi: '#ffffff', ayakkabi2: '#ff6f91', kalem: true, rozetYok: true, boy: 0.96 },
    { ad: 'Çevik', dal: 3, ten: '#b97d55', sac: '#2b1a12', sacStil: 'kivircikPonpon', sacBag: '#ff9a5a', sapka: 'bant', sapkaRenk: '#ff9a5a', gomlek: '#ff9a5a', ustTip: 'tisort', ustSerit: '#ffffff', pantolon: '#5c3320', altTip: 'sort', corap: '#ffffff', uzunCorap: true, ayakkabi: '#ffffff', ayakkabi2: '#ff6f91', halat: '#e9d6a8', kasKoyu: 1, rozetYok: true, boy: 1 },
    /* Ayrıntılı iki karakter: boy/yaş oranı, gözlük, kapüşonlu, boyun kulaklığı (önden iki ayrı yuvarlak), bekleme duruşu */
    { ad: 'Siyah', dal: 1, ozel: true, yas: 'buyuk', boy: 1.08, ten: '#f3d3b8', sac: '#3a2a20', sac2: '#4a3628', sacStil: 'kisaYana', sapka: 'yok', gozluk: '#c9a24a',
      gomlek: '#8a8f72', ustTip: 'sweat', kapuson: '#7c8066', bagcik: '#e8dcc0', cep: true, pantolon: '#5f6a4e', altTip: 'bol', serit: '#d8cdb4', lastik: '#535c43',
      corap: '#d9ccb0', ayakkabi: '#d9ccb0', taban: '#f4f1ea', kulaklikBoyun: '#9b7bff', rozetYok: true, durus: 'cep1', basEgik: 0.08 },
    /* Sarı: kıyafeti Siyah'la AYNI (kullanıcı 12-13); fark yalnız saç + toka, boy/yaş oranı, gözlüksüz */
    { ad: 'Sarı', dal: 3, ozel: true, yas: 'kucuk', boy: 0.9, ten: '#f7dcc6', sac: '#e3c27a', sac2: '#f0d79a', sacStil: 'percem', sapka: 'yok', toka: '#111116', kasKoyu: 0.62,
      gomlek: '#8a8f72', ustTip: 'sweat', kapuson: '#7c8066', bagcik: '#e8dcc0', cep: true, pantolon: '#5f6a4e', altTip: 'bol', serit: '#d8cdb4', lastik: '#535c43',
      corap: '#d9ccb0', ayakkabi: '#d9ccb0', taban: '#f4f1ea', kulaklikBoyun: '#9b7bff', rozetYok: true, durus: 'cep2', zipzip: 1.3, sirit: true }
  ],

  basariIsareti: ['flama', 'rozet', 'fener'],
  
  sure: { gunlukDk: 30, secenekler: [20, 30, 40, 0], kademe: { 20: 'İlkokul', 30: 'Ortaokul', 40: 'Lise' } },
  urunKarti: { icerik: '', yasaUygunluk: '', sure: '', etkilesim: '', guvenlik: '', mahremiyet: '' },
  isaretGorunurluk: { kapsam: 'ekip', gizliEkipler: [], gizliOyuncular: [] },
  
  isaretler: [
    { ad: 'Gel', renk: '#ffb547' },
    { ad: 'Bak', renk: '#7fd1ff' },
    { ad: 'Bekle', renk: '#ff8a8a' },
    { ad: 'Tamam', renk: '#8fe39a' }
  ]
};
