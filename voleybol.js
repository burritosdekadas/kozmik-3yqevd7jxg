/* Kozmik Smaç - voleybol: Merkür Arena'da oynanan maçın kuralları, yapay zekâsı ve el hareketleri.
   Karakterler, tribün, sesler ve internet bağlantısı basketbolla ortaktır. */
'use strict';
const HEDEF = { 120: 7, 180: 11, 300: 15 };
const Voley = (() => {
  /* saha yerleşimi: [fileye uzaklık, yan]. Son sıradaki servis atar */
  const KONUM = { 3: [[2.1, 0], [5.7, -2.3], [5.7, 2.3]], 4: [[2.1, -2.1], [2.1, 2.1], [6, -2.3], [6, 2.3]], 5: [[2.1, -2.3], [2.1, 2.3], [5.2, -3], [6.9, 0], [5.2, 3]] };
  const yn = t => -YON[t], derin = p => p.x * yn(p.t), uzan = p => p.boy * .66 + p.kolB * .95, zipY = p => .72 + p.ch.smac * .09, sira = p => (p.i + M.sira[p.t]) % M.takim[p.t].length, kon = p => KONUM[M.takim[p.t].length][sira(p)];
  if (self.SPIKER) { const k = SPIKER.k, al = (g, l) => l.map(i => k[g][i]).filter(Boolean); Object.assign(k, { v_merhaba: al('merhaba', [1]), v_basla: al('basla', [1]), v_smac: al('smac', [0, 2, 3, 4, 5]), v_blok: al('blok', [0, 1, 3]), v_kurtar: al('gecti', [0]), v_dis: al('kacti', [1, 2]), v_sayi: al('iki', [4]) }); }

  function kur(m) { m.voley = true; m.hedef = HEDEF[m.o.sure] || 7; m.sira = [0, 0]; m.bas = Math.random() < .5 ? 0 : 1; m.kaz = 0; hazirla(true); }
  function hazirla(yerles) { // servisten önceki diziliş
    const T = M.top; for (const p of M.oyn) { p.niyet = null; p.tip = 0; p.birak = false; p.blokV = null; if (p.mod !== 'normal') { p.mod = 'normal'; p.mt = 0; } p.y = 0; p.vy = 0; if (yerles) { const [x, z] = evi(p); p.x = x; p.z = z; p.vx = p.vz = 0; p.yon = Math.atan2(-x, 0); } }
    const s = M.servis = M.takim[M.bas].find(p => sira(p) === M.takim[M.bas].length - 1); if (yerles) { const [x, z] = evi(s); s.x = x; s.z = z; }
    Object.assign(T, { mod: 'elde', sahip: s, tk: M.bas, dok: 0, ral: 0, son: null, vuran: null, gec: false, sert: 0, gid: null, hx: 99, hz: 0 }); const h = M.insan.filter(h => h.t === M.bas); if (h.length && s.insan == null) kontrol(h[0], s);
  }
  const sicrar = p => p.ch.smac >= 4 ? .5 : 0, SERVIS_T = .2;
  function servisY(p, t) { const sh = p.boy * .66, e0 = sh + p.kolB * .5, J = sicrar(p), tp = p.boy + .62 + J * .7, son = p.boy + .12 + J * .8; if (t < SERVIS_T) return sh * .82 + (e0 - sh * .82) * egri(t / SERVIS_T); if (t < .5) { const q = 1 - (t - SERVIS_T) / (.5 - SERVIS_T); return tp - (tp - e0) * q * q; } const q = (t - .5) / .4; return tp - (tp - son) * q * q; }
  const evi = p => p === M.servis && M.top.sahip === p || p.t === M.bas && !M.servis && sira(p) === M.takim[p.t].length - 1 ? [yn(p.t) * (VB.X + .8), 1.6] : [yn(p.t) * kon(p)[0], kon(p)[1]];

  /* ---------- topun uçuşu ---------- */
  const yerT = t => { const T = M.top; return [T.p0[0] + T.v0[0] * t, T.p0[1] + T.v0[1] * t - .5 * VB.g * t * t, T.p0[2] + T.v0[2] * t]; }, hizY = () => M.top.v0[1] - VB.g * M.top.t;
  const zamanY = y => { const T = M.top, v = T.v0[1], d = v * v + 2 * VB.g * (T.p0[1] - y); return d < 0 ? NaN : (v + Math.sqrt(d)) / VB.g; }; // top inerken o yüksekliğe geldiği an
  function ucur(x, z, s, sert, tur) {
    const T = M.top, karsi = Math.sign(x) !== yn(T.tk); if (karsi && Math.sign(T.x) !== Math.sign(x)) for (let i = 0; i < 60; i++) { const t = s * T.x / (T.x - x), y = T.y + ((VB.r - T.y) / s + .5 * VB.g * s) * t - .5 * VB.g * t * t; if (y > VB.NY + VB.r + .08) break; s += .035; } // fileyi aşacak kadar kavis
    T.p0 = [T.x, T.y, T.z]; T.v0 = [(x - T.x) / s, (VB.r - T.y) / s + .5 * VB.g * s, (z - T.z) / s]; T.s = s; T.t = 0; T.mod = 'uc'; T.sahip = null; T.hx = x; T.hz = z; T.gec = karsi; T.sert = sert; T.tur = tur; T.gid = null; T.gidB = 0; T.no = (T.no || 0) + 1;
    T.dis = Math.abs(x) > VB.X + .12 || Math.abs(z) > VB.Z + .12; T.birakir = karsi && T.dis && Math.random() < [.7, .88, .96][M.o.zor == null ? 1 : M.o.zor];
  }
  const oyT = () => { const T = M.top; return T.mod === 'uc' ? T.gec ? 1 - T.tk : T.tk : T.sahip ? T.sahip.t : -1; }, kac = t => { const T = M.top; return T.mod === 'uc' && T.tk === t && !T.gec ? T.dok : 0; };
  function dokun(p) { const T = M.top; if (T.tk !== p.t || T.gec) { T.tk = p.t; T.dok = 0; } T.dok++; T.ral++; T.son = p; p.niyet = null; p.tip = 0; p.enerji = Math.min(100, p.enerji + 7); }
  /* bu topa kim gidecek? */
  function gidecek() {
    const T = M.top, t = oyT(); if (T.mod !== 'uc' || t < 0) return; if (T.gid && M.zaman < T.gidB && T.gid !== T.son) return; T.gidB = M.zaman + .25; const u = Math.max(T.t, zamanY(1) || 0), b = yerT(Math.min(T.s, u)), o = { x: b[0], z: b[2] }; let e = null, d = 1e9;
    for (const p of M.takim[t]) { if (p === T.son && kac(t) || p.mod === 'dal' && p.mt > .35) continue; const q = uzak(p, o) - (p === T.gid ? 1.2 : 0) - (p === T.pasA ? 2.2 : 0); if (q < d) { d = q; e = p; } } T.gid = e;
  }

  /* ---------- vuruşlar ---------- */
  const ses = (a, b) => { if (!M.gosteri || a === 'sevinc') Ses.cal(a, b); }, soyle = (...a) => { if (!M.gosteri) Ses.soyle(...a); }, renk = t => (t ? RENK.ay : RENK.gunes);
  function acik(t, n) { let e = null, en = -1; for (let i = 0; i < n; i++) { const x = rast(1.8, VB.X - .5), z = rast(-VB.Z + .4, VB.Z - .4), d = Math.min(...M.takim[t].map(q => Math.hypot(q.x - yn(t) * x, q.z - z))); if (d > en) { en = d; e = [x, z]; } } return e; } // rakibin boş bıraktığı yer
  function nisan(p, n) { // yön tuşu nereye gösteriyorsa oraya
    if (p.insan != null && Math.hypot(p.nx || 0, p.nz || 0) > .3) { const i = p.nx * YON[p.t]; return [i > .35 ? 7.1 : i < -.35 ? 2.4 : 5.3, sinir(p.nz * 4.6, -3.9, 3.9)]; } return acik(1 - p.t, n);
  }
  function yanlis(h) { return Math.random() < .5 ? [VB.X + rast(.5, 1.6), h[1]] : [h[0], (Math.sign(h[1]) || 1) * (VB.Z + rast(.4, 1.3))]; }
  function servisVur(p) {
    const T = M.top, iyi = p.mt > .54 && p.mt < .79, bot = p.insan == null, h0 = nisan(p, 2), h = [Math.max(4, h0[0]), h0[1]], v = iyi ? 14.2 + p.ch.sut * .55 : 10.5; let c = h; if (Math.random() < (iyi ? .03 : .07) + (bot ? .02 : 0)) c = yanlis(h);
    p.birak = true; p.bt = p.mt; dokun(p); T.dok = 3; const x = yn(1 - p.t) * c[0]; T.vuran = { p, tur: 'servis' }; T.pasA = null; ucur(x, c[1], Math.hypot(x - T.x, c[1] - T.z) / v, iyi ? .62 : .4, 'servis'); ses('vurus', iyi ? .8 : .5); if (iyi && !bot) Olay.duyur('Harika servis!', '#8ff5e4', .8, 1);
  }
  function pasV(p, tur) { // tur 1 manşet, 2 parmak pas
    const T = M.top, sert = T.sert, dal = p.mod === 'dal', bot = p.insan == null, gec = p.niyet && p.niyet.k === 'gec', eN = kac(p.t), zorluk = Math.max(0, sert * sert * (.98 - p.ch.sav * .1) - (bot ? 0 : .1) + (dal ? .08 : 0) + (sert > .5 ? Math.max(0, T.ral - 6) * .05 : 0)); /* ralli uzadıkça topu çıkarmak zorlaşır */ dokun(p); if (sert > .55 || dal) { p.ist.cal++; if (dal) { Olay.duyur(`${p.ch.ad} kurtardı!`, '#8ff5e4', 1, 1); soyle('v_kurtar', p.ch.id, 1); Arena.cos(.25); } }
    if (!dal) { p.mod = tur === 2 ? 'parm' : 'mans'; p.mt = 0; } ses(tur === 2 ? 'pas' : 'manset'); const Y = yn(p.t), n = T.dok;
    if (sert > .3 && Math.random() < zorluk) { const a = rast(TAU), d = rast(3.2, 7.2) + Math.min(3, T.ral * .1); T.pasA = null; return ucur(Y * Math.max(.7, Math.abs(T.x + Math.cos(a) * d)), T.z + Math.sin(a) * d, rast(.68, .98), .1, 'pas'); } // top elden sekti
    if (n >= 3 || gec || eN >= 2) { const h = nisan(p, 3); T.vuran = { p, tur: 'gec' }; T.pasA = null; return ucur(yn(1 - p.t) * Math.max(3, h[0]), h[1], 1.25, .12, 'gec'); }
    const hata = .2 + sert * (1.5 - p.ch.sav * .16) + (tur === 1 && n === 2 ? .3 : 0), e = () => rast(-hata, hata), l = M.takim[p.t].filter(q => q !== p), yon = Math.abs(p.nz || 0) > .4 && !bot ? Math.sign(p.nz) : 0;
    if (n === 1) { const q = l.slice().sort((a, b) => Math.abs(derin(a) - 1.7) + Math.abs(a.z) * .3 - Math.abs(derin(b) - 1.7) - Math.abs(b.z) * .3)[0]; T.pasA = q; ucur(Y * Math.max(.8, 1.75 + e()), sinir(q.z * .5 + e(), -3.6, 3.6), 1.42, 0, 'pas'); }
    else { const pu = q => q.ch.smac * .5 + (q.insan != null ? 2.2 : 0) - uzak(q, { x: Y * 2.4, z: q.z }) * .3 + (yon ? (q.z - p.z) * yon * 2 : 0) + rast(1.4), q = l.sort((a, b) => pu(b) - pu(a))[0]; T.pasA = q; ucur(Y * Math.max(.7, 1.2 + e() * .5), sinir((Math.abs(q.z) < 1 ? q.z : Math.sign(q.z) * 2.5) + e() * .6, -3.7, 3.7), 1.5, 0, 'pas'); }
  }
  function vurPlan(p) { // sıçrayıp topa en yüksekte vurulacak an
    const T = M.top, R = uzan(p) + zipY(p), Y = yn(p.t), a = zamanY(R); const t = Math.max(a || 0, T.t + .26); if (T.mod !== 'uc' || t > T.s - .05) return null; const b = yerT(t), k = t - T.t, d = b[0] * Y; if (b[1] < 1.9 || d < .1 || d > 6.6 || Math.hypot(b[0] + Y * .38 - p.x, b[2] - p.z) > k * 9 + .35) return null; return { b, k };
  }
  function vurBasla(p) { const v = vurPlan(p); if (!v || v.k > .66) return !!v; const N = p.niyet; p.vr = { x0: p.x, z0: p.z, x1: v.b[0] + yn(p.t) * .38, z1: v.b[2], y1: Math.max(.12, v.b[1] - uzan(p) - .05), D: v.k, no: M.top.no, iyi: p.insan != null && M.zaman - N.z < .05, sup: N.sup }; p.mod = 'vur'; p.mt = 0; p.u = 0; p.birak = false; ses('zip'); return true; }
  function smacVur(p) {
    const T = M.top, V = p.vr, bot = p.insan == null, zr = M.o.zor == null ? 1 : M.o.zor, sup = V.sup, iyi = V.iyi || bot && Math.random() < .2 + zr * .15, h = nisan(p, bot ? 1 + zr * 2 : 5); let c = h; if (!sup && Math.random() < (bot ? [.11, .06, .04][zr] : iyi ? .01 : .05)) c = yanlis(h);
    if (bot && !sup && M.takim[1 - p.t].some(q => derin(q) < 1.7 && Math.abs(q.z - T.z) < 1.1) && Math.random() < .14 + zr * .06) { dokun(p); T.vuran = { p, tur: 'gec' }; T.pasA = null; ucur(yn(1 - p.t) * rast(2.2, 3.8), sinir(T.z + rast(-2.2, 2.2), -4, 4), 1.02, .12, 'plase'); T.sup = false; p.birak = true; p.bt = p.mt; p.vy = 1; ses('pas'); return; }
    const v = sup ? 21 : 12.4 + p.ch.smac * 1.05 + (iyi ? 2.6 : 0), x = yn(1 - p.t) * c[0]; dokun(p); T.vuran = { p, tur: 'smac', sup }; T.pasA = null; ucur(x, c[1], Math.hypot(x - T.x, c[1] - T.z, T.y) / v, sup ? 1.05 : iyi ? .9 : .76, 'smac'); T.sup = !!sup; p.birak = true; p.bt = p.mt; p.vy = 1; ses('vurus', sup ? 1.4 : 1); if (sup) { p.enerji = 0; M.sars = .4; Arena.cos(.4); } Toz.at(sup ? 26 : 9, T.x, T.y, T.z, ['#fff3df', renk(p.t).f], { hiz: 3, g: 4, omur: .4, boy: .2 });
    if (sup) Olay.duyur(`${p.ch.ad}: Süper Smaç!`, p.ch.renk, 1.1); else if (V.iyi) Olay.duyur('Mükemmel zamanlama!', '#8ff5e4', .8, 1);
  }
  function blokBak() { // top fileyi geçerken karşıda yükselen eller var mı?
    const T = M.top; for (const q of M.takim[1 - T.tk]) if (q.mod === 'blokV' && q.y > .12 && derin(q) < 1.5 && Math.abs(q.z - T.z) < q.en + (q.insan != null ? .65 : .42) && T.y < q.y + uzan(q) + .38) {
      if (Math.random() > .4 + q.ch.sav * .075 + (q.insan != null ? .2 : 0) - (T.sup ? .45 : 0) - T.sert * .12) continue; const a = T.vuran && T.vuran.p, Y = yn(q.t); T.x = -Y * .12; ses('blok'); Arena.cos(.4); M.sars = .22; q.enerji = Math.min(100, q.enerji + 14); const sert = Math.random() < .62; T.tk = q.t; T.dok = 0; T.son = null; T.pasA = null; T.sup = false;
      if (sert) { q.ist.blok++; T.vuran = { p: q, tur: 'blok' }; T.x = -Y * .3; ucur(-Y * rast(.9, 3.2), sinir(T.z + rast(-1.8, 1.8), -4.4, 4.4), .4, 1, 'blok'); Olay.duyur(`${q.ch.ad} blokladı!`, '#8ff5e4', 1, 1); } else { T.x = Y * .3; ucur(Y * rast(2, 5), sinir(T.z + rast(-2, 2), -4, 4), 1.35, .1, 'blok'); } return;
    }
  }

  /* ---------- sayı ---------- */
  function yereDustu() {
    const T = M.top, ic = !T.dis, taraf = T.hx < 0 ? 0 : 1, t = ic ? 1 - taraf : 1 - T.tk, V = T.vuran, k = V && V.p.t === t ? V.p : null; T.mod = 'bos'; T.vx = T.v0[0] * .55; T.vz = T.v0[2] * .55; T.vy = Math.min(6, Math.abs(hizY()) * .5); T.y = VB.r; ses('sek'); if (M.faz !== 'oyun') return;
    M.skor[t]++; M.kaz = t; if (t !== M.bas) M.sira[t]++; M.bas = t; M.faz = 'sayi'; M.ft = 0; if (k) { k.ist.sayi++; k.enerji = Math.min(100, k.enerji + 16); if (V.tur === 'servis') k.ist.rib++; }
    const f = M.skor[t] - M.skor[1 - t], ek = f === 0 ? 'esit' : f === 1 && M.skor[1 - t] ? 'one_' + renk(t).kod : null, dis = !ic && T.tk !== t && !(k && T.tur === 'pas'), son = sonMu(); Halka.at(T.x, .02, T.z, renk(t).f, 3.4); Toz.at(30, T.x, .3, T.z, [renk(t).forma, '#fff3df', renk(t).serit], { hiz: 4, boy: .32, omur: 1 }); Arena.cos(son ? 1.1 : .7); ses('duduk'); ses('sevinc', k && V.tur !== 'gec' ? 1 : .7);
    const m = dis ? 'Top dışarıda!' : k && V.tur === 'servis' ? `${k.ch.ad} servisten sayı aldı!` : k && V.tur === 'smac' ? `${k.ch.ad} smaçladı!` : k && V.tur === 'blok' ? `${k.ch.ad} duvar oldu!` : `Sayı ${renk(t).takim}!`; Olay.duyur(m, renk(t).f, 1.6); soyle(dis ? 'v_dis' : k && V.tur === 'smac' ? 'v_smac' : k && V.tur === 'blok' ? 'v_blok' : 'v_sayi', dis || !k ? null : k.ch.id, 4, son ? null : ek); Olay.skor(t);
  }
  const sonMu = () => { const a = Math.max(...M.skor), f = Math.abs(M.skor[0] - M.skor[1]); return a >= M.hedef && f > 1 || a >= M.hedef + 6; };

  /* ---------- oyuncuların aklı: nereye koşacak, ne yapacak ---------- */
  function akil(p, dt, insan) {
    const T = M.top, g = p.on, Y = yn(p.t), oy = oyT(), n = kac(p.t); g.mx = g.mz = 0; let [tx, tz] = evi(p), acele = .85; const zr = M.zor, bot = !M.insan.some(h => h.t === p.t);
    if (M.faz === 'sayi' && M.ft < 1.6 && p.t === M.kaz) { const l = M.takim[p.t].length, a = p.i / l * TAU + .5, r = l > 3 ? 1.2 : .98, x = Y * 4.3 + Math.cos(a) * r - p.x, z = Math.sin(a) * r - p.z, d = Math.hypot(x, z); p.uzk = d; if (d > .15) { const k = Math.min(.9, d / .8); g.mx = x / d * k; g.mz = z / d * k; } return; } if (M.faz === 'sayi' && M.ft < 1.2 || M.faz === 'giris') return; if (T.mod === 'elde' && T.sahip === p && M.faz === 'oyun') { if (!insan && p.mod === 'normal' && M.ft > .9) { p.mod = 'servis'; p.mt = 0; p.at = rast(.45, .84); ses('zip'); } return; }
    if (T.mod === 'uc' && oy === p.t && !(T.birakir && T.gec)) {
      if (p === T.gid) {
        const tep = T.sert > .5 ? (bot ? [.3, .2, .12] : [.22, .16, .12])[M.o.zor == null ? 1 : M.o.zor] : .05; if (T.t < tep && !insan) return; acele = 1.12; const v = n >= 1 ? vurPlan(p) : null, vur = v && (n === 2 || p.niyet && p.niyet.k === 'vur');
        if (vur) { tx = v.b[0] + Y * 1.75; tz = v.b[2]; if (!insan && !p.niyet) p.niyet = { k: 'vur', z: M.zaman, sup: p.enerji >= 100 }; }
        else { const par = T.sert < .3 && n < 2, a = zamanY(par ? p.boy + .14 : .95), b = yerT(sinir(a || T.t, T.t, T.s)); tx = b[0] + Y * .3; tz = b[2]; if (T.sert > .5) { const u = sinir(((p.x - T.x) * T.v0[0] + (p.z - T.z) * T.v0[2]) / (T.v0[0] ** 2 + T.v0[2] ** 2), 0, T.s - T.t); const c = yerT(T.t + u); if (c[1] < p.boy * .8) { tx = c[0]; tz = c[2]; } } if (!insan && (!p.niyet || p.niyet.k === 'vur')) p.niyet = { k: n === 2 ? 'gec' : 'pas', z: M.zaman };
          const kal = Math.max(.01, (a || T.s) - T.t), u = Math.hypot(tx - p.x, tz - p.z); p.tip = kal < .5 && u < 1.6 ? par && (p.niyet || insan) ? 2 : 1 : 0; if (!insan && ozgur(p) && kal < .42 && u > p.en + .75 && u < 3 && p.dalNo !== T.no) { p.dalNo = T.no; if (Math.random() < (.3 + p.ch.sav * .1) * (bot ? zr.cal + .3 : 1)) return dal(p, tx - p.x, tz - p.z); } }
      } else if (n >= 1) { const [d, z] = kon(p); if (n === 1 && T.gid) { tx = Y * (d < 3 ? 3.2 : 4.4); tz = Math.sign(z || (T.gid.z > 0 ? -1 : 1)) * (d < 3 ? 2.8 : 2.4); } else { tx = Y * (d < 3 ? 2.6 : 4.8); tz = z * .8; } }
    } else if (T.mod === 'uc' && T.tk !== p.t && !T.gec && T.dok >= 1) { // rakip hücum hazırlıyor: ön sıra bloğa gider
      const a = T.gid, l = M.takim[p.t].slice().sort((x, y) => derin(x) - derin(y)), bz = a && a.mod === 'vur' && a.vr ? a.vr.z1 : T.hz, on = l.length > 3 ? l.slice(0, 2).sort((x, y) => Math.abs(x.z - bz) - Math.abs(y.z - bz)) : l.slice(0, 1), bi = on.indexOf(p); if (a && T.dok === 2 && bi >= 0) { tx = Y * .62; tz = bi ? bz + (Math.sign(p.z - on[0].z) || (bz > 0 ? -1 : 1)) * .92 : bz; acele = 1.1; if (a.mod === 'vur' && a.vr) { if (p.blokNo !== T.no) { p.blokNo = T.no; p.blokZ = Math.random() < Math.min(1, zr.blok + .2) * (.62 + p.ch.sav * .09) * (bot ? 1.15 : 1) ? rast(.22, .4) : -1; } if (!insan && p.blokZ > 0 && a.vr.D - a.mt < p.blokZ && ozgur(p) && Math.abs(p.z - tz) < 1.3) { p.blokZ = -1; blokZip(p); return; } } }
      else if (a) { const d = kon(p)[0], hz = T.dok === 2 ? Math.sign(T.hz) * -.55 : 0; if (d > 3) tx = Y * (T.dok === 2 ? 6.3 : 5.9); tz = tz * 1.06 + hz + (T.hz - tz) * .1; } // vuruşta geriye çekilip bloğun açık bıraktığı yanı tutar
    }
    if (p !== T.gid) p.tip = 0; const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz); p.uzk = d; if (d > .1) { const k = Math.min(1, d / .55) * acele * (bot ? zr.hiz : .98); g.mx = dx / d * k; g.mz = dz / d * k; }
  }
  function blokZip(p) { p.mod = 'blokV'; p.mt = 0; p.vy = Math.sqrt(2 * 15 * (zipY(p) - .08)); ses('zip'); }
  function dal(p, x, z) { const d = Math.hypot(x, z) || 1; p.mod = 'dal'; p.mt = 0; p.tip = 0; p.vx = x / d * 7.6; p.vz = z / d * 7.6; p.yon = Math.atan2(x, z); ses('gicir'); }

  /* ---------- oyuncunun tuşları ---------- */
  function tus(p, G) {
    const T = M.top, { aBas, bBas, cBas, dBas } = G; G.aBas = G.bBas = G.cBas = G.dBas = false; if (M.faz !== 'oyun') return; const h = M.insan[p.insan], n = kac(p.t), biz = oyT() === p.t && T.mod === 'uc'; if (dBas && T.sahip !== p) { h.oto = M.zaman + 1.4; const l = M.takim[p.t].filter(q => q.insan == null && q.mod !== 'dal'), b = enYakin(l, biz ? { x: T.hx, z: T.hz } : T); if (b && !M.kilit) kontrol(h, b); return; } if (!ozgur(p) || p.y > .05) return;
    if (T.sahip === p) { if (aBas) { p.mod = 'servis'; p.mt = 0; p.at = null; p.birak = false; ses('zip'); } return; }
    if (cBas && p.enerji >= 100 && biz && n >= 1 && T.son !== p) { p.niyet = { k: 'vur', z: M.zaman, sup: true }; return; } if (cBas) { const m = Math.hypot(G.mx, G.mz); if (m > .3) dal(p, G.mx, G.mz); else if (T.mod === 'uc') dal(p, T.hx - p.x, T.hz - p.z); return; }
    if (aBas) { if (biz && T.son !== p) p.niyet = { k: n ? 'vur' : 'pas', z: M.zaman }; else if (!biz) blokZip(p); } if (bBas && biz && T.son !== p) p.niyet = { k: n === 2 ? 'gec' : 'pas', z: M.zaman };
  }
  function otoV(h) { // top bize gelirken topa gidecek oyuncu, rakipteyken fileye yakın oyuncu seçilir
    const T = M.top, p = h.p; if (M.kilit || M.faz !== 'oyun' || T.mod !== 'uc' || M.zaman < (h.oto || 0) || !ozgur(p) || p.y > .05) return; const oy = oyT(); let d = oy === h.t ? T.gid : T.dok >= 1 && !T.gec && T.gid ? enYakin(M.takim[h.t], { x: yn(h.t) * .8, z: T.hz }) : null; if (!d || d === p || d.insan != null) return;
    const o = M.insan.filter(k => k !== h && k.t === h.t)[0]; if (o && T.son !== p && (T.son === o.p || uzak(p, d) > uzak(o.p, d))) return; if (oy !== h.t && derin(p) < derin(d) + .6) return; kontrol(h, d); h.oto = M.zaman + .3; h.don = M.zaman + .4;
  }

  /* ---------- bir adım ---------- */
  function adimV(dt, girdi) {
    const T = M.top; M.zaman += dt; M.ft += dt; M.sars = Math.max(0, (M.sars || 0) - dt * 1.6); if (M.gosteri && M.faz === 'giris') { M.faz = 'oyun'; M.ft = 0; }
    if (M.faz === 'giris') { if (!M.selam) { M.selam = 1; Ses.soyle('v_merhaba', null, 4); } const k = 3 - Math.floor(M.ft - .6); if (M.ft > .6 && k !== M.sayan && k >= 0) { M.sayan = k; if (k > 0) { Olay.duyur(String(k), '#fff3df', .8, 0, '', 1); Ses.cal('tik'); } } if (M.ft > 3.6) { M.faz = 'oyun'; M.ft = 0; Olay.duyur('Başla!', '#ffd95e', .9, 0, '', 1); Ses.soyle('v_basla', null, 5); Ses.cal('duduk'); Arena.cos(.7); } }
    if (M.faz === 'sayi' && M.ft > 2.1) { if (sonMu()) { if (M.gosteri) { M.skor = [0, 0]; } else return macBitir(); } M.faz = 'baslat'; M.ft = 0; hazirla(false); }
    if (M.faz === 'baslat' && M.ft > .5) { const s = M.servis, e = evi(s); if (Math.hypot(s.x - e[0], s.z - e[1]) < .5 || M.ft > 2.6) { if (M.ft > 2.6) { s.x = e[0]; s.z = e[1]; } M.faz = 'oyun'; M.ft = 0; ses('duduk'); } }
    gidecek(); for (const h of M.insan) otoV(h);
    for (const p of M.oyn) {
      for (const k in p.fx) if (p.fx[k] > 0) p.fx[k] -= dt; if (M.faz === 'oyun') { const e = p.enerji; p.enerji = Math.min(100, p.enerji + dt * 2.6); if (e < 100 && p.enerji >= 100 && p.insan != null) Ses.cal('dolu'); } p.mt += dt; if (p.niyet && p.niyet.no == null) p.niyet.no = T.no; if (p.niyet && (T.mod !== 'uc' || p.niyet.no !== T.no)) p.niyet = null;
      const G = p.insan != null && girdi ? girdi[p.insan] : null; if (G) G.bosta = G.mx || G.mz || G.a || G.aBas || G.bBas || G.cBas || G.dBas ? 0 : (G.bosta || 0) + dt; const var_ = G && G.bosta < 3.5;
      if (M.faz === 'bitti') { p.on.mx = p.on.mz = 0; } else akil(p, dt, !!var_);
      if (var_) { p.nx = G.mx; p.nz = G.mz; const h = M.insan[p.insan]; if (Math.hypot(G.mx, G.mz) > .15 && T.sahip !== p && !(M.zaman < (h.don || 0)) && !(p.niyet && p.niyet.k === 'vur') && M.faz !== 'giris') { p.on.mx = G.mx; p.on.mz = G.mz; } /* çubuğa dokunulmazsa oyuncu topa kendisi gider */ tus(p, G); if (p.mod === 'servis' && !p.birak) p.birakIste = !G.a; } else p.nx = p.nz = 0;
      hareketV(p, dt);
    }
    cakisma(); for (const p of M.oyn) if (p.mod !== 'vur') p.x = yn(p.t) * sinir(derin(p), .42, VB.X + 3.4); topV(dt);
  }
  function hareketV(p, dt) {
    const T = M.top, Y = yn(p.t); let mx = p.on.mx, mz = p.on.mz; const b = Math.hypot(mx, mz); if (b > 1.12) { mx *= 1.12 / b; mz *= 1.12 / b; }
    if (p.niyet && p.niyet.k === 'vur' && ozgur(p) && p.y <= 0 && T.son !== p && !vurBasla(p)) p.niyet.k = kac(p.t) === 2 ? 'gec' : 'pas'; // yetişemezse pas olur
    if (p.mod === 'vur') { const V = p.vr; if (!p.birak) { const u = p.u = Math.min(1, p.mt / V.D), e = egri(u), q = sinir((p.mt - V.D + .36) / .36, 0, 1); p.vx = (V.x1 - V.x0) / V.D; p.vz = (V.z1 - V.z0) / V.D; p.x = V.x0 + (V.x1 - V.x0) * e; p.z = V.z0 + (V.z1 - V.z0) * e; p.y = V.y1 * Math.sin(q * Math.PI / 2); yonel(p, Math.atan2(-Y, -.25 * Math.sign(p.z)), dt * 12); if (T.no !== V.no || T.mod !== 'uc') { p.mod = 'zipla'; p.vy = 0; } else if (u >= 1) smacVur(p); } else { p.vy -= 15 * dt; p.y += p.vy * dt; p.x += Y * .6 * dt; if (p.y <= 0) { p.y = 0; p.vy = 0; p.yt = M.zaman; p.mod = 'normal'; p.birak = false; } } adimSay(p, dt); return; }
    if (p.mod === 'servis') { p.vx = p.vz = 0; if (!p.birak) p.y = sicrar(p) * Math.sin(Math.PI * sinir((p.mt - .4) / .8, 0, 1)); else if (p.y > 0) { p.vy = Math.min(p.vy, 0) - 15 * dt; p.y = Math.max(0, p.y + p.vy * dt); if (!p.y) { p.vy = 0; p.yt = M.zaman; } } yonel(p, Math.atan2(-Y, 0), dt * 12); if (!p.birak && (p.insan != null && p.at == null ? p.birakIste && p.mt > .3 || p.mt > .9 : p.mt > (p.at || .6))) servisVur(p); if (p.birak && p.mt > p.bt + .35) { p.mod = 'normal'; p.birak = false; } return; }
    if (p.mod === 'dal') { const k = Math.exp(-(p.mt < .32 ? .6 : 7) * dt); p.vx *= k; p.vz *= k; if (p.mt > .85) p.mod = 'normal'; }
    else { const yer = p.y <= 0, H = (5.75 + p.ch.hiz * .5) * (p.mod === 'mans' || p.mod === 'parm' ? .35 : M.zaman - (p.yt == null ? -9 : p.yt) < .16 ? .5 : 1), k = 1 - Math.exp(-(yer ? 9 : 1) * dt); p.vx += (mx * H - p.vx) * k; p.vz += (mz * H - p.vz) * k; if ((p.mod === 'mans' || p.mod === 'parm') && p.mt > .34) p.mod = 'normal'; }
    p.x += p.vx * dt; p.z = sinir(p.z + p.vz * dt, -VB.Z - 2.6, VB.Z + 2.6); if (p.y > 0 || p.vy > 0) { p.vy -= 15 * dt; p.y += p.vy * dt; if (p.y <= 0) { p.y = 0; p.vy = 0; p.yt = M.zaman; if (p.mod === 'blokV' || p.mod === 'zipla') p.mod = 'normal'; } } else if (p.mod === 'zipla') p.mod = 'normal';
    const hv = Math.hypot(p.vx, p.vz); p.kosT = hv > 4.3 && p.mod === 'normal' && !p.tip ? (p.kosT || 0) + dt : 0; const kos = p.kosT > .12 && (p.insan != null || p.uzk > 1.2), kut = M.faz === 'sayi' && p.t === M.kaz && M.ft < 1.7 && hv < 2.4;
    if (kos) yonel(p, Math.atan2(p.vx, p.vz), dt * 11); else if (kut) yonel(p, Math.atan2(Y * 4.3 - p.x, -p.z), dt * 10); // uzağa giderken döner koşar, yaklaşınca yüzünü topa çevirir
    else if (p.mod !== 'dal') yonel(p, p.mod === 'blokV' || T.sahip === p ? Math.atan2(-Y, 0) : Math.atan2(T.x - p.x - Y * .4, T.z - p.z), dt * 10); adimSay(p, dt);
  }
  function topV(dt) {
    const T = M.top, s = T.sahip; if (s) { const fx = Math.sin(s.yon), fz = Math.cos(s.yon), sh = s.boy * .66; let f = s.en + .22, y = sh * .82; if (s.mod === 'servis') { const q = Math.min(1, s.mt / .9); f = .4 - .06 * q; y = servisY(s, Math.min(s.mt, .92)) - s.y; } const k = s.mod === 'servis' ? 1 : Math.min(1, dt * 16); T.x += (s.x + fx * f - T.x) * k; T.y += (s.y + y - T.y) * k; T.z += (s.z + fz * f - T.z) * k; return; }
    if (T.mod === 'uc') {
      const x0 = T.x; T.t += dt; [T.x, T.y, T.z] = yerT(Math.min(T.t, T.s)); if (T.gec && x0 * T.x <= 0 && x0 !== T.x && T.tur !== 'blok') { if (T.y < VB.NY + .75) Arena.fileSal(T.z, T.y < VB.NY + .45 ? .5 : .2); const no = T.no; if (T.tur !== 'servis') blokBak(); if (T.no !== no) return; }
      const t = oyT(), iner = hizY() < 0; if (M.faz === 'oyun' && T.t > .09) { let e = null, ed = 1e9; for (const p of M.takim[t]) { if (p === T.son && !T.gec || p.mod === 'vur' || p.mod === 'servis' || p.mod === 'blokV' || p.mod === 'mans' || p.mod === 'parm' || derin(p) * 1 < 0 || T.x * yn(t) < 0) continue; if (T.birakir && T.gec && !p.niyet) continue; if (p.insan == null && p !== T.gid && p.mod !== 'dal') continue; const da = p.mod === 'dal', d = uzak(p, T); if (d > p.en + (da ? 1.35 : .62) || d >= ed) continue; if (da && p.mt > .6) continue; e = p; ed = d; }
        if (e) { const da = e.mod === 'dal', k = e.niyet && e.niyet.k, par = T.sert < .3 && k === 'pas' || k === 'gec' && T.sert < .3; if (da ? T.y < 1.25 : T.sert > .5 ? T.y < e.boy * .8 : par && iner && T.y <= e.boy + .2 && T.y > e.boy * .8) pasV(e, da || T.sert > .5 ? 1 : 2); else if (!da && iner && T.y <= 1) pasV(e, 1); if (T.t < .001) return; } }
      if (T.t >= T.s) yereDustu(); return;
    }
    if (T.mod === 'bos') { T.vy -= 15 * dt; T.x += T.vx * dt; T.y += T.vy * dt; T.z += T.vz * dt; if (T.y < VB.r) { T.y = VB.r; if (T.vy < -1.5) ses('sek'); T.vy = Math.abs(T.vy) * .62; T.vx *= .8; T.vz *= .8; if (T.vy < .7) T.vy = 0; } if (Math.abs(T.x) > SAHA.X) { T.x = Math.sign(T.x) * SAHA.X; T.vx *= -.5; } if (Math.abs(T.z) > SAHA.Z) { T.z = Math.sign(T.z) * SAHA.Z; T.vz *= -.5; } }
  }

  /* ---------- görüntü ---------- */
  const VMOD = ['servis', 'mans', 'parm', 'vur', 'blokV', 'dal'];
  const modu = p => VMOD.includes(p.mod) || p.mod === 'zipla' ? p.mod : M.faz === 'bitti' ? (M.skor[p.t] > M.skor[1 - p.t] ? 'sevin' : 'uzgun') : M.faz === 'sayi' && M.ft < (p.t === M.kaz ? 1.7 : 1.3) ? (p.t !== M.kaz ? 'uzgun' : Math.hypot(p.vx, p.vz) < 2.4 ? 'sevin' : 'normal') : p.tip === 1 ? 'mans' : p.tip === 2 ? 'parm' : M.faz === 'giris' && !p.i ? 'poz' : M.top.sahip !== p && M.faz !== 'baslat' && Math.hypot(p.vx, p.vz) < 2.2 ? 'bekle' : 'normal';
  function eller(p, mod, L, R, fx, fz) {
    const T = M.top, rx = -fz, rz = fx, sh = p.boy * .66, K = p.kolB * .97, m = p.mt, on = (e, y, f, u, w = 1) => { e.v.set(p.x + rx * y + fx * f, p.y + u, p.z + rz * y + fz * f); e.w = w; }, top = (e, y, f, u, w = 1) => { e.v.set(T.x + rx * y + fx * f, T.y + u, T.z + rz * y + fz * f); e.w = w; }; L.w = R.w = 0;
    if (T.sahip === p && mod !== 'servis') { top(R, .2, 0, 0); top(L, -.2, 0, 0); }
    else if (mod === 'mans') { const v = p.mod === 'mans' ? Math.sin(Math.min(1, m / .3) * Math.PI) * .24 : 0, y = p.boy * .36 + v, f = K * .82; on(R, .035, f, y); on(L, -.035, f, y); } // iki kol birleşik, dirsekler düz
    else if (mod === 'parm') { const v = p.mod === 'parm' ? Math.sin(Math.min(1, m / .3) * Math.PI) * .22 : 0; on(R, .17, .2, p.boy + .04 + v); on(L, -.17, .2, p.boy + .04 + v); }
    else if (mod === 'servis') { if (!p.birak) { const q = egri((m - .1) / .3); on(R, .3 + .02 * q, .1 - .4 * q, sh * .9 + (p.boy * 1.02 - sh * .9) * q); on(L, -.1, .4, sh * .7 + (sh * .3 + K * .85) * egri(m / .26), 1); } else { const q = egri((m - (p.bt || .6)) / .26); on(R, .06, .3 + .3 * Math.sin(q * 2.2), sh + K * (.95 - 1.2 * q)); } }
    else if (mod === 'vur') { if (!p.birak) { const kl = p.u > .02 ? p.mt / p.u - p.mt : 1, q = egri((.36 - kl) / .2), c = egri((.075 - kl) / .07), g = egri((.62 - kl) / .2) * (1 - q); if (g > .01 && q < .01) { L.w = R.w = 0; return 0; } on(R, .26 - .1 * c, -.34 * q + .7 * c, sh * .72 + (p.boy * 1.05 - sh * .72) * q + (sh + K * .96 - p.boy * 1.05) * c); on(L, -.2, .1 + .24 * q, sh * .7 + (sh * .3 + K * .92) * q); } else { const q = egri((p.mt - (p.bt == null ? p.mt - .2 : p.bt)) / .24); on(R, .04, .42 + .2 * Math.sin(q * 2), sh + K * (.92 - 1.25 * q)); } }
    else if (mod === 'blokV') { const q = egri(m / .16), ic = .24 * egri((m - .12) / .16); on(R, .2, .12 + .12 * q + ic, sh + K * (.2 + .78 * q)); on(L, -.2, .12 + .12 * q + ic, sh + K * (.2 + .78 * q)); } // eller filenin üstünden karşıya uzanır
    else if (mod === 'dal') { const w = 1 - egri((m - .5) / .25), f = sh + K * .85; on(R, .05, f, .34, w); on(L, -.05, f, .34, w); }
    return 0;
  }
  function ek(p) {
    const T = M.top, z = M.zaman; if (p.y > .02) p.tepe = Math.max(p.tepe || 0, p.y); else { if (p.tepe > .18) { p.inT = z; p.inG = Math.min(1, .45 + p.tepe * .6); } p.tepe = 0; } const oy = M.uzak ? T.oy : oyT();
    return { inis: p.inT == null ? 0 : p.inG * (1 - egri((z - p.inT) / .36)), al: T.mod === 'uc' && oy === p.t && T.x * yn(p.t) < 0 ? 1 : 0, kal: p.mod === 'vur' && p.u > .02 ? p.mt / p.u - p.mt : 1, hav: p.y > .08 };
  }
  const egim = p => p.mod === 'dal' ? 1.3 * egri(p.mt / .2) * (1 - egri((p.mt - .55) / .3)) : 0;
  /* topun düşeceği yeri gösteren halka */
  const isR = new THREE.Mesh(new THREE.RingGeometry(.4, .52, 40), new THREE.MeshBasicMaterial({ transparent: true, opacity: .95, depthWrite: false, toneMapped: false })), isD = new THREE.Mesh(new THREE.RingGeometry(.92, 1, 48), isR.material); for (const m of [isR, isD]) { m.rotation.x = -Math.PI / 2; m.position.y = .04; m.renderOrder = 2; m.visible = false; sahne.add(m); }
  function isaret() { const v = !!(M && M.voley && M.top.mod === 'uc' && !M.gosteri); isR.visible = isD.visible = v; if (!v) return; const T = M.top; isR.position.x = isD.position.x = T.hx; isR.position.z = isD.position.z = T.hz; isD.scale.setScalar(.5 + Math.max(0, T.y - VB.r) * .34); const t = T.oy == null ? oyT() : T.oy; isR.material.color.set(t < 0 ? '#ffffff' : renk(t).f); }

  /* tuş adları: top kimdeyse ona göre değişir */
  function tusAd(p) {
    const T = M.top, uz = M.uzak, oy = uz ? T.oy : oyT(), n = uz ? (oy === p.t ? T.n : 0) : kac(p.t), biz = oy === p.t && T.mod === 'uc', tek = M.kilit, dolu = p.enerji >= 100; let l;
    if (T.sahip === p) l = [['Servis at', 1], ['Pas', 0], ['Topa atla', 0], ['', 0]]; else if (biz) l = [[n ? 'Smaç' : 'Karşıla', 1], [n === 2 ? 'Karşıya at' : 'Pas', 1], n && dolu ? ['Süper smaç', 1] : ['Topa atla', 1], tek ? ['', 0] : ['Oyuncu değiştir', 1]]; else l = [['Blok yap', 1], ['Pas', 0], ['Topa atla', 1], tek ? ['', 0] : ['Oyuncu değiştir', 1]];
    l.sv = !biz && T.sahip !== p; return l;
  }
  function kam(K, B, dik, q) { const T = M.top, y = Math.max(0, T.y - 3); if (dik) { K.set(-(VB.X + 9.6) * q, 10.8, sinir(T.z, -5, 5) * .42); B.set(1.2 * q, 1.5 + y * .3, sinir(T.z, -5, 5) * .4); } else { const g = Math.max(0, 1.75 - kamera.aspect) * 6, x = sinir(T.x, -9, 9); K.set(x * .4, 6.9 + g * .3, 15.9 + g); B.set(x * .46, 2.35 + y * .28, -.7); } }
  const paket = () => (oyT() + 1) + 4 * (oyT() >= 0 ? kac(oyT()) : 0), ac = v => { const T = M.top; T.oy = (v & 3) - 1; T.n = v >> 2; };
  return { kur, adim: adimV, mod: modu, eller, egim, ek, isaret, tusAd, kam, paket, ac, oyT, kac };
})();
