/* Kozmik Smaç - sayaç. Yalnız sayı tutar: kaç cihaz açtı, kaç maç başladı. İsim, konum ya da cihaz bilgisi yollamaz.
   Hizmet: Abacus (ücretsiz, üyeliksiz). Sayılar sayilar.html sayfasında görünür. */
'use strict';
const Say = (() => {
  const YER = 'https://abacus.jasoncameron.dev/', ALAN = window.SAY_ALAN || 'ks-q7m2xv94tb', acik = !!window.SAY_ALAN || location.hostname === 'burritosdekadas.github.io' && !navigator.webdriver && !/[?&]sayma/.test(location.search);
  const gun = (d = new Date()) => d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
  const oku = (k, y) => { try { return JSON.parse(localStorage.getItem(k)) || y; } catch (e) { return y; } }, yaz = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  let sira = oku('kozmik-say', []), mesgul = false; if (!Array.isArray(sira)) sira = [];
  function ekle(...a) { sira = sira.concat(a).slice(-60); yaz('kozmik-say', sira); yolla(); }
  /* internet yoksa sayılar cihazda bekler, sonraki açılışta gider */
  async function yolla() {
    if (mesgul) return; mesgul = true;
    try { while (sira.length) { const c = new AbortController(), z = setTimeout(() => c.abort(), 8000); let r; try { r = await fetch(YER + 'hit/' + ALAN + '/' + sira[0], { signal: c.signal, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store' }); } finally { clearTimeout(z); } if (!r.ok) break; sira.shift(); yaz('kozmik-say', sira); } } catch (e) { } mesgul = false;
  }
  function ac() { const g = gun(), s = oku('kozmik-gun', ''); if (s === g) return yolla(); if (!yaz('kozmik-gun', g)) return; /* hatırlamayan cihaz her açılışta yeniden sayılmasın */ ekle(...(s ? [] : ['cihaz']), 'cihaz-' + g); }
  if (acik) { setTimeout(ac, 4000); addEventListener('online', yolla); document.addEventListener('visibilitychange', () => { if (!document.hidden) ac(); }); }
  return { mac() { if (acik) ekle('mac', 'mac-' + gun()); } };
})();