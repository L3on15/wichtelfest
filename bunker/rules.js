// Spielregeln. Keine Echtzeit: Die Welt bewegt sich nur, wenn du etwas tust („Takt“).
export const N = 12; // Felder je Seite und Ebene
const KEY = 'tiefgruen4';
export const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
export const MAT = { erde: 'Erde', stein: 'Stein', schrott: 'Schrott', holz: 'Holz', kupfer: 'Kupfer', kristall: 'Kristall', kern: 'Glutkern', wasser: 'Wasser' };
export const ROCK = { // name, Härte, Ausbeute, Farbe
  erde: ['Erde', 1, { erde: 2 }, '#4a3020'], stein: ['Stein', 2, { stein: 2 }, '#55555c'], schrott: ['Schrott', 2, { schrott: 2 }, '#5a3f34'],
  wurzel: ['Wurzeln', 1, { holz: 3 }, '#3f3f22'], wasser: ['Wasserader', 0, {}, '#1d4a66'], truhe: ['Verschütteter Vorrat', 2, {}, '#4a3020'],
  kupfer: ['Kupfer', 3, { kupfer: 2 }, '#5c3a28'], kristall: ['Kristall', 4, { kristall: 1 }, '#38305c'], kern: ['Glutkern', 6, { kern: 1 }, '#5a1f18'],
};
// Alles, was man aufstellen kann. model = Datei, lvl = Stufe zum Freischalten
const it = (cat, name, model, cost, lvl = 1, extra = {}) => ({ cat, name, model, cost, lvl, ...extra });
export const ITEMS = {
  beet: it('Nutzen', 'Beet', null, { erde: 4, holz: 2 }, 1, { bed: 1 }),
  lampe: it('Nutzen', 'Wachstumslampe', null, { schrott: 3 }, 1, { light: '#c46bff', grow: 1 }),
  brunnen: it('Nutzen', 'Brunnen', 'barrel_large', { stein: 6, holz: 2 }, 2),
  kueche: it('Nutzen', 'Kochtisch', 'table_medium_decorated_A', { holz: 6, stein: 2 }, 2),
  handel: it('Nutzen', 'Handelskiste', 'box_stacked', { schrott: 8, holz: 4 }, 3),
  drohne: it('Nutzen', 'Erntedrohne', null, { kupfer: 10, schrott: 10 }, 6),
  bohrer: it('Nutzen', 'Förderbohrer', null, { kupfer: 16, stein: 30 }, 8),
  bett: it('Möbel', 'Matratzenlager', 'bed_floor', { holz: 4 }),
  stuhl: it('Möbel', 'Stuhl', 'chair_A_wood', { holz: 2 }),
  hocker: it('Möbel', 'Hocker', 'stool', { holz: 2 }),
  tisch: it('Möbel', 'Kleiner Tisch', 'table_small', { holz: 3 }),
  truhe: it('Möbel', 'Truhe', 'trunk_large_A', { holz: 4, schrott: 1 }),
  kisten: it('Möbel', 'Kistenstapel', 'crates_stacked', { holz: 4 }),
  faesser: it('Möbel', 'Fässer', 'barrel_small_stack', { holz: 4 }),
  regal: it('Möbel', 'Regal', 'shelf_A_big', { holz: 5 }, 2),
  liege: it('Möbel', 'Bett', 'bed_single_A', { holz: 8 }, 3),
  sessel: it('Möbel', 'Sessel', 'armchair_pillows', { holz: 8 }, 4),
  schrank: it('Möbel', 'Schrank', 'cabinet_medium_decorated', { holz: 10, schrott: 3 }, 4),
  tafel: it('Möbel', 'Lange Tafel', 'table_long_decorated_A', { holz: 12 }, 5),
  sofa: it('Möbel', 'Sofa', 'couch_pillows', { holz: 14 }, 6),
  doppelbett: it('Möbel', 'Doppelbett', 'bed_double_A', { holz: 18, kupfer: 4 }, 8),
  kerzen: it('Licht', 'Kerzen', 'candle_triple', { holz: 1 }, 1, { light: '#ffab45' }),
  fackel: it('Licht', 'Fackel (Wand)', 'torch_mounted', { holz: 2 }, 1, { light: '#ff8a2a', wall: 2.2 }),
  stehlampe: it('Licht', 'Stehlampe', 'lamp_standing', { schrott: 3 }, 2, { light: '#ffd9a0' }),
  tischlampe: it('Licht', 'Laterne', 'lamp_table', { schrott: 2, kupfer: 2 }, 4, { light: '#9fd8ff' }),
  teppich: it('Deko', 'Teppich', 'rug_rectangle_A', { holz: 3 }),
  laeufer: it('Deko', 'Streifenteppich', 'rug_rectangle_stripes_A', { holz: 4 }, 2),
  rund: it('Deko', 'Ovaler Teppich', 'rug_oval_A', { holz: 5 }, 3),
  kaktus: it('Deko', 'Kaktus', 'cactus_medium_A', { erde: 4 }, 2),
  buecher: it('Deko', 'Bücher', 'book_set', { holz: 2 }, 2),
  foto: it('Deko', 'Foto', 'pictureframe_standing_A', { schrott: 2 }, 2),
  teller: it('Deko', 'Geschirr', 'plate_stack', { stein: 2 }),
  bannerR: it('Deko', 'Rotes Banner', 'banner_red', { holz: 3 }, 3, { wall: 1.6 }),
  bannerG: it('Deko', 'Grünes Banner', 'banner_green', { holz: 3 }, 3, { wall: 1.6 }),
  bannerB: it('Deko', 'Blaues Banner', 'banner_blue', { holz: 3 }, 3, { wall: 1.6 }),
  schutt: it('Deko', 'Schutt', 'rubble_half', { stein: 3 }),
  barriere: it('Deko', 'Barriere', 'barrier_half', { stein: 6 }, 3),
  saeule: it('Deko', 'Säule', 'column', { stein: 10 }, 5),
  gold: it('Deko', 'Münzhaufen', 'coin_stack_large', { kristall: 3 }, 9),
};
export const FLOORS = [['Erde', 'floor_dirt_small_A', 1], ['Bretter', 'floor_wood_small_dark', 1], ['Helles Holz', 'floor_wood_small', 2], ['Steinfliese', 'floor_tile_small', 2], ['Moos', 'floor_dirt_small_weeds', 3], ['Rissig', 'floor_tile_small_broken_A', 3], ['Bewachsen', 'floor_tile_small_weeds_A', 4], ['Mosaik', 'floor_tile_small_decorated', 6]];
export const WALLS = [['Mauer', 'wall', 1], ['Rissig', 'wall_cracked', 1], ['Regalwand', 'wall_shelves', 2], ['Gerüst', 'wall_scaffold', 3], ['Pfeiler', 'wall_pillar', 4], ['Fenster', 'wall_window_closed', 5], ['Bogen', 'wall_arched', 6], ['Gitter', 'wall_gated', 7]];
export const BASE = {
  knoll: { name: 'Knollkraut', t: 12, e: 3, n: 8, hue: 95 }, bleich: { name: 'Bleichpilz', t: 9, e: 2, n: 7, hue: 285, pilz: 1 },
  bohne: { name: 'Aschebohne', t: 15, e: 4, n: 9, hue: 130 }, glut: { name: 'Glutbeere', t: 22, e: 5, n: 14, hue: 8 },
  frost: { name: 'Frostkohl', t: 20, e: 3, n: 20, hue: 185 }, sonne: { name: 'Sonnenwurz', t: 30, e: 3, n: 36, hue: 48 },
};
export const TRAITS = { gold: 'Golden (4× Wert)', leucht: 'Leuchtend (braucht kein Licht)', riese: 'Riesenwuchs (2× Ertrag)' };
const RANKS = ['Gewöhnlich', 'Gut', 'Selten', 'Episch', 'Legendär', 'Mythisch'];
export const score = p => p.e * 2 + p.n / 4 - p.t / 6 + (p.trait ? 12 : 0);
export const rank = p => Math.max(0, Math.floor((score(p) - 5) / 7));
export const rankName = p => { const r = rank(p); return r < 6 ? RANKS[r] : `Mythisch ${r - 4}`; };
export const price = p => Math.round(p.n / 3 * (1 + rank(p) * .5) * (p.trait === 'gold' ? 4 : 1));

export let S;
export const events = []; // Meldungen für die Oberfläche
const say = t => events.push(t);
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { say('Speichern fehlgeschlagen – der Speicher ist voll.'); } };
function rock(d) {
  const r = Math.random();
  if (d >= 9 && r < .05) return 'kern';
  if (d >= 5 && r > .91) return 'kristall';
  if (d >= 2 && r > .52 && r < .64) return 'kupfer';
  if (r < .22) return 'stein';
  if (r < .34) return 'schrott';
  if (r < .45) return 'wurzel';
  if (r < .49) return 'wasser';
  if (r < .515) return 'truhe';
  return 'erde';
}
function makeLevel(d) {
  const g = Array.from({ length: N * N }, () => ({ k: rock(d) }));
  for (let x = 4; x <= 7; x++) for (let z = 4; z <= 7; z++) g[z * N + x] = { f: d ? 0 : 1, w: 0 };
  return g;
}
export function reset() {
  S = { v: 4, levels: [makeLevel(0)], d: 0, takt: 0, xp: 0, pick: 1, marken: 0, satt: 100, name: 'Mein Bunker', stats: {}, orders: [], ms: {},
    mat: { erde: 12, stein: 6, schrott: 6, holz: 16, kupfer: 0, kristall: 0, kern: 0, wasser: 10 }, sorten: structuredClone(BASE), saat: { knoll: 4, bleich: 2 }, essen: {} };
  const g = S.levels[0];
  g[4 * N + 4].i = { t: 'bett', r: 0 }; g[4 * N + 7].i = { t: 'fackel', r: 0 }; g[6 * N + 5].i = { t: 'beet', r: 0 }; g[6 * N + 7].i = { t: 'lampe', r: 0 };
  g[4 * N + 3] = { k: 'erde' }; g[3 * N + 5] = { k: 'wurzel' };
}
export function load() {
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
  if (S?.v !== 4) { reset(); return false; }
  return true;
}
export const grid = () => S.levels[S.d];
export const nb = i => [i % N > 0 && i - 1, i % N < N - 1 && i + 1, i >= N && i - N, i < N * N - N && i + N].filter(n => n !== false);
export const isOpen = c => !c.k;
export const reachable = i => nb(i).some(n => isOpen(grid()[n]));
export const level = () => Math.floor(Math.sqrt(S.xp / 20)) + 1;
export const xpFor = l => 20 * (l - 1) ** 2;
export const can = cost => Object.entries(cost).every(([k, v]) => S.mat[k] >= v);
const pay = (cost, f = 1) => { for (const k in cost) S.mat[k] -= f * cost[k]; };
const count = (k, n = 1) => { S.stats[k] = (S.stats[k] || 0) + n; };
const add = (o, k, n) => { o[k] = (o[k] || 0) + n; };
function xp(n) {
  const before = level(); S.xp += n;
  if (level() > before) { const neu = Object.values(ITEMS).filter(i => i.lvl === level()).map(i => i.name); say(`⬆️ Stufe ${level()}${neu.length ? ' – neu: ' + neu.join(', ') : ''}`); }
}
const bonus = () => S.satt > 50 ? 1.25 : 1;
const amount = n => Math.floor(n * bonus() + Math.random());

// Wie schnell wächst die Pflanze hier? Licht, Wasser und Wärme durch die Einrichtung zählen.
export function speed(g, i) {
  const c = g[i], p = S.sorten[c.i.p.s];
  const near = (test, r) => g.some((o, j) => o.i && test(o.i.t) && Math.abs(j % N - i % N) <= r && Math.abs((j / N | 0) - (i / N | 0)) <= r);
  const lit = near(t => ITEMS[t].light, 2), grow = near(t => ITEMS[t].grow, 2);
  let v = p.pilz ? (lit ? .6 : 1.5) : grow ? 2 : lit || p.trait === 'leucht' ? 1.2 : .5;
  if (near(t => t === 'brunnen', 3)) v *= 1.5;
  return v;
}
// Ein Takt: alles, was wächst oder arbeitet, rückt ein Stück weiter.
export function tick(n = 1) {
  for (let s = 0; s < n; s++) {
    S.takt++; S.satt = Math.max(0, S.satt - .4);
    S.levels.forEach((g, d) => g.forEach((c, i) => {
      const t = c.i?.t; if (!t) return;
      if (c.i.p && c.i.p.g < S.sorten[c.i.p.s].t) c.i.p.g += speed(g, i);
      if (t === 'brunnen' && S.takt % 5 === 0) S.mat.wasser++;
      if (t === 'bohrer' && S.takt % 8 === 0) { const k = d >= 9 ? pick(['kern', 'kristall', 'kupfer']) : d >= 5 ? pick(['kristall', 'kupfer', 'stein']) : d >= 2 ? pick(['kupfer', 'stein', 'schrott']) : pick(['stein', 'schrott', 'holz']); S.mat[k] += 1 + rnd(2); }
      if (t === 'drohne' && S.takt % 6 === 0) g.forEach((o, j) => {
        if (o.i?.p && o.i.p.g >= S.sorten[o.i.p.s].t && Math.abs(j % N - i % N) <= 2 && Math.abs((j / N | 0) - (i / N | 0)) <= 2) { const k = o.i.p.s; collect(o); if (S.saat[k] > 0) { S.saat[k]--; o.i.p = { s: k, g: 0 }; } }
      });
    }));
  }
}
export const hits = c => Math.max(1, Math.ceil(ROCK[c.k][1] * (1 + S.d * .35) / S.pick));
export function dig(i) {
  const c = grid()[i];
  if (c.k === 'wasser') { S.mat.wasser += 3 + S.d; say(`+${3 + S.d} Wasser`); tick(); return 'water'; }
  c.hit = (c.hit || 0) + 1; tick();
  if (c.hit < hits(c)) return 'hit';
  const k = c.k, deep = 1 + S.d * .15;
  for (const m in ROCK[k][2]) { const n = amount(ROCK[k][2][m] * deep); S.mat[m] += n; say(`+${n} ${MAT[m]}`); }
  grid()[i] = { f: 0, w: 0 }; count('dug'); xp(3 + S.d);
  if (k === 'truhe') {
    const s = pick(['bohne', 'glut', 'frost', 'sonne']), n = 1 + rnd(3); add(S.saat, s, n);
    const m = pick(S.d >= 5 ? ['kupfer', 'kristall'] : ['schrott', 'holz']); S.mat[m] += 5 + S.d; xp(15);
    say(`📦 ${n}× Saat ${S.sorten[s].name} und ${5 + S.d} ${MAT[m]}`);
  }
  return 'open';
}
export function goto(d) {
  if (d < 0) return;
  if (d >= S.levels.length) {
    const open = grid().filter(isOpen).length, need = 30;
    if (open < need) return say(`Für die nächste Ebene erst ${need} Felder auf dieser freigraben (${open}/${need}).`);
    S.levels.push(makeLevel(d)); xp(40 + d * 10); say(`🕳️ Ebene ${d + 1} entdeckt!`);
  }
  S.d = d;
}
export function place(i, t) {
  const c = grid()[i], item = ITEMS[t];
  if (!isOpen(c) || c.i || level() < item.lvl) return false;
  if (!can(item.cost)) { say('Dafür fehlt Material.'); return false; }
  pay(item.cost); c.i = { t, r: 0 }; count('built'); xp(2); return true;
}
export function remove(i) { const c = grid()[i]; pay(ITEMS[c.i.t].cost, -1); delete c.i; }
export function plant(i, s) {
  const c = grid()[i];
  if (!S.saat[s] || S.mat.wasser < 1) return say('Dafür brauchst du Saat und 1 Wasser. Tippe auf eine Wasserader.');
  S.saat[s]--; S.mat.wasser--; c.i.p = { s, g: 0 }; tick();
}
export function care(i) { const c = grid()[i]; c.i.p.g += 2 * speed(grid(), i); tick(); xp(1); }
const yieldOf = p => p.e * (p.trait === 'riese' ? 2 : 1);
function collect(c) {
  const k = c.i.p.s, p = S.sorten[k], n = amount(yieldOf(p));
  add(S.essen, k, n); add(S.saat, k, 1 + rnd(2)); S.mat.holz += 1; count('harvest'); xp(4 + rank(p) * 3); delete c.i.p;
  return n;
}
// Gibt eine neue Sorte zurück, wenn sich Nachbarn gekreuzt haben
export function harvest(i) {
  const g = grid(), c = g[i], p = S.sorten[c.i.p.s];
  const partner = nb(i).map(j => g[j].i?.p).find(q => q && q.g >= S.sorten[q.s].t / 2);
  const n = collect(c); say(`+${n} ${p.name}`); tick();
  if (partner && Math.random() < (S.sorten[partner.s] === p ? .12 : .4)) return cross(p, S.sorten[partner.s]);
}
function cross(a, b) {
  const gene = k => Math.random() < .5 ? a[k] : b[k], step = () => rnd(4) - 1;
  const inherited = gene('trait');
  const c = { name: a === b ? a.name.replace(/ \d+$/, '') + ' ' + (Math.max(a.gen || 1, 1) + 1) : a.name.slice(0, Math.ceil(a.name.length / 2)) + b.name.slice(b.name.length >> 1).toLowerCase(),
    t: Math.max(6, gene('t') - step()), e: Math.max(1, gene('e') + step()), n: Math.max(5, Math.round((a.n + b.n) / 2) + step() * 3), hue: (Math.round((a.hue + b.hue) / 2 + rnd(60) - 30) + 360) % 360,
    pilz: gene('pilz'), trait: inherited && Math.random() < .5 ? inherited : Math.random() < .08 ? pick(Object.keys(TRAITS)) : undefined, gen: Math.max(a.gen || 1, b.gen || 1) + 1 };
  const id = 'x' + S.takt + '_' + rnd(1e6);
  S.sorten[id] = c; S.saat[id] = 2; count('cross'); xp(20 + rank(c) * 10);
  return c;
}
export function eat(k) { S.essen[k]--; S.satt = Math.min(100, S.satt + S.sorten[k].n); }
export function cook(pot) {
  if (!pot.length || S.mat.wasser < 1) return say('Zum Kochen brauchst du Zutaten und 1 Wasser.');
  const mix = new Set(pot).size, v = Math.round(pot.reduce((s, k) => s + S.sorten[k].n, 0) * (1 + .3 * mix));
  pot.forEach(k => S.essen[k]--); S.mat.wasser--; S.satt = Math.min(100, S.satt + v); S.marken += mix * pot.length;
  count('cooked'); xp(4 + mix * 4); say(`🍲 +${v} satt, +${mix * pot.length} Marken`); tick(2);
}
export function orders() {
  while (S.orders.length < 3) {
    const s = pick(Object.keys(S.sorten).filter(k => BASE[k] ? (S.saat[k] || S.essen[k] || k === 'knoll') : true)), n = 3 + rnd(3 + level());
    S.orders.push({ s, n, pay: Math.round(n * price(S.sorten[s]) * 2.2) });
  }
  return S.orders;
}
export function deliver(j) { const o = S.orders[j]; if ((S.essen[o.s] || 0) < o.n) return; S.essen[o.s] -= o.n; S.marken += o.pay; S.orders.splice(j, 1); count('orders'); xp(15 + o.n); say(`+${o.pay} Marken`); }
export function sell(k) { S.marken += S.essen[k] * price(S.sorten[k]); S.essen[k] = 0; }
export const SHOP = [['10 Holz', 25, () => S.mat.holz += 10], ['10 Stein', 30, () => S.mat.stein += 10], ['5 Kupfer', 80, () => S.mat.kupfer += 5], ['2 Kristall', 160, () => S.mat.kristall += 2], ['Saatpaket', 90, () => add(S.saat, pick(['bohne', 'glut', 'frost', 'sonne']), 2)]];
export function buy(j) { const [, p, f] = SHOP[j]; if (S.marken >= p) { S.marken -= p; f(); } }
// Endlose Gebiete: jede Zone ist gefährlicher und lohnender als die davor
export const zoneName = z => ['Trümmerfeld', 'Toter Wald', 'Alte Gärtnerei', 'Versunkene Stadt', 'Kupferhalde', 'Glaswüste', 'Der Krater'][(z - 1) % 7] + (z > 7 ? ' ' + Math.ceil(z / 7) : '');
export const zones = () => 1 + Math.floor(level() / 2);
export function explore(z) {
  const food = Object.keys(S.essen).find(k => S.essen[k] > 0); if (food) S.essen[food]--;
  const f = (1 + z * .4) * (food ? 1.5 : 1), got = {};
  const mats = ['holz', 'schrott', 'stein', ...(z >= 3 ? ['kupfer'] : []), ...(z >= 5 ? ['kristall'] : []), ...(z >= 7 ? ['kern'] : [])];
  for (let k = 0; k < 3; k++) { const m = pick(mats); add(got, m, amount((1 + rnd(4)) * f * (m === 'kristall' || m === 'kern' ? .3 : 1)) || 1); }
  for (const m in got) S.mat[m] += got[m];
  let extra = '';
  if (Math.random() < .5) { const s = pick(Object.keys(BASE).slice(0, 2 + z)); add(S.saat, s, 1 + rnd(2)); extra = `, Saat ${S.sorten[s].name}`; }
  count('trips'); xp(6 + z * 2); tick(5);
  say(`${zoneName(z)}: ${Object.entries(got).map(([m, n]) => `${n} ${MAT[m]}`).join(', ')}${extra}`);
}
export const pickCost = () => { const p = S.pick, f = 1.5 ** (p - 1); return Object.fromEntries(Object.entries(p < 2 ? { stein: 12, schrott: 8 } : p < 5 ? { stein: 8, schrott: 6, kupfer: 4 } : { kupfer: 4, kristall: 2, stein: 8 }).map(([k, v]) => [k, Math.round(v * f)])); };
export function upgrade() { const c = pickCost(); if (!can(c)) return; pay(c); S.pick++; xp(20); say(`⛏️ Werkzeug Stufe ${S.pick}`); }
// Meilensteine ohne Ende: jedes Ziel wächst nach dem Abholen
export const GOALS = [['dug', 'Felder graben', 20], ['harvest', 'Pflanzen ernten', 10], ['cross', 'Sorten züchten', 2], ['built', 'Dinge aufstellen', 8], ['orders', 'Aufträge erfüllen', 3], ['trips', 'Ausflüge', 5], ['cooked', 'Mahlzeiten', 5]];
export const goal = ([k, name, base]) => { const step = S.ms[k] || 0; return { k, name, step, have: S.stats[k] || 0, need: base * (step + 1) * (step + 2) / 2, reward: 30 * (step + 1) }; };
export function claim(k) { const g = goal(GOALS.find(x => x[0] === k)); if (g.have >= g.need) { S.ms[k] = g.step + 1; S.marken += g.reward; xp(20); say(`🏆 +${g.reward} Marken`); } }
