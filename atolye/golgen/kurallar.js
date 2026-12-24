// GÖLGEN: oyunun bütün kuralları bu dosyada.
// Bir sayıyı değiştir, oyun yeni kurala göre karar verir. Başka dosyaya dokunmak gerekmez.
//
// Nasıl okunur:
//   az / cok : bu ölçü "az"ın altındaysa -1, "cok"un üstündeyse +1 sayılır, arası düz çizgidir.
//   etki     : ölçü +1 iken hangi özelliğe ne kadar ekler. Eksi sayı tersine çeker.
//   secim    : sayı değil seçim ölçülüyorsa, her seçeneğin doğrudan etkisi.

const KURALLAR = {
  ozellikler: { sabir: 'Sabır', cesaret: 'Cesaret', merak: 'Merak', yakinlik: 'Yakınlık' },

  sahneler: [
    {
      id: 'bocek', ad: 'Ateşböcekleri',
      ne: 'Kapı baştan açık. Hemen mi gidiyorsun, yoksa ortalığı mı kurcalıyorsun?',
      olculer: {
        toplanan:   { ad: 'Topladığın ateşböceği', az: 1, cok: 8, etki: { merak: 0.7, sabir: 0.3 } },
        kurcalanan: { ad: 'Dokunduğun gizli şey', az: 0, cok: 2, etki: { merak: 1.0 } },
      },
      oyun: { bocek: 9, enFazlaSaniye: 45 },
    },
    {
      id: 'dev', ad: 'Uyuyan dev',
      ne: 'Dev gözünü açınca duruyor musun, yürümeye devam mı ediyorsun?',
      olculer: {
        yakalanma: { ad: 'Deve yakalanman', az: 0, cok: 3, etki: { cesaret: 0.8, sabir: -0.9 } },
        bekleme:   { ad: 'Durup beklediğin saniye', az: 1, cok: 8, etki: { sabir: 1.0, cesaret: -0.4 } },
      },
      oyun: { hiz: 58, uyku: [1.7, 2.8], uyari: 0.7, acik: 1.5, geriItme: 44 },
    },
    {
      id: 'isik', ad: 'Üşüyen dört minik',
      ne: 'Dört ışığın var. Verdikçe sen sönüyorsun. Kaçını veriyorsun?',
      olculer: {
        verilen: { ad: 'Verdiğin ışık', az: 1, cok: 4, etki: { yakinlik: 1.6 } },
        dikenli: { ad: 'Dikenli olana da vermen', az: 0, cok: 1, etki: { yakinlik: 0.5, cesaret: 0.3 } },
      },
      oyun: { enFazlaSaniye: 40 },
    },
    {
      id: 'balon', ad: 'Balon',
      ne: 'Şişirdikçe yükselirsin, ama patlayabilir. Nerede bırakıyorsun?',
      olculer: {
        sisme: { ad: 'Balonu ne kadar şişirdiğin (yüzde)', az: 35, cok: 90, etki: { cesaret: 1.4, sabir: 0.2 } },
      },
      oyun: { saniyedeYuzde: 21, patlama: [78, 104] },
    },
    {
      id: 'yol', ad: 'Üç yol',
      ne: 'Kısa karanlık mağara, uzun ışıklı patika, nereye çıktığı belirsiz kapı.',
      olculer: {
        bakilan: { ad: 'Seçmeden önce baktığın yol', az: 1, cok: 3, etki: { sabir: 0.5, merak: 0.3 } },
      },
      secim: {
        magara: { ad: 'Mağara', etki: { cesaret: 0.9, sabir: -0.7 } },
        patika: { ad: 'Işıklı patika', etki: { cesaret: -0.8, sabir: 0.5, yakinlik: 0.4 } },
        kapi:   { ad: 'Dönen kapı', etki: { merak: 1.0, cesaret: 0.3, yakinlik: -0.2 } },
      },
    },
  ],

  // Sıradan bir oynayışta her özelliğin ortası ve ne kadar oynadığı (denge.js hesaplar).
  // Bununla dört özellik eşit söz sahibi olur.
  olcek: { sabir: [0, 0.37], cesaret: [0.03, 0.4], merak: [0.12, 0.49], yakinlik: [0.12, 0.74] },

  // Her hayvanın yönü. Oynayışın hangi hayvanın yönüne en yakınsa gölgen o olur.
  // denge: bir hayvan çok sık çıkarsa eksi, az çıkarsa artı ver.
  hayvanlar: {
    vasak:      { ad: 'Vaşak',       soz: 'Bekler, bakar, tek seferde sıçrar.',        yon: { sabir: 0.9, cesaret: 0.8, merak: -0.2, yakinlik: -0.5 }, denge: 0.35 },
    samur:      { ad: 'Su samuru',   soz: 'Oyunu da paylaşır, ışığı da.',              yon: { sabir: -0.2, cesaret: 0.3, merak: 0.8, yakinlik: 0.9 },  denge: -0.01 },
    karga:      { ad: 'Karga',       soz: 'Parlayan her şeye bir bakar.',              yon: { sabir: 0.1, cesaret: -0.1, merak: 1.0, yakinlik: -0.8 }, denge: -0.06 },
    keci:       { ad: 'Dağ keçisi',  soz: 'Yol yoksa yokuş vardır.',                   yon: { sabir: -0.8, cesaret: 1.0, merak: -0.3, yakinlik: 0 },    denge: -0.21 },
    kaplumbaga: { ad: 'Kaplumbağa',  soz: 'Acele etmez, ama yolu bitirir.',            yon: { sabir: 1.0, cesaret: -0.7, merak: 0.1, yakinlik: 0.1 },   denge: -0.04 },
    kirpi:      { ad: 'Kirpi',       soz: 'Önce dikenini, sonra kalbini gösterir.',    yon: { sabir: -0.2, cesaret: -0.8, merak: -0.7, yakinlik: 0.6 }, denge: -0.02 },
  },
};

const sikistir = (x) => Math.max(-1, Math.min(1, x));

// Ölçülerden dört özelliği hesaplar. 0 sıradan demektir, artı ve eksi uçlar yaklaşık 2'ye kadar gider.
function ozellikHesapla(olculer, K = KURALLAR) {
  const top = {}, pay = {};
  for (const o in K.ozellikler) { top[o] = 0; pay[o] = 0; }
  const ekle = (etki, v, enCok) => { for (const o in etki) { top[o] += etki[o] * v; pay[o] += Math.abs(enCok ?? etki[o]); } };
  for (const s of K.sahneler) {
    const m = olculer[s.id] || {};
    for (const k in s.olculer) {
      const r = s.olculer[k];
      ekle(r.etki, sikistir(((m[k] ?? 0) - r.az) / (r.cok - r.az) * 2 - 1));
    }
    if (s.secim && s.secim[m.secim]) ekle(s.secim[m.secim].etki, 1);
  }
  for (const o in top) top[o] = ((pay[o] ? top[o] / pay[o] : 0) - K.olcek[o][0]) / K.olcek[o][1];
  return top;
}

// Özelliklere bakıp hayvanı seçer.
function hayvanSec(ozellik, K = KURALLAR) {
  const puan = {};
  let en = null;
  for (const h in K.hayvanlar) {
    const { yon, denge } = K.hayvanlar[h];
    let p = 0, boy = 0;
    for (const o in yon) { p += yon[o] * (ozellik[o] || 0); boy += yon[o] ** 2; }
    puan[h] = p / Math.sqrt(boy) + denge;
    if (en === null || puan[h] > puan[en]) en = h;
  }
  return { hayvan: en, puan };
}

globalThis.KURALLAR = KURALLAR;
globalThis.sikistir = sikistir;
globalThis.ozellikHesapla = ozellikHesapla;
globalThis.hayvanSec = hayvanSec;
