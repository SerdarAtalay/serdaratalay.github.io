// GÜNÜN ATAĞI: çizim. sahne(durum) bir SVG metni döndürür; resim dosyası yok, elle yazılmış düz şekiller.
const RENK = [['#ff9a72', '#c4513f'], ['#ffd98a', '#c98a3a'], ['#86d6c4', '#2f807d']], AD = ['sol', 'orta', 'sağ'];
const yer = (k) => ({ x: 195 + (k.serit - 1) * (116 - (k.sayi - 1) * 4.5), y: 570 - (k.sayi - 1) * 43 });
const yazi = (x, y, b, t, o = '') => `<text x="${x}" y="${y}" font-size="${b}" ${o}>${t}</text>`;

// Evler ve pencereler: gün boyunca en iyi atağın ne kadar iyiyse o kadar pencere yanar.
const EV = [[-250, 62, 78], [-184, 90, 60], [-90, 70, 88], [-16, 58, 66], [46, 74, 92], [284, 66, 80], [352, 84, 62], [440, 72, 90], [516, 96, 58], [616, 70, 76]];
const PENCERE = EV.flatMap(([x, w, h], e) => { const n = Math.floor((w - 14) / 18), s = Math.floor((h - 20) / 20), a = []; for (let j = 0; j < s; j++) for (let i = 0; i < n; i++) a.push([x + 10 + i * 18, 176 - h + 14 + j * 20, (e * 7 + i * 5 + j * 11) % 29]); return a; })
  .sort((a, b) => Math.abs(a[0] - 195) + a[2] * 9 - Math.abs(b[0] - 195) - b[2] * 9);

function oyuncu(k, s) {
  const { x, y } = yer(k), [r, g] = RENK[k.serit], i = s.dizi.indexOf(k.no), secili = i >= 0, son = secili && i === s.dizi.length - 1, sonuk = !secili && s.dizi.length >= KURAL.enUzun && s.an === 'kur';
  const etiket = `${AD[k.serit]} ${k.sayi}${secili ? `, ${i + 1}. sırada` : ''}`;
  return `<g class="oyuncu" ${s.an === 'kur' ? `data-k="${k.no}" tabindex="0" role="button"` : ''} aria-label="${etiket}" transform="translate(${x} ${y})" opacity="${sonuk ? 0.45 : 1}">
  <rect x="-46" y="-32" width="92" height="43" fill="#000" fill-opacity="0"/>
  <ellipse cx="0" cy="9" rx="${secili ? 27 : 17}" ry="${secili ? 8 : 5}" fill="${secili ? r : '#120c22'}" opacity="${secili ? 0.55 : 0.4}"/>
  <path d="M-5 -3 L-7 8 M5 -3 L7 8" stroke="#1b0f20" stroke-width="6" stroke-linecap="round"/>
  <circle cx="0" cy="-29" r="6.5" fill="#1b0f20"/>
  <path d="M-7 -23 Q0 -19 7 -23 L17 -17 L13 -8 L10 -10 L10 0 L-10 0 L-10 -10 L-13 -8 L-17 -17 Z" fill="${r}" stroke="${secili ? '#fffbe6' : g}" stroke-width="${secili ? 2 : 1.2}" stroke-linejoin="round"/>
  <path d="M3 -21 L7 -23 L17 -17 L13 -8 L10 -10 L10 0 L4 0 Z" fill="${g}" opacity=".32"/>
  <text x="0" y="-5" font-size="16" font-weight="800" fill="#2a1029" text-anchor="middle">${k.sayi}</text>
  ${son && s.an === 'kur' ? '<circle cx="15" cy="8" r="5" fill="#fffbe6" stroke="#2a1029" stroke-width="1.2"/>' : ''}</g>`;
}

function pas(a, b) {
  const p = yer(a), q = yer(b), d = pasDegeri(a, b), dx = q.x - p.x, dy = q.y - p.y, u = Math.hypot(dx, dy) || 1, e = dx ? 0 : (b.sayi > a.sayi ? 26 : -26); // aynı şeritte çizgi yana kıvrılır, formaların altında kalmaz
  const mx = (p.x + q.x) / 2 + e, my = (p.y + q.y) / 2 + (dx ? -Math.abs(dx) * 0.08 : 0) + 4, cx = 2 * mx - (p.x + q.x) / 2, cy = 2 * my - (p.y + q.y + 8) / 2;
  return { cizgi: `<path d="M${p.x} ${p.y + 6} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${q.x} ${q.y + 6}" fill="none" stroke="${a.serit === b.serit ? RENK[a.serit][0] : '#fffbe6'}" stroke-width="${2 + d * 1.6}" stroke-linecap="round" opacity="${d ? 0.85 : 0.4}" ${d ? '' : 'stroke-dasharray="2 8"'}/>`,
    arti: `<g transform="translate(${mx.toFixed(1)} ${my.toFixed(1)})"><rect x="-14" y="-10" width="28" height="20" rx="10" fill="#2a1029" opacity="${d ? 0.92 : 0.6}"/><text y="5" font-size="14" font-weight="800" text-anchor="middle" fill="${d >= 3 ? '#fff3b0' : d ? '#ffedc2' : '#b99aa6'}">+${d}</text></g>`,
    nokta: (t) => [(1 - t) ** 2 * p.x + 2 * (1 - t) * t * cx + t * t * q.x, (1 - t) ** 2 * (p.y + 6) + 2 * (1 - t) * t * cy + t * t * (q.y + 6)] };
}

const dugme = (ad, x, y, w, t, ana) => `<g class="dugme" data-b="${ad}" tabindex="0" role="button" aria-label="${t}"><rect x="${x}" y="${y}" width="${w}" height="46" rx="23" fill="${ana ? '#ffd98a' : '#4a1c33'}"/>${yazi(x + w / 2, y + 29, 17, t, `font-weight="700" text-anchor="middle" fill="${ana ? '#2a1029' : '#ffedc2'}"`)}</g>`;

function sahne(s) {
  const el = s.gun.el, z = s.dizi.map((n) => el[n]), h = say(z), enIyiOran = Math.max(0, ...s.sonuc), yanan = Math.round(PENCERE.length * (enIyiOran / 100) ** 1.4), son = s.sonuc[s.sonuc.length - 1], bitti = s.an === 'bitti';
  const paslar = z.slice(1).map((k, i) => pas(z[i], k)), gizli = bitti && enIyiOran < 100 ? s.gun.en.dizi.map((n) => el[n]) : [], g = gizli.slice(1).map((k, i) => pas(gizli[i], k));
  let alt = '';
  if (s.an === 'kur') alt = !z.length
    ? yazi(195, 634, 17, s.sonuc.length ? 'Daha iyisi var.' : 'Beş oyuncuya dokun, sonra şut.', 'text-anchor="middle" fill="#ffedc2" font-weight="600"') + yazi(195, 660, 15, s.sonuc.length ? `Son şutun %${son}. ${s.kisa ? 'Beş oyuncuya kadar dokunabilirsin.' : 'Bir de başka yoldan dene.'}` : 'Aynı renge ve aynı sayıya pas çok büyütür.', 'text-anchor="middle" fill="#dcb9b0"')
    : yazi(24, 640, 27, `${h.guc} × ${h.carpan}`, 'font-weight="800" fill="#fffbe6"') + yazi(24, 662, 15, `= ${h.puan}`, 'fill="#ffd98a" font-weight="700"') + dugme('geri', 158, 616, 84, 'Geri') + dugme('sut', 252, 616, 114, 'Şut', z.length >= KURAL.enUzun);
  if (s.an === 'sonuc') alt = yazi(24, 652, 40, `%${son}`, 'font-weight="800" fill="#fffbe6"') + yazi(126, 634, 15, 'en iyi atağa', 'fill="#dcb9b0"') + yazi(126, 653, 15, 'bu kadar yakın', 'fill="#dcb9b0"') + dugme('tekrar', 248, 616, 118, 'Bir daha', 1);
  if (bitti) alt = yazi(24, 636, 34, `%${enIyiOran}`, 'font-weight="800" fill="#fffbe6"') + yazi(24, 657, 15, enIyiOran === 100 ? 'Daha iyisi yoktu.' : 'En iyisi ışıklı yol.', 'fill="#dcb9b0"') + (s.gun.n === s.bugun ? yazi(24, 676, 15, 'Yarın yeni saha.', 'fill="#ffd98a" font-weight="600"') : '') + dugme('paylas', 172, 616, 104, s.kopya || 'Paylaş', 1) + dugme('dun', 284, 616, 84, s.gun.n > 0 && s.gun.n > s.bugun - 9 ? 'Dünkü' : 'Bugün');
  if (s.sayar && (bitti || (s.an === 'kur' && !z.length))) alt += yazi(195, 692, 12, 'Kaç kişinin ertesi gün döndüğü isimsiz sayılır.', 'text-anchor="middle" fill="#b89aa0"');
  const kx = s.kaleci || 0;
  return `<defs><linearGradient id="gok" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1029"/><stop offset=".55" stop-color="#7b2f4c"/><stop offset="1" stop-color="#f08a62"/></linearGradient>
  <linearGradient id="cim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f6a63"/><stop offset="1" stop-color="#123440"/></linearGradient></defs>
  <rect x="-900" y="-900" width="2190" height="901" fill="#2a1029"/><rect x="-900" y="0" width="2190" height="180" fill="url(#gok)"/>
  <circle cx="300" cy="150" r="34" fill="#ffd98a" opacity=".9"/><circle cx="300" cy="150" r="58" fill="#ffd98a" opacity=".16"/>
  <path d="M-900 150 Q-300 96 60 140 T700 122 T1290 146 V190 H-900Z" fill="#8e3a55"/>
  ${EV.map(([x, w, y], i) => `<path d="M${x} 180 V${180 - y} ${i % 3 ? `h${w}` : `l${w / 2} -14 l${w / 2} 14`} V180Z" fill="${i % 2 ? '#3a1530' : '#2f1029'}"/>`).join('')}
  <rect x="-900" y="166" width="652" height="14" fill="#2f1029"/><rect x="686" y="166" width="604" height="14" fill="#2f1029"/>
  ${PENCERE.map(([x, y], i) => `<rect x="${x}" y="${y}" width="8" height="10" rx="1.5" fill="${i < yanan ? '#ffd98a' : '#4a1c33'}"/>`).join('')}
  <rect x="-900" y="180" width="2190" height="416" fill="url(#cim)"/>
  ${[0, 2, 4, 6, 8].map((i) => `<rect x="-900" y="${204 + i * 43}" width="2190" height="43" fill="#fff" opacity=".035"/>`).join('')}
  <path d="M34 594 L88 184 H302 L356 594" fill="none" stroke="#fffbe6" stroke-width="2" opacity=".3"/><path d="M118 184 L108 244 H282 L272 184" fill="none" stroke="#fffbe6" stroke-width="2" opacity=".22"/>
  <g class="kale" ${s.an === 'kur' && z.length ? 'data-b="sut"' : ''}><path d="M130 184 V122 H260 V184" fill="#120c22" fill-opacity=".38" stroke="#fffbe6" stroke-width="5" stroke-linejoin="round"/>${[1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M${130 + i * 16.2} 124 V184" stroke="#fffbe6" opacity=".22"/>`).join('')}${[1, 2, 3].map((i) => `<path d="M132 ${122 + i * 15.5} H258" stroke="#fffbe6" opacity=".22"/>`).join('')}
  <g transform="translate(${195 + kx * 38} ${184 - Math.abs(kx) * 9}) rotate(${kx * 58})"><circle cx="0" cy="-42" r="6.5" fill="#120c22"/><path d="M-9 -33 H9 L7 -15 H-7Z" fill="#e2605a"/><path d="M-9 -31 L-20 -${kx ? 48 : 22} M9 -31 L20 -${kx ? 48 : 22} M-4 -15 L-6 -1 M4 -15 L6 -1" stroke="#120c22" stroke-width="5" stroke-linecap="round" fill="none"/></g></g>
  ${g.map((p) => p.cizgi.replace(/stroke="#[0-9a-f]+"/, 'stroke="#fff3b0"').replace(/opacity="[^"]+"/, 'opacity=".95"')).join('')}${bitti && gizli.length ? '' : paslar.map((p) => p.cizgi).join('')}
  ${el.slice().sort((a, b) => b.sayi - a.sayi).map((k) => oyuncu(k, gizli.length ? { ...s, dizi: s.gun.en.dizi } : s)).join('')}
  ${(gizli.length ? g : paslar).map((p) => p.arti).join('')}
  ${gizli.map((k, i) => { const p = yer(k); return `<g transform="translate(${p.x - 24} ${p.y - 16})"><circle r="9" fill="#fff3b0"/><text y="4.5" font-size="13" font-weight="800" text-anchor="middle" fill="#2a1029">${i + 1}</text></g>`; }).join('')}
  <rect x="-900" y="596" width="2190" height="1100" fill="#2a1029"/>
  ${yazi(24, 40, 24, 'Günün atağı', 'font-weight="800" fill="#fffbe6"')}${yazi(24, 60, 14, s.tarih, 'fill="#ffcfb4" font-weight="600"')}
  <g aria-label="${s.sonuc.length} şut atıldı, ${KURAL.hak - s.sonuc.length} hak kaldı" role="img">${[0, 1, 2].map((i) => { const v = s.sonuc[i], x = 262 + i * 43; return `<circle cx="${x}" cy="42" r="18" fill="${v == null ? '#fffbe6' : '#4a1c33'}" opacity="${v == null ? 0.92 : 1}"/>${v == null ? `<path d="M${x} 34 l7 5 -3 8 h-8 l-3 -8Z" fill="#2a1029"/>` : yazi(x, 47, 14, v, 'font-weight="800" text-anchor="middle" fill="#ffd98a"')}`; }).join('')}</g>
  ${alt}`;
}
Object.assign(globalThis, { sahne, yer, pas, PENCERE });
