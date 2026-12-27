'use strict';
// 3D-Darstellung mit three.js. Alle Modelle entstehen hier aus Grundformen.
const cv = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 200);
const hemi = new THREE.HemisphereLight('#cfe3ff', '#4a3020', .6); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffe2b8', .9);
sun.position.set(6, 12, 4); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 }); sun.shadow.bias = -.002;
scene.add(sun);

// Geometrien und Materialien werden wiederverwendet, damit nichts Speicher ansammelt.
const cache = {};
const memo = (k, f) => cache[k] || (cache[k] = f());
const mat = (color, glow) => memo('m' + color + (glow || ''), () => new THREE.MeshLambertMaterial({ color, emissive: glow ? color : '#000000', emissiveIntensity: glow || 0 }));
function mesh(parent, geo, color, x, y, z, glow) {
  const m = new THREE.Mesh(geo, mat(color, glow)); m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true; parent.add(m); return m;
}
const box = (p, c, w, h, d, x = 0, y = 0, z = 0, glow) => mesh(p, memo(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d)), c, x, y, z, glow);
const cyl = (p, c, r1, r2, h, x = 0, y = 0, z = 0, glow, n = 10) => mesh(p, memo(`c${r1},${r2},${h},${n}`, () => new THREE.CylinderGeometry(r1, r2, h, n)), c, x, y, z, glow);
const ball = (p, c, r, x = 0, y = 0, z = 0, glow) => mesh(p, memo('s' + r, () => new THREE.IcosahedronGeometry(r, 1)), c, x, y, z, glow);
const rock = (p, c, r, x, y, z, glow) => mesh(p, memo('r' + r, () => new THREE.DodecahedronGeometry(r, 0)), c, x, y, z, glow);
const group = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
const ring = (p, c, r, tube, y, glow) => { const m = mesh(p, memo(`t${r},${tube}`, () => new THREE.TorusGeometry(r, tube, 6, 28)), c, 0, y, 0, glow); m.rotation.x = Math.PI / 2; return m; };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// Jedes Bauteil steht auf einem 1×1-Feld, Boden bei y = 0. Rückgabe: Animation.
const MODEL = {
  beet(g, o) { cyl(g, '#8d6340', .42, .36, .2, 0, .1, 0, 0, 18); ring(g, '#6d4a2e', .41, .035, .2); cyl(g, o.wet ? '#2b1a10' : '#6b4a2e', .36, .38, .06, 0, .2, 0, 0, 18); },
  pilz(g, o) { const l = cyl(g, '#6a4a34', .24, .28, .9, 0, .15, 0, 0, 12); l.rotation.z = Math.PI / 2; l.scale.z = 1.5; for (const x of [-.45, .45]) cyl(g, '#c09a6a', .2, .2, .02, x, .15, 0, 0, 12).rotation.z = Math.PI / 2; cyl(g, o.wet ? '#22150e' : '#4a3424', .3, .33, .08, 0, .29, 0, 0, 16).scale.x = 1.2; },
  hydro(g, o) { cyl(g, '#b4713f', .43, .32, .26, 0, .13, 0, 0, 20); ring(g, '#d8945a', .42, .03, .26); const w = cyl(g, o.wet ? '#4fb3e0' : '#2e6480', .38, .38, .02, 0, .27, 0, .35, 20); return t => { w.position.y = .265 + Math.sin(t * 2) * .012; }; },
  schacht(g, o) { cyl(g, '#a97c46', .34, .34, .08, 0, .04); const s = cyl(g, '#d8f6ff', .2, .2, 1.4, 0, .7, 0, o.lit ? .9 : .15); s.material = memo('beam' + o.lit, () => new THREE.MeshLambertMaterial({ color: '#dff8ff', emissive: '#bfeaff', emissiveIntensity: o.lit ? .9 : .1, transparent: true, opacity: .55 })); s.castShadow = false; cyl(g, '#a97c46', .28, .28, .06, 0, 1.4); },
  lampe(g, o) { cyl(g, '#2b2520', .03, .03, .9, 0, .45); cyl(g, '#3f6b62', .08, .24, .18, 0, .95); ball(g, o.lit ? '#ffe7a0' : '#5b5546', .12, 0, .83, 0, o.lit ? 1 : 0); },
  brunnen(g) { cyl(g, '#8a847c', .38, .42, .34, 0, .17, 0, 0, 12); cyl(g, '#3f8fbf', .3, .3, .02, 0, .35, 0, .4, 12); for (const x of [-.34, .34]) box(g, '#8d6340', .08, .8, .08, x, .6); cyl(g, '#a9523a', .02, .55, .3, 0, 1.12, 0, 0, 4).rotation.y = Math.PI / 4; const b = box(g, '#9a7750', .14, .14, .14, 0, .6); return t => { b.position.y = .6 + Math.sin(t * 1.5) * .12; }; },
  ofen(g) { box(g, '#9a5b3b', .74, .55, .66, 0, .28); cyl(g, '#7a452d', .12, .12, .6, .18, .8, -.15); box(g, '#1b0d08', .36, .3, .04, 0, .24, .33); const f = [-.1, 0, .1].map((x, i) => cyl(g, i == 1 ? '#ffd35a' : '#f3702b', 0, .07, .22, x, .2, .35, 1, 5)); return t => f.forEach((m, i) => { m.scale.y = 1 + Math.sin(t * 8 + i * 2) * .35; }); },
  kompost(g) { box(g, '#6d5234', .7, .34, .7, 0, .17); for (let i = 0; i < 9; i++) rock(g, ['#5c6b2f', '#8aa441', '#b98d3c'][i % 3], .11, (i % 3 - 1) * .2, .37, ((i / 3 | 0) - 1) * .2); const f = [0, 1].map(() => ball(g, '#f4f0c0', .02, 0, .6, 0, 1)); return t => f.forEach((m, i) => m.position.set(Math.sin(t * 3 + i * 3) * .25, .65 + Math.sin(t * 4 + i) * .1, Math.cos(t * 2.5 + i * 2) * .25)); },
  kueche(g) { for (const a of [0, 2.1, 4.2]) cyl(g, '#555555', .03, .03, .5, Math.cos(a) * .28, .22, Math.sin(a) * .28); cyl(g, '#3b3b46', .28, .2, .28, 0, .48); cyl(g, '#c9863a', .24, .24, .02, 0, .62); rock(g, '#f3862b', .12, 0, .08, 0, 1); const s = [0, 1, 2].map(() => ball(g, '#eeeade', .07)); return t => s.forEach((m, i) => { const p = (t * .5 + i / 3) % 1; m.position.set(Math.sin(p * 8 + i) * .08, .7 + p * .6, 0); m.scale.setScalar(1.2 - p); }); },
  bett(g) { box(g, '#8d6340', .56, .16, .94, 0, .14); box(g, '#d9d0bd', .52, .1, .88, 0, .26); box(g, '#4f7a8a', .54, .08, .54, 0, .33, .17); box(g, '#f4eee0', .36, .1, .18, 0, .35, -.28); box(g, '#8d6340', .6, .42, .08, 0, .26, -.45); },
  kurbel(g) { box(g, '#596066', .6, .4, .4, 0, .2); const w = group(g, 0, .55, .12); for (let i = 0; i < 8; i++) box(w, '#b98d3c', .1, .1, .08, Math.cos(i * .785) * .24, Math.sin(i * .785) * .24); cyl(w, '#d9a94e', .2, .2, .08).rotation.x = Math.PI / 2; box(w, '#c65a3a', .06, .24, .06, 0, .1, .07); return t => { w.rotation.z = -t * .7; }; },
  akku(g) { box(g, '#35443a', .5, .62, .34, 0, .31); for (const x of [-.13, .13]) box(g, '#c9c2b0', .1, .08, .1, x, .66); for (let i = 0; i < 4; i++) box(g, '#9fe06a', .34, .07, .02, 0, .13 + i * .12, .18, .8); },
  tonne(g) { cyl(g, '#35708a', .3, .26, .6, 0, .3); for (const y of [.14, .46]) cyl(g, '#22485a', .31, .31, .06, 0, y); cyl(g, '#9fd4e8', .26, .26, .02, 0, .61, 0, .3); },
  wind(g) { cyl(g, '#9b948a', .04, .1, 1.5, 0, .75); const r = group(g, 0, 1.5, .1); ball(r, '#c65a3a', .08); for (let i = 0; i < 3; i++) { const a = group(r); a.rotation.z = i * 2.094; box(a, '#efe6d0', .12, .6, .03, 0, .34); } return t => { r.rotation.z = -t * 2.5; }; },
  teppich(g) { box(g, '#a9463a', .9, .03, .7, 0, .015); box(g, '#e9b95a', .7, .035, .5, 0, .02); box(g, '#a9463a', .56, .04, .36, 0, .022); },
  bild(g) { for (const x of [-.2, .2]) box(g, '#6d4a2e', .05, .6, .05, x, .3); box(g, '#b98d3c', .64, .46, .06, 0, .6); box(g, '#f0b56a', .54, .36, .02, 0, .6, .04); box(g, '#4e6b46', .54, .14, .02, 0, .49, .05); ball(g, '#fff0c0', .06, .14, .68, .05, .8); },
  blume(g) { cyl(g, '#b4623f', .2, .14, .28, 0, .14); const l = [0, 1, 2, 3, 4].map(i => ball(g, i % 2 ? '#8fc05a' : '#6fa847', .13, Math.cos(i * 1.26) * .14, .42 + (i % 3) * .08, Math.sin(i * 1.26) * .14)); return t => l.forEach((m, i) => { m.position.y = .42 + (i % 3) * .08 + Math.sin(t * 1.3 + i) * .015; }); },
  radio(g) { box(g, '#8a4b33', .62, .34, .26, 0, .17); cyl(g, '#2c201a', .11, .11, .03, -.14, .18, .14).rotation.x = Math.PI / 2; box(g, '#ffe7a0', .2, .09, .02, .14, .24, .14, .8); const a = cyl(g, '#bbbbbb', .012, .012, .5, .26, .56); a.rotation.z = -.4; const s = ball(g, '#ffe7a0', .04, .36, .8, 0, 1); return t => { s.scale.setScalar(.5 + (t % 1.4)); }; },
  schild(g, o) { box(g, '#6d4a2e', .08, .5, .08, 0, .25); const tex = memo('t' + (o.text || ''), () => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#a87b4c'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#2b1a10'; x.font = 'bold 34px Nunito, sans-serif'; x.textAlign = 'center'; const s = o.text || '…'; x.fillText(s.slice(0, 12), 128, 55); x.fillText(s.slice(12, 24), 128, 98); return new THREE.CanvasTexture(c); }); const b = box(g, '#a87b4c', .72, .36, .08, 0, .62); b.material = memo('tm' + (o.text || ''), () => new THREE.MeshLambertMaterial({ map: tex })); },
  rohr(g) { box(g, '#b98d3c', .2, .2, .2, 0, .12); },
  handel(g) { box(g, '#8d6340', .84, .36, .5, 0, .18, .1); for (const x of [-.4, .4]) box(g, '#6d4a2e', .06, 1, .06, x, .5, -.2); for (let i = 0; i < 6; i++) box(g, i % 2 ? '#e6dcc6' : '#c65a3a', .15, .06, .6, -.375 + i * .15, 1.02, -.02).rotation.x = .25; const c = cyl(g, '#ffd35a', .1, .1, .03, 0, .5, .1, .4); return t => { c.rotation.set(Math.PI / 2, 0, t * 2); }; },
  drohne(g) { box(g, '#596066', .4, .06, .4, 0, .03); const d = group(g); ball(d, '#d9c8a0', .17); ball(d, '#8fe0ff', .06, 0, 0, .15, .9); const r = [-.26, .26].map(x => { box(d, '#666666', .18, .03, .03, x * .7, .05); return box(d, '#eeeeee', .3, .01, .05, x, .12); }); return t => { d.position.set(Math.sin(t * .9) * .15, .8 + Math.sin(t * 2.5) * .08, Math.cos(t * .7) * .15); r.forEach(m => { m.rotation.y = t * 30; }); }; },
  kristall(g) { cyl(g, '#4a3a2c', .2, .24, .1, 0, .05); const c = mesh(g, memo('oct', () => new THREE.OctahedronGeometry(.25)), '#a890ff', 0, .6, 0, .8); c.scale.y = 1.5; return t => { c.rotation.y = t; c.position.y = .6 + Math.sin(t * 2) * .05; }; },
  bohrer(g) { for (const x of [-.34, .34]) box(g, '#596066', .08, .8, .08, x, .4); box(g, '#d0932f', .84, .22, .34, 0, .86); const b = group(g); cyl(b, '#a4aab0', .16, 0, .5, 0, .38, 0, 0, 6); cyl(b, '#596066', .06, .06, .3, 0, .7); return t => { b.rotation.y = t * 9; b.position.y = Math.sin(t * 3) * .08; }; },
  geo(g) { box(g, '#4d5760', .82, .5, .82, 0, .25); const c = ball(g, '#ff7a2a', .2, 0, .55, 0, 1); for (const x of [-.28, .28]) cyl(g, '#b98d3c', .08, .08, .5, x, .75, -.25); return t => c.scale.setScalar(1 + Math.sin(t * 4) * .12); },
};

function plant(g, p, f, seed, wilt, boxed) {
  const col = `hsl(${p.hue}, 70%, 62%)`, base = boxed ? .28 : .23, parts = [];
  for (let i = 0; i < 4; i++) {
    const s = group(g, (i % 2 - .5) * .36 + (hash(seed + i) - .5) * .08, base, ((i / 2 | 0) - .5) * .36);
    const h = .08 + (.25 + hash(seed + i * 3) * .2) * f;
    if (p.pilz) {
      cyl(s, '#e6dcc6', .025 + .02 * f, .04, h, 0, h / 2);
      const cap = mesh(s, memo('cap', () => new THREE.SphereGeometry(1, 10, 6, 0, 7, 0, Math.PI / 2)), new THREE.Color(col).getStyle(), 0, h, 0, p.trait === 'leucht' ? .8 : .15);
      cap.scale.setScalar(.05 + .1 * f);
    } else {
      cyl(s, wilt ? '#b08a42' : '#5f8f3e', .016, .024, h, 0, h / 2);
      for (const d of [-1, 1]) { const l = ball(s, wilt ? '#b08a42' : '#79b04c', .07, d * .06 * (.4 + f), h * .5, 0); l.scale.set(.4 + f, .25, .5 + f / 2); }
      ball(s, f >= .6 ? new THREE.Color(col).getStyle() : '#a9d66b', .09, 0, h, 0, p.trait === 'leucht' ? .8 : .1).scale.setScalar(.35 + .75 * f);
    }
    if (wilt) s.rotation.z = .5;
    parts.push(s);
  }
  if (p.trait) for (let i = 0; i < 3; i++) parts.push(ball(g, { gold: '#ffd35a', leucht: '#8fffd0', riese: '#ff8fd0' }[p.trait], .025, 0, .7, 0, 1));
  return t => parts.forEach((s, i) => { if (i < 4) s.rotation.x = Math.sin(t * 1.4 + seed + i) * .06; else s.position.set(Math.cos(t + i * 2.1) * .35, .55 + Math.sin(t * 2 + i) * .12, Math.sin(t + i * 2.1) * .35); });
}

const icons = {};
let iconRenderer;
function icon(k) {
  if (!icons[k]) {
    iconRenderer = iconRenderer || new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    iconRenderer.setSize(128, 128);
    const s = new THREE.Scene(), g = group(s); MODEL[k](g, { lit: true, wet: true })?.(.6);
    s.add(new THREE.HemisphereLight('#ffffff', '#6a4a30', 1.1)); const d = new THREE.DirectionalLight('#fff0d0', .6); d.position.set(2, 4, 3); s.add(d);
    const b = new THREE.Box3().setFromObject(g), c = b.getCenter(new THREE.Vector3()), r = b.getSize(new THREE.Vector3()).length() / 2 * .85;
    const cam = new THREE.OrthographicCamera(-r, r, r, -r, .1, 30); cam.position.copy(c).add(new THREE.Vector3(3, 2.4, 4)); cam.lookAt(c);
    iconRenderer.render(s, cam); icons[k] = iconRenderer.domElement.toDataURL();
  }
  return `<img src="${icons[k]}" alt="">`;
}

// ---------- Welt aufbauen ----------
const world = new THREE.Group(); scene.add(world);
let view = 0, anims = [], selMesh, lamps = [];
const pos = i => [i % W - (W - 1) / 2, (i % A / W | 0) - (D - 1) / 2];
function setView(l) {
  view = Math.max(0, Math.min(H - 1, l)); sel = -1; hero.path = []; $('sheet').hidden = true; draw();
}
const EARTH = { erde: '#7a5438', lehm: '#a8683e', stein: '#86827c', schrott: '#75564a', wurzel: '#66622f', wasser: '#3b6f94', relikt: '#7a5438', kupfer: '#6a4c3a', kristall: '#4c4570', kern: '#5e2c24' };
const noise = (x, z) => { const xi = Math.floor(x), zi = Math.floor(z), f = v => v * v * (3 - 2 * v), u = f(x - xi), v = f(z - zi), h = (a, b) => hash(a * 57 + b * 131); return (h(xi, zi) * (1 - u) + h(xi + 1, zi) * u) * (1 - v) + (h(xi, zi + 1) * (1 - u) + h(xi + 1, zi + 1) * u) * v; };
const step = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
const groundMat = new THREE.MeshLambertMaterial({ vertexColors: true });
let terra;
function terrain() {
  const s = season(), R = 12, M = 2.6, nx = (W + M * 2) * R, nz = (D + M * 2) * R;
  const geo = new THREE.PlaneGeometry(W + M * 2, D + M * 2, nx, nz); geo.rotateX(-Math.PI / 2);
  // Werte je Feld; außerhalb des Bunkers ist gewachsener Boden
  const outside = new THREE.Color(view ? '#2a1a10' : ['#6c7c40', '#a2854a', '#7c5f3c', '#bcc6d4'][s]);
  const cells = new Map();
  const cell = (x, z) => {
    const k = x * 100 + z; if (cells.has(k)) return cells.get(k);
    let v = { h: view ? 1 : 0, c: outside };
    if (x >= 0 && z >= 0 && x < W && z < D) {
      const i = view * A + z * W + x, c = S.g[i];
      if (c.open) v = { h: 0, c: new THREE.Color(view ? `hsl(${S.tint}, 34%, ${[17, 22, 31, 38][light(i)]}%)` : outside) };
      else { const seen = reachable(i); v = { h: c.k === 'wasser' && seen ? .25 : 1, c: new THREE.Color(seen ? EARTH[c.k] : '#2e1e14') }; }
    }
    cells.set(k, v); return v;
  };
  const p = geo.attributes.position, colors = [], col = new THREE.Color();
  for (let n = 0; n < p.count; n++) {
    const x = p.getX(n), z = p.getZ(n);
    // leicht verzerren, damit keine geraden Kanten entstehen
    const gx = x + (W - 1) / 2 + (noise(x * 2.1, z * 2.1) - .5) * .42, gz = z + (D - 1) / 2 + (noise(x * 2.1 + 9, z * 2.1 + 9) - .5) * .42;
    const x0 = Math.floor(gx), z0 = Math.floor(gz), u = step(.15, .85, gx - x0), v = step(.15, .85, gz - z0);
    const q = [[cell(x0, z0), (1 - u) * (1 - v)], [cell(x0 + 1, z0), u * (1 - v)], [cell(x0, z0 + 1), (1 - u) * v], [cell(x0 + 1, z0 + 1), u * v]];
    let h = 0; col.setRGB(0, 0, 0);
    for (const [c, w] of q) { h += c.h * w; col.r += c.c.r * w; col.g += c.c.g * w; col.b += c.c.b * w; }
    const wall = step(.22, .72, h), grain = noise(x * 6, z * 6);
    // Rand: läuft rund ins Dunkle aus
    const edge = Math.hypot(Math.max(0, Math.abs(x) - W / 2 + 1.2), Math.max(0, Math.abs(z) - D / 2 + 1.2)) - 1.5;
    const fade = view ? step(0, 1.6, edge + (noise(x, z) - .5) * .8) : 0;
    p.setY(n, wall * (.5 + noise(x * 1.7, z * 1.7) * .32) + grain * .035 - .02 - fade * 2.2);
    col.multiplyScalar((.82 + grain * .3) * (1 - fade * .85) * (1 + wall * .12));
    colors.push(col.r, col.g, col.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); geo.computeVertexNormals();
  terra?.dispose(); terra = geo;
  const m = new THREE.Mesh(geo, groundMat); m.receiveShadow = m.castShadow = true; world.add(m);
}
// Was aus dem Boden ragt, verrät das Material
function ore(g, c, i) {
  const at = k => [(hash(i * 7 + k) - .5) * .55, (hash(i * 13 + k) - .5) * .55];
  const lumps = (n, color, r, y, glow) => { for (let k = 0; k < n; k++) { const [x, z] = at(k), m = ball(g, color, r * (.6 + hash(k + i) * .7), x, y + hash(i + k * 5) * .1, z, glow); m.scale.y = .7; m.rotation.y = hash(k) * 6; } };
  if (c.k === 'erde') lumps(2, '#8d6444', .07, .66);
  if (c.k === 'lehm') lumps(3, '#c07a48', .13, .63);
  if (c.k === 'stein') lumps(4, '#9d9891', .22, .66);
  if (c.k === 'schrott') { lumps(2, '#8f959c', .1, .7); const a = cyl(g, '#c0713c', .06, .06, .6, 0, .78, 0); a.rotation.set(0, hash(i) * 3, 1.2); ring(g, '#a4aab0', .14, .045, .74).position.x = .15; }
  if (c.k === 'wurzel') for (let k = 0; k < 3; k++) { const a = ring(g, '#b09a5c', .3, .035, .6 + k * .05); a.rotation.set(1.1 + k * .4, hash(i + k) * 3, 0); }
  if (c.k === 'wasser') { const w = cyl(g, '#4fc0e8', .38, .38, .03, 0, .2, 0, .45, 24); ring(g, '#8a847c', .4, .07, .2); anims.push(t => w.scale.set(1 + Math.sin(t * 2 + i) * .04, 1, 1 + Math.cos(t * 2 + i) * .04)); }
  if (c.k === 'relikt') { cyl(g, '#a87b4c', .17, .17, .44, 0, .82, 0, 0, 14).rotation.z = Math.PI / 2; ring(g, '#ffd35a', .19, .025, .82, .7).rotation.set(0, Math.PI / 2, 0); }
  if (c.k === 'kupfer') lumps(5, '#e08a4a', .13, .68, .25);
  if (c.k === 'kristall') for (let k = 0; k < 5; k++) { const [x, z] = at(k), a = cyl(g, '#b3a4ff', 0, .09, .5, x, .82, z, .6, 6); a.rotation.set((hash(k + i) - .5) * .9, 0, (hash(i * 3 + k) - .5) * .9); }
  if (c.k === 'kern') lumps(3, '#ff5a22', .18, .66, .9);
}
function surfaceDeco() {
  const s = season();
  const disc = cyl(world, ['#6c7c40', '#a2854a', '#7c5f3c', '#bcc6d4'][s], 17, 15, 1.4, 0, -.75, 0, 0, 40); disc.castShadow = false;
  const stone = s === 3 ? '#8d93a3' : '#665e70';
  for (let i = 0; i < 46; i++) {
    const a = i / 46 * Math.PI * 2 + hash(i), r = 6.6 + hash(i + 1) * 4, x = Math.cos(a) * r, z = Math.sin(a) * r, g = group(world, x, 0, z), kind = hash(i + 9);
    if (kind < .3) { const h = 1 + hash(i + 3) * 2.2; cyl(g, stone, .34, .52, h, 0, h / 2, 0, 0, 7); cyl(g, stone, 0, .34, .5, .1, h + .2, 0, 0, 5).rotation.z = .3; g.rotation.z = (hash(i + 2) - .5) * .25; if (hash(i + 4) > .5) ball(g, '#ffd98a', .08, .32, h * .6, .2, 1); }
    else if (kind < .6) { cyl(g, '#3a2a20', .05, .14, 1.2, 0, .6); cyl(g, '#3a2a20', .02, .06, .7, .2, 1.1).rotation.z = -.9; cyl(g, '#3a2a20', .02, .05, .6, -.15, .9).rotation.z = 1; }
    else { const m = ball(g, stone, .2 + hash(i + 5) * .5, 0, .05, 0); m.scale.y = .6; m.rotation.y = i; }
  }
}
function draw() {
  world.clear(); anims = []; lamps.forEach(l => scene.remove(l)); lamps = [];
  const water = piped(), s = season();
  terrain();
  if (view === 0) surfaceDeco();
  for (let i = view * A; i < (view + 1) * A; i++) {
    const c = S.g[i], [x, z] = pos(i), g = group(world, x, 0, z), seen = c.open || reachable(i);
    if (!c.open) { if (seen) ore(g, c, i); continue; }
    if (view < H - 1 && S.g[i + A].open) { cyl(g, '#120c08', .24, .24, .02, .2, .02, .2, 0, 20); ring(g, '#a87b4c', .25, .03, .03).position.set(.2, .03, .2); for (let k = 0; k < 3; k++) box(g, '#a87b4c', .3, .025, .04, .2, .03, .06 + k * .14); }
    const lit = c.b === 'lampe' ? S.strom > 0 : light(i) === 3;
    if (c.b === 'rohr') {
      const wet = water.has(i), color = wet ? '#4fa8d8' : '#8a7a68';
      MODEL.rohr(g);
      for (const n of nb(i)) if (['rohr', 'brunnen'].includes(S.g[n].b) && (n / A | 0) === view) { const dx = pos(n)[0] - x, dz = pos(n)[1] - z; box(g, color, dx ? .5 : .12, .12, dz ? .5 : .12, dx / 4, .12, dz / 4); }
      if (wet) { const d = ball(g, '#bfeaff', .06, 0, .24, 0, 1); anims.push(t => d.scale.setScalar(.6 + Math.sin(t * 5 + i) * .4)); }
    } else if (c.b) { const a = MODEL[c.b](g, { wet: c.wet, text: c.text, lit }); if (a) anims.push(a); }
    if (c.p) {
      const p = S.sorten[c.p.s], f = Math.min(1, c.p.g / p.t);
      anims.push(plant(g, p, f, i, c.p.w > 1, c.b !== 'beet'));
      if (f >= 1) { const m = mesh(g, memo('dia', () => new THREE.OctahedronGeometry(.11)), '#fff27a', 0, 1.05, 0, 1); anims.push(t => { m.rotation.y = t * 2; m.position.y = 1.05 + Math.sin(t * 3 + i) * .08; }); }
      else if (problems(i).length) { const m = group(g, 0, 1, 0); box(m, '#ff5a45', .07, .2, .07, 0, .1, 0, 1); box(m, '#ff5a45', .07, .07, .07, 0, -.08, 0, 1); anims.push(t => { m.position.y = 1 + Math.sin(t * 3) * .05; }); }
    }
    const col = c.b === 'lampe' && S.strom > 0 ? ['#ffc466', .9] : c.b === 'ofen' ? ['#ff7a30', 1] : c.b === 'kristall' ? ['#a890ff', .9] : c.b === 'schacht' && lit ? ['#cfefff', .7] : c.b === 'geo' ? ['#ff8a40', .7] : c.p && S.sorten[c.p.s].trait === 'leucht' ? ['#8fffd0', .6] : null;
    if (col && lamps.length < 8) { const l = new THREE.PointLight(col[0], col[1] * 1.3, 4.5, 1.6); l.position.set(x, .9, z); scene.add(l); lamps.push(l); }
  }
  // Unter Tage ist es dämmrig, oben bestimmt die Jahreszeit das Licht
  hemi.intensity = view ? .42 : .62; sun.intensity = view ? .5 : [.7, .8, .65, .5][s];
  sun.color.set(view ? '#ffd9a8' : ['#fff0d0', '#ffd9a0', '#ffb27a', '#dbe8ff'][s]);
  document.body.dataset.sky = view ? 'tief' : s;
  selMesh = group(world);
  ring(selMesh, '#d8ff8a', .46, .035, 0, 1);
  $('lvl').innerHTML = view ? `Ebene<b>${view}</b>` : 'Ober-<b>fläche</b>';
  $('up').disabled = view === 0; $('down').disabled = view === H - 1;
}

// ---------- Figur ----------
const hero = { x: -.5, z: -.5, path: [], cell: -1, g: new THREE.Group() };
scene.add(hero.g);
const legs = [-.07, .07].map(x => box(hero.g, '#2c3440', .1, .22, .12, x, .11));
box(hero.g, '#d0732f', .3, .3, .22, 0, .37); box(hero.g, '#7a5332', .2, .22, .1, 0, .38, -.16);
ball(hero.g, '#f0c49a', .14, 0, .65); cyl(hero.g, '#4e6b46', .1, .155, .1, 0, .75); box(hero.g, '#bfe8f0', .2, .06, .04, 0, .66, .13, .5);
function walk(to) {
  if ((to / A | 0) !== view) return;
  if ((hero.cell / A | 0) !== view || !S.g[hero.cell]?.open) { // Figur auf diese Ebene setzen
    const start = [to, ...nb(to), ...S.g.keys()].find(i => (i / A | 0) === view && S.g[i]?.open);
    if (start === undefined) return;
    hero.cell = start; [hero.x, hero.z] = pos(start);
  }
  const prev = { [hero.cell]: -1 }, q = [hero.cell];
  while (q.length) {
    let i = q.shift();
    if (i === to || (!S.g[to].open && nb(to).includes(i))) { const p = []; for (; i !== hero.cell; i = prev[i]) p.unshift(i); hero.path = p; return; }
    for (const n of nb(i)) if ((n / A | 0) === view && S.g[n].open && !(n in prev)) { prev[n] = i; q.push(n); }
  }
}
function moveHero(t, dt) {
  const next = hero.path[0];
  if (next !== undefined) {
    const [tx, tz] = pos(next), dx = tx - hero.x, dz = tz - hero.z, d = Math.hypot(dx, dz), step = 3 * dt;
    if (d) hero.g.rotation.y = Math.atan2(dx, dz);
    if (d <= step) { hero.x = tx; hero.z = tz; hero.cell = next; hero.path.shift(); } else { hero.x += dx / d * step; hero.z += dz / d * step; }
  }
  const moving = hero.path.length;
  legs.forEach((l, i) => { l.position.z = moving ? Math.sin(t * 13 + i * Math.PI) * .09 : 0; });
  hero.g.visible = (hero.cell / A | 0) === view;
  hero.g.position.set(hero.x + (S.g[hero.cell]?.b ? .3 : 0), Math.abs(Math.sin(t * (moving ? 13 : 2))) * (moving ? .05 : .01), hero.z + (S.g[hero.cell]?.b ? .3 : 0));
}

// ---------- Asche und Schnee ----------
const flakes = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 900 }, (_, i) => i % 3 === 1 ? hash(i) * 7 : (hash(i) - .5) * 18), 3)),
  new THREE.PointsMaterial({ color: '#ffffff', size: 3, transparent: true, opacity: .7 }));
scene.add(flakes);

// ---------- Kamera und Gesten: wischen dreht, zwei Finger zoomen, tippen wählt ----------
let angle = Math.PI / 4, zoom = 1, tilt = .85;
const fingers = new Map(); let moved = 0;
cv.addEventListener('pointerdown', e => { if (!fingers.size) moved = 0; fingers.set(e.pointerId, [e.clientX, e.clientY]); cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => {
  const old = fingers.get(e.pointerId); if (!old) return;
  const other = [...fingers].find(([id]) => id !== e.pointerId)?.[1];
  if (other) { zoom *= Math.hypot(e.clientX - other[0], e.clientY - other[1]) / (Math.hypot(old[0] - other[0], old[1] - other[1]) || 1); moved = 99; }
  else { angle -= (e.clientX - old[0]) * .008; tilt += (e.clientY - old[1]) * .004; moved += Math.abs(e.clientX - old[0]) + Math.abs(e.clientY - old[1]); }
  zoom = Math.max(.7, Math.min(3, zoom)); tilt = Math.max(.55, Math.min(1.35, tilt));
  fingers.set(e.pointerId, [e.clientX, e.clientY]);
});
cv.addEventListener('wheel', e => { e.preventDefault(); zoom = Math.max(.7, Math.min(3, zoom * (e.deltaY < 0 ? 1.1 : .9))); }, { passive: false });
const ray = new THREE.Raycaster();
cv.addEventListener('pointercancel', e => fingers.delete(e.pointerId));
cv.addEventListener('pointerup', e => {
  if (!fingers.delete(e.pointerId) || moved > 10 || fingers.size) return;
  const r = cv.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), camera);
  const hit = ray.intersectObjects(world.children, true)[0];
  if (!hit) return;
  const x = Math.round(hit.point.x + (W - 1) / 2), z = Math.round(hit.point.z + (D - 1) / 2);
  if (x >= 0 && z >= 0 && x < W && z < D) tile(view * A + z * W + x);
});
let shown = '';
function frame(t, dt) {
  const w = cv.clientWidth, h = cv.clientHeight;
  if (shown !== w + 'x' + h) { shown = w + 'x' + h; renderer.setSize(w, h, false); }
  const half = Math.max(W, D) * .6 / zoom, a = h / w;
  Object.assign(camera, { left: -half, right: half, top: half * a, bottom: -half * a }); camera.updateProjectionMatrix();
  // Bei offenem Menü rückt der Bunker nach oben
  const lower = $('sheet').hidden ? 0 : half * a * .42;
  camera.position.set(Math.sin(angle) * Math.cos(tilt) * 30, Math.sin(tilt) * 30, Math.cos(angle) * Math.cos(tilt) * 30);
  camera.lookAt(0, 0, 0); camera.translateY(-lower);
  anims.forEach(f => f(t));
  moveHero(t, dt);
  selMesh.visible = sel >= 0 && (sel / A | 0) === view;
  if (selMesh.visible) { const [x, z] = pos(sel); selMesh.position.set(x, (S.g[sel].open ? .08 : .95) + Math.sin(t * 5) * .03, z); }
  const p = flakes.geometry.attributes.position;
  flakes.visible = view === 0; flakes.material.color.set(season() === 3 ? '#ffffff' : '#d9c3a8');
  if (flakes.visible) { for (let i = 0; i < p.count; i++) p.setY(i, (p.getY(i) - dt * (.4 + hash(i)) + 7) % 7); p.needsUpdate = true; }
  renderer.render(scene, camera);
}
let last = 0;
function loop(ms) {
  requestAnimationFrame(loop);
  if (document.hidden || ms - last < 30) return;
  const dt = Math.min(.1, (ms - last) / 1000); last = ms;
  frame(ms / 1000, dt);
}
