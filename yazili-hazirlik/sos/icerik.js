const SEVIYE=[
{id:"birlikte",ad:"Birlikte yaşamak",sim:"🤝",kart:[
 M("Gruplar ve roller",["Aile, sınıf, takım birer <u>grup</u>.","Her grupta bir <u>rolün</u> var; zamanla değişebilir."]),
 Q("Evde çocuk olan Ece okulda nedir?","Öğrenci","Öğretmen","Ece okula öğrenmeye gider.","Müdür","Bu yetişkin görevi.","Rol ortama göre değişir."),
 M("Kültür ve dayanışma",["Farklı kültürlere <u>saygı</u> birlikte yaşamayı kolaylaştırır.","<u>Yardımlaşma ve dayanışma</u> bizi güçlendirir."]),
 Q("Depremde komşuların birbirine yardımı?","Dayanışma","Rekabet","Rekabet yarışmaktır.","Göç","Göç yer değiştirmektir.","Birlikte destek."),
]},
{id:"konum",ad:"İlimiz ve çevre",sim:"🗺️",kart:[
 M("Konum",["Bir yeri komşularına, denize, yöne göre anlatmak:","<u>göreceli (bağıl) konum</u>."]),
 M("Doğal ve beşerî",["<u>Doğal</u>: dağ, göl, nehir","<u>Beşerî</u> (insan yapımı): yol, köprü, baraj"]),
 Q("Hangisi beşerî unsur?","Baraj","Göl","Göl doğada kendiliğinden olur.","Dağ","Dağ doğaldır.","İnsan yaptı."),
 Q("Hangisi doğal unsur?","Nehir","Köprü","Köprüyü insan yapar.","Fabrika","Fabrika insan yapımı.","Nehir doğal."),
 Y("Yaşadığın çevrede insanların yaptığı bir değişikliği yaz.","Tarlaların yerine evler ve yollar yapıldı.",[[["yol","ev","bina","köprü","baraj","fabrika","park","ağaç","tarla","havaalanı","okul"],"İnsan neyi yaptı veya değiştirdi?"]]),
]},
{id:"afet",ad:"Afetler",sim:"⛑️",kart:[
 M("Afet",["Deprem, sel, heyelan, çığ, yangın.","Önemli olan <u>önceden hazırlık</u>."]),
 Q("Depremde sarsıntı sırasında?","Çök, kapan, tutun","Asansöre bin","Asansör tehlikelidir.","Balkona çık","Balkon yıkılabilir.","Çök-kapan-tutun."),
 Q("Dere yatağına ev yapmak hangi riski artırır?","Sel","Çığ","Çığ karlı yamaçta olur.","Orman yangını","Dere yatağı suyla ilgili.","Su taşar."),
 Y("Deprem çantasında neden su bulunmalı?","Çünkü afetten sonra temiz suya ulaşamayabiliriz.",[[["su","iç","ulaş","bulam","kesil","ihtiyaç","susuz"],"Afetten sonra ne eksik olabilir?"]]),
]},
{id:"komsu",ad:"Komşu ülkeler",sim:"🧭",kart:[
 M("8 kara komşumuz",["Batı: Yunanistan, Bulgaristan","Doğu: Gürcistan, Ermenistan,<br>Nahçıvan (Azerbaycan), İran","Güney: Irak, Suriye"]),
 N(`<p class="big">Türkiye'nin kaç kara komşusu var?</p>`,8,"Batıda 2, doğuda 4, güneyde 2.","Yön yön say."),
 Q("Güney komşularımızdan biri?","Suriye","Bulgaristan","Bulgaristan batıda.","Gürcistan","Gürcistan doğuda.","Güney: Irak, Suriye."),
 Q("Yunanistan hangi yönde?","Batı","Doğu","Doğuda Gürcistan, İran…","Güney","Güneyde Irak, Suriye.","Batı."),
]},
{id:"miras",ad:"Ortak mirasımız",sim:"🏛️",kart:[
 M("Ortak miras",["Geçmişten kalan, hepimizin olan değerler.","<u>Somut</u>: cami, köprü, kale","<u>Somut olmayan</u>: türkü, masal, gelenek"]),
 Q("Hangisi somut olmayan miras?","Ninni","Kale","Kaleye dokunabilirsin.","Köprü","Köprü bir yapı.","Söylenir, dokunulmaz."),
 Y("Tarihî eserleri neden korumalıyız?","Çünkü geçmişimizi gelecek kuşaklara aktarır.",[[["geçmiş","tarih","miras","gelecek","kültür","kuşak","nesil","atalar"],"Bize ve sonrakilere ne anlatır?"]]),
]},
];
