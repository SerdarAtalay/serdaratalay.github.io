// SON ÇAĞRI: oyunun bütün kuralları bu dosyada.
// Bir sayıyı değiştir, oyun yeni kurala göre oynanır. Başka dosyaya dokunmak gerekmez.
//
// Temel fikir: kart, sahada bir yerdir. Sayı kaleye yakınlık (1 bizim taraf, 9 kale önü),
// renk şerit (sol, orta, sağ). Kartlara dokunma sırası pas sırasıdır.
// Atağın puanı = güç x çarpan. Gol olursa tamamı, kurtarılırsa bir kısmı yazılır.

const KURALLAR = {
  // ---------- kart ve el ----------
  seritler: ['sol', 'orta', 'sag'],
  enBuyukSayi: 9,          // deste = 3 şerit x 9 sayı = 27 kart
  el: 7,                   // elde kaç kart durur
  enUzunAtak: 5,           // bir atakta en çok kaç kart
  ilkEl: ['sol2', 'sol4', 'sol7', 'orta3', 'orta8', 'sag5', 'sag9'], // ilk maçın ilk eli, öğretsin diye hep aynı

  // ---------- pas çarpanları ----------
  carpanBasi: 1,
  pas: {
    ileri: 1,              // sayısı daha büyük olana pas
    geri: 0,               // sayısı daha küçük olana pas
    verkac: 3,             // aynı sayıya pas
    ayniSerit: 2,          // aynı renge pas (öbürlerine eklenir)
  },

  // ---------- şut ----------
  kurtarisPayi: 0.5,       // kaleci tutarsa puanın ne kadarı yazılır
  sut: { sure: 0.62, falsoAni: 0.5, donus: 0.45 }, // topun uçuş süresi; kaleci falsoyu yolun neresinde anlar; ters yöne dönerken hızının ne kadarı kalır

  // ---------- maçlar: her bölümde üç tane ----------
  // kaleci: boy = uzanma payı (kalenin yarısı 1), hiz = saniyede kaç yarım kale, tepki = kaç saniye sonra kıpırdar
  // Son pas kanat değiştirdiyse kaleci eski kanatta kalır ve gecTepki kadar daha geç kıpırdar.
  // Kalenin ışıklı yeri, düz şutun gol olacağı yerdir; bu sayılardan kendiliğinden çıkar.
  maclar: [
    // 1. bölüm, Konfor: mahalle avlusu
    { id: 'kova',  bolum: 1, hedef: 300, atak: 3, degisiklik: 3, kaleci: { boy: 0.3, hiz: 0, tepki: 0, yer: 0, gecTepki: 0 }, odul: 1 },
    { id: 'cocuk', bolum: 1, hedef: 850, atak: 3, degisiklik: 3, kaleci: { boy: 0.27, hiz: 1.7, tepki: 0.2, yer: 0.2, gecTepki: 0.16 }, odul: 2 },
    { id: 'duvar', bolum: 1, hedef: 1350, atak: 3, degisiklik: 3, kaleci: { boy: 0.42, hiz: 2.5, tepki: 0.2, yer: 0.2, gecTepki: 0.2 }, odul: 1,
      guc: 'sonSeritKapanir' },  // son atağı hangi şeritte bitirdiysen, sıradaki atakta o şerit kapalı
    // 2. bölüm, İhtiyaç: kulübün tel örgüsünün dışı
    { id: 'bayrak', bolum: 2, hedef: 1600, atak: 3, degisiklik: 3, kaleci: { boy: 0.34, salla: 0.6, hizi: 1.7 }, odul: 1 }, // rüzgârda sallanır, topa bakmaz: zamanını bekle
    { id: 'abla',   bolum: 2, hedef: 2300, atak: 3, degisiklik: 3, kaleci: { boy: 0.34, hiz: 3.2, tepki: 0.12, yer: 0.1, gecTepki: 0.26, kanar: true }, odul: 1 }, // ilk gördüğü yöne atlar, falsoya kanar
    { id: 'bekci',  bolum: 2, hedef: 3200, atak: 3, degisiklik: 3, kaleci: { boy: 0.38, hiz: 2.4, tepki: 0.2, yer: 0.2, gecTepki: 0.2 }, odul: 1,
      guc: 'enBuyukTutulur' },   // her atakta elindeki en büyük kartı fenerle tutar
    // 3. bölüm, Eşik: stat tüneli, karanlık. Bütün bölümde geri dönüş yok (aşağıda bolumler).
    { id: 'aski',  bolum: 3, hedef: 3900, atak: 4, degisiklik: 0, kaleci: { boy: 0.34, duraklar: [-0.6, 0, 0.6, 0], bekler: 0.95 }, odul: 1 }, // tekerlekli forma askısı: üç yerde durur, topa bakmaz
    { id: 'golge', bolum: 3, hedef: 5000, atak: 4, degisiklik: 0, kaleci: { boy: 0.38, hiz: 1.7, tepki: 0.16, yer: 0, gecTepki: 0.16, animsar: true }, odul: 1 }, // kendi gölgen: son vurduğun yerde bekler
    { id: 'dev',   bolum: 3, hedef: 6100, atak: 4, degisiklik: 0, kaleci: { boy: 0.44, hiz: 2.3, tepki: 0.2, yer: 0.2, gecTepki: 0.22 }, odul: 0,
      guc: 'kartlarKaranlik' },  // her atakta iki kartın karanlıkta: ne olduğunu ancak atlayınca görürsün
  ],
  // Bölümün bütün maçlarında geçen kural. geriYok: küçük sayıya pas ve değiştirme yok.
  bolumler: { 3: { geriYok: true } },
  karanlik: { kac: 2, carpan: 3 }, // kaç kart karanlıkta, karanlığa atlamak çarpana ne ekler (kart öncekinden küçük çıkarsa eklemez)
  bosHak: 1,               // her bölümde kaç kez "beş dakika daha" denebilir: aynı maça bir atak daha
  turKati: 1.4,           // oyunu bitirip yeniden başlayınca hedefler kaç katına çıkar

  // ---------- yıldız kart (2. bölümden sonra elde durur) ----------
  // Elde bir kartlık yer kaplar ama oynanmaz. Her gol bir ışığını yakar; hepsi yanınca bir kez oynanır, sonra yine uzaklaşır.
  yildiz: { bolum: 2, isik: 3, sayi: 10, carpan: 6 }, // her renge uyar, kaleci hep geç kalır

  // ---------- yoldaşlar ----------
  // ne: hangi anda işler (alttaki KOSUL listesi). carpan / guc / kat / pay: ne ekler. yazi: yalnız koşul, sayıyı oyun gösterir.
  secenek: 3,              // her seçimde kaç yoldaş gelir
  yoldaslar: {
    kopek:   { ad: 'Sokak köpeği', ne: 'geri',     carpan: 3, yazi: 'Aynı renkte küçüğe pas',
               tunel: { ne: 'ileri', carpan: 2, yazi: 'Aynı renkte büyüğe pas' } }, // tünelde önden koşar
    ikizler: { ad: 'İkizler',      ne: 'verkac',   carpan: 4, yazi: 'Aynı sayıya pas' },
    ucurtma: { ad: 'Uçurtma',      ne: 'kanat',    carpan: 2, yazi: 'Başka renge pas' },
    kedi:    { ad: 'Duvardaki kedi', ne: 'uzun',   carpan: 3, yazi: 'En az 3 fazlasına pas' },
    lamba:   { ad: 'Sokak lambası', ne: 'orta',    guc: 6,    yazi: 'Her sarı karta' },
    karinca: { ad: 'Karıncalar',   ne: 'kucuk',    guc: 7,    yazi: 'Her 1, 2 ve 3 karta' },
    bisiklet:{ ad: 'Bisiklet',     ne: 'kisa',     carpan: 13,   yazi: 'En çok 3 kartlık atağa' },
    nine:    { ad: 'Penceredeki nine', ne: 'sonAtak', carpan: 9, yazi: 'Maçın son atağında' },
    bocek:   { ad: 'Ateşböceği',   ne: 'gol',      carpan: 4, yazi: 'Bu maçta attığın her gol için' },
    ayakkabi:{ ad: 'Teldeki ayakkabılar', ne: 'bitis', guc: 12, yazi: 'Atağın son kartına', bolum: 2 },
    radyo:   { ad: 'Eski radyo',   ne: 'tutus',    pay: 0.7,  yazi: 'Kaleci tutarsa yarısı yerine', bolum: 2 },
    fener:   { ad: 'El feneri',    ne: 'alttan',   carpan: 6, yazi: '1, 2 ya da 3 ile başlayan atağa', bolum: 3 },
    yarasa:  { ad: 'Tünel yarasası', ne: 'uzunAtak', carpan: 6, yazi: 'Beş kartlık atağa', bolum: 3 },
  },
};

// ---------- bundan sonrası hesap ----------
// Yoldaşların işleme anları. o = önceki kart, k = kart, n = ataktaki kart sayısı, d = maçın durumu.
const KOSUL = {
  // pas anları (ikinci karttan itibaren)
  geri:   { an: 'pas',  mi: (o, k) => k.sayi < o.sayi && ayniRenk(o, k) },
  ileri:  { an: 'pas',  mi: (o, k) => k.sayi > o.sayi && ayniRenk(o, k) },
  verkac: { an: 'pas',  mi: (o, k) => k.sayi === o.sayi },
  kanat:  { an: 'pas',  mi: (o, k) => !ayniRenk(o, k) },
  uzun:   { an: 'pas',  mi: (o, k) => k.sayi - o.sayi >= 3 },
  // kart anları
  orta:   { an: 'kart', mi: (o, k) => k.serit === 'orta' },
  kucuk:  { an: 'kart', mi: (o, k) => k.sayi <= 3 },
  bitis:  { an: 'son',  kac: () => 1 },
  tutus:  { an: 'sut',  kac: () => 0 },
  // atağın sonu: kaç kez işler
  kisa:   { an: 'son',  kac: (n) => (n <= 3 ? 1 : 0) },
  sonAtak:{ an: 'son',  kac: (n, d) => (d.atak === 1 ? 1 : 0) },
  alttan: { an: 'son',  kac: (n, d, z) => (z[0].sayi <= 3 ? 1 : 0) },
  uzunAtak:{ an: 'son', kac: (n) => (n >= KURALLAR.enUzunAtak ? 1 : 0) },
  gol:    { an: 'son',  kac: (n, d) => d.gol || 0 },
};

const YILDIZ = { id: 'yildiz', serit: 'yildiz', sayi: KURALLAR.yildiz.sayi };
const kartYap = (id) => { if (id === 'yildiz') return YILDIZ; const [, serit, s] = id.match(/^([a-z]+)(\d)$/); return { id, serit, sayi: +s }; };
function desteYap(K = KURALLAR) {
  return K.seritler.flatMap((s) => Array.from({ length: K.enBuyukSayi }, (_, i) => kartYap(s + (i + 1))));
}
function karistir(d, rastgele = Math.random) {
  for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(rastgele() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
  return d;
}

const ayniRenk = (a, b) => a.serit === b.serit || a.serit === 'yildiz' || b.serit === 'yildiz';
// Bir yoldaş bulunduğu bölümde nasıl işler? (köpek tünelde başka türlü)
const yoldasHali = (id, bolum, K = KURALLAR) => (bolum === 3 && K.yoldaslar[id].tunel ? { ...K.yoldaslar[id], ...K.yoldaslar[id].tunel } : K.yoldaslar[id]);
// Bir atağı baştan sona sayar. durum: { yoldaslar, kapali, atak (kalan), gol, bolum, acilan (karanlıktan çıkan kartlar) }
// adimlar: her kartta ne eklendi, kim sayesinde (oyun bunları tek tek gösterir).
function atakSay(kartlar, durum = {}, K = KURALLAR) {
  let guc = 0, carpan = K.carpanBasi;
  const y = durum.yoldaslar || [], adimlar = [], son = { carpan: 0, kat: 1, kim: [] };
  kartlar.forEach((k, i) => {
    const o = kartlar[i - 1], a = { guc: 0, carpan: 0, kim: [] };
    if (k.serit !== durum.kapali) {
      a.guc += k.sayi;
      if (o) {
        a.carpan += k.sayi > o.sayi ? K.pas.ileri : k.sayi === o.sayi ? K.pas.verkac : K.pas.geri;
        if (ayniRenk(k, o)) a.carpan += K.pas.ayniSerit;
      }
      if (k === YILDIZ || k.id === 'yildiz') a.carpan += K.yildiz.carpan;
      if (durum.acilan && durum.acilan.includes(k.id) && (!o || k.sayi >= o.sayi)) a.carpan += K.karanlik.carpan;
      for (const id of y) {
        const r = yoldasHali(id, durum.bolum, K), q = KOSUL[r.ne];
        if (q.an === 'son' || q.an === 'sut' || (q.an === 'pas' && !o) || !q.mi(o, k)) continue;
        a.guc += r.guc || 0; a.carpan += r.carpan || 0; a.kim.push(id);
      }
    }
    guc += a.guc; carpan += a.carpan; adimlar.push(a);
  });
  if (kartlar.length) for (const id of y) {
    const r = yoldasHali(id, durum.bolum, K), q = KOSUL[r.ne];
    if (q.an !== 'son') continue;
    const kac = q.kac(kartlar.length, durum, kartlar);
    if (!kac) continue;
    if (r.kat) son.kat *= r.kat; else { son.carpan += (r.carpan || 0) * kac; guc += (r.guc || 0) * kac; }
    son.kim.push(id);
  }
  carpan = (carpan + son.carpan) * son.kat;
  return { guc, carpan, puan: guc * carpan, adimlar, son };
}

const YON = { sol: -1, orta: 0, sag: 1, yildiz: 0 };
// Kaleci tutunca puanın ne kadarı kalır?
const kurtarisPayi = (y, K = KURALLAR) => Math.max(K.kurtarisPayi, ...y.map((id) => K.yoldaslar[id].pay || 0));
// Duraktan durağa kayan kaleci: bekler, sonra hızlıca geçer. faz saniyedir.
function durakX(kal, faz) { const n = kal.duraklar.length, i = Math.floor(faz / kal.bekler), u = faz / kal.bekler - i, a = kal.duraklar[((i % n) + n) % n], b = kal.duraklar[(((i + 1) % n) + n) % n], q = Math.max(0, (u - 0.74) / 0.26); return a + (b - a) * q * q * (3 - 2 * q); }
// Kaleci nerede bekliyor, ne kadar geç kalıyor? faz: sallanan kalecinin o anki yeri (radyan).
// son: bir önceki şutun gittiği yer (gölge onu anımsar).
function kaleciYeri(kartlar, kaleci, faz = 0, son = 0) {
  if (kaleci.duraklar) return { x: durakX(kaleci, faz), faz, tepki: 0, gec: false };
  if (kaleci.salla) return { x: kaleci.salla * Math.sin(faz), faz, tepki: 0, gec: false };
  if (!kaleci.hiz) return { x: 0, tepki: 0, gec: false };
  if (kaleci.animsar) { const k = kartlar[kartlar.length - 1], o = kartlar[kartlar.length - 2] || k, gec = !!k && (k.id === 'yildiz' || o.serit !== k.serit); return { x: son * 0.92, tepki: kaleci.tepki + (gec ? kaleci.gecTepki : 0), gec }; }
  const k = kartlar[kartlar.length - 1], o = kartlar[kartlar.length - 2] || k;
  const gec = k.id === 'yildiz' || o.serit !== k.serit, eski = YON[o.serit], yeni = YON[k.serit];
  return { x: gec ? (eski ? eski * 0.6 : -yeni * 0.25) - yeni * 0.15 : yeni * kaleci.yer, tepki: kaleci.tepki + (gec ? kaleci.gecTepki : 0), gec };
}
// Kalecinin t anındaki yeri. ilk: topun ilk gittiği yön, hedef: gerçekten gireceği yer (ikisi de -1..1).
function kaleciT(t, bas, kaleci, ilk, hedef, K = KURALLAR) {
  if (kaleci.duraklar) return durakX(kaleci, bas.faz + t);
  if (kaleci.salla) return kaleci.salla * Math.sin(bas.faz + t * kaleci.hizi);
  const adim = (x, h, sure) => x + Math.sign(h - x) * Math.min(Math.abs(h - x), Math.max(0, sure) * kaleci.hiz);
  if (kaleci.kanar) return adim(bas.x, ilk, t - bas.tepki);
  const donus = K.sut.sure * K.sut.falsoAni;
  let x = bas.x;
  x = adim(x, ilk, Math.min(t, donus) - bas.tepki);
  if (t > donus) x = adim(x, hedef, (t - Math.max(donus, bas.tepki)) * ((ilk - x) * (hedef - x) < 0 || (bas.x - ilk) * (x - hedef) < 0 ? K.sut.donus : 1));
  return x;
}
const golMu = (bas, kaleci, ilk, hedef, K = KURALLAR) => Math.abs(hedef - kaleciT(K.sut.sure, bas, kaleci, ilk, hedef, K)) > kaleci.boy;
// Kalenin ışıklı yeri: düz bir şut buraya giderse gol olur.
const acikMi = (bas, kaleci, x, K = KURALLAR) => golMu(bas, kaleci, x, x, K);
const hedefPuan = (mac, tur = 0, K = KURALLAR) => Math.round(K.maclar[mac].hedef * K.turKati ** tur / 10) * 10;

// Bekçinin feneri: eldeki en büyük kart (eşitse en sağdaki).
const tutulanKart = (el) => el.filter((k) => k.id !== 'yildiz').reduce((a, k) => (!a || k.sayi >= a.sayi ? k : a), null);
const elBoyu = (mac, K = KURALLAR) => K.el - (K.maclar[mac].bolum >= K.yildiz.bolum ? 1 : 0); // yıldız kart bir yer kaplar
// Tünelde geri dönüş yok: son karttan küçüğe pas verilmez. Karanlıktaki kartın sayısı bilinmez, ona hep atlanır.
const secilirMi = (k, z, mac, gizli = [], K = KURALLAR) => !((K.bolumler[K.maclar[mac].bolum] || {}).geriYok && z.length && !gizli.includes(k.id) && k.sayi < z[z.length - 1].sayi);
const yoldasHavuzu = (mac, var_, K = KURALLAR) => Object.keys(K.yoldaslar).filter((a) => !var_.includes(a) && (K.yoldaslar[a].bolum || 1) <= K.maclar[Math.min(mac + 1, K.maclar.length - 1)].bolum);
const yoldasYazi = (id, bolum = 1, K = KURALLAR) => yoldasHali(id, bolum, K).yazi;

Object.assign(globalThis, { yoldasHali, secilirMi, durakX, tutulanKart, elBoyu, yoldasHavuzu, KURALLAR, KOSUL, YON, YILDIZ, kurtarisPayi, acikMi, hedefPuan, kartYap, desteYap, karistir, atakSay, kaleciYeri, kaleciT, golMu, yoldasYazi });
