/* Kozmik Smaç - bütün sesler ve müzik burada kodla üretilir */
'use strict';
const Ses = (() => {
  let c, ana, muz, efk, acik = true, gur, adim = 0, sonra = 0;
  function baslat() {
    if (c) { if (c.state === 'suspended') c.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    c = new A(); ana = c.createGain(); ana.gain.value = acik ? .8 : 0; const s = c.createDynamicsCompressor(); ana.connect(s); s.connect(c.destination);
    muz = c.createGain(); muz.gain.value = .26; muz.connect(ana); efk = c.createGain(); efk.gain.value = .8; efk.connect(ana);
    gur = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = gur.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    sonra = c.currentTime + .1; setInterval(cal, 60);
    evKur(); setTimeout(() => spikerKur(tribunKur), 900);
  }
  /* ana ekran ve takım seçme müziği: muzik.js'teki özgün beste, hafif çalar; maç başlayınca susar */
  let evK, ev = true, mzk = true; const EV = .17, coz = (s, f, h) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); c.decodeAudioData(u.buffer, f, h); };
  function evKur() { if (!self.MUZIK) return; coz(MUZIK.ses, x => { evK = c.createGain(); evK.gain.value = 0; evK.connect(ana); const w = c.createBufferSource(); w.buffer = x; w.loop = true; w.loopStart = .2; w.loopEnd = .2 + MUZIK.dongu; w.connect(evK); w.start(c.currentTime + .05, .27); evK.gain.setTargetAtTime(ev && mzk ? EV : 0, c.currentTime + .05, .25); }, () => { }); }
  function yer(ad) { ev = ad !== 'mac'; if (!c) return; const t = c.currentTime; for (const [k, v] of [[evK, ev && mzk ? EV : 0], [trbK, ev ? .1 : TRB]]) if (k) { k.gain.cancelScheduledValues(t); k.gain.setTargetAtTime(v, t, .3); } }
  /* tribün: onlarca kişinin uğultusu bir kez hesaplanır, sonra döner durur */
  let trb, trbK, spk, spkK, konus = null; const TRB = .3, sonS = {};
  function tribunKur() {
    const sn = 8, O = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!O) return; const h = 22050, o = new O(2, sn * h, h), r = (a, b) => a + Math.random() * (b - a);
    const cik = o.createGain(); cik.gain.value = .21; cik.connect(o.destination);
    for (let i = 0; i < 26; i++) { // her kişi: kendi ses tonu, ağız biçimi, hece temposu, salondaki yeri
      const k = o.createOscillator(), a = o.createBiquadFilter(), b = o.createBiquadFilter(), g = o.createGain(), p = o.createStereoPanner ? o.createStereoPanner() : o.createGain(), taban = i % 2 ? r(180, 270) : r(95, 150); k.type = 'sawtooth'; a.type = b.type = 'bandpass'; a.Q.value = 4; b.Q.value = 6; if (p.pan) p.pan.value = r(-.9, .9);
      k.connect(a); k.connect(b); a.connect(g); b.connect(g); g.connect(p); p.connect(cik); g.gain.value = 0; let t = r(0, .5);
      while (t < sn) { const u = r(.09, .24), v = Math.random() < .2 ? 0 : r(.12, .5); k.frequency.setTargetAtTime(taban * r(.85, 1.3), t, .04); a.frequency.setTargetAtTime(r(350, 850), t, .03); b.frequency.setTargetAtTime(r(1000, 2300), t, .03); g.gain.setTargetAtTime(v, t, .03); g.gain.setTargetAtTime(v * .15, t + u * .7, .03); t += u; } k.start(0);
    }
    const n = o.createBufferSource(), f = o.createBiquadFilter(), g = o.createGain(), d = o.createBuffer(1, sn * h, h), q = d.getChannelData(0); let e = 0; for (let i = 0; i < q.length; i++) { e = e * .97 + (Math.random() * 2 - 1) * .1; q[i] = e; } n.buffer = d; f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = .4; g.gain.value = 1.3; n.connect(f); f.connect(g); g.connect(cik); n.start();
    o.oncomplete = x => {
      const y = x.renderedBuffer, ek = h, L = y.length - ek; trb = c.createBuffer(2, L, h);
      for (let s = 0; s < 2; s++) { const a = y.getChannelData(s), z = trb.getChannelData(s); for (let i = 0; i < L; i++) z[i] = i < ek ? a[i] * Math.sqrt(i / ek) + a[L + i] * Math.sqrt(1 - i / ek) : a[i]; } // ek yeri duyulmasın
      trbK = c.createGain(); trbK.gain.value = ev ? .1 : TRB; trbK.connect(ana); const w = c.createBufferSource(); w.buffer = trb; w.loop = true; w.connect(trbK); w.start();
    }; o.startRendering();
  }
  function cosku(v) { // sayıda aynı kalabalık coşar, sonra yatışır
    if (!trb || !acik) return; const t = c.currentTime, w = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); w.buffer = trb; w.playbackRate.value = 1.25 + Math.random() * .15; f.type = 'peaking'; f.frequency.value = 1150; f.gain.value = 7;
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.75 * v, t + .28); g.gain.setTargetAtTime(.0001, t + 1.1, .7); w.connect(f); f.connect(g); g.connect(ana); w.start(t, Math.random() * 3); w.stop(t + 5);
    for (let i = 0; i < 34 * v; i++) hisi(.035, { f: 1100 + Math.random() * 1500, q: 1.6, v: .035 + Math.random() * .05, t: t + .35 + Math.random() * 2.2 }); // alkış
  }
  /* spiker: bütün cümleler spiker.js içindeki tek kayıtta. soyle('smac', 'cinar', 4) önce adı, sonra cümleyi okur; önemli olay önemsizin sözünü keser */
  function spikerKur(son) {
    if (!self.SPIKER) return son(); spkK = c.createGain(); spkK.gain.value = 1.15; spkK.connect(ana); coz(SPIKER.ses, x => { spk = x; son(); }, son);
  }
  function soyle(grup, kim, onem = 1, ek) {
    if (!spk || !acik || c.state !== 'running') return; const t = c.currentTime, surer = konus && t < konus.bit;
    if (surer && onem <= konus.onem) return;
    const sec = g => { const l = SPIKER.k[g]; if (!l) return; let i = Math.floor(Math.random() * l.length); if (l.length > 1 && i === sonS[g]) i = (i + 1) % l.length; sonS[g] = i; return l[i]; }, sira = [kim && sec('ad_' + kim), sec(grup), ek && sec(ek)].filter(Boolean); if (!sira.length) return;
    if (surer) { konus.g.gain.setTargetAtTime(0, t, .025); konus.l.forEach(k => { try { k.stop(t + .12); } catch (e) { } }); }
    const g = c.createGain(), l = []; g.connect(spkK); let z = t + (surer ? .1 : .03);
    sira.forEach(([b, s], i) => { const k = c.createBufferSource(); k.buffer = spk; k.connect(g); k.start(z, b, s); l.push(k); z += s + (i === sira.length - 1 ? 0 : i || !kim ? .16 : .03); });
    konus = { g, l, onem, bit: z, grup, kim }; for (const [k, a, b] of [[muz, .13, .26], [trbK, TRB * .6, TRB]]) if (k) { k.gain.cancelScheduledValues(t); k.gain.setTargetAtTime(a, t, .06); k.gain.setTargetAtTime(b, z, .25); }
  }
  function ton(f, s, o = {}) { if (!c || !acik) return; const t = o.t || c.currentTime, k = c.createOscillator(), g = c.createGain(); k.type = o.tip || 'sine'; k.frequency.setValueAtTime(f, t); if (o.f2) k.frequency.exponentialRampToValueAtTime(o.f2, t + s); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(o.v || .3, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + s); k.connect(g); g.connect(o.c || efk); k.start(t); k.stop(t + s + .05); }
  function hisi(s, o = {}) { if (!c || !acik) return; const t = o.t || c.currentTime, n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); n.buffer = gur; f.type = o.tip || 'bandpass'; f.frequency.setValueAtTime(o.f || 1000, t); if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + s); f.Q.value = o.q || .8; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(o.v || .3, t + (o.gir || .005)); g.gain.exponentialRampToValueAtTime(.0001, t + s); n.connect(f); f.connect(g); g.connect(o.c || efk); n.start(t, Math.random()); n.stop(t + s + .05); }
  /* özgün müzik: 112 vuruş, dört ölçülük döngü */
  const nota = n => 440 * Math.pow(2, (n - 69) / 12), kok = [38, 38, 41, 36], bas = [1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0], ez = [[0, 7, 12, 15], [0, 7, 10, 15], [0, 7, 12, 16], [0, 7, 10, 14]];
  function cal() {
    if (!c || c.state !== 'running') return; if (sonra < c.currentTime - .3) sonra = c.currentTime + .05; const s = 60 / 112 / 4;
    while (sonra < c.currentTime + .2) {
      const b = adim % 16, o = (adim >> 4) % 4, t = sonra + (b % 2 ? s * .18 : 0), kat = (adim >> 6) % 4; if (acik && mzk && !(ev && self.MUZIK)) {
        if (b % 8 === 0 || b === 10) ton(130, .16, { f2: 42, v: .8, t, c: muz }); if (b === 4 || b === 12) { hisi(.15, { f: 1900, v: .5, t, c: muz }); ton(210, .08, { f2: 140, v: .3, t, c: muz }); } hisi(b % 4 === 2 ? .09 : .03, { tip: 'highpass', f: 7500, v: .16, t, c: muz });
        if (bas[b]) ton(nota(kok[o] + (b === 14 ? 12 : b === 11 ? 10 : 0)), .2, { tip: 'triangle', v: .75, t, c: muz }); if (kat && b % 2 === 0 && (adim * 7) % 5) ton(nota(kok[o] + 24 + ez[o][(b / 2 + (kat > 1 ? o : 0)) % 4]), .16, { tip: 'square', v: .07, t, c: muz }); if (kat > 1 && (b === 0 || b === 6)) for (const e of [0, 7, 15]) ton(nota(kok[o] + 24 + (e === 15 && o === 2 ? 16 : e)), .32, { tip: 'sawtooth', v: .045, t, c: muz });
      } sonra += s; adim++;
    }
  }
  const E = {
    vurus: (v = 1) => { ton(190, .13, { f2: 70, v: .75 * v }); hisi(.09, { f: 1500, f2: 500, v: .75 * v }); }, manset: () => { ton(170, .1, { f2: 95, v: .4 }); hisi(.06, { f: 800, v: .25 }); },
    sek: () => ton(150, .09, { f2: 68, v: .32 }), pas: () => hisi(.16, { f: 700, f2: 1900, v: .2 }), sut: () => hisi(.22, { f: 500, f2: 1300, v: .16 }), file: () => { hisi(.32, { f: 3800, f2: 1300, v: .55, q: .6 }); }, cember: () => { ton(410, .35, { tip: 'triangle', v: .3 }); ton(617, .25, { v: .16 }); }, cal: () => { hisi(.1, { f: 2300, v: .4 }); ton(500, .12, { f2: 900, tip: 'square', v: .08 }); },
    blok: () => { hisi(.18, { f: 400, v: .8 }); ton(110, .2, { f2: 50, v: .6 }); }, smac: () => { ton(120, .5, { f2: 32, v: 1 }); hisi(.4, { f: 900, f2: 200, v: .8 }); ton(330, .5, { tip: 'triangle', v: .25 }); }, gicir: () => { const f = 1500 + Math.random() * 700; ton(f, .09, { f2: f * 1.35, tip: 'triangle', v: .07 }); hisi(.09, { f: 2600, f2: 3600, q: 5, v: .16 }); }, zip: () => ton(260, .16, { f2: 520, v: .12 }), sec: () => { ton(520, .07, { tip: 'triangle', v: .22 }); ton(780, .1, { tip: 'triangle', v: .22, t: c && c.currentTime + .06 }); }, geri: () => ton(480, .12, { f2: 260, tip: 'triangle', v: .2 }),
    duduk: () => { for (const q of [0, .22]) { ton(2350, .17, { tip: 'square', v: .06, t: c && c.currentTime + q }); hisi(.17, { f: 2400, q: 8, v: .3, t: c && c.currentTime + q }); } }, korna: () => { for (const f of [185, 233, 277]) ton(f, 1.1, { tip: 'sawtooth', v: .12 }); }, tik: () => ton(880, .07, { tip: 'square', v: .07 }), ozel: () => { [0, 4, 7, 12, 16].forEach((n, i) => ton(nota(67 + n), .25, { tip: 'square', v: .09, t: c && c.currentTime + i * .055 })); hisi(.5, { f: 400, f2: 4000, v: .25 }); }, dolu: () => { ton(nota(79), .12, { tip: 'triangle', v: .2 }); ton(nota(84), .2, { tip: 'triangle', v: .2, t: c && c.currentTime + .1 }); },
    buz: () => { [90, 95, 99, 102].forEach((n, i) => ton(nota(n), .3, { v: .13, t: c && c.currentTime + i * .04 })); }, gum: () => { ton(80, .8, { f2: 26, v: 1 }); hisi(.8, { tip: 'lowpass', f: 300, v: .9 }); }, sevinc: (v = 1) => { cosku(v); hisi(1.7, { f: 900, f2: 1300, v: (trb ? .12 : .42) * v, gir: .15, q: .5 }); for (let i = 0; i < 4 * v; i++) ton(900 + Math.random() * 700, .35, { f2: 1500 + Math.random() * 900, v: .035, t: c && c.currentTime + Math.random() * .7 }); }, off: () => hisi(1, { f: 420, f2: 260, v: .4, gir: .12 }), kazan: () => { [62, 66, 69, 74, 69, 74, 78].forEach((n, i) => { for (const e of [0, 12]) ton(nota(n + e), .32, { tip: e ? 'triangle' : 'square', v: .1, t: c && c.currentTime + i * .15 }); }); }
  };
  return {
    baslat, yer, cal(n, a) { if (c && acik) E[n](a); }, soyle, get konus() { return konus; }, get hazir() { return [!!trb, !!spk]; },
    ac(v) { acik = v; if (ana) ana.gain.value = v ? .8 : 0; }, get acik() { return acik; }, muzik(v) { mzk = v; yer(ev ? 'baslik' : 'mac'); }, get mzk() { return mzk; }, get calar() { return !!c && c.state === 'running'; }, dur(v) { if (c) v ? c.suspend() : c.resume(); }
  };
})();
