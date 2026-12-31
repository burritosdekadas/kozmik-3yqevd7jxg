/* Kozmik Smaç - internetten maç.
   Maçı kuran cihaz hesaplar; ötekiler tuşlarını yollar, sahanın durumunu alıp gösterir. Hesap, isim ve kod istenmez: linke dokunan girer.
   Yol 1 (aktarma): iki ücretsiz ortak MQTT sunucusu; her ağda, mobil internette de çalışır. Yol 2 (doğrudan): cihazlar birbirini görebilirse arkadan kurulur, daha hızlıdır.
   Aktarmadan geçen her şey linkteki anahtarla şifrelenir; sunucu yalnız anlamsız veri görür. */
'use strict';
/* küçük MQTT 3.1.1 istemcisi: koparsa kendiliğinden yeniden bağlanır */
function Hat(url, anahtar, konular, al, acildi) {
  const te = new TextEncoder(), td = new TextDecoder(), H = { url, hazir: false, hizli: /hivemq/.test(url) }, abone = new Set(konular); let ws = null, tb = new Uint8Array(0), son = 0, ping = 0, bit = false, z = 0, gid = Promise.resolve(), gel = Promise.resolve(), sayac = 0, bas = 0;
  const st = s => { const b = te.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
  const yaz = (tip, bas_, govde) => { if (!ws || ws.readyState !== 1) return; const g = govde || new Uint8Array(0); let n = bas_.length + g.length; const l = [tip]; do { let x = n & 127; n >>= 7; if (n) x |= 128; l.push(x); } while (n); const o = new Uint8Array(l.length + bas_.length + g.length); o.set(l); o.set(bas_, l.length); o.set(g, l.length + bas_.length); try { ws.send(o); } catch (e) { } };
  const abo = k => { sayac = sayac % 60000 + 1; yaz(0x82, [sayac >> 8, sayac & 255, ...st(k), 0]); };
  function ac() {
    if (bit) return; clearTimeout(z); kes(); H.hazir = false; tb = new Uint8Array(0); bas = performance.now(); ping = 0; let w; try { w = ws = new WebSocket(url, 'mqtt'); } catch (e) { z = setTimeout(ac, 3000); return; } w.binaryType = 'arraybuffer';
    w.onopen = () => yaz(0x10, [...st('MQTT'), 4, 2, 0, 40, ...st('ks' + Math.random().toString(36).slice(2, 14))]);
    w.onclose = () => { if (ws !== w) return; H.hazir = false; ws = null; if (!bit) z = setTimeout(ac, 1200 + Math.random() * 1200); };
    w.onmessage = e => { son = performance.now(); ping = 0; const y = new Uint8Array(e.data), n = new Uint8Array(tb.length + y.length); n.set(tb); n.set(y, tb.length); tb = n; while (paket()); };
  }
  function paket() {
    if (tb.length < 2) return false; let i = 1, k = 0, c = 0; for (; ;) { if (i >= tb.length || i > 5) return false; const x = tb[i++]; k += (x & 127) * 2 ** c; c += 7; if (!(x & 128)) break; } if (tb.length < i + k) return false; const t = tb[0] >> 4, b = tb.slice(i, i + k); tb = tb.slice(i + k);
    if (t === 2 && b[1] === 0) { H.hazir = true; abone.forEach(abo); if (acildi) acildi(H); }
    else if (t === 3) { const l = b[0] << 8 | b[1], konu = td.decode(b.subarray(2, 2 + l)), v = b.slice(2 + l); if (v.length > 28 && v.length < 20000) gel = gel.then(() => crypto.subtle.decrypt({ name: 'AES-GCM', iv: v.subarray(0, 12), additionalData: te.encode(konu) }, anahtar, v.subarray(12))).then(d => { if (bit) return; d = new Uint8Array(d); al(H, konu, d[0] ? d.slice(1).buffer : td.decode(d.subarray(1))); }).catch(() => { }); }
    return true;
  }
  function kes() { if (!ws) return; const w = ws; ws = null; w.onclose = w.onmessage = w.onopen = null; try { w.close(); } catch (e) { } }
  H.yolla = (konu, m) => { if (!H.hazir) return; const iki = typeof m !== 'string'; if (iki && ws && ws.bufferedAmount > 40000) return; /* hat tıkalıysa eski görüntü biriktirilmez */ const v = iki ? new Uint8Array(m) : te.encode(m), a = new Uint8Array(v.length + 1); a[0] = iki ? 1 : 0; a.set(v, 1); const iv = crypto.getRandomValues(new Uint8Array(12)); gid = gid.then(() => crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: te.encode(konu) }, anahtar, a)).then(s => { const g = new Uint8Array(12 + s.byteLength); g.set(iv); g.set(new Uint8Array(s), 12); yaz(0x30, st(konu), g); }).catch(() => { }); };
  H.dinle = (k, v) => { if (v === abone.has(k)) return; if (v) { abone.add(k); if (H.hazir) abo(k); } else { abone.delete(k); if (H.hazir) { sayac = sayac % 60000 + 1; yaz(0xA2, [sayac >> 8, sayac & 255, ...st(k)]); } } };
  /* telefon uykudan dönünce ölü bağlantı açık görünebilir: yanıt gelmezse yenilenir */
  H.yokla = acele => { const t = performance.now(); if (bit) return; if (!H.hazir) { if (ws && t - bas > 9000) ac(); else if (!ws && acele) ac(); return; } if (ping) { if (t - ping > 4000) ac(); return; } if (acele || t - son > 12000) { ping = t; yaz(0xC0, []); } };
  const zs = setInterval(() => H.yokla(false), 1000); H.kapat = () => { bit = true; H.hazir = false; clearInterval(zs); clearTimeout(z); kes(); }; ac(); return H;
}
const Ag = (() => {
  const OZEL_M = 'Bu özel sayfa dışarıya bağlanamıyor. İnternetten maç, oyunun kendi adresinde açılır.', SNO = self.SURUM.no, SUNUCU = ['wss://broker.hivemq.com:8884/mqtt', 'wss://broker.emqx.io:8084/mqtt'], ICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }, { urls: 'stun:stun.cloudflare.com:3478' }] };
  const MOD = ['normal', 'zipla', 'sut', 'cal', 'smac', 'asili', 'hrk', 'pas', 'servis', 'mans', 'parm', 'vur', 'blokV', 'dal'], TOP = ['elde', 'pas', 'sut', 'bos', 'olu', 'bekle', 'uc'], FAZ = ['giris', 'oyun', 'sayi', 'baslat', 'bitti'], FX = ['hiz', 'sendele', 'siki', 'sicak', 'egil', 'kanca', 'blok', 'cal', 'bak', 'baski', 'sikis'], BAS = 16, OY = 16;
  const HARF = 'abcdefghjkmnpqrstuvwxyz23456789', rast_ = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), x => HARF[x % HARF.length]).join('');
  /* sayfa yenilense de aynı kişi sayılır */
  const kim = (() => { let k = history.state && history.state.kim; if (!k) { k = rast_(10); try { history.replaceState({ kim: k }, ''); } catch (e) { } } return k; })();
  const A = { rol: null, kod: '', ben: 0, mac: false, oda: null, bag: [], bekle: false, durum() { }, girdi() { } }; let hatlar = [], secH = null, dogru = null, pcK = null, dogB = 0, dogN = 0, ol = [], sarili = false, gz = 0, sonVeri = 0, kopT = 0, anlik = [], tz = 0, say = [0, 0, 0, 0], bekci = 0, tik = 0, sonGitti = false, sira = 0, macId = 0, sonMac = null, oturum = 0, bosK = 0, gonK = 0, sonG = '', sonGt = 0, uyku = null, basK = 0;
  const kapali = () => /claude/.test(location.hostname), yaziya = o => typeof o === 'string' || o instanceof ArrayBuffer ? o : JSON.stringify(o), konu = x => 'kozmiksmac/' + A.kod.slice(0, 8) + '/' + x;
  const acikD = d => d && d.readyState === 'open', dcYolla = (d, m) => { try { d.send(m); return true; } catch (e) { return false; } };
  /* kuran -> bir kişi */
  const yolla = (b, o, aktar) => { const m = yaziya(o); if (!aktar && acikD(b.dc) && dcYolla(b.dc, m)) return; if (b.h) b.h.yolla(konu('c/' + b.kim), m); };
  /* kuran -> herkes: aktarmadakilere tek yayın yeter */
  const herkese = o => { const m = yaziya(o), h = new Set(); A.bag.forEach(b => { if (!(acikD(b.dc) && dcYolla(b.dc, m)) && b.h) h.add(b.h); }); h.forEach(x => x.yolla(konu('t'), m)); };
  /* kurandan başkası -> kuran */
  const kurana = (o, aktar) => { const m = JSON.stringify(Object.assign({ k: kim }, o)); if (!aktar && acikD(dogru) && dcYolla(dogru, m)) return; if (secH) secH.yolla(konu('h'), m); else hatlar.forEach(h => h.yolla(konu('h'), m)); };
  async function hatAc(konular, al, acildi) { const o = oturum; const ham = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('kozmik ' + A.kod)), an = await crypto.subtle.importKey('raw', ham, 'AES-GCM', false, ['encrypt', 'decrypt']); if (o !== oturum) return; hatlar.forEach(h => h.kapat()); hatlar = SUNUCU.map(u => Hat(u, an, konular, al, acildi)); }
  async function uyanik(v) { try { if (v && !uyku && navigator.wakeLock && !document.hidden) { uyku = await navigator.wakeLock.request('screen'); uyku.addEventListener('release', () => { uyku = null; }); if (!A.rol) uyku.release(); } else if (!v && uyku) uyku.release(); } catch (e) { } }
  document.addEventListener('visibilitychange', () => { if (document.hidden) return; hatlar.forEach(h => h.yokla(true)); if (A.rol) uyanik(true); }); addEventListener('online', () => hatlar.forEach(h => h.yokla(true)));
  addEventListener('pagehide', e => { if (!e.persisted && A.rol === 'kat') kurana({ t: 'cik' }); });

  /* ---------- oda ---------- */
  const bosKar = () => { const d = new Set(A.oda.oyn.concat(A.oda.bot).map(o => o.ch)); return (KADRO.find(k => k.aile && !d.has(k.id)) || KADRO.find(k => !d.has(k.id))).id; };
  const sayT = t => A.oda.oyn.filter(o => o.t === t).length;
  /* botlar: kuran ekler, çıkarır, değiştirir; gerçek oyuncu gelince yer açarlar */
  const yerT = t => A.oda.kisi - sayT(t) - A.oda.bot.filter(b => b.t === t).length, botKar = () => { const d = new Set(A.oda.oyn.concat(A.oda.bot).map(o => o.ch)), l = KADRO.filter(k => !d.has(k.id)); return l[Math.random() * l.length | 0].id; };
  function botDuzen() { for (const t of [0, 1]) while (yerT(t) < 0) { const i = A.oda.bot.map(b => b.t).lastIndexOf(t); if (i < 0) break; A.oda.bot.splice(i, 1); } }
  A.botMu = ch => !!(A.oda && A.oda.bot && A.oda.bot.some(b => b.ch === ch)); A.bos = t => yerT(t);
  A.botEkle = (t, ch) => { if (A.rol !== 'kur' || yerT(t) < 1 || A.oda.oyn.concat(A.oda.bot).some(o => o.ch === ch)) return false; A.oda.bot.push({ t, ch }); duyurOda(); return true; };
  A.botKoy = (ch, yeni) => { const b = A.rol === 'kur' && A.oda.bot.find(b => b.ch === ch); if (!b || A.oda.oyn.concat(A.oda.bot).some(o => o !== b && o.ch === yeni)) return false; b.ch = yeni; duyurOda(); return true; };
  A.botCikar = ch => { if (A.rol !== 'kur') return; A.oda.bot = A.oda.bot.filter(b => b.ch !== ch); duyurOda(); }; A.botDegis = ch => { const b = A.rol === 'kur' && A.oda.bot.find(b => b.ch === ch); if (!b) return; b.ch = botKar(); duyurOda(); return b.ch; };
  const macVar = () => A.mac && M && M.faz !== 'bitti';
  function odaM(b) { return { t: 'oda', v: SNO, oda: A.oda, no: b.no, id: macVar() ? macId : 0 }; }
  function duyurOda() { botDuzen(); A.oda.r = (A.oda.r || 0) + 1; A.bag.forEach(b => yolla(b, odaM(b))); uygula(); hatirla(); }
  function uygula() { const o = A.oda; if (!o) return; sporKoy(o.spor); Durum.kisi = o.kisi; Durum.sure = o.sure; Durum.zor = o.zor; const hep = o.oyn.concat(o.bot); Durum.A = hep.filter(x => !x.t).map(x => x.ch); Durum.B = hep.filter(x => x.t).map(x => x.ch); if (Durum.ekran === 'secim') secCiz(); }
  A.kendi = () => A.oda && A.oda.oyn.find(o => o.no === A.no); A.uygula = uygula;
  function istek(no, m) { const o = A.oda.oyn.find(x => x.no === no); if (!o) return; if (m.t === 'sec' && KADRO.some(k => k.id === m.ch) && !A.oda.oyn.some(x => x.ch === m.ch)) { const b = A.oda.bot.find(x => x.ch === m.ch); if (b) b.ch = botKar(); o.ch = m.ch; } if (m.t === 'takim' && (m.v === 0 || m.v === 1) && m.v !== o.t && sayT(m.v) < A.oda.kisi) o.t = m.v; duyurOda(); }
  const iste = m => A.rol === 'kur' ? istek(0, m) : kurana(m); A.sec = ch => iste({ t: 'sec', ch }); A.takim = v => iste({ t: 'takim', v });
  A.ayar = (a, v) => { if (A.rol !== 'kur' || a === 'kisi' && Math.max(sayT(0), sayT(1)) > v) return; A.oda[a] = v; duyurOda(); };
  /* kuran sayfası yanlışlıkla yenilenirse aynı linkle geri açılır */
  const hatirla = () => { if (A.rol === 'kur') try { sessionStorage.setItem('kozmik-kur', JSON.stringify({ kod: A.kod, z: Date.now(), oda: Object.assign({}, A.oda, { oyn: A.oda.oyn.filter(o => !o.no) }) })); } catch (e) { } }, unut = () => { try { sessionStorage.removeItem('kozmik-kur'); } catch (e) { } };
  A.eski = () => { try { const e = JSON.parse(sessionStorage.getItem('kozmik-kur')); return e && Date.now() - e.z < 9e5 && e.kod.length === 24 ? e : null; } catch (e) { return null; } };
  async function kur(eski) {
    ayril(); if (kapali()) { A.durum(OZEL_M); return; } if (!window.WebSocket || !window.crypto || !crypto.subtle) { A.durum('Bu tarayıcı internetten maçı desteklemiyor.'); return; } const o = ++oturum; A.durum('Maç kuruluyor…'); A.kod = eski ? eski.kod : rast_(24);
    const z = setTimeout(() => { if (o === oturum && !A.rol) { ayril(); A.durum('Bağlanılamadı. İnternetini kontrol edip yeniden dene.'); } }, 15000);
    hatAc([konu('h')], kurAl, () => { if (o !== oturum || A.rol) return; clearTimeout(z); A.rol = 'kur'; A.no = 0; sira = 1; A.bag = []; A.oda = eski ? eski.oda : { spor: Durum.spor, kisi: Durum.kisi > 4 ? 4 : Durum.kisi, sure: Durum.sure, zor: Durum.zor, oyn: [{ no: 0, t: 0, ch: Durum.bak }], bot: [] }; A.oda.r = Date.now() % 1e6; Durum.mod = 'online'; bekciKur(); uyanik(true); ekran('secim'); hatirla(); A.girdi('kur'); });
  }
  function kurAl(h, k, d) { if (A.rol !== 'kur' || typeof d !== 'string' || d.length > 12000) return; let m; try { m = JSON.parse(d); } catch (e) { return; } if (!m || typeof m.k !== 'string' || m.k.length > 20) return; const b = A.bag.find(x => x.kim === m.k); if (m.t === 'sel') return selam(h, b, m); if (!b) { h.yolla(konu('c/' + m.k), '{"t":"yok"}'); return; } b.h = h; isle(b, m); }
  function selam(h, b, m) {
    const cevap = x => h.yolla(konu('c/' + m.k), JSON.stringify(x)); if (m.v !== SNO) return cevap({ t: 'surum' });
    if (b) { b.h = h; if (!m.d) b.dc = null; b.son = performance.now(); if (macVar() && m.id !== macId && macaAl(b)) duyurOda(); else yolla(b, odaM(b), true); return; }
    if (A.oda.oyn.length >= A.oda.kisi * 2) return cevap({ t: 'dolu' });
    b = { kim: m.k, h, dc: null, pc: null, no: sira++, son: performance.now(), say: null, i: -1 }; A.bag.push(b); A.oda.oyn.push({ no: b.no, t: sayT(0) <= sayT(1) ? 0 : 1, ch: bosKar() }); macaAl(b); Ses.cal('sec'); duyurOda();
  }
  function isle(b, m) { b.son = performance.now(); if (m.t === 'g') tuslar(b, m.g); else if (m.t === 'cik') cikan(b); else if (m.t === 'rtc') cevapla(b, m.s); else if (m.t === 'dogK') b.dc = null; else if (m.t === 'sec' || m.t === 'takim') istek(b.no, m); }
  /* süren maçta yer varsa: önce çıkan birinin oyuncusu, yoksa bir bot yeni gelene verilir */
  function macaAl(b) {
    const o = A.oda.oyn.find(x => x.no === b.no); if (!o || !macVar()) return false; const dolu = new Set(A.bag.filter(x => x !== b).map(x => x.i)); let h = b.i > 0 ? M.insan[b.i] : M.insan.find(x => x.i > 0 && !dolu.has(x.i));
    if (!h) { const n = t => M.insan.filter(x => x.t === t && (!x.i || dolu.has(x.i))).length, p = M.oyn.filter(q => q.insan == null).sort((q, r) => n(q.t) - n(r.t))[0]; if (!p || M.insan.length >= girdi.length) return false; h = { i: M.insan.length, t: p.t, p: null }; M.insan.push(h); kontrol(h, p); herkese({ t: 'yeni', i: h.i, takim: h.t, ch: p.ch.id }); }
    b.i = h.i; b.say = null; Object.assign(girdi[h.i], bosGirdi(), { bosta: 99 }); o.t = h.t; o.ch = h.p.ch.id; A.oda.bot = A.oda.bot.filter(x => x.ch !== o.ch); sonMac.insan = M.insan.map(x => ({ takim: x.t, ch: x.p.ch.id })); yolla(b, Object.assign({}, sonMac, { ben: b.i }), true); Olay.duyur(h.p.ch.ad + ' maça katıldı!', '#8ff5e4', 2, 1); return true;
  }
  function cikan(b) { const i = A.bag.indexOf(b); if (i < 0) return; A.bag.splice(i, 1); A.oda.oyn = A.oda.oyn.filter(o => o.no !== b.no); if (A.mac && b.i > 0) { Object.assign(girdi[b.i], bosGirdi(), { bosta: 99 }); Olay.duyur('Bir oyuncu çıktı, yerine bilgisayar oynuyor', '#fff3df', 2.5, 1); } if (b.pc) try { b.pc.close(); } catch (e) { } duyurOda(); }

  /* ---------- linkle giriş ---------- */
  async function kat(kod) {
    ayril(); if (kapali()) { A.durum(OZEL_M); return; } if (!window.WebSocket || !window.crypto || !crypto.subtle) { A.durum('Bu tarayıcı internetten maçı desteklemiyor.'); return; } oturum++; A.kod = kod; sonVeri = 0; kopT = performance.now(); A.durum('Maça giriliyor…'); bekciKur(); katHat();
  }
  const katHat = () => { basK = performance.now(); hatAc([konu('c/' + kim), konu('t')], katAl, h => h.yolla(konu('h'), selamM())); };
  const selamM = () => JSON.stringify({ k: kim, t: 'sel', v: SNO, id: macId, d: acikD(dogru) ? 1 : 0 });
  function katAl(h, k, d) { if (secH && h !== secH && h.hizli && !secH.hizli && k !== konu('t')) { const e = secH; secH = h; hatlar = [h]; if (acikD(dogru)) h.dinle(konu('t'), false); setTimeout(() => e.kapat(), 300); } /* yavaş sunucudan hızlısına geçilir */ if (secH ? h !== secH : k === konu('t')) return; if (!secH) { if (typeof d !== 'string' || !h.hizli && performance.now() - basK < 2500) return; /* hızlı sunucu yeğlenir */ const m = JSON.parse(d); if (m.t !== 'oda' && m.t !== 'mac') { mesaj(m); return; } secH = h; if (h.hizli) { hatlar.forEach(x => { if (x !== h) x.kapat(); }); hatlar = [h]; } } veri(d); }
  function veri(d) { sonVeri = performance.now(); if (kopT) { kopT = 0; if (A.bekle) { A.bekle = false; if (Durum.ekran === 'secim') secCiz(); } } if (typeof d !== 'string') { if (A.mac && d.byteLength % 4 === 0) anlikAl(new Float32Array(d)); return; } let m; try { m = JSON.parse(d); } catch (e) { return; } mesaj(m); }
  function mesaj(m) {
    if (m.t === 'n') { if (!A.oda) return; if (m.id && m.id !== macId || m.r !== A.oda.r) { if (++bosK > 1) { bosK = 0; hatlar.forEach(h => h.yolla(konu('h'), selamM())); } } else bosK = 0; if (!m.id && macVar() && ++tik > 3) { tik = 0; A.odayaDon(); } else if (m.id) tik = 0; }
    else if (m.t === 'yok') hatlar.forEach(h => h.yolla(konu('h'), selamM()));
    else if (m.t === 'kapandi') koptu('Maçı kuran çıktı.'); else if (m.t === 'dolu') { ayril(); A.durum('Bu maçta boş yer kalmamış. Biri çıkarsa linke yeniden dokunabilirsin.'); }
    else if (m.t === 'surum') { const g = !!A.rol; ayril(); if (g) ekran('baslik'); A.durum('Oyun sürümleri farklı. İkiniz de oyunu kapatıp açın, Güncelle tuşu çıkarsa basın, sonra linke yeniden dokunun.'); }
    else if (m.t === 'oda') { A.oda = m.oda; A.no = m.no; if (!A.rol) { A.rol = 'kat'; Durum.mod = 'online'; uyanik(true); dogB = performance.now() - 17000; if (!A.mac) ekran('secim'); A.girdi('kat'); } else uygula(); }
    else if (m.t === 'mac') { const ilk = !A.rol; if (ilk) { A.rol = 'kat'; Durum.mod = 'online'; uyanik(true); dogB = performance.now() - 14000; } macId = m.id; A.ben = m.ben; macAc(m); if (ilk) A.girdi('kat'); }
    else if (m.t === 'yeni') { if (M && A.mac && m.i === M.insan.length) { const h = { i: m.i, t: m.takim, p: null }; M.insan.push(h); kontrol(h, M.takim[m.takim].find(p => p.ch.id === m.ch)); if (h.p) Olay.duyur(h.p.ch.ad + ' maça katıldı!', '#8ff5e4', 2, 1); } }
    else if (m.t === 'rtc') { if (pcK && pcK.signalingState === 'have-local-offer') pcK.setRemoteDescription({ type: 'answer', sdp: m.s }).catch(() => { }); }
    else if (m.t === 'ol' && A.mac) olaylar(m.l); else if (m.t === 'son' && A.mac && M) M.oyn.forEach((q, i) => { [q.ist.sayi, q.ist.rib, q.ist.cal, q.ist.blok] = m.ist[i]; });
  }

  /* ---------- doğrudan yol: olursa hızlanır, olmazsa aktarma sürer ---------- */
  const topla = pc => new Promise(r => { if (pc.iceGatheringState === 'complete') return r(); const z = setTimeout(r, 2000); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(z); r(); } }); });
  async function dogrudan() {
    if (!window.RTCPeerConnection || A.yalnizAktar) return; dogB = performance.now(); dogN++; birak(); const pc = pcK = new RTCPeerConnection(ICE), dc = pc.createDataChannel('o'); dc.binaryType = 'arraybuffer';
    dc.onopen = () => { if (pcK !== pc) return; dogru = dc; if (secH) secH.dinle(konu('t'), false); }; dc.onmessage = e => { if (pcK === pc) veri(e.data); }; const b = () => { if (pcK === pc) birak(true); }; dc.onclose = b; pc.onconnectionstatechange = () => { if (/failed|disconnected|closed/.test(pc.connectionState)) b(); };
    try { await pc.setLocalDescription(await pc.createOffer()); await topla(pc); if (pcK === pc) kurana({ t: 'rtc', s: pc.localDescription.sdp }, true); } catch (e) { b(); }
  }
  function birak(haber) { const p = pcK; pcK = null; if (dogru || haber) { dogru = null; if (secH) { secH.dinle(konu('t'), true); kurana({ t: 'dogK' }, true); } } if (p) { p.onconnectionstatechange = null; try { p.close(); } catch (e) { } } }
  async function cevapla(b, s) {
    if (!window.RTCPeerConnection || typeof s !== 'string') return; if (b.pc) { const e = b.pc; b.pc = b.dc = null; try { e.close(); } catch (x) { } } const pc = b.pc = new RTCPeerConnection(ICE), k = () => { if (b.pc === pc) b.dc = null; };
    pc.ondatachannel = e => { const d = e.channel; d.binaryType = 'arraybuffer'; d.onopen = () => { if (b.pc === pc) b.dc = d; }; if (d.readyState === 'open') d.onopen(); d.onclose = k; d.onmessage = x => { if (b.pc !== pc || A.rol !== 'kur' || !A.bag.includes(b) || typeof x.data !== 'string' || x.data.length > 400) return; let m; try { m = JSON.parse(x.data); } catch (y) { return; } isle(b, m); }; }; pc.onconnectionstatechange = () => { if (/failed|disconnected|closed/.test(pc.connectionState)) k(); };
    try { await pc.setRemoteDescription({ type: 'offer', sdp: s }); await pc.setLocalDescription(await pc.createAnswer()); await topla(pc); if (b.pc === pc) yolla(b, { t: 'rtc', s: pc.localDescription.sdp }, true); } catch (e) { k(); }
  }
  A.yol = () => A.rol === 'kat' ? acikD(dogru) ? 'dogrudan' : secH && secH.hizli ? 'aktarma' : 'aktarma-yavas' : A.bag.map(b => acikD(b.dc) ? 'dogrudan' : 'aktarma').join();

  function koptu(m) { const v = !!A.rol; ayril(); if (!v) { A.durum(m); return; } ekran('baslik'); pencere(k => { k.append(el('h2', '', 'Bağlantı koptu'), el('p', '', m)); dugmeler(k, [['Tamam', pencereKapat, 1]]); }); }
  function ayril() {
    clearInterval(bekci); oturum++; const h = hatlar; if (A.rol === 'kur') { herkese({ t: 'kapandi' }); unut(); } else if (A.rol) kurana({ t: 'cik' }); const p = [pcK, ...A.bag.map(b => b.pc)]; hatlar = []; secH = dogru = pcK = null; setTimeout(() => { h.forEach(x => x.kapat()); p.forEach(x => { try { if (x) x.close(); } catch (e) { } }); }, 500);
    A.rol = null; A.mac = false; A.oda = null; A.bag = []; A.bekle = false; anlik = []; ol = []; macId = 0; sonMac = null; kopT = dogN = bosK = tik = 0; uyanik(false); if (Durum.mod === 'online') Durum.mod = 'tek';
  }
  function bekciKur() {
    clearInterval(bekci); let once_ = performance.now(), n = 0; bekci = setInterval(() => {
      const t = performance.now(), ara_ = t - once_; once_ = t; n++; if (ara_ > 5000) { A.bag.forEach(b => { b.son += ara_; }); if (kopT) kopT += ara_; } /* bu cihaz uyumuşsa ötekiler suçlu sayılmaz */
      if (A.rol === 'kur') { A.bag.slice().forEach(b => { const s = t - b.son; if (s > 5000 && A.mac && b.i > 0) Object.assign(girdi[b.i], bosGirdi(), { bosta: 99 }); if (s > (macVar() ? 45000 : 120000)) cikan(b); }); if (n % 2) herkese({ t: 'n', r: A.oda.r, id: macVar() ? macId : 0 }); if (n % 20 === 0) hatirla(); return; }
      if (A.rol && n % 2) kurana({ t: 'n' }); if (dogru && t - sonVeri > 3500) birak(true); if (secH && !secH.hizli && n % 3 === 0) hatlar.forEach(h => { if (h.hizli) h.yolla(konu('h'), selamM()); });
      if (A.rol && !kopT && t - sonVeri > 7000) { kopT = t; A.bekle = true; birak(); secH = null; dogN = 0; katHat(); if (Durum.ekran === 'secim') secCiz(); }
      if (kopT) { if (n % 2) hatlar.forEach(h => h.yolla(konu('h'), selamM())); if (!A.rol && t - kopT > 9000) A.durum(hatlar.some(h => h.hazir) ? 'Maçı kuran bekleniyor. Oyunu açınca kendiliğinden girersin.' : 'İnternete bağlanılıyor…'); if (t - kopT > (A.rol ? 120000 : 9e5)) koptu('Maçı kuran cihazdan uzun süredir yanıt gelmiyor.'); }
      else if (A.rol && !dogru && secH && dogN < 3 && t - dogB > 18000) dogrudan();
    }, 1000);
  }

  /* ---------- maç ---------- */
  function baslat() {
    if (A.rol !== 'kur') return; sarla(); const o = A.oda, hep = o.oyn.concat(o.bot), dolu = new Set(hep.map(x => x.ch)), bos = karistir(KADRO.filter(k => !dolu.has(k.id))).map(k => k.id), tk = [0, 1].map(t => { const l = hep.filter(x => x.t === t).map(x => x.ch); while (l.length < o.kisi) l.push(bos.pop()); return l; });
    macId = 1 + Math.random() * 1e9 | 0; const m = sonMac = { t: 'mac', id: macId, A: tk[0], B: tk[1], insan: o.oyn.map(x => ({ takim: x.t, ch: x.ch })), sure: o.sure, zor: o.zor, spor: o.spor, forma: Durum.forma }; A.bag.forEach(b => { b.i = o.oyn.findIndex(x => x.no === b.no); b.say = null; yolla(b, Object.assign({}, m, { ben: b.i })); }); A.ben = 0; macAc(m);
  }
  function macAc(m) { A.mac = false; anlik = []; ol = []; say = [0, 0, 0, 0]; sonGitti = false; gz = 0; sporKoy(m.spor); Durum.A = m.A; Durum.B = m.B; Durum.sure = m.sure; Durum.zor = m.zor; if (Array.isArray(m.forma) && m.forma.length === 2 && m.forma[0] !== m.forma[1] && m.forma.every(i => Number.isInteger(i) && FORMA[i])) { Durum.forma = m.forma; formaKoy(m.forma); } macKurEkran(m.insan, true); M.uzak = A.rol === 'kat'; A.mac = true; sonVeri = performance.now(); boyut(); }
  function tuslar(b, g) { const G = girdi[b.i]; if (!A.mac || !G || !Array.isArray(g)) return; G.mx = sinir(+g[0] || 0, -1, 1); G.mz = sinir(+g[1] || 0, -1, 1); G.a = !!g[2]; const n = g.slice(3, 7); if (b.say) ['aBas', 'bBas', 'cBas', 'dBas'].forEach((k, i) => { if (n[i] !== b.say[i]) G[k] = true; }); else ['aBas', 'bBas', 'cBas', 'dBas'].forEach((k, i) => { if (n[i]) G[k] = true; }); b.say = n; }
  /* ses, parçacık ve yazılar kurucuda kaydedilip öteki cihazlarda aynen oynatılır */
  function sarla() { if (sarili) return; sarili = true; const s = (o, ad, k, f) => { const e = o[ad]; o[ad] = (...a) => { if (A.rol === 'kur' && A.mac && ol.length < 80 && (!f || f(a))) ol.push([k, ...a]); return e.apply(o, a); }; }; s(Ses, 'cal', 0, a => !['sec', 'geri', 'dolu'].includes(a[0])); s(Ses, 'soyle', 1); s(Toz, 'at', 2, a => a[0] > 2); s(Halka, 'at', 3); s(Arena, 'cos', 4); s(Olay, 'duyur', 5); }
  const OYNAT = [(...a) => Ses.cal(...a), (...a) => Ses.soyle(...a), (...a) => Toz.at(...a), (...a) => Halka.at(...a), v => Arena.cos(v), (...a) => Olay.duyur(...a)]; const olaylar = l => l.forEach(([k, ...a]) => { const f = OYNAT[k]; if (f) try { f(...a.map(x => x === null ? undefined : x)); } catch (e) { } });
  /* aktarma sunucusu saniyede az ileti kaldırır: oraya görüntünün yarısı ya da dörtte biri gider */
  function kareYolla(m) { gonK++; const h = new Set(); A.bag.forEach(b => { if (!(acikD(b.dc) && dcYolla(b.dc, m)) && b.h && gonK % (b.h.hizli ? 2 : 4) === 0) h.add(b.h); }); h.forEach(x => x.yolla(konu('t'), m)); }
  const pay = () => acikD(dogru) ? .07 : secH && secH.hizli ? .17 : .32; // görüntü bu kadar geriden, ama kesintisiz izlenir
  function gonder(dt) { // kurucu: saniyede 30 kez sahanın durumu
    gz += dt; if (gz < 1 / 31 || !A.bag.length) { if (!A.bag.length) ol.length = 0; return; } gz = 0; const T = M.top, n = M.oyn.length, d = new Float32Array(BAS + n * OY);
    d.set([M.zaman, FAZ.indexOf(M.faz), M.ft, M.sure, M.altin ? 1 : 0, M.skor[0], M.skor[1], M.bas || 0, M.sars || 0, T.x, T.y, T.z, TOP.indexOf(T.mod) * 32 + (T.sahip ? M.oyn.indexOf(T.sahip) + 1 : 0), M.voley ? T.hx : 0, M.voley ? Voley.paket() : T.mod === 'pas' ? M.oyn.indexOf(T.alici) + 1 : 0, M.voley ? T.hz : 0]);
    M.oyn.forEach((p, i) => { let f = 0; FX.forEach((k, j) => { if (p.fx[k] > 0) f |= 1 << j; }); d.set([p.x, p.z, p.y, p.vx, p.vz, p.yon, MOD.indexOf(p.mod), p.mt, p.faz, p.enerji, f, p.olcek, p.sek || 0, (p.birak ? 1 : 0) | (p.sm && p.sm.guclu ? 2 : 0) | p.tip << 2 | p.hri + 1 << 5 | (p.yan > 0 ? 512 : 0), p.elS, p.u], BAS + i * OY); });
    if (M.faz === 'bitti' && !sonGitti) { sonGitti = true; herkese({ t: 'son', ist: M.oyn.map(p => [p.ist.sayi, p.ist.rib, p.ist.cal, p.ist.blok]) }); } if (ol.length) { herkese({ t: 'ol', l: ol }); ol = []; } kareYolla(d.buffer);
  }
  function anlikAl(d) { if (!M || d.length !== BAS + M.oyn.length * OY) return; if (!anlik.length) tz = d[0] - pay(); else if (d[0] <= anlik[anlik.length - 1][0]) return; anlik.push(d); if (anlik.length > 12) anlik.shift(); }
  function izle(dt) { // katılan: tuşları yolla, iki durum arasını yumuşat
    girdiOku(); const G = girdi[0]; ['aBas', 'bBas', 'cBas', 'dBas'].forEach((k, i) => { if (G[k]) { say[i]++; G[k] = false; } }); gz += dt; const dy = acikD(dogru); if (gz > (dy ? 1 / 31 : secH && secH.hizli ? .06 : .13)) { const g = [+G.mx.toFixed(2), +G.mz.toFixed(2), G.a ? 1 : 0, ...say], q = g.join(), t = performance.now(); if (dy || q !== sonG || t - sonGt > 500) { gz = 0; sonG = q; sonGt = t; kurana({ t: 'g', g }); } }
    if (!anlik.length) return; const son = anlik[anlik.length - 1]; if (M.faz !== 'bitti' && performance.now() - sonVeri > 2500) Olay.duyur('Bağlantı bekleniyor…', '#fff3df', .6, 1);
    tz += dt; const fark = son[0] - pay() - tz; tz += Math.abs(fark) > .5 ? fark : fark * Math.min(1, dt * 5); while (anlik.length > 2 && anlik[1][0] <= tz) anlik.shift(); const a = anlik[0], b = anlik[1] || a, u = b === a ? 1 : sinir((tz - a[0]) / Math.max(.001, b[0] - a[0]), 0, 1.25), L = i => a[i] + (b[i] - a[i]) * u, T = M.top, fz = M.faz;
    M.zaman = Math.max(M.zaman, tz); M.faz = FAZ[b[1]]; M.ft = b[2]; M.sure = b[3]; M.altin = !!b[4]; M.bas = b[7]; M.sars = b[8]; [0, 1].forEach(t => { if (M.skor[t] !== b[5 + t]) { M.skor[t] = b[5 + t]; Arena.potalar[t ? 0 : 1].sal = 1; Olay.skor(t); } }); const sicra = Math.hypot(b[9] - a[9], b[11] - a[11]) > 4; T.x = sicra ? b[9] : L(9); T.y = sicra ? b[10] : L(10); T.z = sicra ? b[11] : L(11); T.mod = TOP[b[12] >> 5]; T.sahip = M.oyn[(b[12] & 31) - 1] || null; if (M.voley) { T.hx = b[13]; T.hz = b[15]; Voley.ac(b[14]); M.kaz = M.bas; } else { T.iz = b[13]; T.alici = M.oyn[b[14] - 1] || null; }
    M.oyn.forEach((p, i) => { const k = BAS + i * OY, isi = Math.hypot(b[k] - a[k], b[k + 1] - a[k + 1]) > 3; p.x = isi ? b[k] : L(k); p.z = isi ? b[k + 1] : L(k + 1); p.y = L(k + 2); p.vx = b[k + 3]; p.vz = b[k + 4]; const f = ((b[k + 5] - a[k + 5] + Math.PI) % TAU + TAU) % TAU - Math.PI; p.yon = a[k + 5] + f * Math.min(1, u); p.mod = MOD[b[k + 6]]; p.mt = a[k + 6] === b[k + 6] && b[k + 7] >= a[k + 7] ? L(k + 7) : b[k + 7]; p.faz = L(k + 8); p.enerji = b[k + 9]; p.sek = L(k + 12); const by = b[k + 13]; p.birak = !!(by & 1); p.sm = { guclu: !!(by & 2) }; p.tip = by >> 2 & 7; p.hri = (by >> 5 & 15) - 1; p.yan = by & 512 ? 1 : -1; p.elS = L(k + 14); p.u = b[k + 15] >= a[k + 15] ? L(k + 15) : b[k + 15];
      FX.forEach((ad, j) => { p.fx[ad] = b[k + 10] >> j & 1; }); izler(p, Math.hypot(p.vx, p.vz), p.y <= 0, dt); });
    if (M.faz === 'bitti' && fz !== 'bitti') Olay.bitti();
  }
  A.odayaDon = () => { A.mac = false; ekran('secim'); }; A.yon = () => A.mac && M && M.insan[A.ben] && M.insan[A.ben].t ? -1 : 1; A.baglanti = () => location.href.split('#')[0] + '#mac=' + A.kod;
  return Object.assign(A, { kur, kat, ayril, baslat, gonder, izle });
})();
