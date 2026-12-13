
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
    { ad: 'Pergel', dal: 0, gomlek: '#3d9bff', pantolon: '#2a3d66', sac: '#3b2416', ten: '#f2c7a0', sapka: 'kasket', sacStil: 'kisa' },
    { ad: 'Terazi', dal: 0, gomlek: '#5fc3ff', pantolon: '#34466e', sac: '#1d1d24', ten: '#c98e62', sapka: 'yok', sacStil: 'atkuyrugu' },
    { ad: 'Şalter', dal: 1, gomlek: '#9b7bff', pantolon: '#2f2a55', sac: '#c96b2c', ten: '#f5d2b3', sapka: 'kulaklik', sacStil: 'kisa' },
    { ad: 'Devre', dal: 1, gomlek: '#b99bff', pantolon: '#3a3366', sac: '#24160f', ten: '#a8714c', sapka: 'yok', sacStil: 'topuz' },
    { ad: 'Rota', dal: 2, gomlek: '#21b89c', pantolon: '#1f4a45', sac: '#5a3a22', ten: '#e9b890', sapka: 'gezgin', sacStil: 'kisa' },
    { ad: 'Kervan', dal: 2, gomlek: '#4fd1b5', pantolon: '#245550', sac: '#120d0b', ten: '#d7a274', sapka: 'yok', sacStil: 'orgu' },
    { ad: 'Fırça', dal: 3, gomlek: '#ff6f91', pantolon: '#5a2440', sac: '#e2b04a', ten: '#f6d5bb', sapka: 'bere', sacStil: 'kisa' },
    { ad: 'Çevik', dal: 3, gomlek: '#ff9a5a', pantolon: '#5c3320', sac: '#2b1a12', ten: '#b97d55', sapka: 'bant', sacStil: 'daginik' },
    /* Ayrıntılı iki karakter (kullanıcı isteği 12-13): görünüş tarif edilerek stilize edildi; fotoğraf/doku kullanılmaz. */
    { ad: 'Siyah', dal: 2, ozel: true, gomlek: '#6e7752', pantolon: '#636b4a', sac: '#33201a', ten: '#f2d3b8', sapka: 'yok', sacStil: 'yana', ayakkabi: '#3b3f34', taban: '#ece6d6', canta: '',
      boy: 1.08, kapuson: true, kanguruCep: true, bagcik: '#e8dfc8', gozluk: true, gozlukRenk: '#d9b24f', kabarik: true, tutam: true, bol: true, yanSerit: '#d6c8a6', corap: '#cdb892', lastik: '#58603f', kulaklikBoyun: true },
    { ad: 'Sarı', dal: 3, ozel: true, gomlek: '#16171b', pantolon: '#0f1013', sac: '#e3cd8e', ten: '#f6dcc6', sapka: 'yok', sacStil: 'yana', ayakkabi: '#0c0c0f', taban: '#d9d9de', canta: '',
      boy: 0.9, kapuson: true, bagcik: '#e8dfc8', kulaklikBoyun: true, toka: '#08080a', lastik: '#08080a', acikAlin: true, kulakAcik: true, corap: '#0c0c0f' }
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
