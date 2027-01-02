/* Kozmik Smaç - ekranlar, tuşlar, kamera ve ana döngü */
'use strict';
const $ = s => document.querySelector(s), el = (t, c, m) => { const e = document.createElement(t); if (c) e.className = c; if (m != null) e.textContent = m; return e; };
const Durum = { ekran: 'yuk', mod: 'tek', spor: 'basket', kisi: 3, sure: 180, zor: 0, A: [], B: [], forma: [0, 1], bak: 'cinar', dur: false, dokunma: TEL };
try { const k = JSON.parse(localStorage.getItem('kozmik-smac') || '{}'); if ([3, 4, 5].includes(k.kisi)) Durum.kisi = k.kisi; if ([120, 180, 300].includes(k.sure)) Durum.sure = k.sure; if ([0, 1, 2].includes(k.zor)) Durum.zor = k.zor; if (Array.isArray(k.forma) && k.forma.length === 2 && k.forma[0] !== k.forma[1] && k.forma.every(i => FORMA[i])) Durum.forma = k.forma; if (k.spor === 'voley') Durum.spor = 'voley'; if (k.ses === false) Ses.ac(false); if (k.muzik === false) Ses.muzik(false); } catch (e) { }
formaKoy(Durum.forma);
const sakla = () => { if (!Ag.rol) try { localStorage.setItem('kozmik-smac', JSON.stringify({ kisi: Durum.kisi, sure: Durum.sure, zor: Durum.zor, spor: Durum.spor, forma: Durum.forma, ses: Ses.acik, muzik: Ses.mzk })); } catch (e) { } };
const bul = id => KADRO.find(k => k.id === id), karistir = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
document.body.classList.toggle('telefon', TEL);
/* iPhone sayfa ayarındaki "yakınlaştırma yok"u dinlemez: iki parmak (yuvarlak + tuş) yakınlaştırma sanılmasın, büyüdüyse geri dönsün */
if (TEL) {
  const d = document, P = { passive: false }, dur = e => { if (e.cancelable) e.preventDefault(); }; let son = 0;
  for (const o of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) d.addEventListener(o, dur, P);
  d.addEventListener('touchstart', e => { if (e.touches.length > 1 || e.target.closest && e.target.closest('#dokun,#ekran')) dur(e); }, P);
  d.addEventListener('touchmove', e => { if (e.touches.length > 1 || e.scale && e.scale !== 1) dur(e); }, P);
  d.addEventListener('touchend', e => { const t = performance.now(); if (t - son < 320 && !(e.target.closest && e.target.closest('button'))) dur(e); son = t; }, P);
  const v = window.visualViewport, m = $('meta[name=viewport]'), asil = m.content; let z = 0; const kucult = () => { if (!v || v.scale < 1.02 || z) return; m.content = asil.replace('initial-scale=1', 'initial-scale=1,minimum-scale=1').replace('maximum-scale=1,', 'maximum-scale=1.001,'); z = setTimeout(() => { m.content = asil; scrollTo(0, 0); z = setTimeout(() => { z = 0; kucult(); }, 700); boyut(); }, 120); };
  if (v) v.addEventListener('resize', () => setTimeout(kucult, 60));
}
/* tuşlar hangi yanda: her cihaz kendi seçer */
let solak = false, elBek = false; try { solak = localStorage.getItem('kozmik-el') === 'sol'; } catch (e) { } const elKoy = v => { solak = v; document.body.classList.toggle('solak', v); try { localStorage.setItem('kozmik-el', v ? 'sol' : 'sag'); } catch (e) { } }; elKoy(solak);
const elSvg = v => `<svg viewBox="0 0 150 76" aria-hidden="true"><rect x="2" y="2" width="146" height="72" rx="12" fill="#143640" stroke="#4a1230" stroke-width="3"/><g transform="${v ? 'translate(150 0) scale(-1 1)' : ''}"><circle cx="30" cy="48" r="17" fill="none" stroke="#fff3df" stroke-width="3"/><circle cx="30" cy="48" r="8" fill="#fff3df"/><circle cx="127" cy="55" r="12" fill="#ffc21f"/><circle cx="101" cy="57" r="11" fill="#8fd3ff"/><circle cx="126" cy="28" r="11" fill="#8ff5e4"/></g></svg>`;
function elSor(sonra) { if (!TEL) return sonra && sonra(); elBek = true; pencere(k => { k.append(el('h2', '', 'Tuşlar hangi yanda olsun?')); const g = el('div', 'elS'); for (const v of [false, true]) { const b = el('button'); b.innerHTML = elSvg(v); b.append(el('span', '', v ? 'Tuşlar solda' : 'Tuşlar sağda')); b.setAttribute('aria-pressed', solak === v); b.onclick = () => { elBek = false; Ses.cal('sec'); elKoy(v); pencereKapat(); if (sonra) sonra(); }; g.append(b); } k.append(g); }); }
/* basketbol mu voleybol mu: ana ekrandaki tuşla seçilir, odada kuranın seçimi geçerlidir */
const voleyMi = () => Durum.spor === 'voley';
function sporKoy(v) { Durum.spor = v === 'voley' ? 'voley' : 'basket'; document.querySelectorAll('#sporS button').forEach(b => b.setAttribute('aria-pressed', b.dataset.spor === Durum.spor)); }
$('#sporS').onclick = e => { const b = e.target.closest('button'); if (!b || b.dataset.spor === Durum.spor) return; Ses.cal('sec'); sporKoy(b.dataset.spor); sakla(); ekran('baslik'); };

/* ---------- boyut ---------- */
let G = 1, Y = 1, dikey = false; const netlik0 = netlik, netG = () => TEL ? netlik : Math.min(netlik0, Math.sqrt(2.3e6 / (G * Y))) * netlik / netlik0; // büyük ekranda çizilen nokta sayısı sınırlanır, ekran kartı boğulmaz
function boyut() { const bv = window.visualViewport && visualViewport.scale > 1.02, kok = document.documentElement; G = bv ? kok.clientWidth : innerWidth || 1; Y = bv ? kok.clientHeight : innerHeight || 1; dikey = G < Y; cizer.setPixelRatio(netG()); cizer.setSize(G, Y, false); kamera.aspect = G / Y; kamera.fov = dikey ? 58 : 42; kamera.updateProjectionMatrix();  Toz.m.material.uniforms.o.value = Y * netG() * (dikey ? .75 : 1.1); gorus(); }
function gorus() { Arena.file.visible = Durum.ekran !== 'secim'; Arena.satYer(dikey && Durum.ekran === 'mac', Ag.yon()); for (const p of Arena.potalar) { const on = dikey && Durum.ekran === 'mac' && p.s === -Ag.yon(); p.p.children.forEach(c => { c.visible = !on || c === p.file || c === p.cem; }); } // dik ekranda öndeki potanın ayağı görüşü kapatmasın
  if (Durum.ekran === 'secim') dikey ? kamera.setViewOffset(G, Y, G * .27, Y * .31, G, Y) : kamera.setViewOffset(G, Y, G * .315, Y * .15, G, Y); else kamera.clearViewOffset(); }
addEventListener('resize', boyut);

/* ---------- açılış hızı: bütün yüzey programlarını ekran kartına aynı anda hazırlatır ---------- */
async function isindir() {
  const gl = cizer.getContext(), ek = gl.getExtension('KHR_parallel_shader_compile'); if (!ek) return; const ps = [], ad = ['linkProgram', 'getProgramParameter', 'deleteProgram'], [bag, sor] = ad.map(a => gl[a].bind(gl)), or = ['efe', 'jolebe', 'kurbik', 'pirpir', 'kizil'].map(i => karakterYap(bul(i), RENK.gunes)); or.forEach(R => sahne.add(R.kok));
  try { gl.linkProgram = p => { bag(p); ps.push(p); }; gl.getProgramParameter = (p, k) => k === gl.ACTIVE_UNIFORMS || k === gl.ACTIVE_ATTRIBUTES ? 0 : sor(p, k); gl.deleteProgram = () => { }; Arena.hazirla(); cizer.compile(sahne, kamera); const l = new Set(); sahne.traverse(o => { if (o.material) l.add(o.material); }); l.forEach(m => m.dispose()); } finally { ad.forEach(a => { delete gl[a]; }); or.forEach(R => sahne.remove(R.kok)); }
  const b = performance.now(); while (performance.now() - b < 15000 && !ps.every(p => sor(p, ek.COMPLETION_STATUS_KHR))) await new Promise(r => setTimeout(r, 25)); setTimeout(() => ps.forEach(p => gl.deleteProgram(p)), 20000);
}
/* ---------- portreler ---------- */
const PORTRE = {};
async function portreler() {
  const s = new THREE.Scene(), k = new THREE.PerspectiveCamera(22, 1, .1, 50), d = new THREE.DirectionalLight('#fff3df', .95); d.position.set(-2, 4, 5); d.castShadow = true; d.shadow.mapSize.set(512, 512); d.shadow.normalBias = .03; Object.assign(d.shadow.camera, { left: -2, right: 2, top: 3, bottom: -1, near: .5, far: 14 }); s.fog = new THREE.Fog('#000', 900, 1000); const e = new THREE.DirectionalLight('#ffb067', .4); e.position.set(3, 3, -4); s.add(d, e, new THREE.HemisphereLight('#fff0e0', '#4a3a5a', .25)); cizer.setPixelRatio(1); cizer.setSize(220, 220, false); cizer.setClearColor(0, 0);
  let sy = 0; for (const ch of KADRO) { if (++sy % 3 === 0) { yukle(72 + 26 * sy / KADRO.length); await new Promise(r => setTimeout(r)); } const R = karakterYap(ch, RENK.gunes); s.add(R.kok); R.kok.rotation.y = -.32; for (let i = 0; i < 8; i++) poz(R, { hiz: 0, mod: 'poz', t: 0, faz: 0, zaman: 1 }, .1); R.gozler.scale.y = 1; s.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(R.kafa), h = Math.min(b.max.y, R.boy * 1.2), m = h - .62 * R.olcu * Math.max(.9, R.boy / R.olcu / 2.1); if (R.insan) { const y = R.boy - .24 * R.olcu; if (R.kapak) R.kapak.visible = false; k.position.set(0, y - .1, 2.75 * R.olcu); k.lookAt(0, y - .12, 0); } else { k.position.set(0, m + .15, 5.0 * R.olcu); k.lookAt(0, m, 0); } cizer.render(s, k); const c = document.createElement('canvas'); c.width = c.height = 220; c.getContext('2d').drawImage(cizer.domElement, 0, 0, 220, 220); const r = PORTRE[ch.id] = new Image(); r.src = c.toDataURL(); c.width = c.height = 0; s.remove(R.kok); }
}
const portre = id => { const r = new Image(); r.alt = ''; r.draggable = false; r.src = PORTRE[id].src; return r; };

/* ---------- ekran geçişleri ---------- */
let vit = null;
function ekran(ad) { Ses.yer(ad);
  Durum.ekran = ad; $('#baslik').hidden = ad !== 'baslik'; $('#secim').hidden = ad !== 'secim'; $('#mac').hidden = ad !== 'mac'; pencereKapat(); Durum.dur = false; if (ad !== 'secim' && vit) { sahne.remove(vit.kok); vit = null; }
  if (ad === 'baslik') { const l = karistir(KADRO); macKur({ A: [bul('cinar'), ...l.filter(k => k.id !== 'cinar').slice(0, 2)], B: l.filter(k => k.id !== 'cinar').slice(2, 5), sure: 60, zor: 1, gosteri: true, voley: voleyMi() }); }
  if (ad === 'secim') { macSil(); Durum.A = []; Durum.B = []; hedefR = 0; hedefBot = null; hedefT = null; $('#secBas').textContent = 'Takımını kur'; $('#tAd0').textContent = RENK.gunes.takim; $('#tAd1').textContent = RENK.ay.takim; $('#davet').hidden = !Ag.rol; if (Ag.rol) { $('#secBas').textContent = 'Takımlar'; Ag.uygula(); vitrinKoy(Ag.kendi() ? Ag.kendi().ch : Durum.bak); } else vitrinKoy(Durum.bak); secCiz(); }
  gorus();
}
function vitrinKoy(id) { Durum.bak = id; const ch = bul(id); if (vit) sahne.remove(vit.kok); vit = karakterYap(ch, Durum.B.includes(id) ? RENK.ay : RENK.gunes); vit.kok.position.set(0, 0, 3); sahne.add(vit.kok); vit.t = 0; $('#vAd').textContent = ch.ad; const o = $('#vOz'); o.textContent = ''; o.append(el('b', '', (voleyMi() ? 'Süper Smaç' : ch.ozAd) + ': '), voleyMi() ? 'Çubuk dolunca bloğu delen sert smaç' : ch.oz); $('#vStat').innerHTML = [['Hız', ch.hiz], [voleyMi() ? 'Servis' : 'Şut', ch.sut], ['Smaç', ch.smac], ['Savunma', ch.sav]].map(([a, v]) => `<div>${a}<i style="--d:${v * 20}%"></i></div>`).join(''); }

/* ---------- takım seçimi ---------- */
const tamam = () => Durum.A.length === Durum.kisi && Durum.B.length === Durum.kisi;
/* rakip rastgele dolar; elle seçilenler korunur. hedefR: karta dokununca değişecek rakip yeri; hedefBot: odada karakteri değişen bot; hedefT: odada bot seçilen takım */
let hedefR = 0, hedefBot = null, hedefT = null; const botSec = t => { hedefBot = null; hedefT = t; secCiz(); };
function rakipKur() { const { A, B } = Durum, bos = karistir(KADRO.filter(k => !A.includes(k.id) && !B.includes(k.id))).map(k => k.id); Durum.B = Array.from({ length: Durum.kisi }, (_, i) => B[i] && !A.includes(B[i]) ? B[i] : bos.pop()); }
const rakipSec = () => !Ag.rol && tamam();
function secTik(id) {
  if (Ag.rol) { vitrinKoy(id); Ses.cal('sec'); if (hedefBot) { const e = hedefBot; hedefBot = null; if (!Ag.botKoy(e, id)) hedefBot = e; vitrinKoy(id); } else if (hedefT != null) { if (Ag.botEkle(hedefT, id)) vit.sevin = 1.2; } else Ag.sec(id); secCiz(); return; }
  const { A, B } = Durum; vitrinKoy(id);
  if (rakipSec() && !A.includes(id)) { const i = B.indexOf(id); if (i >= 0) hedefR = i; else { B[hedefR] = id; hedefR = (hedefR + 1) % Durum.kisi; vitrinKoy(id); vit.sevin = 1.2; } Ses.cal('sec'); secCiz(); return; }
  if (A.includes(id)) { A.splice(A.indexOf(id), 1); Ses.cal('geri'); }
  else if (A.length < Durum.kisi) { A.push(id); Ses.cal('sec'); if (A.length === Durum.kisi || B.length) { if (!B.length) hedefR = 0; rakipKur(); } if (vit) vit.sevin = 1.2; }
  secCiz();
}
/* odada boş yere ya da bota dokununca kurana sorulur */
const takimAdi = t => (t ? RENK.ay : RENK.gunes).takim;
function bosPen(t) { pencere(k => { k.append(el('h2', '', takimAdi(t) + ' takımı')); dugmeler(k, [['Bot seç', () => { pencereKapat(); botSec(t); }, 1], ['Bu takıma geç', () => { pencereKapat(); Ag.takim(t); }], ['Vazgeç', pencereKapat]]); }); }
function botPen(ch) { vitrinKoy(ch); pencere(k => { k.append(el('h2', '', 'Bot: ' + bul(ch).ad)); dugmeler(k, [['Oyuncusunu seç', () => { pencereKapat(); hedefT = null; hedefBot = ch; secCiz(); }, 1], ['Rastgele değiştir', () => { pencereKapat(); const y = Ag.botDegis(ch); if (y) vitrinKoy(y); }], ['Botu çıkar', () => { pencereKapat(); Ag.botCikar(ch); }], ['Vazgeç', pencereKapat]]); }); }
function secCiz() {
  const { A, B, kisi } = Durum; if (hedefR >= kisi) hedefR = 0; if (hedefBot && !(Ag.rol && Ag.botMu(hedefBot))) hedefBot = null; if (hedefT != null && (Ag.rol !== 'kur' || Ag.bos(hedefT) < 1)) hedefT = null; $('#secBas').textContent = Ag.bekle ? 'Bekleniyor…' : Ag.rol ? hedefBot || hedefT != null ? 'Botu seç' : 'Takımlar' : tamam() ? 'Rakibi seç' : 'Takımını kur'; document.querySelectorAll('.kart').forEach(k => { const i = k.dataset.id, a = A.indexOf(i), b = B.indexOf(i); k.classList.toggle('t0', a >= 0); k.classList.toggle('t1', b >= 0); k.classList.toggle('bak', i === Durum.bak && a < 0 && b < 0); k.setAttribute('aria-pressed', a >= 0 || b >= 0); let e = k.querySelector('em'); if (a < 0 && b < 0) { if (e) e.remove(); } else { if (!e) { e = el('em'); k.append(e); } e.textContent = (a >= 0 ? a : b) + 1; } });
  [A, B].forEach((l, t) => { const y = $('#yuva' + t); y.textContent = ''; for (let i = 0; i < kisi; i++) { const b = el('button', 'yuva', l[i] ? null : Ag.rol ? '+' : '?'); if (Ag.rol) { const ben = Ag.kendi(); if (l[i]) { b.append(portre(l[i])); b.setAttribute('aria-label', bul(l[i]).ad); if (ben && ben.ch === l[i]) b.classList.add('ben'); const bot = Ag.botMu(l[i]); if (bot) { b.classList.toggle('hedef', l[i] === hedefBot); b.append(el('small', '', 'BOT')); b.setAttribute('aria-label', bul(l[i]).ad + ', bot'); } b.onclick = bot && Ag.rol === 'kur' ? () => botPen(l[i]) : () => vitrinKoy(l[i]); } else { b.setAttribute('aria-label', 'Boş yer'); b.classList.toggle('hedef', hedefT === t && i === l.length); b.onclick = () => { Ses.cal('sec'); if (Ag.rol !== 'kur') Ag.takim(t); else if (hedefT != null || ben && ben.t === t) botSec(t); else bosPen(t); }; } } else if (l[i]) { b.append(portre(l[i])); b.setAttribute('aria-label', bul(l[i]).ad + ', çıkar'); if (!t) b.onclick = () => secTik(l[i]); else { b.setAttribute('aria-label', bul(l[i]).ad + ', rakip, değiştir'); b.classList.toggle('hedef', rakipSec() && i === hedefR); b.onclick = () => { hedefR = i; vitrinKoy(l[i]); Ses.cal('sec'); secCiz(); }; } } else { b.disabled = true; } y.append(b); } });
  document.querySelectorAll('.karis').forEach(e => e.remove()); if (!Ag.rol && A.length === kisi) { const b = el('button', 'karis', 'Rastgele'); b.setAttribute('aria-label', 'Rakibi rastgele seç'); b.onclick = () => { Durum.B = []; hedefR = 0; rakipKur(); Ses.cal('sec'); secCiz(); }; $('.kadro.t1').append(b); } if (!Ag.rol && !A.length) { const b = el('button', 'karis', 'Rastgele'); b.onclick = () => { Durum.A = karistir(KADRO).slice(0, kisi).map(k => k.id); rakipKur(); Ses.cal('sec'); secCiz(); }; $('.kadro.t0').append(b); }
  if (Ag.rol === 'kur') [0, 1].forEach(t => { if (Ag.bos(t) < 1) return; const ac = hedefT === t, b = el('button', 'karis', ac ? 'Tamam' : '+ Bot'); b.setAttribute('aria-label', ac ? 'Bot seçmeyi bitir' : takimAdi(t) + ' takımına bot seç'); b.onclick = () => { Ses.cal('sec'); botSec(ac ? null : t); }; $('.kadro.t' + t).append(b); });
  $('.kadro.t0').classList.toggle('sira', !Ag.rol && !tamam()); $('#basla').disabled = Ag.rol ? Ag.rol !== 'kur' : !tamam(); $('#basla').textContent = Ag.rol === 'kat' ? 'Kuran başlatacak' : 'Maça başla';
  const g = (id, a, l) => { const s = $(id); s.textContent = ''; for (const [v, m] of l) { const b = el('button', '', m); b.setAttribute('aria-pressed', Durum[a] === v); if (Ag.rol === 'kat') b.disabled = true; b.onclick = () => { if (Ag.rol) { Ses.cal('sec'); Ag.ayar(a, v); return; } if (a === 'kisi' && Durum.kisi !== v) { Durum.A = Durum.A.slice(0, v); Durum.B = Durum.B.slice(0, v); } Durum[a] = v; if (Durum.A.length === Durum.kisi && Durum.B.length !== Durum.kisi) rakipKur(); sakla(); Ses.cal('sec'); secCiz(); }; s.append(b); } };
  g('#aKisi', 'kisi', [[3, "3'e 3"], [4, "4'e 4"], [5, "5'e 5"]].slice(0, Ag.rol ? 2 : 3)); g('#aSure', 'sure', voleyMi() ? [[120, '7 sayı'], [180, '11 sayı'], [300, '15 sayı']] : [[120, '2 dk'], [180, '3 dk'], [300, '5 dk']]); g('#aZor', 'zor', ZOR.map((z, i) => [i, z.ad]));
}
function kartlariYap() { const k = $('#kartlar'); for (const ch of KADRO) { const b = el('button', 'kart'); b.dataset.id = ch.id; b.style.setProperty('--c', ch.renk); b.append(portre(ch.id), el('span', '', ch.ad)); b.onclick = () => secTik(ch.id); b.onmouseenter = () => { if (!TEL && Durum.bak !== ch.id) { vitrinKoy(ch.id); secCiz(); } }; k.append(b); } }
$('#kartlar').addEventListener('keydown', e => { const l = [...document.querySelectorAll('.kart')], i = l.indexOf(document.activeElement), s = getComputedStyle($('#kartlar')).gridTemplateColumns.split(' ').length, d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: s, ArrowUp: -s }[e.key]; if (d && l[i + d]) { l[i + d].focus(); vitrinKoy(l[i + d].dataset.id); secCiz(); e.preventDefault(); } });

/* ---------- maç ekranı ---------- */
const hud = { oy: [] };
/* maçtan önce forma seçimi */
const formaSvg = r => `<svg viewBox="0 0 100 118" aria-hidden="true"><path d="M22 6 L36 2 Q50 20 64 2 L78 6 L96 26 L82 40 L77 34 L78 76 L22 76 L23 34 L18 40 L4 26 Z" fill="${r.forma}" stroke="#0003" stroke-width="1.5"/><path d="M22 6 L36 2 Q50 20 64 2 L78 6" fill="none" stroke="${r.serit}" stroke-width="5"/><path d="M96 26 L82 40 L80 36 L92 23 Z M4 26 L18 40 L20 36 L8 23 Z M22 71 H78 V77 H22 Z M23 34 h5 v38 h-6 z M77 34 h-5 v38 h6 z" fill="${r.serit}"/><path d="M24 80 H76 L82 114 H54 L50 96 L46 114 H18 Z" fill="${r.serit}" stroke="#0003" stroke-width="1.5"/><path d="M18 110 H46.500 L46 114 H17.500 Z M53.500 110 H82 L82.500 114 H54 Z" fill="${r.forma}"/><text x="50" y="58" text-anchor="middle" font-family="Bungee,Rubik" font-size="27" fill="${r.serit}">1</text></svg>`;
function formaSec(tamam) {
  pencere(k => { k.append(el('h2', '', 'Takımları seç')); const ad = Durum.mod === 'online' ? ['Birinci takım', 'İkinci takım'] : ['Senin takımın', 'Rakip takım'], g = el('div', 'formalar'); k.append(g);
    const ciz = () => { g.textContent = ''; ad.forEach((m, t) => { const s = el('div', 'formaS'); s.setAttribute('role', 'group'); s.setAttribute('aria-label', m); s.append(el('b', '', m)); const d = el('div', 'formaD'); FORMA.forEach((r, i) => { const b = el('button', 'formaB'); b.innerHTML = formaSvg(r); b.append(el('b', '', r.takim), el('span', '', r.ad)); b.setAttribute('aria-pressed', Durum.forma[t] === i); b.onclick = () => { const f = Durum.forma.slice(); if (f[1 - t] === i) f[1 - t] = f[t]; f[t] = i; Durum.forma = f; formaKoy(f); sakla(); Ses.cal('sec'); if (vit) vitrinKoy(Durum.bak); ciz(); }; d.append(b); }); s.append(d); g.append(s); }); }; ciz();
    dugmeler(k, [['Maça çık', tamam, 1], ['Geri', pencereKapat]]); });
}
function macBaslat() {
  if (Ag.rol !== 'kat') Say.mac();
  if (Ag.rol) return Ag.baslat(); macKurEkran([{ takim: 0 }]);
}
function macKurEkran(h, kilit) {
  Ses.baslat(); const f = l => l.map(bul); ekran('mac'); const o = $('#oyuncular'); o.textContent = ''; hud.oy = (kilit ? [0] : h).map(() => { const d = el('div', 'oy'), c = new Image(); c.alt = ''; const b = el('b'), i = el('i'), u = el('u'); i.append(u); d.append(c, b, i); o.append(d); return { d, c, b, u, id: null }; });
  macKur({ A: f(Durum.A), B: f(Durum.B), sure: Durum.sure, zor: Durum.zor, insan: h, kilit, voley: voleyMi() }); for (const g of girdi) Object.assign(g, bosGirdi()); $('#duyuru').className = ''; kamera.position.set(dikey ? -40 * (kilit && h[Ag.ben].takim ? -1 : 1) : 0, 26, dikey ? 0 : 46); if (document.activeElement) document.activeElement.blur(); if (elBek && Ag.rol === 'kat') elSor();
}
Olay.skor = t => { if (!M) return; $('#s0').textContent = M.skor[0]; $('#s1').textContent = M.skor[1]; if (t != null) { const e = $('#s' + t); e.classList.remove('vur'); void e.offsetWidth; e.classList.add('vur'); } };
let miniZ = 0; Olay.duyur = (m, renk, s, kucuk, ek) => { if (!M || M.gosteri) return; if (kucuk) { const e = $('#mini'); e.textContent = m; e.style.color = renk; e.style.opacity = 1; clearTimeout(miniZ); miniZ = setTimeout(() => e.style.opacity = 0, s * 1000); return; } const d = $('#duyuru'); d.className = ''; d.textContent = m; if (ek) d.append(el('small', '', ek)); d.style.color = renk; d.style.setProperty('--s', s + 's'); void d.offsetWidth; d.className = 'gor'; };
Olay.bitti = () => { const m = M; Olay.duyur(`${(m.skor[0] > m.skor[1] ? RENK.gunes : RENK.ay).takim} kazandı!`, (m.skor[0] > m.skor[1] ? RENK.gunes : RENK.ay).f, 3); setTimeout(() => { if (M === m && Durum.ekran === 'mac') sonuc(); }, 3400); };
const saat = s => { s = Math.ceil(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const vv = new THREE.Vector3();
/* basılan tuş belli olur: basılı kaldıkça, en az 0,2 saniye parlar; o an işe yaramayan tuş sallanır */
const BS = {}, BT = {}; function basTut(i) { BT[i] = performance.now(); BS[i] = Infinity; } function basBirak(i) { if (BS[i]) BS[i] = Math.max(performance.now(), BT[i] + 200); }
function hudGuncelle() {
  const oynayan = Ag.mac ? [M.insan[Ag.ben]] : M.insan;
  const s = $('#saat'), y = M.voley ? M.hedef + ' sayı' : M.altin ? 'Altın' : saat(M.sure); if (s.textContent !== y) s.textContent = y; s.classList.toggle('son', !M.voley && (M.sure < 10 || M.altin));
  oynayan.forEach((h, i) => { const u = hud.oy[i], p = h.p; if (!u || !p) return; if (u.id !== p.ch.id) { u.id = p.ch.id; u.c.src = PORTRE[p.ch.id].src; u.b.textContent = p.ch.ad; u.b.append(el('small', '', M.voley ? 'Süper Smaç' : p.ch.ozAd)); } u.u.style.transform = `scaleX(${p.enerji / 100})`; u.d.classList.toggle('dolu', p.enerji >= 100); });
  const h = oynayan[0], b = $('#sutBar'); let g = false; for (const k of oynayan) { const p = k.p; if ((p.mod === 'sut' || p.mod === 'servis') && !p.birak) { vv.set(p.x, p.y + p.boy * p.olcek + .75, p.z).project(kamera); b.style.left = (vv.x + 1) / 2 * G + 'px'; b.style.top = (1 - vv.y) / 2 * Y + 'px'; b.lastElementChild.style.left = Math.min(94, p.mt / (p.mod === 'servis' ? .9 : .6) * 100) + '%'; g = true; } } b.style.display = g ? 'block' : 'none';
  if (Durum.dokunma && h) { const l = tusAd(h.p); ['#tA', '#tB', '#tC', '#tD'].forEach((id, i) => { const e = $(id), m = l[i][0]; if (i === 3) e.classList.toggle('yok', !m); if (e.firstElementChild.textContent !== m) { e.firstElementChild.textContent = m; e.classList.toggle('uzun', m.length > 7); } e.classList.toggle('pasif', !l[i][1]); }); $('#tuslar').classList.toggle('savun', l.sv); $('#tC').classList.toggle('dolu', h.p.enerji >= 100); }
  const ty = $('#tusYazi'); if (Durum.dokunma) { if (ty.innerHTML) ty.textContent = ''; } else { const m = oynayan.map((h, i) => { const l = tusAd(h.p); return `<div class="${l.sv ? 'savun' : ''}">` + l.map((x, j) => x[1] || j === 2 && l.sv ? `<span class="${x[1] ? '' : 'pasif'}" data-b="${i * 4 + j}"><kbd>${'DSAW'[j]}</kbd>${x[0]}</span>` : '').join('') + '</div>'; }).join(''); if (ty.dataset.m !== m) { ty.dataset.m = m; ty.innerHTML = m; } }
  { const z = performance.now(); if (Durum.dokunma) ['#tA', '#tB', '#tC', '#tD'].forEach((id, i) => $(id).classList.toggle('bas', BS[i] > z)); else ty.querySelectorAll('span').forEach(e => e.classList.toggle('bas', BS[e.dataset.b] > z)); }
}

/* tuşların o anki işi: top bizdeyken saldırı, rakipteyken savunma adları. [ad, işe yarıyor mu] */
function tusAd(p) { // hücumda ve savunmada dört tuşun adı; savunma tuşları hiç kaybolmaz
  if (M.voley) return Voley.tusAd(p); const T = M.top, top = T.sahip === p; if (T.sahip) M.sonT = T.sahip.t; const huc = top || (T.sahip || T.mod === 'pas') && M.sonT === p.t, sv = !huc, onda = sv && T.sahip, tek = Ag.mac || M.kilit, ozel = p.enerji >= 100 && (IMZA[p.ch.ozel].t === 'h' ? top : onda);
  const l = huc ? [[top ? Math.hypot(potaX(p.t) - p.x, p.z) < smacMenzil(p) ? turnikeci(p) ? 'Turnike' : 'Smaç' : 'Şut' : 'Zıpla', 1], ['Pas', top], ['Çalım', top], ['', 0]] : [[onda ? 'Blok yap' : 'Zıpla', 1], ['Topu çal', onda && uzak(p, T.sahip) <= 3.4], [onda ? 'Sıkıştır' : 'Hızlan', p.fx.baski > 0 || !(onda && M.zaman < (p.skB || 0))], tek ? ['', 0] : ['Oyuncu değiştir', 1]];
  if (ozel) l[2] = ['Özel hareket', 1]; l.sv = sv; return l;
}
/* ---------- pencereler ---------- */
function pencere(f) { const k = $('#kutu'); k.textContent = ''; f(k); $('#pencere').hidden = false; const b = k.querySelector('button.ana'); if (b && !TEL) b.focus({ preventScroll: true }); }
function pencereKapat() { $('#pencere').hidden = true; }
const dugmeler = (k, l) => { const d = el('div', 'modlar'); l.forEach(([m, f, a]) => { const b = el('button', a ? 'ana' : '', m); b.onclick = () => { Ses.cal('sec'); f(); }; d.append(b); }); k.append(d); };
function voleyTablosu(k) {
  if (Durum.dokunma) k.append(el('p', '', 'Yerdeki halka topun düşeceği yeri gösterir. Çubuğa dokunmazsan oyuncun oraya kendisi koşar. Servis at tuşunu basılı tut, çubuk yeşile gelince bırak. Top gelince Karşıla, sonra Pas, en son Smaç tuşuna bas; top alçalmaya başlayınca basarsan daha sert vurursun. Vururken çubukla yön ver. Top rakipteyken Blok yap, yetişemediğin topta Topa atla tuşuna bas. Bir takım topa en çok üç kez dokunur. Çubuk dolunca Süper smaç gelir!'));
  else { const t = el('table'), kb = (...a) => a.map(x => `<kbd>${x}</kbd>`).join(''), ok = kb('←', '↑', '↓', '→'); t.innerHTML = [['Yürü, vuruşa yön ver', ok], ['Servis, karşıla, smaç<br>Savunmada: blok yap', kb('D')], ['Pas', kb('S')], ['Topa atla, süper smaç', kb('A')], ['Oyuncu değiştir', kb('W')]].map(r => `<tr><td>${r[0]}</td><td class="r">${r[1]}</td></tr>`).join(''); const p = el('p', '', 'Yerdeki halka topun düşeceği yeri gösterir; yürümezsen oyuncun oraya kendisi koşar. Servis tuşunu basılı tut, çubuk yeşile gelince bırak. Smaca top alçalmaya başlayınca basarsan daha sert vurursun. Bir takım topa en çok üç kez dokunur.'); p.style.marginTop = '12px'; k.append(t, p); }
}
function tusTablosu(k) {
  if (voleyMi()) return voleyTablosu(k);  if (Durum.dokunma) { const p = el('p'); p.textContent = 'Yuvarlakla yürü. Şut tuşuna potaya yakınken basarsan smaç olur. Uzaktan basılı tut, çubuk yeşile gelince bırak. Top rakipteyken tuşlar maviye döner ve adları değişir: Blok yap, Topu çal, Sıkıştır. Sıkıştır tuşuna basınca oyuncun topu taşıyanın önünü keser; rakip yavaşlar, topu düşürür ya da aceleyle pas verir. Oyuncu değiştir tuşu başka arkadaşına geçirir. Top sendeyken Çalım tuşuna bas: yana çapraz, öne dönüş, geriye geri adım yapar. Tuş parlayınca karakterinin kendi hareketi çıkar!'; k.append(p); return; }
  const t = el('table'); const kb = (...a) => a.map(x => `<kbd>${x}</kbd>`).join(''), ok = kb('←', '↑', '↓', '→'); t.innerHTML = [['Yürü', ok], ['Şut, smaç<br>Savunmada: blok yap', kb('D')], ['Pas<br>Savunmada: topu çal', kb('S')], ['Çalım, özel hareket<br>Savunmada: sıkıştır', kb('A')], ['Oyuncu değiştir', kb('W')]].map(r => `<tr><td>${r[0]}</td><td class="r">${r[1]}</td></tr>`).join(''); k.append(t); const p = el('p'); p.style.marginTop = '12px'; p.textContent = 'Çalımın yönünü yürüme tuşları belirler: yana çapraz, öne dönüş, geriye geri adım. Çubuk dolunca aynı tuş karakterinin kendi hareketini yapar. Potaya yakınken şut smaç olur. Uzaktan basılı tut, çubuk yeşile gelince bırak.'; k.append(p);
}
const nasil = d => pencere(k => { k.append(el('h2', '', 'Nasıl oynanır?')); tusTablosu(k); dugmeler(k, [['Tamam', d || pencereKapat, 1]]); });
function duraklat() { if (Durum.ekran !== 'mac' || !M || M.faz === 'bitti') return; if (Ag.rol) { pencere(k => { k.append(el('h2', '', 'Maç sürüyor'), el('p', '', 'İnternetten oynarken maç durmaz.')); tusTablosu(k); dugmeler(k, [['Maça dön', pencereKapat, 1], ...(TEL ? [['Tuşları ' + (solak ? 'sağa' : 'sola') + ' al', () => { elKoy(!solak); pencereKapat(); }]] : []), [Ses.acik ? 'Sesi kapat' : 'Sesi aç', () => { sesDegis(); duraklat(); }], [Ses.acik && Ses.mzk ? 'Müziği kapat' : 'Müziği aç', () => { muzikDegis(); duraklat(); }], ['Maçtan çık', cikis]]); }); return; } Durum.dur = true; Ses.dur(true); pencere(k => { k.append(el('h2', '', 'Mola')); tusTablosu(k); dugmeler(k, [['Devam et', devam, 1], ...(TEL ? [['Tuşları ' + (solak ? 'sağa' : 'sola') + ' al', () => { elKoy(!solak); devam(); duraklat(); }]] : []), [Ses.acik ? 'Sesi kapat' : 'Sesi aç', () => { sesDegis(); devam(); duraklat(); }], [Ses.acik && Ses.mzk ? 'Müziği kapat' : 'Müziği aç', () => { muzikDegis(); devam(); duraklat(); }], ['Maçtan çık', () => { Ses.dur(false); ekran('baslik'); }]]); }); }
function devam() { Durum.dur = false; Ses.dur(false); pencereKapat(); }
/* Her maç sonunda bir uzay bilgisi: hepsi bitmeden aynısı gelmez */
const BILGI = [
  "Güneş o kadar büyük ki içine yaklaşık bir milyon Dünya sığar!",
  "Venüs'te bir gün, bir yıldan daha uzun sürer. Çok uzun bir gün!",
  "Ay'da rüzgâr yok. Bu yüzden astronotların ayak izleri hâlâ orada duruyor.",
  "Ay'da Dünya'dakinden yaklaşık altı kat yükseğe zıplarsın. Herkes smaç basardı!",
  "Satürn, boyuna göre sudan bile hafif bir gezegendir.",
  "Satürn'ün halkaları buz ve taş parçalarından oluşur. Bazıları toz kadar, bazıları ev kadar!",
  "Titan'da yağmur su değildir, gökyüzünden sıvı gaz yağar.",
  "Titan'da kollarına kanat taksan kuş gibi uçabilirdin!",
  "Jüpiter'deki dev kırmızı leke bir fırtınadır ve Dünya'dan bile büyüktür.",
  "Jüpiter'de bir gün sadece on saat kadar sürer. Uykuya zor yetişirdin!",
  "Astronotların boyu uzayda birkaç santim uzar. Dünya'ya dönünce eski boylarına inerler.",
  "Uzayda hava olmadığı için ses de yoktur. Ne kadar bağırsan kimse duymaz!",
  "Mars'ta gün batımı mavi görünür.",
  "Mars'taki Olimpos Dağı, Everest'ten iki kattan fazla yüksektir.",
  "Mars'ta bir gün, bizimkinden yaklaşık 40 dakika uzundur. Biraz daha oyun demek!",
  "Güneş'in ışığı bize yaklaşık 8 dakikada ulaşır.",
  "Uzay İstasyonu'ndaki astronotlar bir günde 16 kez gün doğumu görür.",
  "Uranüs yan yatmış döner, sanki yerde yuvarlanan bir top gibi!",
  "Neptün'de rüzgâr saatte 2000 kilometreyi bulur, yolcu uçağından çok daha hızlı!",
  "Kayan yıldızlar yıldız değildir. Çoğu kum tanesi kadar küçük taşlardır.",
  "Galaksimizde yüz milyardan fazla yıldız var. Saymaya kalksan ömrün yetmez!",
  "Ay her yıl bizden yaklaşık 4 santim uzaklaşır.",
  "Uzayda ağlarsan gözyaşın akmaz, yüzünde top gibi birikir.",
  "Merkür'de bir yıl 88 gün sürer. Yılda dört kez doğum günü kutlardın!",
  "En sıcak gezegen Venüs'tür. Orada kurşun bile erir!",
  "Plüton'un üzerinde kalp şeklinde kocaman bir buz ovası var.",
  "Bir astronot Ay'da golf oynadı. Belki bir gün basketbol da oynanır!",
  "Kuyruklu yıldızlar aslında uzayda dolaşan dev, kirli kar toplarıdır.",
  "Jüpiter'in uydusu Europa'nın buzlarının altında kocaman bir okyanus olabilir.",
  "Nötron yıldızının bir çay kaşığı kadarı koca bir dağ kadar ağırdır!"
];
function bilgiSec() { let g = []; try { g = JSON.parse(localStorage.getItem('kozmik-bilgi')) || []; } catch (e) { } const son = g[g.length - 1]; let k = BILGI.map((_, i) => i).filter(i => !g.includes(i)); if (!k.length) { g = []; k = BILGI.map((_, i) => i).filter(i => i !== son); } const i = k[Math.random() * k.length | 0]; g.push(i); try { localStorage.setItem('kozmik-bilgi', JSON.stringify(g)); } catch (e) { } return BILGI[i]; }
function sonuc() { const m = M, blg = bilgiSec(); pencere(k => { const t = m.skor[0] > m.skor[1] ? 0 : 1, bizim = Ag.rol ? M.insan[Ag.ben].t : 0, yil = m.oyn.slice().sort((a, b) => (b.ist.sayi + b.ist.cal * 1.5 + b.ist.blok * 1.5 + b.ist.rib) - (a.ist.sayi + a.ist.cal * 1.5 + a.ist.blok * 1.5 + a.ist.rib))[0]; k.append(el('h2', '', t !== bizim ? 'Güzel maçtı!' : 'Kazandınız!'), el('p', '', `Skor ${m.skor[0]} - ${m.skor[1]}. Maçın yıldızı: ${yil.ch.ad}`)); const bl = el('div', 'bilgi'); bl.append(el('b', '', 'Bunu biliyor muydun?'), el('p', '', blg)); k.append(bl); const b = el('table'); b.style.marginTop = '12px'; b.innerHTML = '<tr><th></th><th>Sayı</th><th>' + (m.voley ? 'Servis sayısı</th><th>Kurtarış' : 'Ribaund</th><th>Çalma') + '</th><th>Blok</th></tr>' + m.oyn.map(p => `<tr class="t${p.t}"><td>${p.ch.ad}</td><td class="r">${p.ist.sayi}</td><td class="r">${p.ist.rib}</td><td class="r">${p.ist.cal}</td><td class="r">${p.ist.blok}</td></tr>`).join(''); k.append(b); dugmeler(k, Ag.rol ? [['Takımlara dön', Ag.odayaDon, 1], ['Maçtan çık', cikis]] : [['Tekrar oyna', macBaslat, 1], ['Yeni takım kur', () => ekran('secim')], ['Ana ekran', () => ekran('baslik')]]); }); }
function sesDegis() { Ses.baslat(); Ses.ac(!Ses.acik); sesYaz(); sakla(); } const sesYaz = () => { $('#sesB').textContent = Ses.acik ? 'Ses açık' : 'Ses kapalı'; $('#muzB').textContent = Ses.acik && Ses.mzk ? 'Müzik açık' : 'Müzik kapalı'; };
function muzikDegis() { Ses.baslat(); if (Ses.acik) Ses.muzik(!Ses.mzk); else { Ses.ac(true); Ses.muzik(true); } sesYaz(); sakla(); }
/* telefonda oyuna girince tarayıcı çubukları kalkar; iPhone Safari buna izin vermez, orada simgeden açılınca tam ekran olur */
const TamEkran = (() => {
  const d = document, r = d.documentElement, iste = r.requestFullscreen || r.webkitRequestFullscreen, cik = d.exitFullscreen || d.webkitExitFullscreen, acik = () => !!(d.fullscreenElement || d.webkitFullscreenElement), uyg = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true, var_ = !!iste && !uyg && (d.fullscreenEnabled || d.webkitFullscreenEnabled); let istemez = false; const b = $('#tamB');
  const yap = () => { try { const p = iste.call(r, { navigationUI: 'hide' }); if (p && p.catch) p.catch(() => { }); } catch (e) { } }, yaz = () => { b.textContent = acik() ? 'Tam ekrandan çık' : 'Tam ekran'; };
  b.hidden = !var_; b.onclick = () => { Ses.cal('sec'); if (acik()) { istemez = true; cik.call(d); } else { istemez = false; yap(); } }; for (const o of ['fullscreenchange', 'webkitfullscreenchange']) d.addEventListener(o, yaz);
  return { ac: () => { if (var_ && TEL && !istemez && !acik()) yap(); }, acik };
})();
$('#modlar').onclick = e => { const b = e.target.closest('button'); if (!b || !b.dataset.mod) return; TamEkran.ac(); Ses.baslat(); Ses.cal('sec'); if (b.dataset.mod === 'online') { odaPencere(); return; } Durum.mod = b.dataset.mod; ekran('secim'); };
/* internetten maç: kod yok; kuran link yollar, linke dokunan doğrudan girer */
const linkSil = () => { if (/^#mac=/.test(location.hash)) try { history.replaceState(history.state, '', location.href.split('#')[0]); } catch (e) { } }, cikis = () => { linkSil(); Ag.ayril(); ekran('baslik'); };
function odaPencere(kod, eski) { pencere(k => { k.append(el('h2', '', kod ? 'Maça giriliyor' : 'İnternetten oyna')); const d = el('p', 'agD'); d.setAttribute('aria-live', 'polite'); k.append(d); Ag.durum = m => { d.textContent = m; }; dugmeler(k, [['Vazgeç', () => { linkSil(); Ag.ayril(); pencereKapat(); }]]); }); if (kod) Ag.kat(kod); else Ag.kur(eski); }
Ag.girdi = r => { if (r === 'kur') davetPen(); else elSor(); };
function davetPen() { const m = Ag.baglanti(); pencere(k => { k.append(el('h2', '', 'Arkadaşlarını çağır'), el('p', '', 'Linki yolla. Dokunan herkes kodsuz girer; maç başlamış olsa bile yer varsa katılır. Linki yolladıktan sonra oyuna geri dön.')); const d = el('p', 'agD'); d.setAttribute('aria-live', 'polite'); dugmeler(k, [['Linki gönder', async () => { try { if (TEL && navigator.share && /^http/.test(m)) { await navigator.share({ title: 'Kozmik Smaç', text: 'Kozmik Smaç maçına gel! Linke dokun, hemen gir:', url: m }); d.textContent = 'Arkadaşın girince burada görünür.'; return; } await navigator.clipboard.writeText(m); d.textContent = 'Link kopyalandı. Mesaja yapıştırıp gönder.'; } catch (e) { if (e && e.name === 'AbortError') return; d.textContent = m; d.classList.add('uzunL'); } }, 1], ['Takıma bak', pencereKapat]]); k.append(d); }); }
$('#davet').onclick = () => { Ses.cal('sec'); davetPen(); };$('#nasilB').onclick = () => nasil(); $('#sesB').onclick = sesDegis; $('#muzB').onclick = muzikDegis; $('#geriB').onclick = () => { Ses.cal('geri'); if (Ag.rol) cikis(); else ekran('baslik'); }; $('#basla').onclick = () => { if (Ag.rol !== 'kat') formaSec(() => elSor(macBaslat)); }; $('#duraklat').onclick = duraklat;

/* ---------- tuşlar ---------- */
const bosGirdi = () => ({ mx: 0, mz: 0, a: false, aBas: false, bBas: false, cBas: false, dBas: false }), girdi = Array.from({ length: 8 }, bosGirdi), basili = {};
const TUS = { yon: ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'], a: ['KeyD', 'Space'], b: ['KeyS'], c: ['KeyA'], d: ['KeyW'] }; // oklar yürütür, W A S D hareket yapar
addEventListener('keydown', e => { if (Durum.ekran !== 'mac') return; if (e.code === 'Escape' || e.code === 'KeyP') { if (!e.repeat) Durum.dur ? devam() : Ag.rol && !$('#pencere').hidden && M.faz !== 'bitti' ? pencereKapat() : duraklat(); return; } if (Durum.dur || !$('#pencere').hidden) return; if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); if (e.repeat) return; basili[e.code] = 1; const g = girdi[0]; for (const k of 'abcd') if (TUS[k].includes(e.code)) { g[k + 'Bas'] = true; basTut('abcd'.indexOf(k)); if (k === 'a') g.a = true; } });
addEventListener('keyup', e => { delete basili[e.code]; if (TUS.a.includes(e.code)) girdi[0].a = false; for (const k of 'abcd') if (TUS[k].includes(e.code)) basBirak('abcd'.indexOf(k)); });
addEventListener('blur', () => { for (const k in basili) delete basili[k]; for (const k in BS) delete BS[k]; girdi[0].a = false; if (Durum.ekran === 'mac' && !Ag.rol) duraklat(); }); document.addEventListener('visibilitychange', () => { if (Ag.rol) return; if (document.hidden) { if (Durum.ekran === 'mac') duraklat(); else Ses.dur(true); } else if (!Durum.dur) Ses.dur(false); });
const cub = { id: null, x: 0, y: 0, dx: 0, dy: 0 };
{ const c = $('#cubuk'), k = (a, b) => c.style.setProperty(a, b), r = 52; c.addEventListener('pointerdown', e => { if (cub.id != null) return; cub.id = e.pointerId; try { c.setPointerCapture(e.pointerId); } catch (x) { } k('--dx', '0px'); k('--dy', '0px'); const o = c.firstElementChild.getBoundingClientRect(); cub.x = o.left + o.width / 2; cub.y = o.top + o.height / 2; yurut(e); /* yuvarlak yerinde sabit durur, yalnız topuz oynar */ }); const yurut = e => { let x = e.clientX - cub.x, y = e.clientY - cub.y; const d = Math.hypot(x, y); if (d > r) { x *= r / d; y *= r / d; } cub.dx = d < 8 ? 0 : x / r; cub.dy = d < 8 ? 0 : y / r; k('--dx', x + 'px'); k('--dy', y + 'px'); }; c.addEventListener('pointermove', e => { if (e.pointerId === cub.id) yurut(e); }); const b = e => { if (e.pointerId !== cub.id) return; cub.id = null; cub.dx = cub.dy = 0; k('--dx', '0px'); k('--dy', '0px'); }; c.addEventListener('pointerup', b); c.addEventListener('pointercancel', b);
  for (const [id, t] of [['#tA', 'a'], ['#tB', 'b'], ['#tC', 'c'], ['#tD', 'd']]) { const e = $(id); e.addEventListener('pointerdown', q => { q.preventDefault(); try { e.setPointerCapture(q.pointerId); } catch (x) { } girdi[0][t + 'Bas'] = true; basTut('abcd'.indexOf(t)); if (e.classList.contains('pasif')) { e.classList.remove('bos'); void e.offsetWidth; e.classList.add('bos'); } else { e.classList.remove('bos'); try { navigator.vibrate && navigator.vibrate(14); } catch (x) { } } if (t === 'a') girdi[0].a = true; }); const y = () => { basBirak('abcd'.indexOf(t)); if (t === 'a') girdi[0].a = false; }; e.addEventListener('pointerup', y); e.addEventListener('pointercancel', y); } }
addEventListener('contextmenu', e => e.preventDefault());
const kolOnce = {};
function girdiOku() {
    const g = girdi[0], y = TUS.yon.map(k => basili[k] || 0); let sx = y[0] - y[1] + cub.dx, sy = y[2] - y[3] + cub.dy;
    try { const p = navigator.getGamepads && navigator.getGamepads()[0]; if (p) { const o = kolOnce, b = k => p.buttons[k] && p.buttons[k].pressed; if (Math.hypot(p.axes[0], p.axes[1]) > .25) { sx += p.axes[0]; sy += p.axes[1]; } sx += (b(15) ? 1 : 0) - (b(14) ? 1 : 0); sy += (b(13) ? 1 : 0) - (b(12) ? 1 : 0); for (const [k, t] of [[0, 'a'], [2, 'b'], [1, 'b'], [3, 'c'], [4, 'd']]) { if (b(k) && !o[k]) { g[t + 'Bas'] = true; if (t === 'a') g.a = true; } if (!b(k) && o[k] && t === 'a') g.a = false; o[k] = b(k); } } } catch (e) { }
    const d = Math.hypot(sx, sy); if (d > 1) { sx /= d; sy /= d; } if (dikey) { const y = Ag.yon(); g.mx = -sy * y; g.mz = sx * y; } else { g.mx = sx; g.mz = sy; }
}

/* ---------- kamera ---------- */
const bakis = new THREE.Vector3(0, 2, 0), hedK = new THREE.Vector3(), hedB = new THREE.Vector3();
function kameraGuncelle(dt, z) {
  let k = 1 - Math.exp(-dt * 3.4); if (Durum.ekran === 'secim') { if (dikey) { hedK.set(0, 1.9, 13.5); hedB.set(0, 1.0, 3); } else { hedK.set(0, 1.9, 9.6); hedB.set(0, 1.12, 3); } k = 1 - Math.exp(-dt * 7); }
  else if (M) { const T = M.top, y = T.mod === 'bekle' ? 1 : T.y, s = T.sahip, bx = sinir(T.x, -14, 14), sm = s && s.mod === 'smac' && s.sm.guclu || M.faz === 'sayi' && M.ft < 1.1; if (M.gosteri) { hedK.set(Math.sin(z * .13) * 15, 5.6 + Math.sin(z * .2) * 1.2, 16 + (dikey ? 7 : 0)); hedB.set(bx * .45, 3.6, 0); } else if (M.faz === 'bitti') { const p = enYakin(M.takim[M.skor[0] > M.skor[1] ? 0 : 1], { x: 0, z: 2 }); hedK.set(p.x + Math.sin(z * .6) * 6, 3, p.z + 8); hedB.set(p.x, 1.5, p.z); } else if (M.voley) Voley.kam(hedK, hedB, dikey, Ag.yon()); else if (dikey) { const q = Ag.yon(); hedK.set(bx - 15.5 * q, 10.4, T.z * .3); hedB.set(bx + 1.5 * q, 4.1 + y * .12, T.z * .35); if (sm) { hedK.x += 3.5 * q; hedK.y -= 2.2; } } else { const g = Math.max(0, 1.75 - kamera.aspect) * 6; hedK.set(bx * .82, 6.3 + g * .3, 17.8 + g + T.z * .12); hedB.set(bx * .9, 3.1 + Math.max(0, y - 3) * .22, -1 + T.z * .1); if (sm) { hedK.z -= 4.5; hedK.y -= 1.6; } } }
  kamera.position.lerp(hedK, k); bakis.lerp(hedB, k); kamera.lookAt(bakis); if (M && M.sars > 0) { kamera.position.x += (Math.random() - .5) * M.sars * .35; kamera.position.y += (Math.random() - .5) * M.sars * .35; }
}

/* ---------- ekran kartı belleği silinirse ---------- */
cizer.domElement.addEventListener('webglcontextrestored', () => setTimeout(() => Arena.tazele()));
cizer.domElement.addEventListener('webglcontextlost', () => { const bak = () => { if (document.hidden) return setTimeout(bak, 1000); if (!cizer.getContext().isContextLost()) return; let s = 0; try { s = +sessionStorage.getItem('kozmik-kayip') || 0; sessionStorage.setItem('kozmik-kayip', Date.now()); } catch (e) { } if (Date.now() - s > 60000) location.reload(); }; setTimeout(bak, 5000); }); // kendiliğinden dönmezse sayfa bir kez yenilenir
/* ---------- ana döngü ---------- */
let once = 0, sonT = 0, z0 = 0, kare = 0, kareZ = 0, birikim = 0, golgeS = false, kademe = 0;
/* hız ayarı: cihaz yetişemiyorsa sırayla yansıma ve gölge seyrekleşir, yansıma kapanır, netlik azalır (oyunu duraklattığı için yalnız sayı aralarında); bulunan ayar sonraki açılışta hatırlanır */
function hafiflet() { if (Arena.hafifle()) { kademe++; return true; } if (netlik > (TEL ? .8 : .62) && !(Durum.ekran === 'mac' && M && M.faz === 'oyun')) { netlik = Math.max(TEL ? .8 : .62, netlik * .82); kademe++; boyut(); return true; } return false; }
function hizKur() { let k = 0; try { k = +localStorage.getItem('kozmik-hiz') || 0; } catch (e) { } k = Math.min(TEL ? 6 : 2, Math.max(1, k)); for (let i = 0; i < k; i++) hafiflet(); cizer.shadowMap.autoUpdate = false; }
/* eşik ekranın yenileme hızına göredir: 144 Hz'de saniyede 72 kare hedeflenir, 60'ın altı yavaş sayılır */
const ara = []; let araK = 17, araS = 17; const esik = () => { if (TEL) return 46; return Math.min(60, 840 / (araK * Math.ceil(9.5 / araK))); };
let hizE = '', hizB = 0, kotu = 0;
function hizOlc(ham) { if (hizE !== Durum.ekran) { hizE = Durum.ekran; hizB = 3; kotu = 0; } if (ham > .4 || document.hidden || hizB > 0) { hizB -= Math.min(ham, .1); kare = kareZ = 0; return; } kare++; kareZ += ham; if (kareZ < 1.2) return; kotu = kare / kareZ < esik() ? kotu + 1 : 0; if (kotu > 1 && hafiflet()) try { localStorage.setItem('kozmik-hiz', Math.max(0, kademe - 1)); } catch (e) { } kare = kareZ = 0; }
function ilerlet(dt) { const g = girdi; girdiOku(); adim(dt, g); for (const q of g) q.aBas = q.bBas = q.cBas = q.dBas = false; }
function dongu(t) {
  requestAnimationFrame(dongu); ara.push(t - sonT); sonT = t; if (ara.length > 40) { araS = ara.sort((a, b) => a - b)[20]; araK = Math.min(araK, araS); ara.length = 0; } if (araS < 9 && t - once < 9.5) return; /* 120 Hz ve üstü ekranda iki yenilemede bir çizilir: akış düzgün kalır, ekran kartı dolmaz. Cihaz zorlanıyorsa atlanmaz */ const ham = (t - once) / 1000 || 0, dt = Math.min(.1, ham); once = t; hizOlc(ham);
  if (!Durum.dur) {
    let h = 1; if (M && !M.gosteri && M.top.sahip && M.top.sahip.mod === 'smac' && M.yavas && M.top.sahip.mt > M.top.sahip.sm.s * .55) h = .45; z0 += dt; if (M && M.uzak) { Ag.izle(dt); goster(dt); } else if (M) { birikim += dt * h; let n = 0; while (birikim > 1e-4 && n++ < 14) { const a = Math.min(birikim, 1 / 60); ilerlet(a); birikim -= a; } goster(dt * h); if (Ag.mac) Ag.gonder(dt); }
    if (vit) { vit.t += dt; vit.sevin = Math.max(0, (vit.sevin || 0) - dt); vit.kok.rotation.y = Math.sin(vit.t * .8) * .55; poz(vit, { hiz: 0, mod: vit.sevin ? 'sevin' : 'poz', t: vit.t, faz: 0, zaman: vit.t }, dt); }
    Toz.guncelle(dt * h); Halka.guncelle(dt * h); Arena.guncelle(dt, z0); kameraGuncelle(dt, z0); if (M && Durum.ekran === 'mac') hudGuncelle();
  }
  Arena.yansit(kamera); golgeS = !golgeS; cizer.shadowMap.needsUpdate = golgeS || !Arena.seyrek; cizer.render(sahne, kamera); // seyrekte bir karede yansıma, ötekinde gölge yenilenir
}
topAg.visible = false;
/* tarayıcılar sesi ilk dokunuştan önce açtırmaz: müzik ilk dokunuşta başlar */
{ const O = ['pointerup', 'touchend', 'click', 'keydown'], f = () => { Ses.baslat(); setTimeout(() => { if (Ses.calar) O.forEach(o => removeEventListener(o, f, true)); }, 300); }; O.forEach(o => addEventListener(o, f, true)); }
(async () => { const isi = isindir().catch(() => { }); try { await Promise.race([Promise.all([document.fonts.load('40px Bungee', 'Ğş'), document.fonts.load('900 40px Rubik', 'Ç')]), new Promise(r => setTimeout(r, 2500))]); } catch (e) { } Arena.yazilar(); yukle(60); await isi; yukle(72); Ses.baslat(); /* tarayıcı izin veriyorsa müzik hemen başlar */ await portreler(); hizKur(); kartlariYap(); sporKoy(Durum.spor); sesYaz(); ekran('baslik'); boyut(); yukle(100); kamera.position.set(0, 9, 30); $('#yukleniyor').hidden = true; requestAnimationFrame(dongu); const e = Ag.eski(); if (linkOku()) return; if (e) odaPencere(null, e); else acilisGoster(); })();
function linkOku() { const o = /#mac=([a-z0-9]{24})$/.exec(location.hash); if (!o || Ag.kod === o[1] && Ag.rol) return false; if (Ag.rol) { Ag.ayril(); ekran('baslik'); } odaPencere(o[1]); return true; } addEventListener('hashchange', linkOku);
function acilisGoster() { const e = $('#acilis'), bit = () => { e.classList.add('bit'); setTimeout(() => e.hidden = true, 600); }; e.hidden = false; const izin = Ses.calar || !Ses.acik || !Ses.mzk; e.classList.toggle('bekle', !izin); const z = izin ? setTimeout(bit, 4800) : 0; /* tarayıcı ilk dokunuşa kadar ses vermez: o zaman dokunuş beklenir */ e.addEventListener('pointerdown', () => { clearTimeout(z); bit(); }, { once: true }); addEventListener('keydown', () => { clearTimeout(z); bit(); }, { once: true }); }
window.oyun = { get M() { return M; }, Durum, girdi, ilerlet(s) { for (let i = 0; i < s * 60 && M; i++) ilerlet(1 / 60); }, ekran, macBaslat, secTik, Ag };
