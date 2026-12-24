// Site taşınınca bir kez çalıştır:  npm i --no-save qrcode && node araclar/adres.js https://serd.dev/
// Önizleme adreslerini ve Gölgen'in kartındaki kare kodları yeni adrese göre yazar. Sayfanın geri kalanı göreli yol kullanır.
const fs = require('fs'), path = require('path'), QR = require('qrcode'), kok = path.join(__dirname, '..');
const yeni = (process.argv[2] || '').replace(/\/*$/, '/'); if (!/^https:\/\/.+/.test(yeni)) throw Error('adres https:// ile başlamalı');
for (const d of ['.', 'son-cagri', 'gunun-atagi', 'golgen']) {
  const f = path.join(kok, d, 'index.html'), on = yeni + (d === '.' ? '' : d + '/');
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/(property="og:url" content=")[^"]*/, `$1${on}`).replace(/(property="og:image" content=")[^"]*/, `$1${on}onizleme.png`));
}
const f = path.join(kok, 'golgen', 'paylas.js'), A = yeni + 'golgen/';
const kod = ['vasak', 'samur', 'karga', 'keci', 'kaplumbaga', 'kirpi'].map((h) => `  ${h}: '${[...QR.create(`${A}#${h}`, { errorCorrectionLevel: 'M' }).modules.data].map((x) => (x ? 1 : 0)).join('')}',`).join('\n');
fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/const ADRES = '.*';/, `const ADRES = '${A}';`).replace(/const KARE_KOD = \{[^}]*\};/, `const KARE_KOD = {\n${kod}\n};`));
console.log('tamam:', yeni);
