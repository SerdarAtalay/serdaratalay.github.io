// SON ÇAĞRI: sahne, akış ve dokunuş. Kural sayıları kurallar.js'te, figürler cizim.js'tedir.
// Sanal ekran en az 390 x 700 birimdir; fazlası manzaraya gider.

function oyunKur({ ctx: c, tuval, rastgele = Math.random, azHareket = false, titret = () => {}, ses = () => {}, sesAcik = () => true, sesDegis = () => {}, kayit = null }) {
  const K = KURALLAR, YAZI = '"Baloo 2", system-ui, sans-serif', KOYU = '#2a1029', KREM = '#fff0cd';
  const ara = (a, b) => a + (b - a) * rastgele(), kar = (a, b, u) => a + (b - a) * u;
  let W = 390, H = 780, olcek = 2, cx = 195, yF, yN, zaman = 0;
  const KALE = 74, KALEBOY = 64, YAKIN = 1.95;

  // Üç maç aynı avluda: gün batımı, akşam, gece mavisi. Sonraki üç maç tel örgünün önünde: içerisi hep aydınlık.
  const PALET = [
    { gok: ['#ffc98a', '#e9665a'], ay: [86, 128, 40, '#fff0c9'], uzak: '#dd6a5e', orta: '#8d3350', orta2: '#7a2a49', pen: '#5f2042', duvar: ['#6b2546', '#571c3b'], yer: ['#74304c', '#331430'], alt: '#2a1029', cizgi: '#ffd9b0' },
    { gok: ['#f59a7a', '#7d3a70'], ay: [70, 92, 30, '#ffdcb4'], uzak: '#a84d72', orta: '#5f2a5a', orta2: '#50234f', pen: '#3c1840', duvar: ['#4c2150', '#3c1942'], yer: ['#573060', '#261333'], alt: '#20102c', cizgi: '#f3cdd0' },
    { gok: ['#6d86b4', '#26345f'], ay: [-84, 150, 20, '#f3f3dc'], uzak: '#3c4d7e', orta: '#27325c', orta2: '#212a50', pen: '#19203f', duvar: ['#2c3563', '#222a52'], yer: ['#35406f', '#141b35'], alt: '#101630', cizgi: '#c9d8f0' },
    { gok: ['#79b3a4', '#234a68'], ay: [118, 172, 13, '#e9f3e0'], uzak: '#3f7f83', orta: '#1f4a58', orta2: '#1a3f4e', pen: '#143240', duvar: ['#1f4a58', '#1a3f4e'], yer: ['#2f6063', '#12303a'], alt: '#0d222c', cizgi: '#d3f0e2' },
    { gok: ['#4d8f92', '#17324f'], ay: [102, 178, 13, '#e9f3e0'], uzak: '#2f676f', orta: '#183c4a', orta2: '#143341', pen: '#0f2834', duvar: ['#183c4a', '#143341'], yer: ['#285458', '#0f2833'], alt: '#0a1b25', cizgi: '#c4e6da' },
    { gok: ['#2f6a76', '#0e1d38'], ay: [84, 182, 13, '#e9f3e0'], uzak: '#234f5c', orta: '#122e3c', orta2: '#0f2734', pen: '#0b1e2a', duvar: ['#122e3c', '#0f2734'], yer: ['#20464d', '#0b1f2a'], alt: '#07141d', cizgi: '#b4dcd2' },
    { gok: ['#2b2348', '#120d24'], orta: '#2b2247', orta2: '#211938', yer: ['#4b3a63', '#171029'], alt: '#0d0818', cizgi: '#f3e3c0', isik: '#ffd9a0', ic: ['#8f7fb8', '#3b3468'] }, // tünelin ağzına doğru
    { gok: ['#241d40', '#0f0b20'], orta: '#251d3f', orta2: '#1c1531', yer: ['#443558', '#130d24'], alt: '#0b0716', cizgi: '#f3e3c0', isik: '#ffe3b0', ic: ['#9d8bbd', '#443a70'] },
    { gok: ['#1d1735', '#0b0818'], orta: '#1f1836', orta2: '#171129', yer: ['#3c2f50', '#0f0a1e'], alt: '#090512', cizgi: '#f3e3c0', isik: '#ffedc6', ic: ['#b09cc6', '#51457c'] },
  ];

  // ---------- durum ----------
  const bos = () => ({ mac: 0, tur: 0, yildiz: 0, tutulan: null, basi: [], gizli: [], acilan: [], sonVurus: 0, yoldaslar: [], hak: K.bosHak, puan: 0, atak: 0, degisiklik: 0, gol: 0, kapali: null, el: [], deste: [], cop: [], enIyi: 0, ders: 0, secim: 0, secenekler: [] });
  let S = bos(), evre = 'baslik', et = 0, secili = [], adimlar = null, topYer = null, bekleyen = 0;
  let yakin = 0, gosterPuan = 0, sarsinti = 0, parlak = 0, parca = [], yazilar = [], kartYer = {}, sevinc = {}, baloncuk = null, akis = null, sut = null, izler = [], halkalar = [], gece = 0, sonDokunus = 0, kaleciGel = 1, basim = null;
  let donuk = 0, acele = 0, erkenIz = null, supur = null, dalga = 0, dalgaX = 0, kayan = null, kirpi = null, fener = 0, sonuk = 0, ozlem = 0, sek = null;
  const M = () => K.maclar[S.mac], HD = () => hedefPuan(S.mac, S.tur), B2 = () => M().bolum >= K.yildiz.bolum, BL = () => M().bolum, TUN = () => BL() === 3, geriYok = () => !!(K.bolumler[BL()] || {}).geriYok, yh = (id) => yoldasHali(id, BL()), KY = (z) => kaleciYeri(z, M().kaleci, faz(), S.sonVurus || 0), sallanir = () => !!(M().kaleci.salla || M().kaleci.duraklar), D = () => ({ yoldaslar: S.yoldaslar, kapali: S.kapali, atak: S.atak, gol: S.gol, bolum: BL(), acilan: S.acilan });
  const elim = () => { const e = S.gizli.length ? [...S.el.filter((k) => S.gizli.includes(k.id)), ...S.el.filter((k) => !S.gizli.includes(k.id))] : S.el; return B2() ? [...e, YILDIZ] : e; }, // karanlıktakiler başta durur, yeri sayısını ele vermesin
     dolu = () => S.yildiz >= K.yildiz.isik, koyum = () => (S.mac > 5 ? '#0b0715' : S.mac > 2 ? '#0a2029' : S.mac === 2 ? '#141a35' : KOYU);
  const git = (e) => { evre = e; et = 0; acele = 0; if (kayit && e !== 'baslik') kayit.yaz(sakla()); };

  function boyutla(w, h, o) { W = w; H = h; olcek = o; cx = W / 2; yF = Math.round(H * 0.335); yN = H - 288; for (const k in depo) delete depo[k]; kartYer = {}; }
  // Kartın sahadaki yeri: şerit -1..1, sayı 0..9.
  function yer(s, n) { const u = 1 - (1 - kis(n / 9.7)) ** 1.25, b = 1 - 0.44 * u; return { x: cx + s * 106 * b, y: kar(yN - 4, yF + 15, u), b }; }
  const kartinYeri = (k) => { if (k.id === 'yildiz') return yer(0, 9.2); const p = yer(YON[k.serit], k.sayi); p.x += (k.sayi % 2 ? 15 : -15) * p.b; return p; };

  function yaz(m, x, y, boy, renk = KREM, o = {}) {
    c.font = `${o.kalin || 700} ${boy}px ${YAZI}`; c.textAlign = o.hiza || 'center'; c.textBaseline = 'middle';
    if (o.golge) { c.fillStyle = o.golge; c.fillText(m, x, y + boy * 0.07 + 2); }
    c.fillStyle = renk; c.fillText(m, x, y + boy * 0.07);
  }
  function bol(m, boy, en, kalin = 500) { c.font = `${kalin} ${boy}px ${YAZI}`; const s = []; let l = ''; for (const k of m.split(' ')) { if (l && c.measureText(l + ' ' + k).width > en) { s.push(l); l = k; } else l = l ? l + ' ' + k : k; } s.push(l); return s; }

  // ---------- parçacıklar ----------
  function sac(x, y, n, renkler, o = {}) { if (azHareket) n = Math.ceil(n / 5); for (let i = 0; i < n; i++) { const a = ara(0, TAU), v = ara(0.2, 1) * (o.hiz || 90); parca.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.yukari || 0), o: ara(0.5, 1) * (o.omur || 0.9), t: 0, r: ara(1.5, 4) * (o.buyuk || 1), c: renkler[i % renkler.length], g: o.g ?? 60, kon: o.konfeti, d: ara(0, 6) }); } }
  function konfeti(n) { for (const q of [0.15, 0.85]) sac(W * q, H * 0.32, n / 2, ['#ffd98a', '#ff9a72', '#86d6c4', '#fff0cd', '#e2605a'], { hiz: 260, yukari: 190, g: 260, omur: 2.6, buyuk: 1.6, konfeti: true }); }
  function parcaCiz() { for (const p of parca) { c.globalAlpha = kis((p.o - p.t) / p.o * 2); c.fillStyle = p.c; if (p.kon) { c.save(); c.translate(p.x, p.y); c.rotate(p.d + p.t * 4); const k = Math.cos(p.t * 7 + p.d); c.fillRect(-p.r, -p.r * 0.7 * k, p.r * 2, p.r * 1.4 * k); c.restore(); } else daire(c, p.x, p.y, p.r); } c.globalAlpha = 1; }
  const ucan = (m, x, y, renk, boy = 24) => yazilar.push({ m, x, y, renk, boy, t: 0 });

  // ---------- mahalle ----------
  const depo = {}; let pencereler = [];
  function mahalle(k, m) {
    const p = PALET[m]; let s = 11, g; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; pencereler = [];
    if (m > 5) tunelAgzi(k, m, p, r); else {
    g = k.createLinearGradient(0, yF, 0, 0); g.addColorStop(0, p.gok[0]); g.addColorStop(1, p.gok[1]); k.fillStyle = g; k.fillRect(-W, -H, W * 3, H * 3);
    if (m === 2) { k.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { k.globalAlpha = 0.25 + r() * 0.55; daire(k, r() * W, r() * yF * 0.7, 0.5 + r()); } k.globalAlpha = 1; }
    const [ax, ay, ar, ak] = p.ay; hale(k, cx + ax, yF - ay, ar * 4, ak, 0.6); k.fillStyle = ak; if (m !== 2) daire(k, cx + ax, yF - ay, ar);
    if (m === 2) { k.save(); k.translate(cx + ax, yF - ay); k.rotate(-0.45); k.beginPath(); k.arc(0, 0, ar, Math.PI * 0.5, Math.PI * 1.5); k.quadraticCurveTo(-ar * 0.95, 0, 0, ar); k.fill(); k.restore(); }
    else { k.fillStyle = m > 2 ? '#9cc7c4' : '#ffe2a8'; k.globalAlpha = m > 2 ? 0.14 : 0.32; for (let i = 0; i < 5; i++) { const x = r() * W, y = yF * (0.2 + r() * 0.35), w = 40 + r() * 46; elips(k, x, y, w, 4.5); elips(k, x + w * 0.3, y - 5, w * 0.5, 4.5); } k.globalAlpha = 1; }
    if (m > 2) telOnu(k, m, p, r); else {
    // uzak şehir
    k.fillStyle = p.uzak; for (let x = -20; x < W + 20;) { const w = 22 + r() * 34, h = 98 + r() * 46; k.fillRect(x, yF - h, w + 1, h); if (r() > 0.6) k.fillRect(x + w * 0.5, yF - h - 14, 2, 14); x += w; }
    k.strokeStyle = p.uzak; k.lineWidth = 3; k.beginPath(); k.moveTo(cx - 40, yF - 110); k.lineTo(cx - 40, yF - 186); k.moveTo(cx - 58, yF - 178); k.lineTo(cx + 6, yF - 178); k.moveTo(cx - 40, yF - 186); k.lineTo(cx + 2, yF - 178); k.moveTo(cx - 6, yF - 178); k.lineTo(cx - 6, yF - 158); k.stroke();
    // apartmanlar
    const bina = (x, w, h, renk) => {
      k.fillStyle = renk; k.fillRect(x, yF - h, w, h); k.fillRect(x - 3, yF - h, w + 6, 6);
      k.fillStyle = renk; k.fillRect(x + w * 0.2, yF - h - 12, 20, 12); cizgi(k, renk, 2, x + w * 0.7, yF - h, x + w * 0.7, yF - h - 22, x + w * 0.7 - 7, yF - h - 18, x + w * 0.7 + 7, yF - h - 18); k.beginPath(); k.arc(x + w * 0.46, yF - h - 7, 7, 0.4, 3.4); k.fill();
      const n = Math.max(2, Math.floor(w / 27)), a = w / n; for (let i = 0; i < n; i++) for (let j = 0; j * 31 < h - 100; j++) { const px = x + i * a + a / 2 - 7, py = yF - h + 15 + j * 31; k.fillStyle = p.pen; kutu(k, px, py, 14, 18, 2); k.fill(); pencereler.push([px, py, r()]); if ((i + j) % 3 === 0) { k.fillStyle = p.pen; k.fillRect(px - 5, py + 18, 24, 3); for (let q = 0; q < 5; q++) k.fillRect(px - 5 + q * 5.6, py + 18, 1.4, 8); } }
    };
    for (let i = 0; cx - 78 - i * 96 > -10; i++) bina(cx - 78 - (i + 1) * 96, 94, [196, 168, 214, 182, 200][i % 5] * Math.min(1.12, yF / 232), i % 2 ? p.orta2 : p.orta);
    for (let i = 0; cx + 84 + i * 100 < W + 10; i++) bina(cx + 84 + i * 100, 98, [172, 206, 180, 210, 176][i % 5] * Math.min(1.12, yF / 232), i % 2 ? p.orta2 : p.orta);
    // çamaşır ipi
    k.strokeStyle = p.orta2; k.lineWidth = 1.6; const iy = yF - 118; k.beginPath(); k.moveTo(cx - 80, iy); k.quadraticCurveTo(cx + 4, iy + 20, cx + 86, iy - 6); k.stroke();
    [['#ff9a72', -50, 0], ['#fff0cd', -22, 1], ['#86d6c4', 10, 0], ['#ffd98a', 40, 1]].forEach(([renk, x, t]) => { const u = (x + 80) / 166, y = iy + 40 * u * (1 - u) - 6 * u * u + 0.5; k.fillStyle = renk; k.globalAlpha = m === 2 ? 0.5 : 0.85; k.beginPath(); if (t) k.rect(cx + x - 7, y, 14, 17); else { k.moveTo(cx + x - 11, y + 2); k.lineTo(cx + x - 5, y); k.lineTo(cx + x + 5, y); k.lineTo(cx + x + 11, y + 2); k.lineTo(cx + x + 8, y + 8); k.lineTo(cx + x + 6, y + 6); k.lineTo(cx + x + 6, y + 18); k.lineTo(cx + x - 6, y + 18); k.lineTo(cx + x - 6, y + 6); k.lineTo(cx + x - 8, y + 8); } k.fill(); k.globalAlpha = 1; });
    // duvar ve tebeşirle çizilmiş kale
    g = k.createLinearGradient(0, yF - 78, 0, yF); g.addColorStop(0, p.duvar[0]); g.addColorStop(1, p.duvar[1]); k.fillStyle = g; k.fillRect(-W, yF - 78, W * 3, 84); k.fillStyle = p.duvar[1]; k.fillRect(-W, yF - 82, W * 3, 7);
    k.strokeStyle = p.orta2; k.globalAlpha = 0.55; k.lineWidth = 1.2; for (let i = 0; i < 46; i++) { const x = Math.round(r() * W / 18) * 18, y = yF - 68 + Math.floor(r() * 6) * 11; k.strokeRect(x, y, 18, 11); } k.globalAlpha = 1;
    k.strokeStyle = p.cizgi; k.lineCap = k.lineJoin = 'round'; for (const [kl, al] of [[5, 0.75], [2.4, 0.9]]) { k.lineWidth = kl; k.globalAlpha = al; k.beginPath(); k.moveTo(cx - KALE, yF + 2); k.lineTo(cx - KALE + 1.5, yF - KALEBOY * 0.5); k.lineTo(cx - KALE - 1, yF - KALEBOY); k.lineTo(cx - 10, yF - KALEBOY + 1.6); k.lineTo(cx + KALE + 1, yF - KALEBOY - 0.6); k.lineTo(cx + KALE - 1, yF - KALEBOY * 0.4); k.lineTo(cx + KALE + 0.5, yF + 2); k.stroke(); } k.globalAlpha = 1;
    } }
    // yer ve saha
    g = k.createLinearGradient(0, yF, 0, yN + 30); g.addColorStop(0, p.yer[0]); g.addColorStop(1, p.yer[1]); k.fillStyle = g; k.fillRect(-W, yF + 2, W * 3, H);
    if (m > 5) tunelDuvari(k, m, p, r);
    g = k.createLinearGradient(0, yN + 8, 0, yN + 60); g.addColorStop(0, p.alt + '00'); g.addColorStop(1, p.alt); k.fillStyle = g; k.fillRect(-W, yN + 8, W * 3, H * 2);
    for (const q of [-1, 0, 1]) { const a = yer(q - 0.46, 0), b = yer(q + 0.46, 0), e = yer(q + 0.46, 9.7), f = yer(q - 0.46, 9.7); k.fillStyle = m > 2 && q < 0 ? (m > 5 ? '#ff7a58' : '#ff6a4a') : SERIT_RENK[K.seritler[q + 1]][0]; k.globalAlpha = m > 2 ? (q < 0 ? 0.4 : 0.26) : 0.2; k.beginPath(); k.moveTo(a.x, a.y); k.lineTo(b.x, b.y); k.lineTo(e.x, e.y); k.lineTo(f.x, f.y); k.fill(); }
    k.strokeStyle = p.cizgi; k.lineWidth = 2; k.globalAlpha = 0.4; const cz = (...n) => { k.beginPath(); n.forEach(([q, d], i) => { const a = yer(q, d); i ? k.lineTo(a.x + (r() - 0.5), a.y) : k.moveTo(a.x, a.y); }); k.stroke(); };
    cz([-1.5, 0], [-1.5, 9.7], [1.5, 9.7], [1.5, 0]); cz([-0.95, 9.7], [-0.95, 7.4], [0.95, 7.4], [0.95, 9.7]); const o = yer(0, 0.2); k.beginPath(); k.ellipse(o.x, o.y, 58, 17, 0, Math.PI, TAU); k.stroke(); k.globalAlpha = 1;
    if (m < 6) { k.fillStyle = p.yer[1]; for (let i = 0; i < 26; i++) { const x = r() * W, b = 4 + r() * 7; k.beginPath(); k.moveTo(x - 3, yF + 5); k.quadraticCurveTo(x, yF - b * 0.3, x + (r() - 0.5) * 8, yF - b); k.quadraticCurveTo(x + 2, yF - b * 0.2, x + 3, yF + 5); k.fill(); } }
  }
  // 2. bölüm: kulübün tel örgüsü. İçeride ışık var, biz dışarıdayız.
  function telOnu(k, m, p, r) {
    k.fillStyle = '#fff'; for (let i = 0; i < 26; i++) { k.globalAlpha = 0.1 + r() * 0.2 + (m - 3) * 0.12; daire(k, r() * W, r() * yF * 0.55, 0.4 + r() * 0.7); } k.globalAlpha = 1;
    k.fillStyle = p.uzak; k.globalAlpha = 0.7; for (let x = -20; x < W + 20;) { const w = 24 + r() * 30, h = 74 + r() * 26; k.fillRect(x, yF - h, w + 1, h); x += w; } k.globalAlpha = 1;
    // projektörler ve aydınlık çim
    for (const q of [-88, 96, ...(W > 520 ? [230, 340] : [])]) { hale(k, cx + q, yF - 146, 84, '#f4ffdc', 0.62); const g = k.createLinearGradient(0, yF - 146, 0, yF - 20); g.addColorStop(0, '#f4ffdc66'); g.addColorStop(1, '#f4ffdc00'); k.fillStyle = g; k.beginPath(); k.moveTo(cx + q - 6, yF - 146); k.lineTo(cx + q + 6, yF - 146); k.lineTo(cx + q * 0.4 + 74, yF - 16); k.lineTo(cx + q * 0.4 - 74, yF - 16); k.fill(); cizgi(k, p.orta, 3, cx + q, yF - 30, cx + q, yF - 146); k.fillStyle = p.orta; kutu(k, cx + q - 13, yF - 156, 26, 13, 2); k.fill(); k.fillStyle = '#fbffe8'; for (let i = 0; i < 3; i++) daire(k, cx + q - 8 + i * 8, yF - 149, 2.7); }
    let g = k.createLinearGradient(0, yF - 62, 0, yF + 2); g.addColorStop(0, '#4fae7c'); g.addColorStop(1, '#8fdc9b'); k.fillStyle = g; k.fillRect(-W, yF - 60, W * 3, 64); k.fillStyle = '#ffffff22'; for (let i = -6; i < 14; i++) { k.beginPath(); const x = cx + (i - 4) * 46; k.moveTo(x + 8, yF - 60); k.lineTo(x + 28, yF - 60); k.lineTo(x + 36, yF + 2); k.lineTo(x - 4, yF + 2); k.fill(); }
    k.strokeStyle = '#f2fff0'; k.lineWidth = 1.4; k.globalAlpha = 0.6; k.beginPath(); k.moveTo(-W, yF - 52); k.lineTo(W * 2, yF - 52); k.stroke(); k.beginPath(); k.ellipse(cx + 8, yF - 32, 34, 8, 0, 0, TAU); k.stroke(); k.strokeRect(cx - 104, yF - 60, 26, 14); k.globalAlpha = 1;
    // kulüp binası (içeride) ve bizim taraftaki apartman
    const pen = (x, y) => { k.fillStyle = p.pen; kutu(k, x, y, 14, 18, 2); k.fill(); pencereler.push([x, y, r()]); }, kx = cx + 122;
    k.fillStyle = p.orta2; k.fillRect(kx, yF - 122, W, 124); k.fillRect(kx - 5, yF - 127, W, 7); for (let i = 0; kx + 14 + i * 26 < W + 8; i++) for (let j = 0; j < 2; j++) pen(kx + 12 + i * 26, yF - 112 + j * 28);
    const bx = cx - 108, h = Math.min(236, yF * 0.94); k.fillStyle = p.orta; k.fillRect(-W, yF - h, bx + W, h + 4); k.fillRect(-W, yF - h, bx + W + 4, 6); cizgi(k, p.orta, 2, bx - 24, yF - h, bx - 24, yF - h - 20, bx - 32, yF - h - 16, bx - 16, yF - h - 16);
    for (let i = 0; bx - 24 - i * 27 > -14; i++) for (let j = 0; j * 31 < h - 100; j++) pen(bx - 22 - i * 27, yF - h + 15 + j * 31);
    cizgi(k, p.orta2, 1.6, bx, yF - 176, cx, yF - 160, W + 6, yF - 172);
  }
  // 3. bölüm: stat tüneli. Arkamız karanlık, önümüzde ışık.
  const AG = 112, AGY = 128; // tünel ağzının yarı eni ve boyu
  function agizYolu(k, x = 0) { k.beginPath(); k.moveTo(cx - AG - x, yF + 3); k.lineTo(cx - AG - x, yF - AGY + 26); k.quadraticCurveTo(cx - AG - x, yF - AGY - x, cx - AG + 30, yF - AGY - x); k.lineTo(cx + AG - 30, yF - AGY - x); k.quadraticCurveTo(cx + AG + x, yF - AGY - x, cx + AG + x, yF - AGY + 26); k.lineTo(cx + AG + x, yF + 3); k.closePath(); }
  // Duvarda bir nokta: u 0 ağız, 1 bize yakın; v 0 yer, 1 tavan.
  function duvarda(k, yan, u, v, f) { const Y0 = yF + 2 + u * (yN - yF), T0 = yF - AGY - u * (yF - AGY + 24), y = Y0 + (T0 - Y0) * v, e = ((1 - v) * (yN - yF) - v * (yF - AGY + 24)) / 118 * yan, b = (Y0 - T0) / (AGY + 2); k.save(); k.translate(cx + yan * (AG + u * 118), y); k.transform(1, e, 0, 1, 0, 0); k.scale(0.62 * b, b); f(k); k.restore(); return [cx + yan * (AG + u * 118), y, b]; }
  function tunelAgzi(k, m, p, r) {
    k.fillStyle = p.gok[1]; k.fillRect(-W, -H, W * 3, H * 3); // tavan
    let g = k.createLinearGradient(0, yF - AGY, 0, -30); g.addColorStop(0, p.gok[0]); g.addColorStop(1, p.gok[1]); k.fillStyle = g; k.beginPath(); k.moveTo(cx - AG, yF - AGY); k.lineTo(cx + AG, yF - AGY); k.lineTo(cx + AG + 118, -24); k.lineTo(cx - AG - 118, -24); k.fill();
    k.strokeStyle = p.orta2; for (let i = 1; i < 6; i++) { const u = (i / 5.2) ** 1.5, y = yF - AGY - u * (yF - AGY + 24); k.lineWidth = 2 + u * 7; k.beginPath(); k.moveTo(cx - AG - u * 118, y); k.lineTo(cx + AG + u * 118, y); k.stroke(); }
    for (const [q, kl] of [[-0.62, 5], [-0.5, 3], [0.66, 4]]) { k.strokeStyle = '#3d325c'; k.lineWidth = kl; k.beginPath(); k.moveTo(cx + q * AG, yF - AGY); k.lineTo(cx + q * (AG + 118), -24); k.stroke(); } // borular
    k.save(); agizYolu(k); k.clip(); // ağızdan görünen stat
    g = k.createLinearGradient(0, yF - AGY, 0, yF); g.addColorStop(0, p.ic[1]); g.addColorStop(1, p.ic[0]); k.fillStyle = g; k.fillRect(cx - AG, yF - AGY, AG * 2, AGY + 4);
    for (const q of [-70, 78]) { hale(k, cx + q, yF - 104, 74, '#fff4d0', 0.75); k.fillStyle = '#fffbe8'; for (let i = 0; i < 4; i++) daire(k, cx + q - 9 + i * 6, yF - 106 + (i % 2) * 5, 2.6); }
    k.fillStyle = '#2d2650'; k.beginPath(); k.moveTo(cx - AG, yF - 66); k.quadraticCurveTo(cx, yF - 92, cx + AG, yF - 66); k.lineTo(cx + AG, yF - 24); k.lineTo(cx - AG, yF - 24); k.fill(); for (let i = 0; i < 260; i++) { const x = cx - AG + r() * AG * 2, u = r(), t = yF - 66 - 24 * (1 - ((x - cx) / AG) ** 2) * 0.55; k.fillStyle = ['#e2a07a', '#c9b7e0', '#86d6c4', '#ffd98a', '#7a6aa6'][i % 5]; k.globalAlpha = 0.35 + r() * 0.4; daire(k, x, t + 3 + u * (yF - 30 - t), 1.5); } k.globalAlpha = 1;
    g = k.createLinearGradient(0, yF - 26, 0, yF + 3); g.addColorStop(0, '#4f9a78'); g.addColorStop(1, '#a9e0a0'); k.fillStyle = g; k.fillRect(cx - AG, yF - 25, AG * 2, 30); k.fillStyle = '#ffffff20'; for (let i = -3; i < 4; i++) { k.beginPath(); k.moveTo(cx + i * 38, yF - 25); k.lineTo(cx + i * 38 + 17, yF - 25); k.lineTo(cx + i * 48 + 22, yF + 4); k.lineTo(cx + i * 48, yF + 4); k.fill(); }
    k.restore();
  }
  function tunelDuvari(k, m, p, r) {
    for (const q of [-1, 1]) { const g = k.createLinearGradient(cx + q * AG, 0, cx + q * (AG + 130), 0); g.addColorStop(0, '#5a4870'); g.addColorStop(0.25, p.orta); g.addColorStop(1, p.gok[1]); k.fillStyle = g; k.beginPath(); k.moveTo(cx + q * AG, yF + 2); k.lineTo(cx + q * AG, yF - AGY); k.lineTo(cx + q * (AG + 118), -24); k.lineTo(cx + q * W * 2, -24); k.lineTo(cx + q * W * 2, yN + 400); k.lineTo(cx + q * (AG + 118 * (1 + 400 / (yN - yF))), yN + 400); k.fill();
      k.strokeStyle = p.orta2; k.lineWidth = 1.6; for (const v of [0.16, 0.9]) { k.beginPath(); for (let u = 0; u <= 3; u += 0.25) { const Y0 = yF + 2 + u * (yN - yF), T0 = yF - AGY - u * (yF - AGY + 24); k.lineTo(cx + q * (AG + u * 118), Y0 + (T0 - Y0) * v); } k.stroke(); }
      for (const u of [0.18, 0.42, 0.78, 1.3, 2]) { const x = cx + q * (AG + u * 118); k.globalAlpha = 0.5; k.beginPath(); k.moveTo(x, yF + 2 + u * (yN - yF)); k.lineTo(x, yF - AGY - u * (yF - AGY + 24)); k.stroke(); k.globalAlpha = 1; } }
    duvarda(k, -1, 0.42, 0, (c2) => { c2.fillStyle = '#120c22'; c2.fillRect(-19, -74, 38, 74); c2.fillStyle = '#ffcf8a'; c2.globalAlpha = 0.85; c2.fillRect(-19, -2.5, 38, 2.5); c2.globalAlpha = 1; c2.fillStyle = '#2f2450'; c2.fillRect(-15, -71, 30, 67); c2.fillStyle = '#ffd98a'; daire(c2, -10, -34, 2.2); insan(c2, 1, -44, 17, { ten: '#8f7fb8' }); }); // soyunma odası
    if (W > 460) for (const q of [-1, 1]) duvarda(k, q, 1.35, 0, (c2) => { c2.fillStyle = '#2b2147'; c2.fillRect(-44, -22, 88, 5); for (const x of [-36, 0, 36]) c2.fillRect(x - 2, -18, 4, 18); }); // sıra
    k.strokeStyle = '#6d5a86'; k.lineWidth = 5; agizYolu(k, 2); k.stroke(); k.strokeStyle = p.isik; k.globalAlpha = 0.7; k.lineWidth = 1.6; agizYolu(k, 0); k.stroke(); k.globalAlpha = 1;
    const g = k.createLinearGradient(0, yF, 0, yN); g.addColorStop(0, p.isik + '78'); g.addColorStop(1, p.isik + '00'); k.fillStyle = g; k.beginPath(); k.moveTo(cx - AG + 8, yF + 2); k.lineTo(cx + AG - 8, yF + 2); k.lineTo(cx + AG + 70, yN); k.lineTo(cx - AG - 70, yN); k.fill(); // içeri vuran ışık
  }
  const RESIM = ['kova', 'cocuk', 'duvar', 'bayrak', 'abla', 'bekci'], resimYeri = (i) => [0.13 + (i % 3) * 0.2, i < 3 ? 0.76 : 0.46];
  function tunelCanli() {
    const p = PALET[S.mac], oran = kis(gosterPuan / HD()) * (evre === 'kayip' ? kis(1 - et * 0.9) : 1), n = 5;
    for (let i = 0; i < 9; i++) { const f = zaman * 0.7 + i * 2.1, x = cx - 96 + ((i * 47) % 190), y = yF - 46 - (i * 13) % 26; c.globalAlpha = kis(Math.sin(f * 1.7) * 2 - 1); c.fillStyle = '#fff'; daire(c, x, y, 1.7); } c.globalAlpha = 1; // tribünde parlayan ışıklar
    for (let i = 0; i < n; i++) for (const q of [-1, 1]) { const u = 0.92 - i * 0.2, d = parlak > 0.2 ? 1 : kis(oran * n - i + (i === 0 ? 0.18 : 0)); let P; P = duvarda(c, q, u, 0.93, (c2) => { c2.fillStyle = d > 0 ? `rgb(255,${kar(150, 236, d) | 0},${kar(120, 180, d) | 0})` : '#3b3058'; c2.fillRect(-9, -3, 18, 7); c2.strokeStyle = '#120c22'; c2.lineWidth = 1.4; c2.strokeRect(-9, -3, 18, 7); }); if (d > 0) hale(c, P[0], P[1] + 4, 46 * P[2], '#ffcf8a', d * 0.75); } // puan arttıkça duvar lambaları bize yakından ileriye yanar
    RESIM.forEach((id, i) => { const [u, v] = resimYeri(i), sv = sevinc['r' + i] || 0, yan = sv || (S.resim || [])[i]; duvarda(c, 1, u, v, (c2) => { c2.fillStyle = '#120c22'; c2.fillRect(-15, -17, 30, 36); c2.fillStyle = yan ? '#ffe2a0' : ['#8a5a7a', '#7a5a92', '#5a5f9a', '#4f8a86', '#4f8a86', '#3f6f7a'][i]; c2.fillRect(-12.5, -14.5, 25, 31); c2.save(); c2.beginPath(); c2.rect(-12.5, -14.5, 25, 31); c2.clip(); kaleciCiz(c2, id, 0, 16 - Math.abs(Math.sin(sv * Math.PI * 3)) * 5, 21, KURALLAR.maclar[i].kaleci.boy, yan ? zaman * (sv ? 2 : 0.8) : i, {}); if (!yan) { c2.fillStyle = '#1a123066'; c2.fillRect(-13, -15, 26, 32); } c2.restore(); }); }); // yendiğin kaleciler
    for (const h of halkalar) { c.strokeStyle = '#ffe2c4'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { const u = h.t - i * 0.22; if (u > 0 && u < 1) { c.globalAlpha = (1 - u) * 0.6; c.beginPath(); c.ellipse(h.x, h.y, 6 + u * 34, 9 + u * 50, 0, 0, TAU); c.stroke(); } } } c.globalAlpha = 1;
    // gerçek bir kale: ağları gol olunca dalgalanır
    const X0 = cx - KALE, ag = (x, y) => (dalga > 0 ? Math.exp(-(((x - dalgaX) / 34) ** 2)) * Math.sin((1 - dalga) * 16) * 7 * dalga * Math.sin((y - yF + KALEBOY) / KALEBOY * Math.PI) : 0);
    c.strokeStyle = '#fff'; c.globalAlpha = 0.3; c.lineWidth = 0.9; c.beginPath(); for (let i = 0; i <= 14; i++) for (let j = 0; j <= 6; j++) { const x = X0 + i * KALE * 2 / 14, y = yF - KALEBOY + j * (KALEBOY + 1) / 6; j ? c.lineTo(x + ag(x, y) * 0.4, y + ag(x, y)) : c.moveTo(x, y); } for (let j = 1; j < 6; j++) for (let i = 0; i <= 14; i++) { const x = X0 + i * KALE * 2 / 14, y = yF - KALEBOY + j * (KALEBOY + 1) / 6; i ? c.lineTo(x + ag(x, y) * 0.4, y + ag(x, y)) : c.moveTo(x, y); } c.stroke(); c.globalAlpha = 1;
    c.strokeStyle = '#fffaf0'; c.lineWidth = 4.6; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(X0, yF + 2); c.lineTo(X0, yF - KALEBOY); c.lineTo(cx + KALE, yF - KALEBOY); c.lineTo(cx + KALE, yF + 2); c.stroke();
    for (let i = 0; i < 12; i++) { const f = (zaman * (0.03 + i % 3 * 0.012) + i * 0.37) % 1, x = cx + Math.sin(i * 2.4 + zaman * 0.2) * 84, y = yF + 150 - f * 190; c.globalAlpha = Math.sin(f * Math.PI) * 0.5; c.fillStyle = p.isik; daire(c, x, y, 1.2 + i % 2 * 0.6); } c.globalAlpha = 1; // ışıkta toz
  }
  // Tel örgü canlı çizilir: gol olunca dalgalanır.
  function telCiz() {
    const p = PALET[S.mac], x0 = cx - 108, ust = yF - 92, s = 13, dg = (x, y) => (dalga > 0 ? Math.sin((Math.hypot(x - dalgaX, y - yF + 36) - (1 - dalga) * 190) * 0.12) * 6 * dalga * dalga * Math.exp(-(((Math.hypot(x - dalgaX, y - yF + 36) - (1 - dalga) * 170) / 60) ** 2)) : 0);
    c.strokeStyle = '#d8ece4'; c.lineWidth = 1; c.globalAlpha = 0.34; c.beginPath(); for (const e of [1, -1]) for (let x = x0 - (e > 0 ? 92 : 0); x < W + (e > 0 ? 0 : 92); x += s) for (let i = 0; i <= 6; i++) { const y = ust + i * 15.4, X = x + e * i * 15.4; if (X < x0) continue; X < x0 + 15.4 && e > 0 || !i ? c.moveTo(X, y + dg(X, y)) : c.lineTo(X, y + dg(X, y)); } c.stroke(); c.globalAlpha = 1;
    for (let x = x0; x < W + 20; x += 76) cizgi(c, p.orta2, 3.4, x, yF + 3, x, ust - 5); cizgi(c, p.orta2, 3, x0, ust, W + 10, ust);
    c.strokeStyle = p.cizgi; c.lineCap = c.lineJoin = 'round'; c.lineWidth = 4; c.globalAlpha = 0.92; c.beginPath(); c.moveTo(cx - KALE, yF + 1); c.lineTo(cx - KALE, yF - KALEBOY); c.lineTo(cx + KALE, yF - KALEBOY + 1); c.lineTo(cx + KALE, yF + 1); c.stroke(); c.globalAlpha = 1; // bantla çizilmiş kale
    const ax = cx + 104, ay = yF - 78; c.fillStyle = '#f4ead2'; c.save(); c.translate(ax, ay); c.rotate(0.05 + Math.sin(zaman * 1.7) * 0.015); c.fillRect(-13, 0, 26, 34); c.fillStyle = '#c94f5a'; c.fillRect(-13, 0, 26, 5); insan(c, -2, 30, 22, { ten: '#24404a', poz: 'vur' }); c.fillStyle = '#eda94c'; daire(c, 8.5, 22, 2.4); c.fillStyle = '#c94f5a'; daire(c, 0, 1, 1.6); c.restore(); // ilan
    for (const q of [-1, 1]) { const x = cx + q * (KALE + 2); c.fillStyle = q < 0 ? '#e2605a' : '#3d9a96'; kutu(c, x - 8, yF - 12, 16, 17, 5); c.fill(); c.fillStyle = '#00000030'; kutu(c, x - 5.5, yF - 5, 11, 8, 2.5); c.fill(); c.strokeStyle = q < 0 ? '#e2605a' : '#3d9a96'; c.lineWidth = 2; c.beginPath(); c.arc(x, yF - 12, 4, Math.PI, 0); c.stroke(); } // okul çantaları
  }
  // Telin arkasında antrenman sürer; biz gol atınca durup bakarlar.
  function iceridekiler() {
    const bak = parlak > 0.15 || (evre === 'kazandi'); for (let i = 0; i < 6; i++) { const v = 0.16 + (i % 3) * 0.05, f = zaman * v + i * 1.9, x = cx + 4 + Math.sin(f) * (74 + i * 5), y = yF - 40 + (i * 7) % 24, b = 17 + (i * 7 % 24) * 0.16; c.fillStyle = '#1b5a4540'; elips(c, x, y, 5, 1.4); insan(c, x, y, b, { ten: '#24564f', forma: i % 2 ? '#f6ffe8' : '#ffb27a', poz: bak ? 'sevin' : 'kos', t: zaman * 0.7 + i, yon: Math.cos(f) > 0 ? 1 : -1 }); }
    if (!bak) { const f = zaman * 0.16; c.fillStyle = '#fff'; daire(c, cx + 12 + Math.sin(f) * 74, yF - 41 - Math.abs(Math.sin(zaman * 4)) * 2, 1.8); }
  }
  // İlk yıldız: eldeki kartla birlikte parlar.
  const yildizYeri = () => [cx + 4, Math.max(98, yF * 0.44)];
  function yildizSekil(k, x, y, R, don = 0, ic = 0.46) { k.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + don + i * Math.PI / 5, q = i % 2 ? R * ic : R; k.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } k.closePath(); }
  function gokYildizi() {
    const [x, y] = yildizYeri(), u = S.yildiz / K.yildiz.isik, a = 0.35 + u * 0.65, t = 1 + 0.08 * Math.sin(zaman * 2.6) + ozlem * 0.5; hale(c, x, y, (20 + u * 44) * t, '#fff6d0', a * 0.9); c.fillStyle = '#fffbe6'; c.globalAlpha = kis(a + 0.2); yildizSekil(c, x, y, (3.4 + u * 5) * t, 0, 0.36); c.fill(); c.globalAlpha = 1;
  }
  function donusum(u) { const z = kar(1, YAKIN, u), fy = yF - KALEBOY / 2; return { z, x: cx - cx * z, y: kar(fy, H * 0.37, u) - fy * z }; }
  function arka(m, yakinMi) {
    const ad = m + (yakinMi ? 'y' : ''); if (depo[ad]) { pencereler = depo[ad].p; return depo[ad].t; }
    const t = tuval(Math.ceil(W * olcek), Math.ceil(H * olcek)), k = t.getContext('2d'); k.scale(olcek, olcek);
    if (yakinMi) { const d = donusum(1); k.translate(d.x, d.y); k.scale(d.z, d.z); }
    mahalle(k, m); depo[ad] = { t, p: pencereler }; return t;
  }

  // Bir maç boyunca yoldaşların durduğu yer.
  const YER = { kopek: () => [cx - 152, yN - 40, 60], ikizler: () => [cx + 112, yF - 80, 46], ucurtma: () => [cx + 52, yF - 132, 52], kedi: () => [cx - 104, yF - 80, 40], lamba: () => [cx + 164, yF + 62, 124], karinca: () => [cx + 146, yN - 2, 56], bisiklet: () => [cx - 146, yF + 24, 56], nine: () => [cx - 150, yF - 96, 54], bocek: () => [cx + 42 + Math.sin(zaman) * 9, yN - 24 + Math.cos(zaman * 1.3) * 5, 38], ayakkabi: () => [cx + 66, yF - 118, 46], radyo: () => [cx - 166, yN + 10, 40], fener: () => [cx - 44, yN + 10, 36], yarasa: () => [cx - 22, yF - 122, 40] };
  const YER2 = { ikizler: () => [cx - 100, yF + 12, 46], kedi: () => [cx + 108, yF + 8, 38], ucurtma: () => [cx - 58, yF - 116, 46], bisiklet: () => [cx - 156, yF + 34, 56], yarasa: () => [cx + 4, yF - 128, 40] };
  const YER3 = { kopek: () => [cx - 100, yF + 46, 44], ikizler: () => [cx + 112, yF + 34, 42], ucurtma: () => [cx + 88, yF - 62, 40], kedi: () => [cx + 138, yF + 84, 40], lamba: () => [cx - 176, yF + 206, 120], bisiklet: () => [cx - 148, yF + 104, 52], ayakkabi: () => [cx - 136, yF - 70, 42], fener: () => [cx - 44, yN + 10, 36], yarasa: () => [cx + 52, yF - AGY + 46, 42], nine: () => [cx - 162, yF - 26, 50] };
  const yy = (id) => (TUN() ? (YER3[id] || YER[id]) : B2() ? (YER2[id] || YER[id]) : YER[id])();
  const sevindir = (id) => { sevinc[id] = 0.001; };
  // Yoldaş işlediğinde ne kattığı kendi üstünden uçar.
  const katki = (r) => (r.kat ? ['×' + r.kat, '#ff9a72'] : r.guc ? ['+' + r.guc, '#ffe08a'] : r.carpan ? ['+' + r.carpan, '#ff9a72'] : ['%' + Math.round(r.pay * 100), '#ffe08a']);
  function tetik(id, kac = 1) { sevindir(id); const [x, y, b] = yy(id), r = yh(id), [m, renk] = katki(r.kat || kac < 2 ? r : { ...r, carpan: (r.carpan || 0) * kac }); ucan(m, kis(x, 26, W - 26), Math.max(118, y - b * 0.7), renk, 26); sac(x, y - b * 0.5, 7, [renk, '#fff3b0'], { hiz: 70, g: 0, omur: 0.7 }); }

  // Hayali takım arkadaşı: tek renk ışık silueti. Saydamlık üst üste binmesin diye ayrı tuvalde çizilir.
  let ht = null;
  function hayal(k, i, poz, gor = 1) {
    const p = kartinYeri(k), b = 64 * p.b, kap = k.serit === S.kapali, renk = kap ? '#6c6a86' : SERIT_RENK[k.serit][0], e = 64;
    if (!ht || ht.width !== Math.ceil(e * 1.5 * olcek)) ht = tuval(Math.ceil(e * 1.5 * olcek), Math.ceil(e * 1.6 * olcek));
    const q = ht.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, ht.width, ht.height); q.scale(olcek, olcek); insan(q, e * 0.75, e * 1.45, b, { ten: renk, poz, t: zaman * 0.7 + k.sayi, sac: k.sayi % 3, yon: YON[k.serit] > 0 ? -1 : 1 });
    if (!kap) hale(c, p.x, p.y - b * 0.45, b * 0.75, renk, 0.35 * gor); c.fillStyle = '#00000044'; elips(c, p.x, p.y, 13 * p.b, 3.6 * p.b);
    c.globalAlpha = (kap ? 0.45 : 0.88) * gor; c.drawImage(ht, p.x - e * 0.75, p.y - e * 1.45, e * 1.5, e * 1.6); c.globalAlpha = 1;
  }

  // ---------- maç akışı ----------
  function yeniOyun(tur = 0, biri = null) { S = bos(); S.tur = tur; if (tur) S.ders = 9; if (biri) S.yoldaslar = [biri]; gosterPuan = 0; macBasla(0); }
  function tunelden() { yeniOyun(); S.ders = 9; S.yoldaslar = ['kopek', 'kedi', 'lamba', 'ucurtma', 'ikizler', 'karinca']; macBasla(6); } // ilk iki bölümü bitirmiş biri için: altı yoldaşla tünelin başı
  function bolumBasi() { const ilk = K.maclar.findIndex((m) => m.bolum === M().bolum), y = S.basi, d = S.ders, e = S.enIyi, k = S.kirpi, ka = S.kalan; const tur = S.tur; S = { ...bos(), tur, ders: d, enIyi: e, kirpi: k, yoldaslar: ka ? [...y, ka] : y.slice() }; macBasla(ilk); S.basi = y; }
  function macBasla(no, tekrar) {
    if (!tekrar && (!no || K.maclar[no].bolum !== K.maclar[no - 1].bolum)) { S.hak = K.bosHak; S.basi = S.yoldaslar.slice(); }
    for (const k in depo) if (k[0] !== String(no)) delete depo[k]; // eski maçın manzarasını bellekten at
    Object.assign(S, { mac: no, puan: 0, atak: K.maclar[no].atak, degisiklik: K.maclar[no].degisiklik, gol: 0, kapali: null, sonVurus: 0, el: [], cop: [], deste: karistir(desteYap(), rastgele) });
    if (no === 0 && !S.ders) { S.el = K.ilkEl.map(kartYap); S.deste = S.deste.filter((k) => !K.ilkEl.includes(k.id)); }
    cek(); fenerTut(); kirpi = { u: 0 }; erkenIz = null; secili = []; gosterPuan = 0; yakin = 0; akis = sut = null; topYer = null; kartYer = {}; kaleciGel = 0; sonDokunus = 0; git('giris'); ses(no === 2 || no === 5 ? 'gir' : 'baslat');
  }
  function cek() { while (S.el.length < elBoyu(S.mac)) { if (!S.deste.length) { S.deste = karistir(S.cop, rastgele); S.cop = []; } S.el.push(S.deste.pop()); } S.el.sort((a, b) => a.sayi - b.sayi || YON[a.serit] - YON[b.serit]); }
  function karanlikSec() { S.acilan = []; S.gizli = M().guc === 'kartlarKaranlik' ? karistir(S.el.slice(), rastgele).slice(0, K.karanlik.kac).map((k) => k.id) : []; }
  function fenerTut() { karanlikSec(); S.tutulan = M().guc === 'enBuyukTutulur' ? tutulanKart(S.el).id : null; fener = 0; }
  function birak(z) { z = z.filter((k) => k.id !== 'yildiz'); S.el = S.el.filter((k) => !z.includes(k)); S.cop.push(...z); secili = []; cek(); }
  function kartaDokun(k) {
    const i = secili.indexOf(k); sonDokunus = zaman; const kp = kartYer[k.id], gz = S.gizli.includes(k.id);
    if (k.id === S.tutulan) { ses('yok'); titret(12); fener = 1; if (kp) kp.titre = 1; return; } // bekçi tutuyor
    if (k.id === 'yildiz' && !dolu()) { ses('uzak'); titret(12); ozlem = 1; if (kp) kp.titre = 0.6; return; }
    if (i >= 0 && !S.acilan.includes(k.id)) { secili.splice(i, 1); ses('geri'); return; }
    if (secili.length < K.enUzunAtak && i < 0 && !secilirMi(k, secili, S.mac, S.gizli)) { ses('yok'); titret(12); if (kp) kp.titre = 1; sonuk = 1; return; } // tünelde geri dönüş yok
    if (i >= 0 && S.acilan.includes(k.id)) { ses('yok'); if (kp) kp.titre = 1; return; } // atladın bir kere
    if (secili.length >= K.enUzunAtak && i < 0) { ses('yok'); titret(12); if (kp) kp.titre = 1; for (const q of secili) if (kartYer[q.id]) kartYer[q.id].hop = 1; return; }
    if (baloncuk && baloncuk.t > 0.4) baloncuk.t = Math.max(baloncuk.t, 2.75);
    if (gz) { S.gizli = S.gizli.filter((q) => q !== k.id); S.acilan.push(k.id); if (kp) kp.ac = 1; ses('ac'); titret([10, 30, 20]); }
    secili.push(k); const a = atakSay(secili, D()), s = a.adimlar[a.adimlar.length - 1], p = kartinYeri(k);
    ses('pas', a.carpan); titret(8); sac(p.x, p.y - 20, 6 + s.carpan * 4, [SERIT_RENK[k.serit][0], '#fff3b0'], { hiz: 60, g: 0 });
    const atl = gz && (secili.length < 2 || k.sayi >= secili[secili.length - 2].sayi) ? K.karanlik.carpan : 0, ham = s.carpan - atl - s.kim.reduce((t, id) => t + (yh(id).carpan || 0), 0); if (atl) { ucan('+' + atl, p.x - 26, p.y - 58 * p.b, '#fff3c8', 26); sac(p.x, p.y - 20, 14, ['#fff3c8', '#a487f0'], { hiz: 110, g: 0 }); } else if (gz) { ucan('+0', p.x - 26, p.y - 58 * p.b, '#9a90b4', 22); sac(p.x, p.y - 20, 7, ['#4a4066', '#6d6288'], { hiz: 40, g: 60 }); } if (ham) ucan('+' + ham, p.x + 24, p.y - 44 * p.b, '#ffb08a', 20 + ham * 2); else if (!(gz && !atl) && (secili.length > 1 || k.serit === S.kapali)) ucan('0', p.x + 22, p.y - 40 * p.b, '#b9b0c8', 19);
    s.kim.forEach((id) => tetik(id)); if (secili.length === 1) a.son.kim.forEach((id) => tetik(id, K.yoldaslar[id].ne === 'gol' ? S.gol : 1));
  }
  function degistir() { secili = secili.filter((k) => k.id !== 'yildiz'); if (!secili.length || !S.degisiklik) return ses('yok'); S.degisiklik--; birak(secili); ses('kart'); titret(10); sonDokunus = zaman; S.degistirdi = 1; }
  function atakBasla() {
    if (!secili.length) return ses('yok'); const h = atakSay(secili, D());
    erkenIz = null; akis = { z: secili.slice(), h, i: 0, t: 0, guc: 0, carpan: K.carpanBasi }; git('akis');
  }
  const faz = () => zaman * (M().kaleci.hizi || (M().kaleci.duraklar ? 1 : 0));
  // Kalenin ışıklı yeri: düz şut buraya giderse gol olur. Kart seçerken de, şutta da aynı ışık görünür.
  function isiklar(b, kal) { const n = 30, l = []; let a = null; for (let i = 0; i <= n; i++) { const x = -0.93 + 1.86 * (i + 0.5) / n, ac = i < n && acikMi(b, kal, x); if (ac && a === null) a = x - 0.031; if (!ac && a !== null) { l.push([a, x - 0.031]); a = null; } } return l; }
  function isikCiz(b, kal, g) { if (B2()) { c.fillStyle = (TUN() ? '#120c22' : '#0a2029') + hex(0.62 * g); c.fillRect(cx - KALE + 2, yF - KALEBOY + 2, KALE * 2 - 4, KALEBOY); } for (const [a, e] of isiklar(b, kal)) { const x0 = cx + a * (KALE - 9) - (a < -0.9 ? 6 : 0), x1 = cx + e * (KALE - 9) + (e > 0.9 ? 6 : 0), t = c.createLinearGradient(0, yF - KALEBOY, 0, yF + 2); t.addColorStop(0, '#fff3b0' + hex((B2() ? 0.62 : 0.42) * g)); t.addColorStop(1, (B2() ? '#ffe27a' : '#ffe9a0') + hex((0.88 + 0.1 * Math.sin(zaman * 4)) * g)); c.fillStyle = t; c.fillRect(x0, yF - KALEBOY + 2, x1 - x0, KALEBOY); const q = c.createLinearGradient(0, yF + 2, 0, yF + 40); q.addColorStop(0, '#ffe9a0' + hex(0.42 * g)); q.addColorStop(1, '#ffe9a000'); c.fillStyle = q; c.beginPath(); c.moveTo(x0, yF + 2); c.lineTo(x1, yF + 2); c.lineTo(x1 + (x1 - cx) * 0.22 + 5, yF + 40); c.lineTo(x0 + (x0 - cx) * 0.22 - 5, yF + 40); c.fill(); } }
  function yolGoster(b, kal) { let en = null; for (const q of isiklar(b, kal)) if (!en || q[1] - q[0] > en[1] - en[0]) en = q; if (en) { const h = (en[0] + en[1]) / 2; return [h, h]; } const s1 = b.x > 0 ? -1 : 1; for (const y of [s1, -s1]) if (golMu(b, kal, -y * 0.6, y * 0.8)) return [-y * 0.6, y * 0.8]; return [0.6, -0.8]; }
  function sutaGec() { const m = M(); sut = { bas: KY(akis.z), kaleci: m.kaleci, t: 0, atildi: false }; akis.guc = akis.h.guc; akis.carpan = akis.h.carpan; akis.h.son.kim.forEach(sevindir); git('sut'); }
  // Parmağın izi: başlangıç yönü ilk hamle, bitiş yönü gerçek hedef. İkisi farklıysa top kıvrılır.
  function sutAt(iz) {
    const a = iz[0], b = iz[iz.length - 1], dy = a[1] - b[1];
    if (dy < 45) { sut.ipucu = 1; et = 1; return; }
    const y = donusum(1), egim = (H - 140 - (H * 0.37)) / ((KALE - 9) * y.z), yon = (p, q) => kis((q[0] - p[0]) / Math.max(12, p[1] - q[1]) * egim, -0.93, 0.93);
    const bir = iz.find((p) => a[1] - p[1] > dy * 0.35) || b;
    vur(yon(a, bir), yon(a, b));
  }
  function vur(ilk, hedef) { Object.assign(sut, { atildi: true, ilk, hedef, t: 0, gol: golMu(sut.bas, sut.kaleci, ilk, hedef) }); izler = []; git('ucus'); ses('sut'); titret(15); }
  function carpti() {
    const h = akis.h, p = Math.round(h.puan * (sut.gol ? 1 : kurtarisPayi(S.yoldaslar))), y = topEkran(1), once = S.puan; akis.kazanc = p; akis.once = once; S.puan += p; S.enIyi = Math.max(S.enIyi, p); S.sonVurus = sut.hedef;
    if (sut.gol) { S.gol++; if (Math.abs(sut.hedef - sut.ilk) > 0.5) S.falso = (S.falso || 0) + 1; parlak = 1; sarsinti = Math.min(9, 3 + h.carpan * 0.5); ses('gol', h.carpan); titret([20, 30, 40]); if (!azHareket) donuk = h.carpan >= 12 ? 0.12 : 0.07; dalga = 1; dalgaX = cx + sut.hedef * (KALE - 9); if (B2() && !akis.z.some((k) => k.id === 'yildiz') && !dolu()) { S.yildiz++; akis.isik = 1; } if (p >= HD() * 0.6) kayan = { t: 0 }; sac(y.x, y.y, 30 + h.carpan * 3, ['#fff3b0', '#ffc97a', '#fff'], { hiz: 210, g: 90, omur: 1.1, buyuk: 1.4 }); if (h.carpan >= 10 || S.puan >= HD()) konfeti(90); if (S.yoldaslar.includes('bocek')) sevindir('bocek'); }
    else { sarsinti = 3; ses('tut'); titret(30); sac(y.x, y.y, 12, ['#cfc6e0', '#fff0cd'], { hiz: 90, g: 120 }); if (S.yoldaslar.includes('radyo')) tetik('radyo'); }
    git('sonuc');
  }
  function kalanSec() { const y = S.yoldaslar.filter((id) => !S.basi.includes(id)); S.kalan = y.length ? y[Math.floor(rastgele() * y.length)] : null; } // büyük kayıpta da bir yoldaş seninle kalır
  function atakBitti() {
    S.atak--; S.ders = Math.max(S.ders, 1) + (S.ders ? 1 : 0); const son = akis.z[akis.z.length - 1].serit; if (M().guc === 'sonSeritKapanir' && son !== 'yildiz' && S.kapali !== son) { S.kapali = son; ses('gir'); }
    if (akis.z.some((k) => k.id === 'yildiz')) S.yildiz = 0; birak(akis.z); fenerTut(); akis = null; sut = null; topYer = null; sonDokunus = zaman;
    if (S.puan >= HD()) { konfeti(140); ses('kazan'); titret([30, 50, 30, 50, 60]); git('kazandi'); } else if (S.atak <= 0) { kalanSec(); ses('kayip'); git('kayip'); } else git('sec');
  }
  const sonu = ['', 'son', 'son2', 'son3'];
  function odul() { S.secim = M().odul; if (S.mac >= K.maclar.length - 1) { S.basi = []; kalanSec(); return git(sonu[BL()]); } if (K.maclar[S.mac + 1].bolum !== BL()) return git(sonu[BL()]); secenekYap(); }
  function secenekYap() { S.secenekler = karistir(yoldasHavuzu(S.mac, S.yoldaslar), rastgele).slice(0, K.secenek); git('yoldas'); }
  function yoldasAl(id) { S.yoldaslar.push(id); S.secim--; ses('kazan'); titret(20); sevindir(id); akis = null; if (S.secim > 0) secenekYap(); else macBasla(S.mac + 1); }

  // ---------- zaman ----------
  function guncelle(dt) {
    if (donuk > 0) { donuk -= dt; return; } // gol anında kısacık donma
    zaman += dt; if (acele && ['akis', 'sonuc', 'kazandi'].includes(evre)) dt *= 2.6; et += dt; dalga = Math.max(0, dalga - dt * 0.8); ozlem = Math.max(0, ozlem - dt * 0.6); fener = Math.max(0, fener - dt * 0.7); sonuk = Math.max(0, sonuk - dt * 1.2); halkalar = halkalar.filter((h) => (h.t += dt * 0.7) < 1.5); if (kayan && (kayan.t += dt) > 1.2) kayan = null;
    if (kirpi && kirpi.git) kirpi.u += dt * 0.42; sekGuncelle(dt);
    if (evre === 'sut' && !sut.atildi) { if (sallanir()) sut.bas = KY(akis.z); if (erkenIz && yakin > 0.8) { const z = erkenIz; erkenIz = null; sutAt(z); } } sarsinti = Math.max(0, sarsinti - dt * 14); parlak = Math.max(0, parlak - dt * 0.8);
    for (const p of parca) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; if (p.kon) { p.vx *= 1 - dt; p.vy *= 1 - dt * 1.4; p.x += Math.sin(p.t * 5 + p.d) * 0.6; } } parca = parca.filter((p) => p.t < p.o && p.y < H + 30);
    for (const y of yazilar) y.t += dt; yazilar = yazilar.filter((y) => y.t < 0.9);
    for (const k in sevinc) { sevinc[k] += dt * (k === 'golge' ? 0.5 : k === 'dev' ? 0.8 : 1.7); if (sevinc[k] >= 1) delete sevinc[k]; }
    if (baloncuk && (baloncuk.t += dt) > 3) baloncuk = null;
    const yk = evre === 'sut' || evre === 'ucus' || (evre === 'sonuc' && et < (sut && sut.gol ? 1.15 : 1.5)) || (evre === 'kazandi' && M().id === 'dev' && et < 3.6) ? 1 : 0; yakin += (yk - yakin) * Math.min(1, dt * 10); if (Math.abs(yk - yakin) < 0.004) yakin = yk;
    kaleciGel = Math.min(1, kaleciGel + dt / (M().id === 'duvar' ? 1.7 : 0.9)); if (M().id === 'duvar' && kaleciGel < 1) { const f = kaleciGel * 4; if (Math.floor(f) !== Math.floor(f - dt / 1.7 * 4)) { sarsinti = 6; ses('adim'); titret(25); } }
    const gh = (evre === 'kayip' ? 0.52 : 0); gece += (gh - gece) * Math.min(1, dt * 3);
    if (evre === 'giris' && et > (M().id === 'duvar' ? 2.2 : 1.2)) { sonDokunus = zaman; git('sec'); if (S.mac === 6 && S.yoldaslar.includes('kopek')) { const [a, b] = yy('kopek'); sevindir('kopek'); baloncuk = { id: 'kopek', ad: K.yoldaslar.kopek.ad, m: yoldasYazi('kopek', 3), x: a + 60, y: b + 10, t: -1.6 }; } } // köpek önden koşar
    if (evre === 'akis') { akis.t += dt / 0.17; if (akis.t >= 1) { const a = akis.h.adimlar[akis.i], k = akis.z[akis.i], p = kartinYeri(k); akis.guc += a.guc; akis.carpan += a.carpan; akis.i++; akis.t = 0; ses('pas', akis.carpan); a.kim.forEach(sevindir); sac(p.x, p.y - 10, 8, ['#fff3b0', SERIT_RENK[k.serit][0]], { hiz: 80, g: 0, omur: 0.6 }); if (akis.i >= akis.z.length) sutaGec(); } }
    if (evre === 'ucus') { sut.t += dt * (akis.h.carpan >= 12 && !azHareket ? 0.62 : 1) / K.sut.sure * 0.9; izler.push(topEkran(kis(sut.t))); if (izler.length > 16) izler.shift(); if (sut.t >= 1) { sut.t = 1; carpti(); } }
    if (evre === 'sonuc') { const gc = sut.gol ? 0 : 0.42, u = kis((et - 1.1 - gc) / 0.7); gosterPuan = kar(akis.once, S.puan, yum(u)); if (u > 0 && u < 1 && Math.floor(et * 14) !== Math.floor((et - dt) * 14)) ses('say', u); if (et > 2.05 + gc) { gosterPuan = S.puan; atakBitti(); } }
    if (evre === 'kazandi' && et > ({ dev: 4.4, golge: 2.9 }[M().id] || 2.1)) odul();
    if (evre !== 'baslik') { const kal = M().kaleci; isikG += ((isikYeri() ? 1 : 0) - isikG) * Math.min(1, dt * 8); if (!sut && (evre === 'sec' || sallanir())) { const h = sallanir() || kal.animsar ? KY(secili) : !kal.hiz ? { x: 0 } : secili.length ? KY(secili) : { x: Math.sin(zaman * 0.9) * 0.12 }; const e0 = kX; kX += (h.x - kX) * Math.min(1, dt * (sallanir() ? 20 : 6)); kalHiz += ((kX - e0) / Math.max(dt, 0.001) - kalHiz) * Math.min(1, dt * 9); } }
    // kartlar yerlerine süzülür
    const EL = elim(), n = EL.length, ad = Math.min(54, (Math.min(W, 470) - 30 - 62) / Math.max(1, n - 1)), as = yk || evre === 'akis' || evre === 'sonuc' || !['sec', 'giris'].includes(evre) ? 260 : 0;
    EL.forEach((k, i) => { const o = i - (n - 1) / 2, h = { x: cx + o * ad, y: H - 153 + o * o * 1.1 + (secili.includes(k) ? -20 : 0) + as, r: o * 0.022 }, p = kartYer[k.id] || (kartYer[k.id] = { x: W + 60 + i * 30, y: H - 110, r: 0.4 }); const v = Math.min(1, dt * 13); p.x += (h.x - p.x) * v; p.y += (h.y - p.y) * v; p.r += (h.r - p.r) * v; p.titre = Math.max(0, (p.titre || 0) - dt * 3); p.hop = Math.max(0, (p.hop || 0) - dt * 4); p.ac = Math.max(0, (p.ac || 0) - dt * 2.6); });
    for (const id in kartYer) if (!EL.some((k) => k.id === id)) delete kartYer[id];
    // top son seçilen arkadaşın ayağına gider
    const h = evre === 'akis' ? null : secili.length ? kartinYeri(secili[secili.length - 1]) : { x: cx + 12, y: yN + 6, b: 1.05 }; if (h) { topYer = topYer || { ...h }; const v = Math.min(1, dt * 12); for (const a of ['x', 'y', 'b']) topYer[a] += (h[a] - topYer[a]) * v; }
  }
  function topEkran(t) { const d = donusum(1), sx = cx, sy = H - 140, gx = cx + sut.hedef * (KALE - 9) * d.z, gy = H * 0.37 + 8 * d.z, kx = cx + sut.ilk * (KALE - 9) * d.z * 0.95, ky = kar(sy, gy, 0.62) - 60, u = 1 - (1 - t) ** 1.25; return { x: (1 - u) ** 2 * sx + 2 * u * (1 - u) * kx + u * u * gx, y: (1 - u) ** 2 * sy + 2 * u * (1 - u) * ky + u * u * gy, r: kar(27, 10, u) }; }

  // ---------- çizim ----------
  function parmak(x, y, tip, gor = 1, yol = [0.6, 0.6]) {
    if (gor <= 0) return; c.save(); c.globalAlpha = gor; let bas = 0;
    if (tip === 'kaydir') { const eg = 175 / ((H - 140 - H * 0.37) / ((KALE - 9) * YAKIN)), B = (yol[1] - yol[0]) / 0.65, A = yol[1] - B, X = (q) => (A * q + B * q * q) * eg, d = (zaman % 1.8) / 1.8, u = yum(d / 0.7), x0 = x, y0 = y; x += X(u); y -= u * 175; bas = d < 0.75; c.globalAlpha = gor * (d < 0.75 ? 1 : kis(1 - (d - 0.75) * 6)); c.strokeStyle = '#fff6e2'; c.lineWidth = 5; c.lineCap = 'round'; c.setLineDash([2, 11]); c.beginPath(); for (let i = 0; i <= 14; i++) { const q = i / 14 * u; c.lineTo(x0 + X(q), y0 - q * 175); } c.stroke(); c.setLineDash([]); }
    else { const d = (zaman % 1.3) / 1.3; bas = d < 0.35; c.strokeStyle = '#fff6e2'; c.lineWidth = 3; c.globalAlpha = gor * (1 - d); c.beginPath(); c.arc(x, y, 8 + d * 26, 0, TAU); c.stroke(); c.globalAlpha = gor; }
    c.translate(x, y + (bas ? 0 : 7)); c.fillStyle = '#fff6e2'; c.strokeStyle = '#2a1630'; c.lineWidth = 2; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-6, 3); c.arc(0, 1, 6, Math.PI, 0); c.lineTo(6, 20); c.lineTo(19, 24); c.quadraticCurveTo(25, 27, 22, 36); c.lineTo(18, 50); c.lineTo(-6, 50); c.lineTo(-19, 33); c.quadraticCurveTo(-19, 25, -11, 28); c.lineTo(-6, 32); c.closePath(); c.fill(); c.stroke(); c.restore();
  }
  function kartCiz(k) {
    const p = kartYer[k.id]; if (!p || p.y > H + 80) return; if (k.id === 'yildiz') return yildizKart(p, secili.includes(k)); if (S.gizli.includes(k.id)) return karanlikKart(k, p); const sec = secili.includes(k), tut = k.id === S.tutulan, son = !sec && !secilirMi(k, secili, S.mac), kap = k.serit === S.kapali || tut || son, [a, b, ac] = SERIT_RENK[k.serit];
    c.save(); c.translate(p.x + Math.sin(p.titre * 30) * p.titre * 5, p.y - Math.sin(p.hop * Math.PI) * 7); c.rotate(p.r); if (p.ac) c.scale(Math.max(0.05, Math.cos(p.ac * Math.PI * 0.5)), 1); if (son) c.globalAlpha = 0.72 + (sonuk ? Math.sin(sonuk * 30) * 0.15 : 0);
    if (sec) hale(c, 0, 0, 74, a, 0.75); c.fillStyle = '#0000003d'; kutu(c, -30, -41, 62, 90, 13); c.fill();
    const g = c.createLinearGradient(0, -45, 0, 45); g.addColorStop(0, kap ? '#6f6d92' : a); g.addColorStop(1, kap ? '#474668' : b); c.fillStyle = g; kutu(c, -31, -45, 62, 90, 13); c.fill(); c.lineWidth = sec ? 3 : 1.5; c.strokeStyle = sec ? '#fffbe6' : kap ? '#8b89ad' : ac; c.stroke();
    if (sec) { const n = secili.indexOf(k) + 1; for (let i = 0; i < n; i++) { c.fillStyle = KOYU; daire(c, 23, -36 + i * 8, 2.8); } } // kaçıncı pas
    yaz(String(k.sayi), -9, -19, 38, kap ? '#b9b6d4' : KOYU, { kalin: 800 });
    // kartın altındaki küçük saha: ışık nerede yanıyorsa oyuncu orada
    c.fillStyle = kap ? '#2d2c4a' : '#3a1530'; c.globalAlpha = kap ? 0.7 : 0.82; c.beginPath(); c.moveTo(-23, 38); c.lineTo(-14, 6); c.lineTo(14, 6); c.lineTo(23, 38); c.closePath(); c.fill(); c.globalAlpha = 0.5; c.strokeStyle = '#fff0cd'; c.lineWidth = 1.2; c.strokeRect(-7, 3.5, 14, 4); c.globalAlpha = 1;
    const u = (k.sayi - 0.5) / 9, X = YON[k.serit] * kar(14, 8.5, u), Y = kar(35, 9, u); if (!kap) hale(c, X, Y, 11, a, 1); c.fillStyle = kap ? '#8b89ad' : '#fffbe6'; daire(c, X, Y, 3.6);
    c.restore();
  }
  function geriDugme(id, X, Y, R) { const kilit = id === 'gerial' && secili.length && S.acilan.includes(secili[secili.length - 1].id); if (kilit) c.globalAlpha = 0.3; c.fillStyle = '#1b0f20b4'; daire(c, X, Y, R); c.save(); c.translate(X, Y); c.scale(R / 16, R / 16); c.strokeStyle = KREM; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 6.5, -2.2, 2.4); c.stroke(); c.fillStyle = KREM; c.beginPath(); c.moveTo(-9.5, -7.5); c.lineTo(-1.5, -8.5); c.lineTo(-5.5, -1.2); c.fill(); c.restore(); c.globalAlpha = 1; dugmeler.push({ id, x: X - 23, y: Y - 22, w: 46, h: 44, ac: true }); }
  // Karanlıktaki kart: rengi sezilir, sayısı sezilmez. Dokununca atlamış olursun.
  function karanlikKart(k, p) {
    const t = zaman + k.sayi * 0.7, [a] = SERIT_RENK[k.serit], kp = t % 3.4 < 0.16 ? 0.12 : 1, bx = Math.sin(t * 0.6) * 2.4;
    c.save(); c.translate(p.x + Math.sin(p.titre * 30) * p.titre * 5, p.y + Math.sin(t * 1.6) * 1.5); c.rotate(p.r); hale(c, 0, 0, 58, a, 0.2 + 0.08 * Math.sin(t * 2)); const g = c.createRadialGradient(0, -6, 4, 0, 0, 56); g.addColorStop(0, '#0a0614'); g.addColorStop(0.7, '#120c22'); g.addColorStop(1, a); c.fillStyle = g; kutu(c, -31, -45, 62, 90, 13); c.fill(); c.strokeStyle = a; c.globalAlpha = 0.7; c.lineWidth = 1.5; c.stroke(); c.globalAlpha = 1;
    for (const q of [-1, 1]) { c.fillStyle = '#fff3c8'; elips(c, q * 9 - 4, -8, 5.4, 6.4 * kp); c.fillStyle = '#120c22'; elips(c, q * 9 - 4 + bx, -8, 2.3, 3.4 * kp); } c.restore();
  }
  // Yıldız kart: elde yer tutar, üç ışığı dolana kadar oynanmaz.
  function yildizKart(p, sec) {
    const u = S.yildiz / K.yildiz.isik, d = dolu(), t = zaman;
    c.save(); c.translate(p.x + Math.sin(p.titre * 30) * p.titre * 6, p.y - (d && !sec ? Math.max(0, Math.sin(t * 2.4)) * 5 : 0)); c.rotate(p.r + (d ? Math.sin(t * 2.4) * 0.02 : 0));
    hale(c, 0, 0, d ? 92 : 62, d ? '#fff3b0' : '#b9c8ff', sec ? 1 : d ? 0.85 : 0.22 + u * 0.3 + ozlem * 0.3); const g = c.createLinearGradient(-20, -45, 20, 45); g.addColorStop(0, d ? '#fffbe6' : '#33507a'); g.addColorStop(1, d ? '#ffd98a' : '#131f3f'); c.fillStyle = g; kutu(c, -31, -45, 62, 90, 13); c.fill(); c.lineWidth = sec ? 3 : 1.6; c.strokeStyle = d ? '#fff' : '#9fb4e8'; c.stroke();
    if (!d) { c.save(); kutu(c, -31, -45, 62, 90, 13); c.clip(); const q = ((t * 0.35) % 1.6) * 150 - 90; c.fillStyle = '#ffffff1f'; c.beginPath(); c.moveTo(q, 46); c.lineTo(q + 16, 46); c.lineTo(q + 46, -46); c.lineTo(q + 30, -46); c.fill(); c.restore(); }
    yildizSekil(c, 0, -10, 21, Math.sin(t) * 0.05); if (d) { c.fillStyle = '#e2605a'; c.fill(); yaz(String(K.yildiz.sayi), 0, -8.5, 17, '#fffbe6', { kalin: 800 }); } else { c.fillStyle = '#fff6d0' + hex(0.1 + u * 0.5); c.fill(); c.strokeStyle = '#fff6d0'; c.lineWidth = 1.8; c.lineJoin = 'round'; c.stroke(); }
    for (let i = 0; i < K.yildiz.isik; i++) { const y = i < S.yildiz, x = (i - (K.yildiz.isik - 1) / 2) * 15; if (y) hale(c, x, 28, 13, '#ffe08a', 0.9); c.fillStyle = y ? (d ? '#e2605a' : '#fff0b0') : '#ffffff38'; daire(c, x, 28, 4 + (ozlem && !y ? Math.abs(Math.sin(ozlem * 9)) * 2.4 : 0)); }
    c.restore();
  }
  // Bekçinin feneri: ışığı eldeki en büyük kartın üstünde durur.
  function fenerCiz() {
    if (!S.tutulan || !['sec', 'giris'].includes(evre) || kaleciGel < 1) return; const p = kartYer[S.tutulan]; if (!p || p.y > H) return; const x = cx + kX * (KALE - 9) + 14, y = yF - 30, g = 0.17 + fener * 0.25 + Math.sin(zaman * 5) * 0.012; const t = c.createLinearGradient(0, y, 0, p.y); t.addColorStop(0, '#fff3b0' + hex(g * 1.5)); t.addColorStop(1, '#fff3b0' + hex(g)); c.fillStyle = t; c.beginPath(); c.moveTo(x - 2, y); c.lineTo(x + 2, y); c.lineTo(p.x + 40, p.y - 6); c.quadraticCurveTo(p.x, p.y + 78, p.x - 40, p.y - 6); c.fill();
  }
  function dugme(id, m, x, y, w, h, o = {}) {
    const ac = o.ac !== false; c.globalAlpha = ac ? 1 : 0.42; const bs = basim === id && ac ? 2 : 0; if (o.ana) { c.fillStyle = '#00000040'; kutu(c, x, y + 4, w, h, h / 2); c.fill(); }
    c.fillStyle = o.ana ? '#ffedc2' : '#ffffff26'; kutu(c, x, y + bs, w, h, h / 2); c.fill(); if (o.yarim) { c.save(); c.clip(); c.fillStyle = '#2a1029a8'; const q = x + w * o.yarim; c.beginPath(); c.moveTo(q + 9, y - 2); c.lineTo(q - 5, y + h * 0.42 + bs); c.lineTo(q + 6, y + h * 0.58 + bs); c.lineTo(q - 8, y + h + 6); c.lineTo(x + w, y + h + 6); c.lineTo(x + w, y - 2); c.fill(); c.restore(); yaz(o.yarim === 0.5 ? '½' : '%' + Math.round(o.yarim * 100), x + w - 40, y + bs + h / 2 - 8, 20, '#ffedc2', { kalin: 800 }); yaz(String(o.yarimP), x + w - 40, y + bs + h / 2 + 13, 15, '#ffedc2', { kalin: 600 }); } yaz(m, x + w / 2, y + bs + (o.pip ? h / 2 - 8 : h / 2), 20, o.ana ? '#3a1c33' : '#fff6e2', { kalin: 700 });
    if (o.pip) for (let i = 0; i < o.pip[1]; i++) { const px = x + w / 2 + (i - (o.pip[1] - 1) / 2) * 15, py = y + bs + h - 14; const dolu = i < o.pip[0]; if (o.ana) { c.fillStyle = dolu ? '#3a1c33' : '#3a1c3333'; daire(c, px, py, 4.6); if (dolu) { c.fillStyle = '#ffedc2'; daire(c, px, py, 1.7); } } else { c.fillStyle = dolu ? '#fff6e2' : '#fff6e233'; kutu(c, px - 3.4, py - 5, 6.8, 10, 2); c.fill(); } }
    c.globalAlpha = 1; dugmeler.push({ id, x: x - 4, y: y - 6, w: w + 8, h: h + 12, ac });
  }
  let dugmeler = [];

  function ampuller() {
    const n = 13, g = Math.min(W - 24, 420), oran = gosterPuan / HD() * (evre === 'kayip' ? kis(1 - et * 0.9) : 1), iy = 15; c.strokeStyle = '#1b0f20aa'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx - g / 2 - 40, iy - 12); c.quadraticCurveTo(cx, iy + 36, cx + g / 2 + 40, iy - 12); c.stroke();
    for (let i = 0; i < n; i++) { const u = i / (n - 1), X = cx + (u - 0.5) * g, q = (X - (cx - g / 2 - 40)) / (g + 80), Y = iy - 12 + 96 * q * (1 - q) + 7, d = i === n - 1 && oran < 1 ? 0 : kis(oran * n - i); if (d > 0) hale(c, X, Y, 26, '#ffe08a', d * (0.75 + 0.15 * Math.sin(zaman * 3 + i))); c.fillStyle = '#1b0f20'; c.fillRect(X - 2.5, Y - 9, 5, 5); c.fillStyle = d > 0 ? `rgb(255,${kar(170, 246, d) | 0},${kar(110, 200, d) | 0})` : '#ffffff38'; elips(c, X, Y, 5, 6.4); }
    const p = Math.round(gosterPuan), m = `${p} / ${HD()}`; c.font = `800 22px ${YAZI}`; const w = c.measureText(m).width + 26, zipla = evre === 'sonuc' && et > 1.1 && et < 1.9 ? 1 + 0.08 * Math.sin(et * 40) : 1;
    for (let i = 0; i < S.tur; i++) { c.fillStyle = '#fff6d0'; yildizSekil(c, 20 + i * 15, 62, 6); c.fill(); }
    c.save(); c.translate(cx, 62); c.scale(zipla, zipla); c.fillStyle = '#1b0f20a0'; kutu(c, -w / 2, -16, w, 32, 16); c.fill(); yaz(m, 0, 0, 22, p >= HD() ? '#ffe08a' : KREM, { kalin: 800 }); c.restore();
  }
  function sesDugme() { // sağ üst
    const x = W - 26, y = 62; c.fillStyle = '#1b0f2070'; daire(c, x, y, 16); c.fillStyle = c.strokeStyle = KREM; c.beginPath(); c.moveTo(x - 8, y - 3); c.lineTo(x - 4, y - 3); c.lineTo(x + 1, y - 7); c.lineTo(x + 1, y + 7); c.lineTo(x - 4, y + 3); c.lineTo(x - 8, y + 3); c.fill(); c.lineWidth = 1.8; c.lineCap = 'round'; c.beginPath(); if (sesAcik()) { c.arc(x + 1, y, 5, -0.8, 0.8); c.moveTo(x + 7.2, y - 5.6); c.arc(x + 1, y, 8.4, -0.72, 0.72); } else { c.moveTo(x + 4, y - 3); c.lineTo(x + 9, y + 3); c.moveTo(x + 9, y - 3); c.lineTo(x + 4, y + 3); } c.stroke(); dugmeler.push({ id: 'ses', x: x - 24, y: y - 24, w: 48, h: 48, ac: true }); }

  function kaleciGoster() {
    const m = M(), kal = m.kaleci, g = yum(kaleciGel); let x = 0, yat = 0, yon = 1, tuttu = 0;
    if (sut) { x = sut.atildi ? kaleciT(kis(sut.t) * K.sut.sure, sut.bas, kal, sut.ilk, sut.hedef) : sut.bas.x + (kal.hiz ? Math.sin(zaman * 2.2) * 0.04 : 0); if (sut.atildi && kal.hiz) { yon = Math.sign((kal.kanar ? sut.ilk : sut.hedef) - sut.bas.x) || 1; yat = kis((sut.t - (kal.kanar ? 0.22 : 0.45)) * 1.9); } if (evre === 'sonuc' && !sut.gol) tuttu = kis(1 - et); if (m.id === 'kova') x = 0; }
    else x = m.id === 'kova' ? 0 : kX;
    if (sut) kX = x; const b = KALE - 9, ust = m.id === 'bayrak', gx = m.id === 'kova' || ust ? 0 : m.id === 'cocuk' ? (1 - g) * 150 : (1 - g) * 210, gy = m.id === 'cocuk' || m.id === 'abla' ? -Math.sin(g * Math.PI) * 46 * (g < 1) : m.id === 'duvar' ? -Math.abs(Math.sin(g * Math.PI * 4)) * 5 * (g < 1) : 0;
    let X = cx + x * b + gx; const Y = yF + 6 + gy; if (sut && sut.atildi) { const EL = { cocuk: [0.93, 57, 0.95, 0.12, 76], abla: [0.95, 79, 1.05, 0.16, 98], duvar: [0.95, 45, 0.35, 0.12, 106], bekci: [0.95, 54, 0.5, 0.1, 103], golge: [0.95, 60, 0.8, 0.1, 92], dev: [0.95, 58, 0.22, 0.03, 60] }[m.id]; sut.el = [cx + sut.hedef * b, yF - 28]; if (EL && sut.gol) { // gol: el topa yetişmez, araya boşluk girer
      const q = Math.sign(sut.el[0] - X) || 1, a = EL[2] * yat, uz = Math.max(kal.boy * 100 * EL[0] * Math.cos(a) + EL[1] * Math.sin(a), EL[4] * Math.sin(a) + 14) * b / 100 * (yon === q ? 1 : 0.4) + 13, bos = (sut.el[0] - X) * q - uz; if (bos < 0) X += bos * q * kis((sut.t - 0.3) * 1.6); }
    else if (EL) { const a = EL[2] * yat, ex = kal.boy * 100 * EL[0], hx = yon * (ex * Math.cos(a) + EL[1] * Math.sin(a)) * b / 100, hy = (ex * Math.sin(a) - EL[1] * Math.cos(a)) * b / 100 - yat * b * EL[3]; X = kar(X, sut.el[0] - hx, kis(yat * 1.3)); sut.el[1] = Y + hy; } } c.fillStyle = '#00000050'; elips(c, X, yF + 7, m.id === 'duvar' || m.id === 'bekci' ? 32 : ust ? 22 : m.id === 'aski' ? 26 : m.id === 'golge' ? 0 : 19, ust ? 3 : 5);
    const v = isikYeri(); if (v) isikCiz(v, kal, isikG);
    if (g > 0.02) kaleciCiz(c, m.id, X, Y, b, kal.boy, zaman, { yat, yon, tuttu, mer: cx - X, ac: g, tutuyor: !!S.tutulan, kos: kalHiz, kucul: m.id === 'dev' && evre === 'kazandi' ? yum((et - 0.7) / 1.3) : m.id === 'dev' && sevinc.dev ? 0.26 * Math.sin(Math.PI * kis(sevinc.dev)) : 0, sel: m.id === 'golge' ? Math.max(yum((sevinc.golge || 0) * 5) * yum((1 - (sevinc.golge || 0)) * 5) * (sevinc.golge ? 1 : 0), evre === 'kazandi' ? yum(et / 0.5) : 0) : 0 });
  }
  let isikG = 0, kalHiz = 0;
  const isikYeri = () => (evre === 'sec' && secili.length ? KY(secili) : evre === 'sut' ? sut.bas : null);
  let kX = 0;

  // Kapanan şerit: Duvar'ın uzanan gölgesi.
  function golgeEl() {
    if (!S.kapali || M().id !== 'duvar' || (evre !== 'sec' && evre !== 'akis')) return; const s = YON[S.kapali], u = evre === 'sec' ? yum(et * 1.6) : 1, uc = kar(9, 1.6, u);
    c.fillStyle = '#080c20'; c.globalAlpha = 0.52; const a = yer(s - 0.2, 9.7), b = yer(s + 0.2, 9.7), e = yer(s + 0.3, uc + 2), f = yer(s - 0.3, uc + 2); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.lineTo(e.x, e.y); c.lineTo(f.x, f.y); c.fill();
    c.strokeStyle = '#080c20'; c.lineCap = 'round'; const p = yer(s, uc + 1.7); c.globalAlpha = 0.52; elips(c, p.x, p.y, 35 * p.b, 20 * p.b); for (let i = 0; i < 4; i++) { const q = -0.27 + i * 0.18, y0 = yer(s + q, uc + 1.2), y1 = yer(s + q * 1.25, uc - (i === 1 || i === 2 ? 0.9 : 0.4)); c.lineWidth = 12 * y1.b; c.beginPath(); c.moveTo(y0.x, y0.y); c.lineTo(y1.x, y1.y); c.stroke(); } c.globalAlpha = 1;
  }

  function kayanCiz() { const u = kayan.t / 1.2, x = W * (0.95 - u * 0.8), y = 70 + u * yF * 0.3, g = c.createLinearGradient(x, y, x + 90, y - 26); g.addColorStop(0, '#fffbe6'); g.addColorStop(1, '#fffbe600'); c.globalAlpha = Math.sin(kis(u) * Math.PI); c.strokeStyle = g; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 90, y - 26); c.stroke(); hale(c, x, y, 18, '#fffbe6', 0.9); c.globalAlpha = 1; }
  // Otların arasında biri var.
  const kirpiYeri = () => { const u = kirpi && kirpi.git ? kirpi.u : 0; return [cx + 172 - Math.max(0, u - 0.18) * (cx + 240), yF + 142 + Math.sin(u * 9) * 3, u]; };
  function kirpiCiz() {
    if (!kirpi) return; const [x, y, u] = kirpiYeri(), k0 = '#3a2430', X = cx + 172, Y = yF + 146; if (u < 1.2) {
      c.save(); if (kirpi.git && u > 0.08) { c.translate(x, y - 8 - Math.abs(Math.sin(u * 22)) * 5); c.rotate(-u * 34); for (const [r, renk, n] of [[13, k0, 14], [11, '#6d4650', 12], [8, '#a5717a', 9]]) { c.fillStyle = renk; c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI, q = i % 2 ? r * 0.76 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fill(); } c.fillStyle = '#f6d9b4'; daire(c, 3, 3, 3); }
      else if (TUN()) { const kp = zaman % 4.6 < 0.2 || zaman % 11 < 3 ? 0.1 : 1; for (const q of [-1, 1]) { hale(c, x + q * 4.5, y - 6, 8, '#ffe9a0', 0.5 * kp); c.fillStyle = '#fff3c8'; elips(c, x + q * 4.5, y - 6, 2.6, 3 * kp); c.fillStyle = '#120c22'; elips(c, x + q * 4.5 - 0.8, y - 6, 1.1, 1.7 * kp); } }
      else { const kay = Math.max(0, Math.sin(zaman * 0.5)) * 5 + (kirpi.git ? 4 : 0); hayvanCiz(c, 'kirpi', x - 4, y - 13 - kay, 40, {}); } c.restore(); }
    if (TUN()) return; c.strokeStyle = '#4f9a7c'; c.globalAlpha = 0.9 - (S.mac - 3) * 0.15; c.lineCap = 'round'; for (let i = 0; i < 13; i++) { const a = X - 24 + i * 4, h = (i > 2 && i < 8 ? 6 : 13) + (i * 7 % 6) * 1.4, s = Math.sin(zaman * 1.4 + i) * 1.6 + (kirpi.git && u < 0.3 ? Math.sin(u * 60 + i) * 3 : 0); c.lineWidth = 3; c.beginPath(); c.moveTo(a, Y + 3); c.quadraticCurveTo(a + s * 0.3, Y - h * 0.5, a + (i - 6) * 0.7 + s, Y - h); c.stroke(); } c.globalAlpha = 1;
  }
  // Başlıkta top sektirme: topa tam ayağa inerken dokun.
  function sekGuncelle(dt) { if (!sek) return; if (evre !== 'baslik') { sek = null; return; } sek.vur = Math.max(0, sek.vur - dt * 5); sek.v -= 620 * dt; sek.y += sek.v * dt; if (sek.y <= 0) { sek.y = 0; if (sek.dus) sek = null; else { sek.v = 90; sek.dus = 1; sek.son = sek.n; ses('geri'); } } }
  function sektir() { if (sek && sek.y > 74) return; const n = sek && !sek.dus ? sek.n + 1 : 1; sek = { n, y: sek ? sek.y : 6, v: 235 + Math.min(60, n * 3), vur: 1 }; ses('pas', n); titret(8); const t = topYer || { x: cx + 12, y: yN }; sac(t.x + 6, t.y - 10 - sek.y, 5 + Math.min(12, n), ['#fff3b0', '#ff9a72'], { hiz: 70, g: 40, omur: 0.6 }); if (n % 10 === 0) { konfeti(60); kayan = { t: 0 }; ses('kazan'); } }

  function sahne() {
    const m = S.mac, d = donusum(yum(yakin)), u = yakin, dis2 = BL() === 2, tun = TUN(); c.save();
    if (sarsinti && !azHareket) c.translate(Math.sin(zaman * 71) * sarsinti, Math.cos(zaman * 57) * sarsinti * 0.6);
    if (u === 1) c.drawImage(arka(m, true), 0, 0, W, H); else { arka(m); c.save(); c.translate(d.x, d.y); c.scale(d.z, d.z); c.drawImage(arka(m), 0, 0, W, H); c.restore(); }
    c.save(); c.translate(d.x, d.y); c.scale(d.z, d.z);
    // puan yükseldikçe pencereler yanar, komşular bakar
    const oran = evre === 'baslik' ? 0.12 + (sek ? sek.n * 0.05 : 0) : kis(0.08 + gosterPuan / HD() * 0.92) * (evre === 'kayip' ? kis(1 - et * 0.9) : 1); for (const [x, y, r] of pencereler) if (r < oran || parlak > r) { const a = kis((oran - r) * 8 + parlak); c.globalAlpha = a; c.fillStyle = '#ffd98a'; kutu(c, x, y, 14, 18, 2); c.fill(); if (r * 97 % 1 < 0.45) { c.fillStyle = '#5a2a44'; daire(c, x + 7, y + 9, 3.1); kutu(c, x + 2.6, y + 12, 8.8, 6, 2.5); c.fill(); } } c.globalAlpha = 1;
    const oY = S.yoldaslar.map((id) => [id, ...yy(id)]), on = ['kopek', 'karinca', 'bocek', 'lamba', 'radyo', 'fener']; if (kayan) kayanCiz(); if (dis2) { gokYildizi(); iceridekiler(); telCiz(); } if (tun) tunelCanli(); for (const [id, x, y, b] of oY) if (!on.includes(id)) { const ust = !tun && (id === 'ucurtma' || id === 'ayakkabi'); if (ust) c.globalAlpha = 1 - kis(u * 1.6); if (!ust || u < 0.62) yoldasCiz(c, id, x, y, b, zaman, sevinc[id] || 0, koyum()); c.globalAlpha = 1; }
    if (parlak > 0) { hale(c, cx, yF - 30, 200, '#ffe2a0', parlak * 0.9); c.strokeStyle = '#fffbe6'; c.lineWidth = 6; c.globalAlpha = parlak; c.beginPath(); c.moveTo(cx - KALE, yF + 2); c.lineTo(cx - KALE, yF - KALEBOY); c.lineTo(cx + KALE, yF - KALEBOY); c.lineTo(cx + KALE, yF + 2); c.stroke(); c.globalAlpha = 1; }
    if (ozlem > 0 && (dis2 || tun)) { c.strokeStyle = '#ffe08a'; c.lineWidth = 7; c.lineCap = c.lineJoin = 'round'; c.globalAlpha = Math.abs(Math.sin(ozlem * 9)) * 0.9; c.strokeRect(cx - KALE, yF - KALEBOY, KALE * 2, KALEBOY); c.globalAlpha = 1; } // yıldızın istediği şey: gol
    if (evre !== 'baslik') kaleciGoster();
    for (const [id, x, y, b] of oY) if (id === 'lamba') yoldasCiz(c, id, x, y, b, zaman, sevinc[id] || 0, koyum());
    golgeEl(); if (dis2 || tun) kirpiCiz();
    const dis = 1 - kis(u * 2.5);
    if (dis > 0) {
      const z = akis ? akis.z : secili; // pas yolu
      if (z.length && evre !== 'giris') { let o = { x: cx + 12, y: yN + 6 }; z.forEach((k, i) => { const p = kartinYeri(k), a = (akis ? akis.h : atakSay(z, D())).adimlar[i], kl = 2.5 + a.carpan * 1.1; c.globalAlpha = 0.85 * dis; const g = c.createLinearGradient(o.x, o.y, p.x, p.y); const geri = i && a.carpan === 0 && k.serit !== S.kapali; if (geri) { c.setLineDash([2, 8]); c.globalAlpha *= 0.75; } g.addColorStop(0, '#fff3c0'); g.addColorStop(1, k.serit === S.kapali ? '#6c6a86' : SERIT_RENK[k.serit][0]); c.strokeStyle = g; c.lineWidth = i ? kl : 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(o.x, o.y); c.quadraticCurveTo((o.x + p.x) / 2 + (p.y - o.y) * 0.12, (o.y + p.y) / 2 - 6, p.x, p.y); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; o = p; }); }
      const sirali = z.map((k, i) => [k, i]).sort((a, b) => b[0].sayi - a[0].sayi); let kahraman = false; c.globalAlpha = 1; for (const [k, i] of sirali) hayal(k, i, akis && akis.i > i ? 'kos' : i === z.length - 1 ? 'sek' : 'dur', dis);
      for (const [id, x, y, b] of oY) if (['kopek', 'karinca', 'radyo', 'fener'].includes(id)) yoldasCiz(c, id, x, y, b, zaman, sevinc[id] || 0, koyum());
      c.globalAlpha = dis; c.fillStyle = '#00000050'; elips(c, cx, yN + 10, 18, 4.5); insan(c, cx - 3, yN + 9, 76, { ten: koyum(), forma: '#ffedc2', poz: evre === 'baslik' ? (sek && sek.vur > 0 ? 'vur' : 'sek') : evre === 'kazandi' ? 'sevin' : z.length || akis ? 'vur' : 'sek', t: zaman * (evre === 'baslik' || !z.length ? 0.62 : 0.4), atki: '#e2605a' }); c.globalAlpha = 1;
      if (S.yoldaslar.includes('bocek')) yoldasCiz(c, 'bocek', ...yy('bocek'), zaman, sevinc.bocek || 0);
      // top
      if (evre === 'akis') { const a = akis.i ? kartinYeri(akis.z[akis.i - 1]) : { x: cx + 12, y: yN + 6, b: 1 }, b = kartinYeri(akis.z[Math.min(akis.i, akis.z.length - 1)]), q = kis(akis.t); topYer = { x: kar(a.x, b.x, q), y: kar(a.y, b.y, q) - Math.sin(q * Math.PI) * 9, b: kar(a.b, b.b, q) }; }
      if (topYer && evre !== 'sut') { const bosta = !z.length && !akis, sekY = sek ? sek.y : bosta ? Math.max(0, Math.sin(zaman * 0.62 * 9 - 0.7)) * 26 : 0, cr = akis ? akis.carpan : z.length ? atakSay(z, D()).carpan : 1; topCiz(c, topYer.x + (bosta ? 7 : 5), topYer.y - 7 * topYer.b - sekY, Math.max(6.2, 7.5 * topYer.b), zaman * 3, dis * kis(0.25 + cr * 0.09, 0, 1.6)); }
    }
    c.restore();
    if (gece > 0.01) { c.fillStyle = '#0b0a1c'; c.globalAlpha = gece * 1.5; c.fillRect(-20, -20, W + 40, H + 40); c.globalAlpha = 1; }
    c.restore();
  }

  function sayac(g, k, y, boy = 32, kac = -1) {
    const a = String(g), b = String(k); c.font = `800 ${boy}px ${YAZI}`; const w1 = c.measureText(a).width, w2 = c.measureText(b).width, top = w1 + w2 + 38, x = cx - top / 2, ek = kac >= 0 ? 13 : 0; c.fillStyle = '#1b0f20b4'; kutu(c, x - 18, y - boy * 0.62, top + 36, boy * 1.24 + ek, boy * 0.62); c.fill(); yaz(a, x + w1 / 2, y, boy, '#ffe08a', { kalin: 800 }); yaz('×', x + w1 + 19, y, boy * 0.72, KREM); yaz(b, x + w1 + 38 + w2 / 2, y, boy, '#ff9a72', { kalin: 800 });
    if (kac >= 0) for (let i = 0; i < K.enUzunAtak; i++) { c.fillStyle = i < kac ? KREM : '#ffffff3a'; daire(c, cx + (i - (K.enUzunAtak - 1) / 2) * 12, y + boy * 0.62 + 3, 3.2); }
  }
  // Yoldaşın ne kattığı: sayaçla aynı yer, aynı renk (sol altın = güç, sağ mercan = çarpan).
  function rozet(x, y, r, boy = 20) {
    const [m, renk] = katki(r), h = boy * 1.5, sag = renk === '#ff9a72', oz = r.kat || r.pay; c.font = `800 ${boy}px ${YAZI}`; const w1 = c.measureText(m).width, w = oz ? w1 + 24 : w1 + 62; c.fillStyle = '#2a1029'; kutu(c, x, y - h / 2, w, h, h / 2); c.fill(); if (oz) yaz(m, x + w / 2, y, boy, renk, { kalin: 800 }); else { c.fillStyle = '#ffffff2e'; daire(c, sag ? x + 16 : x + w - 16, y, 5); yaz('×', sag ? x + 36 : x + w - 36, y, boy * 0.72, '#fff0cd99'); yaz(m, sag ? x + w - 12 - w1 / 2 : x + 12 + w1 / 2, y, boy, renk, { kalin: 800 }); } return w;
  }

  function ciz() {
    dugmeler = []; c.globalAlpha = 1;
    if (evre === 'son') return sonCiz(); if (evre === 'son2') return son2Ciz(); if (evre === 'son3') return son3Ciz();
    const nx = K.maclar[S.mac + 1]; if (evre === 'yoldas' && nx && nx.bolum !== BL()) { arka(S.mac + 1); c.drawImage(arka(S.mac + 1), 0, 0, W, H); } else sahne(); // eşik aşıldıysa yeni yer görünür
    if (evre === 'baslik') {
      c.fillStyle = PALET[0].alt; const g = c.createLinearGradient(0, yN + 20, 0, yN + 70); g.addColorStop(0, '#2a102900'); g.addColorStop(1, '#2a1029'); c.fillStyle = g; c.fillRect(0, yN + 20, W, H);
      yaz('Son Çağrı', cx, H - 222, 66, KREM, { kalin: 800 }); yaz('Hava kararmadan bir maç daha.', cx, H - 170, 19, '#ffe2c4', { kalin: 500 }); const kv = kayitli(); if (sek && sek.n > 1) { const t = topYer || { x: cx, y: yN }; yaz(String(sek.n), t.x + 44, t.y - 40 - sek.y * 0.5, 30 + Math.min(16, sek.n), '#ffe08a', { kalin: 800, golge: '#1b0f2088' }); } if (kv) { dugme('devam', 'Devam', cx - 120, H - 136, 240, 58, { ana: true }); dugme('basla', 'Baştan', cx - 60, H - 66, 120, 40); } else dugme('basla', 'Oyna', cx - 120, H - 128, 240, 58, { ana: true }); sesDugme(); parcaCiz(); return;
    }
    if (evre === 'yoldas') return yoldasEkran();
    ampuller(); sesDugme();
    if (evre === 'sec' || evre === 'giris') {
      if (secili.length) { const a = atakSay(secili, D()); sayac(a.guc, a.carpan, H - 250, 32, secili.length); geriDugme('gerial', cx + 98, H - 246, 16); }
      elim().forEach(kartCiz); fenerCiz(); const by = H - 82; const tek = !M().degisiklik; if (!tek) dugme('degistir', 'Değiştir', cx - 178, by, 134, 56, { ac: !!secili.length && S.degisiklik > 0, pip: [S.degisiklik, M().degisiklik] }); dugme('sut', 'Şut', tek ? cx - 150 : cx - 34, by, tek ? 300 : 212, 56, { ana: true, ac: !!secili.length, pip: [S.atak, M().atak], yarim: secili.length && !isiklar(KY(secili), M().kaleci).length ? kurtarisPayi(S.yoldaslar) : 0, yarimP: secili.length ? Math.round(atakSay(secili, D()).puan * kurtarisPayi(S.yoldaslar)) : 0 });
      if (evre === 'sec') ders();
    } else elim().forEach(kartCiz);
    if (evre === 'akis') sayac(akis.guc, akis.carpan, H - 180, 44);
    if (evre === 'sut' || evre === 'ucus') { const t = evre === 'sut' ? { x: cx, y: H - 140 + Math.sin(zaman * 3) * 2, r: 27 } : topEkran(kis(sut.t)); if (evre === 'ucus') izler.forEach((p, i) => { c.globalAlpha = i / izler.length * 0.4; c.fillStyle = '#ffe9a8'; daire(c, p.x, p.y, p.r * i / izler.length); }); c.globalAlpha = yum(yakin * 1.5 - 0.3); if (evre === 'sut') { c.fillStyle = '#00000055'; elips(c, cx, H - 112, 30, 7); } topCiz(c, t.x, t.y, t.r, sut.atildi ? sut.t * 9 : 0.3, kis(0.4 + akis.h.carpan * 0.06, 0, 1.4)); c.globalAlpha = 1;
      if (evre === 'sut') { sayac(akis.h.guc, akis.h.carpan, H - 52, 30); geriDugme('vazgec', cx - 150, H - 52, 20); if (iz && iz.length > 1) { c.strokeStyle = '#fff6e2'; c.lineWidth = 6; c.lineCap = c.lineJoin = 'round'; c.globalAlpha = 0.7; c.beginPath(); iz.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); c.globalAlpha = 1; } else if (S.ders < 3 || sut.ipucu || et > 4 || ((S.falso || 0) < 3 && !isiklar(sut.bas, sut.kaleci).length)) parmak(cx + 4, H - 138, 'kaydir', kis(et * 3), yolGoster(sut.bas, sut.kaleci)); } }
    if (evre === 'sonuc') {
      const h = akis.h, y0 = H - 210; if (et < 1.15 || (!sut.gol && et < 1.5)) { const t = topEkran(1); if (!sut.gol) { const q = donusum(1), e = sut.el || [cx, yF - 30]; topCiz(c, e[0] * q.z + q.x, e[1] * q.z + q.y, 11, 1, 0.3); } else { c.globalAlpha = kis(1 - et * 2); topCiz(c, t.x, t.y, t.r, 1, 1); c.globalAlpha = 1; } }
      const k = yum(et / 0.28);
      if (et < 0.28) sayac(h.guc, h.carpan, y0, 30 + k * 8);
      else if (sut.gol) { const u = kis((et - 1.05) / 0.45), v = kis((et - 0.28) / 0.22), boy = Math.min(92, 54 + h.carpan * 2.4) * (1 + (1 - v) * 0.5) * kar(1, 0.3, yum(u)), Y = kar(y0, 62, yum(u)); c.globalAlpha = 1 - kis((u - 0.85) * 7); hale(c, cx, Y, boy * 1.9, '#ffd98a', 0.6); yaz('+' + h.puan, cx, Y, boy, '#fff3b0', { kalin: 800, golge: '#1b0f20aa' }); c.globalAlpha = 1; }
      else { // kurtarış: sayı önce bütün görünür, sonra kalecinin tuttuğu parça kopup düşer, kalan yazılır
        const q = yum((et - 0.7) / 0.35), u = kis((et - 1.55) / 0.45), dt2 = donusum(1), ex = (sut.el ? sut.el[0] : cx) * dt2.z + dt2.x, ey = (sut.el ? sut.el[1] : yF - 30) * dt2.z + dt2.y;
        if (q <= 0) yaz(String(h.puan), cx, y0, Math.min(84, 50 + h.carpan * 2), KREM, { kalin: 800, golge: '#1b0f20aa' });
        else { c.globalAlpha = 1 - kis((u - 0.85) * 7); yaz('+' + akis.kazanc, cx, kar(y0, 62, yum(u)), kar(54, 24, yum(u)), '#fff3b0', { kalin: 800, golge: '#1b0f20aa' }); c.globalAlpha = kis((et - 1.02) * 7) * (1 - u); const py = kurtarisPayi(S.yoldaslar); yaz(h.puan + ' × ' + (py === 0.5 ? '½' : '%' + Math.round(py * 100)), cx, y0 - 46, 24, '#e3daf2', { kalin: 700, golge: '#1b0f2088' }); c.globalAlpha = 1 - u; yaz(String(h.puan - akis.kazanc), kar(cx + 66, ex, q), kar(y0, ey + 34, q), kar(50, 38, q), "#e3daf2", { kalin: 800, golge: '#1b0f20cc' }); c.globalAlpha = 1; }
      }
    }
    if (evre === 'kayip') kayipCiz();
    for (const y of yazilar) { c.globalAlpha = kis(3 - y.t * 3.4); yaz(y.m, y.x, y.y - yum(y.t * 1.4) * 26, y.boy * (1 + 0.5 * Math.exp(-y.t * 12)), y.renk, { kalin: 800, golge: '#1b0f20aa' }); } c.globalAlpha = 1;
    if (baloncuk && evre === 'sec') { const s = bol(baloncuk.m, 17, 194), w = 222, h = 78 + s.length * 21, x = kis(baloncuk.x - w / 2, 8, W - w - 8), y = kis(baloncuk.y, 92, H - 284 - h); c.globalAlpha = kis(baloncuk.t * 8) * kis((3 - baloncuk.t) * 4); c.fillStyle = '#fff0cd'; kutu(c, x, y, w, h, 16); c.fill(); yaz(baloncuk.ad, x + 16, y + 20, 18, KOYU, { kalin: 800, hiza: 'left' }); s.forEach((l, i) => yaz(l, x + 16, y + 43 + i * 21, 17, '#5a2340', { kalin: 500, hiza: 'left' })); rozet(x + 14, y + h - 22, yh(baloncuk.id), 18); c.globalAlpha = 1; }
    parcaCiz();
  }

  // Yazısız öğretme: ilk atakta parmak yol gösterir, sonra çekilir.
  function ders() {
    const bek = zaman - sonDokunus, bt = (id) => { const b = dugmeler.find((q) => q.id === id); return [b.x + b.w / 2, b.y + b.h / 2]; };
    if (S.ders === 0 && S.mac === 0) { // oyuncu kendi yoluna saparsa parmak karışmaz, durursa Şut'u gösterir
      const yolu = ['sol2', 'sol4', 'sol7', 'orta8', 'sag9'], uyar = secili.every((k, i) => k.id === yolu[i]), s = yolu[secili.length]; if (bek < (uyar ? 0.7 : 2.6)) return; const g = kis((bek - (uyar ? 0.7 : 2.6)) * 3);
      if (uyar && s) { const p = kartYer[s]; if (p) { c.strokeStyle = '#fffbe6'; c.lineWidth = 3; c.globalAlpha = g * (0.55 + 0.4 * Math.sin(zaman * 5)); c.save(); c.translate(p.x, p.y); c.rotate(p.r); kutu(c, -34, -48, 68, 96, 15); c.stroke(); c.restore(); parmak(p.x - 10, p.y + 2, 'dokun', g); } } else parmak(...bt('sut'), 'dokun', g); }
    else if (S.mac === 0 && S.degisiklik && !S.degistirdi && S.ders < 4 && bek > 3) { const g = kis((bek - 3) * 3); if (!secili.length) { const p = kartYer[S.el[0].id]; if (p) parmak(p.x - 10, p.y + 2, 'dokun', g); } else if (secili.length < 3 && secili.every((k) => k.sayi < 6)) parmak(...bt('degistir'), 'dokun', g); }
  }

  function perde(a = 0.62) { c.fillStyle = '#160b1f'; c.globalAlpha = a * yum(et * 3); c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
  function yoldasEkran() {
    perde(0.66); const n = S.secenekler.length, h = 132, w = Math.min(W - 30, 400), y0 = H / 2 - (n * (h + 12)) / 2 + 22; const iki = M().odul > 1; yaz(iki && S.secim < 2 ? 'Başka kim gelsin?' : 'Kim gelsin?', cx, y0 - (iki ? 54 : 38), 32, KREM, { kalin: 800 }); if (iki) yaz(S.secim > 1 ? 'İki kişilik yer var' : 'Bir kişilik yer kaldı', cx, y0 - 24, 17, '#ffe2c4', { kalin: 500 });
    S.secenekler.forEach((id, i) => { const g = yum(et * 3 - i * 0.35), y = y0 + i * (h + 12) + (1 - g) * 40, x = cx - w / 2, sb = K.maclar[Math.min(S.mac + 1, K.maclar.length - 1)].bolum, r = yoldasHali(id, sb), bs = basim === 'y' + id ? 2 : 0; c.globalAlpha = g; c.fillStyle = '#fff0cd'; kutu(c, x, y + bs, w, h, 24); c.fill(); c.save(); kutu(c, x, y + bs, 108, h, 24); c.clip(); const gr = c.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#e9806a'); gr.addColorStop(1, '#8d3350'); c.fillStyle = gr; c.fillRect(x, y + bs, 108, h); c.fillStyle = '#4d1f3d'; if (!['nine', 'ucurtma', 'bocek', 'ayakkabi', 'yarasa'].includes(id)) elips(c, x + 54, y + h + 8 + bs, 70, 30); yoldasCiz(c, id, x + 54, y + h - 16 + bs, id === 'ikizler' ? 78 : 84, zaman, 0); c.restore();
      c.globalAlpha = g; const s = bol(yoldasYazi(id, sb), 18, w - 136), b = y + bs + h / 2 - (s.length * 21 + 34) / 2 + 1; yaz(r.ad, x + 122, b, 21, KOYU, { kalin: 800, hiza: 'left' }); s.forEach((l, j) => yaz(l, x + 122, b + 25 + j * 21, 18, '#5a2340', { kalin: 500, hiza: 'left' })); rozet(x + 120, b + 32 + s.length * 21 + (s.length > 1 ? 2 : 6), r, 19); c.globalAlpha = 1; dugmeler.push({ id: 'y' + id, x, y, w, h, ac: et > 0.45 }); });
    parcaCiz();
  }
  function kayipCiz() {
    const g = yum(et * 1.6 - 0.6); if (g <= 0) return; c.globalAlpha = g; const y = H * (S.hak > 0 ? 0.55 : 0.47), b = Math.min(170, H * 0.2), hak = S.hak > 0; yaz('Hava karardı', cx, y - b - 46, 38, KREM, { kalin: 800 }); yoldasCiz(c, 'nine', cx, y, b, zaman, 0.3); c.globalAlpha = g;
    if (hak) { c.strokeStyle = '#ffd98a'; c.lineWidth = 4; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const q = (zaman * 0.7 + i / 3) % 1; c.globalAlpha = g * Math.sin(q * Math.PI) * 0.8; c.beginPath(); c.arc(cx + 14, y - b * 0.42, 40 + q * 74, -0.5, 0.4); c.stroke(); } c.globalAlpha = g; }
    dugme('tekrar', hak ? 'Beş dakika daha!' : 'Yarın yine', cx - 130, y + 36, 260, 58, { ana: true }); c.globalAlpha = g; yaz(hak ? 'Bir atak daha, bu bölümde bir kez' : S.mac > 5 ? 'Tünelden baştan' : S.mac > 2 ? 'Tel örgüden baştan' : 'İlk maçtan baştan', cx, y + 118, 18, '#e3daf2', { kalin: 500 }); if (!hak && S.kalan) { yoldasCiz(c, S.kalan, cx, y + 204, 58, zaman, 0, koyum()); c.globalAlpha = g; yaz(K.yoldaslar[S.kalan].ad + ' yarın da burada', cx, y + 224, 17, '#ffe2a0', { kalin: 500 }); } c.globalAlpha = 1;
  }

  function cember(n, oy, R, u) { c.strokeStyle = '#ffffff30'; c.lineWidth = 1.5; c.beginPath(); c.arc(cx, oy, R, 0, TAU); c.stroke(); for (let i = 0; i < 8; i++) { const q = -Math.PI / 2 + i / 8 * TAU, px = cx + Math.cos(q) * R, py = oy + Math.sin(q) * R, yan = i < n - 1 ? 1 : i === n - 1 ? yum((u - 0.3) * 2) : i === n ? 0.25 + 0.2 * Math.sin(zaman * 2.4) : 0; if (yan > 0) hale(c, px, py, 30, '#ffe08a', yan); c.fillStyle = yan > 0.4 ? '#fff6d0' : '#8a98c4'; daire(c, px, py, i < n ? 7 : 4.5); } }
  // Üçüncü bölümün sonu: tünelden çıkış. Işık, gürültü, ilk damlalar.
  function son3Ciz() {
    const a = yum((et - 0.3) / 1.8), g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a2350'); g.addColorStop(0.5, '#8a78b4'); g.addColorStop(1, '#4b3a63'); c.fillStyle = g; c.fillRect(0, 0, W, H); let s = 21; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, uy = H * 0.55, R = Math.max(W, 560);
    for (const q of [-150, 150, ...(W > 620 ? [-330, 330] : [])]) { hale(c, cx + q, uy - 190, 150, '#fff6d8', 0.5 + 0.4 * a); cizgi(c, '#2d2650', 5, cx + q, uy - 80, cx + q, uy - 190); c.fillStyle = '#2d2650'; kutu(c, cx + q - 24, uy - 214, 48, 28, 4); c.fill(); c.fillStyle = '#fffdf0'; for (let i = 0; i < 8; i++) daire(c, cx + q - 16.5 + (i % 4) * 11, uy - 206 + Math.floor(i / 4) * 11, 4); }
    c.fillStyle = '#3a3062'; c.beginPath(); c.moveTo(cx - R, uy - 60); c.quadraticCurveTo(cx, uy - 128, cx + R, uy - 60); c.lineTo(cx + R, uy + 6); c.lineTo(cx - R, uy + 6); c.fill();
    for (let i = 0; i < 620; i++) { const x = cx + (r() * 2 - 1) * W * 0.55, u = r(), t = uy - 60 - 34 * (1 - ((x - cx) / R) ** 2) * 0.96, z = Math.max(0, Math.sin(zaman * 4 + x * 0.03)) * 4 * a; c.fillStyle = ['#e2a07a', '#c9b7e0', '#86d6c4', '#ffd98a', '#8a7ab8'][i % 5]; c.globalAlpha = 0.45 + r() * 0.5; daire(c, x, t + 6 + u * (uy - 6 - t) - z, 2.1); } c.globalAlpha = 1;
    for (let i = 0; i < 14; i++) { const f = zaman * 1.3 + i * 1.7; c.globalAlpha = kis(Math.sin(f) * 3 - 2) * a; const x = cx + Math.sin(i * 5.1) * W * 0.46, y = uy - 26 - (i * 17) % 44; hale(c, x, y, 16, '#ffffff', 0.9); c.fillStyle = '#fff'; daire(c, x, y, 2); } c.globalAlpha = 1;
    const cm = c.createLinearGradient(0, uy, 0, H); cm.addColorStop(0, '#a4dc9c'); cm.addColorStop(0.5, '#4f9a78'); cm.addColorStop(1, '#1d4a48'); c.fillStyle = cm; c.fillRect(0, uy, W, H); c.fillStyle = '#ffffff16'; for (let i = -8; i < 9; i += 2) { c.beginPath(); c.moveTo(cx + i * 34, uy); c.lineTo(cx + (i + 1) * 34, uy); c.lineTo(cx + (i + 1) * 110, H); c.lineTo(cx + i * 110, H); c.fill(); }
    c.strokeStyle = '#fdfff4'; c.globalAlpha = 0.75; c.lineWidth = 2.4; c.strokeRect(cx - 62, uy + 3, 124, 16); c.lineWidth = 2; c.strokeRect(cx - 26, uy - 26, 52, 28); c.beginPath(); c.ellipse(cx, uy + 74, 104, 22, 0, 0, TAU); c.stroke(); c.globalAlpha = 1;
    const hy = uy + 116; c.strokeStyle = '#fdfff4'; c.lineWidth = 5; c.globalAlpha = 0.9; c.beginPath(); c.moveTo(-10, hy + 3); c.lineTo(W + 10, hy + 3); c.stroke(); c.globalAlpha = 1; // aşılan çizgi
    const go = c.createLinearGradient(0, hy + 4, 0, H); go.addColorStop(0, '#0b071500'); go.addColorStop(1, '#0b0715d0'); c.fillStyle = go; c.fillRect(0, hy + 4, W, H);
    c.fillStyle = '#00000050'; c.beginPath(); c.moveTo(cx - 16, hy); c.lineTo(cx + 18, hy); c.lineTo(cx + 46, hy + 92); c.lineTo(cx - 40, hy + 92); c.fill(); insan(c, cx, hy, 118, { ten: '#0b0715', forma: '#ffedc2', atki: '#e2605a', t: zaman });
    insan(c, cx + 62, hy - 14, 58, { ten: '#0b0715', forma: '#ffd98a', sac: 3, sapka: '#e2605a', yon: -1, poz: a > 0.8 ? 'sevin' : 'dur', t: zaman * 0.5 }); topCiz(c, cx + 30, hy - 10, 11, zaman * 0.5, 0.7); // devin aslı: top toplayan çocuk
    S.yoldaslar.filter((id) => id !== 'nine').slice(0, 6).forEach((id, i) => { const q = i % 2 ? 1 : -1, n = Math.floor(i / 2), hav = ['bocek', 'ucurtma', 'ayakkabi', 'yarasa'].includes(id); yoldasCiz(c, id, kis(cx + q * (72 + n * 52), 26, W - 26), hy + 44 + n * 3 - (hav ? 40 : 0), id === 'lamba' ? 92 : 46, zaman + i, 0, '#0b0715'); });
    if (S.kirpi) hayvanCiz(c, 'kirpi', cx - 46, hy - 2, 30, {});
    c.strokeStyle = '#e8e2ff'; c.lineWidth = 1.4; c.lineCap = 'round'; for (let i = 0; i < 46; i++) { const f = (zaman * (1.1 + i % 5 * 0.12) + i * 0.618) % 1, x = ((i * 97.3) % (W + 40)) - 10 - f * 24, y = f * H; c.globalAlpha = 0.42 * yum((et - 2 - (i % 9) * 0.3)); c.beginPath(); c.moveTo(x, y); c.lineTo(x - 3.4, y + 17); c.stroke(); } c.globalAlpha = 1;
    cember(3, H * 0.15, Math.min(54, H * 0.075), et); c.globalAlpha = yum(et * 1.6 - 1); yaz(`En parlak atağın ${S.enIyi}`, cx, H - 122, 19, '#ffe2a0', { kalin: 600 }); c.globalAlpha = 1; dugme('zor', 'Bir gece daha', cx - 115, H - 96, 230, 56, { ana: true, ac: et > 0.3 }); yaz('Hedefler büyür, ' + (S.kalan ? K.yoldaslar[S.kalan].ad.toLocaleLowerCase('tr') + ' seninle kalır' : 'yol aynı'), cx, H - 24, 16, '#d8cdee', { kalin: 500 }); sesDugme(); parcaCiz();
  }
  // İkinci bölümün sonu: bekçi kapıyı aralık bırakır.
  function son2Ciz() {
    const a = yum((et - 0.7) / 2), g = c.createLinearGradient(0, H, 0, 0); g.addColorStop(0.35, '#235a66'); g.addColorStop(1, '#0a1730'); c.fillStyle = g; c.fillRect(0, 0, W, H); let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; c.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { c.globalAlpha = (0.15 + r() * 0.5) * (0.75 + 0.25 * Math.sin(zaman * 2 + i)); daire(c, r() * W, r() * H * 0.4, 0.5 + r()); } c.globalAlpha = 1;
    const yz = H * 0.62, kp = 46, ust = yz - 176, ay = yz + 4, ac = a * 40; // içerisi
    for (const q of [-150, 158]) { hale(c, cx + q, yz - 214, 110, '#f4ffdc', 0.7); cizgi(c, '#123440', 4, cx + q, yz, cx + q, yz - 210); c.fillStyle = '#123440'; kutu(c, cx + q - 18, yz - 226, 36, 18, 3); c.fill(); c.fillStyle = '#fbffe8'; for (let i = 0; i < 3; i++) daire(c, cx + q - 11 + i * 11, yz - 217, 3.8); }
    const cm = c.createLinearGradient(0, yz - 84, 0, yz); cm.addColorStop(0, '#3f9a70'); cm.addColorStop(1, '#8fdc9b'); c.fillStyle = cm; c.fillRect(0, yz - 80, W, 84); c.strokeStyle = '#f2fff0'; c.globalAlpha = 0.6; c.lineWidth = 1.6; c.strokeRect(cx - 60, yz - 70, 120, 30); c.globalAlpha = 1; hale(c, cx, yz - 60, 190, '#f7ffd8', 0.5 * a);
    for (let i = 0; i < 5; i++) insan(c, cx - 150 + i * 74, yz - 30 + (i % 2) * 14, 34, { ten: '#1f4f49', forma: i % 2 ? '#f6ffe8' : '#ffb27a', poz: a > 0.9 && i === 2 ? 'sevin' : 'dur', t: zaman * 0.5 + i });
    const yr = c.createLinearGradient(0, yz, 0, H); yr.addColorStop(0, '#1d4a50'); yr.addColorStop(1, '#07141d'); c.fillStyle = yr; c.fillRect(0, yz + 2, W, H);
    const is = c.createLinearGradient(0, ay, 0, ay + 190); is.addColorStop(0, '#f7ffd8' + hex(0.62 * a)); is.addColorStop(1, '#f7ffd800'); c.fillStyle = is; c.beginPath(); c.moveTo(cx - ac, ay); c.lineTo(cx + ac, ay); c.lineTo(cx + ac * 3.4, ay + 190); c.lineTo(cx - ac * 3.4, ay + 190); c.fill(); // kapıdan taşan ışık
    c.strokeStyle = '#d8ece4'; c.lineWidth = 1.1; c.globalAlpha = 0.34; c.beginPath(); for (const [x0, x1] of [[-10, cx - kp], [cx + kp, W + 10]]) { c.save(); for (let x = x0 - 176; x < x1; x += 17) for (const e of [1, -1]) { let A = e > 0 ? x : x + 176, B = A + e * 176, t0 = 0, t1 = 1; const k = (v) => (v - A) / (B - A); if (e > 0) { t0 = Math.max(0, k(x0)); t1 = Math.min(1, k(x1)); } else { t0 = Math.max(0, k(x1)); t1 = Math.min(1, k(x0)); } if (t1 > t0) { c.moveTo(A + (B - A) * t0, ust + 176 * t0); c.lineTo(A + (B - A) * t1, ust + 176 * t1); } } c.restore(); } c.stroke(); c.globalAlpha = 1;
    for (const x of [cx - kp, cx + kp]) cizgi(c, '#123440', 7, x, yz + 6, x, ust - 14); for (let x = kp + 84; x < W; x += 84) for (const q of [-1, 1]) cizgi(c, '#123440', 4, cx + q * x, yz + 4, cx + q * x, ust - 4); cizgi(c, '#123440', 4, -10, ust, cx - kp, ust); cizgi(c, '#123440', 4, cx + kp, ust, W + 10, ust);
    for (const q of [-1, 1]) { const w = kp * (1 - a * 0.86); c.save(); c.translate(cx + q * kp, 0); c.scale(-q * w / kp, 1); c.strokeStyle = '#123440'; c.lineWidth = 5; c.strokeRect(2, ust + 8, kp - 4, 172); c.lineWidth = 2; c.beginPath(); for (let i = 1; i < 4; i++) { c.moveTo(i * kp / 4, ust + 8); c.lineTo(i * kp / 4, ust + 180); } c.stroke(); c.restore(); } // kanatlar
    kaleciCiz(c, 'bekci', cx + 104, yz + 18, 62, 0.38, zaman, { selam: a });
    const hy = yz + 92; c.fillStyle = '#00000066'; elips(c, cx, hy + 1, 26, 6); insan(c, cx, hy, 112, { ten: '#07141d', forma: '#ffedc2', atki: '#e2605a', t: zaman * 0.7 }); topCiz(c, cx + 34, hy - 10, 11, zaman * 0.4, 0.5);
    S.yoldaslar.filter((id) => id !== 'nine').slice(0, 6).forEach((id, i) => { const q = i % 2 ? 1 : -1, n = Math.floor(i / 2), hav = id === 'bocek' || id === 'ucurtma' || id === 'ayakkabi'; yoldasCiz(c, id, kis(cx + q * (76 + n * 54), 28, W - 28), hy + 8 - n * 16 - (hav ? 34 : 0), id === 'lamba' ? 96 : id === 'ikizler' ? 50 : 52, zaman + i, 0, '#07141d'); });
    if (S.kirpi) hayvanCiz(c, 'kirpi', cx - 40, hy - 6, 30, {}); // yolda tanışıldıysa
    cember(2, H * 0.17, Math.min(56, H * 0.078), et);
    c.globalAlpha = yum(et * 1.6 - 1); yaz(`En parlak atağın ${S.enIyi}`, cx, H - 122, 19, '#ffe2a0', { kalin: 600 }); c.globalAlpha = 1; dugme('atla', 'İçeri gir', cx - 115, H - 92, 230, 56, { ana: true, ac: et > 0.3 }); sesDugme(); parcaCiz();
  }

  // Bölümün sonu: duvarın üstünden ilk kez ötesi görünür.
  function sonCiz() {
    const g = c.createLinearGradient(0, H, 0, 0); g.addColorStop(0.3, '#4a5f94'); g.addColorStop(1, '#141c3c'); c.fillStyle = g; c.fillRect(0, 0, W, H); let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    c.fillStyle = '#fff'; for (let i = 0; i < 90; i++) { c.globalAlpha = (0.25 + r() * 0.6) * (0.75 + 0.25 * Math.sin(zaman * 2 + i)); daire(c, r() * W, r() * H * 0.55, 0.5 + r() * 1.1); } c.globalAlpha = 1;
    const uy = H * 0.56, a = yum((et - 0.9) / 1.6), X = cx + 44; // uzaktaki stat
    if (a > 0) { hale(c, X, uy - 10, 190, '#fff2c0', a * 0.8); const hg = c.createLinearGradient(0, uy - 34, 0, uy - 330); hg.addColorStop(0, '#fff6d8'); hg.addColorStop(1, '#fff6d800'); c.fillStyle = hg; for (const [q, e] of [[-52, -0.35], [52, 0.35], [-30, -0.12], [30, 0.12]]) { c.globalAlpha = 0.3 * a; c.beginPath(); c.moveTo(X + q, uy - 34); c.lineTo(X + q + e * 300 - 36, uy - 330); c.lineTo(X + q + e * 300 + 36, uy - 330); c.fill(); } c.globalAlpha = 1; }
    c.fillStyle = '#2b3866'; for (let x = -10; x < W + 10;) { const w = 16 + r() * 26, h = 14 + r() * 40; c.fillRect(x, uy - h, w + 1, h + 90); c.fillStyle = '#ffd98a'; for (let j = 0; j < 3; j++) if (r() > 0.55) { c.globalAlpha = 0.7; c.fillRect(x + 3 + r() * (w - 8), uy - h + 5 + r() * h, 2.4, 3); c.globalAlpha = 1; } c.fillStyle = '#2b3866'; x += w; }
    c.fillStyle = '#1d2750'; c.beginPath(); c.moveTo(X - 74, uy + 12); c.quadraticCurveTo(X - 70, uy - 22, X - 58, uy - 20); c.quadraticCurveTo(X, uy - 6, X + 58, uy - 20); c.quadraticCurveTo(X + 70, uy - 22, X + 74, uy + 12); c.fill(); for (const q of [-52, 52, -30, 30]) { cizgi(c, '#1d2750', 2.5, X + q, uy, X + q, uy - 34); if (a > 0) { hale(c, X + q, uy - 36, 24, '#fffbe0', a); c.fillStyle = '#fffbe0'; c.globalAlpha = a; kutu(c, X + q - 7, uy - 40, 14, 7, 2); c.fill(); c.globalAlpha = 1; } }
    c.fillStyle = '#1a2246'; c.beginPath(); c.moveTo(0, uy + 26); for (let x = 0; x <= W + 8; x += 8) c.lineTo(x, uy + 22 + Math.sin(x / 38) * 9 + Math.sin(x / 17) * 3); c.lineTo(W, H); c.lineTo(0, H); c.fill();
    const dy = H * 0.74; c.fillStyle = '#10163200'; c.fillStyle = '#101632'; c.fillRect(0, dy, W, H); c.fillStyle = '#1a2148'; c.fillRect(0, dy - 5, W, 10); c.strokeStyle = '#1a2148'; c.lineWidth = 1.4; for (let i = 0; i < 7; i++) for (let x = -20 + (i % 2) * 17; x < W; x += 34) c.strokeRect(x, dy + 10 + i * 18, 34, 18);
    // kahraman ve yoldaşlar duvarın üstünde, sırtları bize dönük
    const bx = cx - 58; c.save(); insan(c, bx, dy + 30, 96, { ten: '#0b1026', forma: '#ffedc2', atki: '#e2605a', t: zaman * 0.7 }); c.fillStyle = '#101632'; c.fillRect(bx - 24, dy + 1, 60, 40); c.fillStyle = '#1a2148'; c.fillRect(bx - 24, dy - 5, 60, 10); topCiz(c, bx + 32, dy - 15, 10, 0.4, 0.5); c.restore();
    if (S.yoldaslar.includes('nine')) { c.fillStyle = '#0d1330'; c.fillRect(W - 74, H * 0.36, 90, H); c.fillRect(W - 79, H * 0.36 - 6, 90, 8); yoldasCiz(c, 'nine', W - 35, H * 0.36 + 84, 58, zaman, 0, '#0b1026'); }
    S.yoldaslar.filter((id) => id !== 'nine').forEach((id, i) => { const x = i === 0 ? bx - 62 : bx + 84 + (i - 1) * 68; yoldasCiz(c, id, x, id === 'bocek' || id === 'ucurtma' ? dy - 16 : dy - 4, id === 'lamba' ? 92 : 60, zaman + i, 0, '#0b1026'); });
    // sekiz ışıklı çember: biri yandı
    cember(1, H * 0.2, Math.min(62, H * 0.085), et);
    c.globalAlpha = yum(et * 1.6 - 1); yaz(`En parlak atağın ${S.enIyi}`, cx, H - 122, 19, '#ffe2a0', { kalin: 600 }); c.globalAlpha = 1; dugme('atla', 'Duvardan atla', cx - 115, H - 92, 230, 56, { ana: true, ac: et > 0.3 }); sesDugme(); parcaCiz();
  }

  // ---------- dokunuş ----------
  let iz = null;
  function dokunTunel(x, y) {
    for (let i = 0; i < 6; i++) { const [u, v] = resimYeri(i), X = cx + AG + u * 118, Y0 = yF + 2 + u * (yN - yF), T0 = yF - AGY - u * (yF - AGY + 24), Y = Y0 + (T0 - Y0) * v, b = (Y0 - T0) / (AGY + 2); if (Math.abs(X - x) < 13 * b && Math.abs(Y - y) < 21 * b) { sevindir('r' + i); S.resim = S.resim || []; const once = S.resim.filter(Boolean).length; S.resim[i] = 1; ses('pas', 3 + i * 2); titret(8); if (once < 6 && S.resim.filter(Boolean).length === 6) { konfeti(60); kayan = { t: 0 }; ses('kazan'); } return true; } }
    if (['golge', 'dev'].includes(M().id) && Math.abs(x - cx - kX * (KALE - 9)) < (M().id === 'dev' ? 40 : 26) && y < yF + 14 && y > yF - (M().id === 'dev' ? 120 : 84)) { sevindir(M().id); ses('uzak'); titret(8); return true; }
    const e = Math.abs(x - cx) - AG, u = e / 118; if (e > 4 && y < yF + 2 + u * (yN - yF) && y > yF - AGY - u * (yF - AGY + 24)) { halkalar.push({ x, y, t: 0 }); ses('yanki', Math.round(4 + (yN - y) / 45)); return true; } // tünel duvarı yankılanır
    return false;
  }
  const kartBul = (x, y) => { let en = null; for (const k of elim()) { const p = kartYer[k.id]; if (p && Math.abs(p.x - x) < 33 && Math.abs(p.y - y) < 52) en = k; } return en; }; // en üstteki kart
  function bas(x, y) {
    basim = null; supur = null; const b = dugmeler.slice().reverse().find((q) => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h);
    if (b) { basim = b.id; return; }
    if (evre === 'baslik') { const t = topYer || { x: cx + 12, y: yN }; if (Math.abs(x - t.x) < 52 && y > yN - 130 && y < yN + 34) sektir(); return; }
    if (evre === 'sut' || evre === 'akis') { iz = [[x, y]]; return; } // erken kaydırma da sayılır
    if (evre === 'sonuc' || evre === 'kazandi') { acele = 1; return; }
    if (B2() && kirpi && !kirpi.git && evre === 'sec') { const [a, d] = kirpiYeri(); if (Math.abs(a - x) < 28 && Math.abs(d - 8 - y) < 28) { kirpi.git = 1; S.kirpi = 1; ses('kirpi'); titret([10, 40, 10, 40, 10]); return; } }
    if (evre === 'giris' && et > 0.35 && kartBul(x, y)) { sonDokunus = zaman; git('sec'); }
    if (evre === 'sec') {
      const en = kartBul(x, y); if (en) { const n = secili.includes(en); kartaDokun(en); supur = { ekle: !n, gor: [en.id], x }; return; }
      for (const id of S.yoldaslar) { const [a, d, n] = yy(id); if (Math.abs(a - x) < Math.max(26, n * 0.5) && y < d + 12 && y > d - Math.max(50, n)) { sevindir(id); baloncuk = { id, ad: K.yoldaslar[id].ad, m: yoldasYazi(id, BL()), x, y: d + 10, t: 0 }; ses('geri'); return; } }
      if (TUN() && y < yN && dokunTunel(x, y)) return;
      for (const k of secili) { const p = kartinYeri(k); if (Math.abs(p.x - x) < 18 && y < p.y + 6 && y > p.y - 60) return kartaDokun(k); }
    }
  }
  function kaydir(x, y) {
    if (iz) iz.push([x, y]);
    if (supur && evre === 'sec' && Math.abs(x - supur.x) > 16) { const k = kartBul(x, y); if (k && !supur.gor.includes(k.id) && !(supur.ekle && (S.gizli.includes(k.id) || !secilirMi(k, secili, S.mac)))) { supur.gor.push(k.id); if (secili.includes(k) !== supur.ekle && !(supur.ekle && secili.length >= K.enUzunAtak)) kartaDokun(k); } } // parmağı kartların üstünden geçir
  }
  function birakti(x, y, iptal) {
    supur = null;
    if (iz) { const z = iz, a = z[0], b = z[z.length - 1], uzun = a[1] - b[1] > 45; iz = null; if (iptal) return; if (evre === 'akis' || (evre === 'sut' && yakin <= 0.8)) { if (uzun) erkenIz = z; else acele = 1; } else if (evre === 'sut' && !sut.atildi) sutAt(z); return; }
    const id = basim; basim = null; if (!id || iptal) return; const b = dugmeler.find((q) => q.id === id); if (!b || x < b.x - 12 || x > b.x + b.w + 12 || y < b.y - 12 || y > b.y + b.h + 12) return;
    if (id === 'ses') return sesDegis(); if (!b.ac) return ses('yok');
    if (id === 'basla') yeniOyun(); else if (id === 'devam') { geriKoy(kayitli()); ses('baslat'); } else if (id === 'zor') yeniOyun(S.tur + 1, S.kalan); else if (id === 'atla') { ses('baslat'); secenekYap(); } else if (id === 'gerial') { if (evre === 'sec') { const son = secili[secili.length - 1]; sonDokunus = zaman; if (S.acilan.includes(son.id)) { ses('yok'); kartYer[son.id].titre = 1; } else { secili.pop(); ses('geri'); } } } else if (id === 'vazgec') { if (evre === 'sut' && !sut.atildi) { secili = akis.z; akis = sut = erkenIz = null; sonDokunus = zaman; ses('geri'); git('sec'); } } else if (id === 'degistir' && evre === 'sec') degistir(); else if (id === 'sut' && evre === 'sec') atakBasla();
    else if (id === 'tekrar') { if (S.hak > 0) { S.hak--; S.atak = 1; if (M().degisiklik) S.degisiklik = Math.max(1, S.degisiklik); akis = sut = null; sonDokunus = zaman; kartYer = {}; ses('baslat'); git('sec'); } else bolumBasi(); } else if (id[0] === 'y' && evre === 'yoldas') yoldasAl(id.slice(1));
  }
  const kayitli = () => { const d = kayit && kayit.oku(); return d && d.S && (d.S.mac > 0 || d.S.puan > 0 || d.S.ders > 0 || d.S.tur > 0) ? d : null; };

  // Sayfa yenilenirse maçın başından değil, son duruştan devam.
  const sakla = () => JSON.parse(JSON.stringify({ S, evre: ['baslik', 'yoldas', 'son', 'son2', 'son3', 'kayip', 'kazandi'].includes(evre) ? evre : 'sec' }));
  function geriKoy(d) { if (!d || !d.S || !K.maclar[d.S.mac]) return; if (d.evre === 'baslik') return; S = { ...bos(), ...d.S }; gosterPuan = S.puan; kaleciGel = 1; secili = []; akis = sut = null; evre = d.evre; et = d.evre === 'yoldas' ? 1 : 0; if (evre === 'sec' && S.puan >= HD()) evre = 'kazandi'; else if (evre === 'sec' && S.atak <= 0) evre = 'kayip'; sonDokunus = zaman; topYer = null; kartYer = {}; kirpi = { u: 0 }; S.gizli = [...S.gizli, ...S.acilan]; S.acilan = []; if (evre === 'yoldas' && !S.secenekler.length) secenekYap(); }

  boyutla(W, H, olcek);
  return { boyutla, guncelle, ciz, bas, kaydir, birak: birakti, sakla, geriKoy, yeniOyun, tunelden, _: { get S() { return S; }, get evre() { return evre; }, get secili() { return secili; }, get dugmeler() { return dugmeler; }, get kartYer() { return kartYer; }, get sut() { return sut; }, get akis() { return akis; }, get kX() { return kX; }, elim, isiklar, yolGoster, odul, get sek() { return sek; }, get kirpi() { return kirpi; }, kirpiYeri, git, vur, macBasla, kartaDokun, sutaGec, D } };
}

// Küçük, yumuşak sesler. Paslar çarpan büyüdükçe tizleşir.
function sesKur() {
  let a = null, acik = true, cikis; const N = [0, 2, 4, 7, 9]; const hz = (i) => 262 * 2 ** ((N[i % 5] + 12 * Math.floor(i / 5)) / 12);
  const cal = (f, s = 0, sure = 0.35, g = 0.16, tip = 'triangle', f2) => { const o = a.createOscillator(), k = a.createGain(), t = a.currentTime + s; o.type = tip; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + sure); k.gain.setValueAtTime(0.0001, t); k.gain.exponentialRampToValueAtTime(g, t + 0.012); k.gain.exponentialRampToValueAtTime(0.0001, t + sure); o.connect(k).connect(cikis); o.start(t); o.stop(t + sure + 0.05); };
  const hisirti = (sure, g, f) => { const n = Math.floor(a.sampleRate * sure), t = a.createBuffer(1, n, a.sampleRate), d = t.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const o = a.createBufferSource(), k = a.createGain(), z = a.createBiquadFilter(); o.buffer = t; z.type = 'bandpass'; z.frequency.value = f; k.gain.value = g; o.connect(z).connect(k).connect(cikis); o.start(); };
  const S = { pas: (n) => cal(hz(Math.min(17, Math.round(n || 1))), 0, 0.4), geri: () => cal(220, 0, 0.18, 0.08), yok: () => cal(130, 0, 0.14, 0.08), kart: () => [0, 1, 2].forEach((i) => cal(420 + i * 90, i * 0.05, 0.12, 0.06)), sut: () => cal(150, 0, 0.3, 0.3, 'sine', 60), gol: (n) => { hisirti(0.22, 0.2, 1400); cal(1200 * (0.92 + Math.random() * 0.16), 0, 0.09, 0.1, 'square', 500); const b = Math.min(6, Math.floor((n || 1) / 3)); [0, 2, 4, 5, 7].forEach((i, j) => cal(hz(b + i), j * 0.06, 0.9, 0.13)); cal(70, 0, 0.5, 0.3, 'sine', 40); }, ac: () => { hisirti(0.18, 0.1, 900); [0, 7].forEach((i, j) => cal(hz(i + 4), j * 0.07, 0.4, 0.1)); }, yanki: (n) => [0, 1, 2, 3].forEach((i) => cal(hz(n), i * 0.24, 0.3, 0.13 * 0.5 ** i, 'sine')), uzak: () => [9, 7, 4].forEach((i, j) => cal(hz(i) * 2, j * 0.11, 0.6, 0.05, 'sine')), kirpi: () => { hisirti(0.35, 0.12, 2600); [0, 1, 2, 3, 4, 5].forEach((i) => cal(300 + (i % 2) * 120, 0.15 + i * 0.12, 0.1, 0.07)); }, tut: () => { cal(110, 0, 0.3, 0.3, 'sine', 55); cal(196, 0.08, 0.4, 0.07); }, say: (u) => cal(500 + u * 500, 0, 0.08, 0.05), kazan: () => [0, 2, 4, 5, 7, 9, 10].forEach((i, j) => cal(hz(i), j * 0.08, 0.7, 0.13)), kayip: () => [4, 2, 0].forEach((i, j) => cal(hz(i) / 2, j * 0.2, 0.7, 0.13)), baslat: () => [0, 4].forEach((i, j) => cal(hz(i), j * 0.12, 0.4, 0.1)), gir: () => cal(90, 0, 0.8, 0.18, 'sine', 60), adim: () => cal(80, 0, 0.35, 0.35, 'sine', 38) };
  const f = (ad, n) => { if (!a || !acik || a.state !== 'running') return; try { S[ad] && S[ad](n); } catch {} };
  f.uyandir = () => { try { if (!a) { const A = globalThis.AudioContext || globalThis.webkitAudioContext; if (!A) return; a = new A(); cikis = a.createGain(); cikis.gain.value = 0.6; cikis.connect(a.destination); } if (a.state !== 'running') a.resume(); } catch {} };
  f.uyu = () => { try { a && a.state === 'running' && a.suspend(); } catch {} };
  f.acik = () => acik; f.degis = (v) => { acik = v ?? !acik; return acik; }; return f;
}

Object.assign(globalThis, { oyunKur, sesKur });
