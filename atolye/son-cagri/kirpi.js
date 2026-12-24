// Gölgen'den misafir. Çizimi oradaki hayvanlar.js ile aynı.
const HAYVAN_CIZIM = {
  kirpi: {
    renk: { koyu: '#3a2430', ana: '#6d4650', acik: '#f6d9b4', golge: '#d8b088', diken: '#a5717a', siyah: '#22121b', beyaz: '#fff8e8', pembe: '#f08f86' },
    dikenler: true,
    parca: [
      ['golge', 'M56 176C52 186 54 196 62 198H84L88 178ZM112 178L116 198H140C148 194 146 184 140 174Z'],
      ['acik', 'M70 178C76 120 104 88 134 92C156 96 170 116 188 132C196 140 192 150 182 150C168 152 158 158 150 168C140 182 90 192 70 178Z'],
      ['golge', 'M182 150C168 152 158 158 150 168C140 182 90 192 70 178C110 178 140 164 156 148C166 142 178 144 190 144Z'],
      ['siyah', 'M180 128A9 8 0 1 0 192 132C192 124 184 122 180 128Z'],
      ['siyah', 'M148 112A7 8 0 1 0 148.1 112'],
      ['beyaz', 'M150 114A2.6 2.6 0 1 0 150.1 114'],
      ['pembe', 'M132 136A9 6 0 1 0 132.1 136'],
      ['siyah', 'M178 150C172 154 164 154 158 150C162 160 174 162 180 151Z'],
      ['golge', 'M112 92C104 78 116 66 128 74C136 82 134 94 126 98Z'],
      ['pembe', 'M116 90C112 82 118 76 125 80C129 85 128 91 124 94Z'],
    ],
  },
};

function hayvanCiz(ctx, ad, x, y, boy, secenek = {}) {
  const h = HAYVAN_CIZIM[ad], o = boy / 200;
  const P = secenek.Path2D || globalThis.Path2D;
  const golge = secenek.golge; // tek renk gölge çizmek için
  ctx.save();
  ctx.translate(x - boy / 2, y - boy / 2);
  ctx.scale(o, o);
  if (h.dikenler) dikenCiz(ctx, h.renk, golge);
  for (const [renk, yol, ayna] of h.parca) {
    ctx.fillStyle = golge || h.renk[renk];
    const p = new P(yol);
    ctx.fill(p);
    if (ayna) { ctx.save(); ctx.translate(200, 0); ctx.scale(-1, 1); ctx.fill(p); ctx.restore(); }
  }
  ctx.restore();
}

// Kirpinin dikenleri: üç sıra yelpaze.
function dikenCiz(ctx, renk, golge) {
  const sira = [[92, renk.koyu, 0], [76, renk.ana, 0.09], [58, renk.diken, 0]];
  for (const [r, c, kay] of sira) {
    ctx.fillStyle = golge || c;
    ctx.beginPath();
    const n = 15, a0 = Math.PI * 0.86, a1 = Math.PI * 1.80;
    ctx.moveTo(92, 182);
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n + kay, b = a + (a1 - a0) / n / 2;
      ctx.lineTo(92 + Math.cos(a) * r, 138 + Math.sin(a) * r);
      ctx.lineTo(92 + Math.cos(b) * r * 0.8, 138 + Math.sin(b) * r * 0.8);
    }
    ctx.lineTo(128, 160);
    ctx.closePath();
    ctx.fill();
  }
}

globalThis.HAYVAN_CIZIM = HAYVAN_CIZIM;
globalThis.hayvanCiz = hayvanCiz;
