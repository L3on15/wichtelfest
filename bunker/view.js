// 3D-Ansicht: Puppenhaus-Blick auf die aktuelle Ebene. Ziehen verschiebt, zwei Finger zoomen.
import * as THREE from './three.js';
import * as R from './rules.js';
const { N, ITEMS, ROCK, FLOORS, WALLS } = R;
const cv = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
const DPR = Math.min(1.75, devicePixelRatio || 1);
renderer.setPixelRatio(DPR);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.2;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#07090d');
const camera = new THREE.PerspectiveCamera(24, 1, 1, 400);
const hemi = new THREE.HemisphereLight('#8aa0d0', '#3a2414', .9); scene.add(hemi);
const sun = new THREE.DirectionalLight('#b8ccff', 1.3); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.001;
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, far: 60 }); scene.add(sun, sun.target);
const composer = new THREE.EffectComposer(renderer);
composer.addPass(new THREE.RenderPass(scene, camera));
composer.addPass(new THREE.UnrealBloomPass(new THREE.Vector2(256, 256), .5, .5, .86));
composer.addPass(new THREE.OutputPass());
// Feste Anzahl Lichter, die zu den nächsten Lampen wandern (vermeidet ständiges Neuübersetzen)
const pool = Array.from({ length: 8 }, () => { const l = new THREE.PointLight('#ffffff', 0, 9, 1.4); scene.add(l); return l; });

// ---------- Modelle ----------
window.createImageBitmap = undefined; // Texturen über <img> laden, auch unter strengen Seitenregeln
const lib = {}, loader = new THREE.GLTFLoader();
let hero, mixer, clips = {}, playing;
export async function loadAll(progress) {
  const names = [...new Set([...Object.values(ITEMS).map(i => i.model).filter(Boolean), ...FLOORS.map(f => f[1]), ...WALLS.map(w => w[1])])];
  const res = await fetch('models.json');
  if (!res.ok) throw new Error('models.json ' + res.status);
  const packed = await res.json();
  progress(.5);
  const parse = n => loader.parseAsync(Uint8Array.from(atob(packed[n]), c => c.charCodeAt(0)).buffer, '');
  let done = 0;
  await Promise.all(names.map(async n => {
    const g = await parse(n);
    g.scene.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; });
    lib[n] = g.scene; progress(.5 + .5 * ++done / (names.length + 1));
  }));
  const h = await parse('hero');
  hero = h.scene; hero.scale.setScalar(.7);
  hero.traverse(o => { if (/sword|crossbow|knife|dagger|throwable/i.test(o.name)) o.visible = false; if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
  mixer = new THREE.AnimationMixer(hero);
  for (const [k, n] of [['idle', 'Idle'], ['walk', 'Walking_A'], ['work', '1H_Melee_Attack_Chop'], ['pick', 'PickUp']]) clips[k] = mixer.clipAction(h.animations.find(a => a.name === n) || h.animations[0]);
  for (const k of ['work', 'pick']) clips[k].setLoop(THREE.LoopOnce);
  act('idle'); scene.add(hero);
}
function act(k) { if (playing === k && k !== 'work' && k !== 'pick') return; clips[playing]?.fadeOut(.12); clips[k].reset().fadeIn(.12).play(); playing = k; }

const cache = {};
const memo = (k, f) => cache[k] || (cache[k] = f());
const std = (color, o = {}) => memo('m' + color + JSON.stringify(o), () => new THREE.MeshStandardMaterial({ color, roughness: .85, ...o }));
function add(p, geo, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; }
const BOX = (w, h, d) => memo(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d));
const CYL = (a, b, h, n = 12) => memo(`c${a},${b},${h},${n}`, () => new THREE.CylinderGeometry(a, b, h, n));
const ROCKGEO = memo('rock', () => new THREE.DodecahedronGeometry(1));
const GEM = memo('gem', () => new THREE.OctahedronGeometry(1));
const BALL = memo('ball', () => new THREE.IcosahedronGeometry(1, 1));
const LEAF = memo('leaf', () => new THREE.SphereGeometry(.14, 8, 5).scale(1, .14, .5).translate(.13, 0, 0));
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// Eigene Modelle für Dinge, die in den Paketen fehlen
const BUILT = {
  beet(g) { for (const d of [-.72, .72]) { add(g, BOX(1.62, .34, .14), std('#6b4428'), 0, .17, d); add(g, BOX(.14, .4, 1.5), std('#54331d'), d, .2, 0); } add(g, BOX(1.4, .26, 1.4), std('#24150c'), 0, .14, 0); },
  lampe(g) { for (const x of [-.8, .8]) add(g, CYL(.035, .035, 1.7), std('#3a3f45', { metalness: .7 }), x, .85, -.7); add(g, BOX(1.7, .07, .24), std('#2a2d31', { metalness: .7, roughness: .4 }), 0, 1.72, -.7); add(g, BOX(1.55, .03, .16), std('#000000', { emissive: '#d070ff', emissiveIntensity: 3 }), 0, 1.67, -.7); },
  drohne(g, anims) { add(g, CYL(.5, .6, .1, 16), std('#3a3f45', { metalness: .7 }), 0, .05); const d = new THREE.Group(); g.add(d); add(d, BALL, std('#c9b990', { metalness: .4 })).scale.set(.3, .22, .3); add(d, BALL, std('#000000', { emissive: '#8fe0ff', emissiveIntensity: 3 }), 0, 0, .28).scale.setScalar(.08); for (const x of [-.45, .45]) add(d, BOX(.45, .02, .08), std('#dddddd'), x, .18); anims.push(t => { d.position.set(Math.sin(t) * .2, 1.2 + Math.sin(t * 2.4) * .12, Math.cos(t * .8) * .2); }); },
  bohrer(g, anims) { for (const x of [-.7, .7]) add(g, BOX(.14, 1.5, .14), std('#3a3f45', { metalness: .7 }), x, .75); add(g, BOX(1.6, .34, .5), std('#c4832a', { metalness: .5 }), 0, 1.55); const b = add(g, CYL(.3, 0, .9, 6), std('#a4aab0', { metalness: .9, roughness: .3 }), 0, .7); anims.push(t => { b.rotation.y = t * 8; b.position.y = .7 + Math.sin(t * 3) * .12; }); },
};
function plant(g, p, f, seed, anims) {
  const green = std(`hsl(${p.pilz ? p.hue : 96 + (p.hue % 40) - 20},${p.pilz ? 20 : 48}%,${p.pilz ? 80 : 36}%)`);
  const fruit = std(`hsl(${p.hue},75%,58%)`, p.trait === 'leucht' ? { emissive: `hsl(${p.hue},80%,50%)`, emissiveIntensity: 1.6 } : {});
  const plants = [];
  for (let i = 0; i < 9; i++) {
    const s = new THREE.Group(); s.position.set((i % 3 - 1) * .44 + (hash(seed + i) - .5) * .1, .27, ((i / 3 | 0) - 1) * .44); g.add(s); plants.push(s);
    const h = .08 + f * (.3 + hash(seed + i * 3) * .2);
    if (p.pilz) { add(s, CYL(.04, .06, 1, 7), green, 0, h / 2).scale.y = h; const cap = add(s, memo('cap', () => new THREE.SphereGeometry(1, 12, 6, 0, 7, 0, 1.6)), fruit, 0, h, 0); cap.scale.setScalar(.05 + .14 * f); }
    else {
      for (let k = 0; k < 3 + Math.round(f * 4); k++) { const l = add(s, LEAF, green, 0, .03 + k * h / 7, 0); l.rotation.set(0, k * 2.4 + i, .4); l.scale.setScalar((.5 + f) * (1 - k * .08)); }
      if (f >= .65) for (let k = 0; k < 2; k++) add(s, BALL, fruit, (hash(i + k) - .5) * .18, h * (.6 + k * .4), (hash(k * 7 + i) - .5) * .18).scale.setScalar(.05 + .03 * f);
    }
  }
  anims.push(t => plants.forEach((s, i) => { s.rotation.z = Math.sin(t * 1.3 + seed + i) * .04; }));
  if (p.trait) for (let k = 0; k < 4; k++) { const m = add(g, GEM, std('#000000', { emissive: { gold: '#ffd35a', leucht: '#8fffd0', riese: '#ff8fd0' }[p.trait], emissiveIntensity: 3 })); m.scale.setScalar(.04); anims.push(t => m.position.set(Math.cos(t + k * 1.6) * .7, .8 + Math.sin(t * 2 + k) * .2, Math.sin(t + k * 1.6) * .7)); }
}
export function model(t, anims = []) {
  const g = new THREE.Group(), item = ITEMS[t];
  if (item.model) g.add(lib[item.model].clone()); else BUILT[t](g, anims);
  return g;
}

// Kleine Vorschaubilder für das Baumenü
const thumbs = {};
let small;
export function thumb(key, make) {
  if (!thumbs[key]) {
    small = small || new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    small.setSize(128, 128); small.toneMapping = THREE.ACESFilmicToneMapping;
    const s = new THREE.Scene(), g = make(); s.add(g, new THREE.HemisphereLight('#ffffff', '#554433', 2.4));
    const d = new THREE.DirectionalLight('#fff0d8', 1.6); d.position.set(2, 4, 3); s.add(d);
    const b = new THREE.Box3().setFromObject(g), c = b.getCenter(new THREE.Vector3()), r = b.getSize(new THREE.Vector3()).length() / 2;
    const cam = new THREE.PerspectiveCamera(20, 1, .1, 200); cam.position.set(1, .85, 1.3).normalize().multiplyScalar(r * 5.6).add(c); cam.lookAt(c);
    small.render(s, cam); thumbs[key] = small.domElement.toDataURL();
  }
  return thumbs[key];
}
export const asset = n => () => lib[n].clone();

// ---------- Welt ----------
const world = new THREE.Group(); scene.add(world);
let anims = [], walls = [], lights = [];
export let sel = -1;
export const select = i => { sel = i; };
const pos = i => [(i % N - (N - 1) / 2) * 2, ((i / N | 0) - (N - 1) / 2) * 2];
const marker = new THREE.Mesh(new THREE.RingGeometry(.78, .92, 4, 1).rotateX(-Math.PI / 2).rotateY(Math.PI / 4), new THREE.MeshBasicMaterial({ color: '#d8ff8a' }));
scene.add(marker);
export function rebuild() {
  world.clear(); anims = []; walls = []; lights = [];
  const g = R.grid();
  g.forEach((c, i) => {
    const [x, z] = pos(i), cell = new THREE.Group(); cell.position.set(x, 0, z); world.add(cell);
    if (c.k) return solid(cell, c, i);
    add(cell, BOX(2, .3, 2), std('#1c130d'), 0, -.2);
    cell.add(lib[FLOORS[c.f][1]].clone());
    // Wände an jeder Kante zum Gestein
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = i % N + dx, nz = (i / N | 0) + dz;
      if (nx >= 0 && nz >= 0 && nx < N && nz < N && !g[nz * N + nx].k) continue;
      const w = lib[WALLS[c.w][1]].clone(); w.scale.set(.5, .5, .4); w.position.set(dx * 1.08, 0, dz * 1.08); w.rotation.y = Math.atan2(-dx, -dz);
      cell.add(w); walls.push({ o: w, n: new THREE.Vector3(-dx, 0, -dz) });
    }
    if (!c.i) return;
    const item = ITEMS[c.i.t], m = model(c.i.t, anims); m.rotation.y = c.i.r * Math.PI / 2;
    if (item.wall) { const a = c.i.r * Math.PI / 2; m.position.set(-Math.sin(a) * .82, item.wall, -Math.cos(a) * .82); }
    cell.add(m);
    if (item.light) lights.push({ x, y: item.wall ? item.wall + .4 : 1.5, z: z + (item.grow ? -.4 : 0), color: item.light, power: item.grow ? 4.5 : 13 });
    if (c.i.p) {
      const p = R.S.sorten[c.i.p.s], f = Math.min(1, c.i.p.g / p.t);
      plant(cell, p, f, i, anims);
      if (f >= 1) { const d = add(cell, GEM, std('#000000', { emissive: '#ffe86a', emissiveIntensity: 2.5 })); d.scale.set(.14, .22, .14); anims.push(t => { d.rotation.y = t * 2; d.position.y = 1.35 + Math.sin(t * 3 + i) * .1; }); }
    }
  });
}
// Gestein neben dem Bunker ist sichtbar und grabbar, alles dahinter bleibt dunkel
function solid(cell, c, i) {
  const near = R.reachable(i), kind = ROCK[c.k];
  const tone = near ? new THREE.Color(kind[3]) : new THREE.Color('#130d0a');
  add(cell, BOX(1.96, .5, 1.96), std('#' + tone.getHexString(), { roughness: 1 }), 0, -.15);
  const stones = (n, color, size, o) => { for (let k = 0; k < n; k++) { const s = add(cell, ROCKGEO, std(color, o), (hash(i * 7 + k) - .5) * 1.4, .12, (hash(i * 13 + k) - .5) * 1.4); s.scale.set(size * (.6 + hash(k + i)), size * .6, size * (.6 + hash(k * 3 + i))); s.rotation.set(hash(k) * 3, hash(i + k) * 6, 0); } };
  if (!near) return stones(2, '#1b140f', .22);
  if (c.k === 'erde') stones(5, '#6a4a32', .14);
  if (c.k === 'stein') stones(5, '#8b8a92', .3);
  if (c.k === 'schrott') { stones(2, '#6a5248', .18); for (let k = 0; k < 3; k++) { const p = add(cell, CYL(.08, .08, 1.1), std('#a5683c', { metalness: .8, roughness: .45 }), (k - 1) * .35, .2 + k * .06, (hash(i + k) - .5) * .6); p.rotation.set(0, hash(i * 3 + k) * 3, Math.PI / 2); } }
  if (c.k === 'wurzel') for (let k = 0; k < 4; k++) { const p = add(cell, CYL(.05, .1, 1.5, 6), std('#8a7446'), (hash(i + k) - .5) * .8, .16, (hash(i * 5 + k) - .5) * .8); p.rotation.set(0, hash(k + i) * 6, Math.PI / 2 - .12); }
  if (c.k === 'wasser') { const w = add(cell, CYL(.72, .72, .06, 24), std('#2f9fd0', { emissive: '#1a6f9c', emissiveIntensity: .9, roughness: .15 }), 0, .12); anims.push(t => w.scale.set(1 + Math.sin(t * 2 + i) * .03, 1, 1 + Math.cos(t * 2 + i) * .03)); stones(5, '#565a63', .16); }
  if (c.k === 'truhe') { const b = lib.box_stacked.clone(); b.scale.setScalar(.55); cell.add(b); const gl = add(cell, GEM, std('#000000', { emissive: '#ffd35a', emissiveIntensity: 3 }), 0, 1.3); gl.scale.setScalar(.1); anims.push(t => { gl.rotation.y = t * 3; }); }
  if (c.k === 'kupfer') stones(5, '#e08a48', .24, { metalness: .85, roughness: .35, emissive: '#4a2008' });
  if (c.k === 'kristall') for (let k = 0; k < 5; k++) { const s = add(cell, GEM, std('#a99cff', { emissive: '#5a48d0', emissiveIntensity: 1.3, roughness: .2 }), (hash(i + k) - .5) * 1.1, .4, (hash(i * 3 + k) - .5) * 1.1); s.scale.set(.14, .3 + hash(k + i) * .35, .14); s.rotation.z = (hash(k * 9 + i) - .5) * .8; }
  if (c.k === 'kern') { stones(3, '#3a1c18', .3); const s = add(cell, BALL, std('#ff5a1e', { emissive: '#ff4a0e', emissiveIntensity: 2.2 }), 0, .25); s.scale.setScalar(.3); }
  if (c.hit) for (let k = 0; k < 3; k++) { const cr = add(cell, BOX(1.3 * c.hit / R.hits(c), .04, .07), std('#050302'), 0, .12 + k * .002); cr.rotation.y = k * 1.1 + hash(i); }
}

// ---------- Figur ----------
let at = -1, depth = -1, path = [], after = null, busy = 0;
export function walkTo(i, then) {
  const g = R.grid();
  if (depth !== R.S.d || at < 0 || g[at].k) { depth = R.S.d; at = [5 * N + 5, ...g.keys()].find(j => !g[j].k && !g[j].i); const [x, z] = pos(at); hero.position.set(x, 0, z); }
  const prev = { [at]: -1 }, q = [at];
  let end = -1;
  while (q.length && end < 0) {
    const a = q.shift();
    if (a === i || ((g[i].k || g[i].i) && R.nb(i).includes(a))) end = a;
    else for (const b of R.nb(a)) if (!g[b].k && !g[b].i && !(b in prev)) { prev[b] = a; q.push(b); }
  }
  after = then || null; path = [];
  for (let a = end; a >= 0 && a !== at; a = prev[a]) path.unshift(a);
  if (end < 0) { after?.(); after = null; return; }
  path.face = i;
}
export function swing(kind = 'work') { act(kind); busy = kind === 'work' ? .55 : .8; }
function moveHero(dt) {
  if (!hero) return;
  if (path.length) {
    const [x, z] = pos(path[0]), dx = x - hero.position.x, dz = z - hero.position.z, d = Math.hypot(dx, dz), s = 9 * dt;
    hero.rotation.y = Math.atan2(dx, dz); act('walk'); busy = 0;
    if (d <= s) { hero.position.x = x; hero.position.z = z; at = path.shift(); if (path.length) path.face = path.face; } else { hero.position.x += dx / d * s; hero.position.z += dz / d * s; }
  } else {
    if (after) { const f = after; after = null; const [x, z] = pos(sel >= 0 ? sel : at); if (sel >= 0 && sel !== at) hero.rotation.y = Math.atan2(x - hero.position.x, z - hero.position.z); f(); }
    if (busy > 0) busy -= dt; else act('idle');
  }
  mixer.update(dt * (playing === 'work' ? 2.2 : 1));
}

// ---------- Kamera und Gesten ----------
const target = new THREE.Vector3(), eased = new THREE.Vector3();
let yaw = Math.PI / 4, yawNow = yaw, dist = 34;
export const turn = () => { yaw += Math.PI / 2; };
export const home = () => { target.set(0, 0, 0); dist = 34; };
const reach = () => dist * Math.max(1, .72 / camera.aspect);
const fingers = new Map(); let moved = 0;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function onTap(fn) {
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -.1), p = new THREE.Vector3();
  cv.addEventListener('pointerdown', e => { if (!fingers.size) moved = 0; fingers.set(e.pointerId, [e.clientX, e.clientY]); cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => {
    const old = fingers.get(e.pointerId); if (!old) return;
    const other = [...fingers].find(([id]) => id !== e.pointerId)?.[1];
    if (other) { dist = clamp(dist * (Math.hypot(old[0] - other[0], old[1] - other[1]) || 1) / (Math.hypot(e.clientX - other[0], e.clientY - other[1]) || 1), 18, 70); moved = 99; }
    else {
      const dx = e.clientX - old[0], dy = e.clientY - old[1], k = reach() * .43 / cv.clientHeight;
      moved += Math.abs(dx) + Math.abs(dy);
      if (moved > 8) { target.x = clamp(target.x - (dx * Math.cos(yawNow) + dy * 1.5 * Math.sin(yawNow)) * k, -12, 12); target.z = clamp(target.z - (-dx * Math.sin(yawNow) + dy * 1.5 * Math.cos(yawNow)) * k, -12, 12); }
    }
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
  });
  cv.addEventListener('pointercancel', e => fingers.delete(e.pointerId));
  cv.addEventListener('wheel', e => { e.preventDefault(); dist = clamp(dist * (e.deltaY > 0 ? 1.1 : .9), 18, 70); }, { passive: false });
  cv.addEventListener('pointerup', e => {
    if (!fingers.delete(e.pointerId) || moved > 8 || fingers.size) return;
    const r = cv.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera);
    if (!ray.ray.intersectPlane(plane, p)) return;
    const x = Math.floor(p.x / 2 + N / 2), z = Math.floor(p.z / 2 + N / 2);
    if (x >= 0 && z >= 0 && x < N && z < N) fn(z * N + x);
  });
}

let size = '', last = 0;
export let lift = 0; // Bildausschnitt anheben, wenn unten ein Menü offen ist
export const setLift = v => { lift = v; };
function frame(t, dt) {
  const w = cv.clientWidth, h = cv.clientHeight;
  if (size !== w + 'x' + h) { size = w + 'x' + h; renderer.setSize(w, h, false); composer.setPixelRatio(DPR); composer.setSize(w, h); camera.aspect = w / h; }
  const k = Math.min(1, dt * 10);
  eased.lerp(target, k); yawNow += (yaw - yawNow) * k;
  camera.setViewOffset(w, h, 0, h * lift, w, h);
  const d = reach(); // im Hochformat weiter weg, damit genug in die Breite passt
  camera.position.set(eased.x + Math.sin(yawNow) * d * .72, d * .72, eased.z + Math.cos(yawNow) * d * .72); camera.lookAt(eased);
  sun.position.set(eased.x + 7, 16, eased.z + 9); sun.target.position.copy(eased);
  const view = camera.position.clone().sub(eased);
  for (const w of walls) w.o.scale.y = w.n.dot(view) > 0 ? .5 : .09; // Wände zur Kamera hin absenken
  const near = lights.slice().sort((a, b) => Math.hypot(a.x - eased.x, a.z - eased.z) - Math.hypot(b.x - eased.x, b.z - eased.z));
  pool.forEach((l, i) => { const s = near[i]; l.intensity = s ? s.power * (1 + Math.sin(t * 7 + i * 3) * .04) : 0; if (s) { l.position.set(s.x, s.y, s.z); l.color.set(s.color); } });
  marker.visible = sel >= 0; if (sel >= 0) { const [x, z] = pos(sel); marker.position.set(x, .16 + Math.sin(t * 5) * .04, z); }
  anims.forEach(f => f(t)); moveHero(dt);
  composer.render();
}
export function start() {
  const loop = ms => { requestAnimationFrame(loop); if (document.hidden || ms - last < 30) return; const dt = Math.min(.1, (ms - last) / 1000); last = ms; frame(ms / 1000, dt); };
  requestAnimationFrame(loop);
}
