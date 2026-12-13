

export const NOKTA3 = {
  postaci: { x: -740, z: 452 }, nine: { x: -628, z: 363 }, cesme: { x: -600, z: 340 },
  depo: { x: -560, z: 305 }, catitank: { x: -593, z: 296.5, yUst: 'cati' }, bahcivan: { x: -555, z: 336 },
  ev1: { x: -640, z: 359.6 }, ev2: { x: -590, z: 299.6 }, ev3: { x: -530, z: 349.6 },
  cikrik: { x: -495.5, z: 328.5 }, kilit: { x: -501.5, z: 360 },
  kol: { x: -479, z: 352.5 }, kol_ic: { x: -472.5, z: 352.5 },
  sw1: { x: -466, z: 372.6 }, sw2: { x: -463, z: 372.6 }, sw3: { x: -460, z: 372.6 },
  prob: { x: -443, z: 350 }, panel: { x: -452, z: 372.6 },
  not_durbun: { x: -700.6, z: 436.8, yUst: 2.7 }, not_kurbaga: { x: -615, z: 315, yUst: 0.3 },
  not_leylek: { x: -585.5, z: 292, yUst: 'baca' }, not_ruzgar: { x: -505, z: 326.3, yUst: 3.5 }, not_kedi: { x: -524, z: 352.6, yUst: 1.0 }
};
export const DOGUS = { x: -740, z: 468, yaw: Math.PI };

export const KILITLI = [
  { id: 'fener', etap: 2, x: -700, z: -391, metin: 'Fenerin kapısı kilitli. Işığı neden sönük? Etap 2\'de birlikte bakacaksınız.' },
  { id: 'degirmen', etap: 3, x: 452, z: -246, metin: 'Değirmenin iç düzeneği kapalı. Etap 3\'te depo ve vanaları deneyeceksiniz.' },
  { id: 'atolye', etap: 4, x: 790, z: 74, metin: 'Atölyenin kapısı kapalı. Etap 4\'te çözümünüzü burada tasarlayacaksınız.' },
  { id: 'deneme', etap: 5, x: 650, z: 324, metin: 'Deneme sahasının kapısı kapalı. Etap 5\'te çözümünüzü burada deneyeceksiniz.' },
  { id: 'meydan', etap: 6, x: 40, z: 372, metin: 'Panolar şimdilik boş. Etap 6\'da çözümler burada paylaşılacak.' }
];

export const NOTLAR_EL = [
  { id: 'not_k01', x: -690, z: -385, metin: 'Fenerler gemilere kıyının yerini gösterir. Bu fenerin ışığı neden sönük acaba?' },
  { id: 'not_k02', x: 156, z: -412, metin: 'Buradan bütün ada görünüyor! Liman güneybatıda, atölye doğuda.' },
  { id: 'not_k03', x: 30, z: 140, metin: 'Göle dereden su gelir. Su nereden gelip nereye gidiyor?' },
  { id: 'not_k04', x: 466, z: -240, metin: 'Su çarkı dönünce taşlar buğdayı un yapar. Akan su iş görür.' },
  { id: 'not_k05', x: -935, z: 40, metin: 'Deniz kaplumbağaları yumurtalarını kuma bırakır. Kumsalı temiz tutalım.' },
  { id: 'not_k06', x: 290, z: 438, metin: 'Dönme dolap yavaş döner ama tepesi çok yüksektir. Kaç kabin var, say!' },
  { id: 'not_k07', x: 770, z: 84, metin: 'Atölyede çözümler tasarlanır, denenir, yeniden yapılır.' },
  { id: 'not_k08', x: 630, z: 318, metin: 'Bir fikir denenmeden bilinmez. Deneme sahası bunun için.' },
  { id: 'not_k09', x: 62, z: 372, metin: 'Meydanda herkes buluşur, fikirlerini paylaşır.' },
  { id: 'not_k10', x: 620, z: -330, metin: 'Ağaçlar yağmur suyunu toprakta tutar. Orman derenin de dostudur.' },
  { id: 'not_k11', x: 296, z: -190, metin: 'Köprü kırılmış! Taşların üstünden dikkatle geçebilirsin.' },
  { id: 'not_k12', x: -690, z: 443, metin: 'Balıkçılar sabah erkenden denize açılır, akşamüstü döner.' },
  { id: 'not_k24', x: -360, z: 205, metin: 'Taş kemer yükü iki yana dağıtır; bu yüzden sağlamdır.' },
  { id: 'not_k26', x: 700, z: -260, metin: 'Geyikler sabah ve akşam ormanın kenarına çıkar.' },
  { id: 'not_k27', x: -955, z: -60, metin: 'Uzakta yunuslar zıplıyor! Yunuslar sürüyle yaşar.' },
  { id: 'not_k28', x: -930, z: 120, metin: 'Kum ıslakken birbirine tutunur; kale böyle ayakta kalır.' },
  { id: 'not_k29', x: -945, z: 200, metin: 'Her deniz kabuğu bir zamanlar küçük bir canlının eviydi.' },
  { id: 'not_k30', x: -860, z: -250, metin: 'Kaya havuzunda yengeçler ve deniz yıldızları saklanır.' },
  { id: 'not_k31', x: -150, z: -40, metin: 'Göl kenarındaki çizgiler suyun eskiden nereye kadar yükseldiğini gösterir.' },
  { id: 'not_k39', x: -628, z: -150, metin: 'Fenere çıkan yol kıvrılarak gider; dik yokuş böyle kolaylaşır.' },
  { id: 'not_k40', x: 222, z: 380, metin: 'Atlıkarıncadaki atlar inip kalkar; hepsi aynı merkezin etrafında döner.' }
];

export const BANKLAR = [
  { id: 'bk1', x: -300, z: 395, ry: -0.029 },
  { id: 'bk2', x: 100, z: 393, ry: -0.165 },
  { id: 'bk3', x: 390, z: 401, ry: 0.057 },
  { id: 'bk4', x: -681, z: 392, ry: 3.816 }
];

export const POI_TUR = [
  { t: 'kovan', not: 'not_k13', metin: 'Arılar çiçekten çiçeğe uçar, meyvelerin oluşmasına yardım eder.' },
  { t: 'koyun', not: 'not_k14', metin: 'Koyunlar otlarken sürüden ayrılmaz; birlikte daha güvendedirler.' },
  { t: 'kelebek' },
  { t: 'gunes_saati', not: 'not_k16', metin: 'Güneş saatinde gölge saati gösterir. Senin gölgen ne tarafta?' },
  { t: 'tavsan', not: 'not_k21', metin: 'Tavşanlar çok iyi duyar; uzun kulakları bu yüzden.' },
  { t: 'kuyu', not: 'not_k17', metin: 'Eskiden köylüler suyu kuyudan kovayla çekerdi.' },
  { t: 'salincak', eylem: 'sallan' },
  { t: 'ruzgar_gulu', not: 'not_k18', metin: 'Rüzgâr gülü rüzgârın nereden estiğini gösterir.' },
  { t: 'mantar', not: 'not_k19', metin: 'Mantarlar nemli ve gölgeli yerleri sever.' },
  { t: 'lavanta', not: 'not_k20', metin: 'Lavanta kokusu arıları ve kelebekleri çağırır.' },
  { t: 'can', eylem: 'can' },
  { t: 'karinca', not: 'not_k22', metin: 'Karıncalar birlikte çalışır, yükü paylaşır.' },
  { t: 'cinar', not: 'not_k23', metin: 'Bu çınar yüzlerce yaşında olabilir. Gövdesini kaç kişi sarar?' },
  { t: 'korkuluk', not: 'not_k25', metin: 'Korkuluk kuşları ürkütür, tohumlar güvende kalır.' },
  { t: 'kertenkele', not: 'not_k34', metin: 'Kertenkele güneşte ısınır; sabahları taşların üstünde bekler.' },
  { t: 'piknik', not: 'not_k32', metin: 'Piknikten sonra çöpleri toplamak adanın kuralı.' },
  { t: 'incir', not: 'not_k35', metin: 'İncir ağacı sıcak ve güneşli yerleri sever.' },
  { t: 'yagmur_olcer', not: 'not_k36', metin: 'Yağmur ölçer ne kadar yağmur yağdığını gösterir. Bu hafta az yağmış.' },
  { t: 'aycicegi', not: 'not_k37', metin: 'Ayçiçekleri gün boyu yüzünü güneşe döner.' },
  { t: 'baykus', not: 'not_k38', metin: 'Baykuşlar gece avlanır, gündüz ağaç kovuğunda dinlenir.' },
  { t: 'tas_duvar', not: 'not_k33', metin: 'Bu duvar harçsız örülmüş; taşlar birbirini tutuyor.' },
  { t: 'kus_yemligi', eylem: 'yem' },
  { t: 'marti_direk', not: 'not_k15', metin: 'Martılar rüzgârla süzülür, kanat çırpmadan uzun yol alır.' },
  { t: 'cesme_tas', eylem: 'su' }
];
