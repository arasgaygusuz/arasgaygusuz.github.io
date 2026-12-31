const SEVIYE=[
{id:"gorsel",ad:"Görsel düzenleme",sim:"🖼️",kart:[
 M("İki tür görsel",["<u>Bitmap</u>: piksellerden; büyütünce bozulur (.jpg .png .gif)","<u>Vektörel</u>: çizgilerden; bozulmaz (.svg .ai .eps)"]),
 Q("Görselin en küçük parçası?","piksel","slayt","Slayt sunum sayfası.","boyut","Boyut ölçüdür.","piksel"),
 Q("Büyütünce kare kare olan?","bitmap","vektörel","Vektörel bozulmaz.","sunum","Sunum görsel türü değil.","Pikselli."),
 Q("Hem rozette hem pankartta net logo için?","Vektör çizim programı","Kelime işlemci","O yazı yazar.","Fotoğraf küçültücü","Büyüyünce de net olmalı.","vektörel"),
 M("Araçlar",["Fırça, silgi, dolgu, metin, büyüteç","<u>Kırpma</u>: fazlalığı kesip atar","<u>Geri Al</u>: son işlemi iptal eder"]),
 Q("Fotoğrafın kenarındaki çöp kutusu çıksın.","Kırpma","Dolgu","Dolgu boyar.","Büyüteç","Yalnız yaklaştırır.","Kenarı kes."),
 Q("Yanlışlıkla her yeri boyadın.","Geri Al","Kırpma","Kırpma resmi keser.","Kaydet","Hata da kaydolur.","Son işlemi iptal."),
]},
{id:"kurgu",ad:"Afiş ve kurgu",sim:"📌",kart:[
 M("Senaryo soruları",["Ne? (sorun) · Nerede?","Kim? · Nasıl? (çözüm)"]),
 Q("“Sorunu nasıl çözeriz?” hangi unsur?","Çözüm yolu","Yer","Yer “nerede?” sorusu.","Kişiler","Kişiler “kim?”.","Nasıl → çözüm."),
 M("Saygı",["Başkasının fotoğrafını kullanırken <u>izin al</u>, <u>kaynağını yaz</u>."]),
 Y("Muslukların açık bırakılmaması için bir afiş başlığı yaz.","Suyu boşa harcama!",[[["su","musluk"],"Afiş neyle ilgili?"]]),
]},
{id:"kelime",ad:"Kelime işlemci",sim:"⌨️",kart:[
 M("Kelime işlemci",["Yazı yazar, düzenler, yazdırır.","Word, Google Dokümanlar, Writer"]),
 M("Butonlar",["<b>K</b> kalın · <i>T</i> eğik · <u>A</u> altı çizili","Hizalama, madde işareti, tablo","Kırmızı dalgalı çizgi: yazım hatası"]),
 Q("Ders programını satır-sütunla yapmak için?","Tablo","Şekiller","Şekil satır-sütun vermez.","Resimler","Resim ekler.","Tablo."),
 Q("Raporun her cihazda aynı görünmesi için?","PDF","mp3","mp3 ses dosyası.","jpg","Rapor belge olarak saklanır.","PDF biçimi bozmaz."),
 Q("Arkadaşlarla aynı anda birlikte yazmak?","Google Dokümanlar","Not Defteri","Tek kişiliktir.","Paint","Resim programı.","Çevrim içi."),
]},
{id:"sunum",ad:"Sunum",sim:"📊",kart:[
 M("Sunum",["Her sayfa: <u>slayt</u>","<u>Notlar bölmesi</u>: yalnız sen görürsün","<u>Geçiş</u>: slayttan slayta<br><u>Animasyon</u>: slaydın içindeki öge"]),
 Q("Maddeler tıkladıkça tek tek gelsin.","Animasyon","Geçiş efekti","Geçiş bütün slayt içindir.","Tema","Tema görünümü belirler.","öge → animasyon"),
 Q("Hatırlatmalar nereye yazılır?","Notlar bölmesi","Slayt başlığı","Herkes görür.","Geçişler","O efekt sekmesi.","Notlar."),
 M("Güvenilir sunum",["Yapay zekâ yanılabilir: bilgiyi <u>kontrol et</u>.","Sonda <u>Kaynakça</u>.","Büyük ve az yazı."]),
 Q("Sunumda “Dünya'nın iki uydusu var” yazıyor.","Doğruluğunu kontrol edip düzeltirim","Olduğu gibi sunarım","Dünya'nın kaç uydusu var?","Yazıyı büyütürüm","Yanlış bilgi büyüyünce de yanlış.","Önce kontrol."),
]},
];
