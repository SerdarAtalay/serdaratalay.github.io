// GÜNÜN ATAĞI: bütün kurallar burada. Son Çağrı'nın pas kuralı, tek atağa indirilmiş hali.
// Oyuncu = sahada bir yer. sayi: kaleye yakınlık (1..9). serit: 0 sol, 1 orta, 2 sağ.
const KURAL = {
  oyuncu: 7, enUzun: 5, hak: 3,
  ileri: 1, ayniSayi: 3, ayniSerit: 2, // pasın çarpana eklediği; geriye pas 0
  enKolay: 0.85, // "büyükleri sırala" ya da "tek renge oyna" bundan iyi sonuç veriyorsa o gün elenir
  dengeIlk: 4, // 27 Aralık: aşağıdaki denge bu günden başlar, önceki günlerin sahası değişmez
  adimAdim: [0.78, 0.99], // her pasta en iyisini seçen dikkatli oyuncu yaklaşsın ama tam bulamasın
  carpan: [[0, 11], [12, 12], [13, 13], [0, 11], [13, 13], [0, 11], [13, 13]], // pazardan başlar: en iyi yolun çarpanı. Her gün değişsin ki "dört pas da +3" ezberi yetmesin; pazartesi en kolayı
  atla: {"5":7,"6":1,"9":1,"12":2,"16":1,"17":1,"26":5}, // denemede uçta kalan günler: kaç saha geçilsin (sinama/zorluk.js ile seçildi)
  yakin: [6, 16], // en iyinin %90'ına varan beş kişilik dizi sayısı: az olursa çok zor, çok olursa çok kolay
};
const ILK_GUN = Date.UTC(2026, 11, 24);
const gunNo = (d = new Date()) => Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - ILK_GUN) / 864e5) + 1;
const gunTarih = (n) => new Date(ILK_GUN + (n - 1) * 864e5);

const zar = (t) => () => { t |= 0; t = t + 0x6D2B79F5 | 0; let x = Math.imul(t ^ t >>> 15, 1 | t); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
const pasDegeri = (a, b) => (b.sayi > a.sayi ? KURAL.ileri : b.sayi === a.sayi ? KURAL.ayniSayi : 0) + (a.serit === b.serit ? KURAL.ayniSerit : 0);
function say(z) {
  let guc = 0, carpan = 1;
  z.forEach((k, i) => { guc += k.sayi; if (i) carpan += pasDegeri(z[i - 1], k); });
  return { guc, carpan, puan: z.length ? guc * carpan : 0 };
}
function enIyi(el) { // bütün dizileri dener (7 oyuncu, en çok 5 pas: 3.619 dizi)
  let en = { puan: 0 }, kac = 0; const z = [], u = [];
  const gez = () => {
    if (z.length) { const p = say(z).puan; if (p > en.puan) { en = { puan: p, dizi: z.map((k) => k.no) }; kac = 1; } else if (p === en.puan) kac++; }
    if (z.length < KURAL.enUzun) for (let i = 0; i < el.length; i++) if (!u[i]) { u[i] = 1; z.push(el[i]); gez(); z.pop(); u[i] = 0; }
  };
  gez(); return { ...en, kac };
}
const buyukler = (el) => el.slice().sort((a, b) => b.sayi - a.sayi).slice(0, 5).sort((a, b) => a.sayi - b.sayi);
const tekRenk = (el) => [0, 1, 2].map((s) => el.filter((k) => k.serit === s).sort((a, b) => a.sayi - b.sayi)).sort((a, b) => b.length - a.length).flat().slice(0, 5);
function adimAdim(el) { // her oyuncudan başlayıp hep o an en çok büyüten pası seçer
  return Math.max(...el.map((b) => { const z = [b]; while (z.length < KURAL.enUzun) z.push(el.filter((k) => !z.includes(k)).reduce((a, k) => (say([...z, k]).puan > say([...z, a]).puan ? k : a))); return say(z).puan; }));
}
function yakinSay(el, sinir) {
  let c = 0; const z = [], u = [];
  const gez = () => { if (z.length === KURAL.enUzun) return void (say(z).puan >= sinir && c++); for (let i = 0; i < el.length; i++) if (!u[i]) { u[i] = 1; z.push(el[i]); gez(); z.pop(); u[i] = 0; } };
  gez(); return c;
}
const arada = (x, [a, b]) => x >= a && x <= b;
const dengeli = (el, en, gun) => arada(say(en.dizi.map((i) => el[i])).carpan, KURAL.carpan[gun]) && arada(adimAdim(el) / en.puan, KURAL.adimAdim) && arada(yakinSay(el, en.puan * 0.9), KURAL.yakin);
// Herkese aynı gün aynı saha. Kolay ya da çok cevaplı günler atlanır.
function gunuKur(n) {
  const r = zar(n * 7919 + 20261224); let atla = KURAL.atla[n] || 0;
  for (;;) {
    const d = Array.from({ length: 27 }, (_, i) => ({ serit: i / 9 | 0, sayi: i % 9 + 1 }));
    for (let i = 26; i > 0; i--) { const j = r() * (i + 1) | 0; [d[i], d[j]] = [d[j], d[i]]; }
    const el = d.slice(0, KURAL.oyuncu).sort((a, b) => a.sayi - b.sayi || a.serit - b.serit).map((k, no) => ({ ...k, no })), en = enIyi(el);
    if (en.kac <= 2 && Math.max(say(buyukler(el)).puan, say(tekRenk(el)).puan) <= en.puan * KURAL.enKolay && (n < KURAL.dengeIlk || dengeli(el, en, gunTarih(n).getUTCDay())) && !atla--) return { n, el, en };
  }
}
const yuzde = (puan, en) => (puan >= en ? 100 : Math.min(99, Math.round(puan / en * 100)));
Object.assign(globalThis, { KURAL, gunNo, gunTarih, zar, pasDegeri, say, enIyi, gunuKur, adimAdim, yakinSay, yuzde, buyukler, tekRenk });
