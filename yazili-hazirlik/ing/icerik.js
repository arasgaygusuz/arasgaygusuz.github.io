// L: kelime kartı (dokununca okunur) · Q: seçmeli
const L=(baslik,liste)=>A(`<p class="big">${baslik}</p><div class="liste">${liste.map(([e,t])=>`<button class="soyle" data-say="${e}">🔊 ${e}</button><span>${t}</span>`).join("")}</div>`);
const Q=(soru,dogru,y1,n1,y2,n2,iyi)=>S(`<p class="big">${soru}</p>`,dogru,[[y1,n1],[y2,n2]],iyi);
const SEVIYE=[
{id:"hello",ad:"Tanışma",sim:"👋",kart:[
 L("Selamlaşma",[["Hello","Merhaba"],["What's your name?","Adın ne?"],["My name is Aras.","Benim adım Aras."],["How old are you?","Kaç yaşındasın?"],["I am eleven.","On bir yaşındayım."]]),
 Q("“Adın ne?”","What's your name?","How are you?","Bu “Nasılsın?”","How old are you?","Bu “Kaç yaşındasın?”","name = ad"),
 Q("How old are you?","I am eleven.","I am fine.","fine = iyiyim. Yaş soruluyor.","My name is Ali.","Ad değil yaş soruluyor.","old = yaş"),
 L("Nereden?",[["Where are you from?","Nerelisin?"],["I'm from Türkiye.","Türkiyeliyim."],["I'm Turkish.","Türk'üm."]]),
 Q("Where are you from?","I'm from Türkiye.","I'm ten.","Where = nere.","I'm fine.","Bu “iyiyim”.","from = -den"),
]},
{id:"place",ad:"Okuldaki yerler",sim:"🏫",kart:[
 L("School",[["classroom","sınıf"],["library","kütüphane"],["canteen","kantin"],["playground","oyun bahçesi"],["laboratory","laboratuvar"]]),
 Q("Kitap okuyup ödünç aldığın yer?","library","canteen","canteen = kantin","playground","playground = bahçe","library = kütüphane"),
 Q("canteen","kantin","sınıf","O “classroom”.","kütüphane","O “library”.","canteen: yemek yeri"),
 L("Nerede?",[["Where is the library?","Kütüphane nerede?"],["It's on the first floor.","Birinci katta."]]),
 Q("Where is the canteen?","It's on the second floor.","Yes, I do.","Where “nerede” sorar.","It's Monday.","Bu günü söyler.","floor = kat"),
]},
{id:"ders",ad:"Dersler ve günler",sim:"🗓️",kart:[
 L("Lessons",[["Maths","Matematik"],["Science","Fen"],["English","İngilizce"],["Art","Görsel sanatlar"],["Music","Müzik"],["PE","Beden eğitimi"]]),
 Q("Fen dersi?","Science","Art","Art = resim.","Maths","Maths = matematik.","Science = fen"),
 L("Days",[["Monday","Pazartesi"],["Tuesday","Salı"],["Wednesday","Çarşamba"],["Thursday","Perşembe"],["Friday","Cuma"]]),
 Q("Wednesday","Çarşamba","Salı","Salı: Tuesday.","Perşembe","Perşembe: Thursday.","Wed-nes-day"),
 L("Sevmek",[["I like Maths.","Matematiği severim."],["I don't like Art.","Resmi sevmem."],["My favourite lesson is PE.","En sevdiğim ders beden."]]),
 Q("“Müziği sevmem.”","I don't like Music.","I like Music.","don't yoksa “severim” olur.","My favourite is Music.","favourite = en sevilen.","don't = olumsuz"),
]},
{id:"esya",ad:"Sınıftaki eşyalar",sim:"✏️",kart:[
 L("Classroom",[["board","tahta"],["desk","sıra"],["chair","sandalye"],["pencil","kurşun kalem"],["rubber","silgi"],["ruler","cetvel"]]),
 Q("Yazıyı silen?","rubber","ruler","ruler = cetvel.","desk","desk = sıra.","rubber = silgi"),
 Q("chair","sandalye","sıra","Sıra: desk.","tahta","Tahta: board.","Üstüne oturursun."),
 L("Bu / şu",[["This is a pencil.","Bu bir kalem. (yakın)"],["That is a board.","Şu bir tahta. (uzak)"]]),
 Q("Uzaktaki tahtayı gösteriyorsun:","That is a board.","This is a board.","This yakındaki için.","It is a desk.","Sorulan tahta: board.","That = uzak"),
]},
{id:"komut",ad:"Sınıf komutları",sim:"📢",kart:[
 L("Teacher says",[["Open your book.","Kitabını aç."],["Close your book.","Kitabını kapat."],["Sit down.","Otur."],["Stand up.","Ayağa kalk."],["Listen.","Dinle."],["Be quiet.","Sessiz ol."]]),
 Q("Stand up.","Ayağa kalk.","Otur.","Otur: Sit down.","Dinle.","Dinle: Listen.","up = yukarı"),
 Q("“Kitabını kapat.”","Close your book.","Open your book.","open = aç.","Sit down.","Bu “otur”.","close = kapat"),
 L("Rica",[["Can I go out, please?","Dışarı çıkabilir miyim?"],["Yes, you can.","Evet, çıkabilirsin."]]),
 Q("Dışarı çıkmak için izin iste:","Can I go out, please?","Open the door!","Bu emir, izin değil.","I like outside.","Bu “severim” cümlesi.","Can I…? = -ebilir miyim"),
]},
{id:"prep",ad:"Nerede? (in, on, under)",sim:"📦",kart:[
 A(`<svg class="ciz" viewBox="0 0 270 90"><g fill="#d9a441"><rect x="10" y="35" width="50" height="35"/><rect x="110" y="45" width="50" height="30"/><rect x="210" y="20" width="50" height="30"/></g><g fill="#2563b0"><circle cx="35" cy="52" r="9"/><circle cx="135" cy="35" r="9"/><circle cx="235" cy="64" r="9"/></g><g text-anchor="middle"><text x="35" y="88">in</text><text x="135" y="88">on</text><text x="235" y="88">under</text></g></svg><p>in = içinde · on = üstünde · under = altında</p><p>next to = yanında</p>`),
 Q("Kalem kutunun <u>içinde</u>.","in","on","on = üstünde.","under","under = altında.","in = içinde"),
 Q("The bag is under the desk. Çanta nerede?","Sıranın altında","Sıranın üstünde","Üstünde: on.","Sıranın yanında","Yanında: next to.","under = altında"),
 L("Var",[["There is a book.","Bir kitap var."],["There are two books.","İki kitap var."]]),
 Q("___ three pencils on the desk.","There are","There is","Üç kalem: çoğul.","This is","this is tek şey için.","çok → are"),
]},
{id:"aile",ad:"Kendim ve ailem",sim:"👨‍👩‍👦",kart:[
 L("Family",[["mother","anne"],["father","baba"],["sister","kız kardeş"],["brother","erkek kardeş"],["grandmother","büyükanne"]]),
 Q("brother","erkek kardeş","kız kardeş","O “sister”.","baba","O “father”.","bro = kardeş"),
 L("Her day",[["I get up.","Kalkarım."],["I have breakfast.","Kahvaltı yaparım."],["I go to school.","Okula giderim."],["I do my homework.","Ödevimi yaparım."],["I go to bed.","Yatarım."]]),
 Q("Sabah ilk hangisi?","I get up.","I go to bed.","Bu yatmak.","I do my homework.","Ödev okuldan sonra.","get up = kalkmak"),
 Q("“Kahvaltı yaparım.”","I have breakfast.","I go to school.","Bu okula gitmek.","I get up.","Bu kalkmak.","breakfast = kahvaltı"),
]},
{id:"iprova",ad:"Yazılı provası",sim:"🏆",kart:[
 A(`<p class="big">Metni oku</p><p>“Hi! I'm Ece. I'm from Türkiye. I'm eleven. My favourite lesson is Science. There is a big library in my school.”</p>`),
 Q("Ece'nin en sevdiği ders?","Science","English","Metinde “favourite lesson” sonrasına bak.","Maths","“favourite” kelimesini bul.","Science"),
 Q("How old is Ece?","She is eleven.","She is from Türkiye.","Yaş soruluyor.","She is ten.","Metindeki sayıyı bul.","eleven = 11"),
 Q("Okulda ne var?","Büyük bir kütüphane","Büyük bir kantin","library ne demek?","Küçük bir bahçe","big = büyük, library?","library"),
 Q("A: Where is the ruler?<br>B: It's ___ the desk. (üstünde)","on","in","in = içinde.","under","under = altında.","on"),
 Q("A: ____?<br>B: I'm from Türkiye.","Where are you from?","What's your name?","Cevap bir ülke.","How old are you?","Cevap yaş değil.","from"),
]},
];
