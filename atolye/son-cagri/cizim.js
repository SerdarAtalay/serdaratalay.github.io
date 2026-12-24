// SON ÇAĞRI: figürler, yoldaşlar ve mahalle. Hepsi elle yazılmış düz şekiller, resim dosyası yok.
const TAU = Math.PI * 2;
const kis = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const yum = (x) => { x = kis(x); return x * x * (3 - 2 * x); };
const SERIT_RENK = { sol: ['#ff9a72', '#e2605a', '#ffd0b0'], orta: ['#ffd98a', '#eda94c', '#fff0c4'], sag: ['#86d6c4', '#3d9a96', '#cdf3e6'], yildiz: ['#fff6d0', '#b9c8ff', '#ffffff'] };

const daire = (c, x, y, r) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fill(); };
const elips = (c, x, y, a, b, d = 0) => { c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), d, 0, TAU); c.fill(); };
const kutu = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const cizgi = (c, renk, kalin, ...n) => { c.strokeStyle = renk; c.lineWidth = kalin; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(n[0], n[1]); for (let i = 2; i < n.length; i += 2) c.lineTo(n[i], n[i + 1]); c.stroke(); };
const hex = (a) => Math.round(kis(a) * 255).toString(16).padStart(2, '0');
function hale(c, x, y, r, renk, guc = 1) {
  if (guc <= 0 || r <= 0) return;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, renk + hex(guc * 0.78)); g.addColorStop(0.35, renk + hex(guc * 0.33)); g.addColorStop(0.7, renk + hex(guc * 0.07)); g.addColorStop(1, renk + '00');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
}

// İnsan silueti. (x, y) ayak ucu, boy piksel. poz: dur, kos, vur, sevin, sek.
function insan(c, x, y, boy, o = {}) {
  const { ten = '#2a1029', forma = ten, sort = ten, poz = 'dur', t = 0, yon = 1, sac = 0, atki } = o, s = Math.sin(t * 9), k = Math.cos(t * 9);
  // eklemler: [kalça, diz, ayak] ve [omuz, dirsek, el]; 100 birimlik boy
  let bacak = [[-6, -46, -7, -24, -8, 0], [6, -46, 7, -24, 8, 0]], kol = [[-11, -72, -16, -58, -14, -45], [11, -72, 16, -58, 14, -45]], egim = 0, yuk = 0;
  if (poz === 'kos') { egim = 5; yuk = Math.abs(k) * 4; bacak = [[-4, -46, 6 + s * 12, -28, -4 + s * 20, -4 - Math.max(0, -s) * 12], [4, -46, 4 - s * 12, -28, -4 - s * 20, -4 - Math.max(0, s) * 12]]; kol = [[-8, -72, -14 - s * 10, -60, -4 - s * 20, -52], [8, -72, 12 + s * 10, -60, 14 + s * 18, -56]]; }
  if (poz === 'vur') { egim = -6; bacak = [[-5, -46, -9, -24, -6, 0], [5, -46, 18, -34, 33, -20]]; kol = [[-10, -72, -25, -68, -35, -56], [10, -72, 20, -62, 13, -50]]; }
  if (poz === 'sevin') { yuk = Math.abs(s) * 12; kol = [[-11, -72, -21, -86, -16, -103], [11, -72, 21, -86, 16, -103]]; bacak = [[-6, -46, -11, -26, -7, -6 + yuk * 0.5], [6, -46, 11, -26, 7, -6 + yuk * 0.5]]; }
  if (poz === 'sek') { const d = Math.max(0, s); bacak = [[-6, -46, -7, -24, -8, 0], [6, -46, 13, -34 - d * 6, 15, -15 - d * 13]]; kol = [[-11, -72, -22, -64, -25, -54 - d * 5], [11, -72, 22, -64, 25, -54 - d * 5]]; }
  c.save(); c.translate(x, y - yuk * boy / 100); c.scale(boy / 100 * yon, boy / 100); c.rotate(egim * Math.PI / 180);
  cizgi(c, ten, 8, ...kol[0]); for (const b of bacak) { cizgi(c, ten, 9.5, ...b); cizgi(c, ten, 7.5, b[4], b[5] - 2, b[4] + 6, b[5] - 2); }
  c.fillStyle = sort; c.beginPath(); c.moveTo(-12, -52); c.lineTo(12, -52); c.lineTo(14, -34); c.lineTo(2, -34); c.lineTo(0, -40); c.lineTo(-2, -34); c.lineTo(-14, -34); c.fill();
  c.fillStyle = forma; c.beginPath(); c.moveTo(-13, -76); c.quadraticCurveTo(0, -83, 13, -76); c.quadraticCurveTo(14, -62, 12, -46); c.lineTo(-12, -46); c.quadraticCurveTo(-14, -62, -13, -76); c.fill();
  cizgi(c, forma, 9.5, kol[1][0], kol[1][1], (kol[1][0] + kol[1][2]) / 2, (kol[1][1] + kol[1][3]) / 2); cizgi(c, ten, 7.5, ...kol[1]); cizgi(c, forma, 9.5, kol[1][0], kol[1][1], (kol[1][0] + kol[1][2]) / 2, (kol[1][1] + kol[1][3]) / 2);
  c.fillStyle = ten; c.fillRect(-4, -84, 8, 9); elips(c, 0, -92, 10.5, 11.5);
  if (sac === 0) { c.beginPath(); c.moveTo(-11, -90); c.quadraticCurveTo(-15, -108, 0, -107); c.quadraticCurveTo(15, -110, 11, -92); c.fill(); }
  if (sac === 1) { elips(c, -10, -100, 6, 6); elips(c, 0, -103, 9, 6); elips(c, 9, -99, 6, 6); }
  if (sac === 2) { elips(c, 0, -101, 11, 6); elips(c, -12, -88, 4.5, 11, 0.3); }
  if (sac === 3) { c.fillStyle = o.sapka || '#ff9d7a'; c.beginPath(); c.moveTo(-12, -95); c.quadraticCurveTo(-11, -110, 1, -109); c.quadraticCurveTo(12, -108, 12, -96); c.lineTo(21, -94); c.quadraticCurveTo(20, -90, 12, -91); c.closePath(); c.fill(); }
  if (atki) { const r = Math.sin(t * 3) * 4; c.strokeStyle = atki; c.lineWidth = 6; c.beginPath(); c.moveTo(-8, -79); c.quadraticCurveTo(0, -74, 8, -79); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(-7, -78); c.quadraticCurveTo(-18, -74 + r, -28, -80 - r); c.stroke(); }
  c.restore();
}

// Top bir ışıktır.
function topCiz(c, x, y, r, donus = 0, guc = 1) {
  hale(c, x, y, r * (4.5 + guc * 2.2), '#ffe2a0', 0.55 + guc * 0.35);
  c.fillStyle = '#fff6dc'; daire(c, x, y, r);
  c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.translate(x, y); c.rotate(donus); c.fillStyle = '#c98a52';
  const bes = (a, b, q) => { c.beginPath(); for (let i = 0; i < 5; i++) { const g = i / 5 * TAU; c.lineTo(a + Math.cos(g) * q, b + Math.sin(g) * q); } c.fill(); };
  bes(0, 0, r * 0.34); for (let i = 0; i < 5; i++) { const g = (i + 0.5) / 5 * TAU; bes(Math.cos(g) * r * 0.95, Math.sin(g) * r * 0.95, r * 0.32); }
  c.restore();
}

const kar2 = (a, b, u) => a + (b - a) * u;
// ---------- kaleciler: (x, y) yer çizgisi, b kalenin yarı eni, e uzanma payı ----------
function kaleciCiz(c, id, x, y, b, e, t, o = {}) {
  const { yat = 0, yon = 1, tuttu = 0 } = o;
  if (id === 'kova') {                       // ters kovalı süpürge korkuluk
    const w = b * 0.2, s = Math.sin(t * 1.3) * 0.02 + tuttu * Math.sin(t * 30) * 0.06;
    c.save(); c.translate(x, y); c.rotate(s);
    cizgi(c, '#4a1c33', b * 0.05, -b * e, -b * 0.42, b * e, -b * 0.46); cizgi(c, '#4a1c33', b * 0.055, 0, 0, 0, -b * 0.7);
    c.fillStyle = '#7b3a52'; c.beginPath(); c.moveTo(-w * 1.3, 0); c.lineTo(-w * 1.05, -b * 0.36); c.lineTo(w * 1.05, -b * 0.36); c.lineTo(w * 1.3, 0); c.fill();
    c.fillStyle = '#a8566a'; c.beginPath(); c.moveTo(-w * 1.3, 0); c.lineTo(-w * 1.05, -b * 0.36); c.lineTo(-w * 0.3, -b * 0.36); c.lineTo(-w * 0.4, 0); c.fill();
    c.fillStyle = '#ffb27a'; for (const q of [-1, 1]) { c.save(); c.translate(q * b * e, -b * 0.44); elips(c, 0, 0, b * 0.07, b * 0.09); elips(c, -q * b * 0.045, -b * 0.06, b * 0.025, b * 0.05, -q * 0.5); c.restore(); }
    c.fillStyle = '#ffd39c'; c.beginPath(); c.moveTo(-w * 0.95, -b * 0.6); c.lineTo(-w * 0.7, -b * 0.92); c.lineTo(w * 0.7, -b * 0.92); c.lineTo(w * 0.95, -b * 0.6); c.fill();
    c.fillStyle = '#4a1c33'; daire(c, -w * 0.33, -b * 0.75, b * 0.024); daire(c, w * 0.33, -b * 0.75, b * 0.024); c.strokeStyle = '#4a1c33'; c.lineWidth = b * 0.022; c.beginPath(); c.arc(0, -b * 0.72, b * 0.06, 0.4, Math.PI - 0.4); c.stroke();
    c.restore(); return;
  }
  if (id === 'bayrak') {                     // kulüp bayrağı: iki ipten sarkar, rüzgârda sallanır
    const { mer = 0, ac = 1 } = o, w = b * e * 0.74, u = -b * 0.95, a = -b * 0.12 - (1 - ac) * b * 0.5, eg = -mer / b * 0.35;
    cizgi(c, '#0a2029', 2, x + mer - w * 0.9, y + u - b * 0.12, x - w, y + u + b * 0.08); cizgi(c, '#0a2029', 2, x + mer + w * 0.9, y + u - b * 0.12, x + w, y + u + b * 0.08);
    c.save(); c.translate(x, y); const n = 12, dal = (v, q) => Math.sin(t * 5 + v * 5 + q * 2) * b * 0.022 * (0.4 + q) + eg * q * b * 0.2, kenar = (q) => { const l = []; for (let i = 0; i <= n; i++) { const v = i / n * 2 - 1; l.push([v * w + dal(v, q) * 0.7, kar2(u + b * 0.08, a, q) + dal(v, q)]); } return l; };
    const bant = (q0, q1, renk) => { const l0 = kenar(q0), l1 = kenar(q1).reverse(); c.fillStyle = renk; c.beginPath(); for (const [i, j] of [...l0, ...l1]) c.lineTo(i, j); c.fill(); };
    ['#c94f5a', '#f4ead2', '#c94f5a', '#f4ead2'].forEach((r, i) => bant(i / 4, (i + 1) / 4 + (i < 3 ? 0.01 : 0), tuttu && i % 2 ? '#fffbe6' : r));
    const m = dal(0, 0.5), my = kar2(u, a, 0.52) + m; c.fillStyle = '#24404a'; daire(c, m * 0.7, my, b * 0.17); c.fillStyle = '#f4ead2'; daire(c, m * 0.7, my, b * 0.13); c.fillStyle = '#24404a'; for (const q of [-1, 1]) elips(c, m * 0.7 + q * b * 0.05, my - b * 0.02, b * 0.016, b * (t % 3.7 < 0.14 ? 0.005 : 0.026)); c.strokeStyle = '#24404a'; c.lineWidth = b * 0.02; c.lineCap = 'round'; c.beginPath(); c.arc(m * 0.7, my + b * 0.02, b * 0.05, 0.35, Math.PI - 0.35); c.stroke();
    c.restore(); return;
  }
  if (id === 'aski') {                       // tekerlekli forma askısı: kimse itmiyor, kendi gidiyor
    const u = b / 100, k = e * 100, v = o.kos || 0, g = '#120c22', sal = Math.max(-0.4, Math.min(0.4, -v * 0.16)) + Math.sin(t * 1.7) * 0.025 + tuttu * Math.sin(t * 24) * 0.05;
    c.save(); c.translate(x, y); c.scale(u, u); cizgi(c, '#8b7bb0', 4, -k + 3, -8, -k + 3, -100, k - 3, -100, k - 3, -8); cizgi(c, '#8b7bb0', 4, -k - 4, -8, k + 4, -8); for (const q of [-1, 1]) for (const w of [-7, 7]) { c.save(); c.translate(q * (k - 3) + w, -3); c.rotate(t * v * 6); c.fillStyle = g; daire(c, 0, 0, 5); c.fillStyle = '#8b7bb0'; c.fillRect(-1, -4, 2, 8); c.restore(); }
    [['#3d9a96', -0.62], ['#c94f5a', 0.62], ['#ffd98a', 0]].forEach(([renk, q], i) => { c.save(); c.translate(q * k, -99); c.rotate(sal * (1 + i * 0.15)); cizgi(c, '#d8cdee', 2, 0, 0, 0, 8); cizgi(c, '#d8cdee', 2, -12, 15, 0, 8, 12, 15); c.fillStyle = renk; c.beginPath(); c.moveTo(-9, 12); c.lineTo(-25, 20); c.lineTo(-21, 38); c.lineTo(-14, 35); c.lineTo(-15, 72); c.lineTo(15, 72); c.lineTo(14, 35); c.lineTo(21, 38); c.lineTo(25, 20); c.lineTo(9, 12); c.quadraticCurveTo(0, 19, -9, 12); c.fill();
      if (i === 2) { c.fillStyle = g; const kp = t % 3.8 < 0.14 ? 0.2 : 1; elips(c, -5.5, 38, 2.1, 3.1 * kp); elips(c, 5.5, 38, 2.1, 3.1 * kp); c.strokeStyle = g; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.arc(0, 43, 6, 0.3, Math.PI - 0.3); c.stroke(); } else { c.fillStyle = '#fff0cd'; c.fillRect(-2.5, 32, 5, 22); } c.restore(); });
    c.restore(); return;
  }
  if (id === 'golge') {                      // kendi gölgen: aynı boy, aynı atkı, son vurduğun yerde
    const u = b / 100, k = e * 100, d = (i) => Math.sin(t * 2.2 + i) * 1.6; c.save(); c.translate(x, y); c.rotate(yon * yat * 0.8); c.translate(0, -yat * b * 0.1); hale(c, 0, -b * 0.5, b * 0.9, '#8f6fe0', 0.42); c.scale(u, u); const g = '#0d0819';
    cizgi(c, g, 11, -7, -46, -11 + d(1), -22, -11, 1); cizgi(c, g, 11, 7, -46, 11 + d(2), -22, 11, 1); cizgi(c, g, 9.5, -11, -74, -k * 0.6, -66 + d(3), -k * 0.95, -60 + d(4)); const sl = o.sel || 0, sx = k * 0.95 * (1 - sl * 0.35), sy = -60 - sl * 62 + d(6) + sl * Math.sin(t * 9) * 5; cizgi(c, g, 9.5, 11, -74, k * 0.6 + sl * 6, -66 - sl * 22 + d(5), sx, sy); c.fillStyle = g; elips(c, -k * 0.95, -60 + d(4), 7.5, 7.5); elips(c, sx, sy, 7.5, 7.5);
    c.beginPath(); c.moveTo(-14, -78); c.quadraticCurveTo(0, -86, 14, -78); c.lineTo(12, -42); c.lineTo(-12, -42); c.fill(); elips(c, 0, -95, 12, 13); c.beginPath(); c.moveTo(-12, -93); c.quadraticCurveTo(-17, -113, 0, -111); c.quadraticCurveTo(17, -114, 12, -94); c.fill();
    c.strokeStyle = '#a487f0'; c.globalAlpha = 0.5; c.lineWidth = 1.4; c.beginPath(); c.arc(0, -95, 13.5, -2.6, -0.5); c.stroke(); c.globalAlpha = 1; const w = Math.sin(t * 3) * 5; c.strokeStyle = '#6b3358'; c.lineCap = 'round'; c.lineWidth = 7; c.beginPath(); c.moveTo(-9, -81); c.quadraticCurveTo(0, -76, 9, -81); c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(-8, -80); c.quadraticCurveTo(-20, -77 + w, -32, -84 - w); c.stroke();
    c.restore(); return;
  }
  if (id === 'dev') {                        // ışığın önünde kocaman bir karaltı; ışık değişince küçücük bir çocuk
    const u = b / 100, k = e * 100, q0 = o.kucul || 0, z = 1 - q0, n = Math.sin(t * 1.3) * 2; c.save(); c.translate(x, y); c.rotate(yon * yat * 0.22); c.scale(u, u);
    if (z > 0.02) { c.save(); c.translate(0, -4); c.scale(0.24 + z * 0.76, 0.24 + z * 0.76); c.globalAlpha = Math.min(1, z * 1.6) * 0.95; hale(c, 0, -90, 170, '#1a1030', 0.8); const g = '#0a0614'; c.fillStyle = g; c.beginPath(); c.moveTo(-26, 4); c.lineTo(-22, -40); c.bezierCurveTo(-44, -70, -42, -118 - n, -20, -128 - n); c.lineTo(20, -128 - n); c.bezierCurveTo(42, -118 - n, 44, -70, 22, -40); c.lineTo(26, 4); c.lineTo(7, 4); c.lineTo(0, -30); c.lineTo(-7, 4); c.fill(); c.strokeStyle = '#8f7fb8'; c.lineWidth = 2; c.stroke();
      c.strokeStyle = g; c.lineCap = c.lineJoin = 'round'; c.lineWidth = 19; for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 24, -112 - n); c.quadraticCurveTo(q * (k + 10), -112 - n, q * k * 0.95, -58 - n); c.stroke(); for (let i = -1; i <= 1; i++) cizgi(c, g, 6.5, q * k * 0.95, -54 - n, q * k * 0.95 + i * 8 + q * 2, -34 - n); c.lineWidth = 19; }
      elips(c, 0, -146 - n, 25, 25); c.beginPath(); c.moveTo(-26, -152 - n); c.quadraticCurveTo(-26, -178 - n, 2, -177 - n); c.quadraticCurveTo(27, -176 - n, 26, -152 - n); c.lineTo(47, -149 - n); c.quadraticCurveTo(45, -141 - n, 26, -143 - n); c.fill(); c.strokeStyle = '#8f7fb8'; c.lineWidth = 2; c.beginPath(); c.arc(0, -150 - n, 26.5, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); const kp = t % 4 < 0.16 ? 0.1 : 1; for (const q of [-1, 1]) { hale(c, q * 9, -146 - n, 13, '#fff3c8', 0.8 * kp); c.fillStyle = '#fff3c8'; elips(c, q * 9, -146 - n, 3.6, 4.6 * kp); } c.restore(); }
    insan(c, 0, 1, 46, { ten: q0 > 0.3 ? '#5a3a4a' : '#0a0614', forma: q0 > 0.3 ? '#ffd98a' : '#0a0614', sac: 3, sapka: q0 > 0.3 ? '#e2605a' : '#0a0614', poz: q0 > 0.6 ? 'sevin' : 'dur', t: t * 0.6 });
    c.restore(); return;
  }
  if (id === 'abla') {                       // antrenmandan çıkmış, kulaklıklı: ilk gördüğü yöne atlar
    const u = b / 100, k = e * 100, z = Math.sin(t * 3.4) * 2, bas = Math.sin(t * 6.8) * 2.4, g = '#0f2530', f = '#e6a23c', te = '#d99e74';
    c.save(); c.translate(x, y); c.rotate(yon * yat * 1.05); c.translate(0, -yat * b * 0.16); c.scale(u, u);
    cizgi(c, g, 9, -8, -46, -15, -24, -12, 0); cizgi(c, g, 9, 8, -46, 15, -24, 12, 0); cizgi(c, '#f4ead2', 2, -11, -42, -17, -24, -15, -4); cizgi(c, '#f4ead2', 2, 11, -42, 17, -24, 15, -4); cizgi(c, '#e2605a', 8, -13, -1, -19, -1); cizgi(c, '#e2605a', 8, 13, -1, 19, -1);
    cizgi(c, f, 10, -11, -77 + z, -k * 0.62, -68 + z); cizgi(c, f, 10, 11, -77 + z, k * 0.62, -68 + z); cizgi(c, f, 8.5, -k * 0.6, -68 + z, -k * 0.88, -76 + z); cizgi(c, f, 8.5, k * 0.6, -68 + z, k * 0.88, -76 + z);
    c.fillStyle = '#f4ead2'; for (const q of [-1, 1]) { elips(c, q * k * 0.95, -79 + z, 8, 9.5); elips(c, q * k * 0.95 - q * 6, -73 + z, 3, 5.5, q * 0.6); }
    c.fillStyle = f; c.beginPath(); c.moveTo(-14, -82 + z); c.quadraticCurveTo(0, -90 + z, 14, -82 + z); c.lineTo(12, -44); c.lineTo(-12, -44); c.fill(); cizgi(c, '#f4ead2', 2.4, 0, -84 + z, 0, -46);
    const sk = Math.sin(t * 3.4 + 1) * 7 - yon * yat * 20; c.fillStyle = g; c.beginPath(); c.moveTo(6, -110 + bas); c.bezierCurveTo(28, -112 + bas, 30 + sk, -92 + bas, 23 + sk, -74 + bas); c.bezierCurveTo(17 + sk, -84 + bas, 16, -94 + bas, 5, -99 + bas); c.fill();
    c.fillStyle = te; elips(c, 0, -98 + bas, 12, 13); c.fillStyle = g; c.beginPath(); c.moveTo(-13, -97 + bas); c.quadraticCurveTo(-15, -114 + bas, 0, -113 + bas); c.quadraticCurveTo(15, -114 + bas, 13, -97 + bas); c.quadraticCurveTo(7, -106 + bas, -3, -105 + bas); c.quadraticCurveTo(-9, -104 + bas, -13, -97 + bas); c.fill();
    c.strokeStyle = '#86d6c4'; c.lineWidth = 3.4; c.beginPath(); c.arc(0, -99 + bas, 15, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); c.fillStyle = '#86d6c4'; for (const q of [-1, 1]) { kutu(c, q * 14 - 3.5, -102 + bas, 7, 12, 3.5); c.fill(); }
    c.fillStyle = g; const kp = t % 3.9 < 0.13 ? 0.15 : 1; elips(c, -4.6, -96 + bas, 1.8, 2.6 * kp); elips(c, 4.6, -96 + bas, 1.8, 2.6 * kp); c.strokeStyle = g; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-3, -90 + bas); c.quadraticCurveTo(1, -88 + bas, 4.5, -91 + bas); c.stroke();
    if (!yat && !tuttu) { const n = (t * 0.6) % 1; c.globalAlpha = Math.sin(n * Math.PI) * 0.8; c.fillStyle = '#86d6c4'; const nx = 24 + n * 9, ny = -112 - n * 20; elips(c, nx, ny, 3.2, 2.5, -0.3); cizgi(c, '#86d6c4', 1.8, nx + 3, ny - 1, nx + 3, ny - 12, nx + 8, ny - 9); c.globalAlpha = 1; }
    c.restore(); return;
  }
  if (id === 'bekci') {                      // gece bekçisi: fener, kasket, bıyık
    const u = b / 100, k = e * 100, n = Math.sin(t * 1.5) * 1.4, g = '#0a1a24', a = '#2b4a5c', te = '#e3b48b', { selam = 0 } = o;
    c.save(); c.translate(x, y); c.rotate(yon * yat * 0.5); c.translate(0, -yat * b * 0.1); c.scale(u, u);
    c.fillStyle = g; kutu(c, -21, -24, 17, 25, 6); c.fill(); kutu(c, 4, -24, 17, 25, 6); c.fill();
    cizgi(c, a, 15, -22, -78 - n, -k * 0.9, -58 - n); if (selam > 0.5) cizgi(c, a, 14, 22, -80 - n, 38, -96 - n, 22, -110 - n); else cizgi(c, a, 15, 22, -78 - n, k * 0.9, -58 - n);
    c.fillStyle = a; c.beginPath(); c.moveTo(-28, -16); c.bezierCurveTo(-33, -56, -31, -92 - n, -14, -93 - n); c.lineTo(14, -93 - n); c.bezierCurveTo(31, -92 - n, 33, -56, 28, -16); c.quadraticCurveTo(0, -9, -28, -16); c.fill(); cizgi(c, g, 1.8, 0, -88 - n, 0, -18); c.fillStyle = '#ffd98a'; for (let i = 0; i < 4; i++) daire(c, 5, -78 + i * 16 - n, 2.2); cizgi(c, g, 4, -29, -38, 29, -38); c.fillStyle = '#ffd98a'; for (const [i, j] of [[-17, -31], [-14, -28], [-20, -27]]) daire(c, i, j, 2.6);
    c.fillStyle = te; elips(c, -k * 0.95, -54 - n, 9.5, 10.5); if (selam > 0.5) elips(c, 18, -111 - n, 8, 7); else elips(c, k * 0.95, -54 - n, 9.5, 10.5);
    if (selam < 0.5) { c.save(); c.translate(k * 0.95, -54 - n); c.rotate(0.9); c.fillStyle = g; kutu(c, -4, -7, 24, 10, 3); c.fill(); c.fillStyle = '#fff6d0'; kutu(c, 19, -9, 6, 14, 2); c.fill(); c.restore(); hale(c, k * 0.95 + 16, -36 - n, 34, '#fff3b0', o.tutuyor || tuttu ? 0.95 : 0.5); }
    c.fillStyle = te; elips(c, 0, -103 - n, 15.5, 16); c.fillStyle = '#e9e2d4'; elips(c, -13, -101 - n, 3.4, 7); elips(c, 13, -101 - n, 3.4, 7);
    c.fillStyle = g; c.beginPath(); c.moveTo(-17, -109 - n); c.quadraticCurveTo(-21, -126 - n, 0, -126 - n); c.quadraticCurveTo(21, -126 - n, 17, -109 - n); c.fill(); c.fillStyle = '#16303f'; c.beginPath(); c.moveTo(-18, -110 - n); c.quadraticCurveTo(0, -102 - n, 18, -110 - n); c.quadraticCurveTo(0, -115 - n, -18, -110 - n); c.fill(); c.fillStyle = '#ffd98a'; daire(c, 0, -118 - n, 2.8);
    c.fillStyle = g; const kp = selam > 0.5 ? 0.25 : t % 4.3 < 0.14 ? 0.15 : 1; elips(c, -5.5, -101 - n, 2, 2.7 * kp); elips(c, 5.5, -101 - n, 2, 2.7 * kp); c.fillStyle = '#c98a62'; elips(c, 0, -97 - n, 3.6, 3); c.fillStyle = '#e9e2d4'; for (const q of [-1, 1]) { c.beginPath(); c.moveTo(0, -95 - n); c.quadraticCurveTo(q * 8, -97 - n, q * 13, -90 - n); c.quadraticCurveTo(q * 6, -88 - n, 0, -91 - n); c.fill(); }
    c.restore(); return;
  }
  const dev = id === 'duvar';
  c.save(); c.translate(x, y); c.rotate(yon * yat * (dev ? 0.35 : 0.95)); c.translate(0, -yat * b * 0.12);
  const u = b / 100;
  if (!dev) {                                // şapkalı küçük kaleci
    c.scale(u, u); const z = Math.sin(t * 5) * 2.5, k = e * 100;
    const g = '#24142f', f = '#c94f6d';
    cizgi(c, g, 9, -9, -34, -17, -17, -13, 0); cizgi(c, g, 9, 9, -34, 17, -17, 13, 0);
    cizgi(c, f, 10, -11, -58 + z, -k * 0.6, -52 + z); cizgi(c, f, 10, 11, -58 + z, k * 0.6, -52 + z);
    cizgi(c, g, 8, -k * 0.55, -52 + z, -k * 0.86, -56 + z); cizgi(c, g, 8, k * 0.55, -52 + z, k * 0.86, -56 + z);
    c.fillStyle = f; kutu(c, -13, -64 + z, 26, 33, 9); c.fill(); c.fillStyle = g; kutu(c, -14, -38 + z, 28, 12, 4); c.fill();
    c.fillStyle = '#ffd39c'; for (const q of [-1, 1]) { elips(c, q * k * 0.93, -57 + z, 8, 9); elips(c, q * k * 0.93 - q * 7, -62 + z, 3, 6, -q * 0.6); }
    c.fillStyle = '#f0c194'; elips(c, 0, -76 + z, 12, 12.5); c.fillStyle = '#ff9a72'; c.beginPath(); c.moveTo(-13, -79 + z); c.quadraticCurveTo(-12, -94 + z, 0, -93 + z); c.quadraticCurveTo(12, -94 + z, 13, -79 + z); c.quadraticCurveTo(0, -74 + z, -13, -79 + z); c.fill();
    c.fillStyle = g; elips(c, -4.5, -73 + z, 1.8, 2.6); elips(c, 4.5, -73 + z, 1.8, 2.6); c.strokeStyle = g; c.lineWidth = 1.8; c.beginPath(); c.arc(0, -70 + z, 3.6, 0.3, Math.PI - 0.3); c.stroke();
  } else {                                   // Duvar: kocaman, omuzları tuğla gibi, yumuşak
    c.scale(u, u); const n = Math.sin(t * 1.6) * 1.6, k = e * 100, g = '#1b1636', a = '#2f2750';
    c.fillStyle = g; kutu(c, -27, -22, 22, 23, 7); c.fill(); kutu(c, 5, -22, 22, 23, 7); c.fill();
    c.strokeStyle = a; c.lineCap = 'round'; c.lineWidth = 21; for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 25, -78 - n); c.quadraticCurveTo(q * k * 0.95, -80 - n, q * k * 0.95, -52 - n); c.stroke(); }
    c.fillStyle = a; c.beginPath(); c.moveTo(-35, -16); c.bezierCurveTo(-41, -60, -41, -98 - n, -16, -100 - n); c.lineTo(16, -100 - n); c.bezierCurveTo(41, -98 - n, 41, -60, 35, -16); c.quadraticCurveTo(0, -8, -35, -16); c.fill();
    c.save(); c.clip(); c.strokeStyle = '#463a72'; c.lineWidth = 2.2; for (let i = 0; i < 6; i++) { const yy = -20 - i * 14 - n; c.beginPath(); c.moveTo(-42, yy); c.lineTo(42, yy); c.stroke(); for (let j = -2; j <= 2; j++) { const xx = j * 20 + (i % 2) * 10; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx, yy - 14); c.stroke(); } } c.restore();
    c.fillStyle = '#e9c39a'; for (const q of [-1, 1]) { elips(c, q * k * 0.95, -45 - n, 13, 14); elips(c, q * k * 0.95 - q * 11, -51 - n, 4.5, 8, -q * 0.7); }
    c.fillStyle = '#e9c39a'; elips(c, 0, -106 - n, 18, 18); c.fillStyle = '#5c4f8f'; c.beginPath(); c.moveTo(-18, -110 - n); c.quadraticCurveTo(-18, -133 - n, 0, -133 - n); c.quadraticCurveTo(18, -133 - n, 18, -110 - n); c.quadraticCurveTo(0, -104 - n, -18, -110 - n); c.fill(); c.fillStyle = '#9b8bd0'; daire(c, 0, -134 - n, 5.5);
    const kirp = t % 4.1 < 0.14 ? 0.15 : 1; c.fillStyle = g; elips(c, -6.5, -101 - n, 2.3, 3 * kirp); elips(c, 6.5, -101 - n, 2.3, 3 * kirp); c.strokeStyle = g; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-5, -93.5 - n); c.quadraticCurveTo(0, -92 - n, 5, -94 - n); c.stroke(); c.lineWidth = 2.6; c.beginPath(); c.moveTo(-10.5, -106.5 - n); c.lineTo(-3.5, -105 - n); c.moveTo(10.5, -106.5 - n); c.lineTo(3.5, -105 - n); c.stroke();
  }
  c.restore();
}

// ---------- yoldaşlar: (x, y) alt orta nokta, boy piksel. ne: 0..1 arası sevinç zıplaması ----------
function yoldasCiz(c, id, x, y, boy, t, ne = 0, koyu = '#2a1029') {
  const zip = Math.sin(kis(ne) * Math.PI) * 16;
  c.save(); c.translate(x, y); c.scale(boy / 100, boy / 100);
  if (ne > 0) hale(c, 0, -45, 80, '#ffe2a0', Math.sin(kis(ne) * Math.PI));
  if (id !== 'lamba' && id !== 'nine' && id !== 'ucurtma' && id !== 'ayakkabi' && id !== 'yarasa') c.translate(0, -zip);
  const Y = {
    kopek() {
      const k = Math.sin(t * (7 + ne * 14)) * 0.35; c.fillStyle = '#c9804f';
      c.save(); c.translate(-33, -38); c.rotate(-0.7 + k); elips(c, -3, -14, 5, 17); c.restore();
      cizgi(c, '#a8623d', 9, -24, -22, -26, -2); cizgi(c, '#a8623d', 9, 14, -22, 13, -2);
      c.fillStyle = '#c9804f'; c.beginPath(); c.moveTo(-36, -38); c.bezierCurveTo(-34, -56, 8, -54, 22, -50); c.bezierCurveTo(28, -36, 22, -18, 10, -18); c.lineTo(-22, -20); c.bezierCurveTo(-34, -20, -38, -28, -36, -38); c.fill();
      cizgi(c, '#c9804f', 10, -30, -24, -33, -2); cizgi(c, '#c9804f', 10, 20, -24, 21, -2);
      c.fillStyle = '#f3cf9f'; elips(c, 4, -22, 14, 6); c.fillStyle = '#c9804f'; elips(c, 24, -64, 18, 17); c.fillStyle = '#f3cf9f'; elips(c, 36, -57, 12, 8.5);
      c.fillStyle = koyu; elips(c, 46, -61, 4.5, 3.8); elips(c, 28, -68, 2.6, 3.4); c.fillStyle = '#7d4630'; c.beginPath(); c.moveTo(12, -80); c.bezierCurveTo(-2, -78, -2, -58, 7, -52); c.bezierCurveTo(16, -56, 18, -70, 20, -78); c.fill();
      c.fillStyle = '#ff7d7d'; elips(c, 39, -48 + Math.sin(t * 8), 3.6, 5.5); c.strokeStyle = '#86d6c4'; c.lineWidth = 5; c.beginPath(); c.moveTo(10, -51); c.quadraticCurveTo(17, -44, 27, -47); c.stroke();
    },
    ikizler() {
      for (const q of [-1, 1]) { const s = Math.sin(t * 3 + q) * 2; c.save(); c.translate(q * 21, s); c.scale(q, 1);
        cizgi(c, koyu, 9, -6, -26, -7, -3); cizgi(c, koyu, 9, 6, -26, 7, -3); cizgi(c, koyu, 7, -10, -48, -20, -56); c.fillStyle = q < 0 ? '#ff9a72' : '#ffd98a'; kutu(c, -13, -55, 26, 32, 9); c.fill(); cizgi(c, koyu, 7, 12, -48, 18, -34);
        c.fillStyle = '#f0c194'; elips(c, 0, -69, 14, 14.5); c.fillStyle = koyu; c.beginPath(); c.moveTo(-15, -68); c.quadraticCurveTo(-17, -88, 0, -87); c.quadraticCurveTo(17, -88, 15, -68); c.quadraticCurveTo(8, -78, -2, -77); c.quadraticCurveTo(-10, -77, -15, -68); c.fill(); daire(c, -14, -84, 6.5); daire(c, 14, -84, 6.5);
        elips(c, -5, -67, 1.9, 2.7); elips(c, 5, -67, 1.9, 2.7); c.strokeStyle = koyu; c.lineWidth = 2; c.beginPath(); c.arc(0, -63, 4.5, 0.3, Math.PI - 0.3); c.stroke(); c.restore(); }
    },
    ucurtma() {
      const s = Math.sin(t * 1.4) * 0.12 + Math.sin(ne * 9) * 0.25; c.translate(0, -48 + Math.sin(t * 1.1) * 4); c.rotate(0.35 + s);
      c.strokeStyle = '#fff0cd'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 36); for (let i = 1; i <= 5; i++) c.quadraticCurveTo((i % 2 ? 11 : -11) + Math.sin(t * 3 + i) * 4, 32 + i * 9, Math.sin(t * 3 + i) * 3, 36 + i * 9); c.stroke();
      c.fillStyle = '#ff9a72'; for (const i of [2, 4]) { const yy = 36 + i * 9; c.beginPath(); c.moveTo(0, yy); c.lineTo(-8, yy - 5); c.lineTo(-8, yy + 5); c.lineTo(8, yy - 5); c.lineTo(8, yy + 5); c.fill(); }
      const p = [[0, -44], [29, -10], [0, 36], [-29, -10]], r = ['#86d6c4', '#ffd98a', '#e2605a', '#fff0cd']; for (let i = 0; i < 4; i++) { c.fillStyle = r[i]; c.beginPath(); c.moveTo(0, -10); c.lineTo(...p[i]); c.lineTo(...p[(i + 1) % 4]); c.fill(); }
    },
    kedi() {
      const k = Math.sin(t * 1.8) * 9; c.strokeStyle = '#3b2947'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(-20, -8); c.quadraticCurveTo(-44, -6, -42 + k * 0.3, -28); c.quadraticCurveTo(-40, -40, -48 + k, -46); c.stroke();
      c.fillStyle = '#3b2947'; c.beginPath(); c.moveTo(-26, 0); c.bezierCurveTo(-32, -34, -8, -56, 8, -54); c.bezierCurveTo(24, -44, 22, -16, 20, 0); c.fill();
      c.beginPath(); c.moveTo(-8, -66); c.lineTo(-7, -90); c.lineTo(7, -80); c.lineTo(16, -80); c.lineTo(29, -90); c.lineTo(30, -66); c.bezierCurveTo(30, -48, -8, -48, -8, -66); c.fill();
      c.fillStyle = '#fff0cd'; c.beginPath(); c.moveTo(2, -44); c.quadraticCurveTo(14, -46, 18, -42); c.quadraticCurveTo(17, -24, 11, -14); c.quadraticCurveTo(3, -26, 2, -44); c.fill();
      const kirp = t % 3.3 < 0.13 ? 0.15 : 1; c.fillStyle = '#e9f27a'; elips(c, 3, -66, 4.6, 4.8 * kirp); elips(c, 20, -66, 4.6, 4.8 * kirp); c.fillStyle = '#1c1026'; elips(c, 4, -66, 1.6, 4 * kirp); elips(c, 21, -66, 1.6, 4 * kirp); c.fillStyle = '#ff9d7a'; elips(c, 12, -59, 2.6, 1.9);
      c.fillStyle = '#fff0cd'; elips(c, 4, -3, 8, 4.5); elips(c, 18, -3, 7, 4.5);
    },
    lamba() {
      hale(c, 16, -84, 62 + ne * 40, '#ffe2a0', 0.75 + 0.1 * Math.sin(t * 7) + ne * 0.2); c.fillStyle = '#ffe2a0'; c.globalAlpha = 0.16 + ne * 0.2; c.beginPath(); c.moveTo(6, -84); c.lineTo(26, -84); c.lineTo(48, 0); c.lineTo(-16, 0); c.fill(); c.globalAlpha = 1;
      cizgi(c, koyu, 6, -14, 0, -14, -86); c.strokeStyle = koyu; c.lineWidth = 5; c.beginPath(); c.moveTo(-14, -84); c.quadraticCurveTo(-12, -100, 14, -96); c.stroke(); c.fillStyle = koyu; kutu(c, -21, -7, 14, 7, 2); c.fill();
      c.beginPath(); c.moveTo(0, -86); c.quadraticCurveTo(3, -101, 16, -101); c.quadraticCurveTo(29, -101, 32, -86); c.fill(); c.fillStyle = '#fff6dc'; c.beginPath(); c.ellipse(16, -86, 11, 8, 0, 0, Math.PI); c.fill();
    },
    karinca() {
      for (let i = 0; i < 3; i++) { const X = -30 + i * 30, a = Math.sin(t * 10 + i * 2) * 3; c.save(); c.translate(X, -6 - Math.abs(a) * 0.4); c.strokeStyle = '#b25a72'; c.lineWidth = 2.6; c.lineCap = 'round'; for (const q of [-7, 0, 7]) { c.beginPath(); c.moveTo(q * 0.5, -8); c.lineTo(q * 1.3 + a, 5); c.stroke(); }
        c.fillStyle = '#c4687e'; elips(c, -10, -11, 8, 6.5); elips(c, 0, -10, 5, 4.5); elips(c, 10, -13, 6.5, 6); c.beginPath(); c.moveTo(13, -18); c.quadraticCurveTo(16, -26, 21, -25); c.moveTo(10, -19); c.quadraticCurveTo(11, -27, 15, -29); c.stroke(); c.fillStyle = '#fff'; daire(c, 12.5, -14, 1.7);
        const yk = ['#ffd98a', '#86d6c4', '#ff9a72'][i]; c.fillStyle = yk; if (i === 1) { elips(c, 0, -34, 17, 13); c.fillStyle = '#2f7f6d'; elips(c, 8, -47, 7, 3, -0.5); } else { c.beginPath(); c.moveTo(-14, -22); c.lineTo(13, -22); c.lineTo(5, -42 + i * 3); c.lineTo(-9, -39); c.fill(); } c.restore(); }
    },
    bisiklet() {
      const d = t * (0.6 + ne * 12); c.strokeStyle = koyu; for (const q of [-27, 27]) { c.lineWidth = 5; c.beginPath(); c.arc(q, -20, 18, 0, TAU); c.stroke(); c.lineWidth = 1.2; for (let i = 0; i < 4; i++) { const a = d + i * Math.PI / 4; c.beginPath(); c.moveTo(q - Math.cos(a) * 17, -20 - Math.sin(a) * 17); c.lineTo(q + Math.cos(a) * 17, -20 + Math.sin(a) * 17); c.stroke(); } }
      cizgi(c, '#e2605a', 5, -27, -20, -12, -48, 16, -48, 0, -20, -12, -48); cizgi(c, '#e2605a', 5, -27, -20, 0, -20); cizgi(c, '#e2605a', 5, 27, -20, 14, -60); cizgi(c, koyu, 5, 14, -60, 27, -66); cizgi(c, koyu, 6, -20, -58, -7, -58); cizgi(c, koyu, 4, -14, -56, -12, -48); c.fillStyle = '#ffd98a'; daire(c, 21, -56, 4.5); c.fillStyle = '#ffd98a'; daire(c, 0, -20, 4.5);
    },
    nine() {
      hale(c, 0, -46, 72, '#ffc97a', 0.4 + ne * 0.4); c.fillStyle = koyu; kutu(c, -35, -92, 70, 92, 7); c.fill(); c.fillStyle = '#ffdf9e'; kutu(c, -29, -86, 58, 78, 4); c.fill(); c.fillStyle = '#ffbf73'; c.fillRect(-29, -30, 58, 22);
      c.fillStyle = '#e2605a'; c.beginPath(); c.moveTo(-29, -86); c.lineTo(-10, -86); c.quadraticCurveTo(-14, -56, -29, -44); c.fill(); c.beginPath(); c.moveTo(29, -86); c.lineTo(10, -86); c.quadraticCurveTo(14, -56, 29, -44); c.fill();
      const s = Math.sin(t * 1.2) * 1.5; c.fillStyle = '#6d3a5c'; c.beginPath(); c.moveTo(-21, -8); c.quadraticCurveTo(-20, -34, 0, -34); c.quadraticCurveTo(20, -34, 21, -8); c.fill(); c.fillStyle = '#f0c194'; elips(c, s, -46, 12, 13); c.fillStyle = '#f6efe6'; c.beginPath(); c.ellipse(s, -52, 14.5, 12, 0, Math.PI, 0); c.fill(); daire(c, s, -66, 7);
      c.strokeStyle = koyu; c.lineWidth = 1.8; c.beginPath(); c.arc(s - 5, -45, 4.2, 0, TAU); c.moveTo(s + 9.2, -45); c.arc(s + 5, -45, 4.2, 0, TAU); c.stroke(); c.beginPath(); c.arc(s, -40, 4, 0.3, Math.PI - 0.3); c.stroke();
      c.fillStyle = koyu; kutu(c, -39, -9, 78, 10, 3); c.fill(); c.fillStyle = '#3d9a96'; c.beginPath(); c.moveTo(16, -9); c.quadraticCurveTo(12, -26, 20, -28); c.quadraticCurveTo(24, -18, 23, -9); c.fill(); c.fillStyle = '#ff9a72'; daire(c, 20, -29, 4.5);
    },
    bocek() {
      const a = Math.sin(t * 2.2) * 6; c.translate(a, -46 + Math.cos(t * 1.7) * 5); hale(c, -4, 12, 62, '#ffe58f', 0.85 + 0.15 * Math.sin(t * 4) + ne * 0.3); const k = 0.55 + Math.abs(Math.sin(t * 22)) * 0.45;
      c.fillStyle = '#fff6e2'; c.globalAlpha = 0.6; elips(c, -14, -18, 9 * k + 5, 19, -0.7); elips(c, 12, -20, 9 * k + 5, 19, 0.6); c.globalAlpha = 1; c.fillStyle = '#fff3a8'; elips(c, -6, 14, 13, 17, 0.35); c.fillStyle = '#ffd36b'; elips(c, -8, 20, 9, 9, 0.35); c.fillStyle = '#5a2340'; elips(c, 2, -3, 12, 11); elips(c, 9, -16, 10, 9.5);
      c.strokeStyle = '#5a2340'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(11, -24); c.quadraticCurveTo(12, -35, 20, -37); c.moveTo(6, -24); c.quadraticCurveTo(3, -36, 7, -41); c.stroke(); c.fillStyle = '#fff'; daire(c, 13, -18, 3.4); c.fillStyle = '#1c1026'; daire(c, 14, -18, 1.7);
    },
    fener() { // el feneri
      hale(c, 0, -36, 78 + ne * 40, '#ffe2a0', 0.8 + 0.08 * Math.sin(t * 9) + ne * 0.2); c.strokeStyle = koyu; c.lineWidth = 5; c.beginPath(); c.arc(0, -72, 17, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); c.fillStyle = '#b5573f'; kutu(c, -20, -78, 40, 13, 5); c.fill(); kutu(c, -24, -13, 48, 13, 5); c.fill(); c.fillStyle = '#ffedc2'; kutu(c, -17, -66, 34, 54, 8); c.fill(); const a = Math.sin(t * 11) * 1.5; c.fillStyle = '#ff9a72'; c.beginPath(); c.moveTo(-8, -20); c.quadraticCurveTo(-11, -36, a, -54); c.quadraticCurveTo(11, -36, 8, -20); c.fill(); c.fillStyle = '#ffd98a'; c.beginPath(); c.moveTo(-4, -20); c.quadraticCurveTo(-5, -31, a * 0.6, -41); c.quadraticCurveTo(5, -31, 4, -20); c.fill(); cizgi(c, '#b5573f', 3, -17, -66, -17, -13); cizgi(c, '#b5573f', 3, 17, -66, 17, -13);
    },
    yarasa() { // baş aşağı asılı küçük yarasa
      const s = Math.sin(t * 1.5) * 0.07 + Math.sin(ne * 14) * 0.2, ac = Math.sin(kis(ne) * Math.PI); c.translate(0, -96); c.rotate(s); cizgi(c, koyu, 4, -6, 0, -5, 14); cizgi(c, koyu, 4, 6, 0, 5, 14); const r = '#6f5aa8'; c.fillStyle = '#57458c'; for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 4, 18); c.quadraticCurveTo(q * (24 + ac * 34), 12 - ac * 8, q * (22 + ac * 36), 44 - ac * 6); c.quadraticCurveTo(q * (16 + ac * 20), 40, q * (13 + ac * 12), 60); c.quadraticCurveTo(q * 8, 56, q * 3, 64); c.fill(); }
      c.fillStyle = r; elips(c, 0, 40, 14, 25); elips(c, 0, 66, 16, 14); for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 5, 74); c.lineTo(q * 17, 92); c.lineTo(q * 15, 68); c.fill(); } c.fillStyle = '#ff9d9a'; for (const q of [-1, 1]) { c.beginPath(); c.moveTo(q * 8, 75); c.lineTo(q * 15, 87); c.lineTo(q * 13, 71); c.fill(); }
      const kp = t % 3.6 < 0.14 ? 0.15 : 1; c.fillStyle = '#fff3c8'; elips(c, -6, 66, 4.4, 4.6 * kp); elips(c, 6, 66, 4.4, 4.6 * kp); c.fillStyle = '#1c1026'; elips(c, -5.4, 67, 2, 2.8 * kp); elips(c, 5.4, 67, 2, 2.8 * kp); c.strokeStyle = '#2a1a40'; c.lineWidth = 1.8; c.beginPath(); c.arc(0, 57, 4, Math.PI + 0.4, -0.4); c.stroke();
    },
    ayakkabi() { // telde asılı bir çift krampon
      const sl = Math.sin(t * 1.3) * 0.1 + Math.sin(ne * 12) * 0.35; c.translate(0, -96);
      for (const q of [-1, 1]) { c.save(); c.rotate(sl * (q > 0 ? 1 : 0.7) + q * 0.1); cizgi(c, '#fff0cd', 2.6, 0, 0, q * 8, 28 + q * 6); c.translate(q * 11, 44 + q * 6); c.scale(q, 1); c.rotate(0.28);
        c.fillStyle = q > 0 ? '#e2605a' : '#c94f5a'; c.beginPath(); c.moveTo(-15, -18); c.quadraticCurveTo(-6, -14, 1, -19); c.quadraticCurveTo(5, -4, 24, 1); c.quadraticCurveTo(31, 6, 28, 14); c.lineTo(-15, 14); c.quadraticCurveTo(-19, 0, -15, -18); c.fill();
        c.fillStyle = '#fff0cd'; kutu(c, -17, 12, 46, 5, 2.5); c.fill(); for (let i = 0; i < 4; i++) c.fillRect(-13 + i * 11, 16, 5, 5); cizgi(c, '#fff0cd', 2.2, 2, -13, 9, -16); cizgi(c, '#fff0cd', 2.2, 6, -7, 13, -10); cizgi(c, '#fff0cd', 3, -10, 8, 2, 0, 12, 8); c.restore(); }
      c.fillStyle = '#fff0cd'; daire(c, 0, 0, 3.4);
    },
    radyo() {
      const s = Math.sin(t * 7) * (0.6 + ne * 3); cizgi(c, koyu, 3, 18, -52, 40, -96); c.fillStyle = '#ffd98a'; daire(c, 40, -96, 3.6); c.strokeStyle = '#7d3a2c'; c.lineWidth = 5; c.beginPath(); c.arc(0, -52, 20, Math.PI, 0); c.stroke();
      c.fillStyle = '#b5573f'; kutu(c, -42, -54 + s * 0.3, 84, 54, 10); c.fill(); c.fillStyle = '#8f3f31'; kutu(c, -42, -12, 84, 12, 6); c.fill(); c.fillStyle = '#3a1c33'; daire(c, -19, -28, 17); c.strokeStyle = '#b5573f'; c.lineWidth = 2; for (const q of [5, 10, 14]) { c.beginPath(); c.arc(-19, -28, q + s * 0.5, 0, TAU); c.stroke(); }
      hale(c, 20, -38, 26, '#ffe08a', 0.6 + ne * 0.4); c.fillStyle = '#ffedc2'; kutu(c, 5, -46, 31, 14, 3); c.fill(); cizgi(c, '#e2605a', 2.4, 13 + Math.sin(t * 0.7) * 5, -45, 13 + Math.sin(t * 0.7) * 5, -33); c.fillStyle = '#ffd98a'; daire(c, 12, -20, 5.5); daire(c, 28, -20, 5.5);
      for (let i = 0; i < 2; i++) { const n = (t * 0.5 + i * 0.5) % 1, X = -22 - n * 16 + Math.sin(n * 7 + i) * 5, Yy = -58 - n * 40; c.globalAlpha = Math.sin(n * Math.PI) * 0.9; c.fillStyle = '#ffe2a0'; elips(c, X, Yy, 5, 3.8, -0.3); cizgi(c, '#ffe2a0', 2.6, X + 4.5, Yy - 1, X + 4.5, Yy - 17, X + 12, Yy - 12); c.globalAlpha = 1; }
    },
  };
  Y[id](); c.restore();
}

Object.assign(globalThis, { TAU, kis, yum, SERIT_RENK, daire, elips, kutu, cizgi, hex, hale, insan, topCiz, kaleciCiz, yoldasCiz });
