// İSİMSİZ SAYAÇ. Soru tek: "kaç kişi ertesi gün döndü?"
// Kişi hesabı telefonda yapılır; dışarı kimlik değil, en çok üç kez bir sayının adı gider: gelen-GÜN, bitiren-GÜN, donen-GÜN (GÜN = ilk geldiği gün).
// ADRES boşken hiçbir şey gitmez. Serdar GoatCounter hesabı açarsa: 'https://KOD.goatcounter.com/count'
const SAYAC = { adres: '', ara: 4 * 36e5 }; // ara: gece yarısını geçiren oyuncu "döndü" sayılmasın
const sayac = (() => {
  const AD = 'gunun-atagi-sayim'; let k = null, yolda = {};
  const yaz = () => { try { localStorage.setItem(AD, JSON.stringify(k)); return true; } catch { return false; } };
  const acik = () => SAYAC.adres && !navigator.globalPrivacyControl && navigator.doNotTrack !== '1';
  function yolla(ad) { // sayıldığı görülünce bir daha gitmez; gitmediyse sonraki dokunuşta yine dener
    if (k[ad] || yolda[ad]) return; yolda[ad] = 1;
    const i = new Image(); i.referrerPolicy = 'no-referrer';
    i.onload = () => { k[ad] = 1; yaz(); delete yolda[ad]; }; i.onerror = () => { delete yolda[ad]; };
    i.src = `${SAYAC.adres}?p=${ad}-${gunTarih(k.ilk).toISOString().slice(0, 10)}&e=true&rnd=${Math.random().toString(36).slice(2, 8)}`;
  }
  return {
    acik,
    geldi() {
      if (!acik()) return;
      try { k = JSON.parse(localStorage.getItem(AD)); } catch { k = null; }
      if (location.hash === '#sayma') { k = { sayma: 1 }; yaz(); }
      if (!k) { // sayaçtan önce oynamış olan yeni gelen sayılmaz
        let eski = false; try { eski = Object.keys(localStorage).some((x) => /^gunun-atagi-\d+$/.test(x)); } catch {}
        k = eski ? { sayma: 1 } : { ilk: gunNo(), an: Date.now() };
        if (!yaz()) k = { sayma: 1 }; // hatırlayamayan tarayıcı her gün yeni kişi görünürdü
      }
      if (!k.sayma && gunNo() === k.ilk) yolla('gelen');
    },
    oynadi() { if (!k || k.sayma || !acik()) return; if (gunNo() === k.ilk) yolla('gelen'); else if (k.gelen && gunNo() === k.ilk + 1 && Date.now() - k.an > SAYAC.ara) yolla('donen'); },
    bitirdi() { if (k && !k.sayma && acik() && k.gelen && gunNo() === k.ilk) yolla('bitiren'); },
  };
})();
Object.assign(globalThis, { SAYAC, sayac });
