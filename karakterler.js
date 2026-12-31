/* Kozmik Smaç - karakterler. Hepsi kodla çizilir; dışarıdan model ya da resim kullanılmaz.
   Karakter yüzü +z yönüne bakar. Her eklem (joint) kendi içinde tek parçaya birleştirilir (pisir). */
'use strict';
const TAU = Math.PI * 2;
/* Telefon, bellek dolunca ya da oyun arka plana geçince çizim tuvallerini boşaltabiliyor (yüzler, bayraklar, portreler kayboluyordu).
   Bu yüzden tuvaller ekran kartında değil ana bellekte tutulur, bitmiş resimler de tuvalden çıkarılıp düz veri olarak saklanır. */
{ const e = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, a) { return e.call(this, t, t === '2d' ? Object.assign({ willReadFrequently: true }, a) : a); }; }
function sabitDoku(c) { const t = new THREE.Texture(c.getContext('2d').getImageData(0, 0, c.width, c.height)); t.needsUpdate = true; c.width = c.height = 0; return t; }
/* dört forma: f = arayüz ve halka rengi */
const FORMA = [{ forma: '#f7b51c', serit: '#ae1220', f: '#ffc21f', y: '#5c0a12', ad: 'Sarı kırmızı', takim: 'Güneş', kod: 'gunes' }, { forma: '#1b1c21', serit: '#f4f2ec', f: '#f4f2ec', y: '#17181c', ad: 'Siyah beyaz', takim: 'Ay', kod: 'ay' }, { forma: '#0f7f41', serit: '#cf1a2c', f: '#36c26b', y: '#7d0d18', ad: 'Yeşil kırmızı', takim: 'Dünya', kod: 'dunya' }, { forma: '#1a2c74', serit: '#f9cf1d', f: '#5b83ff', y: '#0d1740', ad: 'Sarı lacivert', takim: 'Neptün', kod: 'neptun' }];
const RENK = { gunes: FORMA[0], ay: FORMA[1] }, formaKoy = l => { RENK.gunes = FORMA[l[0]]; RENK.ay = FORMA[l[1]]; const s = document.documentElement.style; [RENK.gunes, RENK.ay].forEach((r, i) => { s.setProperty('--f' + i, r.f); s.setProperty('--y' + i, r.y); document.querySelectorAll(`.ts.t${i} i, #tAd${i}`).forEach(e => { e.textContent = e.id && Durum.mod === 'karsi' ? i + 1 + '. oyuncu' : r.takim; }); }); Arena.formalar(); };

/* Yazıyla verilen her renk doğrusal ışık uzayına çevrilir; böylece ışık ve gölge gerçekçi hesaplanır. */
{ const eski = THREE.Color.prototype.set; THREE.Color.prototype.set = function (v) { eski.call(this, v); if (typeof v === 'string') this.convertSRGBToLinear(); return this; }; }
/* Hafif ortam ışığı: küçük bir küp dokudan yansıma ve dolaylı ışık (three.js'in hazır yöntemi açılışı çok yavaşlatıyordu) */
const ORTAM = { value: null };
THREE.ShaderChunk.lights_physical_pars_fragment += '\nuniform samplerCube ortam;uniform float ortK;';
THREE.ShaderChunk.lights_fragment_end += `
#ifdef STANDARD
{ vec3 oN=inverseTransformDirection(geometry.normal,viewMatrix),oR=inverseTransformDirection(reflect(-geometry.viewDir,geometry.normal),viewMatrix);
reflectedLight.indirectDiffuse+=textureCubeLodEXT(ortam,oN,5.5).rgb*material.diffuseColor*ortK;
reflectedLight.indirectSpecular+=textureCubeLodEXT(ortam,oR,sqrt(material.specularRoughness)*6.).rgb*BRDF_Specular_GGX_Environment(geometry.viewDir,geometry.normal,material.specularColor,material.specularRoughness)*ortK;
}
#endif`;
const ortamKoy = (m, s) => { s.uniforms.ortam = ORTAM; s.uniforms.ortK = { value: m.envMapIntensity == null ? 1 : m.envMapIntensity }; };
THREE.MeshStandardMaterial.prototype.onBeforeCompile = function (s) { ortamKoy(this, s); };
/* ---------- malzemeler ----------
   Her köşe noktası bir doku türü (tip) taşır: 0 ten, 1 kumaş, 2 kürk/saç, 3 taş, 4 ayakkabı/plastik, 5 metal, 6 ıslak uzaylı derisi */
/* hazır gürültü dokusu: komşu iki katman R ve G kanalında durur, üç boyutlu gürültü tek okumayla çıkar */
const GUR = (() => { let s = 91; const a = new Uint8Array(65536).map(() => (s = (s * 16807) % 2147483647) >> 8 & 255), d = new Uint8Array(262144); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const i = (y * 256 + x) * 4; d[i] = a[y * 256 + x]; d[i + 1] = a[((y + 17) & 255) * 256 + ((x + 37) & 255)]; d[i + 3] = 255; } const t = new THREE.DataTexture(d, 256, 256, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return { value: t }; })();
const DOKU_V = s => { s.vertexShader = 'attribute float tip;varying float vT;varying vec3 vO;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvT=tip;vO=position;'); };
const DOKU_F = `varying float vT;varying vec3 vO;
uniform sampler2D gur;float dn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 r=texture2DLodEXT(gur,(i.xy+vec2(37.,17.)*i.z+f.xy+.5)/256.,0.).rg;return mix(r.x,r.y,f.z);}
vec3 dbmp(vec3 sp,vec3 n,float h){vec3 dx=dFdx(sp),dy=dFdy(sp);vec3 r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(det)*n-g);}
`;
function dokulu(m) {
  m.extensions = { derivatives: true };
  m.onBeforeCompile = s => {
    ortamKoy(m, s); DOKU_V(s); s.uniforms.gur = GUR; s.fragmentShader = DOKU_F + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        float T=floor(vT+.5);float yk=clamp(1.-length(fwidth(vO))*30.,0.,1.);float dh0=0.,rg=.55,mt=0.;vec3 o=vO;
        if(T<.5){float a=dn(o*70.),b=dn(o*9.);dh0=(a*.0005)*yk;rg=.52+.08*a;diffuseColor.rgb*=.985+.03*b;}
        else if(T<1.5){vec3 w=o*vec3(1.,1.,1.);float ag=sin((w.x+w.z)*210.)*sin(w.y*210.);float k=dn(vec3(o.x*7.,o.y*3.2,o.z*7.))+.5*dn(o*15.);dh0=ag*.0011*yk+k*.022;rg=.82;diffuseColor.rgb*=(.90+.14*k)*(1.-.16*smoothstep(.35,.9,ag)*yk);}
        else if(T<2.5){float t1=dn(vec3(o.x*95.,o.y*13.,o.z*95.)),t2=dn(vec3(o.x*34.,o.y*7.,o.z*34.));dh0=(t1*.0085+t2*.012)*max(yk,.25);rg=.62+.2*t1;diffuseColor.rgb*=.72+.30*t1*max(yk,.4)+.26*t2;}
        else if(T<3.5){float f=dn(o*5.)*.5+dn(o*12.)*.3+dn(o*31.)*.2;dh0=f*.075;rg=.95;diffuseColor.rgb*=.55+.85*f;}
        else if(T<4.5){float a=dn(o*85.);dh0=a*.0011*yk;rg=.36+.12*a;}
        else if(T<5.5){float a=dn(vec3(o.x*8.,o.y*160.,o.z*8.));dh0=a*.0006*yk;rg=.24+.16*a;mt=.86;}
        else{float a=dn(o*26.),b=dn(o*7.);dh0=(a*.005+dn(o*70.)*.0012)*max(yk,.3);rg=.26+.18*a;diffuseColor.rgb*=.80+.18*a+.22*b;}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=rg;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mt;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=dbmp(-vViewPosition,normal,dh0);')
      .replace('#include <tonemapping_fragment>', `float ke=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);gl_FragColor.a=1.;gl_FragColor.rgb+=diffuseColor.rgb*ke*(T<.5?vec3(.42,.16,.10):T<1.5?vec3(.16):T<2.5?vec3(.34):vec3(.08));\n#include <tonemapping_fragment>`);
  };
  return m;
}
const MAL = {
  toon: dokulu(new THREE.MeshStandardMaterial({ vertexColors: true, envMapIntensity: .75 })),
  parlak: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .12, envMapIntensity: .8 }),
  isik: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
  jel: new THREE.MeshPhysicalMaterial({ vertexColors: true, transparent: true, opacity: .78, roughness: .08, clearcoat: 1, clearcoatRoughness: .05 }),
  cam: new THREE.MeshPhysicalMaterial({ vertexColors: true, transparent: true, opacity: .16, roughness: .03, clearcoat: 1, depthWrite: false }),
  kanat: new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: .92, side: THREE.DoubleSide, roughness: .45 }),
};
const ISIK = new Set(['#7dffe0', '#a9f0e6', '#ff9d2e', '#fff0a0', '#fff3b0', '#ffb02e', '#d8ffc9']);
/* ---------- parça yapıcılar ---------- */
function parca(geo, renk, k = 'toon') { const m = new THREE.Mesh(geo); m.userData = { renk, k }; return m; }
const kon = (m, x = 0, y = 0, z = 0) => (m.position.set(x, y, z), m);
const don = (m, x = 0, y = 0, z = 0) => (m.rotation.set(x, y, z), m);
const olc = (m, x, y = x, z = x) => (m.scale.set(x, y, z), m);
const kure = (r, renk, k, a = 22) => parca(new THREE.SphereGeometry(r, a, Math.round(a * .7)), renk, k);
const koni = (r, h, renk, a = 14) => parca(new THREE.ConeGeometry(r, h, a), renk);
const silindir = (r1, r2, h, renk, a = 18, k) => parca(new THREE.CylinderGeometry(r1, r2, h, a), renk, k);
const simit = (r, t, renk, yay = TAU, k) => parca(new THREE.TorusGeometry(r, t, 10, 26, yay), renk, k);
const torna = (n, renk, k, a = 26) => parca(new THREE.LatheGeometry(n.map(p => new THREE.Vector2(p[0], p[1])), a), renk, k);
function kapsul(r1, r2, h, renk, k) { // üstü y=0, altı y=-h
  const n = [];
  for (let i = 0; i <= 6; i++) { const a = -Math.PI / 2 + i / 6 * Math.PI / 2; n.push([Math.max(.0001, Math.cos(a) * r2), -h + Math.sin(a) * r2]); }
  for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; n.push([Math.max(.0001, Math.cos(a) * r1), Math.sin(a) * r1]); }
  return torna(n, renk, k, 14);
}
function yuvarKutu(w, h, d, renk, k, e = .32) {
  const g = new THREE.SphereGeometry(1, 28, 20), p = g.attributes.position, us = v => Math.sign(v) * Math.pow(Math.abs(v), e);
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), r = Math.hypot(p.getX(i), p.getZ(i)) || 1e-6, c = us(r);
    p.setXYZ(i, us(p.getX(i) / r) * c * w / 2, us(y) * h / 2, us(p.getZ(i) / r) * c * d / 2);
  }
  g.computeVertexNormals(); return parca(g, renk, k);
}
function eklem(ust, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); g.userData.eklem = true; ust.add(g); return g; }
const koy = (g, ...m) => { m.forEach(x => g.add(x)); return g; };

const KAPAK = {}; let kapakG, agizG, agizM;
function kapakKoy(g, x, y, z, r, d, boy, renk) { // üst göz kapağı: kırpar, kısılır, şaşırınca açılır
  kapakG = kapakG || new THREE.SphereGeometry(1, 18, 8, 0, TAU, 0, Math.PI * .5); const m = new THREE.Mesh(kapakG, KAPAK[renk] = KAPAK[renk] || new THREE.MeshStandardMaterial({ color: renk, roughness: .7, envMapIntensity: .6 })), k = new THREE.Group();
  k.position.set(x, y, z); k.rotation.y = d; k.scale.set(r * 1.07, r * boy * 1.07, r * .74); k.userData.hazir = m.userData.hazir = true; m.rotation.order = 'ZXY'; m.rotation.x = -.6; m.userData.s = x > .01 ? 1 : x < -.01 ? -1 : 0; m.receiveShadow = true; k.add(m); g.add(k); (g.userData.kap = g.userData.kap || []).push(m);
}
function agizKoy(g, x, y, z, r, egim) { // sevinince açılan gülen ağız
  if (!agizM) { const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d'), yol = () => { q.beginPath(); q.moveTo(8, 26); q.quadraticCurveTo(64, 40, 120, 26); q.bezierCurveTo(116, 142, 12, 142, 8, 26); }; yol(); q.fillStyle = '#4d1322'; q.fill(); q.save(); yol(); q.clip(); q.fillStyle = '#f2788f'; q.beginPath(); q.ellipse(64, 106, 32, 24, 0, 0, TAU); q.fill(); q.fillStyle = '#ffffff'; q.beginPath(); q.moveTo(0, 0); q.lineTo(128, 0); q.lineTo(128, 42); q.quadraticCurveTo(64, 58, 0, 42); q.fill(); q.restore(); q.lineWidth = 6; q.strokeStyle = '#3a0d18'; yol(); q.stroke(); const t = sabitDoku(c); t.encoding = THREE.sRGBEncoding; agizM = new THREE.MeshStandardMaterial({ map: t, alphaTest: .5, roughness: .45, envMapIntensity: .5 }); agizG = new THREE.PlaneGeometry(2.3, 2.3); }
  const m = new THREE.Mesh(agizG, agizM); m.scale.setScalar(r); m.position.set(x, y - r * .52, z + .03); m.rotation.x = egim; m.visible = false; m.userData.hazir = true; g.add(m); g.userData.agiz = m;
}
function goz(g, x, y, z, r, o = {}) { // büyük çizgi film gözü
  kapakKoy(g, x, y, z, r, o.donus || 0, o.boy || 1.18, o.kapak || g.userData.ten || '#cccccc');
  const d = o.donus || 0, m = Insan.hayvanGoz(o.iris || '#3a2030', o.ak || '#f3eee4'); m.scale.set(r, r * (o.boy || 1.18), r * .62); m.position.set(x + (o.bak || 0) * .4, y, z); m.rotation.y = d; g.add(m);
  const k = olc(simit(r * .985, r * .075, '#1a1012', TAU, 'toon'), 1, o.boy || 1.18, 1); k.position.set(x, y, z); k.rotation.y = d; k.userData.d = 6; g.add(k); // koyu göz çevresi
}
function gulus(g, y, z, r, o = {}) { // ağız
  const m = don(simit(r, o.kalin || .022, o.renk || '#4a1626', Math.PI * .8, 'parlak'), o.egim || .15, 0, Math.PI + Math.PI * .1);
  kon(m, o.x || 0, y, z); g.add(m); agizKoy(g, o.x || 0, y, z, r * 1.02, -(o.egim || .15) * .5);
  if (o.dis) g.add(kon(yuvarKutu(o.dis, o.dis * 1.2, .03, '#ffffff', 'parlak'), r * .35, y - r * .72, z + .015));
}
function rakam(g, yazi, renk, r, y, w, h, arka) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.font = '900 104px Rubik, Arial Black, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = renk; x.fillText(yazi, 64, 70);
  const a = w / r, geo = new THREE.CylinderGeometry(r, r, h, 10, 1, true, (arka ? Math.PI : 0) - a / 2, a);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: Object.assign(sabitDoku(c), { encoding: THREE.sRGBEncoding, anisotropy: 8 }), transparent: true, roughness: .8, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.y = y; m.userData.hazir = true; g.add(m);
}

/* Aynı eklemdeki tüm parçaları malzeme türüne göre tek ağ yapar. */
function pisir(kok, tur) { // tur: parçanın renginden doku türünü bulan işlev
  const eklemler = []; kok.traverse(o => { if (o.userData.eklem) eklemler.push(o); });
  for (const e of eklemler) {
    const kova = {}, sil = []; e.updateMatrixWorld(true);
    const ters = new THREE.Matrix4().copy(e.matrixWorld).invert();
    const gez = o => {
      for (const c of o.children) {
        if (c.userData.eklem || c.userData.hazir) continue;
        if (c.isMesh) { const k = c.userData.k === 'parlak' && ISIK.has(c.userData.renk) ? 'isik' : c.userData.k; (kova[k] = kova[k] || []).push(c); }
        gez(c);
      }
    };
    gez(e);
    for (const c of e.children) if (!c.userData.eklem && !c.userData.hazir) sil.push(c);
    for (const k in kova) {
      const P = [], N = [], C = [], Tp = [], v = new THREE.Vector3(), nm = new THREE.Matrix3(), rk = new THREE.Color();
      for (const m of kova[k]) {
        const mt = new THREE.Matrix4().multiplyMatrices(ters, m.matrixWorld), g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry;
        if (m.userData.duz) g.computeVertexNormals();
        nm.getNormalMatrix(mt); rk.set(m.userData.renk); const tp = m.userData.d != null ? m.userData.d : tur(m.userData.renk); const p = g.attributes.position, n = g.attributes.normal;
        for (let i = 0; i < p.count; i++) {
          v.fromBufferAttribute(p, i).applyMatrix4(mt); P.push(v.x, v.y, v.z);
          v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); C.push(rk.r, rk.g, rk.b); Tp.push(tp);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('tip', new THREE.Float32BufferAttribute(Tp, 1));
      const m = new THREE.Mesh(g, MAL[k]); m.userData.hazir = true; m.castShadow = k !== 'cam'; m.receiveShadow = k === 'toon'; e.add(m);
      if (k === 'cam') m.renderOrder = 3;
    }
    sil.forEach(c => e.remove(c));
  }
  return kok;
}

/* ---------- iskelet ---------- */
const tipli = (m, d) => { if (d != null) m.userData.d = d; return m; };
function elYap(on, s, y, r, renk, d) { // avuç, üç parmak ve başparmak; parmaklar hafif kıvrık
  const g = new THREE.Group(); g.position.y = y; on.add(g); const ek = (u, m) => u.add(tipli(m, d)), pr = (u, L, R) => ek(u, Insan.tup([[-L, .001, .001], [-L + R * .35, R * .72, R * .72], [-L + R, R, R], [-L * .3, R * 1.02, R * 1.02], [R * .3, R * .9, R * .9]], renk, 9, 8));
  ek(g, olc(kure(r * .84, renk, 'toon', 16), .66, .98, 1)); ek(g, kon(olc(don(simit(r * .5, r * .17, renk), Math.PI / 2), 1, 1, .9), 0, r * .74, 0)); // bileklik
  for (let i = 0; i < 3; i++) { const p = new THREE.Group(), q = new THREE.Group(); p.position.set(s * r * .06, -r * .62, (1 - i) * r * .52); p.rotation.set(-(1 - i) * .16, 0, -s * .22); g.add(p); pr(p, r * .5, r * .285); q.position.y = -r * .36; q.rotation.z = -s * .55; p.add(q); pr(q, r * (i === 1 ? .62 : .54), r * .27); }
  const b = new THREE.Group(), c = new THREE.Group(); b.position.set(-s * r * .12, r * .05, r * .6); b.rotation.set(-.85, 0, -s * .35); g.add(b); pr(b, r * .52, r * .3); c.position.y = -r * .38; c.rotation.x = .45; b.add(c); pr(c, r * .5, r * .27);
}
const TABAN_ = [[0, .004, .01], [.03, .036, .03], [.12, .046, .034], [.45, .044, .034], [.72, .058, .032], [.9, .05, .032], [.98, .026, .026], [1, .003, .01]], KENAR_ = [[0, .004, .03], [.03, .034, .05], [.12, .0445, .052], [.45, .0425, .05], [.72, .0565, .05], [.9, .048, .05], [.98, .024, .04], [1, .003, .01]], USTU_ = [[0, .002, .03], [.05, .035, .115], [.16, .042, .128], [.34, .042, .122], [.5, .041, .1], [.72, .052, .076], [.88, .046, .06], [.97, .022, .034], [1, .002, .01]];
function ayakkabi(di, s, y, r, b) { // spor ayakkabı: taban, burun, dil, bağcık, yan şerit
  const g = new THREE.Group(), az = Math.min(r * 12.5, b.bacak * .54 / .19); g.position.y = y; g.scale.set(r * 21, az, r * 14); di.add(g); const nu = TEL ? 12 : 18, sh = (F, G, renk) => tipli(parca(Insan.yuzey((u, v) => { const z = -.092 + v * .3, p = Insan.ara(F, v, 1), h = Insan.ara(F, v, 2), a = u * TAU, x = Math.sin(a), c = Math.cos(a); return [Math.sign(x) * Math.pow(Math.abs(x), .62) * p + s * .006 * Math.sin(v * Math.PI), G + (Math.sign(c) * Math.pow(Math.abs(c), .8) + 1) / 2 * h, z]; }, nu, nu), renk), 4), ak = '#fbf8f2';
  koy(g, sh(TABAN_, 0, b.taban), sh(KENAR_, .02, ak), sh(USTU_, .036, b.ayak), tipli(kon(don(simit(.043, .012, b.taban), Math.PI / 2 - .12), 0, .156, -.02), 1)); for (let i = 0; i < 4; i++) koy(g, tipli(kon(don(Insan.tup([[-.026, .005, .006], [.026, .005, .006]], ak, 6, 1), 0, 0, Math.PI / 2), 0, .149 - i * .0165, .035 + i * .026), 4)); for (const q of [1, -1]) koy(g, tipli(kon(don(yuvarKutu(.012, .032, .1, b.taban), -.35, q * .06), q * .045, .074, .03), 4));
}
const ys_ = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
function iskelet(o) {
  const kok = new THREE.Group(); kok.userData.eklem = false;
  const b = Object.assign({ bacak: .62, kalca: .17, bacakR: .105, govde: .66, omuzX: .36, omuzY: .52, kol: .72, kolR: .085, ten: '#e8b48c', ayak: '#ffffff', taban: '#31243a', sort: '#333333', el: null }, o);
  const govde = eklem(kok, 0, b.bacak, 0), kafa = eklem(govde, 0, b.govde, 0), gozler = eklem(kafa, 0, b.gozY || 0, 0); gozler.userData.ten = kafa.userData.ten = b.kapak || b.ten;
  const R = { kok, govde, kafa, gozler, b };
  for (const [ad, s] of [['L', 1], ['R', -1]]) {
    const ko = R['kol' + ad] = eklem(govde, s * b.omuzX, b.omuzY, 0), on = R['on' + ad] = eklem(ko, 0, -b.kol * .48, 0);
    if (!b.kolYok) {
      const r = b.kolR, kr = b.kolRenk || b.ten, L1 = b.kol * .48, eR = b.elR || r * 1.5, L2 = b.kol * .5 - eR * .62;
      koy(ko, Insan.tup([[-L1 - r * .7, .004, .004], [-L1 - r * .35, r * .8, r * .8], [-L1, r, r], [-L1 * .5, r * 1.17, r * 1.24], [0, r * 1.34, r * 1.36], [r * .85, r * .9, r * .95], [r * 1.25, .004, .004]], kr, 14, 16));
      koy(on, Insan.tup([[-L2 - r * .3, r * .6, r * .6], [-L2, r * .76, r * .8], [-L2 * .4, r * 1.08, r * 1.14], [0, r * .98, r], [r * .6, r * .72, r * .72], [r * .95, .004, .004]], kr, 14, 14)); elYap(on, s, -b.kol * .5, eR, b.el || b.ten, b.elD);
    }
    const ba = R['bacak' + ad] = eklem(kok, s * b.kalca, b.bacak, 0), di = R['diz' + ad] = eklem(ba, 0, -b.bacak * .46, 0);
    if (!b.bacakYok) {
      const r = b.bacakR, br = b.bacakRenk || b.ten, bt = b.bacak * .46, bb = b.bacak * .54, dal = (a, y) => 1 + .05 * Math.sin(a * 4 + s + y * 14) * ys_(-bt * .2, -bt, y);
      koy(ba, Insan.tup([[-bt - r * .7, .004, .004], [-bt - r * .3, r * .8, r * .82], [-bt, r * 1.02, r * 1.06], [-bt * .5, r * 1.2, r * 1.28], [0, r * 1.36, r * 1.4], [r * .6, .01, .01]], br, 14, 14));
      if (b.sort) koy(ba, Insan.tup([[-bt * 1.02, r * 1.72, r * 1.82], [-bt * .6, r * 1.64, r * 1.76], [-bt * .1, r * 1.46, r * 1.58], [r * .4, r * .9, r]], b.sort, 22, 12, dal), Insan.tup([[-bt * 1.04, r * 1.77, r * 1.87], [-bt * .93, r * 1.76, r * 1.86]], b.trim || '#ffffff', 22, 1, dal));
      koy(di, Insan.tup([[-bb + r * .7, r * .8, r * .84], [-bb * .5, r * 1.1, r * 1.18, 0, -r * .1], [0, r, r * 1.02], [r * .6, r * .72, r * .72], [r * .95, .004, .004]], br, 14, 14)); ayakkabi(di, s, -bb, r, b);
      if (b.sort) ba.userData.kil = [9, 9]; if (b.corap) di.userData.kil = [-bb + r * 3, 9]; if (b.corap) koy(di, tipli(Insan.tup([[-bb + r * 1.2, r * .96, r * 1.02], [-bb + r * 2.1, r * 1.08, r * 1.14, 0, -r * .05], [-bb + r * 2.5, r * 1.2, r * 1.28, 0, -r * .06], [-bb + r * 2.7, r * 1.16, r * 1.24, 0, -r * .06]], b.corap, 16, 8), 1));
    }
  }
  return R;
}
function forma(R, t, w, h, o = {}) { // sporcu gövdesi: geniş omuz, ince bel, kısa kol, yan şerit
  const g = R.govde, d = o.d || .82, r = R.b.kolR, T = [[-.05, .97], [.03, .95], [h * .3, .93], [h * .6, 1.05], [h * .78, 1.04], [h * .9, .8], [h * .97, .52], [h * 1.02, .4]].map(q => [q[0], q[1] * w, q[1] * w * d, 0, 0]), kv = (a, y) => 1 + .02 * Math.sin(a * 3 + y * 19) * ys_(h * .75, 0, y) + .012 * Math.sin(a * 8 - y * 30) * ys_(h * .5, 0, y);
  const yz = Insan.kesit(T, kv, .88), Y0 = T[0][0], B = h * 1.02 - Y0, bant = (a0, a1, y0, y1, pay, nu, nv) => Insan.yuzey((u, v) => { const p = yz(((a0 + (a1 - a0) * u) / TAU + 1) % 1, Math.min(1, (y0 + (y1 - y0) * v - Y0) / B)), l = Math.hypot(p[0], p[2]) || 1; return [p[0] * (1 + pay / l), p[1], p[2] * (1 + pay / l)]; }, nu, nv, false);
  koy(g, parca(Insan.yuzey(yz, TEL ? 26 : 38, TEL ? 18 : 26), t.forma), parca(bant(0, TAU, Y0, Y0 + .03, .008, 36, 1), t.serit), kon(olc(don(simit(w * .42, .024, t.serit), Math.PI / 2), 1, d, 1), 0, h * .995, 0));
  for (const s of [1, -1]) koy(g, parca(bant(s * Math.PI / 2 - .24, s * Math.PI / 2 + .24, Y0, h * .72, .006, 4, 14), t.serit));
  koy(g, Insan.tup([[-.17, w * .5, w * .46], [-.12, w * .86, w * .74], [-.04, w * .99, w * .84], [.02, w * .93, w * .78]], t.serit, 24, 8)); // şortun beli
  for (const s of ['L', 'R']) R['kol' + s].userData.kil = [-9, -r * 2.1]; for (const s of ['L', 'R']) koy(R['kol' + s], Insan.tup([[-r * 1.75, r * 1.78, r * 1.86], [-r * .8, r * 1.66, r * 1.74], [r * .3, r * 1.52, r * 1.6], [r * 1.1, r * .95, r * 1.05], [r * 1.5, .004, .004]], t.serit, 18, 12, (a, y) => 1 + .03 * Math.sin(a * 4 + y * 30)), Insan.tup([[-r * 1.8, r * 1.84, r * 1.92], [-r * 1.55, r * 1.82, r * 1.9]], t.forma, 18, 1));
  if (o.no) for (const [a, y0, y1, ga] of [[0, h * .2, h * .74, .62], [Math.PI, h * .16, h * .8, .76]]) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.font = `900 ${o.no.length > 1 ? 92 : 112}px Rubik, Arial Black, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = t.serit; x.fillText(o.no, 64, 70, 122); const m = new THREE.Mesh(bant(a - ga, a + ga, y0, y1, .008, 12, 8), new THREE.MeshStandardMaterial({ map: Object.assign(sabitDoku(c), { encoding: THREE.sRGBEncoding, anisotropy: 8 }), transparent: true, roughness: .8, polygonOffset: true, polygonOffsetFactor: -2 })); m.userData.hazir = true; g.add(m); }
}

/* aile üyeleri insan.js içinde çizilir */
const kabuk = (r, renk, t0, t1, a = Math.PI) => parca(new THREE.SphereGeometry(r, 34, 20, Math.PI / 2 - a, a * 2, t0, t1 - t0), renk);
function siritis(k, y, z, w, dudak) { // dişli kocaman gülüş
  const s = new THREE.Shape(); s.moveTo(-w, 0); s.quadraticCurveTo(0, -.03, w, 0); s.bezierCurveTo(w * .75, -w * 1.05, -w * .75, -w * 1.05, -w, 0); const g = new THREE.ShapeGeometry(s, 14), a = kon(olc(parca(g, dudak, 'parlak'), 1.16, 1.2, 1), 0, y + .012, z), b = kon(parca(g, '#6b1f2c', 'parlak'), 0, y, z + .004), d = kon(olc(parca(g, '#ffffff', 'parlak'), .9, .5, 1), 0, y - .012, z + .008); koy(k, a, b, d);
}

/* ---------- 11 özgün karakter ---------- */
const CIZ = {
  jole(t) {
    const R = iskelet({ bacak: .3, kalca: .24, bacakR: .12, govde: .72, omuzX: .5, omuzY: .4, kol: .62, kolR: .09, ten: '#4fc46a', ayak: '#ffffff', taban: '#2f9a55', sort: null, gozY: .1 });
    koy(R.govde, torna([[.001, -.12], [.42, -.1], [.58, .08], [.58, .34], [.5, .66], [.36, .98], [.18, 1.24], [.06, 1.4], [.001, 1.44]], '#6fe07f', 'jel', 34),
      kon(kure(.13, '#d8ffc9', 'parlak'), .2, .2, -.1), kon(kure(.08, '#d8ffc9', 'parlak'), -.24, .5, -.05), kon(kure(.06, '#d8ffc9', 'parlak'), .1, .92, -.05), kon(kure(.05, '#d8ffc9', 'parlak'), -.1, .02, .1));
    const f = torna([[.585, .02], [.606, .1], [.604, .3], [.575, .42]], t.forma, 'toon', 34); koy(R.govde, f, kon(don(simit(.595, .024, t.serit), Math.PI / 2), 0, .03, 0), kon(don(simit(.58, .024, t.serit), Math.PI / 2), 0, .42, 0));
    goz(R.gozler, .19, 0, .4, .17, { iris: '#1b6d52' }); goz(R.gozler, -.19, 0, .4, .17, { iris: '#1b6d52' }); gulus(R.kafa, -.08, .5, .13, { dis: .07, egim: -.1 });
    R.tick = (s, p) => { const q = Math.sin(s * 7) * .035; R.govde.scale.set(1 + q, 1 - q, 1 + q); };
    R.boy = 1.75; return R;
  },
  robot(t) {
    const R = iskelet({ bacak: .54, govde: .74, omuzX: .5, omuzY: .56, kol: .8, kolR: .065, ten: '#8b98a6', el: '#ff7a3d', elR: .13, ayak: '#ff7a3d', taban: '#43505e', sort: null, kalca: .2, bacakR: .1 }); for (const a of ['L', 'R']) { for (const e of [R['on' + a], R['diz' + a]]) koy(e, don(silindir(.1, .1, .19, '#43505e', 16), 0, 0, Math.PI / 2), don(silindir(.055, .055, .21, '#ff7a3d', 12), 0, 0, Math.PI / 2)); koy(R['kol' + a], kon(kure(.125, '#dfe7ea'), 0, 0, 0)); for (let i = 0; i < 3; i++) koy(R['on' + a], kon(don(simit(.075, .014, '#43505e'), Math.PI / 2), 0, -.11 - i * .045, 0)); }
    koy(R.govde, kon(yuvarKutu(.84, .74, .6, t.forma), 0, .35, 0), kon(yuvarKutu(.88, .12, .64, t.serit), 0, .06, 0), kon(don(silindir(.12, .12, .1, '#43505e'), 0, 0, Math.PI / 2), .45, .56, 0), kon(don(silindir(.12, .12, .1, '#43505e'), 0, 0, Math.PI / 2), -.45, .56, 0), kon(silindir(.12, .15, .16, '#43505e'), 0, .74, 0), kon(yuvarKutu(.6, .2, .46, t.serit), 0, -.04, 0), kon(kure(.045, '#7dffe0', 'parlak', 12), .29, .6, .28));
    const s = new THREE.Group(); s.userData.hazir = true; s.scale.z = .74; R.govde.add(s); rakam(s, 'V', t.serit, .425, .4, .4, .4);
    koy(R.kafa, kon(yuvarKutu(1, .72, .62, '#dfe7ea'), 0, .44, 0), kon(yuvarKutu(.84, .54, .12, '#10333c', 'toon', .28), 0, .44, .285), kon(silindir(.02, .02, .26, '#43505e', 8), .3, .92, 0), kon(kure(.075, '#ff7a3d', 'parlak'), .3, 1.08, 0),
      kon(don(silindir(.13, .13, .08, '#ff7a3d'), 0, 0, Math.PI / 2), .52, .44, 0), kon(don(silindir(.13, .13, .08, '#ff7a3d'), 0, 0, Math.PI / 2), -.52, .44, 0));
    R.gozler.position.y = .5; koy(R.gozler, kon(yuvarKutu(.15, .22, .04, '#7dffe0', 'parlak', .5), .2, 0, .345), kon(yuvarKutu(.15, .22, .04, '#7dffe0', 'parlak', .5), -.2, 0, .345));
    koy(R.kafa, kon(don(simit(.12, .02, '#7dffe0', Math.PI, 'parlak'), 0, 0, Math.PI), 0, .36, .35)); R.boy = 2.1; return R;
  },
  kaya(t) {
    const tas = (r, renk, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = parca(new THREE.IcosahedronGeometry(r, 1), renk); m.userData.duz = true; return olc(don(kon(m, x, y, z), x * 3, y * 5, z), sx, sy, sz); };
    const R = iskelet({ bacak: .5, govde: 1.0, omuzX: .72, omuzY: .8, kol: 1.1, kolYok: true, bacakYok: true, kalca: .3 });
    for (const [a, s] of [['L', 1], ['R', -1]]) {
      koy(R['kol' + a], tas(.27, '#8d7f78', 0, 0, 0), tas(.18, '#7a6d69', 0, -.3, 0, 1, 1.3, 1)); koy(R['on' + a], tas(.22, '#8d7f78', 0, -.14, 0, 1, 1.25, 1), tas(.24, '#a39388', 0, -.46, .02, .85, .9, 1)); for (let i = 0; i < 3; i++) koy(R['on' + a], tas(.1, '#94857d', -s * .03, -.68, .16 - i * .15, 1, 1.35, 1)); koy(R['on' + a], tas(.1, '#94857d', -s * .1, -.5, .25, 1, 1.2, 1));
      koy(R['bacak' + a], tas(.22, '#7a6d69', 0, -.08, 0)); koy(R['diz' + a], tas(.26, '#8d7f78', 0, -.1, .08, 1, .7, 1.3));
    }
    koy(R.govde, tas(.6, '#94857d', 0, .5, 0, 1.05, .98, .85), tas(.3, '#7a6d69', .42, .84, -.1), tas(.32, '#7a6d69', -.42, .84, -.1), tas(.3, '#7a6d69', 0, .02, 0, 1.4, .7, 1));
    const kus = don(kon(simit(.62, .1, t.forma), 0, .5, 0), Math.PI / 2, .62, 0); kus.scale.set(.98, .86, 1.7); koy(R.govde, kus); R.govde.add(kon(don(silindir(.17, .17, .08, t.serit), Math.PI / 2), .02, .52, .57));
    koy(R.kafa, tas(.36, '#a39388', 0, .16, .12, 1.15, .95, 1), kon(olc(kure(.36, '#5fae4a'), 1.12, .5, 1), 0, .4, .06), kon(kure(.16, '#79c95c'), .24, .46, .1), kon(kure(.13, '#4c9140'), -.26, .44, .04), kon(kure(.12, '#79c95c'), 0, .55, .12),
      kon(silindir(.015, .015, .2, '#4c9140', 6), .06, .66, .1), kon(kure(.06, '#ffd84d', 'parlak'), .06, .78, .1), kon(yuvarKutu(.66, .1, .14, '#7a6d69'), 0, .3, .42), kon(yuvarKutu(.3, .05, .05, '#4a2f33', 'parlak'), 0, -.02, .48)); agizKoy(R.kafa, 0, .03, .5, .13, 0); R.gozler.userData.ten = '#7a6d69';
    R.gozler.position.y = .17; goz(R.gozler, .16, 0, .44, .09, { ak: '#ffe9a6', iris: '#d97822', boy: 1 }); goz(R.gozler, -.16, 0, .44, .09, { ak: '#ffe9a6', iris: '#d97822', boy: 1 }); R.boy = 2.45; return R;
  },
  ahtapot(t) {
    const m = '#c8488f', a = '#f49ac0', R = iskelet({ bacak: .5, govde: .5, omuzX: .32, omuzY: .4, kol: .95, kolR: .085, ten: m, el: a, elR: .12, ayak: '#7b2f8e', taban: '#ffc94d', sort: t.serit, trim: t.forma, kapak: '#a93578', kalca: .15, bacakR: .09 });
    forma(R, t, .33, .5, { no: '8' });
    koy(R.kafa, olc(kon(kure(.55, m, 'toon', 30), 0, .62, -.08), 1, 1.12, 1.02), kon(olc(kure(.36, m), 1.1, .7, 1), 0, .2, .06));
    [[.3, .95, .25, .07], [-.18, 1.1, .22, .05], [.05, 1.16, .05, .08], [-.4, .8, .1, .07], [.44, .66, -.1, .06]].forEach(v => koy(R.kafa, kon(kure(v[3], a), v[0], v[1], v[2])));
    R.gozler.position.y = .42; goz(R.gozler, .22, 0, .37, .16, { iris: '#e8a92a', donus: .25 }); goz(R.gozler, -.22, 0, .37, .16, { iris: '#e8a92a', donus: -.25 }); gulus(R.kafa, .2, .44, .1);
    R.dok = [];
    for (let i = 0; i < 4; i++) { let y = [-1.15, -2.0, 2.0, 1.15][i], u = eklem(R.govde, Math.sin(y) * .26, .04, Math.cos(y) * .24), z = []; u.rotation.y = y; for (let j = 0; j < 4; j++) { const r = .1 - j * .018; koy(u, don(kapsul(r, r - .016, .2, m), -.9), kon(kure(r * .45, a, 'toon', 8), 0, -.12, .02)); z.push(u); if (j < 3) u = eklem(u, 0, -.125, .157); } R.dok.push(z); }
    R.tick = s => R.dok.forEach((z, i) => z.forEach((e, j) => { e.rotation.x = (j ? .42 : .1) + Math.sin(s * 4 + i * 1.7 - j * .7) * .22; }));
    R.boy = 2.15; return R;
  },
  tuylu(t) {
    const R = iskelet({ bacak: .4, govde: .8, omuzX: .52, omuzY: .52, kol: .72, kolR: .13, ten: '#dcecf5', el: '#5a86c9', elR: .17, ayak: '#5a86c9', taban: '#3f63a0', sort: null, kalca: .24, bacakR: .13, elD: 0, kapak: '#a9c6dc' });
    const tuy = (g, r, cy, sy, n) => { for (let i = 0; i < n; i++) { const f = Math.acos(1 - 2 * (i + .5) / n), th = i * 2.39996, v = new THREE.Vector3(Math.sin(f) * Math.cos(th), Math.cos(f), Math.sin(f) * Math.sin(th)); if (v.z > .72 && v.y > -.35 && v.y < .75) continue; const c = koni(.1, .24, i % 3 ? '#f2f9fc' : '#c9e0ee', 7); c.position.set(v.x * r, cy + v.y * r * sy, v.z * r * .92); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().add(new THREE.Vector3(0, -.75, 0)).normalize()); g.add(c); } };
    koy(R.govde, kon(olc(kure(.56, '#e6f2f8', 'toon', 28), 1, 1.12, .92), 0, .42, 0)); tuy(R.govde, .56, .42, 1.12, 90);
    koy(R.govde, kon(don(olc(simit(.6, .1, t.forma), 1, .94, 1.5), Math.PI / 2), 0, .12, 0), kon(don(olc(simit(.61, .03, t.serit), 1, .94, 1.4), Math.PI / 2), 0, .12, .0));
    koy(R.kafa, kon(don(koni(.09, .3, '#f3c15a'), 0, 0, -.45), .28, .38, 0), kon(don(koni(.09, .3, '#f3c15a'), 0, 0, .45), -.28, .38, 0), kon(olc(kure(.33, '#bfd9ec'), 1.1, .72, .4), 0, -.16, .4));
    R.gozler.position.y = -.02; goz(R.gozler, .25, 0, .44, .11, { iris: '#5a86c9' }); goz(R.gozler, -.25, 0, .44, .11, { iris: '#5a86c9' }); goz(R.gozler, 0, .14, .47, .13, { iris: '#7a4fb5' }); gulus(R.kafa, -.17, .53, .13, { dis: .06 }); R.boy = 1.8; return R;
  },
  roket(t) {
    const R = iskelet({ bacak: .44, govde: .72, omuzX: .42, omuzY: .4, kol: .66, kolR: .07, ten: '#5e6b7d', el: '#fff4e3', elR: .13, ayak: '#d8402f', taban: '#5e1a20', sort: null, kalca: .16, bacakR: .09 });
    koy(R.govde, torna([[.001, -.1], [.27, -.1], [.33, 0], [.42, .3], [.43, .8], [.38, 1.12], [.27, 1.4]], '#fff4e3', 'toon', 30), torna([[.29, 1.36], [.2, 1.58], [.08, 1.76], [.001, 1.82]], '#d8402f', 'toon', 30), torna([[.375, .08], [.436, .32], [.446, .56], [.436, .6]], t.forma, 'toon', 30), kon(don(simit(.445, .025, t.serit), Math.PI / 2), 0, .58, 0), kon(silindir(.2, .27, .14, '#5e6b7d'), 0, -.16, 0));
    for (const y of [Math.PI / 2, -Math.PI / 2, Math.PI]) { const k = yuvarKutu(.07, .5, .34, '#d8402f', 'toon', .6), g = new THREE.Group(); g.rotation.y = y; kon(k, 0, .02, .44); k.rotation.x = -.35; g.add(k); R.govde.add(g); }
    koy(R.kafa, kon(don(simit(.3, .06, '#f3a83b', TAU), -.06), 0, .17, .385), kon(olc(kure(.3, '#ffd9b0', 'toon', 26), 1, 1, .4), 0, .17, .36)); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; koy(R.kafa, kon(kure(.022, '#5e6b7d', 'toon', 8), Math.sin(a) * .3, .17 + Math.cos(a) * .3, .445)); } R.gozler.userData.ten = '#f0bd8c'; R.gozler.position.y = .22; goz(R.gozler, .115, 0, .44, .1, { iris: '#3f7fc4' }); goz(R.gozler, -.115, 0, .44, .1, { iris: '#3f7fc4' }); gulus(R.kafa, .07, .485, .09);
    const al = R.alev = eklem(R.govde, 0, -.2, 0); koy(al, kon(don(kon(koni(.17, .5, '#ff9d2e'), 0, -.2, 0), Math.PI), 0, -.2, 0), kon(don(koni(.09, .3, '#fff0a0'), Math.PI), 0, -.1, .0)); al.children.forEach(c => c.userData.k = 'parlak');
    R.tick = (s, p) => { const g = p && (p.y > .1 || p.fx && p.fx.hiz) ? 1.5 : .28; al.scale.set(.7 + g * .3, g * (1 + Math.sin(s * 40) * .18), .7 + g * .3); }; R.boy = 2.2; return R;
  },
  kelebek(t) {
    const R = iskelet({ bacak: .6, govde: .56, omuzX: .27, omuzY: .44, kol: .68, kolR: .055, ten: '#4b3a63', el: '#4b3a63', elR: .09, ayak: '#f3a83b', taban: '#4b3a63', sort: t.serit, trim: t.forma, elD: 0, kapak: '#5f4581', kalca: .12, bacakR: .07 });
    forma(R, t, .25, .56, { no: '7' }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; koy(R.govde, kon(olc(kure(.13, i % 2 ? '#fff0c9' : '#ffe2a0', 'toon', 10), 1, .9, 1), Math.sin(a) * .2, .58, Math.cos(a) * .18)); }
    koy(R.kafa, kon(olc(kure(.37, '#7c5fa0', 'toon', 28), 1.06, .96, .95), 0, .36, 0), kon(olc(kure(.22, '#e9d3f2'), 1.1, .7, .5), 0, .23, .22));
    for (const s of [1, -1]) { let q = [s * .14, .68, .05]; for (let i = 0; i < 6; i++) { koy(R.kafa, kon(kure(.028, '#4b3a63', 'toon', 8), q[0] + s * i * .045, q[1] + i * .062 - i * i * .003, .05 + i * .02)); } koy(R.kafa, kon(kure(.075, '#ffb02e', 'parlak', 12), s * .4, .98, .17)); }
    R.gozler.position.y = .4; goz(R.gozler, .19, 0, .27, .15, { iris: '#22857a', donus: .3 }); goz(R.gozler, -.19, 0, .27, .15, { iris: '#22857a', donus: -.3 }); gulus(R.kafa, .24, .33, .08);
    R.kanat = [];
    for (const s of [1, -1]) {
      const k = eklem(R.govde, s * .1, .42, -.2); const sh = (n, r, z) => { const p = new THREE.Shape(); p.moveTo(0, 0); n.forEach(v => p.bezierCurveTo(...v.map((q, i) => i % 2 ? q : q * s))); const m = parca(new THREE.ShapeGeometry(p, 14), r, 'kanat'); m.position.z = z; return m; };
      koy(k, sh([[.2, .7, .7, 1.05, 1.05, .8], [1.2, .45, .8, .05, 0, 0]], '#ff8f5c', 0), sh([[.5, -.05, .95, -.2, .8, -.55], [.6, -.85, .2, -.5, 0, 0]], '#ffc65c', -.01), kon(olc(kure(.13, '#fff0c9', 'kanat', 16), 1, 1, .08), s * .72, .56, .0), kon(olc(kure(.09, '#c63f6b', 'kanat', 14), 1, 1, .2), s * .72, .56, 0), kon(olc(kure(.08, '#c63f6b', 'kanat', 14), 1, 1, .1), s * .52, -.36, 0)); R.kanat.push([k, s]);
    }
    R.tick = (s, p) => { const h = p && (p.y > .1 || p.mod === 'hrk') ? 26 : 5; for (const [k, z] of R.kanat) k.rotation.y = z * (.45 + Math.sin(s * h) * .4); }; R.boy = 2.0; return R;
  },
  kaktus(t) {
    const y = '#4aa05a', R = iskelet({ bacak: .42, govde: .8, omuzX: .4, omuzY: .46, kol: .76, kolR: .11, ten: y, el: '#5cb869', elR: .15, ayak: '#c9693a', taban: '#7a3a22', sort: null, kalca: .17, bacakR: .11 });
    const n = []; for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + i / 12 * Math.PI; n.push([Math.max(.001, Math.cos(a) * .39), .72 + Math.sin(a) * .8]); } const g = torna(n, y, 'toon', 60), p = g.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), f = 1 + Math.cos(a * 10) * .055; p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f); } g.geometry.computeVertexNormals(); koy(R.govde, g);
    for (let i = 0; i < 40; i++) { const a = (i % 10) / 10 * TAU + .0, h = .05 + Math.floor(i / 10) * .42, r = Math.cos(Math.asin(Math.max(-1, Math.min(1, (h - .72) / .8)))) * .41; if (Math.cos(a) > .5 && h > .8 && h < 1.3) continue; const c = koni(.018, .11, '#fff3cf', 5); c.position.set(Math.sin(a) * r, h, Math.cos(a) * r); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(Math.sin(a), .1, Math.cos(a)).normalize()); R.govde.add(c); }
    koy(R.govde, torna([[.35, .2], [.425, .3], [.44, .5], [.445, .64]], t.forma, 'toon', 30), kon(don(simit(.445, .026, t.serit), Math.PI / 2), 0, .64, 0), kon(don(simit(.37, .026, t.serit), Math.PI / 2), 0, .22, 0));
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; koy(R.kafa, don(kon(olc(kure(.12, '#ff7fa5', 'toon', 12), .6, .3, 1.1), Math.sin(a) * .13, .76, Math.cos(a) * .13), 0, a, 0)); } koy(R.kafa, kon(kure(.085, '#ffd84d', 'parlak', 12), 0, .8, 0));
    R.gozler.position.y = .28; goz(R.gozler, .15, 0, .34, .125, { iris: '#7a3a22' }); goz(R.gozler, -.15, 0, .34, .125, { iris: '#7a3a22' }); gulus(R.kafa, .1, .395, .11, { dis: .05 });
    koy(R.kafa, don(kon(yuvarKutu(.2, .045, .05, '#26613a', 'toon', .6), .16, .47, .33), 0, 0, -.25), don(kon(yuvarKutu(.2, .045, .05, '#26613a', 'toon', .6), -.16, .47, .33), 0, 0, .25)); R.boy = 2.05; return R;
  },
  gezegen(t) {
    const R = iskelet({ bacak: .66, govde: .6, omuzX: .33, omuzY: .48, kol: .76, kolR: .07, ten: '#5a4a8a', el: '#fff3df', elR: .12, ayak: '#fff3df', taban: '#f07a4a', sort: t.serit, trim: t.forma, corap: t.forma, kapak: '#d9874c', kalca: .15, bacakR: .085 }); forma(R, t, .29, .6, { no: '9' });
    const r = .52, kat = [['#f0a35e', -1, -.62], ['#fbd49a', -.62, -.25], ['#e87f4d', -.25, .1], ['#fde3b8', .1, .42], ['#f0a35e', .42, .74], ['#e87f4d', .74, 1]];
    for (const [c, a, b] of kat) { const n = []; for (let i = 0; i <= 6; i++) { const y = a + (b - a) * i / 6; n.push([Math.max(.001, Math.sqrt(Math.max(0, 1 - y * y)) * r), y * r + .56]); } koy(R.kafa, torna(n, c, 'toon', 32)); }
    const h = R.halka = eklem(R.kafa, 0, .56, 0); h.rotation.set(.32, 0, .22); koy(h, olc(don(simit(.8, .055, '#fff0cf'), Math.PI / 2), 1, 1, .5), olc(don(simit(.93, .035, '#c96aa0'), Math.PI / 2), 1, 1, .5), kon(kure(.07, '#ffffff', 'toon', 12), .93, 0, 0));
    R.gozler.position.y = .66; goz(R.gozler, .18, 0, .44, .135, { iris: '#5a4a8a', donus: .15 }); goz(R.gozler, -.18, 0, .44, .135, { iris: '#5a4a8a', donus: -.15 }); gulus(R.kafa, .5, .51, .11); R.tick = s => { h.rotation.y = s * 1.2; }; R.boy = 2.25; return R;
  },
  hayalet(t) {
    const R = iskelet({ bacak: .42, govde: .76, omuzX: .38, omuzY: .52, kol: .74, kolR: .09, ten: '#3b3f78', el: '#a9f0e6', elR: .13, bacakYok: true });
    koy(R.govde, torna([[.001, -.34], [.2, -.3], [.33, -.12], [.4, .1], [.38, .45], [.3, .72], [.001, .8]], '#3b3f78', 'toon', 30), torna([[.404, .1], [.41, .28], [.395, .46]], t.forma, 'toon', 30), kon(don(simit(.405, .024, t.serit), Math.PI / 2), 0, .1, 0), kon(don(simit(.392, .024, t.serit), Math.PI / 2), 0, .47, 0));
    R.kuy = []; let u = R.govde; for (let i = 0; i < 4; i++) { u = eklem(u, 0, i ? -.13 : -.26, i ? -.05 : -.03); koy(u, kure(.22 - i * .05, i % 2 ? '#4d5296' : '#3b3f78', 'toon', 16)); R.kuy.push(u); }
    koy(R.kafa, torna([[.36, -.06], [.46, .16], [.44, .42], [.32, .66], [.14, .84], [.04, 1.02], [.001, 1.05]], '#3b3f78', 'toon', 32), kon(olc(kure(.36, '#12142e', 'toon', 26), 1, .95, .5), 0, .26, .26), kon(don(olc(simit(.37, .05, '#6a70bd'), 1, .97, 1), -.05), 0, .26, .31));
    [[.3, .55, .22], [-.34, .4, .16], [.1, .8, .13], [-.12, .7, .25]].forEach(v => koy(R.kafa, kon(kure(.028, '#fff3b0', 'parlak', 8), ...v)));
    R.gozler.position.y = .29; for (const s of [1, -1]) koy(R.gozler, kon(olc(kure(.1, '#a9f0e6', 'parlak', 16), 1, 1.25, .4), s * .15, 0, .45), kon(kure(.03, '#ffffff', 'parlak', 8), s * .15 + .03, .05, .49)); koy(R.kafa, kon(don(simit(.07, .016, '#a9f0e6', Math.PI, 'parlak'), 0, 0, Math.PI), 0, .14, .45));
    R.tick = s => { R.kuy.forEach((e, i) => { e.rotation.x = .12 + Math.sin(s * 5 - i) * .22; e.rotation.z = Math.sin(s * 3.4 - i * .8) * .2; }); R.govde.position.y = R.b.bacak + .14 + Math.sin(s * 3) * .06; }; R.boy = 2.1; return R;
  },
  kurbaga(t) {
    const y = '#8cc63f', R = iskelet({ bacak: .5, govde: .52, omuzX: .36, omuzY: .42, kol: .68, kolR: .075, ten: y, el: '#b4dd6a', elR: .13, ayak: '#ff8f3a', taban: '#8a3d1c', sort: t.serit, trim: t.forma, kapak: '#79ad33', kalca: .19, bacakR: .1 }); forma(R, t, .35, .54, { no: '4' });
    koy(R.kafa, kon(olc(kure(.44, y, 'toon', 30), 1.12, .74, .95), 0, .3, .02), kon(olc(kure(.4, '#dcedA0'.toLowerCase(), 'toon', 26), 1.06, .5, .8), 0, .17, .11), kon(kure(.17, y), .25, .6, .08), kon(kure(.17, y), -.25, .6, .08), kon(kure(.035, '#6b9a2c', 'toon', 8), .3, .42, .37), kon(kure(.028, '#6b9a2c', 'toon', 8), -.34, .4, .34), kon(kure(.012, '#36501a', 'parlak', 6), .05, .37, .44), kon(kure(.012, '#36501a', 'parlak', 6), -.05, .37, .44));
    const ag = don(kon(olc(simit(.3, .018, '#3c5a1c', Math.PI * .9, 'parlak'), 1.15, .5, 1.1), 0, .27, .4), .5, 0, Math.PI + .16); koy(R.kafa, ag); agizKoy(R.kafa, 0, .24, .44, .2, -.2);
    R.gozler.position.y = .63; goz(R.gozler, .25, 0, .17, .13, { iris: '#e0752a', boy: 1.05 }); goz(R.gozler, -.25, 0, .17, .13, { iris: '#e0752a', boy: 1.05 });
    koy(R.kafa, kon(olc(kure(.68, '#c9f4ff', 'cam', 30), 1, .92, 1), 0, .38, .02), kon(don(simit(.44, .07, '#fff3df'), Math.PI / 2), 0, -.03, .02), kon(don(simit(.44, .03, '#ff8f3a'), Math.PI / 2), 0, .04, .02));
    const d = R.dil = eklem(R.kafa, 0, .2, .4); koy(d, don(kapsul(.05, .05, 1, '#ff5f7f'), -Math.PI / 2), kon(kure(.1, '#ff5f7f'), 0, 0, 1)); d.visible = false; R.boy = 2.05; return R;
  },
};

/* ---------- kadro ----------
   hiz, sut, smac, sav: 1-5. ozel: oyun.js içindeki OZEL anahtarı. */
const KADRO = [
  { id: 'efe', ad: 'Efe', aile: 1, renk: '#e8602c', hiz: 3, sut: 5, smac: 3, sav: 3, ozel: 'gerisut', ozAd: 'Geri Adım Şutu', oz: 'Geri sıçrayıp araya mesafe koyar, şutunu atar' },
  { id: 'mamur', ad: 'Mamur', aile: 1, renk: '#1fa08c', hiz: 3, sut: 4, smac: 3, sav: 4, ozel: 'siki', ozAd: 'Kilit Savunma', oz: 'Rakibin önünü kapatır, şutunu bozar' },
  { id: 'cinar', ad: 'Çınar', olcu: .8, aile: 1, renk: '#ffb400', hiz: 5, sut: 4, smac: 5, sav: 3, ozel: 'degirmen', ozAd: 'Değirmen Smacı', oz: 'Kolunu kocaman çevirip smaçlar' },
  { id: 'yami', ad: 'Yami', aile: 1, renk: '#d0457f', hiz: 5, sut: 4, smac: 3, sav: 3, ozel: 'cift', ozAd: 'Çifte Çapraz', oz: 'Sağa sola iki çalım, rakip dengesini kaybeder' },
  { id: 'tahir', ad: 'Tahir', aile: 1, renk: '#3f6fd0', hiz: 3, sut: 3, smac: 4, sav: 5, ozel: 'blok', ozAd: 'Çivi Blok', oz: 'Bir süre çok yükselir, şutları geri çevirir' },
  { id: 'zeynep', ad: 'Zeynep', olcu: .84, aile: 1, renk: '#8a6fd8', hiz: 4, sut: 5, smac: 3, sav: 3, ozel: 'bakmadan', ozAd: 'Bakmadan Pas', oz: 'Başka yere bakıp pas atar, arkadaşı rahat şut bulur' },
  { id: 'gozde', ad: 'Gözde', aile: 1, renk: '#c2334d', hiz: 3, sut: 4, smac: 3, sav: 4, ozel: 'havada', ozAd: 'Havada Buluşma', oz: 'Pası havada tutan arkadaşı smaçlar' },
  { id: 'jolebe', tur: 6, ad: 'Jölebe', olcu: .82, renk: '#6fe07f', hiz: 3, sut: 2, smac: 5, sav: 3, ozel: 'tur360', ozAd: '360 Smaç', oz: 'Havada tam tur dönüp smaçlar', ciz: CIZ.jole },
  { id: 'volti', tur: 5, ad: 'Volti', renk: '#9fb4bf', hiz: 2, sut: 5, smac: 3, sav: 3, ozel: 'egilme', ozAd: 'Yaslanarak Şut', oz: 'Geriye yaslanarak atar, bloklanması çok zor', ciz: CIZ.robot },
  { id: 'granit', tur: 3, dok: { '#5fae4a': 2, '#79c95c': 2, '#4c9140': 2 }, ad: 'Granit', renk: '#a39388', hiz: 1, sut: 2, smac: 5, sav: 5, ozel: 'post', ozAd: 'Sırtla İtiş', oz: 'Sırtını dayayıp potaya kadar iter', ciz: CIZ.kaya },
  { id: 'ahto', tur: 6, ad: 'Ahto', renk: '#c8488f', hiz: 3, sut: 3, smac: 2, sav: 5, ozel: 'eller', ozAd: 'Çabuk Eller', oz: 'Bir süre topa çok hızlı uzanır', ciz: CIZ.ahtapot },
  { id: 'mumu', tur: 2, dok: { '#f3c15a': 4 }, ad: 'Mumu', olcu: .84, renk: '#dcecf5', hiz: 2, sut: 4, smac: 3, sav: 4, ozel: 'kanca', ozAd: 'Kanca Şut', oz: 'Yan dönüp topu kancayla bırakır', ciz: CIZ.tuylu },
  { id: 'roko', tur: 5, dok: { '#ffd9b0': 0, '#fff4e3': 4, '#d8402f': 4 }, ad: 'Roko', renk: '#d8402f', hiz: 4, sut: 2, smac: 5, sav: 2, ozel: 'tomahawk', ozAd: 'Tomahawk Smaç', oz: 'Topu başının arkasından indirir', ciz: CIZ.roket },
  { id: 'pirpir', tur: 2, ad: 'Pırpır', renk: '#ff8f5c', hiz: 5, sut: 3, smac: 3, sav: 2, ozel: 'avrupa', ozAd: 'Avrupa Adımı', oz: 'Bir sağa bir sola adımla turnikeye gider', ciz: CIZ.kelebek },
  { id: 'kaktor', tur: 6, dok: { '#fff3cf': 4, '#ff7fa5': 0 }, ad: 'Kaktor', renk: '#4aa05a', hiz: 3, sut: 3, smac: 3, sav: 4, ozel: 'siki', ozAd: 'Yakın Markaj', oz: 'Rakibine yapışır, geçit vermez', ciz: CIZ.kaktus },
  { id: 'halka', tur: 6, dok: { '#fff0cf': 3, '#c96aa0': 3 }, ad: 'Halkacan', renk: '#f0a35e', hiz: 3, sut: 5, smac: 2, sav: 3, ozel: 'yansut', ozAd: 'Yan Adım Şutu', oz: 'Yana kayıp boşa çıkar, şutunu atar', ciz: CIZ.gezegen },
  { id: 'pus', tur: 1, ad: 'Pus', renk: '#5a60b0', hiz: 4, sut: 3, smac: 4, sav: 3, ozel: 'topac', ozAd: 'Topaç Dönüşü', oz: 'Rakibinin etrafında dönüp geçer', ciz: CIZ.hayalet },
  { id: 'kurbik', tur: 6, dok: { '#fff3df': 4, '#ff8f3a': 4 }, ad: 'Kurbik', olcu: .86, renk: '#8cc63f', hiz: 4, sut: 3, smac: 4, sav: 3, ozel: 'ters', ozAd: 'Ters Turnike', oz: 'Potanın altından geçip öbür yandan bırakır', ciz: CIZ.kurbaga },
];
function karakterYap(ch, takim) {
  const tk = takim || RENK.gunes, R = ch.ciz(tk), ay = new Set([R.b.ayak, R.b.taban]); pisir(R.kok, c => c === tk.forma || c === tk.serit ? 1 : ay.has(c) ? 4 : (ch.dok && ch.dok[c] != null) ? ch.dok[c] : ch.tur || 0); R.faz = Math.random() * 6; if (!ch.aile && (ch.tur === 2 || ch.dok && Object.values(ch.dok).includes(2))) Insan.kurk(R, ch.id, Object.assign({ sik: TEL ? 420 : 760, boy: .062, gen: .042, kalk: .3 }, ch.kurk));
  const o = R.olcu = ch.olcu || 1; if (o !== 1) { const dis = new THREE.Group(); R.kok.scale.setScalar(o); dis.add(R.kok); R.kok = dis; R.boy *= o; } // kısa boylular
  return R;
}

/* smaçta kolun açısı: top da aynı açıyı izler. tip: 0 tek el, 1 çift el, 2 yel değirmeni, 3 kendi çevresinde tur, 4 tomahawk, 5 turnike, 6 ters turnike */
function kolAci(tip, u) { const e = (a, b) => { const q = Math.max(0, Math.min(1, (u - a) / (b - a))); return q * q * (3 - 2 * q); }; if (tip === 2) return -1.3 + .9 * e(0, .22) + 3.65 * e(.2, .9); if (tip === 4) return -2.2 - .8 * e(0, .4); if (tip === 3) return -1.7 - 1.25 * e(.1, .7); if (tip > 4) return -.9 - 1.95 * e(.1, .8); return -1.4 - 1.55 * e(0, .7); }
/* elin verilen noktaya uzanması için omuz ve dirsek açıları (iki kemikli kol) */
const kolV = new THREE.Vector3(), kolS = [0, 0, 0];
function kolCoz(R, kol, on, hedef, x0) {
  kolV.copy(hedef); kol.parent.worldToLocal(kolV); kolV.sub(kol.position); const a = Math.max(.12, on.position.length()), b = Math.max(.12, (R.b.kol || .75) - a), D = Math.max(Math.abs(a - b) + .04, Math.min((a + b) * .985, kolV.length() || .1)), c = v => Math.acos(Math.max(-1, Math.min(1, v)));
  kolV.normalize(); let x = Math.atan2(-kolV.z, -kolV.y) + c((a * a + D * D - b * b) / (2 * a * D)); while (x - x0 > Math.PI) x -= TAU; while (x - x0 < -Math.PI) x += TAU; kolS[0] = x; kolS[1] = Math.asin(kolV.x); kolS[2] = c((a * a + b * b - D * D) / (2 * a * b)) - Math.PI; return kolS;
}
/* ---------- duruşlar ---------- */
const VDUR = new Set(['servis', 'mans', 'parm', 'vur', 'blokV', 'dal']);
function poz(R, s, dt) { // s: {hiz 0-1, mod, t, top, zaman, p, il/ya: ileri ve sağa hız, du: bire bir yakınlığı, tem: temas, yn: rakip sağda +1 solda -1, es: top hangi elde}
  const hrk = s.mod === 'hrk' || s.mod === 'smac' || s.mod === 'sut' || s.mod === 'pas' || s.mod === 'cal' || VDUR.has(s.mod), k = 1 - Math.pow(hrk ? .0000006 : .00008, dt), f = s.faz, h = s.hiz, z = s.zaman + R.faz, sn = Math.sin(f), il = s.il == null ? h : s.il, ya = s.ya || 0, du = s.du || 0, tem = s.tem || 0, yn = s.yn || 0, es = s.es == null ? 1 : s.es, u = s.u || 0, yan = s.yan || 1, ai = Math.abs(il), ay = Math.abs(ya);
  let kLx = -sn * 1.05 * il, kRx = -kLx, kLz = .16, kRz = -.16, oL = -.35 - h * .85, oR = oL, bL = sn * .95 * il, bR = -bL, dL = Math.max(0, -Math.cos(f)) * 1.3 * ai + .05, dR = Math.max(0, Math.cos(f)) * 1.3 * ai + .05, bLz = 0, bRz = 0;
  let gx = il * .22, gz = (s.don || 0) * -.05, gt = -sn * .16 * il, kx = -il * .13, ky = 0, com = h * .1, hop = Math.abs(Math.cos(f)) * .07 * ai + Math.sin(z * 2.4) * .012;
  if (h < .1) { kLx = Math.sin(z * 2.4) * .05; kRx = -kLx; }
  if (ay > .08) { const a = .5 + .5 * Math.sin(f * 1.15), q = Math.min(1, ay * 1.3); bLz += (.06 + .36 * a) * q; bRz -= (.06 + .36 * a) * q; com += .16 * q; gz += -ya * .1; hop += .03 * q * (1 - a); } // yan yan kayma adımı
  const surus = (x, o, zz) => { const r = Math.max(0, Math.min(1, .5 + es * 1.2)), l = 1 - r; kRx += (x - kRx) * r; oR += (o - oR) * r; kRz += (-zz - kRz) * r; kLx += (x - kLx) * l; oL += (o - oL) * l; kLz += (zz - kLz) * l; }; // topu süren el
  const serbest = (x, o, zz, w) => { if (es > 0) { kLx += (x - kLx) * w; oL += (o - oL) * w; kLz += (zz - kLz) * w; } else { kRx += (x - kRx) * w; oR += (o - oR) * w; kRz += (-zz - kRz) * w; } }; // boştaki kol
  if (s.top && (s.mod === 'normal' || s.mod === 'hrk')) {
    surus(-.72 + s.sek * .45, -.72, .14); gx += .08; com += .1;
    if (du > 0) { com += .42 * du; gx += .16 * du; gz += yn * (.1 + .12 * tem) * du; serbest(-.75, -1.15, .75 + .25 * tem, du); ky = -yn * .4 * du; bLz += .16 * du; bRz -= .16 * du; gt += yn * .12 * du; } // topu gövdesiyle saklar, omzunu verir
  }
  if (s.mod === 'savun') { // alçak duruş: bir el topta, bir el pas yolunda
    const w = .45 + .55 * du, a = Math.sin(z * 7) * .1; com += .5 * w + (s.siki ? .12 : 0); gx = .2 + .1 * w + il * .12; kx = -.28 * w; bLz += .2 * w; bRz -= .2 * w; const ya_ = du * du, al = -.75 + ya_ * .3 + a, yu = -1.3 + ya_ * .45 - a, zl = .5 + ya_ * .5, zu = 1.05 + ya_ * .4; kLx = es > 0 ? al : yu; kRx = es > 0 ? yu : al; kLz = es > 0 ? zl : zu; kRz = es > 0 ? -zu : -zl; oL = oR = -.45 - ya_ * .25;
    if (s.siki) { kLx -= .25; kRx -= .25; kLz -= .15; kRz += .15; }
    if (tem > 0) { const q = tem; if (es > 0) { kRx += (-.5 - kRx) * q; kRz += (-.12 - kRz) * q; oR += (-2 - oR) * q; } else { kLx += (-.5 - kLx) * q; kLz += (.12 - kLz) * q; oL += (-2 - oL) * q; } gx += (il < -.12 ? -.34 : .1) * q; bL -= .22 * q; bR += .3 * q; } // göğüs göğüse: itilince geriye yaslanır, iterken öne
  }
  if (s.mod === 'perde') { com += .5; gx = .14; kLx = kRx = -.35; kLz = 1.15; kRz = -1.15; oL = oR = -.75; bLz += .3; bRz -= .3; kx = -.35; gx -= tem * .2; } // ribaunt öncesi rakibi arkasında tutar
  if (s.mod === 'hrk') {
    const a = s.hr; com += .3; kx = -.25;
    if (a === 'capraz' || a === 'sirt') { const q = u < .36 ? -1 : 1; gz = yan * q * .34; gx = .34; gt = -yan * q * .3; ky = yan * (u < .36 ? .45 : -.2); if (yan * q > 0) { bRz = -.5; bL = .1; } else { bLz = .5; bR = .1; } serbest(-.7, -1.1, .8, 1); if (a === 'sirt' && u > .25 && u < .7) { kRx = .75; kLx = .75; kLz = .05; kRz = -.05; oL = oR = -1.2; gx = .22; } }
    if (a === 'donus') { com += .14; gx = .24; gz = -yan * .2 * Math.sin(u * Math.PI); serbest(-.9, -1.7, .5, 1); bL = Math.sin(u * TAU) * .7; bR = -bL; ky = -yan * .5 * Math.cos(u * Math.PI); }
    if (a === 'geri') { if (u < .24) { gx = .42; com += .15; bR = -.6; } else { gx = -.26; bL = -.75; bR = .35; dL = .5; dR = .35; com = .1; hop += Math.sin((u - .24) / .76 * Math.PI) * .22; serbest(-1.1, -1.2, .3, 1); } }
    if (a === 'bacak') { com += .2; gx = .34; bL = -.62; bR = .55; dL = .5; dR = .4; gz = yan * .14 * Math.sin(u * TAU); serbest(-.6, -1, .7, 1); ky = Math.sin(u * 9) * .3; }
    if (a === 'dur') { if (u < .58) { gx = -.08; com = .12; kx = -.1; serbest(-1.6, -.3, .4, 1); ky = Math.sin(u * 10) * .4; bL *= .4; bR *= .4; } else { gx = .55; com = .28; } }
    if (a === 'calim') { const q = Math.sin(Math.min(1, u * 1.15) * Math.PI); kLx = -.9 - 1.5 * q; kRx = -.9 - 1.7 * q; kLz = -.1; kRz = .08; oL = -1.1; oR = -.95; gx = .12 - .22 * q; com = .5 - .42 * q; kx = -.35 * q; }
    if (a === 'avrupa') { const q = u < .5 ? 1 : -1, v = Math.sin((u % .5) * TAU); kLx = kRx = -1.15; kLz = -.25 + yan * q * .3; kRz = .25 + yan * q * .3; oL = oR = -1; gz = yan * q * .3; gx = .2; if (yan * q > 0) { bR = -.9 * v; dR = .5; bL = .7 * v; dL = .5; bRz = -.45; } else { bL = -.9 * v; dL = .5; bR = .7 * v; dR = .5; bLz = .45; } }
    if (a === 'post') { com += .3; gx = -.16 - .12 * Math.abs(Math.sin(s.t * 7)); bLz = .3; bRz = -.3; serbest(-.2, -1.5, 1.05, 1); ky = yan * .7; gz = Math.sin(s.t * 7) * .1; }
  }
  if (s.mod === 'sut') {
    if (s.kanca) { const q = Math.min(1, s.t / .34); kRx = -.15; kRz = -.3 - 2.6 * q; oR = -.12; kLx = -1.1; kLz = .55; oL = -1.2; gz = -.2; bL = -.9; dL = 1.3; bR = .05; dR = .1; ky = .9; com = 0; }
    else { const q = Math.min(1, s.t / .18); kLx = -2.45 * q; kRx = -2.7 * q; kLz = -.14; kRz = .1; oL = -.7; oR = s.birak ? -.02 : -.95 + .5 * q; if (s.birak) { kRx = -2.85; kLx = -2.3; kLz = .2; } bL = .1; bR = -.22; dL = .35; dR = .5; gx = s.egil ? -.36 : -.04; kx = s.egil ? .05 : -.25; if (s.egil) { bL = -.55; dL = .7; bR = .15; } com = s.t < .15 ? .52 : .04; if (s.t < .15) { bL = .05; bR = -.1; dL = dR = .1; gx = .16; } }
  }
  if (s.mod === 'smac') {
    const tip = s.tip || 0, a = kolAci(tip, u); com = 0; kRx = a; kRz = -.06; oR = -.12; kLx = -.9; kLz = .85; oL = -.8; bL = -1.1; dL = 1.6; bR = .4; dR = .8; gx = .14; kx = -.4;
    if (tip === 1) { kLx = a; kLz = -.1; kRz = .1; oL = oR = u > .85 ? -.1 : -.75; bR = -.7; dR = 1.5; } if (tip === 2) { gx = -.1 + .3 * u; bR = .6; dR = 1.1; } if (tip === 3) { bL = -.7; bR = .5; dL = dR = 1.2; } if (tip === 4) { oR = u > .82 ? -.1 : -1.75; gx = u > .82 ? .3 : -.24; bR = .55; dR = 1.5; bL = -.5; }
    if (tip > 4) { bR = -1.15; dR = 1.5; bL = .25; dL = .3; kLx = -1.2; kLz = .5; oL = -.9; gx = .02; if (tip === 6) { gz = .22; kx = -.6; ky = .4; } }
  }
  if (s.mod === 'asili') { kRx = kLx = -3.05; kLz = -.12; kRz = .12; oL = oR = 0; const q = Math.sin(z * 9) * .4; bL = q; bR = q; dL = dR = .4; gx = q * .3; com = 0; if (s.tip !== 1) { kLx = -.6; kLz = .7; oL = -.6; } }
  if (s.mod === 'zipla') { kLx = kRx = -2.9; kLz = .25; kRz = -.25; oL = oR = -.1; bL = .25; bR = -.2; dL = .5; dR = .6; kx = -.3; com = 0; if (s.blok) { kLx = -1.6; kLz = .5; bR = .5; dR = 1.1; } }
  if (s.mod === 'pas') { const q = s.birak ? 1 : 0; kLx = kRx = -1.2; kLz = .2; kRz = -.2; oL = oR = -.9; com = .3 - .1 * q; gx = .06 + .24 * q; bL = -.25 - .4 * q; bR = .2 + .25 * q; dL = .35; dR = .25; kx = -.1; if (s.tip === 2) { gx = -.12 + .3 * q; com = .12; } } // göğüs pası: adım alıp iter
  if (s.mod === 'cal') { com += .35; if (es > 0) { kLx = -1.45; oL = -.05; kRx = .5; } else { kRx = -1.45; oR = -.05; kLx = .5; } gx = .46; bL = -.6; bR = .5; dL = .7; gt = es > 0 ? -.35 : .35; }
  /* voleybol: kollar topu elHedef ile izler, burada bacak ve gövde kurulur */
  const vo = s.vo, yum = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  if (s.mod === 'bekle') { const a = vo ? vo.al : 0, w = Math.sin(z * (a ? 7 : 3.2)); com += .34 + .2 * a; gx = .2 + .1 * a; kx = -.26 - .08 * a; kLx = kRx = -.62 - .12 * a; kLz = .3; kRz = -.3; oL = oR = -.85; bLz += .16 + .07 * a; bRz -= .16 + .07 * a; gz += w * .035; hop += a * Math.max(0, w) * .035; } // ağırlığını bir ayaktan ötekine verir, top gelirken alçalır
  if (s.mod === 'mans') { const q = s.p && s.p.mod === 'mans' ? yum(s.t / .13) : 0; com += .74 - .48 * q; gx = .42 - .2 * q; kx = -.44; kLx = kRx = -.85; oL = oR = -.05; bLz += .2; bRz -= .2; bL -= .16; bR += .16; hop += .02 * q; } // dizden karşılar, bacakla iter
  if (s.mod === 'parm') { const q = s.p && s.p.mod === 'parm' ? yum(s.t / .12) : 0; com += .5 - .48 * q; gx = .02 - .08 * q; kx = -.5; kLx = kRx = -2.5; oL = oR = -1; bL -= .14; bR += .18; hop += .07 * q; }
  if (s.mod === 'servis') { const q = s.birak ? 1 : 0, h = vo && vo.hav; gx = q ? .32 : -.12 - .16 * yum((s.t - .2) / .25); kx = q ? -.1 : -.5; gt = q ? .3 : -.45; ky = -gt; bL = -.3; bR = .28; dR = .3; dL = .12; com = q ? .06 : .1 + .34 * Math.sin(Math.PI * Math.min(1, s.t / .42)); if (h) { com = 0; if (q) { bL = -.4; bR = -.15; dL = .5; dR = .4; } else { bL = .25; bR = .5; dL = 1; dR = 1.35; } } }
  if (s.mod === 'vur') {
    const kal = vo ? vo.kal : 1;
    if (s.birak) { gx = .42; bL = -.5; bR = -.3; dL = .55; dR = .45; kx = -.1; gt = .35; com = .04; } // gövde öne kapanır, bacaklar öne gelir
    else if (kal > .5) { gx = .3; oL = oR = -1.2; } // yaklaşma koşusu: adımlar gerçekten atılır
    else if (kal > .36) { com = .72; gx = .5; kLx = kRx = .95; kLz = .2; kRz = -.2; oL = oR = -.15; bL = -.12; bR = .14; dL = dR = .1; } // iki ayakla basar, kollar geride
    else { const q = yum((.36 - kal) / .18); gx = .3 - .72 * q; gt = -.5 * q; ky = .4 * q; bL = .25 + .3 * q; bR = .3 + .45 * q; dL = 1.2 * q; dR = 1.65 * q; kx = -.35; com = .3 * (1 - q); } // havada yay gibi gerilir
  }
  if (s.mod === 'blokV') { const q = yum((s.t - .1) / .15); com = s.t < .05 ? .5 : 0; gx = .02 + .12 * q; kx = -.22; bL = -.1 * q; bR = -.16 * q; dL = dR = .12; }
  if (s.mod === 'dal') { const q = yum((s.t - .5) / .3); com = .78 * q; gx = -.12 + .55 * q; kx = -.7 + .3 * q; bL = .12 - .35 * q; bR = -.05 + .2 * q; dL = .5; dR = .25; hop = 0; }
  if (vo && vo.inis > .01 && s.mod !== 'dal' && s.mod !== 'vur') { com += .62 * vo.inis; gx += .16 * vo.inis; } // yere inince dizler yumuşatır
  if (s.mod === 'sendele') { const q = Math.sin(z * 9); kLx = -.5 + q * .5; kRx = -.5 - q * .5; kLz = 1.25; kRz = -1.25; oL = oR = -.3; gx = -.34; gz = q * .16; kx = .15; bL = -.75; dL = .45; bR = .5; dR = .75; com = .34; bLz = .15; bRz = -.3; }
  if (s.mod === 'sevin') { const q = Math.abs(Math.sin(z * 6)); kLx = kRx = -2.7; kLz = .35 + q * .3; kRz = -kLz; oL = oR = -.3; hop = q * .28; bL = -q * .5; bR = q * .4; dL = q * .8; dR = q * .5; kx = -.2; com = 0; }
  if (s.mod === 'uzgun') { kLx = kRx = -.1; oL = oR = -.1; gx = .24; kx = .24; }
  if (s.mod === 'poz') { kLz = .75; oL = -1.6; kLx = .1; kRx = -1.25 + Math.sin(z * 3) * .04; oR = -.6; kRz = -.1; gz = .03; bL = -.05; bR = .06; }
  if (s.p && dt) {
    const p = s.p, ser = s.mod === 'normal' || s.mod === 'savun' || s.mod === 'bekle' || s.mod === 'perde', e = il - (R.ilS || 0); R.ilS = (R.ilS || 0) + e * (1 - Math.exp(-5 * dt)); if (s.mod === 'normal') gx += Math.max(-.3, Math.min(.3, e * .42)); // kalkarken öne, dururken geriye yatar
    if (p.y > .02) R.tp = Math.max(R.tp || 0, p.y); else { if (R.tp > .15) { R.iG = Math.min(1, .4 + R.tp * .6); R.iT = .32; } R.tp = 0; } if (R.iT > 0) { R.iT -= dt; if (ser && !vo) { const a = Math.max(0, R.iT / .32) * R.iG; com += .55 * a; gx += .14 * a; } } // yere inince dizleri yumuşar
    if (ser && !s.top && M && M.top && M.top.mod !== 'bekle') { const T = M.top, X = T.x - p.x, Z = T.z - p.z, a = Math.sin(p.yon), b = Math.cos(p.yon), d = Math.hypot(X, Z), w = Math.min(1, d) * .85, by = Math.max(-.95, Math.min(.95, Math.atan2(X * b - Z * a, X * a + Z * b))), bx = Math.max(-.6, Math.min(.35, -Math.atan2(T.y - p.y - p.boy * .82, Math.max(.8, d)))); ky += (by - ky) * w; kx += (bx - gx * .7 - kx) * w; } // başıyla topu izler
  }
  if (s.bak) ky = yan * 1.1;
  com = Math.min(.8, com); bL -= com * .72; bR -= com * .72; dL += com * 1.38; dR += com * 1.38; const gy = hop - R.b.bacak * (1 - (Math.cos(com * .72) + Math.cos(com * .66)) / 2) - R.b.bacak * .5 * (1 - Math.cos(Math.max(Math.abs(bLz), Math.abs(bRz))));
  let wL = 0, wR = 0; if (s.iL && s.iL.w > .01) { wL = s.iL.w; const c = kolCoz(R, R.kolL, R.onL, s.iL.v, kLx); kLx += (c[0] - kLx) * wL; kLz += (c[1] - kLz) * wL; oL += (c[2] - oL) * wL; } if (s.iR && s.iR.w > .01) { wR = s.iR.w; const c = kolCoz(R, R.kolR, R.onR, s.iR.v, kRx); kRx += (c[0] - kRx) * wR; kRz += (c[1] - kRz) * wR; oR += (c[2] - oR) * wR; }
  const hz = 1 - Math.pow(1e-11, dt), kSol = k + (hz - k) * wL, kSag = k + (hz - k) * wR, y = (e, a, v, q = k) => { e.rotation[a] += (v - e.rotation[a]) * q; }, kol = (e, v, q) => { if (v - e.rotation.x < -3.8) e.rotation.x -= TAU; else if (v - e.rotation.x > 3.8) e.rotation.x += TAU; y(e, 'x', v, q); };
  kol(R.kolL, kLx, kSol); kol(R.kolR, kRx, kSag); y(R.kolL, 'z', kLz, kSol); y(R.kolR, 'z', kRz, kSag); y(R.onL, 'x', oL, kSol); y(R.onR, 'x', oR, kSag);
  y(R.bacakL, 'x', bL); y(R.bacakR, 'x', bR); y(R.bacakL, 'z', bLz); y(R.bacakR, 'z', bRz); y(R.dizL, 'x', dL); y(R.dizR, 'x', dR); y(R.govde, 'x', gx); y(R.govde, 'z', gz); y(R.govde, 'y', gt); y(R.kafa, 'x', kx); y(R.kafa, 'y', ky - gt * .8);
  R.cy = (R.cy || 0) + (gy - (R.cy || 0)) * k; R.govde.position.y = R.bacakL.position.y = R.bacakR.position.y = R.b.bacak + R.cy; const g = z % 3.6, kp = R.gozler.userData.kap, sv = s.mod === 'sevin', uz = s.mod === 'uzgun' || s.mod === 'sendele', gay = VDUR.has(s.mod) || s.mod === 'savun' || s.mod === 'sut' || s.mod === 'smac' || s.mod === 'zipla';
  if (kp) { const c = g < .13 ? 1.3 : sv ? -1.15 : uz ? -.12 : gay ? -.32 : -.58, e = uz ? -.32 : gay ? .26 : 0, q = 1 - Math.pow(1e-9, dt); for (const m of kp) { m.rotation.x += (c - m.rotation.x) * (g < .13 ? Math.max(q, .6) : q); m.rotation.z += (m.userData.s * e - m.rotation.z) * q; } } else R.gozler.scale.y = g < .13 ? .1 : 1; // göz kapakları: neşeli, kararlı, üzgün
  if (R.kafa.userData.agiz) R.kafa.userData.agiz.visible = sv || s.mod === 'smac' || s.mod === 'asili' || s.mod === 'vur' && !!s.birak;
  if (R.tick) R.tick(z, s.p);
}
