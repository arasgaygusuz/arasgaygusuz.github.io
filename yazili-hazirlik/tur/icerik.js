const SEVIYE=[
{id:"anafikir",ad:"Konu ve ana fikir",sim:"💡",kart:[
 M("İki soru",["<u>Konu</u>: metin neden söz ediyor?","<u>Ana fikir</u>: yazar ne öğretmek istiyor?"]),
 M("Metin",["“Ali her gün on sayfa okudu. Ay sonunda bir kitabı bitirdi. Küçük adımlar büyür.”"]),
 Q("Bu metnin ana fikri?","Düzenli çalışmak sonuç verir","Ali'nin kitabı","Bu konu gibi; ders ne?","Ay sonu","Bu yalnız zaman.","Küçük adım → büyük sonuç."),
 Q("Metne en uygun başlık?","Küçük Adımlar","Ali'nin Çantası","Metinde çanta yok.","Yaz Tatili","Tatil anlatılmıyor.","Başlık konuyu özetler."),
]},
{id:"hikaye",ad:"Hikâye unsurları",sim:"📖",kart:[
 M("Dört unsur",["<u>Olay</u>: ne oldu?<br><u>Kişi</u>: kim?","<u>Yer</u>: nerede?<br><u>Zaman</u>: ne zaman?"]),
 M("Metin",["“Sabah erkenden Ece parkta yaralı bir serçe buldu. Onu eve götürdü.”"]),
 Q("Yer unsuru?","park","sabah","Bu zaman.","Ece","Bu kişi.","nerede? park"),
 Q("Zaman unsuru?","sabah erkenden","ev","Bu yer.","serçe","Bu varlık.","ne zaman?"),
 Y("Bu hikâyede olay nedir? Yaz.","Ece yaralı bir serçe bulup eve götürür.",[[["serçe","kuş"],"Ece ne buldu?"],[["bul","götür","yardım","aldı"],"Ece onunla ne yaptı?"]]),
]},
{id:"neden",ad:"Neden-sonuç, öznel-nesnel",sim:"🔗",kart:[
 M("Neden – sonuç",["“Yağmur yağdığı <u>için</u> maç ertelendi.”","Neden: yağmur. Sonuç: erteleme."]),
 Q("“Geç yattığım için uyanamadım.” Neden hangisi?","geç yatmak","uyanamamak","Bu sonuç.","sabah","Sabah yalnız zaman.","için → neden"),
 M("Öznel – nesnel",["<u>Öznel</u>: kişiye göre (en güzel, bence)","<u>Nesnel</u>: kanıtlanır"]),
 Q("Hangisi nesnel?","Kitap 120 sayfadır.","Kitap çok güzeldir.","“Güzel” kişiye göre.","En iyi yazar odur.","“En iyi” görüştür.","Sayılabilir."),
]},
{id:"sanat",ad:"Söz sanatları ve anlam",sim:"🎭",kart:[
 M("Benzetme",["Bir şeyi diğerine benzetmek:","“Pamuk <u>gibi</u> bulutlar.”"]),
 M("Kişileştirme",["İnsan olmayana insan özelliği:","“Rüzgâr <u>fısıldadı</u>.”"]),
 Q("“Güneş bize gülümsüyor.”","Kişileştirme","Benzetme","“gibi” yok; güneş insan gibi davranıyor.","Abartma","Büyütme yok.","Gülümsemek insana özgü."),
 Q("“Aslan gibi güçlü.”","Benzetme","Kişileştirme","Bir insan aslana benzetiliyor.","Konuşturma","Konuşan yok.","gibi → benzetme"),
 M("Gerçek / mecaz",["Gerçek: “<u>sıcak</u> çorba”","Mecaz: “<u>sıcak</u> bir karşılama” (içten)"]),
 Q("Hangisinde mecaz anlam var?","Ağır sözler söyledi.","Çanta çok ağır.","Gerçek ağırlık.","Ağır kutuyu taşıdı.","Gerçek ağırlık.","Söz tartılmaz."),
]},
{id:"siir",ad:"Şiir ve yazım",sim:"✒️",kart:[
 M("Şiir",["Her satır <u>dize</u>.","Dörtlük: 4 dize.","Ses benzerliği: <u>uyak</u>."]),
 N(`<p class="big">Bir dörtlükte kaç dize vardır?</p>`,4,"Dört.","Adında yazıyor."),
 M("Büyük harf ve nokta",["Cümle büyük harfle başlar, sonuna işaret gelir.","Özel adlar büyük; eki kesmeyle: <u>Ankara'ya</u>"]),
 Q("Hangisi doğru yazılmış?","Yarın İzmir'e gideceğiz.","yarın İzmir'e gideceğiz.","Cümle büyük harfle başlar.","Yarın izmire gideceğiz.","Özel ad ve kesme işareti.","İzmir'e"),
 Y("“En sevdiğin mevsim hangisi, neden?” Bir cümleyle yaz.","En sevdiğim mevsim yaz, çünkü denize giriyorum.",[[["yaz","kış","bahar"],"Mevsimin adını yaz."],[["çünkü","için"],"Nedenini “çünkü” ya da “için” ile ekle."]]),
]},
];
