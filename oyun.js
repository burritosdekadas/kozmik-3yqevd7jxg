/* Kozmik Smaç - maçın kuralları, yapay zekâ ve özel hareketler */
'use strict';
const sinir = (v, a, b) => Math.max(a, Math.min(b, v)), rast = (a = 1, b) => b == null ? Math.random() * a : a + Math.random() * (b - a), uzak = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const ZOR = [{ ad: 'Kolay', hiz: .84, cal: .28, blok: .22, sut: -.1, insan: .14, oz: .25 }, { ad: 'Normal', hiz: .94, cal: .6, blok: .5, sut: 0, insan: .06, oz: .6 }, { ad: 'Zor', hiz: 1.02, cal: 1.05, blok: .8, sut: .08, insan: 0, oz: 1.1 }];
const YON = [1, -1]; // 0. takım sağdaki potaya atar
let M = null; // süren maç
const Olay = { duyur() { }, skor() { }, bitti() { }, geri() { } };

/* ---------- maçı kur / boşalt ---------- */
function macKur(o) { // {A:[ch], B:[ch], sure, zor, insan:[{takim}], gosteri}
  macSil(); const m = M = { o, zor: ZOR[o.zor == null ? 1 : o.zor], skor: [0, 0], sure: o.sure, faz: 'giris', ft: 0, zaman: 0, oyn: [], insan: [], sonTop: null, altin: false, gosteri: !!o.gosteri, kilit: !!o.kilit, sayan: 3, kapan: false };
  [o.A, o.B].forEach((l, t) => l.forEach((ch, i) => {
    const R = karakterYap(ch, t ? RENK.ay : RENK.gunes); sahne.add(R.kok);
    const p = { ch, t, i, R, x: 0, z: 0, y: 0, vx: 0, vz: 0, vy: 0, yon: t ? -Math.PI / 2 : Math.PI / 2, mod: 'normal', mt: 0, faz: rast(6), enerji: 25, fx: {}, insan: null, calB: 0, tutB: 0, hedef: {}, kd: rast(.5), nokta: i, el: 1, elS: 1, elT: 0, hri: -1, hrB: 0, yan: 1, tip: 0, u: 0, yk: 0, en: vucutEni(R), kolB: (R.b.kol || .75) * (R.olcu || 1), ist: { sayi: 0, rib: 0, cal: 0, blok: 0 }, boy: R.boy, olcek: 1, on: { mx: 0, mz: 0 } };
    efektTak(p); m.oyn.push(p);
  }));
  m.takim = [0, 1].map(t => m.oyn.filter(p => p.t === t));
  (o.insan || []).forEach((h, i) => { const k = { i, t: h.takim, p: null }; m.insan.push(k); kontrol(k, m.takim[k.t].filter(p => h.ch ? p.ch.id === h.ch : p.insan == null)[0]); });
  diz(null); m.top = { x: 0, y: 1, z: 0, vx: 0, vy: 0, vz: 0, mod: 'bekle', sahip: null, sek: 0, iz: 0 }; if (Arena.stat) Arena.stat(o.voley ? 'merkur' : 'titan'); if (o.voley) Voley.kur(m); Olay.skor(); return m;
}
function macSil() { if (!M) return; M.oyn.forEach(p => { sahne.remove(p.R.kok); p.R.kok.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.map) { o.material.map.dispose(); o.material.dispose(); } }); sahne.remove(p.e.kok); }); topGolge.visible = false; M = null; topAg.visible = false; }
const E_G = { halka: new THREE.RingGeometry(.52, .68, 34), ok: new THREE.ConeGeometry(.2, .34, 4), yer: new THREE.PlaneGeometry(1, 1) };
/* temas gölgesi: ayağın ve topun yere değdiği yer koyulaşır */
const golgeDoku = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.35, 'rgba(0,0,0,.62)'); g.addColorStop(.7, 'rgba(0,0,0,.16)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const golgeYap = () => { const m = new THREE.Mesh(E_G.yer, new THREE.MeshBasicMaterial({ map: golgeDoku, color: '#1c0d06', transparent: true, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = 1; return m; }, topGolge = golgeYap(); topGolge.visible = false; sahne.add(topGolge);
function efektTak(p) {
  const g = new THREE.Group(), B = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false }), e = { kok: g };
  e.ring = new THREE.Mesh(E_G.halka, B((p.t ? RENK.ay : RENK.gunes).f, .5)); e.ring.rotation.x = -Math.PI / 2; e.ring.position.y = .03;
  e.secili = new THREE.Mesh(new THREE.RingGeometry(.76, .92, 34), B('#ffffff', .95)); e.secili.rotation.x = -Math.PI / 2; e.secili.position.y = .035;
  e.ok = new THREE.Mesh(E_G.ok, new THREE.MeshBasicMaterial({ color: '#ffffff' })); e.ok.rotation.x = Math.PI;
  e.ayak = [golgeYap(), golgeYap()]; e.alt = golgeYap(); g.add(e.ring, e.secili, e.ok, e.alt, ...e.ayak); sahne.add(g); p.e = e;
}
function kontrol(h, p) { if (h.p && M.kilit || !p || h.p === p || p.insan != null) return; if (h.p) h.p.insan = null; h.p = p; p.insan = h.i; Olay.skor(); }
function diz(veren) { // başlangıç dizilişi
  for (const t of [0, 1]) M.takim[t].forEach((p, i) => { const n = M.takim[t].length; p.x = -YON[t] * (2 + (i ? 2.4 : -.6) + (i > 2 ? 2.5 : 0)); p.z = i ? (i % 2 ? 1 : -1) * (n > 3 && i > 2 ? 2.2 : 3.4) : 0; p.y = 0; p.vx = p.vz = 0; p.yon = t ? -Math.PI / 2 : Math.PI / 2; });
}
const potaX = t => YON[t] * SAHA.px, ozgur = p => p.mod === 'normal', dusuk = p => p.fx.sendele > 0;
const yakinlar = (p, r) => M.takim[1 - p.t].filter(q => uzak(p, q) < r);
function enYakin(l, o) { let b = null, d = 1e9; for (const q of l) { const u = uzak(q, o); if (u < d) { d = u; b = q; } } return b; }

/* top bizde değilken oyuncu kendiliğinden topa en yakın arkadaşa geçer; elle değiştirince bir süre karışmaz */
function otoSec(h) {
  const T = M.top, p = h.p; if (M.kilit || M.faz !== 'oyun' || !p || T.sahip && T.sahip.t === h.t || T.mod === 'pas' && T.veren && T.veren.t === h.t || M.zaman < (h.oto || 0) || !ozgur(p) && !dusuk(p) || p.y > .05) return;
  const o = T.mod === 'pas' && T.alici ? T.alici : T.mod === 'sut' && T.atan ? { x: potaX(T.atan.t), z: 0 } : T, u = uzak(p, o); if (M.insan.some(k => k !== h && k.t === h.t && uzak(k.p, o) < u)) return;
  const b = enYakin(M.takim[h.t].filter(q => q.insan == null && !dusuk(q)), o); if (b && uzak(b, o) < u - .8) { kontrol(h, b); h.oto = M.zaman + .6; }
}
/* ---------- top ---------- */
function topVer(p, nasil) {
  const T = M.top, eski = M.sonTop; if (T.sahip === p) return; T.sahip = p; T.mod = 'elde'; T.alici = null; T.iz = 0; M.sonTop = p; p.topT = M.zaman; if (p.mod === 'cal') p.mod = 'normal';
  const degisti = !eski || eski.t !== p.t; if (degisti) M.koru = Math.max(M.koru || 0, M.zaman + .45);
  const biz = M.insan.filter(h => h.t === p.t); if (biz.length && p.insan == null) kontrol(biz.find(h => h.p === eski) || biz.slice().sort((a, b) => uzak(a.p, p) - uzak(b.p, p))[0], p);
  if (degisti) for (const h of M.insan) if (h.t !== p.t) enYakinaGec(h);
}
function enYakinaGec(h, hedef) { const o = hedef || M.top.sahip || M.top, l = M.takim[h.t].filter(p => p.insan == null && !dusuk(p)); const b = enYakin(l, o); if (b && (hedef === undefined ? uzak(b, o) < uzak(h.p, o) - .6 : true)) kontrol(h, b); }
function topBirak(vx, vy, vz) { const T = M.top; if (T.sahip) T.sahip.tutB = M.zaman + .5; T.sahip = null; T.mod = 'bos'; T.vx = vx; T.vy = vy; T.vz = vz; T.iz = 0; }
/* pas: top iki elle göğse çekilir, sonra itilir. tip: 0 göğüs, 1 yerden, 2 baş üstü */
function pasAt(p, q, o = {}) { if (!q || p.mod === 'pas') return; const d = uzak(p, q), y = enYakinR(p), u = y ? uzak(y, p) - p.en - y.en : 9; p.mod = 'pas'; p.mt = 0; p.zp = 0; p.birak = false; p.ps = { q, o }; p.tip = o.havada || d > 7.5 ? 2 : u < 1.2 && d < 6.5 && d > 2.5 ? 1 : 0; }
function pasBirak(p) {
  let { q, o } = p.ps; if (dusuk(q)) q = pasHedef(p); if (!q) { p.mod = 'normal'; return; } const T = M.top; p.birak = true; T.sahip = null; T.mod = 'pas'; T.alici = q; T.veren = p; T.pt = 0; T.kesin = o.kesin ? 1 : 0; T.havada = o.havada ? 1 : 0; T.gecen = new Set(); T.risk = (p.zorP || 0) > M.zaman ? .3 : 0; T.ptip = p.tip; T.py = T.y; T.pd = Math.max(.6, uzak(T, q)); T.psek = 0;
  p.tutB = M.zaman + .35; Ses.cal('pas'); if (p.insan != null && q.insan == null) kontrol(M.insan[p.insan], q);
}
function pasHedef(p) { const l = M.takim[p.t].filter(q => q !== p && !dusuk(q)), mx = p.on.mx, mz = p.on.mz, m = Math.hypot(mx, mz); let b = null, s = -1e9; for (const q of l) { const d = uzak(p, q), c = m > .3 ? ((q.x - p.x) * mx + (q.z - p.z) * mz) / (d * m || 1) : 0, a = Math.min(3, uzak(q, enYakin(M.takim[1 - p.t], q))), v = c * 6 + a + (m > .3 ? 0 : (q.x - p.x) * YON[p.t] * .15) - d * .06; if (v > s) { s = v; b = q; } } return b; }

function sutOran(p, d, zaman) {
  let v = .93 - Math.max(0, d - 2) * .056 + (p.ch.sut - 3) * .065; if (d > 13) v = Math.min(v, .12 + p.ch.sut * .02); const sic = p.fx.sicak > 0, y = enYakin(M.takim[1 - p.t], p), u = y ? uzak(y, p) : 9;
  if (u < 2.6 && !dusuk(y) && !(y.fx.aldandi > 0)) v -= ((2.6 - u) * .19 + (y.y > .25 ? .1 : 0) + (y.fx.siki > 0 ? .1 : 0)) * (sic ? .25 : 1); if (sic && d < 13) v += .34; if (p.fx.bosluk > 0) v += .08;
  if (p.insan != null) v += M.zor.insan + (zaman > .36 && zaman < .53 ? .2 : 0); else if (!M.insan.some(h => h.t === p.t)) v += M.zor.sut; return sinir(v, .04, .97);
}
function sutBasla(p) { p.mod = 'sut'; p.mt = 0; p.vy = 0; p.zp = 5.4 + p.ch.smac * .22; p.birak = false; p.at = null; p.yon = Math.atan2(potaX(p.t) - p.x, -p.z); Ses.cal('zip'); }
function topuYolla(p, s, g, gir, puan) { const T = M.top, hx = potaX(p.t), c = { x: hx, y: SAHA.py + .1, z: 0 }; if (!gir) { const a = rast(TAU); c.x += Math.cos(a) * rast(.42, .66); c.z += Math.sin(a) * rast(.42, .66); if (Math.random() < .12) c.x -= YON[p.t] * .9; } T.g = g; T.p0 = [T.x, T.y, T.z]; T.v0 = [(c.x - T.x) / s, (c.y - T.y) / s + .5 * g * s, (c.z - T.z) / s]; T.s = s; T.t = 0; T.gir = gir; T.sahip = null; T.mod = 'sut'; T.atan = p; T.puan = puan; T.iz = 0; T.kesin = 0; p.tutB = M.zaman + .6; }
function sutAt(p) {
  const d = potaUz(p), o = sutOran(p, d, p.mt); topuYolla(p, .72 + d * .05, 14, Math.random() < o, d > SAHA.uc ? 3 : 2); p.birak = true;
  if (p.insan != null && p.at == null && p.mt > .36 && p.mt < .53) Olay.duyur('Mükemmel zamanlama!', '#8ff5e4', .8, 1); Ses.cal('sut');
}
const smacMenzil = p => 2.9 + p.ch.smac * .32, turnikeci = p => p.ch.smac < 3;
function smacBasla(p, o = {}) {
  const hx = potaX(p.t), Y = YON[p.t], d = potaUz(p), tip = p.tip = o.tip != null ? o.tip : turnikeci(p) || p.ch.smac === 3 && Math.random() < .45 ? 5 : [0, 0, 1, 4][Math.floor(rast(4))], yn = p.z || rast(-1, 1); p.mod = 'smac'; p.mt = 0; p.u = 0; p.hri = -1; p.el = 1;
  p.sm = { x: p.x, y: p.y, z: p.z, hx: tip === 6 ? hx + Y * .5 : hx - Y * (tip === 5 ? 1.05 : .62), hz: tip === 6 ? -Math.sign(yn) * 1.05 : tip === 5 ? sinir(p.z * .35, -.8, .8) : sinir(p.z * .18, -.35, .35), s: sinir(.42 + d * .052, .5, 1.15) + (tip === 6 ? .18 : 0), yay: tip > 4 ? .35 : .5 + d * .1 + (o.guclu ? .45 : 0), guclu: !!o.guclu, tip, puan: d > SAHA.uc && tip < 5 ? 3 : 2 };
  const y = yakinlar(p, 1.9).filter(q => !dusuk(q)).length; p.sm.zorlu = !o.guclu && y > 0 && Math.random() < (.36 - p.ch.smac * .045 + y * .06) * (p.insan != null ? .55 - M.zor.insan : 1); Ses.cal('zip'); M.yavas = tip < 5 && (o.guclu || d > 6) ? 1 : 0;
}
function sayi(p, n, smac) {
  const T = M.top, t = p.t, hx = potaX(t); M.skor[t] += n; const f0 = M.skor[t] - n - M.skor[1 - t], f1 = f0 + n; p.ist.sayi += n; p.enerji = Math.min(100, p.enerji + 22); M.takim[1 - t].forEach(q => q.enerji = Math.min(100, q.enerji + 8)); const pt = Arena.potalar[t ? 0 : 1]; pt.sal = smac ? 1.3 : 1;
  T.sahip = null; T.mod = 'olu'; T.x = hx; T.z = 0; T.y = SAHA.py - .2; T.vx = 0; T.vz = 0; T.vy = smac ? -9 : -3; T.iz = 0; M.faz = 'sayi'; M.ft = 0; M.bas = 1 - t; M.kahraman = p;
  Toz.at(smac ? 80 : 45, hx, SAHA.py, 0, [(t ? RENK.ay : RENK.gunes).forma, '#fff3df', (t ? RENK.ay : RENK.gunes).serit], { hiz: smac ? 9 : 6, boy: .42, omur: 1.3 }); Halka.at(hx, .02, 0, (t ? RENK.ay : RENK.gunes).f, smac ? 7 : 4.5); Arena.cos(smac ? 1.1 : .75); Ses.cal('sevinc', smac ? 1.3 : 1); if (smac) { Ses.cal('smac'); M.sars = .55; } else Ses.cal('file');
  const ad = p.ch.ad, l = smac ? [`${ad} smaçladı!`, `Uçtu ${ad}!`, `${ad}'dan bomba gibi smaç!`] : n > 2 ? [`${ad} üçlük attı!`, `Uzaklardan! ${ad}!`] : [`${ad} sayı!`, `Güzel basket, ${ad}!`]; const s = l[Math.floor(rast(smac ? 2 : l.length))]; Olay.duyur(s, t ? '#ff9ab8' : '#ffd95e', 1.7, 0, '+' + n); if (!M.gosteri) Ses.soyle(smac ? 'smac' : n > 2 ? 'uc' : 'iki', p.ch.id, 4, M.altin ? null : !f1 ? 'esit' : f0 <= 0 && f1 > 0 && M.skor[1 - t] ? 'one_' + (t ? RENK.ay : RENK.gunes).kod : null); Olay.skor(t);
  if (M.altin) M.sure = 0;
}

/* ---------- basketbol hareketleri ----------
   hamle: herkesin yapabildiği çalımlar. IMZA: çubuk dolunca karakterin kendi hareketi; büyü yok, hepsi gerçek basketbol. */
const HR = ['capraz', 'donus', 'geri', 'sirt', 'bacak', 'dur', 'calim', 'avrupa', 'post'], HS = { capraz: .46, donus: .62, geri: .42, sirt: .5, bacak: .5, dur: .72, calim: .6, avrupa: .64, post: 1.15 };
const egri = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }, potaUz = p => Math.hypot(potaX(p.t) - p.x, p.z), enYakinR = p => enYakin(M.takim[1 - p.t], p);
function hamle(p, ad, o = {}) {
  const hx = potaX(p.t) - p.x, l = Math.hypot(hx, p.z) || 1, fx = o.fx == null ? hx / l : o.fx, fz = o.fz == null ? -p.z / l : o.fz, y = enYakinR(p); let yan = o.yan || (y ? -Math.sign((y.x - p.x) * -fz + (y.z - p.z) * fx) : 0) || (Math.random() < .5 ? 1 : -1);
  if (Math.abs(p.z + fx * yan * 2.2) > SAHA.Z - .6 && Math.abs(p.z + fx * yan * 2.2) > Math.abs(p.z)) yan = -yan; // çizgiye doğru kaçma
  p.mod = 'hrk'; p.mt = 0; p.u = 0; p.hri = HR.indexOf(ad); p.yan = yan; p.hr = { ad, s: HS[ad], fx, fz, rx: -fz, rz: fx, yon0: Math.atan2(fx, fz), imza: !!o.imza, son: o.son, kir: false }; if (ad !== 'avrupa' && ad !== 'post' && ad !== 'calim' && ad !== 'dur' && ad !== 'geri') p.el = -yan; Ses.cal('gicir'); return true;
}
function hamleAdim(p, dt) {
  const H = p.hr, T = M.top; if (T.sahip !== p) { p.mod = 'normal'; return; } const u = p.u = Math.min(1, p.mt / H.s), K = .86 + p.ch.hiz * .055; let i = 0, y = 0, yon = H.yon0;
  if (H.ad === 'capraz' || H.ad === 'sirt') { if (u < .36) { i = 1.3; y = -2.3; } else { i = 4.4; y = 5.4; p.el = p.yan; } }
  else if (H.ad === 'donus') { i = 4.5; y = 4.6 * Math.sin(Math.PI * Math.min(1, u * 1.25)); yon -= p.yan * TAU * egri(u); if (u > .5) p.el = p.yan; }
  else if (H.ad === 'geri') i = u < .22 ? 2.4 : -7.2 * (1.1 - u * .75);
  else if (H.ad === 'bacak') { i = .5; y = u > .4 ? 1.6 : -.4; if (u > .3) p.el = p.yan; }
  else if (H.ad === 'dur') i = u < .58 ? .7 : 7.4;
  else if (H.ad === 'avrupa') { i = 5; y = u < .5 ? 4.6 : -4.4; }
  else if (H.ad === 'post') { i = 2.5; y = Math.sin(p.mt * 7) * .8; yon += Math.PI; }
  const k = 1 - Math.exp(-18 * dt), Y = p.yan; p.vx += ((H.fx * i + H.rx * y * Y) * K - p.vx) * k; p.vz += ((H.fz * i + H.rz * y * Y) * K - p.vz) * k;
  if (H.ad === 'donus') p.yon = yon; else yonel(p, yon, dt * 14); if (!H.kir && u > (H.ad === 'dur' ? .6 : .4) && H.ad !== 'post') { H.kir = true; ekarte(p, H); }
  if (u >= 1) { p.mod = 'normal'; p.hri = -1; p.hrB = M.zaman + .5; if (H.ad !== 'geri' && H.ad !== 'calim') p.fx.hiz = Math.max(p.fx.hiz || 0, H.imza ? 1.1 : .5); else p.fx.bosluk = 1; if (H.son) H.son(p); }
}
function yonel(p, h, k) { const f = ((h - p.yon + Math.PI) % TAU + TAU) % TAU - Math.PI; p.yon += f * Math.min(1, k); }
function ekarte(p, H) { // önündeki savunmacının dengesi bozulur
  const l = yakinlar(p, H.imza ? 3.4 : 2.5).filter(q => !dusuk(q) && q.y < .05 && q.mod !== 'smac' && q.mod !== 'asili').sort((a, b) => uzak(a, p) - uzak(b, p)).slice(0, H.imza ? 2 : 1); let n = 0;
  for (const q of l) { const s = .3 + (p.ch.hiz - q.ch.sav) * .07 + (p.insan != null ? .14 + M.zor.insan : 0) - (q.fx.siki > 0 ? .25 : 0) + (H.imza ? 1 : 0); if (Math.random() > s) continue; n++; if (H.ad === 'calim') { q.mod = 'zipla'; q.mt = 0; q.vy = 5.4; q.fx.aldandi = .9; Ses.cal('zip'); continue; } q.fx.sendele = H.imza ? 1.15 : .62; if (q.mod !== 'normal') q.mod = 'normal'; q.vx = -H.rx * p.yan * 3.2 - H.fx * .6; q.vz = -H.rz * p.yan * 3.2 - H.fz * .6; }
  if (n) { if (!M.gosteri && !H.imza && Math.random() < .5) Ses.soyle('gecti', p.ch.id, 1); Ses.cal('gicir'); if (H.imza) Arena.cos(.35); if (p.insan != null && !H.imza) Olay.duyur('Rakibini geçti!', '#fff3df', .7, 1); } return n;
}
function hamleSec(p, mx, mz) { // yöne göre çalım: yana çapraz, öne dönüş, geriye geri adım, dururken bacak arası
  if (M.zaman < p.hrB || !ozgur(p) || p.y > .05 || dusuk(p)) return false; const m = Math.hypot(mx, mz), hx = potaX(p.t) - p.x, l = Math.hypot(hx, p.z) || 1, fx = hx / l, fz = -p.z / l, y = enYakinR(p), u = y ? uzak(y, p) : 9;
  if (m < .3) return hamle(p, 'bacak'); const on = (mx * fx + mz * fz) / m, yn = (mx * -fz + mz * fx) / m; if (on < -.5) return hamle(p, 'geri'); const yan = Math.sign(yn) || 1; if (Math.abs(on) < .72) return hamle(p, Math.random() < .3 ? 'sirt' : 'capraz', { yan }); return u < 2.8 ? hamle(p, 'donus', { yan: Math.abs(yn) > .3 ? yan : 0 }) : hamle(p, 'dur', { fx: mx / m, fz: mz / m });
}
const hizli = (p, n) => p.fx.hiz = Math.max(p.fx.hiz || 0, n), sicakSut = (p, n = .34) => { p.fx.sicak = 1.3; sutBasla(p); p.at = n; };
const IMZA = { // t: h=top bizdeyken, s=savunmada. r: potaya en çok bu kadar uzakken
  gerisut: { t: 'h', r: 10.5, f: p => hamle(p, 'geri', { imza: 1, son: q => sicakSut(q) }) },
  yansut: { t: 'h', r: 10.5, f: p => hamle(p, 'capraz', { imza: 1, son: q => sicakSut(q) }) },
  egilme: { t: 'h', r: 9, f: p => { p.fx.egil = 1; sicakSut(p, .36); } },
  kanca: { t: 'h', r: 6.8, f: p => { p.fx.kanca = 1; sicakSut(p, .4); p.yon -= Math.PI / 2; } },
  calim: { t: 'h', r: 10, f: p => hamle(p, 'calim', { imza: 1, son: q => sicakSut(q) }) },
  degirmen: { t: 'h', r: 7.8, f: p => smacBasla(p, { guclu: 1, tip: 2 }) }, tur360: { t: 'h', r: 7.2, f: p => smacBasla(p, { guclu: 1, tip: 3 }) }, tomahawk: { t: 'h', r: 7.8, f: p => smacBasla(p, { guclu: 1, tip: 4 }) },
  avrupa: { t: 'h', r: 8.5, f: p => hamle(p, 'avrupa', { imza: 1, son: q => smacBasla(q, { guclu: 1, tip: 5 }) }) }, ters: { t: 'h', r: 7, f: p => { smacBasla(p, { guclu: 1, tip: 6 }); } },
  cift: { t: 'h', f: p => { const y = hamle(p, 'capraz', { imza: 1 }) && p.yan; p.hr.son = q => { hamle(q, 'capraz', { imza: 1, yan: -y }); }; } },
  sirtarka: { t: 'h', f: p => hamle(p, 'sirt', { imza: 1, son: q => hizli(q, 1.8) }) }, durkalk: { t: 'h', f: p => hamle(p, 'dur', { imza: 1, son: q => hizli(q, 1.8) }) }, topac: { t: 'h', f: p => hamle(p, 'donus', { imza: 1, son: q => hizli(q, 1.6) }) },
  post: { t: 'h', r: 8, f: p => hamle(p, 'post', { imza: 1, son: q => { if (potaUz(q) < 5.2) smacBasla(q, { guclu: 1, tip: 1 }); else { q.fx.egil = 1; sicakSut(q); } } }) },
  bakmadan: { t: 'h', f: p => { const q = pasHedef(p); if (!q) return false; p.fx.bak = .7; pasAt(p, q, { kesin: 1 }); q.fx.sicak = 3.2; q.kd = .1; } },
  havada: { t: 'h', f: p => { const q = M.takim[p.t].filter(q => q !== p && !dusuk(q) && ozgur(q) && potaUz(q) < 9.5).sort((a, b) => potaUz(a) - potaUz(b))[0]; if (!q) return false; pasAt(p, q, { kesin: 1, havada: 1 }); } },
  siki: { t: 's', f: p => { p.fx.siki = 5; hizli(p, .8); } }, blok: { t: 's', f: p => { p.fx.blok = 4.5; hizli(p, 1.2); const s = M.top.sahip; if (s && s.mod === 'sut' && !s.birak && uzak(p, s) < 3) tusA(p); } }, eller: { t: 's', f: p => { p.fx.cal = 5; hizli(p, .8); p.calB = 0; if (uzak(p, M.top.sahip) < p.en + M.top.sahip.en + 1.5) calDene(p); } },
};
function ozelKullan(p, mx = p.on.mx, mz = p.on.mz) {
  if (M.faz !== 'oyun' || dusuk(p) || !ozgur(p) || p.y > .05) return false; const T = M.top, O = IMZA[p.ch.ozel], bende = T.sahip === p, onda = T.sahip && T.sahip.t !== p.t && T.sahip.mod !== 'smac';
  if (p.enerji >= 100 && (O.t === 'h' ? bende : onda)) { if (O.r && potaUz(p) > O.r) { if (p.insan != null && M.zaman > (p.uyB || 0)) { p.uyB = M.zaman + 2; Olay.duyur(`${p.ch.ozAd} için potaya yaklaş`, '#fff3df', .9, 1); } } else if (O.f(p) !== false) { p.enerji = 0; Arena.cos(.3); Olay.duyur(`${p.ch.ad}: ${p.ch.ozAd}!`, p.ch.renk, 1.3); if (!M.gosteri) Ses.soyle('ozel', p.ch.id, 2); return true; } }
  if (bende) return hamleSec(p, mx, mz); if (p.insan != null && onda) return baskiBasla(p); if (onda && uzak(p, T.sahip) < 3.6 && M.zaman > p.hrB) { p.fx.siki = Math.max(p.fx.siki || 0, 1.1); p.hrB = M.zaman + 1.7; Ses.cal('gicir'); return true; } if (p.insan != null && (!T.sahip || onda) && M.zaman > p.hrB) { hizli(p, .7); p.hrB = M.zaman + 1.2; Ses.cal('gicir'); return true; } return false; // uzaktaysa topa doğru hızlanır
}
/* sıkıştırma: oyuncu topu taşıyanın önüne koşup yolunu keser; rakip yavaşlar, kısa sürede topu düşürür ya da aceleyle pas verir */
function baskiBasla(p) { if (M.zaman < (p.skB || 0)) return false; p.skB = M.zaman + 3.2; p.bk = 0; p.fx.baski = 2.2; p.fx.siki = Math.max(p.fx.siki || 0, 2.2); hizli(p, 2.2); const h = M.insan[p.insan]; if (h) h.oto = Math.max(h.oto || 0, M.zaman + 2.2); Ses.cal('gicir'); Halka.at(p.x, .02, p.z, '#ff9a3c', 2.6); Olay.duyur(`${p.ch.ad} sıkıştırıyor!`, '#ffc27a', .8, 1); return true; }
function baski(p, dt) {
  const T = M.top, s = T.sahip || (T.mod === 'pas' ? T.alici : null); if (!s || s.t === p.t || s.mod === 'smac' || M.faz !== 'oyun') { p.fx.baski = 0; return; } if (!ozgur(p) || p.y > .05 || dusuk(p)) return;
  const bx = potaX(s.t), hx = s.x + s.vx * .12, hz = s.z + s.vz * .12, l = Math.hypot(bx - hx, hz) || 1, ara = p.en + s.en + .5, dx = hx + (bx - hx) / l * ara - p.x, dz = hz - hz / l * ara - p.z, u = Math.hypot(dx, dz), k = u > .12 ? Math.min(1, u / .5) / u : 0; p.on.mx = dx * k; p.on.mz = dz * k;
  if (T.sahip !== s || uzak(p, s) > ara + 1 || s.y > .1) return; s.fx.sikis = .3; s.zorP = M.zaman + .5; if (s.insan == null) s.kd = Math.max(s.kd, .12); p.bk += dt; /* sıkışan rakip bir an ne yapacağını bilemez */ if (p.bk < .45 || M.zaman < (M.koru || 0) || s.mod === 'sut' || s.mod === 'pas') return; p.fx.baski = 0; p.enerji = Math.min(100, p.enerji + 8);
  if (Math.random() < .45 + p.ch.sav * .05 - s.ch.hiz * .03 + (s.insan == null ? M.zor.insan : 0)) { const n = uzak(p, s) || 1; p.ist.cal++; s.fx.sendele = .5; s.mod = 'normal'; topBirak((p.x - s.x) / n * 1.6, 3, (p.z - s.z) / n * 1.6); s.tutB = M.zaman + 1; Ses.cal('cal'); Arena.cos(.3); if (!M.gosteri) Ses.soyle('calma', p.ch.id, 3); Olay.duyur(`${p.ch.ad} topu düşürttü!`, '#ffc27a', 1.1, 1); }
  else if (s.insan == null && ozgur(s)) { const q = pasHedef(s); if (q) { s.zorP = M.zaman + .6; pasAt(s, q); Olay.duyur('Aceleyle pas verdi!', '#fff3df', .9, 1); } }
}
/* vücutlar katıdır: kimse kimsenin içine giremez, güçlü olan omuzla iter */
function vucutEni(R) {
  const b = new THREE.Box3(), c = new THREE.Box3(), atla = new Set([R.kolL, R.kolR, R.bacakL, R.bacakR]); R.kok.updateMatrixWorld(true); let w = 0; const gez = (o, k) => { if (atla.has(o) || !o.visible) return; if (o.isMesh && o.geometry) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); c.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); w = Math.max(w, Math.min(-c.min.x, c.max.x) * k); } o.children.forEach(e => gez(e, o === R.kafa || k < 1 ? .85 : 1)); }; gez(R.govde, 1); return sinir(w + .14, .46, .8);
}
const guc = p => (.6 + p.ch.sav * .13 + p.ch.smac * .13 + (p.mod === 'hrk' && p.hr.ad === 'post' ? 1.6 : 0) + (p.fx.siki > 0 ? .5 : 0)) * (dusuk(p) ? .4 : 1);
function cakisma() {
  const l = M.oyn, n = l.length; for (let t = 0; t < 4; t++) { let var_ = false; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const a = l[i], b = l[j]; if (Math.abs(a.y - b.y) > Math.min(a.boy, b.boy) * .85) continue; const r = a.en + b.en + (a.y > .25 || b.y > .25 ? .12 : .5); let dx = a.x - b.x, dz = a.z - b.z, d = Math.hypot(dx, dz); if (d >= r) continue; var_ = true; if (d < .001) { dx = .7; dz = .7; d = 1; }
    const sa = a.mod === 'smac' || a.mod === 'asili', sb = b.mod === 'smac' || b.mod === 'asili', ga = guc(a), gb = guc(b), ka = sa ? sb ? .5 : 0 : sb ? 1 : gb / (ga + gb), kb = 1 - ka, nx = dx / d, nz = dz / d, f = r - (d === 1 && r < 1 ? 0 : d); a.x += nx * f * ka; a.z += nz * f * ka; b.x -= nx * f * kb; b.z -= nz * f * kb;
    const v = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz; if (v < 0) { a.vx -= v * nx * ka; a.vz -= v * nz * ka; b.vx += v * nx * kb; b.vz += v * nz * kb; }
    for (const p of [a, b]) { p.x = sinir(p.x, -SAHA.X, SAHA.X); p.z = sinir(p.z, -SAHA.Z, SAHA.Z); } } if (!var_) break; }
}

/* ---------- tuşların karşılığı (insan ve yapay zekâ aynı yolu kullanır) ---------- */
function tusA(p) { // şut / smaç / zıpla
  if (dusuk(p) || !ozgur(p) || M.faz !== 'oyun') return; if (M.top.sahip === p) { const d = Math.hypot(potaX(p.t) - p.x, p.z), on = (potaX(p.t) - p.x) * YON[p.t] > -.2; if (d < smacMenzil(p) && on) { smacBasla(p); } else sutBasla(p); }
  else if (p.y < .05) { p.mod = 'zipla'; p.mt = 0; p.vy = (5.6 + p.ch.smac * .28) * (p.fx.blok > 0 ? 1.22 : 1); Ses.cal('zip'); }
}
function tusB(p) { // topla: pas. topsuz: çal
  if (dusuk(p) || M.faz !== 'oyun') return; const T = M.top; if (T.sahip === p) { if (ozgur(p) || p.mod === 'sut' && !p.birak) pasAt(p, pasHedef(p)); return; } if (!ozgur(p)) return;
  if (p.insan != null && (!T.sahip || T.sahip.t === p.t || uzak(p, T.sahip) > 3.4)) return; calDene(p); // oyuncu değiştirmenin kendi tuşu var
}
function calDene(p) {
  if (M.zaman < p.calB || !ozgur(p)) return; p.calB = M.zaman + (p.fx.cal > 0 ? .45 : .75); p.mod = 'cal'; p.mt = 0; p.cs = null; const s = M.top.sahip; if (!s || s.t === p.t) return; p.yon = Math.atan2(s.x - p.x, s.z - p.z);
  p.vx = Math.sin(p.yon) * 2.2; p.vz = Math.cos(p.yon) * 2.2; if (uzak(p, s) > p.en + s.en + 1.35 || s.y > .3 || s.mod === 'smac' || M.zaman < (M.koru || 0)) return;
  const sans = (.2 + p.ch.sav * .055 - s.ch.hiz * .015 + (p.insan != null ? .12 + M.zor.insan : 0) + (p.fx.cal > 0 ? .5 : 0)) * (s.mod === 'hrk' ? .4 : 1); if (Math.random() < sans) p.cs = s;
}
function calBitir(p) { // el topa değdiği an
  const s = p.cs, T = M.top; p.cs = null; if (T.sahip !== s || s.y > .3 || s.mod === 'smac' || uzak(p, s) > p.en + s.en + 1.6) return;
  p.ist.cal++; p.enerji = Math.min(100, p.enerji + 15); s.tutB = M.zaman + .9; s.fx.sendele = Math.max(s.fx.sendele || 0, .4); if (s.mod !== 'normal') s.mod = 'normal'; T.sahip = null; topVer(p); M.koru = M.zaman + .7; Ses.cal('cal'); if (!M.gosteri) Ses.soyle('calma', p.ch.id, 3); if (p.insan != null || s.insan != null) Olay.duyur(`${p.ch.ad} topu çaldı!`, '#fff3df', 1, 1);
}
/* ---------- yapay zekâ ---------- */
const NOKTA = [[7.6, 0], [5, 5.4], [5, -5.4], [1.4, 6.6], [2.6, -2.4], [8, 3.5], [8, -3.5]];
function zeka(p, dt) {
  const T = M.top, s = T.sahip, Y = YON[p.t], hx = potaX(p.t), rakip = M.takim[1 - p.t], g = p.on; g.mx = g.mz = 0; p.kd -= dt; let tx = p.x, tz = p.z, hizK = 1; const bot = !M.insan.some(h => h.t === p.t); if (M.faz === 'giris') return; // geri sayımda herkes yerinde
  if (M.faz === 'sayi' || M.faz === 'baslat') { const n = M.takim[p.t].length; if (p.t === M.bas) { tx = -Y * (p.i ? 6.5 - p.i * 1.6 : 11); tz = p.i ? (p.i % 2 ? 1 : -1) * 3.6 : 0; } else { tx = -Y * (3 + p.i * 1.3); tz = (p.i - (n - 1) / 2) * 3; } if (M.faz === 'sayi' && M.ft < 1.1) return; }
  else if (s === p) {
    const d = Math.hypot(hx - p.x, p.z), y = enYakin(rakip, p), u = y ? uzak(y, p) : 9; tx = hx - Y * .9; tz = 0;
    if (u < 2.8 && !dusuk(y) && (y.x - p.x) * Y > -.4) { const yan = p.z - y.z || (p.i % 2 ? 1 : -1); tz = p.z + Math.sign(yan) * 3.2; if (Math.abs(tz) > 7) tz = p.z - Math.sign(yan) * 3; }
    if (p.enerji >= 100 && p.kd < .1 && Math.random() < M.zor.oz * (bot ? 1 : .5)) ozelKullan(p);
    if (u < 2.7 && !dusuk(y) && ozgur(p) && M.zaman > p.hrB && Math.random() < dt * (.35 + p.ch.hiz * .13) * M.zor.oz * 1.4) { const sg = Math.sign(p.z - y.z) || 1; if (hamleSec(p, Math.random() < .5 ? Y * .5 : Math.random() < .6 ? Y : -Y * .6, Math.random() < .6 ? sg : sg * .2)) return; }
    if (p.kd <= 0 && ozgur(p)) {
      p.kd = rast(.28, .6); const bek = M.zaman - p.topT, sn = M.sure < 3 && !M.altin; if (d < smacMenzil(p) - .3 && Math.random() < .8) return tusA(p); const o = sutOran(p, d, 0);
      if (sn || d < 9.8 && o > .4 && u > 1.72 && Math.random() < .3 + p.ch.sut * .1 || bek > 6 && Math.random() < .45) { sutBasla(p); p.at = rast(.32, .46); return; }
      const q = pasHedef(p); if (q && (u < 2.15 || bek > 2.4) && Math.random() < .5) { const qu = uzak(q, enYakin(rakip, q)); if (qu > u + .3 || (hx - q.x) * Y < (hx - p.x) * Y - 2) return pasAt(p, q); }
    }
  } else if (s && s.t === p.t || T.mod === 'pas' && T.alici.t === p.t || T.mod === 'sut' && T.atan.t === p.t) {
    if (T.mod === 'pas' && T.alici === p) { tx = p.x; tz = p.z; } else {
      if (p.kd <= 0) { p.kd = rast(2.2, 4.5); const dolu = new Set(M.takim[p.t].filter(q => q !== p).map(q => q.nokta)), bos = NOKTA.map((_, i) => i).filter(i => !dolu.has(i)); p.nokta = bos[Math.floor(rast(bos.length))]; }
      const n = NOKTA[p.nokta % 7]; tx = hx - Y * n[0]; tz = n[1]; if (T.mod === 'sut' && enYakin(M.takim[p.t], { x: hx, z: 0 }) === p) { tx = hx - Y * 1.6; tz = 0; } hizK = .9;
    }
  } else if (T.mod === 'bos') { const l = M.takim[p.t].filter(q => !dusuk(q)), e = enYakin(l, T), ix = T.x + T.vx * .25, iz = T.z + T.vz * .25; if (e === p || uzak(p, T) < 1.2) { tx = ix; tz = iz; if (T.y > 1.9 && uzak(p, T) < 1.3 && T.vy < 2 && Math.random() < dt * 5) tusA(p); } else { const n = NOKTA[p.nokta % 7]; tx = T.x * .5 - Y * 2; tz = n[1] * .7; } }
  else { // savunma
    const adam = p.adam || rakip[p.i % rakip.length], bx = -hx, top = s === adam, dx = bx - adam.x, dz = -adam.z, l = Math.hypot(dx, dz) || 1, ara = top ? p.en + adam.en + (p.fx.siki > 0 ? .52 : .78) : 2.3; tx = adam.x + dx / l * ara; tz = adam.z + dz / l * ara; if (!top && s) { tx += (s.x - tx) * .16; tz += (s.z - tz) * .16; if (Math.abs(s.x - bx) < 7) { const yard = enYakin(M.takim[p.t].filter(q => q.adam !== s), { x: bx, z: 0 }) === p; tx += (bx + Y * 1.6 - tx) * (yard ? .4 : .08); if (yard) tz *= .6; } /* pota altına yalnız bir yardımcı gelir */ }
    if (T.mod === 'sut') { const e = enYakin(M.takim[p.t], { x: bx, z: 0 }); if (e === p) { tx = bx + Y * 1.7; tz = 0; } }
    if (s && uzak(p, s) < 2.4) {
      if (s.mod === 'sut' && !s.birak && s.mt > .1 || s.mod === 'smac' && s.mt > .12) { if (!p.dnd) { p.dnd = 1; if (Math.random() < M.zor.blok * (.5 + p.ch.sav * .12) * (bot ? 1 : .8)) tusA(p); } } else p.dnd = 0;
      if (ozgur(p) && uzak(p, s) < p.en + s.en + 1.1 && Math.random() < dt * (p.fx.cal > 0 ? 2.2 : .62) * M.zor.cal * (.45 + p.ch.sav * .16) * (bot ? 1 : .8)) calDene(p);
    } else p.dnd = 0;
    if (s && p.enerji >= 100 && Math.random() < dt * M.zor.oz * (bot ? .45 : .15) && IMZA[p.ch.ozel].t === 's' && uzak(p, s) < 4) ozelKullan(p);
  }
  const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz); if (d > .18) { const k = Math.min(1, d / .9) * hizK * (bot ? M.zor.hiz : .96); g.mx = dx / d * k; g.mz = dz / d * k; }
  if (s !== p) { let ix = 0, iz = 0; for (const q of M.oyn) if (q !== p) { const u = uzak(p, q), l = p.en + q.en + (q.t === p.t ? 1.7 : .8); if (u < l && u > .01) { const w = (1 - u / l) * 1.3; ix += (p.x - q.x) / u * w; iz += (p.z - q.z) / u * w; } } if (Math.hypot(ix, iz) > .18) { g.mx += ix; g.mz += iz; } } // kalabalığa girmez, açılır
}
function adamPaylas(t) { // savunmada kim kimi tutar
  const s = M.top.sahip, bos = M.takim[t].filter(p => !dusuk(p)), hed = M.takim[1 - t].slice().sort((a, b) => (b === s) - (a === s)); for (const p of M.takim[t]) if (dusuk(p)) p.adam = null;
  for (const h of hed) { let b = null, d = 1e9; for (const p of bos) { const u = uzak(p, h) - (p.adam === h ? 1.6 : 0) - (p.insan != null && h === s ? 2 : 0); if (u < d) { d = u; b = p; } } if (b) { b.adam = h; bos.splice(bos.indexOf(b), 1); } }
}

/* ---------- bir adım ---------- */
function adim(dt, girdi) {
  if (M.voley) return Voley.adim(dt, girdi); const T = M.top; M.zaman += dt; M.ft += dt; M.sars = Math.max(0, (M.sars || 0) - dt * 1.6); if (M.gosteri && M.faz === 'giris') { M.faz = 'oyun'; havaAt(); }
  if (M.faz === 'giris') { if (!M.selam && !M.gosteri) { M.selam = 1; Ses.soyle('merhaba', null, 4); } const k = 3 - Math.floor(M.ft - .6); if (M.ft > .6 && k !== M.sayan && k >= 0) { M.sayan = k; if (k > 0) { Olay.duyur(String(k), '#fff3df', .8, 0, '', 1); Ses.cal('tik'); } } if (M.ft > 3.6) { M.faz = 'oyun'; Olay.duyur('Başla!', '#ffd95e', .9, 0, '', 1); Ses.soyle('basla', null, 5); Ses.cal('duduk'); havaAt(); Arena.cos(.7); } }
  if (M.faz === 'oyun') { if (!M.altin) { const e = M.sure; M.sure = Math.max(0, M.sure - dt); if (!M.gosteri) for (const n of [60, 10]) if (e > n && M.sure <= n) Ses.soyle('son' + n, null, 3); if (M.sure < 10 && Math.ceil(e) !== Math.ceil(M.sure) && M.sure > 0 && !M.gosteri) Ses.cal('tik'); } if (M.sure <= 0 && T.mod !== 'sut' && !(T.sahip && T.sahip.mod === 'smac')) sureBitti(); }
  if (M.faz === 'sayi') { if (M.ft > 1.5 && M.sure <= 0) sureBitti(); else if (M.ft > 2.1) { M.faz = 'baslat'; M.ft = 0; const p = M.takim[M.bas][0]; T.mod = 'bekle'; M.verilecek = p; } }
  if (M.faz === 'baslat') { const p = M.verilecek, hx = -YON[p.t] * 11; if (Math.abs(p.x - hx) < 1.2 && Math.abs(p.z) < 1.5 || M.ft > 1.6) { p.x = Math.abs(p.x - hx) > 3 ? hx : p.x; M.faz = 'oyun'; M.koru = M.zaman + 1.6; M.sonTop = null; for (const q of M.oyn) q.mod = q.mod === 'asili' ? 'normal' : q.mod; topVer(p); } }
  if (M.gosteri && M.sure <= 0) M.sure = 60;
  adamPaylas(0); adamPaylas(1); for (const h of M.insan) otoSec(h);
  for (const p of M.oyn) {
    for (const k in p.fx) if (p.fx[k] > 0) p.fx[k] -= dt; if (M.faz === 'oyun') { const e = p.enerji; p.enerji = Math.min(100, p.enerji + dt * 5.2); if (e < 100 && p.enerji >= 100 && p.insan != null) Ses.cal('dolu'); }
    const G = p.insan != null && girdi ? girdi[p.insan] : null; p.mt += dt;
    if (G) G.bosta = G.mx || G.mz || G.a || G.aBas || G.bBas || G.cBas || G.dBas ? 0 : (G.bosta || 0) + dt; // 2,5 sn dokunulmazsa yapay zekâ yardım eder
    if (G && G.bosta < 2.5 && (M.faz === 'oyun' || M.faz === 'giris')) { p.on.mx = G.mx; p.on.mz = G.mz; if (M.faz === 'oyun') { const { aBas, bBas, cBas, dBas } = G; G.aBas = G.bBas = G.cBas = G.dBas = false; /* bir basış bir kez işler */ if (aBas) tusA(p); if (bBas) tusB(p); if (cBas) ozelKullan(p); if (dBas && T.sahip !== p) { const h = M.insan[p.insan]; h.oto = M.zaman + 2.5; enYakinaGec(h, null); } } if (p.mod === 'sut' && !p.birak) p.birakIste = !G.a; }
    else if (M.faz !== 'bitti') zeka(p, dt); else p.on.mx = p.on.mz = 0;
    if (p.fx.baski > 0) { if (p.insan != null) baski(p, dt); else p.fx.baski = 0; } hareket(p, dt);
  }
  cakisma();
  topAdim(dt);
}
function havaAt() { const T = M.top; T.mod = 'bos'; T.sahip = null; T.x = 0; T.z = rast(-.3, .3); T.y = 1.8; T.vx = rast(-.6, .6); T.vz = rast(-.6, .6); T.vy = 8.5; M.koru = M.zaman + .5; }
function sureBitti() { if (M.gosteri) { M.sure = 60; return; } if (M.skor[0] === M.skor[1]) { if (!M.altin) { M.altin = true; M.sure = 1; Olay.duyur('Altın basket! İlk atan kazanır', '#ffd95e', 2.4); Ses.soyle('altin', null, 5); Ses.cal('korna'); if (M.faz === 'sayi') return; M.oyn.forEach(p => p.mod = 'normal'); diz(); havaAt(); } else M.sure = 1; return; } macBitir(); }
function macBitir() { if (M.faz === 'bitti') return; M.faz = 'bitti'; M.ft = 0; Ses.soyle('bitti_' + (M.skor[0] > M.skor[1] ? RENK.gunes : RENK.ay).kod, null, 6, 'veda'); M.top.mod = 'olu'; M.top.sahip = null; Ses.cal('korna'); setTimeout(() => Ses.cal('kazan'), 700); Arena.cos(1.4); Olay.bitti(); }

function hareket(p, dt) {
  const T = M.top, bende = T.sahip === p; let mx = p.on.mx, mz = p.on.mz; const b = Math.hypot(mx, mz); if (b > 1) { mx /= b; mz /= b; } p.elS += sinir(p.el - p.elS, -dt * 7, dt * 7);
  if (p.mod === 'smac') {
    const S = p.sm, u = p.u = Math.min(1, p.mt / S.s), e = egri(u), tur = S.tip > 4, hy = tur ? .72 : SAHA.py + .14 - (p.boy * .66 + p.kolB * .95 + .22); p.x = S.x + (S.hx - S.x) * e; p.z = S.z + (S.hz - S.z) * e; p.y = Math.max(0, S.y + (Math.max(.3, hy) - S.y) * e + Math.sin(u * Math.PI) * S.yay); p.vx = (S.hx - S.x) / S.s * .6; p.vz = (S.hz - S.z) / S.s * .6;
    const git = Math.atan2(S.hx - S.x, S.hz - S.z), pota = Math.atan2(potaX(p.t) - p.x, -p.z); if (S.tip === 3) p.yon = Math.atan2(potaX(p.t) - S.x, -S.z) - TAU * egri((u - .1) / .8); else yonel(p, S.tip === 6 && u < .6 ? git : u > .9 && !tur ? p.yon : pota, dt * 12);
    if (u > .35 && u < .95 && !S.guclu && bende) for (const q of M.takim[1 - p.t]) if (q.y > .4 && uzak(p, q) < p.en + q.en + .8 && !q.blokD) { q.blokD = 1; if (Math.random() < .26 + q.ch.sav * .07 + (q.fx.blok > 0 ? .45 : 0)) { q.ist.blok++; blokla(q, p); p.mod = 'zipla'; p.vy = 0; return; } }
    if (tur && u > .86 && bende) { topuYolla(p, .4, 14, !S.zorlu, S.puan); T.kesin = 1; Ses.cal('sut'); p.mod = 'zipla'; p.mt = 0; p.vy = 0; p.birak = true; return; }
    if (u >= 1) { if (bende) { if (S.zorlu) { if (!M.gosteri) Ses.soyle('kacti', null, 1); Ses.cal('cember'); Ses.cal('off'); topBirak(-YON[p.t] * rast(1.5, 4), rast(3, 5.5), rast(-3, 3)); T.rib = true; Arena.potalar[p.t ? 0 : 1].sal = .5; if (!M.gosteri) Olay.duyur('Çemberden döndü!', '#fff3df', 1, 1); } else sayi(p, S.puan, true); } p.mod = tur ? 'zipla' : 'asili'; p.mt = 0; p.vx = p.vz = p.vy = 0; } return;
  }
  if (p.mod === 'asili') { if (p.mt > .55) { p.mod = 'normal'; p.vy = 0; } return; }
  if (p.mod === 'hrk') { hamleAdim(p, dt); p.x = sinir(p.x + p.vx * dt, -SAHA.X, SAHA.X); p.z = sinir(p.z + p.vz * dt, -SAHA.Z, SAHA.Z); adimSay(p, dt); return; }
  const kosu = Math.hypot(p.vx, p.vz), H = (5.3 + p.ch.hiz * .52) * (bende ? .93 : 1) * (p.fx.hiz > 0 ? 1.28 : 1) * (p.fx.siki > 0 ? 1.06 : 1) * (p.fx.sikis > 0 && bende ? .48 : 1) * (p.mod === 'pas' ? .45 : 1), yer = p.y <= 0, iv = dusuk(p) ? 4 : p.mod === 'cal' || p.mod === 'sut' ? 3 : yer ? (b > .1 ? 9 : 12) : 1.5, dur = dusuk(p) || p.mod === 'cal' || p.mod === 'sut' && yer;
  let hx = dur ? 0 : mx * H, hz = dur ? 0 : mz * H; if (p.mod === 'sut' && p.fx.egil > 0) { hx = -Math.sin(p.yon) * 5; hz = -Math.cos(p.yon) * 5; } const k = 1 - Math.exp(-iv * dt); p.vx += (hx - p.vx) * k; p.vz += (hz - p.vz) * k; p.x = sinir(p.x + p.vx * dt, -SAHA.X, SAHA.X); p.z = sinir(p.z + p.vz * dt, -SAHA.Z, SAHA.Z);
  if (yer && kosu > 4.5 && b < .2 && M.zaman > (p.gicB || 0)) { p.gicB = M.zaman + 1.2; if (!M.gosteri) Ses.cal('gicir'); } // ayakkabı gıcırtısı
  if (p.mod === 'sut' && p.zp && p.mt > .13) { p.vy = p.zp; p.zp = 0; } // önce dizler bükülür, sonra sıçrar
  if (p.mod === 'pas') { const q = p.ps && p.ps.q; if (!p.birak) { if (!bende) p.mod = 'normal'; else { if (q) yonel(p, Math.atan2(q.x - p.x, q.z - p.z), dt * 24); if (p.mt > .13) pasBirak(p); } } else if (p.mt > .42) p.mod = 'normal'; }
  if (p.mod === 'cal' && p.cs && p.mt > .13) calBitir(p);
  if (p.y > 0 || p.vy > 0) { p.vy -= 15 * dt; p.y += p.vy * dt; if (p.y <= 0) { p.y = 0; p.vy = 0; if (p.mod === 'zipla' || p.mod === 'sut') { if (p.mod === 'sut' && !p.birak && bende) sutAt(p); p.mod = 'normal'; } p.blokD = 0; } } else p.blokD = 0;
  if (p.mod === 'cal' && p.mt > .42) p.mod = 'normal';
  if (p.mod === 'sut' && !p.birak && bende) { if (p.insan != null && p.at == null ? (p.birakIste && p.mt > .3 || p.mt > .6) : p.mt > (p.at || .32)) { sutAt(p); } } if (p.mod === 'sut' && T.sahip !== p && !p.birak) p.mod = p.y > 0 ? 'zipla' : 'normal'; if (p.mod === 'zipla' && p.y <= 0 && p.mt > .15) p.mod = 'normal';
  const v = Math.hypot(p.vx, p.vz); if (!dusuk(p) && p.mod !== 'sut' && p.mod !== 'cal' && p.mod !== 'pas') {
    let h = v > .5 ? Math.atan2(p.vx, p.vz) : null; const s = T.sahip; if (s && s.t !== p.t && uzak(p, s) < 3.4 || h == null && s !== p) h = Math.atan2(T.x - p.x, T.z - p.z); if (h == null && s === p) h = Math.atan2(potaX(p.t) - p.x, -p.z);
    if (s === p) { const q = enYakinR(p), u = q ? uzak(q, p) : 9; if (u < 2.8 && !dusuk(q)) { const r = (q.x - p.x) * -Math.cos(p.yon) + (q.z - p.z) * Math.sin(p.yon); if (Math.abs(r) > .3 && Math.sign(r) === p.el && M.zaman > p.elT) { p.el = -Math.sign(r); p.elT = M.zaman + .9; } h -= p.el * .55 * Math.min(1, 2.8 - u) * (v > 4.5 ? .5 : 1); } else if (p.el < 0 && M.zaman > p.elT + 1) p.el = 1; } // topu rakibin uzağındaki ele alır, omzunu araya koyar
    if (T.mod === 'sut' && s == null) { const q = enYakinR(p), px = potaX(T.atan ? T.atan.t : 0); if (q && uzak(q, p) < 1.7 && Math.hypot(px - p.x, p.z) < 5.5 && p !== T.atan) h = Math.atan2(px - p.x, -p.z); }
    if (h != null) yonel(p, h, dt * 11);
  }
  adimSay(p, dt);
}
function adimSay(p, dt) { const v = Math.hypot(p.vx, p.vz); p.faz += v * dt * 1.75 / Math.max(.6, p.R.b.bacak * p.R.olcu * 1.4); izler(p, v, p.y <= 0, dt); }
function izler(p, v, yer, dt) { if (v > 5 && yer && Math.random() < dt * 3) Toz.at(1, p.x, .08, p.z, '#ffe8c4', { hiz: .4, g: 1, omur: .35, boy: .16 }); }
function blokla(q, p) { const T = M.top; Ses.cal('blok'); Arena.cos(.5); M.sars = .3; T.atan = null; topBirak(-YON[p.t] * rast(4, 8), rast(2, 5), rast(-4, 4)); Olay.duyur(`${q.ch.ad} blokladı!`, '#8ff5e4', 1.2); if (!M.gosteri) Ses.soyle('blok', q.ch.id, 4); }

function topAdim(dt) {
  const T = M.top, s = T.sahip; let dx = 0;
  if (s) {
    const fx = Math.sin(s.yon), fz = Math.cos(s.yon), rx = -fz, rz = fx, es = s.elS, sh = s.boy * .66, L = s.kolB * .95 + .22, hr = s.mod === 'hrk' ? HR[s.hri] : ''; let u; if (s.mod === 'smac') { const a = kolAci(s.tip, s.u), r = s.tip === 1 ? 0 : .22; u = [fx * -Math.sin(a) * L + rx * r, sh - Math.cos(a) * L, fz * -Math.sin(a) * L + rz * r]; if (s.tip === 4 && s.u < .8) { u[0] -= fx * .35; u[1] -= .25; u[2] -= fz * .35; } }
    else if (s.mod === 'sut') { const q = Math.min(1, s.mt / .2); if (s.fx.kanca > 0) { const a = .3 + 2.6 * Math.min(1, s.mt / .34), y = Math.sin(a) * L + .18; u = [rx * y, sh - Math.cos(a) * L, rz * y]; } else { const a = egri((s.mt - .09) / .17), b = egri((s.mt - .27) / .13), yb = s.boy + .16, f = .44 - .16 * a; u = [fx * f + rx * .07, sh * .74 + (yb - sh * .74) * a + Math.max(0, sh + L * .95 - yb) * b, fz * f + rz * .07]; } } // karından alna, oradan yukarı
    else if (s.mod === 'pas') { const q = egri(s.mt / .13), f = s.tip === 2 ? .02 + q * .2 : s.en * .8 + .1 + q * .22; u = [fx * f, s.tip === 2 ? s.boy + .2 : sh * (s.tip === 1 ? .7 : .86), fz * f]; T.sekI = 0; }
    else if (hr === 'calim' || hr === 'avrupa') { const q = hr === 'calim' ? Math.sin(Math.min(1, s.u * 1.15) * Math.PI) : 0, y = hr === 'avrupa' ? s.yan * (s.u < .5 ? -.3 : .3) : 0; u = [fx * (s.en + .12) + rx * y, sh * (.86 + q * .75), fz * (s.en + .12) + rz * y]; T.sekI = 0; }
    else { T.sekF = (T.sekF || 0) + dt * (6.2 + Math.hypot(s.vx, s.vz) * .5 + (hr ? 3 : 0)); const e = Math.abs(Math.cos(T.sekF)), cr = 1 - es * es; if (Math.sign(Math.cos(T.sekF)) !== T.sekI) { T.sekI = Math.sign(Math.cos(T.sekF)); if (!M.gosteri) Ses.cal('sek'); } s.sek = e; const h = Math.max(.6, s.boy * .4) * (1 - .3 * s.yk) * (1 - .45 * cr), y = es * (s.en + .08) * (hr === 'donus' ? .8 : 1), il = hr === 'sirt' ? .36 * (1 - cr) - (s.en + .12) * cr : hr === 'bacak' ? .36 * (1 - cr) + .04 * cr : hr === 'donus' ? .2 : .36 * (1 - cr) + (s.en + .22) * cr; u = [fx * il + rx * y, .3 + e * (h - .1), fz * il + rz * y]; }
    const k = Math.min(1, dt * 26), hedX = s.x + u[0], hedY = s.y + u[1], hedZ = s.z + u[2]; if (s.mod === 'normal' && M.zaman - s.topT > .15) { T.x = hedX; T.z = hedZ; T.y = hedY; } else { T.x += (hedX - T.x) * k; T.y += (hedY - T.y) * k; T.z += (hedZ - T.z) * k; if (s.mod === 'smac') { T.x = hedX; T.y = hedY; T.z = hedZ; } } return;
  }
  if (T.mod === 'pas') {
    const q = T.alici; T.pt += dt; const tx = q.x, ty = q.y + q.boy * .58, tz = q.z, d = Math.hypot(tx - T.x, tz - T.z), v = (T.ptip === 2 ? 15 : 17) * dt; if (d < v + .5 || T.pt > 1.6) { if (dusuk(q)) { T.mod = 'bos'; T.vx = T.vz = 0; T.vy = 2; } else { const hv = T.havada; topVer(q); if (hv && ozgur(q)) smacBasla(q, { guclu: 1, tip: 1 }); } return; } T.x += (tx - T.x) / d * v; T.z += (tz - T.z) / d * v; { T.pd = Math.max(T.pd, d); const w = 1 - Math.max(0, d - v) / T.pd; if (T.ptip === 1) { T.y = w < .58 ? T.py + (.3 - T.py) * w / .58 : .3 + (ty - .3) * (w - .58) / .42; if (w >= .58 && !T.psek) { T.psek = 1; Ses.cal('sek'); } } else T.y = T.py + (ty - T.py) * w + Math.sin(w * Math.PI) * (T.ptip === 2 ? .55 : .1); }
    for (const r of M.takim[1 - T.veren.t]) if (!T.kesin && !T.gecen.has(r) && !dusuk(r) && uzak(r, T) < .8 && T.y < r.boy + .5 && T.pt > .06) { T.gecen.add(r); if (Math.random() < .1 + r.ch.sav * .03 + (T.risk || 0) + (T.veren.insan != null ? -.04 : 0)) { r.ist.cal++; topVer(r); Ses.cal('cal'); if (!M.gosteri) Ses.soyle('araya', r.ch.id, 3); if (T.veren.insan != null || r.insan != null) Olay.duyur(`${r.ch.ad} araya girdi!`, '#fff3df', 1, 1); return; } } return;
  }
  if (T.mod === 'sut') {
    T.t += dt; const t = Math.min(T.t, T.s); T.x = T.p0[0] + T.v0[0] * t; T.z = T.p0[2] + T.v0[2] * t; T.y = T.p0[1] + T.v0[1] * t - .5 * T.g * t * t; const a = T.atan;
    if (T.t < .38 && a && !T.kesin && !(a.fx.sicak > 0)) for (const q of M.takim[1 - a.t]) if (q.y > .28 && uzak(q, T) < q.en + .95 && T.y < q.y + q.boy * 1.36 && !q.blokD) { q.blokD = 1; if (Math.random() < .3 + q.ch.sav * .09 + (q.insan != null ? .15 : 0) + (q.fx.blok > 0 ? .4 : 0)) { q.ist.blok++; q.enerji = Math.min(100, q.enerji + 15); blokla(q, a); return; } }
    if (T.t >= T.s) { if (T.gir) return sayi(a, T.puan, false); if (!M.gosteri) Ses.soyle('kacti', null, 1); Ses.cal('cember'); Arena.potalar[a.t ? 0 : 1].sal = .35; const hx = potaX(a.t); T.mod = 'bos'; const r = rast(1.6, 3.6), an = rast(-1.2, 1.2) + (a.t ? 0 : Math.PI); T.vx = Math.cos(an) * r; T.vz = Math.sin(an) * r; T.vy = rast(3, 5); T.iz = 0; if (a.insan != null) Ses.cal('off'); T.rib = true; } return;
  }
  if (T.mod === 'bekle') { T.y = -9; return; }
  // serbest top
  T.vy -= 15 * dt; T.x += T.vx * dt; T.y += T.vy * dt; T.z += T.vz * dt; if (T.y < .3) { T.y = .3; if (T.vy < -1) Ses.cal('sek'); T.vy = Math.abs(T.vy) * .68; T.vx *= .82; T.vz *= .82; if (T.vy < .8) T.vy = 0; } if (Math.abs(T.x) > SAHA.X + .3) { T.x = Math.sign(T.x) * (SAHA.X + .3); T.vx *= -.7; } if (Math.abs(T.z) > SAHA.Z + .3) { T.z = Math.sign(T.z) * (SAHA.Z + .3); T.vz *= -.7; }
  if (T.mod === 'bos' && M.faz === 'oyun') { let b = null, bd = 1e9; for (const p of M.oyn) { if (dusuk(p) || M.zaman < p.tutB || p.mod === 'smac' || p.mod === 'asili') continue; const d = uzak(p, T); if (d < p.en + .55 && T.y < p.y + p.boy + .45 && d < bd) { bd = d; b = p; } } if (b) { if (T.rib) { b.ist.rib++; T.rib = false; if (!M.gosteri && Math.random() < .6) Ses.soyle('ribaund', b.ch.id, 1); } topVer(b); Ses.cal('pas'); } }
}

/* ---------- görüntüyü eşitle ---------- */
const topEks = new THREE.Vector3(), ayakV = new THREE.Vector3(), elL = { v: new THREE.Vector3(), w: 0 }, elR = { v: new THREE.Vector3(), w: 0 };
/* eller topu izler: her karede sol ve sağ elin dünyadaki hedefi ve ne kadar uyacağı bulunur, kol açısını poz() çözer */
function elHedef(p, mod, fx, fz) {
  if (M.voley) return Voley.eller(p, mod, elL, elR, fx, fz);
  const T = M.top, s = T.sahip, rx = -fz, rz = fx, bende = s === p, hr = mod === 'hrk' ? HR[p.hri] : '', L = p.kolB * .97, sh = p.boy * .66, m = p.mt; elL.w = elR.w = 0; let kol = 0;
  const top = (e, y, f, u, w) => { e.v.set(T.x + rx * y + fx * f, T.y + u, T.z + rz * y + fz * f); e.w = w; }, on = (e, y, f, u, w) => { e.v.set(p.x + rx * y + fx * f, p.y + u, p.z + rz * y + fz * f); e.w = w; };
  if (bende) {
    if (mod === 'sut' && !(p.fx.kanca > 0)) { const q = egri((m - .1) / .15); top(elR, .16 - .12 * q, -.1 * q, -.17 * q, 1); top(elL, -.2, -.02, -.02, 1); }
    else if (mod === 'pas' || hr === 'calim' || hr === 'avrupa') { top(elR, .19, -.04, 0, 1); top(elL, -.19, -.04, 0, 1); }
    else if (mod === 'normal' || hr === 'capraz' || hr === 'bacak' || hr === 'dur') { const e = p.elS > 0 ? elR : elL; top(e, 0, -.03, 0, sinir(Math.abs(p.elS) * 1.6 - .3, 0, 1)); e.v.y = Math.max(T.y + .19, p.y + sh * .6); }
  } else if (mod === 'sut' && p.birak && !(p.fx.kanca > 0)) { on(elR, .06, L * .42, sh + L * .88, 1); on(elL, -.24, L * .5, sh + L * .55, .8); } // bilek düşer, kol yukarıda kalır
  else if (mod === 'pas' && p.birak) { const w = 1 - egri((m - .3) / .12), y = p.tip === 2 ? .3 : p.tip === 1 ? -.42 : .02; on(elR, .14, L * .95, sh + L * y, w); on(elL, -.14, L * .95, sh + L * y, w); }
  else if (mod === 'cal' && T.mod !== 'bekle') { const y = (T.x - p.x) * rx + (T.z - p.z) * rz, e = y > 0 ? elR : elL; kol = y > 0 ? -1 : 1; if (uzak(p, T) < L + p.en + 1.2) top(e, 0, 0, .02, egri(m / .11) * (1 - egri((m - .22) / .18))); }
  else if (T.mod === 'pas' && T.alici === p) { const w = sinir((5 - uzak(p, T)) / 2, 0, 1); top(elR, .19, 0, 0, w); top(elL, -.19, 0, 0, w); }
  return kol;
}
function goster(dt) {
  if (!M) return; const T = M.top, z = M.zaman, s = T.sahip; topAg.visible = T.mod !== 'bekle'; topAg.position.set(T.x, T.y, T.z); topAg.userData.h.visible = false; if (M.voley) { const dx = T.x - (T.ox == null ? T.x : T.ox), dz = T.z - (T.oz == null ? T.z : T.oz), d = Math.hypot(dx, dz); T.ox = T.x; T.oz = T.z; if (d > .0005 && d < 2) { topEks.set(dz / d, 0, -dx / d); for (const m of [topAg.userData.m, topAg.userData.v]) m.rotateOnWorldAxis(topEks, Math.min(.9, d / .26 * .55)); } } else for (const m of [topAg.userData.m, topAg.userData.v]) { m.rotation.x += dt * 9; m.rotation.z += dt * 3; } Voley.isaret();
  topGolge.visible = topAg.visible && T.y < 3; { const a = Math.max(0, T.y - .3); topGolge.position.set(T.x, .014, T.z); topGolge.scale.setScalar(.62 + a * .5); topGolge.material.opacity = .62 * Math.exp(-a * 1.5); }
  for (const p of M.oyn) {
    const R = p.R, v = Math.hypot(p.vx, p.vz), fx = Math.sin(p.yon), fz = Math.cos(p.yon), il = (p.vx * fx + p.vz * fz) / 6, ya = (p.vx * -fz + p.vz * fx) / 6; let mod = p.mod, q = null, du = 0, tem = 0, yn = 0;
    if (s === p) q = enYakinR(p); else if (s && s.t !== p.t && uzak(p, s) < 3.4) q = s; else if (T.mod === 'sut' || T.mod === 'bos') q = enYakinR(p); if (q && dusuk(q) || M.voley) q = null;
    if (q) { const d = uzak(p, q), r = p.en + q.en; du = sinir((r + 1.9 - d) / 1.1, 0, 1); tem = sinir((r + .72 - d) / .24, 0, 1); yn = sinir(((q.x - p.x) * -fz + (q.z - p.z) * fx) * 1.6, -1, 1); }
    if (M.voley) mod = Voley.mod(p); else if (dusuk(p)) mod = 'sendele'; else if (mod === 'normal') { if (M.faz === 'bitti') mod = (M.skor[p.t] > M.skor[1 - p.t]) ? 'sevin' : 'uzgun'; else if (M.faz === 'sayi' && M.ft < 1.3) mod = p.t !== M.bas ? 'sevin' : v < 1 ? 'uzgun' : 'normal'; else if (s && q === s && uzak(p, s) < 3.2) mod = p.fx.baski > 0 ? 'perde' : 'savun'; else if (!s && tem > .05 && T.y > 1.6 && Math.abs(T.x) > 6) mod = 'perde'; else if (M.faz === 'giris') mod = v < .5 ? (p.i ? 'savun' : 'poz') : 'normal'; }
    const f1 = 1 - Math.pow(.0002, dt); p.yk = (p.yk || 0) + (du - (p.yk || 0)) * f1; p.tk = (p.tk || 0) + (tem - (p.tk || 0)) * f1; p.yo = (p.yo || 0) + (yn - (p.yo || 0)) * f1; const dn = dt ? (((p.yon - (p.yonO == null ? p.yon : p.yonO)) + Math.PI * 3) % TAU - Math.PI) / dt : 0; p.yonO = p.yon; p.dn = (p.dn || 0) + (sinir(dn, -5, 5) - (p.dn || 0)) * f1;
    R.kok.position.set(p.x, p.y, p.z); R.kok.rotation.set(M.voley ? Voley.egim(p) : 0, p.yon, 0, 'YXZ'); if (M.voley && p.mod === 'dal') R.kok.position.y += .16 * Voley.egim(p); const e = p.e, h = p.insan;
    const ck = elHedef(p, mod, fx, fz); poz(R, { iL: elL, iR: elR, hiz: Math.min(1, v / 6), il: sinir(il, -1.1, 1.25), ya: sinir(ya, -1, 1), don: p.dn * Math.min(1, v / 5), mod, t: p.mt, top: s === p, sek: p.sek || 0, faz: p.faz, zaman: z, p, du: p.yk, tem: p.tk, yn: p.yo, es: ck ? ck : s === p ? p.elS : s && s.t !== p.t ? -s.elS : p.elS, u: p.u, yan: p.yan, hr: HR[p.hri], tip: p.tip, birak: p.birak, siki: p.fx.siki > 0, egil: p.fx.egil > 0, kanca: p.fx.kanca > 0, blok: p.fx.blok > 0, bak: p.fx.bak > 0, vo: M.voley ? Voley.ek(p) : null }, dt);
    e.kok.position.set(p.x, 0, p.z); e.secili.visible = e.ok.visible = h != null && M.faz !== 'bitti'; if (h != null) { const c = (Ag.mac ? h !== Ag.ben : h) ? '#8ff5e4' : p.fx.baski > 0 ? '#ff9a3c' : '#ffffff'; e.secili.material.color.set(c); e.ok.material.color.set(c); e.ok.position.y = p.y + p.boy + .5 + Math.sin(z * 6) * .08; e.ok.rotation.y = z * 2; }
    R.kok.updateMatrixWorld(true); const bb = R.b.bacak * R.olcu; e.ayak.forEach((m, i) => { ayakV.set(0, -R.b.bacak * .5, R.b.bacakR * .7).applyMatrix4((i ? R.dizR : R.dizL).matrixWorld); const a = Math.max(0, ayakV.y); m.position.set(ayakV.x - p.x, .013, ayakV.z - p.z); m.rotation.z = p.yon; m.scale.set(.34 + a * .5 + p.en * .2, .5 + a * .5 + p.en * .2, 1); m.material.opacity = .72 * Math.exp(-a * 3.2 / bb); });
    e.alt.position.y = .012; e.alt.scale.setScalar(p.en * 3.4 + p.y * .5); e.alt.material.opacity = .34 * Math.exp(-p.y * .9);
  }
}
