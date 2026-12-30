/* Kozmik Smaç - telefona indirme ve sürüm uyarısı */
'use strict';
const Kur = (() => {
  const acik = 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost') && !/claude/.test(location.hostname), kurulu = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true, elma = /iPhone|iPad|iPod/.test(navigator.userAgent) || /Mac/.test(navigator.platform || '') && navigator.maxTouchPoints > 1;
  let istem = null, kayit = null, bekleyen = null, gecti = false, sonra = false, not = null, sonB = 0; const dug = $('#indirB'), kutu = $('#surumK');
  $('#surumY').textContent = 'Sürüm ' + SURUM.no; dug.hidden = !acik || kurulu; dug.querySelector('span').textContent = TEL ? 'Telefona indir' : 'Bilgisayara indir';
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); istem = e; }); addEventListener('appinstalled', () => { dug.hidden = true; istem = null; if (Durum.ekran === 'baslik') pencere(k => { const r = el('img', 'simgeR'); r.src = 'simge-192.png'; r.alt = ''; k.append(r, el('h2', '', 'Oyun indi!'), el('p', '', TEL ? 'Kozmik Smaç simgesi birazdan telefonunda görünür. Bundan sonra oyunu oradan aç.' : 'Bundan sonra oyunu simgesinden aç.')); dugmeler(k, [['Tamam', pencereKapat, 1]]); }); });
  const CIZ = { pay: '<path d="M12 15V3m-4 4 4-4 4 4M8 10H5v11h14V10h-3"/>', art: '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8m-4-4h8"/>', nok: '<path d="M12 5v.01M12 12v.01M12 19v.01" stroke-width="4"/>', in: '<path d="M12 4v11m-4-4 4 4 4-4M5 20h14"/>' }, adim = (l, ic, m) => { const e = el('li'); if (ic) { const s = el('i'); s.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + CIZ[ic] + '</svg>'; e.append(s); } e.append(el('span', '', m)); l.append(e); };
  dug.onclick = async () => {
    Ses.cal('sec'); if (istem) { const i = istem; istem = null; try { await i.prompt(); await i.userChoice; return; } catch (e) { } }
    pencere(k => { const r = el('img', 'simgeR'); r.src = 'simge-192.png'; r.alt = ''; k.append(r, el('h2', '', TEL ? 'Telefona indir' : 'Bilgisayara indir')); const l = el('ol', 'adim');
      (elma ? [['pay', 'Safari\'de Paylaş düğmesine bas. Görünmüyorsa önce üç noktaya bas.'], ['art', '"Ana Ekrana Ekle"yi seç.'], ['', 'Sağ üstteki "Ekle"ye bas.']] : TEL ? [['nok', 'Chrome\'da sağ üstteki üç noktaya bas.'], ['in', '"Ana ekrana ekle" ya da "Uygulamayı yükle"yi seç.'], ['', '"Yükle"ye bas.']] : [['in', 'Chrome ya da Edge\'de adres çubuğunun sağındaki yükleme simgesine bas.'], ['', '"Yükle"yi seç.']]).forEach(a => adim(l, ...a));
      k.append(l, el('p', '', 'Simge gelince oyunu oradan aç. Tek kişilik maçlar internetsiz de oynanır.')); dugmeler(k, [['Tamam', pencereKapat, 1]]); });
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