// Gölgen: sahneler, çizim ve dokunuş. Kural sayıları kurallar.js dosyasındadır.
// Sanal ekran 390 birim geniştir; yükseklik telefona göre değişir.

function oyunKur({ ctx, tuval, W = 390, H = 780, olcek = 2, rastgele = Math.random, azHareket = false, titret = () => {}, bitti = () => {}, kaydet = () => {} }) {
  const G = Math.round(H * 0.8);            // yer çizgisi
  const TAU = Math.PI * 2;
  const ara = (a, b) => a + (b - a) * rastgele();
  const kis = (x, a, b) => Math.max(a, Math.min(b, x));
  const yum = (x) => { x = kis(x, 0, 1); return x * x * (3 - 2 * x); };
  const ayar = (id) => KURALLAR.sahneler.find((s) => s.id === id).oyun || {};

  const PALET = {
    bocek: { gok: ['#ffbd80', '#e9665a'], isik: '#ffe2a8', ay: [300, 0.27, 38, '#fff0c9'], dag: ['#c94f57', '#8d3350', '#4d1f3d'], yer: '#331430' },
    dev:   { gok: ['#f08672', '#95406c'], isik: '#ffc9a0', ay: [70, 0.2, 26, '#ffdcb4'], dag: ['#8c3a68', '#5f2a5a', '#3a1c44'], yer: '#261333' },
    isik:  { gok: ['#5b77a3', '#33466f'], isik: '#c9e1f0', ay: [310, 0.17, 22, '#e6f1f4'], dag: ['#33466f', '#27355a', '#1c2645'], yer: '#141b35' },
    balon: { gok: ['#3f7f93', '#1f5068'], isik: '#ffe2a8', ay: [80, 0.15, 24, '#f3f3dc'], dag: ['#1f5068', '#174055', '#102f42'], yer: '#0c2434' },
    yol:   { gok: ['#22646a', '#123c49'], isik: '#bfe8d8', ay: [195, 0.17, 30, '#f7f1d5'], dag: ['#174b55', '#113a45', '#0c2a35'], yer: '#081f29' },
    son:   { gok: ['#123c49', '#1d6067'], isik: '#ffe9c4', ay: [195, 2, 1, '#ffe9c4'], dag: ['#17505a', '#103b46', '#0a2832'], yer: '#071c25' },
  };

  // ---------- küçük çizim yardımcıları ----------
  const daire = (c, x, y, r) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fill(); };
  const elips = (c, x, y, a, b) => { c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), 0, 0, TAU); c.fill(); };
  const hale = (c, x, y, r, renk, guc = 1) => {
    if (guc <= 0) return;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, renk + Math.round(kis(guc, 0, 1) * 200).toString(16).padStart(2, '0'));
    g.addColorStop(0.35, renk + Math.round(kis(guc, 0, 1) * 84).toString(16).padStart(2, '0'));
    g.addColorStop(0.7, renk + Math.round(kis(guc, 0, 1) * 18).toString(16).padStart(2, '0'));
    g.addColorStop(1, renk + '00');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  };

  function agac(c, x, y, boy, renk, tur) {
    c.fillStyle = renk;
    if (tur) {                               // çam
      c.fillRect(x - boy * 0.03, y - boy * 0.2, boy * 0.06, boy * 0.24);
      for (let i = 0; i < 3; i++) {
        const t = y - boy * (0.12 + i * 0.26), g = boy * (0.24 - i * 0.055);
        c.beginPath(); c.moveTo(x - g, t); c.quadraticCurveTo(x, t + boy * 0.05, x + g, t); c.lineTo(x, t - boy * 0.4); c.fill();
      }
    } else {                                 // yuvarlak ağaç
      c.fillRect(x - boy * 0.035, y - boy * 0.6, boy * 0.07, boy * 0.64);
      elips(c, x, y - boy * 0.72, boy * 0.25, boy * 0.3); elips(c, x - boy * 0.15, y - boy * 0.58, boy * 0.17, boy * 0.18);
      elips(c, x + boy * 0.16, y - boy * 0.6, boy * 0.16, boy * 0.17);
    }
  }

  const arkaDepo = {};
  function arka(id, yalnizYer) {            // yalnizYer: gökyüzü olmadan, öne çizmek için
    const ad = id + (yalnizYer ? '-yer' : '');
    if (arkaDepo[ad]) return arkaDepo[ad];
    const p = PALET[id], t = tuval(Math.ceil(W * olcek), Math.ceil(H * olcek)), c = t.getContext('2d');
    c.scale(olcek, olcek);
    let g = c.createLinearGradient(0, H, 0, 0);
    g.addColorStop(0.15, p.gok[0]); g.addColorStop(1, p.gok[1]); c.fillStyle = g; if (!yalnizYer) c.fillRect(0, 0, W, H);
    let s = 7 + id.length * 13 + id.charCodeAt(0);
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    if (!yalnizYer && id !== 'bocek' && id !== 'dev') { c.fillStyle = '#ffffff'; for (let i = 0; i < 46; i++) { c.globalAlpha = 0.2 + r() * 0.5; daire(c, r() * W, r() * H * 0.55, 0.5 + r()); } c.globalAlpha = 1; }
    const [ax, ay, ar, ak] = p.ay;
    hale(c, ax, ay * H, ar * 4, ak, 0.55); c.fillStyle = ak; daire(c, ax, ay * H, ar);
    if (id === 'bocek' || id === 'dev') { c.fillStyle = p.isik; c.globalAlpha = 0.35; for (let i = 0; i < 4; i++) { const x = r() * W, y = H * (0.12 + r() * 0.3), w = 40 + r() * 50; elips(c, x, y, w, 5); elips(c, x + w * 0.3, y - 6, w * 0.5, 5); } c.globalAlpha = 1; }
    p.dag.forEach((renk, k) => {
      const taban = G - 150 + k * 62, dal = 26 - k * 5, f1 = r() * 6, f2 = r() * 6;
      const yuk = (x) => taban + Math.sin(x / (70 - k * 8) + f1) * dal + Math.sin(x / 31 + f2) * dal * 0.3;
      for (let x = -10; x < W + 20; x += 24 + r() * 34 - k * 3) agac(c, x, yuk(x) + 6, 46 + k * 26 + r() * 34, renk, r() > 0.45);
      c.fillStyle = renk; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 6) c.lineTo(x, yuk(x)); c.lineTo(W, H); c.fill();
      if (k < 2 && !yalnizYer) { const m = c.createLinearGradient(0, taban, 0, taban + 110); m.addColorStop(0, p.gok[0] + '00'); m.addColorStop(1, p.gok[0] + '40'); c.fillStyle = m; c.fillRect(0, taban - 30, W, H); }
    });
    c.fillStyle = p.yer; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 6) c.lineTo(x, G + 3 + Math.sin(x / 40) * 2.5); c.lineTo(W, H); c.fill();
    for (let i = 0; i < 34; i++) { const x = r() * W, b = 5 + r() * 9; c.beginPath(); c.moveTo(x - 3, G + 5); c.quadraticCurveTo(x, G - b * 0.4, x + (r() - 0.5) * 9, G - b); c.quadraticCurveTo(x + 3, G - b * 0.3, x + 3, G + 5); c.fill(); }
    return (arkaDepo[ad] = t);
  }

  // ---------- kahraman: küçük bir ışık ----------
  function isikCiz(c, x, y, o = {}) {
    const { boy = 1, guc = 1, yuru = 0, bak = 1, saskin = 0, golge = true } = o;
    const zip = yuru ? Math.abs(Math.sin(zaman * 11)) * 5 : Math.sin(zaman * 2.4) * 1.2;
    if (golge) { c.fillStyle = '#00000055'; c.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU, d = 1 + 0.16 * Math.sin(a * 3 + zaman * 2.1) + 0.1 * Math.sin(a * 5 - zaman * 1.6); c.lineTo(x - 12 * bak + Math.cos(a) * 25 * boy * d, y + 7 + Math.sin(a) * 5.5 * boy * d); } c.fill(); }
    hale(c, x, y - 20 * boy, 92 * boy * (0.55 + 0.45 * guc), '#ffe2a0', 0.75 * guc);
    c.save(); c.translate(x, y - zip); c.scale(boy * bak, boy);
    c.fillStyle = '#c98a52';
    const ad = yuru ? Math.sin(zaman * 11) * 5 : 0;
    elips(c, -6 + ad, zip * 0.6 - 0.5, 4.2, 3); elips(c, 7 - ad, zip * 0.6 - 0.5, 4.2, 3);
    c.fillStyle = guc > 0.45 ? '#fff0cd' : '#dcc9b4';
    c.beginPath(); c.moveTo(3, -50 - Math.sin(zaman * 5) * 2);
    c.bezierCurveTo(4, -40, 19, -34, 19, -18); c.bezierCurveTo(19, -5, 11, -1, 0, -1); c.bezierCurveTo(-11, -1, -19, -5, -19, -18); c.bezierCurveTo(-19, -33, -5, -36, 3, -50); c.fill();
    c.fillStyle = '#ffc97a'; c.globalAlpha = 0.55; c.beginPath(); c.moveTo(-19, -18); c.bezierCurveTo(-19, -5, -11, -1, 0, -1); c.bezierCurveTo(8, -1, 14, -3, 17, -9); c.bezierCurveTo(4, -4, -12, -8, -19, -18); c.fill(); c.globalAlpha = 1;
    c.fillStyle = '#3a2033';
    const kirp = saskin ? 1.35 : (zaman % 3.7 < 0.13 ? 0.15 : 1);
    elips(c, 1, -19, 2.8, 4 * kirp); elips(c, 11, -19, 2.8, 4 * kirp);
    c.fillStyle = '#ff9d7a'; c.globalAlpha = 0.7; elips(c, -5, -13, 3.6, 2.2); elips(c, 15, -13, 2.4, 2); c.globalAlpha = 1;
    if (saskin) { c.fillStyle = '#3a2033'; elips(c, 6, -10, 2.4, 3); }
    c.restore();
  }

  function kapiCiz(c, x, guc) {
    hale(c, x, G - 44, 110, '#ffe2a0', 0.35 + guc * 0.5);
    c.fillStyle = '#ffedc2'; c.beginPath(); c.moveTo(x - 25, G + 4); c.lineTo(x - 25, G - 48); c.arc(x, G - 48, 25, Math.PI, 0); c.lineTo(x + 25, G + 4); c.fill();
    c.strokeStyle = '#1b0f20'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 29, G + 6); c.lineTo(x - 29, G - 48); c.arc(x, G - 48, 29, Math.PI, 0); c.lineTo(x + 29, G + 6); c.stroke();
    c.lineWidth = 3; c.beginPath(); c.moveTo(x - 33, G - 30); c.quadraticCurveTo(x - 46, G - 40, x - 42, G - 54); c.moveTo(x + 18, G - 74); c.quadraticCurveTo(x + 24, G - 90, x + 38, G - 90); c.stroke();
    c.fillStyle = '#ffb765'; const k = Math.sin(zaman * 4) * 3; c.beginPath(); c.moveTo(x - 7 + k, G - 34); c.lineTo(x + 7 + k, G - 24); c.lineTo(x - 7 + k, G - 14); c.fill();
  }

  // Yazısız ipucu: dokun ya da basılı tut.
  function parmak(c, x, y, tip, gor = 1) {
    if (gor <= 0) return;
    const d = tip === 'tut' ? (zaman % 2.4) / 2.4 : (zaman % 1.3) / 1.3, bas = tip === 'tut' ? (d > 0.2 && d < 0.85 ? 1 : 0) : (d < 0.35 ? 1 : 0);
    c.save(); c.globalAlpha = gor; c.strokeStyle = '#fff6e2'; c.lineWidth = 3;
    if (tip === 'tut') { if (bas) { c.beginPath(); c.arc(x, y, 24, -Math.PI / 2, -Math.PI / 2 + TAU * (d - 0.2) / 0.65); c.stroke(); } }
    else { c.globalAlpha = gor * (1 - d); c.beginPath(); c.arc(x, y, 8 + d * 26, 0, TAU); c.stroke(); c.globalAlpha = gor; }
    c.translate(x, y + (bas ? 0 : 7)); c.fillStyle = '#fff6e2'; c.strokeStyle = '#2a1630'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-6, 3); c.arc(0, 1, 6, Math.PI, 0); c.lineTo(6, 20); c.lineTo(19, 24); c.quadraticCurveTo(25, 27, 22, 36); c.lineTo(18, 50); c.lineTo(-6, 50); c.lineTo(-19, 33); c.quadraticCurveTo(-19, 25, -11, 28); c.lineTo(-6, 32); c.closePath(); c.fill(); c.stroke();
    c.restore();
  }

  // ---------- parçacıklar ----------
  let parca = [];
  function sac(x, y, n, renkler, o = {}) {
    if (azHareket) n = Math.ceil(n / 5);
    for (let i = 0; i < n; i++) { const a = ara(0, TAU), v = ara(0.2, 1) * (o.hiz || 90); parca.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.yukari || 0), o: ara(0.5, 1) * (o.omur || 0.9), t: 0, r: ara(1.5, 4) * (o.buyuk || 1), c: renkler[i % renkler.length], g: o.g ?? 60, kon: o.konfeti, d: ara(0, 6) }); }
  }
  function parcaIlerle(dt) { for (const p of parca) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; if (p.kon) { p.vx *= 1 - dt; p.x += Math.sin(p.t * 5 + p.d) * 0.6; } } parca = parca.filter((p) => p.t < p.o && p.y < H + 30); }
  function parcaCiz(c) { for (const p of parca) { c.globalAlpha = kis((p.o - p.t) / p.o * 2, 0, 1); c.fillStyle = p.c; if (p.kon) { c.save(); c.translate(p.x, p.y); c.rotate(p.d + p.t * 4); c.fillRect(-p.r, -p.r * 0.6 * Math.cos(p.t * 7 + p.d), p.r * 2, p.r * 1.2 * Math.cos(p.t * 7 + p.d)); c.restore(); } else daire(c, p.x, p.y, p.r); } c.globalAlpha = 1; }

  function boncuk(c, x, y, r, guc = 1) { hale(c, x, y, r * 5, '#ffe58f', 0.8 * guc); c.fillStyle = '#fffbe0'; daire(c, x, y, r); }
  function cevredeki(c, x, y, n) { for (let i = 0; i < n; i++) { const a = zaman * 1.3 + i / n * TAU; boncuk(c, x + Math.cos(a) * 34, y - 26 + Math.sin(a) * 15, 3.2); } }

  // ---------- sahneler ----------
  const olculer = {};
  let toplam = 0;                            // ilk sahnede toplanan ışık

  const sahneler = {
    // 1. Dokun, topla, kurcala ya da hemen çık.
    bocek() {
      const A = ayar('bocek'), kapi = W - 48;
      const b = Array.from({ length: A.bocek }, (_, i) => ({ x: 70 + (i % 5) * 62 + ara(-16, 16), y: H * (0.3 + 0.13 * Math.floor(i / 5)) + ara(0, 60) + (i % 2) * 34, d: ara(0, 9), al: 0 }));
      const gizli = { oyuk: { x: 58, y: G - 176, t: 0 }, mantar: { x: 178, y: G - 14, t: 0 }, cicek: { x: 262, y: G - 40, t: 0 } };
      let x = 64, git = false, t = 0, ilk = 0;
      return {
        guncelle(dt) {
          t += dt; for (const k in gizli) if (gizli[k].t) gizli[k].t += dt;
          for (const q of b) if (q.al) q.al += dt;
          if (git) { x += 170 * dt; if (x >= kapi) return true; }
        },
        bas(px, py) {
          ilk = ilk || t;
          if (git) return;
          let en = null, eu = 40;
          for (const q of b) if (!q.al) { const u = Math.hypot(q.gx - px, q.gy - py); if (u < eu) { eu = u; en = q; } }
          if (en) { en.al = 0.001; toplam++; sac(en.gx, en.gy, 7, ['#fff3b0', '#ffd36b'], { hiz: 60, g: 0 }); titret(8); return; }
          for (const k in gizli) { const q = gizli[k]; if (Math.hypot(q.x - px, q.y - py) < 40) { if (!q.t) sac(q.x, q.y - 10, 12, k === 'mantar' ? ['#ff9d7a', '#ffd7b0'] : ['#ffe9a8', '#bfe8d8'], { hiz: 70, yukari: 40 }); q.t = q.t || 0.001; q.zip = t; titret(8); return; } }
          if (Math.abs(px - kapi) < 46 && py > G - 110 && py < G + 60) git = true;
        },
        al: () => ({ b: b.map((q) => [Math.round(q.x), Math.round(q.y), q.al ? 1 : 0]), g: Object.keys(gizli).filter((k) => gizli[k].t), git }),
        ver(d) { d.b.forEach(([bx, by, al], i) => { if (b[i]) Object.assign(b[i], { x: bx, y: by, al: al ? 9 : 0 }); }); toplam = b.filter((q) => q.al).length; for (const k of d.g) gizli[k].t = 9; git = d.git; ilk = 1; },
        olc: () => ({ toplanan: b.filter((q) => q.al).length, kurcalanan: Object.values(gizli).filter((q) => q.t).length }),
        ciz(c) {
          // ağaç ve kovuk
          c.fillStyle = '#2a1029'; c.beginPath(); c.moveTo(-10, G + 8); c.quadraticCurveTo(24, G - 60, 20, G - 330); c.lineTo(96, G - 340); c.quadraticCurveTo(84, G - 60, 122, G + 8); c.fill();
          elips(c, 40, G - 350, 118, 66); elips(c, 120, G - 326, 62, 40); elips(c, -4, G - 310, 60, 44);
          c.fillStyle = '#3b1838'; c.beginPath(); c.moveTo(70, G - 330); c.quadraticCurveTo(76, G - 90, 98, G + 4); c.lineTo(112, G + 4); c.quadraticCurveTo(82, G - 80, 92, G - 334); c.fill();
          const o = gizli.oyuk; c.fillStyle = '#12060f'; elips(c, o.x, o.y, 17, 23);
          if (o.t) { const a = kis(o.t * 4, 0, 1) * ((o.t % 2.6) < 0.12 ? 0.1 : 1); c.fillStyle = '#ffe08a'; elips(c, o.x - 6, o.y - 2, 4.6, 5.6 * a); elips(c, o.x + 6, o.y - 2, 4.6, 5.6 * a); c.fillStyle = '#12060f'; elips(c, o.x - 5, o.y - 2, 2, 3.4 * a); elips(c, o.x + 7, o.y - 2, 2, 3.4 * a); }
          else { c.fillStyle = '#ffe08a'; c.globalAlpha = 0.25 + 0.2 * Math.sin(t * 2); elips(c, o.x - 5, o.y, 2, 1.4); elips(c, o.x + 5, o.y, 2, 1.4); c.globalAlpha = 1; }
          const m = gizli.mantar, mz = m.t ? 1 + 0.25 * Math.sin(m.t * 14) * Math.exp(-m.t * 3) : 1;
          c.fillStyle = '#f2d2b0'; c.beginPath(); c.moveTo(m.x - 7, G + 4); c.quadraticCurveTo(m.x - 4, G - 16, m.x - 6, G - 24); c.lineTo(m.x + 6, G - 24); c.quadraticCurveTo(m.x + 4, G - 16, m.x + 7, G + 4); c.fill();
          c.fillStyle = '#ff6f61'; c.beginPath(); c.ellipse(m.x, G - 22, 23 * (2 - mz), 20 * mz, 0, Math.PI, 0); c.fill(); c.fillStyle = '#ffd9c0'; daire(c, m.x - 9, G - 31, 3.4); daire(c, m.x + 5, G - 35, 2.8); daire(c, m.x + 13, G - 27, 2.2);
          const f = gizli.cicek, fa = kis(f.t * 3, 0, 1), sal = Math.sin(t * 1.6) * 3 + (f.t ? Math.sin(f.t * 12) * 8 * Math.exp(-f.t * 2) : 0);
          c.strokeStyle = '#2f5b46'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(f.x, G + 4); c.quadraticCurveTo(f.x - 8, G - 34, f.x + 6 + sal, G - 56); c.stroke();
          if (fa) hale(c, f.x + 10 + sal, G - 44, 60 * fa, '#bff5e0', 0.8 * fa);
          c.fillStyle = fa ? '#d6fff0' : '#7fb7a6'; c.beginPath(); c.moveTo(f.x - 2 + sal, G - 38); c.quadraticCurveTo(f.x + 2 + sal, G - 62, f.x + 11 + sal, G - 60); c.quadraticCurveTo(f.x + 22 + sal, G - 58, f.x + 24 + sal, G - 36); c.lineTo(f.x + 17 + sal, G - 41); c.lineTo(f.x + 11 + sal, G - 35); c.lineTo(f.x + 5 + sal, G - 41); c.fill();
          kapiCiz(c, kapi, 0.4 + 0.4 * Math.sin(t * 2.5));
          isikCiz(c, x, G, { yuru: git });
          let k = 0; const kac = b.filter((q) => q.al).length;
          for (const q of b) {
            q.gx = q.x + Math.sin(t * 0.8 + q.d) * 16; q.gy = q.y + Math.cos(t * 1.1 + q.d * 2) * 13;
            if (q.al) { const a = t * 1.3 + (k++) / kac * TAU, u = yum(q.al * 2.2); boncuk(c, q.gx + (x + Math.cos(a) * 34 - q.gx) * u, q.gy + (G - 26 + Math.sin(a) * 15 - q.gy) * u, 3.4); }
            else boncuk(c, q.gx, q.gy, 4.4, 0.6 + 0.4 * Math.sin(t * 3 + q.d));
          }
          if (!ilk && t > 0.8) parmak(c, b[2].gx, b[2].gy, 'dokun', kis(t - 0.8, 0, 1));
          else if (!git && (kac >= A.bocek || t > A.enFazlaSaniye)) parmak(c, kapi, G - 40, 'dokun');
        },
      };
    },

    // 2. Basılı tutunca yürürsün. Dev gözünü açınca durmak sana kalmış.
    dev() {
      const A = ayar('dev'), bit = W - 34;
      let x = 40, t = 0, tut = false, basladi = false, evre = 'uyku', kalan = ara(...A.uyku) + 0.8, goz = 0, itme = 0, yakala = 0, bekle = 0, serbest = 0, durus = 0;
      return {
        guncelle(dt) {
          t += dt; kalan -= dt; serbest = Math.max(0, serbest - dt);
          if (kalan <= 0) { evre = evre === 'uyku' ? 'uyari' : evre === 'uyari' ? 'acik' : 'uyku'; kalan = evre === 'uyku' ? ara(...A.uyku) : evre === 'uyari' ? A.uyari : A.acik; if (t > 45) { evre = 'uyku'; kalan = 99; } }
          const hedef = evre === 'uyku' ? 0 : evre === 'uyari' ? 0.35 : 1; goz += (hedef - goz) * Math.min(1, dt * 9);
          if (itme > 0) { const d = Math.min(itme, 190 * dt); itme -= d; x = Math.max(40, x - d); }
          else if (tut) { x += A.hiz * dt; if (evre === 'acik' && goz > 0.75 && !serbest) { yakala++; itme = A.geriItme; serbest = 1.1; kalan = Math.min(kalan, 0.55); sac(x + 24, G - 24, 16, ['#ffffff', '#ffd9c4'], { hiz: 120, g: 0, omur: 0.6 }); titret([18, 40, 18]); } }
          else if (basladi) { bekle += dt; durus += dt; }
          if (x >= bit) return true;
        },
        bas() { tut = true; basladi = true; durus = 0; }, birak() { tut = false; }, beklet: 6,
        al: () => ({ x, yakala, bekle }), ver(d) { x = d.x; yakala = d.yakala; bekle = d.bekle; basladi = x > 41; }, dinlen() { evre = 'uyku'; kalan = 1.4; bekle -= Math.max(0, durus - 4); },   // ara verilince o duruşun 4 saniyesi sayılır, gerisi sabır değildir
        olc: () => ({ yakalanma: yakala, bekleme: Math.round(bekle * 10) / 10 }),
        ciz(c) {
          const n = Math.sin(t * 1.5) * (evre === 'uyku' ? 5 : 1.5), ust = G - 236 - n, sar = itme > 0 ? Math.sin(t * 60) * 2 : 0;
          c.save(); c.translate(sar, 0);
          c.fillStyle = '#54407a'; c.beginPath(); c.moveTo(8, G + 6); c.bezierCurveTo(10, G - 140, 70, ust, 196, ust); c.bezierCurveTo(320, ust, 382, G - 140, 384, G + 6); c.fill();
          c.fillStyle = '#6f5596'; c.beginPath(); c.moveTo(8, G + 6); c.bezierCurveTo(10, G - 140, 70, ust, 196, ust); c.bezierCurveTo(120, ust + 40, 70, G - 120, 66, G + 6); c.fill();
          c.fillStyle = '#7fae6b'; c.beginPath(); c.moveTo(92, ust + 40); c.bezierCurveTo(130, ust - 6, 260, ust - 8, 300, ust + 40); c.quadraticCurveTo(284, ust + 52, 272, ust + 36); c.quadraticCurveTo(256, ust + 62, 236, ust + 34); c.quadraticCurveTo(216, ust + 56, 196, ust + 32); c.quadraticCurveTo(170, ust + 58, 152, ust + 34); c.quadraticCurveTo(128, ust + 60, 92, ust + 40); c.fill();
          agac(c, 150, ust + 12, 58, '#3f7a58', 1); agac(c, 226, ust + 10, 74, '#356a4e', 0); agac(c, 252, ust + 16, 44, '#3f7a58', 1);
          for (const [ex, yon] of [[134, 1], [258, -1]]) {       // gözler
            const ey = G - 142 - n * 0.6; c.fillStyle = '#3c2b5c'; elips(c, ex, ey, 35, 27);
            c.save(); c.beginPath(); c.ellipse(ex, ey, 29, 22, 0, 0, TAU); c.clip();
            c.fillStyle = '#ffe9a3'; c.fillRect(ex - 30, ey - 24, 60, 48);
            const bx = kis((x - ex) / 9, -14, 14); c.fillStyle = '#2a1638'; elips(c, ex + bx, ey + 9, 9, 12); c.fillStyle = '#fff'; daire(c, ex + bx + 3, ey + 4, 3);
            c.fillStyle = '#6f5596'; c.fillRect(ex - 30, ey - 25, 60, 50 * (1 - goz) + 1); c.restore();
            c.strokeStyle = '#2f2149'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); const ky = ey - 25 + 50 * (1 - goz); if (goz < 0.12) { c.moveTo(ex - 27, ey + 6); c.quadraticCurveTo(ex, ey + 24, ex + 27, ey + 6); } else { c.moveTo(ex - 27, kis(ky, ey - 18, ey + 18)); c.lineTo(ex + 27, kis(ky, ey - 18, ey + 18)); } c.stroke();
            c.lineWidth = 7; c.strokeStyle = '#3f7a58'; c.beginPath(); c.moveTo(ex - 28 * yon, ey - 32 - goz * 4); c.quadraticCurveTo(ex, ey - 44, ex + 28 * yon, ey - 34 + goz * 9); c.stroke();
          }
          c.fillStyle = '#3c2b5c'; c.beginPath(); c.ellipse(196, G - 96 - n * 0.4, 25, 17, 0, 0, TAU); c.fill(); c.fillStyle = '#23163a'; elips(c, 187, G - 92, 4.5, 6); elips(c, 205, G - 92, 4.5, 6);
          c.strokeStyle = '#2f2149'; c.lineWidth = 5; c.beginPath(); c.moveTo(150, G - 62); c.quadraticCurveTo(196, G - 50 + (goz > 0.5 ? -14 : n), 242, G - 62); c.stroke();
          c.restore();
          if (goz < 0.3) { c.fillStyle = '#ffe6d6'; for (let i = 0; i < 3; i++) { const u = (t * 0.32 + i / 3) % 1; c.globalAlpha = 0.6 * Math.sin(u * Math.PI); daire(c, 222 + u * 54 + Math.sin(u * 6) * 8, G - 104 - u * 92, 3 + u * 9); } c.globalAlpha = 1; }
          c.fillStyle = PALET.dev.yer; c.fillRect(0, G + 3, W, H);
          hale(c, W - 10, G - 20, 60, '#ffe2a0', 0.5 + 0.2 * Math.sin(t * 3));
          c.fillStyle = '#ffd98a'; for (let i = 0; i < 3; i++) { const u = (t * 1.2 + i * 0.33) % 1; c.globalAlpha = Math.sin(u * Math.PI); const ax = W - 34 + i * 10; c.beginPath(); c.moveTo(ax, G + 26); c.lineTo(ax + 8, G + 33); c.lineTo(ax, G + 40); c.fill(); } c.globalAlpha = 1;
          isikCiz(c, x, G, { yuru: tut && !itme, saskin: itme > 0 || goz > 0.8 }); cevredeki(c, x, G, Math.min(4, toplam));
          if (!basladi) parmak(c, W / 2, G + 58 > H - 60 ? H - 66 : G + 58, 'tut', kis(t - 0.5, 0, 1));
        },
      };
    },

    // 3. Dört ışığın var. Dokunduğun miniğe bir ışık gider, sen sönersin.
    isik() {
      const A = ayar('isik'), kapi = W - 44;
      const m = [{ x: 102, y: G }, { x: 158, y: G - 40 }, { x: 216, y: G }, { x: 276, y: G, diken: true }].map((q) => ({ ...q, al: 0 }));
      let x = 38, git = false, t = 0, ilk = false, guc = 1;
      const ver = () => m.filter((q) => q.al).length;
      return {
        guncelle(dt) {
          t += dt; for (const q of m) if (q.al) { const o = q.al; q.al += dt; if (o < 0.55 && q.al >= 0.55) { sac(q.x, q.y - 18, 14, q.diken ? ['#ffb3c0', '#ffe9a8'] : ['#fff3b0', '#ffc97a'], { hiz: 70, yukari: 50 }); titret(12); } }
          guc += (1 - ver() * 0.21 - guc) * Math.min(1, dt * 4);
          if (git) { x += 175 * dt; if (x >= kapi) return true; }
        },
        bas(px, py) {
          if (git) return; ilk = true;
          let en = null, eu = 34; for (const q of m) if (!q.al) { const u = Math.hypot(q.x - px, q.y - 18 - py); if (u < eu) { eu = u; en = q; } }
          if (en) { en.al = 0.001; return; }
          if (px > kapi - 40 && py > G - 110 && py < G + 60) git = true;
        },
        al: () => ({ v: m.map((q) => (q.al ? 1 : 0)), git }), ver(d) { d.v.forEach((v, i) => { m[i].al = v ? 9 : 0; }); git = d.git; ilk = true; guc = 1 - ver() * 0.21; },
        olc: () => ({ verilen: ver(), dikenli: m[3].al ? 1 : 0 }),
        ciz(c) {
          c.fillStyle = '#0a1028'; c.globalAlpha = 0.34 * (1 - guc); c.fillRect(0, 0, W, H); c.globalAlpha = 1;
          c.fillStyle = '#eef6ff'; for (let i = 0; i < 26; i++) { const u = (t * 0.07 * (1 + (i % 4) * 0.3) + i * 0.137) % 1; c.globalAlpha = 0.65; daire(c, (i * 53 + Math.sin(t + i) * 12 + W) % W, u * G, 1.2 + (i % 3) * 0.6); } c.globalAlpha = 1;
          c.fillStyle = '#4a3a4f'; c.beginPath(); c.moveTo(132, G + 5); c.lineTo(136, G - 38); c.lineTo(180, G - 38); c.lineTo(186, G + 5); c.fill(); c.fillStyle = '#b08e86'; elips(c, 158, G - 38, 22, 6); c.strokeStyle = '#7d615f'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(158, G - 38, 13, 3.4, 0, 0, TAU); c.stroke();
          c.fillStyle = '#e8f1fa'; c.globalAlpha = 0.85; elips(c, 60, G + 6, 60, 5); elips(c, 230, G + 7, 90, 5); c.globalAlpha = 1;
          kapiCiz(c, kapi, 0.3 + 0.3 * Math.sin(t * 2.5));
          for (const q of m) {
            const y = yum((q.al - 0.5) * 3), tit = y ? 0 : Math.sin(t * 38 + q.x) * 1.1, zip = y ? Math.abs(Math.sin(t * 5 + q.x)) * 6 : 0, X = q.x + tit, Y = q.y - zip;
            if (y) hale(c, X, Y - 16, 62, '#ffd98a', 0.8 * y);
            const ana = q.diken ? ['#4d4a68', '#d9647a'] : ['#6d84a6', '#ffb765'];
            if (q.diken) { c.fillStyle = y > 0.5 ? '#a83f5c' : '#34324c'; c.beginPath(); for (let i = 0; i <= 18; i++) { const a = Math.PI + i / 18 * Math.PI, r = i % 2 ? 29 - y * 5 : 19; c.lineTo(X + Math.cos(a) * r, Y - 13 + Math.sin(a) * r); } c.lineTo(X + 18, Y); c.lineTo(X - 18, Y); c.fill(); }
            c.fillStyle = y > 0.5 ? ana[1] : ana[0]; c.beginPath(); c.moveTo(X - 17, Y); c.bezierCurveTo(X - 20, Y - 40, X + 20, Y - 40, X + 17, Y); c.quadraticCurveTo(X, Y + 5, X - 17, Y); c.fill();
            if (!q.diken) { c.beginPath(); c.moveTo(X - 14, Y - 20); c.lineTo(X - 13, Y - 36); c.lineTo(X - 3, Y - 27); c.moveTo(X + 14, Y - 20); c.lineTo(X + 13, Y - 36); c.lineTo(X + 3, Y - 27); c.fill(); }
            c.fillStyle = '#1b1630'; c.strokeStyle = '#1b1630'; c.lineWidth = 2; c.lineCap = 'round';
            if (y > 0.5) { for (const s of [-6, 6]) { c.beginPath(); c.arc(X + s, Y - 13, 3.2, Math.PI, 0); c.stroke(); } c.beginPath(); c.arc(X, Y - 10, 4, 0.2, Math.PI - 0.2); c.stroke(); }
            else { elips(c, X - 6, Y - 14, 2.2, 2.6); elips(c, X + 6, Y - 14, 2.2, 2.6); c.beginPath(); if (q.diken) { c.moveTo(X - 11, Y - 21); c.lineTo(X - 3, Y - 18); c.moveTo(X + 11, Y - 21); c.lineTo(X + 3, Y - 18); } c.moveTo(X - 4, Y - 6); c.quadraticCurveTo(X, Y - 9, X + 4, Y - 6); c.stroke(); }
          }
          isikCiz(c, x, G, { guc, yuru: git, bak: 1 });
          for (const q of m) if (q.al && q.al < 0.55) { const u = yum(q.al / 0.55); boncuk(c, x + (q.x - x) * u, G - 26 + (q.y - 18 - G + 26) * u - Math.sin(u * Math.PI) * 60, 5); }
          cevredeki(c, x, G, 4 - ver());
          if (!ilk) parmak(c, m[0].x, m[0].y - 12, 'dokun', kis(t - 0.8, 0, 1)); else if ((ver() === 4 || t > A.enFazlaSaniye) && !git) parmak(c, kapi, G - 40, 'dokun');
        },
      };
    },

    // 4. Basılı tutunca balon şişer. Bırakınca uçar, fazla şişerse patlar.
    balon() {
      const A = ayar('balon'), patla = ara(...A.patlama);
      let y = 0, t = 0, tut = false, ucus = 0, patladi = false, son = 0;
      const renk = ['#ff8f6b', '#e85f5c', '#ffd27a'];
      return {
        guncelle(dt) {
          t += dt;
          if (ucus) { ucus += dt; return ucus > (patladi ? 2.3 : 2.9); }
          if (tut) { y = Math.min(100, y + A.saniyedeYuzde * dt); if (y >= patla) { patladi = true; ucus = 0.001; son = y; sac(W / 2, G - 190, 42, renk, { hiz: 240, g: 190, omur: 1.6, buyuk: 1.7 }); titret([30, 30, 60]); } else if (y >= 100) { ucus = 0.001; son = y; } }
        },
        bas() { if (!ucus) tut = true; }, birak() { if (tut && !ucus && y > 10) { ucus = 0.001; son = y; } tut = false; },
        al: () => ({ y: ucus ? son : y, u: ucus ? 1 : 0, p: patladi }), ver(d) { y = d.y; if (d.u) { ucus = 1; son = d.y; patladi = d.p; } }, kes() { tut = false; },   // bölünürse balon uçmaz, bekler
        olc: () => ({ sisme: Math.round(son || y), patladi: patladi ? 1 : 0 }),
        ciz(c) {
          const u = ucus && !patladi ? yum(ucus / 2.6) : 0, cik = u * (H * 0.35 + son / 100 * H * 0.75), r = 22 + y * 0.92, ger = kis((y - 50) / 50, 0, 1), sal = Math.sin(t * 42) * ger * ger * 3.2 * (tut ? 1 : 0.3) + Math.sin(t * 1.4) * 3, X = W / 2 + sal, Y = G - 82 - r - cik;
          c.fillStyle = '#f7f1d5'; for (let i = 0; i < 9; i++) { const sy = H * 0.62 - i * H * 0.066, yan = i % 2 ? 1 : -1, sx = W / 2 + yan * (112 + (i * 37) % 52), ulas = cik > (G - 160) - sy; hale(c, sx, sy, ulas ? 40 : 12, '#ffe58f', ulas ? 0.9 : 0.3); c.fillStyle = ulas ? '#fff3b0' : '#c9d9cf'; yildiz(c, sx, sy, ulas ? 9 : 5.5); }
          if (!patladi) {
            c.strokeStyle = '#f0d9b0'; c.lineWidth = 2; c.beginPath(); c.moveTo(X - r * 0.4, Y + r * 0.92); c.lineTo(W / 2 - 24, G - 40 - cik); c.moveTo(X + r * 0.4, Y + r * 0.92); c.lineTo(W / 2 + 24, G - 40 - cik); c.stroke();
            hale(c, X, Y + r * 0.6, r * 1.7, '#ffb765', 0.35);
            c.save(); c.beginPath(); c.moveTo(X, Y + r * 1.22); c.bezierCurveTo(X - r * 0.6, Y + r * 0.95, X - r * 1.04, Y + r * 0.5, X - r * 1.04, Y); c.bezierCurveTo(X - r * 1.04, Y - r * 1.36, X + r * 1.04, Y - r * 1.36, X + r * 1.04, Y); c.bezierCurveTo(X + r * 1.04, Y + r * 0.5, X + r * 0.6, Y + r * 0.95, X, Y + r * 1.22); c.clip();
            c.fillStyle = renk[1]; c.fillRect(X - r * 2, Y - r * 2, r * 4, r * 4);
            c.fillStyle = renk[2]; elips(c, X, Y, r * 0.72, r * 1.3); c.fillStyle = renk[0]; elips(c, X, Y, r * 0.34, r * 1.3);
            c.fillStyle = '#ffffff'; c.globalAlpha = 0.28; elips(c, X - r * 0.45, Y - r * 0.45, r * 0.2, r * 0.36); c.globalAlpha = 0.22; c.fillStyle = '#4a1030'; elips(c, X + r * 0.75, Y + r * 0.3, r * 0.5, r * 1.1); c.globalAlpha = 1;
            if (ger > 0.2) { c.strokeStyle = '#fff0dc'; c.lineWidth = 1 + ger * 1.4; c.globalAlpha = ger; for (const [a, b] of [[-0.6, -0.1], [0.5, -0.5], [0.1, 0.5]]) { c.beginPath(); c.moveTo(X + a * r, Y + b * r); c.lineTo(X + (a + 0.12) * r, Y + (b + 0.12) * r); c.lineTo(X + (a + 0.05) * r, Y + (b + 0.24) * r); c.lineTo(X + (a + 0.2) * r, Y + (b + 0.38) * r); c.stroke(); } c.globalAlpha = 1; }
            c.restore();
          }
          const kx = W / 2, ky = G - 6 - cik, zipla = patladi ? Math.sin(kis(ucus / 1.1, 0, 1) * Math.PI) * 66 : 0;
          isikCiz(c, kx, ky - 25 - zipla, { golge: false, saskin: patladi || ger > 0.75 });
          c.fillStyle = '#8c5a3c'; c.beginPath(); c.moveTo(kx - 27, ky - 32); c.lineTo(kx + 27, ky - 32); c.lineTo(kx + 21, ky + 6); c.quadraticCurveTo(kx, ky + 11, kx - 21, ky + 6); c.fill(); c.fillStyle = '#b57a50'; c.fillRect(kx - 29, ky - 36, 58, 8); c.strokeStyle = '#6d412c'; c.lineWidth = 2; c.beginPath(); for (let i = -1; i <= 1; i++) { c.moveTo(kx - 24, ky - 14 + i * 9); c.lineTo(kx + 24, ky - 14 + i * 9); } c.stroke();
          if (!ucus && !tut) parmak(c, W / 2, G + 58 > H - 60 ? H - 66 : G + 58, 'tut', kis(t - 0.5, 0, 1));
        },
      };
    },

    // 5. İlk dokunuş bakmak, aynı yere ikinci dokunuş gitmek.
    yol() {
      const yer = { magara: 66, patika: 196, kapi: 326 };
      let x = W / 2, t = 0, bak = null, git = null, gt = 0; const bakilan = new Set();
      return {
        guncelle(dt) { t += dt; if (git) { gt += dt; x += (yer[git] - x) * Math.min(1, dt * 4); return gt > 1.5; } },
        bas(px, py) { if (git || py < G - 190) return; const k = px < W / 3 ? 'magara' : px < W * 2 / 3 ? 'patika' : 'kapi'; if (bak === k) { git = k; titret(15); } else { bak = k; bakilan.add(k); titret(6); } },
        al: () => ({ b: [...bakilan], git }), ver(d) { d.b.forEach((k) => bakilan.add(k)); git = d.git; },
        olc: () => ({ secim: git, bakilan: bakilan.size }),
        ciz(c) {
          const v = (k) => (bak === k ? 1 : 0);
          // mağara
          let X = yer.magara; c.fillStyle = '#28434d'; c.beginPath(); c.moveTo(X - 74, G + 6); c.bezierCurveTo(X - 72, G - 90, X - 40, G - 142, X + 4, G - 138); c.bezierCurveTo(X + 46, G - 132, X + 58, G - 60, X + 62, G + 6); c.fill(); c.fillStyle = '#365762'; c.beginPath(); c.moveTo(X - 74, G + 6); c.bezierCurveTo(X - 72, G - 90, X - 40, G - 142, X + 4, G - 138); c.bezierCurveTo(X - 34, G - 112, X - 50, G - 60, X - 48, G + 6); c.fill();
          c.fillStyle = '#04090d'; c.beginPath(); c.moveTo(X - 34, G + 6); c.bezierCurveTo(X - 36, G - 70, X - 20, G - 96, X + 2, G - 96); c.bezierCurveTo(X + 28, G - 94, X + 38, G - 60, X + 38, G + 6); c.fill();
          hale(c, X + 2, G - 34, 14 + v('magara') * 16, '#ffe2a0', 0.9); c.fillStyle = '#ffedc2'; elips(c, X + 2, G - 32, 5 + v('magara') * 2, 8 + v('magara') * 3);
          for (const [a, b, f] of [[-18, -66, 0], [20, -56, 2], [-6, -78, 4]]) if ((t + f) % 5 > 0.4) { c.fillStyle = '#e8f27a'; c.globalAlpha = 0.35 + v('magara') * 0.65; elips(c, X + a - 3, G + b, 1.8, 2.4); elips(c, X + a + 4, G + b, 1.8, 2.4); } c.globalAlpha = 1;
          // ışıklı patika
          X = yer.patika; c.fillStyle = '#2f6f5c'; c.beginPath(); c.moveTo(X - 74, G + 6); c.bezierCurveTo(X - 40, G - 60, X - 30, G - 128, X + 6, G - 132); c.bezierCurveTo(X + 40, G - 128, X + 44, G - 50, X + 72, G + 6); c.fill();
          c.fillStyle = '#e9cf9a'; c.beginPath(); c.moveTo(X - 22, G + 6); c.bezierCurveTo(X + 46, G - 26, X - 44, G - 52, X + 4, G - 78); c.bezierCurveTo(X + 22, G - 92, X - 6, G - 108, X + 6, G - 130); c.bezierCurveTo(X + 8, G - 108, X + 40, G - 90, X + 20, G - 72); c.bezierCurveTo(X - 14, G - 46, X + 74, G - 26, X + 24, G + 6); c.fill();
          for (const [a, b, s] of [[-34, -16, 1], [38, -40, 0.85], [-22, -68, 0.7], [30, -92, 0.6], [-8, -118, 0.5]]) { hale(c, X + a, G + b - 18 * s, 26 * s * (1 + v('patika') * 0.7), '#ffd98a', 0.55 + v('patika') * 0.4); c.strokeStyle = '#173b35'; c.lineWidth = 2.6 * s; c.beginPath(); c.moveTo(X + a, G + b + 5); c.lineTo(X + a, G + b - 14 * s); c.stroke(); c.fillStyle = '#fff0c4'; daire(c, X + a, G + b - 18 * s, 5 * s); }
          // dönen kapı
          X = yer.kapi; hale(c, X, G - 60, 96, '#ff8f9c', 0.3 + v('kapi') * 0.5); c.fillStyle = '#1b2740'; c.beginPath(); c.ellipse(X, G - 60, 47, 68, 0, 0, TAU); c.fill(); c.save(); c.beginPath(); c.ellipse(X, G - 60, 38, 59, 0, 0, TAU); c.clip(); c.fillStyle = '#7c2f56'; c.fillRect(X - 60, G - 140, 120, 160);
          c.lineWidth = 9; c.lineCap = 'round'; ['#ff8f6b', '#ffd27a', '#e85f7c'].forEach((r, j) => { c.strokeStyle = r; c.beginPath(); for (let i = 0; i < 46; i++) { const a = i * 0.17 + j * TAU / 3 - t * (1.2 + v('kapi') * 2.6), q = i * 1.55; c.lineTo(X + Math.cos(a) * q, G - 60 + Math.sin(a) * q * 1.35); } c.stroke(); }); c.restore();
          c.fillStyle = '#fff0c4'; yildiz(c, X - 44, G - 122, 5 + Math.sin(t * 3) * 1.5); yildiz(c, X + 46, G - 104, 4 + Math.cos(t * 3) * 1.5);
          if (bak && !git) { X = yer[bak]; c.strokeStyle = '#fff6e2'; c.lineWidth = 3; c.setLineDash([9, 8]); c.lineDashOffset = -t * 22; c.beginPath(); c.arc(X, G + 32, 17, 0, TAU); c.stroke(); c.setLineDash([]); c.fillStyle = '#fff6e2'; c.beginPath(); c.moveTo(X - 7, G + 36); c.lineTo(X, G + 25); c.lineTo(X + 7, G + 36); c.fill(); }
          const u = git ? yum(gt / 1.3) : 0; isikCiz(c, x, G + 54 - u * 58, { boy: 1 - u * 0.45, yuru: !!git, bak: bak && yer[bak] < x - 4 ? -1 : 1 });
          if (!bak) { const k = Object.values(yer)[Math.floor(t / 1.3) % 3]; parmak(c, k, G - 40, 'dokun', kis(t - 0.6, 0, 1)); }
        },
      };
    },

    // Son: ay doğar, gölge kendini bulur.
    son() {
      const sonuc = sonucBul(), hepsi = Object.keys(KURALLAR.hayvanlar); let t = 0, acildi = false, haber = false;
      return {
        guncelle(dt) { t += dt; if (t > 3.3 && !acildi) { acildi = true; const r = ['#ffd27a', '#ff8f6b', '#bff5e0', '#fff6e2', '#e85f7c']; sac(W / 2, H * 0.36, 110, r, { hiz: 330, yukari: 150, g: 210, omur: 3.4, konfeti: true, buyuk: 1.4 }); titret([25, 50, 25, 50, 70]); } if (t > 5.4 && !haber) { haber = true; bitti(sonuc); } },
        bas() { if (acildi && !haber && t > 4) { haber = true; bitti(sonuc); } }, olc: () => null,
        ciz(c) {
          const r = W * 0.37, u = yum(t / 1.9), y = H * 1.05 + (H * 0.38 - H * 1.05) * u; hale(c, W / 2, y, r * 2.1, '#ffe9c4', 0.6); c.fillStyle = '#ffe9c4'; daire(c, W / 2, y, r); c.fillStyle = '#f3d3a0'; c.globalAlpha = 0.5; daire(c, W / 2 - 62, y - 50, 17); daire(c, W / 2 + 74, y + 28, 24); daire(c, W / 2 + 42, y - 88, 10); c.globalAlpha = 1;
          c.drawImage(arka('son', true), 0, 0, W, H);
          if (t > 1.4) {
            const k = yum((t - 1.4) / 0.9), ad = t < 3 ? hepsi[Math.floor(t * (t < 2.4 ? 9 : 4)) % 6] : sonuc.hayvan, boy = W * 0.66 * (0.35 + 0.65 * k) * (acildi ? 1 + 0.12 * Math.exp(-(t - 3.3) * 5) * Math.cos((t - 3.3) * 18) : 1);
            c.save(); c.beginPath(); c.arc(W / 2, y, r, 0, TAU); c.rect(0, 0, W, y); c.clip(); hayvanCiz(c, ad, W / 2, y + 16, boy, acildi ? {} : { golge: '#17323a' }); c.restore();
          }
          isikCiz(c, W / 2, G + 30, { saskin: t > 1.4 && t < 3.3 });
        },
      };
    },
  };

  function yildiz(c, x, y, r) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); }

  function sonucBul() { const oz = ozellikHesapla(olculer); return { ...hayvanSec(oz), ozellik: oz, olculer: JSON.parse(JSON.stringify(olculer)) }; }

  // ---------- akış ----------
  const SIRA = [...KURALLAR.sahneler.map((s) => s.id), 'son'];
  let zaman = 0, no = -1, sahne = null, perde = 1, kapan = false;
  let bosta = 0, elde = false, bekliyor = 0, sayac = 0;
  const goruntu = () => ({ no: kapan ? no + 1 : no, olculer: JSON.parse(JSON.stringify(olculer)), an: sahne && !kapan && sahne.al ? sahne.al() : null });
  function ac(i) { bosta = 0; elde = false; no = i; sahne = sahneler[SIRA[i]](); perde = 0; kapan = false; parca = []; kaydet(goruntu()); }

  return {
    get no() { return no; }, get id() { return SIRA[no]; }, olculer, sonucBul, PALET, isikCiz, arka,
    basla() { for (const k in olculer) delete olculer[k]; toplam = 0; ac(0); },
    git(i, m) { Object.assign(olculer, m); toplam = (olculer.bocek || {}).toplanan || 0; ac(i); },
    // Kaldığı yerden: sahnenin içindeki durum da geri gelir.
    surdur(d) { this.git(d.no, d.olculer); if (d.an && sahne.ver) { try { sahne.ver(d.an); } catch { ac(d.no); } } },
    goruntu, get sahne() { return sahne; }, get bekliyor() { return bekliyor > 0.5; },
    guncelle(dt) {
      zaman += dt; parcaIlerle(dt);
      if (!sahne) return;
      if (kapan) { perde -= dt * 2.2; if (perde <= 0) ac(no + 1); return; }
      perde = Math.min(1, perde + dt * 1.8);
      // Oyuncu elini çektiyse (biri konuştu, otobüs geldi) dünya bekler.
      bosta = elde ? 0 : bosta + dt; const uyu = bosta > (sahne.beklet || 1e9); if (uyu && bekliyor === 0 && sahne.dinlen) sahne.dinlen(); bekliyor = kis(bekliyor + (uyu ? dt * 2 : -dt * 5), 0, 1); if (uyu) return;
      if ((sayac += dt) > 1.5) { sayac = 0; kaydet(goruntu()); }
      if (sahne.guncelle(dt) && no < SIRA.length - 1) { const m = sahne.olc(); if (m) olculer[SIRA[no]] = m; kapan = true; }
    },
    ciz() {
      const id = no < 0 ? 'bocek' : SIRA[no];
      ctx.drawImage(arka(id), 0, 0, W, H);
      if (sahne) { sahne.ciz(ctx); parcaCiz(ctx); }
      else { isikCiz(ctx, W / 2, G - 2, { boy: 1.5 }); for (let i = 0; i < 9; i++) boncuk(ctx, 40 + (i * 83) % 320 + Math.sin(zaman + i) * 14, H * 0.32 + (i * 47) % 190 + Math.cos(zaman * 1.2 + i) * 12, 3.6, 0.6 + 0.4 * Math.sin(zaman * 3 + i)); }
      if (no >= 0 && no < 5) for (let i = 0; i < 5; i++) { ctx.globalAlpha = i <= no ? 1 : 0.35; ctx.fillStyle = '#fff6e2'; daire(ctx, W / 2 - 36 + i * 18, 30, i === no ? 5 : 3.5); ctx.globalAlpha = 1; }
      if (bekliyor > 0) { ctx.fillStyle = '#12091a'; ctx.globalAlpha = 0.3 * bekliyor; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = bekliyor; ctx.fillStyle = '#fff6e2'; for (let i = 0; i < 3; i++) daire(ctx, W / 2 - 18 + i * 18, H * 0.42 + Math.sin(zaman * 2 + i * 0.7) * 5, 5); ctx.globalAlpha = 1; }
      if (perde < 1) { const r = yum(perde) * Math.hypot(W, H) * 0.62; ctx.fillStyle = '#12091a'; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(W / 2, H * 0.55, r, 0, TAU, true); ctx.fill('evenodd'); }
    },
    bas(x, y) { bosta = 0; elde = true; if (sahne && !kapan && perde > 0.5) sahne.bas(x, y); },
    birak() { elde = false; if (sahne && sahne.birak) sahne.birak(); },
    // El isteyerek kalkmadı: ekran kapandı, bildirim geldi. Balon uçmaz.
    kes() { elde = false; if (sahne) { (sahne.kes || sahne.birak || (() => {})).call(sahne); kaydet(goruntu()); } },
  };
}

// Kartta yazan cümleler: o oyuncunun gerçekten yaptığı şeyler.
function olguYaz(id, m) {
  const sayi = ['Hiç', 'Bir', 'İki', 'Üç', 'Dört'];
  if (id === 'bocek') return m.toplanan ? `${m.toplanan} ateşböceği topladın` + (m.kurcalanan ? ', gizli şeylere de dokundun' : '') : 'Ateşböceklerine bakmadan geçtin';
  if (id === 'dev') return m.yakalanma ? (m.yakalanma === 1 ? 'Devi bir kez uyandırdın' : `Devi ${m.yakalanma} kez uyandırdın`) : 'Devi hiç uyandırmadın';
  if (id === 'isik') return m.verilen === 0 ? 'Işığını kendine sakladın' : m.verilen === 4 ? 'Bütün ışığını verdin' : `${sayi[m.verilen]} ışığını verdin`;
  if (id === 'balon') return m.patladi ? 'Balonu patlatana kadar şişirdin' : m.sisme > 70 ? 'Balonu sınıra kadar şişirdin' : m.sisme < 45 ? 'Balonu küçükken bıraktın' : 'Balonu tam ortasında bıraktın';
  return { magara: 'Karanlık mağaraya girdin', patika: 'Işıklı patikadan yürüdün', kapi: 'Dönen kapıdan geçtin' }[m.secim];
}

// Hangi sahneler bu hayvanı seçtirdi? En çok etkileyen başta.
function eleVeren(olculer, hayvan) {
  const yon = KURALLAR.hayvanlar[hayvan].yon;
  return KURALLAR.sahneler.map((s) => {
    const m = olculer[s.id]; let p = 0;
    const ekle = (etki, v) => { for (const o in etki) p += etki[o] * v * yon[o] / KURALLAR.olcek[o][1]; };
    for (const k in s.olculer) { const r = s.olculer[k]; ekle(r.etki, sikistir((m[k] - r.az) / (r.cok - r.az) * 2 - 1)); }
    if (s.secim) ekle(s.secim[m.secim].etki, 1);
    return { id: s.id, p, yazi: olguYaz(s.id, m) };
  }).sort((a, b) => b.p - a.p);
}

const KART_RENK = {
  vasak: ['#1f5a57', '#123b3e', '#0b2a2f'], samur: ['#2f7f93', '#1d5a70', '#113f53'], karga: ['#c9525a', '#8d3350', '#4d1f3d'],
  keci: ['#4f77a0', '#31507a', '#1e3558'], kaplumbaga: ['#d9704f', '#a34350', '#5c2743'], kirpi: ['#3f7a5c', '#285a48', '#173d35'],
};

// 1080 x 1350 kart.
function kartCiz(c, sonuc, yazi = 'sans-serif') {
  const W = 1080, H = 1350, [a, b, d] = KART_RENK[sonuc.hayvan], h = KURALLAR.hayvanlar[sonuc.hayvan];
  const daire = (x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { c.globalAlpha = 0.25 + (i % 4) * 0.12; daire((i * 397) % W, (i * 211) % 720, 1.6 + (i % 3)); } c.globalAlpha = 1;
  const hg = c.createRadialGradient(540, 420, 250, 540, 420, 560); hg.addColorStop(0, '#ffe9c466'); hg.addColorStop(1, '#ffe9c400'); c.fillStyle = hg; c.fillRect(0, 0, W, 1000);
  c.fillStyle = '#ffe9c4'; daire(540, 420, 330); c.fillStyle = '#f3d3a0'; c.globalAlpha = 0.45; daire(350, 300, 40); daire(750, 300, 26); daire(770, 560, 52); c.globalAlpha = 1;
  c.save(); c.beginPath(); c.rect(0, 0, W, 745); c.clip();
  hayvanCiz(c, sonuc.hayvan, 540, sonuc.hayvan === 'kaplumbaga' || sonuc.hayvan === 'kirpi' ? 440 : 480, 540); c.restore();
  c.fillStyle = d; c.beginPath(); c.moveTo(0, H); c.lineTo(0, 740); c.bezierCurveTo(260, 690, 420, 742, 560, 736); c.bezierCurveTo(760, 728, 860, 690, W, 730); c.lineTo(W, H); c.fill();
  c.textAlign = 'center'; c.fillStyle = '#fff6e2';
  c.font = `600 40px ${yazi}`; c.globalAlpha = 0.8; c.fillText('Gölgen', 540, 832); c.globalAlpha = 1;
  c.font = `800 128px ${yazi}`; c.fillText(h.ad, 540, 946);
  c.font = `500 44px ${yazi}`; c.fillStyle = '#ffd9a0'; c.fillText(h.soz, 540, 1016);
  c.font = `500 38px ${yazi}`; c.fillStyle = '#fff6e2';
  eleVeren(sonuc.olculer, sonuc.hayvan).slice(0, 3).forEach((o, i) => { const y = 1100 + i * 56, w = c.measureText(o.yazi).width; c.fillText(o.yazi, 552, y); c.fillStyle = '#ffd98a'; daire(552 - w / 2 - 26, y - 13, 7); c.fillStyle = '#fff6e2'; });
  c.font = `600 34px ${yazi}`; c.globalAlpha = 0.75; c.fillText('Seninki kim?', 540, 1298); c.globalAlpha = 1;
}

Object.assign(globalThis, { oyunKur, olguYaz, eleVeren, kartCiz });
