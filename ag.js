/* Kozmik Smaç - internetten maç.
   Odayı kuran cihaz maçı hesaplar; ötekiler tuşlarını yollar, sahanın durumunu alıp gösterir.
   Buluşma PeerJS'in ücretsiz sunucusuyla, oyun verisi tarayıcıdan tarayıcıya gider. Hesap ve isim istenmez. */
'use strict';
const Ag = (() => {
  const OZEL_M = 'Bu özel sayfa dışarıya bağlanamıyor. İnternetten maç, oyunun kendi adresinde açılacak.', SNO = self.SURUM.no, ON = 'kozmiksmac-', HARF = 'ABCDEFGHJKLMNPRSTUVYZ23456789', ICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }, { urls: 'stun:stun.cloudflare.com:3478' }] };
  const MOD = ['normal', 'zipla', 'sut', 'cal', 'smac', 'asili', 'hrk', 'pas', 'servis', 'mans', 'parm', 'vur', 'blokV', 'dal'], TOP = ['elde', 'pas', 'sut', 'bos', 'olu', 'bekle', 'uc'], FAZ = ['giris', 'oyun', 'sayi', 'baslat', 'bitti'], FX = ['hiz', 'sendele', 'siki', 'sicak', 'egil', 'kanca', 'blok', 'cal', 'bak', 'baski', 'sikis'], BAS = 16, OY = 16;
  const A = { rol: null, kod: '', ben: 0, mac: false, oda: null, bag: [], durum() { } }; let peer = null, con = null, ol = [], sarili = false, gz = 0, sonVeri = 0, anlik = [], tz = 0, say = [0, 0, 0, 0], bekci = 0, sonGitti = false, sira = 0;
  const yolla = (c, o) => { try { if (c && c.open) c.send(typeof o === 'string' || o instanceof ArrayBuffer ? o : JSON.stringify(o)); } catch (e) { } }, herkese = o => { const m = typeof o === 'string' || o instanceof ArrayBuffer ? o : JSON.stringify(o); A.bag.forEach(b => yolla(b.c, m)); };
  const kapali = () => /claude/.test(location.hostname);
  function kitaplik() { return window.Peer ? Promise.resolve() : new Promise((t, r) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js'; s.onload = t; s.onerror = () => r(new Error('kitaplik')); document.head.append(s); }); }
  const HATA = { 'peer-unavailable': 'Bu kodla açık bir oda bulunamadı. Kodu kontrol et.', 'browser-incompatible': 'Bu tarayıcı internetten maçı desteklemiyor.' }, hataM = e => HATA[e && e.type] || 'Buluşma yerine bağlanılamadı. İnternetini kontrol edip yeniden dene.';

  /* ---------- oda ---------- */
  const bosKar = () => { const d = new Set(A.oda.oyn.concat(A.oda.bot).map(o => o.ch)); return (KADRO.find(k => k.aile && !d.has(k.id)) || KADRO.find(k => !d.has(k.id))).id; };
  const sayT = t => A.oda.oyn.filter(o => o.t === t).length;
  /* botlar: kuran ekler, çıkarır, değiştirir; gerçek oyuncu gelince yer açarlar */
  const yerT = t => A.oda.kisi - sayT(t) - A.oda.bot.filter(b => b.t === t).length, botKar = () => { const d = new Set(A.oda.oyn.concat(A.oda.bot).map(o => o.ch)), l = KADRO.filter(k => !d.has(k.id)); return l[Math.random() * l.length | 0].id; };
  function botDuzen() { for (const t of [0, 1]) while (yerT(t) < 0) { const i = A.oda.bot.map(b => b.t).lastIndexOf(t); if (i < 0) break; A.oda.bot.splice(i, 1); } }
  A.botMu = ch => !!(A.oda && A.oda.bot && A.oda.bot.some(b => b.ch === ch)); A.bos = t => yerT(t);
  A.botEkle = (t, hepsi) => { if (A.rol !== 'kur') return; do { if (yerT(t) < 1) break; A.oda.bot.push({ t, ch: botKar() }); } while (hepsi); duyurOda(); };
  A.botKoy = (ch, yeni) => { const b = A.rol === 'kur' && A.oda.bot.find(b => b.ch === ch); if (!b || A.oda.oyn.concat(A.oda.bot).some(o => o !== b && o.ch === yeni)) return false; b.ch = yeni; duyurOda(); return true; };
  A.botCikar = ch => { if (A.rol !== 'kur') return; A.oda.bot = A.oda.bot.filter(b => b.ch !== ch); duyurOda(); }; A.botDegis = ch => { const b = A.rol === 'kur' && A.oda.bot.find(b => b.ch === ch); if (!b) return; b.ch = botKar(); duyurOda(); return b.ch; };
  function duyurOda() { botDuzen(); A.bag.forEach(b => yolla(b.c, { t: 'oda', v: SNO, oda: A.oda, no: b.no })); uygula(); }
  function uygula() { const o = A.oda; if (!o) return; sporKoy(o.spor); Durum.kisi = o.kisi; Durum.sure = o.sure; Durum.zor = o.zor; const hep = o.oyn.concat(o.bot); Durum.A = hep.filter(x => !x.t).map(x => x.ch); Durum.B = hep.filter(x => x.t).map(x => x.ch); if (Durum.ekran === 'secim') secCiz(); }
  A.kendi = () => A.oda && A.oda.oyn.find(o => o.no === A.no); A.uygula = uygula;
  function istek(no, m) { const o = A.oda.oyn.find(x => x.no === no); if (!o) return; if (m.t === 'sec' && KADRO.some(k => k.id === m.ch) && !A.oda.oyn.some(x => x.ch === m.ch)) { const b = A.oda.bot.find(x => x.ch === m.ch); if (b) b.ch = botKar(); o.ch = m.ch; } if (m.t === 'takim' && (m.v === 0 || m.v === 1) && m.v !== o.t && sayT(m.v) < A.oda.kisi) o.t = m.v; duyurOda(); }
  const iste = m => A.rol === 'kur' ? istek(0, m) : yolla(con, m); A.sec = ch => iste({ t: 'sec', ch }); A.takim = v => iste({ t: 'takim', v });
  A.ayar = (a, v) => { if (A.rol !== 'kur' || a === 'kisi' && Math.max(sayT(0), sayT(1)) > v) return; A.oda[a] = v; duyurOda(); };
  async function kur() {
    ayril(); if (kapali()) { A.durum(OZEL_M); return; } A.durum('Oda kuruluyor…'); try { await kitaplik(); } catch (e) { A.durum(hataM(e)); return; } let dene = 0;
    const ac = () => { const kod = Array.from({ length: 5 }, () => HARF[Math.random() * HARF.length | 0]).join(''), p = peer = new Peer(ON + kod, { config: ICE }), z = setTimeout(() => { if (peer === p && !A.rol) { ayril(); A.durum(hataM()); } }, 15000);
      p.on('open', () => { if (peer !== p || A.rol) return; clearTimeout(z); A.rol = 'kur'; A.kod = kod; A.no = 0; sira = 1; A.bag = []; A.oda = { spor: Durum.spor, kisi: Durum.kisi > 4 ? 4 : Durum.kisi, sure: Durum.sure, zor: Durum.zor, oyn: [{ no: 0, t: 0, ch: Durum.bak }], bot: [] }; Durum.mod = 'online'; bekciKur(); ekran('secim'); });
      p.on('connection', c => { c.on('open', () => gelen(c)); }); p.on('disconnected', () => { if (peer === p && A.rol) setTimeout(() => { try { if (peer === p && p.disconnected && !p.destroyed) p.reconnect(); } catch (e) { } }, 2000); });
      p.on('error', e => { if (peer !== p || A.rol) return; clearTimeout(z); if (e.type === 'unavailable-id' && dene++ < 4) { p.destroy(); ac(); } else { ayril(); A.durum(hataM(e)); } }); }; ac();
  }
  function gelen(c) {
    if (A.oda.oyn.length >= A.oda.kisi * 2) { yolla(c, { t: 'dolu' }); setTimeout(() => c.close(), 800); return; }
    const b = { c, no: sira++, son: performance.now(), say: null, i: -1 }; A.bag.push(b); A.oda.oyn.push({ no: b.no, t: sayT(0) <= sayT(1) ? 0 : 1, ch: bosKar() });
    c.on('data', d => { b.son = performance.now(); if (typeof d !== 'string' || d.length > 400) return; let m; try { m = JSON.parse(d); } catch (e) { return; } if (m.t === 'g') tuslar(b, m.g); else if (m.t === 'cik') cikan(b); else if (A.bag.includes(b) && (m.t === 'sec' || m.t === 'takim')) istek(b.no, m); }); c.on('close', () => cikan(b)); Ses.cal('sec'); duyurOda();
  }
  function cikan(b) { const i = A.bag.indexOf(b); if (i < 0) return; A.bag.splice(i, 1); A.oda.oyn = A.oda.oyn.filter(o => o.no !== b.no); if (A.mac && b.i > 0) { Object.assign(girdi[b.i], bosGirdi(), { bosta: 99 }); Olay.duyur('Bir oyuncu çıktı, yerine bilgisayar oynuyor', '#fff3df', 2.5, 1); } try { b.c.close(); } catch (e) { } duyurOda(); }
  async function kat(kod) {
    ayril(); if (kapali()) { A.durum(OZEL_M); return; } kod = String(kod || '').toLocaleUpperCase('en').replace(/[^A-Z0-9]/g, ''); if (kod.length !== 5) { A.durum('Oda kodu 5 karakter olmalı.'); return; } A.durum('Odaya bağlanılıyor…'); try { await kitaplik(); } catch (e) { A.durum(hataM(e)); return; }
    const p = peer = new Peer({ config: ICE }), z = setTimeout(() => { if (peer === p && !A.rol) { ayril(); A.durum('Odaya bağlanılamadı. İki cihazın internet ağı doğrudan bağlantıya izin vermiyor olabilir.'); } }, 20000);
    p.on('error', e => { if (peer !== p || A.rol) return; clearTimeout(z); ayril(); A.durum(hataM(e)); });
    p.on('open', () => { if (peer !== p || con) return; const c = con = p.connect(ON + kod, { serialization: 'raw', reliable: true }); c.on('data', d => { if (con !== c) return; sonVeri = performance.now(); if (typeof d !== 'string') { if (A.mac) anlikAl(new Float32Array(d)); return; } let m; try { m = JSON.parse(d); } catch (e) { return; }
      if (m.t === 'kapandi') koptu('Odayı kuran çıktı.'); else if (m.t === 'dolu') { clearTimeout(z); ayril(); A.durum('Bu oda dolu.'); } else if (m.t === 'oda') { clearTimeout(z); if (m.v !== SNO) { ayril(); A.durum('Oyun sürümleri farklı. İkiniz de ana ekranda çıkan Güncelle düğmesine basın.'); return; } A.oda = m.oda; A.no = m.no; if (!A.rol) { A.rol = 'kat'; A.kod = kod; Durum.mod = 'online'; bekciKur(); ekran('secim'); } else uygula(); } else if (m.t === 'mac') { A.ben = m.ben; macAc(m); } else if (m.t === 'ol' && A.mac) olaylar(m.l); else if (m.t === 'son' && A.mac && M) M.oyn.forEach((q, i) => { [q.ist.sayi, q.ist.rib, q.ist.cal, q.ist.blok] = m.ist[i]; }); });
      c.on('close', () => { if (con === c) koptu('Odayı kuran çıktı ya da bağlantı koptu.'); }); });
  }
  function koptu(m) { if (!A.rol) return; ayril(); ekran('baslik'); pencere(k => { k.append(el('h2', '', 'Bağlantı koptu'), el('p', '', m)); dugmeler(k, [['Tamam', pencereKapat, 1]]); }); }
  function ayril() { clearInterval(bekci); const p = peer, eski = con; if (A.rol === 'kur') herkese({ t: 'kapandi' }); else if (A.rol) yolla(eski, { t: 'cik' }); peer = con = null; A.rol = null; A.mac = false; A.oda = null; A.bag = []; anlik = []; ol = []; if (Durum.mod === 'online') Durum.mod = 'tek'; if (p) setTimeout(() => { try { p.destroy(); } catch (e) { } }, 400); }
  function bekciKur() { clearInterval(bekci); sonVeri = performance.now(); bekci = setInterval(() => { const t = performance.now(); if (A.rol === 'kur') { A.bag.slice().forEach(b => { if (t - b.son > 20000) cikan(b); }); herkese('{"t":"n"}'); } else if (A.rol === 'kat') { yolla(con, '{"t":"n"}'); if (t - sonVeri > 20000) koptu('Odayı kuran cihazdan uzun süredir yanıt gelmiyor.'); } }, 2000); }

  /* ---------- maç ---------- */
  function baslat() {
    if (A.rol !== 'kur') return; sarla(); const o = A.oda, hep = o.oyn.concat(o.bot), dolu = new Set(hep.map(x => x.ch)), bos = karistir(KADRO.filter(k => !dolu.has(k.id))).map(k => k.id), tk = [0, 1].map(t => { const l = hep.filter(x => x.t === t).map(x => x.ch); while (l.length < o.kisi) l.push(bos.pop()); return l; });
    const m = { t: 'mac', A: tk[0], B: tk[1], insan: o.oyn.map(x => ({ takim: x.t, ch: x.ch })), sure: o.sure, zor: o.zor, spor: o.spor, forma: Durum.forma }; A.bag.forEach(b => { b.i = o.oyn.findIndex(x => x.no === b.no); b.say = null; yolla(b.c, Object.assign({ ben: b.i }, m)); }); A.ben = 0; macAc(m);
  }
  function macAc(m) { A.mac = false; anlik = []; ol = []; say = [0, 0, 0, 0]; sonGitti = false; gz = 0; sporKoy(m.spor); Durum.A = m.A; Durum.B = m.B; Durum.sure = m.sure; Durum.zor = m.zor; if (Array.isArray(m.forma) && m.forma.length === 2 && m.forma[0] !== m.forma[1] && m.forma.every(i => Number.isInteger(i) && FORMA[i])) { Durum.forma = m.forma; formaKoy(m.forma); } macKurEkran(m.insan, true); M.uzak = A.rol === 'kat'; A.mac = true; sonVeri = performance.now(); boyut(); }
  function tuslar(b, g) { const G = girdi[b.i]; if (!A.mac || !G || !Array.isArray(g)) return; G.mx = sinir(+g[0] || 0, -1, 1); G.mz = sinir(+g[1] || 0, -1, 1); G.a = !!g[2]; const n = g.slice(3, 7); if (b.say) ['aBas', 'bBas', 'cBas', 'dBas'].forEach((k, i) => { if (n[i] !== b.say[i]) G[k] = true; }); else ['aBas', 'bBas', 'cBas', 'dBas'].forEach((k, i) => { if (n[i]) G[k] = true; }); b.say = n; }
  /* ses, parçacık ve yazılar kurucuda kaydedilip öteki cihazlarda aynen oynatılır */
  function sarla() { if (sarili) return; sarili = true; const s = (o, ad, k, f) => { const e = o[ad]; o[ad] = (...a) => { if (A.rol === 'kur' && A.mac && ol.length < 80 && (!f || f(a))) ol.push([k, ...a]); return e.apply(o, a); }; }; s(Ses, 'cal', 0, a => !['sec', 'geri', 'dolu'].includes(a[0])); s(Ses, 'soyle', 1); s(Toz, 'at', 2, a => a[0] > 2); s(Halka, 'at', 3); s(Arena, 'cos', 4); s(Olay, 'duyur', 5); }
  const OYNAT = [(...a) => Ses.cal(...a), (...a) => Ses.soyle(...a), (...a) => Toz.at(...a), (...a) => Halka.at(...a), v => Arena.cos(v), (...a) => Olay.duyur(...a)]; const olaylar = l => l.forEach(([k, ...a]) => { const f = OYNAT[k]; if (f) try { f(...a.map(x => x === null ? undefined : x)); } catch (e) { } });
  function gonder(dt) { // kurucu: saniyede 30 kez sahanın durumu
    gz += dt; if (gz < 1 / 31 || !A.bag.length) { if (!A.bag.length) ol.length = 0; return; } gz = 0; const T = M.top, n = M.oyn.length, d = new Float32Array(BAS + n * OY);
    d.set([M.zaman, FAZ.indexOf(M.faz), M.ft, M.sure, M.altin ? 1 : 0, M.skor[0], M.skor[1], M.bas || 0, M.sars || 0, T.x, T.y, T.z, TOP.indexOf(T.mod) * 32 + (T.sahip ? M.oyn.indexOf(T.sahip) + 1 : 0), M.voley ? T.hx : 0, M.voley ? Voley.paket() : T.mod === 'pas' ? M.oyn.indexOf(T.alici) + 1 : 0, M.voley ? T.hz : 0]);
    M.oyn.forEach((p, i) => { let f = 0; FX.forEach((k, j) => { if (p.fx[k] > 0) f |= 1 << j; }); d.set([p.x, p.z, p.y, p.vx, p.vz, p.yon, MOD.indexOf(p.mod), p.mt, p.faz, p.enerji, f, p.olcek, p.sek || 0, (p.birak ? 1 : 0) | (p.sm && p.sm.guclu ? 2 : 0) | p.tip << 2 | p.hri + 1 << 5 | (p.yan > 0 ? 512 : 0), p.elS, p.u], BAS + i * OY); });
    if (M.faz === 'bitti' && !sonGitti) { sonGitti = true; herkese({ t: 'son', ist: M.oyn.map(p => [p.ist.sayi, p.ist.rib, p.ist.cal, p.ist.blok]) }); } if (ol.length) { herkese({ t: 'ol', l: ol }); ol = []; } herkese(d.buffer);
  }
  function anlikAl(d) { if (!M || d.length !== BAS + M.oyn.length * OY) return; if (!anlik.length) tz = d[0] - .07; anlik.push(d); if (anlik.length > 12) anlik.shift(); }
  function izle(dt) { // katılan: tuşları yolla, iki durum arasını yumuşat
    girdiOku(); const G = girdi[0]; ['aBas', 'bBas', 'cBas', 'dBas'].forEach((k, i) => { if (G[k]) { say[i]++; G[k] = false; } }); gz += dt; if (gz > 1 / 31) { gz = 0; yolla(con, { t: 'g', g: [+G.mx.toFixed(2), +G.mz.toFixed(2), G.a ? 1 : 0, ...say] }); }
    if (!anlik.length) return; const son = anlik[anlik.length - 1]; if (M.faz !== 'bitti' && performance.now() - sonVeri > 2500) Olay.duyur('Bağlantı bekleniyor…', '#fff3df', .6, 1);
    tz += dt; const fark = son[0] - .07 - tz; tz += Math.abs(fark) > .5 ? fark : fark * Math.min(1, dt * 5); while (anlik.length > 2 && anlik[1][0] <= tz) anlik.shift(); const a = anlik[0], b = anlik[1] || a, u = b === a ? 1 : sinir((tz - a[0]) / Math.max(.001, b[0] - a[0]), 0, 1.25), L = i => a[i] + (b[i] - a[i]) * u, T = M.top, fz = M.faz;
    M.zaman = Math.max(M.zaman, tz); M.faz = FAZ[b[1]]; M.ft = b[2]; M.sure = b[3]; M.altin = !!b[4]; M.bas = b[7]; M.sars = b[8]; [0, 1].forEach(t => { if (M.skor[t] !== b[5 + t]) { M.skor[t] = b[5 + t]; Arena.potalar[t ? 0 : 1].sal = 1; Olay.skor(t); } }); const sicra = Math.hypot(b[9] - a[9], b[11] - a[11]) > 4; T.x = sicra ? b[9] : L(9); T.y = sicra ? b[10] : L(10); T.z = sicra ? b[11] : L(11); T.mod = TOP[b[12] >> 5]; T.sahip = M.oyn[(b[12] & 31) - 1] || null; if (M.voley) { T.hx = b[13]; T.hz = b[15]; Voley.ac(b[14]); M.kaz = M.bas; } else { T.iz = b[13]; T.alici = M.oyn[b[14] - 1] || null; }
    M.oyn.forEach((p, i) => { const k = BAS + i * OY, isi = Math.hypot(b[k] - a[k], b[k + 1] - a[k + 1]) > 3; p.x = isi ? b[k] : L(k); p.z = isi ? b[k + 1] : L(k + 1); p.y = L(k + 2); p.vx = b[k + 3]; p.vz = b[k + 4]; const f = ((b[k + 5] - a[k + 5] + Math.PI) % TAU + TAU) % TAU - Math.PI; p.yon = a[k + 5] + f * Math.min(1, u); p.mod = MOD[b[k + 6]]; p.mt = a[k + 6] === b[k + 6] && b[k + 7] >= a[k + 7] ? L(k + 7) : b[k + 7]; p.faz = L(k + 8); p.enerji = b[k + 9]; p.sek = L(k + 12); const by = b[k + 13]; p.birak = !!(by & 1); p.sm = { guclu: !!(by & 2) }; p.tip = by >> 2 & 7; p.hri = (by >> 5 & 15) - 1; p.yan = by & 512 ? 1 : -1; p.elS = L(k + 14); p.u = b[k + 15] >= a[k + 15] ? L(k + 15) : b[k + 15];
      FX.forEach((ad, j) => { p.fx[ad] = b[k + 10] >> j & 1; }); izler(p, Math.hypot(p.vx, p.vz), p.y <= 0, dt); });
    if (M.faz === 'bitti' && fz !== 'bitti') Olay.bitti();
  }
  A.odayaDon = () => { A.mac = false; ekran('secim'); }; A.yon = () => A.mac && M && M.insan[A.ben] && M.insan[A.ben].t ? -1 : 1; A.baglanti = () => /^https?:/.test(location.protocol) ? location.href.split('#')[0] + '#oda=' + A.kod : A.kod;
  return Object.assign(A, { kur, kat, ayril, baslat, gonder, izle });
})();
