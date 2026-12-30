/* Kozmik Smaç - telefona indirme ve sürüm uyarısı */
'use strict';
const Kur = (() => {
  const acik = 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost') && !/claude/.test(location.hostname), kurulu = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true, elma = /iPhone|iPad|iPod/.test(navigator.userAgent) || /Mac/.test(navigator.platform || '') && navigator.maxTouchPoints > 1;
  let istem = null, kayit = null, bekleyen = null, gecti = false, sonra = false, not = null, sonB = 0; const dug = $('#indirB'), kutu = $('#surumK');
  $('#surumY').textContent = 'Sürüm ' + SURUM.no; dug.hidden = !acik || kurulu;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); istem = e; }); addEventListener('appinstalled', () => { dug.hidden = true; istem = null; });
  dug.onclick = async () => {
    Ses.cal('sec'); if (istem) { const i = istem; istem = null; i.prompt(); try { await i.userChoice; } catch (e) { } return; }
    pencere(k => { k.append(el('h2', '', TEL ? 'Telefona indir' : 'Bilgisayara indir')); const l = el('ol', 'adim'); (elma ? ['Bu sayfayı Safari\'de aç.', 'Paylaş düğmesine bas (yukarı oklu kare).', '"Ana Ekrana Ekle"yi seç, sonra "Ekle"ye bas.'] : TEL ? ['Bu sayfayı Chrome\'da aç.', 'Sağ üstteki üç noktaya bas.', '"Uygulamayı yükle" ya da "Ana ekrana ekle"yi seç.'] : ['Bu sayfayı Chrome ya da Edge\'de aç.', 'Adres çubuğunun sağındaki yükleme simgesine bas.', '"Yükle"yi seç.']).forEach(m => l.append(el('li', '', m))); k.append(l, el('p', '', 'Simge gelince oyun oradan açılır. Bir kez indikten sonra tek kişilik maçlar internetsiz de oynanır.')); dugmeler(k, [['Tamam', pencereKapat, 1]]); });
  };
  /* sürüm: yenisi arka planda iner, inince uyarı çıkar; maç ve oda sırasında beklenir */
  async function hazir(w) { bekleyen = w; try { const m = await (await fetch('surum.js?taze=' + Date.now(), { cache: 'no-store' })).text(); not = JSON.parse(m.match(/SURUM\s*=\s*(\{[^}]*\})/)[1]); } catch (e) { not = null; } goster2(); }
  function goster2() { const g = bekleyen && !sonra && !gecti && Durum.ekran === 'baslik' && !Ag.rol && $('#pencere').hidden; if (g && kutu.hidden) { $('#surumN').textContent = not && not.no !== SURUM.no ? `Sürüm ${not.no}: ${not.yeni}` : 'Oyunun yenisi indi.'; } kutu.hidden = !g; }
  $('#guncelle').onclick = () => { if (!bekleyen) return; gecti = true; $('#guncelle').textContent = 'Güncelleniyor…'; bekleyen.postMessage('gec'); setTimeout(() => location.reload(), 4000); }; $('#sonraB').onclick = () => { sonra = true; Ses.cal('geri'); goster2(); };
  function izleK(w) { if (!w) return; const b = () => { if (w.state === 'installed' && navigator.serviceWorker.controller) hazir(w); }; w.addEventListener('statechange', b); b(); }
  function denetle() { if (!kayit || performance.now() - sonB < 5000) return; sonB = performance.now(); kayit.update().catch(() => { }); }
  if (acik) {
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (gecti) location.reload(); });
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { kayit = r; izleK(r.waiting); izleK(r.installing); r.addEventListener('updatefound', () => izleK(r.installing)); denetle(); }).catch(() => { });
    setInterval(denetle, 300000); setInterval(goster2, 700); addEventListener('online', denetle); document.addEventListener('visibilitychange', () => { if (!document.hidden) { sonra = false; denetle(); } });
  }
  return { denetle };
})();