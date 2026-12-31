/* Kozmik Smaç - özgün hayvan sporcular. karakterler.js'teki yapıcıları kullanır, kadroya kendini ekler. */
'use strict';
function hayvan(o) {
  return t => {
    const R = iskelet({ bacak: o.bacak || .58, govde: o.govde || .62, ten: o.ten, el: o.el || o.ten, ayak: o.ayak, taban: o.vurgu, sort: t.serit, trim: t.forma, elD: o.elD, kapak: o.kapak, corap: o.corap || '#ffffff', kolR: o.kolR || .082, bacakR: .092, kalca: .155, omuzX: o.omuz || .36, elR: o.elR || .13, bacakRenk: o.bacakRenk || null, kolRenk: o.kolRenk || null });
    forma(R, t, o.genis || .33, o.govde || .62, { no: o.no }); const k = R.kafa; koy(k, kon(silindir(.14, .17, .2, o.boyun || o.ten), 0, .02, 0)); const tik = o.ciz(R, k, t); if (tik) R.tick = tik; R.boy = o.boy || 2; return R;
  };
}
const iki = f => { f(1); f(-1); };
const HAYVAN = {
  tavsan: hayvan({ elD: 0, kapak: '#8f96a6', no: '3', ten: '#aab0bd', el: '#f6f3ee', ayak: '#2fa89a', vurgu: '#ffffff', boy: 2.05, ciz(R, k) {
    const g = '#aab0bd', b = '#f8f5f0', p = '#f3b3bc', koyu = '#7f8696';
    koy(k, kon(olc(kure(.42, g, 'toon', 30), 1.06, .94, .95), 0, .4, 0), kon(olc(kure(.3, b, 'toon', 24), 1.25, .72, .8), 0, .23, .17), kon(olc(kure(.2, koyu, 'toon', 20), .95, 1.15, .4), .175, .5, .3));
    iki(s => { for (let i = 0; i < 3; i++) koy(k, don(kon(koni(.075, .2, i % 2 ? b : g, 8), s * (.4 + i * .015), .3 - i * .085, .06), 0, 0, -s * (1.75 + i * .25))); koy(k, kon(olc(kure(.115, b, 'toon', 16), 1.15, .85, .8), s * .085, .25, .385)); });
    koy(k, kon(olc(kure(.055, '#e77f92', 'toon', 14), 1.25, .85, .8), 0, .335, .455)); gulus(k, .235, .47, .1, { egim: .3 });
    R.gozler.position.y = .49; iki(s => goz(R.gozler, s * .175, 0, .33, .118, { iris: '#3f86c9', donus: s * .2, boy: 1.2 }));
    const bant = kon(don(simit(.405, .05, '#2fa89a'), Math.PI / 2 - .12), 0, .64, -.02); bant.scale.set(.93, .86, 1.5); koy(k, bant);
    const u = eklem(k, .17, .76, -.04), u2 = eklem(u, .02, .42, 0), v = eklem(k, -.19, .75, -.04), v2 = eklem(v, -.04, .3, 0); // sol kulak dik, sağ kulak kırık
    koy(u, don(kapsul(.1, .12, .42, g), Math.PI), kon(don(olc(kapsul(.06, .075, .36, p), 1, 1, .5), Math.PI), 0, .04, .075)); koy(u2, don(kapsul(.1, .055, .26, g), Math.PI), kon(don(olc(kapsul(.06, .03, .2, p), 1, 1, .5), Math.PI), 0, 0, .07));
    koy(v, don(kapsul(.1, .11, .3, g), Math.PI), kon(don(olc(kapsul(.06, .07, .24, p), 1, 1, .5), Math.PI), 0, .04, .07)); koy(v2, don(kapsul(.11, .06, .4, koyu), Math.PI)); u.rotation.z = -.14; v.rotation.z = .24; v2.rotation.z = 1.75;
    koy(R.govde, kon(kure(.15, b, 'toon', 14), 0, .06, -.34)); return s => { u2.rotation.x = Math.sin(s * 3) * .14; u2.rotation.z = Math.sin(s * 2.3) * .08; v2.rotation.z = 1.75 + Math.sin(s * 3.4) * .16; };
  } }),
  ordek: hayvan({ elD: 0, kapak: '#1f6a53', no: '11', ten: '#a97c5b', el: '#c79a72', ayak: '#f08a2c', vurgu: '#8a3d1c', bacakRenk: '#f08a2c', corap: '#f7f3ea', boyun: '#f7f3ea', elR: .15, boy: 2, ciz(R, k) {
    const y = '#2d8f70', sari = '#f7c53c'; koy(k, kon(olc(kure(.4, y, 'toon', 30), .98, 1.02, .98), 0, .44, 0), kon(don(simit(.17, .055, '#f7f3ea'), Math.PI / 2), 0, .06, 0), kon(olc(kure(.12, '#49b08d', 'toon', 14), .8, 1.3, .8), 0, .84, -.12), don(kon(kapsul(.07, .02, .24, '#49b08d'), 0, .9, -.16), Math.PI - .7, 0, 0));
    koy(k, kon(olc(kure(.24, sari, 'toon', 26), 1.15, .36, 1.05), 0, .33, .48), kon(olc(kure(.2, '#e8a22a', 'toon', 22), 1.1, .3, .95), 0, .255, .44)); iki(s => koy(k, kon(kure(.018, '#8a5a12', 'parlak', 6), s * .06, .405, .56)));
    iki(s => koy(k, kon(simit(.125, .03, '#28384f'), s * .15, .75, .28), kon(olc(kure(.12, '#8fd6f2', 'parlak', 16), 1, 1, .25), s * .15, .75, .275))); k.children.slice(-4).forEach(m => { m.rotation.x = -.6; }); koy(k, kon(don(silindir(.02, .02, .08, '#28384f', 8), 0, 0, Math.PI / 2), 0, .76, .3)); // yüzücü gözlüğü
    R.gozler.position.y = .54; iki(s => goz(R.gozler, s * .165, 0, .32, .115, { iris: '#6b3f1d', donus: s * .25, boy: 1.15 }));
    const q = eklem(R.govde, 0, .06, -.3); koy(q, don(kon(kapsul(.13, .03, .3, '#f7f3ea'), 0, 0, 0), 2.1, 0, 0), don(kon(kapsul(.07, .02, .3, '#2b2f3d'), 0, .05, 0), 2.4, 0, 0)); return s => { q.rotation.y = Math.sin(s * 9) * .22; };
  } }),
  tilki: hayvan({ elD: 0, kapak: '#c9602a', no: '21', ten: '#ea7a3c', el: '#4a2c2e', ayak: '#fff3df', vurgu: '#4a2c2e', bacakRenk: '#4a2c2e', boy: 2.05, ciz(R, k) {
    const t = '#ea7a3c', b = '#fff4e6', c = '#4a2c2e'; koy(k, kon(olc(kure(.4, t, 'toon', 30), 1.1, .9, .92), 0, .4, 0)); iki(s => { koy(k, kon(olc(kure(.2, b, 'toon', 20), 1.2, .75, .7), s * .22, .27, .2), don(kon(koni(.11, .28, b, 10), s * .46, .27, .04), 0, 0, -s * 1.8), don(kon(olc(koni(.17, .42, t, 14), 1, 1, .6), s * .27, .84, -.02), 0, 0, -s * .22), don(kon(olc(koni(.1, .28, b, 12), 1, 1, .5), s * .262, .8, .06), 0, 0, -s * .22), kon(olc(kure(.07, c, 'toon', 12), .9, 1.2, .8), s * .312, 1.0, -.02)); });
    koy(k, don(kon(kapsul(.2, .07, .3, t), 0, .33, .24), -Math.PI / 2 + .1, 0, 0), don(kon(olc(kapsul(.17, .06, .27, b), 1.05, 1, 1), 0, .275, .25), -Math.PI / 2 + .06, 0, 0), kon(olc(kure(.065, '#2a1a1c', 'toon', 14), 1.15, .9, 1), 0, .39, .62)); gulus(k, .265, .52, .1, { egim: .75 });
    R.gozler.position.y = .5; iki(s => goz(R.gozler, s * .185, 0, .3, .108, { iris: '#3f9a5a', donus: s * .25, boy: 1.1 })); iki(s => koy(k, don(kon(yuvarKutu(.16, .04, .05, c, 'toon', .6), s * .19, .665, .32), 0, s * .3, s * .2)));
    koy(R.govde, kon(don(olc(simit(.2, .075, '#2aa6a0'), 1.15, 1, 1), Math.PI / 2), 0, .62, .02), don(kon(kapsul(.07, .05, .28, '#2aa6a0'), .14, .58, .26), .1, 0, .15)); // boyun atkısı
    let u = eklem(R.govde, 0, .1, -.28), z = [u]; const w = [.12, .17, .19, .13]; w.forEach((r, i) => { koy(u, kon(olc(kure(r, i > 2 ? b : t, 'toon', 18), 1, 1, 1.25), 0, 0, -.1)); if (i < 3) { u = eklem(u, 0, .07, -.17); z.push(u); } }); koy(u, don(kon(koni(.1, .22, b, 12), 0, .02, -.27), -Math.PI / 2, 0, 0)); return s => z.forEach((e, i) => { e.rotation.y = Math.sin(s * 4 - i * .7) * .2; e.rotation.x = .16 + Math.sin(s * 2) * .05; });
  } }),
  kaplumbaga: hayvan({ kapak: '#8aab50', no: '6', ten: '#a5c46c', el: '#b9d582', ayak: '#e8703a', vurgu: '#6e2f1a', boy: 1.95, bacak: .5, ciz(R, k) {
    const y = '#a5c46c'; koy(R.govde, kon(olc(kure(.47, '#7c5a3a', 'toon', 28), 1, 1.12, .62), 0, .36, -.24), kon(olc(don(simit(.45, .06, '#e8cf94'), 0), 1, 1.13, 1.1), 0, .36, -.2)); const sek = [[0, .4, .19], [0, .72, .13], [0, .06, .13], [.27, .55, .13], [-.27, .55, .13], [.27, .2, .13], [-.27, .2, .13]]; for (const [x, h, r] of sek) { const q = Math.sqrt(Math.max(.02, 1 - (x / .47) ** 2 - ((h - .36) / .526) ** 2)) * .29; koy(R.govde, don(kon(parca(new THREE.CylinderGeometry(r, r * 1.05, .05, 6), '#b98a50'), x, h, -.24 - q), Math.PI / 2 - (h - .36) * .9, 0, -x * 1.6)); }
    koy(k, kon(olc(kure(.4, y, 'toon', 30), 1.06, .96, 1), 0, .42, .04), kon(olc(kure(.28, '#c3dc93', 'toon', 24), 1.15, .62, .85), 0, .25, .2)); [[.28, .66, .16, .05], [.2, .76, .08, .035], [-.26, .7, .12, .045]].forEach(v => koy(k, kon(kure(v[3], '#7fa04c', 'toon', 10), v[0], v[1], v[2]))); iki(s => koy(k, kon(kure(.014, '#4c6428', 'parlak', 6), s * .04, .36, .455))); gulus(k, .27, .42, .16, { egim: .2 });
    R.gozler.position.y = .52; iki(s => { goz(R.gozler, s * .17, 0, .33, .11, { iris: '#8a5a2a', donus: s * .1 }); koy(R.gozler, kon(simit(.15, .02, '#d9483b'), s * .17, 0, .42)); koy(k, don(kon(silindir(.014, .014, .34, '#d9483b', 8), s * .35, .53, .27), Math.PI / 2, 0, s * .32)); }); koy(R.gozler, kon(don(silindir(.016, .016, .06, '#d9483b', 8), 0, 0, Math.PI / 2), 0, .02, .43)); // yuvarlak gözlük
    koy(R.govde, don(kon(koni(.07, .2, y, 10), 0, -.02, -.42), -2, 0, 0));
  } }),
  baykus: hayvan({ elD: 0, kapak: '#6d4833', no: '12', ten: '#8a5f45', el: '#a97b58', ayak: '#f3b23c', vurgu: '#5a3a28', bacakRenk: '#f3b23c', elR: .15, boy: 2.05, genis: .36, omuz: .41, ciz(R, k) {
    const t = '#8a5f45', c = '#f6e3c2'; koy(k, kon(olc(kure(.47, t, 'toon', 32), 1.08, .94, .92), 0, .4, 0)); iki(s => { koy(k, don(kon(olc(kure(.255, c, 'toon', 26), 1, 1.1, .4), s * .2, .42, .3), 0, s * .28, 0), don(kon(koni(.12, .34, '#6d4833', 10), s * .34, .84, 0), 0, 0, -s * .55), don(kon(yuvarKutu(.3, .07, .08, '#6d4833', 'toon', .6), s * .19, .69, .36), 0, s * .3, s * .35)); goz(R.gozler, s * .19, 0, .38, .155, { iris: '#ffb01f', ak: '#fff6d8', donus: s * .2, boy: 1.05 }); const w = R['kol' + (s > 0 ? 'L' : 'R')]; for (let i = 0; i < 3; i++) koy(w, don(kon(olc(kapsul(.1, .04, .3, i % 2 ? '#6d4833' : '#a97b58'), 1, 1, .5), s * .03, -.12 - i * .12, -.09), .5, 0, 0)); });
    R.gozler.position.y = .44; koy(k, don(kon(koni(.075, .19, '#f3a52c', 12), 0, .3, .45), Math.PI - .25, 0, 0)); for (let i = 0; i < 5; i++) koy(k, kon(olc(kure(.04, c, 'toon', 8), 1, 1.4, .5), (i - 2) * .1, .745 - Math.abs(i - 2) * .02, .27 - Math.abs(i - 2) * .03)); koy(R.govde, don(kon(olc(kapsul(.16, .1, .34, '#6d4833'), 1.2, 1, .4), 0, .1, -.3), .7, 0, 0));
  } }),
  panda: hayvan({ elD: 0, kapak: '#1d1b25', no: '5', ten: '#2d2a36', el: '#2d2a36', ayak: '#5fb857', vurgu: '#ffffff', kolR: .12, elR: .16, omuz: .44, genis: .41, govde: .68, boyun: '#fbf8f2', boy: 2.1, ciz(R, k) {
    const b = '#fbf8f2', s0 = '#2d2a36'; koy(k, kon(olc(kure(.46, b, 'toon', 32), 1.1, .92, .94), 0, .4, 0), kon(olc(kure(.2, '#ffffff', 'toon', 20), 1.25, .8, .8), 0, .25, .34), kon(olc(kure(.065, s0, 'toon', 14), 1.3, .85, .8), 0, .345, .5)); gulus(k, .27, .51, .09, { egim: .3 });
    iki(s => { koy(k, kon(olc(kure(.15, s0, 'toon', 18), 1, 1, .6), s * .37, .76, -.03), don(kon(olc(kure(.155, s0, 'toon', 20), .95, 1.3, .4), s * .2, .44, .355), 0, s * .3, s * .45), kon(olc(kure(.07, '#f5a5a8', 'parlak', 12), 1.1, .6, .3), s * .34, .25, .33)); goz(R.gozler, s * .19, 0, .4, .092, { iris: '#5a3a28', donus: s * .25, boy: 1.05 }); }); R.gozler.position.y = .46; koy(R.govde, kon(kure(.13, s0, 'toon', 14), 0, .08, -.38));
    koy(k, don(kon(silindir(.022, .022, .34, '#6fc25f', 8), .2, .2, .5), .2, 0, 1.15), don(kon(olc(kure(.07, '#4aa34a', 'toon', 10), .5, 1.3, .2), .37, .29, .5), 0, 0, -.7)); // bambu dalı
  } }),
};
KADRO.splice(KADRO.findIndex(k => !k.aile), 0,
  { id: 'pamuk', tur: 2, dok: { '#2fa89a': 1, '#e77f92': 4 }, ad: 'Pamuk', renk: '#8f9db5', hiz: 5, sut: 3, smac: 4, sav: 2, ozel: 'sirtarka', ozAd: 'Sırt Arkası', oz: 'Topu sırtının arkasından geçirip kaçar', ciz: HAYVAN.tavsan },
  { id: 'yesilbas', tur: 2, dok: { '#f7c53c': 4, '#e8a22a': 4, '#f08a2c': 4, '#28384f': 4 }, ad: 'Yeşilbaş', renk: '#2d8f70', olcu: .94, hiz: 3, sut: 5, smac: 2, sav: 3, ozel: 'durkalk', ozAd: 'Dur Kalk', oz: 'Duracak gibi yapıp bir anda fırlar', ciz: HAYVAN.ordek },
  { id: 'kizil', tur: 2, dok: { '#2aa6a0': 1, '#2a1a1c': 4 }, ad: 'Kızıl', renk: '#ea7a3c', hiz: 4, sut: 3, smac: 3, sav: 4, ozel: 'eller', ozAd: 'El Çabukluğu', oz: 'Bir süre topa çok hızlı uzanır', ciz: HAYVAN.tilki },
  { id: 'tosbik', tur: 6, dok: { '#7c5a3a': 3, '#b98a50': 3, '#e8cf94': 4, '#d9483b': 4 }, ad: 'Tosbik', renk: '#86a84c', olcu: .86, hiz: 1, sut: 4, smac: 3, sav: 5, ozel: 'post', ozAd: 'Omuzla Giriş', oz: 'Omzunu dayayıp potaya yürür', ciz: HAYVAN.kaplumbaga },
  { id: 'huhu', tur: 2, dok: { '#f3a52c': 4, '#f3b23c': 4 }, ad: 'Huhu', renk: '#a5744f', hiz: 3, sut: 5, smac: 2, sav: 3, ozel: 'calim', ozAd: 'Şut Çalımı', oz: 'Atacak gibi yapıp rakibi zıplatır, sonra atar', ciz: HAYVAN.baykus },
  { id: 'bambu', tur: 2, dok: { '#6fc25f': 4 }, ad: 'Bambu', renk: '#5fae6a', hiz: 2, sut: 3, smac: 4, sav: 5, ozel: 'blok', ozAd: 'Panda Duvarı', oz: 'Bir süre çok yükselir, şutları geri çevirir', ciz: HAYVAN.panda });