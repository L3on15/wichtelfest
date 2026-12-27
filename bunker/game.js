'use strict';
// Feld i = Ebene * A + z * W + x. Ebene 0 ist die Oberfläche.
const W = 8, D = 8, A = W * D, MAXH = 20, KEY = 'tiefgruen3';
let H = 4;
const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
const SEASONS = [['Frühling', 12], ['Sommer', 24], ['Herbst', 8], ['Aschewinter', -10]];

// Boden: Name, Farbe, Kraft zum Graben, Ausbeute
const GROUND = {
  erde: ['Erde', '#5a4030', 1, { erde: 1 }],
  lehm: ['Lehm', '#8a5a38', 2, { lehm: 2 }],
  stein: ['Stein', '#5d5a57', 3, { stein: 2 }],
  schrott: ['Schrottader', '#6b4a3a', 2, { schrott: 3 }],
  wurzel: ['Wurzelgeflecht', '#4c4a2c', 1, { gruen: 2 }],
  wasser: ['Wasserader', '#2f5a78', 0, {}],
  relikt: ['Seltsamer Hohlraum', '#5a4030', 2, {}],
  kupfer: ['Kupferader', '#4a3a30', 3, { kupfer: 2 }],
  kristall: ['Kristalldruse', '#36324a', 4, { kristall: 1 }],
  kern: ['Glutkern', '#4a2420', 5, { kern: 1 }],
};
// Bauten: Zeichen, Name, Kosten, Beschreibung
const BUILD = {
  beet: ['🟫', 'Beet', { erde: 2 }, 'Hier wächst, was du säst.'],
  pilz: ['📦', 'Pilzkiste', { lehm: 2 }, 'Für Pilze. Sie brauchen Dunkelheit.'],
  schacht: ['🔆', 'Spiegelschacht', { schrott: 2, stein: 1 }, 'Leitet Tageslicht senkrecht nach unten, wenn er lückenlos bis zur Oberfläche reicht. Beleuchtet die Nachbarn.'],
  lampe: ['💡', 'Lampe', { schrott: 3 }, 'Licht im Umkreis von 2 Feldern. 1 Strom pro Nacht.'],
  brunnen: ['⛲', 'Brunnen', { stein: 4 }, 'Neben einer Wasserader: +4 Wasser pro Nacht und speist Rohre.'],
  rohr: ['➰', 'Tropfrohr', { lehm: 1 }, 'Mit einem Brunnen verbunden gießt es angrenzende Beete selbst.'],
  ofen: ['🔥', 'Lehmofen', { lehm: 4, stein: 2 }, 'Wärmt die Felder ringsum.'],
  kompost: ['♻️', 'Kompost', { erde: 3 }, 'Macht aus 2 Grünzeug 1 Dünger pro Nacht.'],
  kueche: ['🍲', 'Küche', { stein: 3, schrott: 2 }, 'Koche, was immer du zusammenwirfst.'],
  bett: ['🛏️', 'Bett', { gruen: 4, schrott: 1 }, '+4 Kraft pro Tag (nur das erste zählt).'],
  kurbel: ['⚙️', 'Kurbel', { schrott: 4 }, '2 Kraft ergeben 4 Strom.'],
  akku: ['🔋', 'Akku', { schrott: 3, teile: 1 }, '+10 Stromspeicher.'],
  tonne: ['🛢️', 'Regentonne', { schrott: 2 }, 'Nur oben. Sammelt Regen (im Aschewinter nichts).'],
  wind: ['🌀', 'Windrad', { schrott: 4, teile: 2 }, 'Nur oben. Bringt nachts 0–5 Strom.'],
  teppich: ['🧶', 'Teppich', { gruen: 3 }, 'Einfach schön.'],
  bild: ['🖼️', 'Bild', { schrott: 1 }, 'Einfach schön.'],
  blume: ['🪴', 'Topfpflanze', { lehm: 1, gruen: 1 }, 'Einfach schön.'],
  radio: ['📻', 'Radio', { schrott: 2, teile: 1 }, 'Manchmal knistert etwas herein.'],
  schild: ['🪧', 'Schild', { erde: 1 }, 'Schreib drauf, was du willst.'],
  handel: ['', 'Handelsluke', { schrott: 6, stein: 4 }, 'Verkaufe Ernte, erfülle Aufträge, kaufe Seltenes.', 2],
  hydro: ['', 'Hydrobecken', { kupfer: 6, lehm: 6 }, 'Ein Beet, in dem alles anderthalbmal so schnell wächst.', 4],
  drohne: ['', 'Erntedrohne', { kupfer: 8, teile: 4 }, 'Erntet und sät nachts die 8 Felder ringsum. 2 Strom.', 5],
  kristall: ['', 'Kristalllampe', { kristall: 4, stein: 4 }, 'Licht im Umkreis von 2 Feldern, ganz ohne Strom.', 6],
  bohrer: ['', 'Förderbohrer', { kupfer: 14, teile: 6 }, 'Fördert jede Nacht Material, je tiefer desto besser. 3 Strom.', 8],
  geo: ['', 'Erdwärmekraftwerk', { kern: 3, kupfer: 20 }, 'Erst ab Ebene 5. +12 Strom pro Nacht.', 10],
};
const SURFACE = ['tonne', 'wind', 'beet', 'schild', 'blume', 'handel'];
const isBed = b => b === 'beet' || b === 'pilz' || b === 'hydro';
// Sorten: t Wachstumstage, e Ertrag, l Lichtbedarf, lo/hi Temperatur, n Nährwert
const BASE = {
  knoll: { name: 'Knollkraut', t: 4, e: 3, l: 1, lo: 5, hi: 24, n: 14, hue: 40 },
  bohne: { name: 'Aschebohne', t: 5, e: 4, l: 2, lo: 9, hi: 30, n: 12, hue: 100 },
  bleich: { name: 'Bleichpilz', t: 3, e: 2, l: 0, lo: 6, hi: 22, n: 10, hue: 280, pilz: 1 },
  frost: { name: 'Frostkohl', t: 6, e: 3, l: 1, lo: -4, hi: 16, n: 18, hue: 180 },
  glut: { name: 'Glutbeere', t: 7, e: 5, l: 2, lo: 14, hi: 36, n: 13, hue: 5 },
  sonne: { name: 'Sonnenwurz', t: 8, e: 3, l: 3, lo: 10, hi: 32, n: 30, hue: 55 },
  glimm: { name: 'Glimmpilz', t: 6, e: 3, l: 0, lo: 10, hi: 30, n: 22, hue: 150, pilz: 1 },
};
const MAT = { erde: 'Erde', lehm: 'Lehm', stein: 'Stein', schrott: 'Schrott', teile: 'Teile', gruen: 'Grünzeug', duenger: 'Dünger', kupfer: 'Kupfer', kristall: 'Kristall', kern: 'Glutkern' };
const PICKS = [['Alte Schaufel'], ['Stahlhacke', { schrott: 12, stein: 10 }], ['Kupferbohrer', { kupfer: 10, teile: 3 }], ['Presslufthammer', { kupfer: 20, stein: 30, teile: 6 }], ['Kristallfräse', { kristall: 10, kupfer: 20 }], ['Glutschneider', { kern: 6, kristall: 20 }]];
const TRAITS = { gold: ['Golden', 'vierfacher Verkaufswert'], leucht: ['Leuchtend', 'braucht kein Licht und spendet selbst welches'], riese: ['Riesenwuchs', 'doppelter Ertrag'] };
const RANKS = ['Gewöhnlich', 'Gut', 'Selten', 'Episch', 'Legendär'];
const score = p => p.e * 2 + p.n / 4 + (p.hi - p.lo) / 6 - p.t / 2 + (p.trait ? 12 : 0);
const rank = p => Math.max(0, Math.min(4, Math.floor((score(p) - 8) / 7)));
const badge = p => `<em class="r${rank(p)}">${'★'.repeat(rank(p) + 1)} ${RANKS[rank(p)]}${p.trait ? ' · ' + TRAITS[p.trait][0] : ''}</em>`;
const price = p => Math.round(p.n / 4 * (1 + rank(p) * .5) * (p.trait === 'gold' ? 4 : 1));
const level = () => Math.floor(Math.sqrt(S.xp / 15)) + 1;
const xpFor = l => 15 * (l - 1) ** 2;
function toast(t) { const el = document.createElement('div'); el.textContent = t; $('toasts').append(el); setTimeout(() => el.remove(), 2600); }
function xp(n) {
  const before = level(); S.xp += n;
  if (level() > before) {
    const neu = Object.values(BUILD).filter(b => b[4] === level()).map(b => b[1]);
    S.kraft = maxKraft(); toast(`⬆️ Stufe ${level()}! Kraft aufgefüllt${neu.length ? ' · neu: ' + neu.join(', ') : ''}`);
  }
}

let S;
function stone(level) {
  if (level === 0) return { open: 1 };
  const y = level * 3, r = Math.random();
  if (y > 27 && r < .06) return { k: 'kern' };
  if (y > 17 && r > .92) return { k: 'kristall' };
  if (y > 7 && r > .55 && r < .65) return { k: 'kupfer' };
  if (r < .10 + Math.min(y, 30) * .012) return { k: 'stein' };
  if (r < .34) return { k: 'lehm' };
  if (r < .44) return { k: 'schrott' };
  if (r < .50) return { k: 'wurzel' };
  if (r < .54) return { k: 'wasser' };
  if (r > .965) return { k: 'relikt' };
  return { k: 'erde' };
}
function newGame() {
  H = 4;
  const g = Array.from({ length: A * H }, (_, i) => stone(i / A | 0));
  for (const [x, z] of [[3, 3], [4, 3], [3, 4]]) g[A + z * W + x] = { open: 1 };
  g[A + 3 * W + 6] = { k: 'wasser' };
  return { g, xp: 0, pick: 1, marken: 0, ms: [], orders: [], stats: {}, day: 1, kraft: 10, satt: 80, wasser: 12, strom: 6, name: 'Mein Bunker', tint: 25,
    mat: { erde: 6, lehm: 2, stein: 2, schrott: 5, teile: 0, gruen: 0, duenger: 1 },
    sorten: structuredClone(BASE), saat: { knoll: 3, bohne: 2, bleich: 2 }, essen: { knoll: 5 },
    log: ['Tag 1. Die Luke ist zu. Ab hier entscheide ich.'], notiz: '' };
}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
function load() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }

const lv = i => i / A | 0, cx = i => i % W, cz = i => i % A / W | 0;
const nb = i => {
  const n = [];
  if (cx(i) > 0) n.push(i - 1); if (cx(i) < W - 1) n.push(i + 1);
  if (cz(i) > 0) n.push(i - W); if (cz(i) < D - 1) n.push(i + W);
  if (i >= A) n.push(i - A); if (i + A < S.g.length) n.push(i + A);
  return n;
};
const dist = (i, j) => Math.abs(cx(i) - cx(j)) + Math.abs(cz(i) - cz(j));
const around = (i, j) => lv(i) === lv(j) && Math.abs(cx(i) - cx(j)) <= 1 && Math.abs(cz(i) - cz(j)) <= 1;
const all = b => S.g.map((c, i) => c.b === b ? i : -1).filter(i => i >= 0);
const season = () => (S.day - 1) / 8 % 4 | 0;
const bedCount = () => all('bett').length ? 4 : 0;
const count = k => { S.stats[k] = (S.stats[k] || 0) + 1; };
const maxKraft = () => Math.max(4, 10 + level() - 1 + bedCount() - (S.satt < 25 ? 3 : 0) - (S.wasser <= 0 ? 3 : 0));
const cap = () => 10 + all('akku').length * 10;
const reachable = i => nb(i).some(n => S.g[n].open);

// Tageslicht fällt durch eine lückenlose Säule aus Spiegelschächten bis zur Oberfläche
const beam = i => { while (i >= A && S.g[i].b === 'schacht') i -= A; return i < A; };
function light(i) {
  if (i < A) return 3;
  let l = 0;
  if (S.g[i].b === 'schacht' && beam(i)) return 3;
  for (const n of nb(i)) if (lv(n) === lv(i) && S.g[n].b === 'schacht' && beam(n)) l = 2;
  for (const n of [...(S.strom > 0 ? all('lampe') : []), ...all('kristall'), ...S.g.flatMap((c, j) => c.p && S.sorten[c.p.s].trait === 'leucht' ? [j] : [])]) {
    if (lv(n) !== lv(i)) continue;
    const d = dist(i, n);
    if (d <= 2) l = Math.max(l, d <= 1 ? 3 : 2);
  }
  return l;
}
function temp(i) {
  const y = lv(i) * 3, out = SEASONS[season()][1];
  let t = y === 0 ? out : out * Math.max(0, 1 - y / 6) + 12 * Math.min(1, y / 6) + Math.min(18, Math.max(0, y - 6) * .8);
  for (const n of all('ofen')) if (around(i, n)) t += 8;
  return Math.round(t);
}
function piped() {
  const seen = new Set(), todo = all('brunnen').filter(i => nb(i).some(n => S.g[n].k === 'wasser'));
  while (todo.length) for (const n of nb(todo.pop())) if (S.g[n].b === 'rohr' && !seen.has(n)) { seen.add(n); todo.push(n); }
  return seen;
}
function problems(i) {
  const c = S.g[i], p = S.sorten[c.p.s], out = [], l = light(i), t = temp(i);
  if (p.trait !== 'leucht' && (p.pilz ? l > 1 : l < p.l)) out.push(p.pilz ? 'zu hell' : 'zu dunkel');
  if (t < p.lo) out.push('zu kalt'); if (t > p.hi) out.push('zu warm');
  if (!c.wet) out.push('durstig');
  return out;
}

let sel = -1;
const $ = id => document.getElementById(id);
const IC = { kraft: 'M13 2 4 14h6l-1 8 9-12h-6z', satt: 'M7 2v8a3 3 0 0 0 2 2.8V22h2v-9.2A3 3 0 0 0 13 10V2h-1.5v7h-1V2h-1v7h-1V2zm10 0c-2 1-3 4-3 8h2v12h2V2z', wasser: 'M12 2C8 8 5 11.5 5 15a7 7 0 0 0 14 0c0-3.500-3-7-7-13z', strom: 'M9 2h2v5h2V2h2v5h3v4a6 6 0 0 1-5 6v5h-2v-5a6 6 0 0 1-5-6V7h3z' };
const meter = (k, v, max, color, title) => `<div class="m" title="${title}" style="--c:${color}"><svg viewBox="0 0 24 24"><path d="${IC[k]}"/></svg><b>${v}</b><i><u style="width:${Math.max(0, Math.min(100, v / max * 100))}%"></u></i></div>`;
function hud() {
  const s = SEASONS[season()];
  $('title').innerHTML = `<b>${esc(S.name)}</b><span>Tag ${S.day} · ${s[0]} ${s[1]}°</span>`;
  $('stats').innerHTML = meter('kraft', S.kraft, maxKraft(), '#ffd35a', 'Kraft') + meter('satt', S.satt, 100, '#f08a52', 'Satt') + meter('wasser', S.wasser, 30, '#5fc3ee', 'Wasser') + meter('strom', S.strom, cap(), '#a9e06a', 'Strom');
  draw(); save();
}
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const cost = o => Object.entries(o).map(([k, v]) => `${v} ${MAT[k]}`).join(', ');
const can = o => Object.entries(o).every(([k, v]) => S.mat[k] >= v);
const pay = (o, f = -1) => { for (const k in o) S.mat[k] += f * o[k]; };
const gain = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; };
const note = t => { S.log.unshift(`Tag ${S.day}: ${t}`); S.log.length = Math.min(S.log.length, 60); };

// ---------- Blatt am unteren Rand ----------
let acts = [];
const btn = (label, fn, off, cls = '') => `<button class="${cls}" data-a="${acts.push(fn) - 1}" ${off ? 'disabled' : ''}>${label}</button>`;
function sheet(build) {
  acts = [];
  const h = build();
  $('sheet').innerHTML = `<button class="x" data-x>✕</button>` + h;
  $('sheet').hidden = false;
}
function close() { $('sheet').hidden = true; sel = -1; draw(); }
const say = (title, text) => sheet(() => `<h3>${title}</h3><p>${text}</p>`);
function tired(n) { if (S.kraft >= n) { S.kraft -= n; return false; } say('Zu erschöpft', 'Dafür reicht die Kraft heute nicht. Schlaf eine Nacht.'); return true; }

function tile(i) {
  sel = i; const c = S.g[i]; walk(i);
  if (lv(i) !== view) return;
  sheet(() => {
    if (!c.open) {
      if (!reachable(i)) return '<h3>Unbekannt</h3><p>Grab dich erst bis hierher vor.</p>';
      const g = GROUND[c.k];
      if (c.k === 'wasser') return '<h3>💧 Wasserader</h3><p>Nicht aufgraben. Bau direkt daneben einen Brunnen.</p>';
      return `<h3>${g[0]}</h3>` + btn(`⛏️ Graben (${g[2]} Kraft)`, () => dig(i));
    }
    const info = `<p><small>Licht ${light(i)}/3 · ${temp(i)}°</small></p>`;
    if (!c.b) {
      const top = i < A;
      return `<h3>${top ? 'Oberfläche' : 'Freier Raum'}</h3>${info}` + Object.entries(BUILD)
        .filter(([k, b]) => (top ? SURFACE.includes(k) : !['tonne', 'wind', 'handel'].includes(k)) && level() >= (b[4] || 1) && (k !== 'geo' || lv(i) >= 5))
        .map(([k, b]) => btn(`${icon(k)}<b>${b[1]}</b><small>${cost(b[2])}</small>`, () => { if (tired(1)) return; pay(b[2]); c.b = k; tile(i); }, !can(b[2]), 'card')).join('') .replace(/^/, '<div class="grid">') + '</div>';
    }
    const b = BUILD[c.b];
    let h = `<h3>${icon(c.b)} ${b[1]}</h3><p>${b[3]}</p>${info}`;
    if (isBed(c.b)) {
      if (!c.p) {
        const seeds = Object.entries(S.saat).filter(([k, n]) => n > 0 && !!S.sorten[k].pilz === (c.b === 'pilz'));
        h += seeds.length ? seeds.map(([k, n]) => { const p = S.sorten[k]; return btn(`🌱 ${esc(p.name)} ×${n}<br><small>${p.t} Tage · ${p.pilz ? 'dunkel' : 'Licht ' + p.l} · ${p.lo}–${p.hi}° · Ertrag ${p.e} · Nährwert ${p.n}</small> ${badge(p)}`, () => { S.saat[k]--; c.p = { s: k, g: 0, w: 0 }; tile(i); }); }).join('') : '<p>Keine passende Saat.</p>';
      } else {
        const p = S.sorten[c.p.s], ripe = c.p.g >= p.t, pr = problems(i);
        h += `<p><b>${esc(p.name)}</b> ${badge(p)} ${ripe ? '– reif!' : `– ${Math.floor(c.p.g)}/${p.t} Tage`}${!ripe && pr.length ? ` <br>❗ ${pr.join(', ')}` : ''}</p>`;
        if (ripe) h += btn('🧺 Ernten (1 Kraft)', () => harvest(i));
        h += btn('💧 Gießen (1 Wasser)', () => { S.wasser--; c.wet = 1; xp(1); tile(i); }, c.wet || S.wasser < 1);
        h += btn('✨ Düngen', () => { S.mat.duenger--; c.p.boost = 1; tile(i); }, c.p.boost || S.mat.duenger < 1);
        h += btn('🗑️ Ausreißen', () => { S.mat.gruen++; delete c.p; tile(i); });
      }
    }
    if (c.b === 'kurbel') h += btn('⚙️ Kurbeln (2 Kraft)', () => { if (tired(2)) return; S.strom = Math.min(cap(), S.strom + 4); tile(i); });
    if (c.b === 'handel') h += btn('⚖️ Handeln', () => trade());
    if (c.b === 'kueche') h += btn('🍲 Kochen', () => cook([]));
    if (c.b === 'schild') h += `<input id="in" maxlength="80" value="${esc(c.text || '')}">` + btn('Beschriften', () => { c.text = $('in').value; tile(i); });
    return h + '<br>' + btn('🔨 Abreißen', () => { pay(b[2], 1); if (c.p) S.mat.gruen++; delete c.p; delete c.b; delete c.text; tile(i); });
  });
  hud();
}
const need = i => Math.min(6, 1 + Math.floor(lv(i) / 3));
const digCost = i => Math.max(1, GROUND[S.g[i].k][2] + Math.floor(lv(i) / 3) - (S.pick >> 1));
function dig(i) {
  const c = S.g[i], g = GROUND[c.k], y = lv(i) * 3;
  const min = Math.max(need(i), c.k === 'kern' ? 4 : c.k === 'kristall' ? 3 : c.k === 'kupfer' ? 2 : 1);
  if (S.pick < min) return say('Zu hart', `Dafür brauchst du mindestens: ${PICKS[min - 1][0]}. Verbessern kannst du unter „Buch“.`);
  if (tired(digCost(i))) return;
  const luck = Math.random() < .03 + S.pick * .02 ? 2 : 1;
  for (const k in g[3]) { S.mat[k] += g[3][k] * luck; toast(`+${g[3][k] * luck} ${MAT[k]}${luck > 1 ? ' · Glückstreffer!' : ''}`); }
  S.g[i] = { open: 1 }; count('dug'); xp(2 + Math.floor(y / 4));
  if (lv(i) >= H - 2 && H < MAXH) { for (let k = 0; k < A; k++) S.g.push(stone(H)); H++; toast('🕳️ Eine tiefere Ebene tut sich auf …'); }
  if (c.k === 'relikt') {
    const k = pick(['frost', 'glut', 'glimm', 'sonne']), n = 1 + rnd(2);
    gain(S.saat, k, n); S.mat.teile += 1 + Math.floor(y / 12); xp(10);
    note(`Ein alter Vorratsraum: ${n}× Saat ${S.sorten[k].name} und Teile.`);
    sel = i; hud(); return say('Ein Fund!', S.log[0]);
  }
  tile(i);
}
const yieldOf = (p, boost) => (p.e + (boost ? 1 : 0)) * (p.trait === 'riese' ? 2 : 1);
function collect(i) {
  const c = S.g[i], k = c.p.s, p = S.sorten[k], n = yieldOf(p, c.p.boost);
  gain(S.essen, k, n); gain(S.saat, k, 1 + rnd(2)); S.mat.gruen += 1 + rnd(2); count('harvest'); xp(3 + rank(p) * 3); delete c.p;
  return n;
}
function harvest(i) {
  const c = S.g[i], k = c.p.s, p = S.sorten[k];
  if (tired(1)) return;
  const partner = nb(i).map(j => S.g[j].p).find(q => q && q.g >= S.sorten[q.s].t / 2 && !S.sorten[q.s].pilz === !p.pilz);
  const n = collect(i);
  if (partner && Math.random() < (partner.s === k ? .12 : .4)) return cross(p, S.sorten[partner.s]);
  toast(`+${n} ${p.name}`); tile(i);
}
function cross(a, b) {
  const gene = k => Math.random() < .5 ? a[k] : b[k], mut = () => rnd(4) - 1, clamp = (v, l, h) => Math.max(l, Math.min(h, v));
  const c = { name: a === b ? a.name + ' II' : a.name.slice(0, Math.ceil(a.name.length / 2)) + b.name.slice(b.name.length >> 1).toLowerCase(),
    t: clamp(gene('t') - mut(), 2, 12), e: clamp(gene('e') + mut(), 1, 12), l: gene('l'), lo: clamp(gene('lo') - mut() * 2, -15, 20), hi: clamp(gene('hi') + mut() * 2, 14, 45),
    n: clamp(Math.round((a.n + b.n) / 2) + mut() * 3, 6, 80), hue: Math.round((a.hue + b.hue) / 2 + rnd(60) - 30), pilz: a.pilz, gen: Math.max(a.gen || 1, b.gen || 1) + 1 };
  const inherited = gene('trait');
  c.trait = inherited && Math.random() < .5 ? inherited : Math.random() < .08 ? pick(Object.keys(TRAITS)) : undefined;
  const id = 'x' + S.day + '_' + rnd(1e6);
  S.sorten[id] = c; S.saat[id] = 2; count('cross'); xp(12 + rank(c) * 10); note(`Neue Sorte gezüchtet: ${c.name} (${RANKS[rank(c)]}).`); hud();
  sheet(() => `<h3>🧬 Neue Sorte!</h3><p>${badge(c)}</p><p>Generation ${c.gen} · ${c.t} Tage · Ertrag ${c.e} · ${c.lo}–${c.hi}° · Nährwert ${c.n}${c.trait ? ` · ${TRAITS[c.trait][1]}` : ''}. 2× Saat.</p><input id="in" maxlength="24" value="${esc(c.name)}">` + btn('Taufen', () => { c.name = $('in').value.trim() || c.name; close(); hud(); }));
}
const WARE = [['Teile', 40, () => S.mat.teile++], ['5 Kupfer', 60, () => S.mat.kupfer += 5, 3], ['2 Kristall', 120, () => S.mat.kristall += 2, 6], ['Überraschungssaat', 90, () => gain(S.saat, pick(['frost', 'glut', 'glimm', 'sonne']), 2)]];
function order() {
  const k = pick(Object.keys(BASE).filter(k => S.stats.harvest > 8 || ['knoll', 'bohne', 'bleich'].includes(k))), n = 3 + rnd(3 + level());
  return { k, n, pay: Math.round(n * price(BASE[k]) * 2.2), teile: Math.random() < .35 ? 1 : 0 };
}
function trade() {
  while (S.orders.length < 3) S.orders.push(order());
  sheet(() => `<h3>⚖️ Handelsluke</h3><p>🪙 ${S.marken} Marken</p><p><small>Aufträge (freiwillig)</small></p>`
    + S.orders.map((o, j) => btn(`${o.n}× ${BASE[o.k].name} → 🪙${o.pay}${o.teile ? ' + Teil' : ''} <small>(hast ${S.essen[o.k] || 0})</small>`, () => { S.essen[o.k] -= o.n; S.marken += o.pay; S.mat.teile += o.teile; S.orders.splice(j, 1); count('orders'); xp(15); toast(`+${o.pay} Marken`); trade(); }, (S.essen[o.k] || 0) < o.n)).join('')
    + '<p><small>Alles einer Sorte verkaufen</small></p>' + Object.entries(S.essen).filter(e => e[1] > 0).map(([k, n]) => btn(`${n}× ${esc(S.sorten[k].name)} → 🪙${n * price(S.sorten[k])}`, () => { S.marken += n * price(S.sorten[k]); S.essen[k] = 0; xp(2); trade(); })).join('')
    + '<p><small>Kaufen</small></p>' + WARE.filter(w => level() >= (w[3] || 1)).map(w => btn(`${w[0]} 🪙${w[1]}`, () => { S.marken -= w[1]; w[2](); trade(); }, S.marken < w[1])).join(''));
}
const GOALS = [['Erster Spatenstich', 'dug', 10, 20], ['Maulwurf', 'dug', 75, 80], ['Berggeist', 'dug', 250, 300], ['Grüner Daumen', 'harvest', 10, 30], ['Kornkammer', 'harvest', 100, 200], ['Selbstversorgung', 'harvest', 500, 800], ['Erste Kreuzung', 'cross', 1, 40], ['Züchterhand', 'cross', 10, 200], ['Genmeister', 'cross', 40, 700], ['Verlässlich', 'orders', 5, 100], ['Großhändler', 'orders', 30, 500], ['Wanderer', 'trips', 10, 60], ['Kartograph', 'trips', 60, 300], ['Kochkunst', 'cooked', 15, 80]];
const upgradePick = () => { const u = PICKS[S.pick]; pay(u[1]); S.pick++; xp(25); toast(`⛏️ ${u[0]}!`); book(); };
function cook(pot) {
  sheet(() => {
    const left = Object.entries(S.essen).map(([k, n]) => [k, n - pot.filter(x => x === k).length]).filter(x => x[1] > 0);
    return `<h3>🍲 Kochtopf</h3><p>${pot.map(k => esc(S.sorten[k].name)).join(' + ') || 'Wirf bis zu 3 Zutaten hinein.'}</p>`
      + left.map(([k, n]) => btn(`${esc(S.sorten[k].name)} ×${n}`, () => cook([...pot, k]), pot.length >= 3)).join('') + '<br>'
      + btn('Kochen &amp; essen (1 Wasser)', () => {
        const mix = new Set(pot).size;
        pot.forEach(k => S.essen[k]--); S.wasser--;
        const v = Math.round(pot.reduce((s, k) => s + S.sorten[k].n, 0) * (1 + .25 * mix));
        S.satt = Math.min(100, S.satt + v); count('cooked'); xp(3 + mix * 2);
        const bonus = mix > 1 ? mix : 0; S.kraft += bonus; hud();
        say('Mahlzeit!', `+${v} satt${bonus ? `, und die Abwechslung gibt +${bonus} Kraft` : ''}.`);
      }, !pot.length || S.wasser < 1);
  });
}
function night() {
  const water = piped(), out = [];
  const reif = () => S.g.filter(c => c.p && c.p.g >= S.sorten[c.p.s].t).length;
  for (const i of [...all('beet'), ...all('pilz'), ...all('hydro')]) {
    const c = S.g[i];
    if (!c.wet && nb(i).some(n => water.has(n)) && S.wasser > 0) { S.wasser--; c.wet = 1; }
    if (c.p && c.p.g < S.sorten[c.p.s].t) {
      if (!problems(i).length) { c.p.g += (c.p.boost ? 1.5 : 1) * (c.b === 'hydro' ? 1.5 : 1); c.p.w = 0; }
      else if (++c.p.w >= 4) { out.push(`${S.sorten[c.p.s].name} ist eingegangen.`); delete c.p; S.mat.gruen++; }
    }
    c.wet = 0;
  }
  S.strom = Math.max(0, S.strom - all('lampe').length);
  S.strom = Math.min(cap(), S.strom + all('geo').length * 12);
  let ernte = 0, erz = {};
  for (const d of all('drohne')) {
    if (S.strom < 2) break; S.strom -= 2;
    S.g.forEach((c, i) => {
      if (!c.p || c.p.g < S.sorten[c.p.s].t || !around(i, d)) return;
      const k = c.p.s; ernte += collect(i);
      if (S.saat[k] > 0) { S.saat[k]--; c.p = { s: k, g: 0, w: 0 }; }
    });
  }
  for (const d of all('bohrer')) {
    if (S.strom < 3) break; S.strom -= 3;
    const y = lv(d) * 3, k = pick(y > 27 ? ['kristall', 'kern', 'kupfer'] : y > 17 ? ['kupfer', 'kristall', 'stein'] : y > 7 ? ['kupfer', 'stein', 'schrott'] : ['stein', 'schrott', 'lehm']), n = 1 + rnd(3);
    S.mat[k] += n; gain(erz, k, n);
  }
  if (ernte) out.push(`🛸 Drohnen: ${ernte} Ernte.`);
  if (Object.keys(erz).length) out.push(`⛏️ Bohrer: ${cost(erz)}.`);
  for (const _ of all('wind')) S.strom = Math.min(cap(), S.strom + rnd(6));
  S.wasser += all('brunnen').filter(i => nb(i).some(n => S.g[n].k === 'wasser')).length * 4;
  if (season() < 3) for (const _ of all('tonne')) S.wasser += rnd(4);
  for (const _ of all('kompost')) if (S.mat.gruen >= 2) { S.mat.gruen -= 2; S.mat.duenger++; }
  S.wasser = Math.max(0, S.wasser - 1);
  S.satt = Math.max(0, S.satt - 20);
  S.day++; S.kraft = maxKraft();
  if (all('radio').length && Math.random() < .3) out.push('📻 „' + pick(['…im Norden soll wieder etwas blühen…', '…falls das jemand hört: ihr seid nicht allein…', '…Regen in drei Tagen. Vielleicht…', '…wer Glutbeeren hat, hält sie warm…']) + '“');
  if (reif()) out.push(`✨ ${reif()} Pflanzen sind erntereif.`);
  xp(3);
  out.forEach(note);
  hud();
  say(`Tag ${S.day}`, [...out, S.satt < 25 ? 'Dein Magen knurrt.' : '', S.wasser <= 0 ? 'Du hast Durst.' : ''].filter(Boolean).join('<br>') || 'Eine ruhige Nacht.');
}

// ---------- Draußen ----------
const PLACES = {
  'Versunkene Stadt': [{ schrott: 5, teile: 1 }, ['frost']],
  'Toter Wald': [{ gruen: 5, erde: 3 }, ['glimm', 'bleich']],
  'Glasgärtnerei': [{ lehm: 3 }, ['glut', 'sonne', 'bohne']],
  'Trockenes Flussbett': [{ stein: 4, lehm: 3 }, ['knoll', 'frost']],
  'Kupfermine (Stufe 4)': [{ kupfer: 5, stein: 3 }, ['glimm'], 4],
  'Der Krater (Stufe 9)': [{ kristall: 3, kern: 1, teile: 2 }, ['sonne', 'glut'], 9],
};
function outside() {
  sheet(() => '<h3>🥾 Nach draußen</h3><p><small>Kostet 4 Kraft und 1 Wasser.</small></p>' + Object.keys(PLACES).map(n => btn(n, () => trip(n), S.wasser < 1 || level() < (PLACES[n][2] || 1))).join(''));
}
function trip(name) {
  if (tired(4)) return;
  S.wasser--;
  const [loot, seeds] = PLACES[name];
  const take = f => {
    const got = [];
    for (const k in loot) { const n = Math.ceil(Math.random() * loot[k] * f * (1 + level() / 10)); S.mat[k] += n; got.push(`${n} ${MAT[k]}`); }
    if (Math.random() < .4 * f) { const k = pick(seeds); gain(S.saat, k, 1); got.push(`Saat: ${S.sorten[k].name}`); }
    return got.join(', ');
  };
  const done = t => { count('trips'); xp(8); note(`${name}: ${t}`); hud(); say(name, t); };
  hud();
  sheet(() => `<h3>${name}</h3><p>${pick(['Ein halb eingestürzter Keller gähnt vor dir.', 'Am Horizont braut sich Staub zusammen.', 'Du findest frische Spuren. Nicht deine.', 'Unter einer Plane klappert etwas im Wind.'])}</p>`
    + btn('Vorsichtig sammeln', () => done(`Du bringst mit: ${take(1)}.`))
    + btn('Tiefer hineinwagen', () => {
      if (Math.random() < .65) return done(`Es hat sich gelohnt: ${take(2)}.`);
      S.kraft = 0; S.satt = Math.max(0, S.satt - 15); done('Du verläufst dich und kommst völlig erschöpft mit leeren Händen heim.');
    }));
}
function stock() {
  sheet(() => '<h3>📦 Lager</h3><p>' + Object.entries(S.mat).map(([k, v]) => `${MAT[k]} ${v}`).join(' · ') + '</p><p><small>Essen (antippen = roh essen)</small></p>'
    + Object.entries(S.essen).filter(e => e[1] > 0).map(([k, n]) => btn(`${esc(S.sorten[k].name)} ×${n} (+${S.sorten[k].n})`, () => { S.essen[k]--; S.satt = Math.min(100, S.satt + S.sorten[k].n); hud(); stock(); })).join(''));
}
function book() {
  sheet(() => {
    const l = level(), u = PICKS[S.pick];
    const goals = GOALS.map(([t, k, n, m], j) => S.ms.includes(j) ? '' : btn(`${t} <small>${Math.min(S.stats[k] || 0, n)}/${n} · 🪙${m}</small>`, () => { S.ms.push(j); S.marken += m; xp(20); toast(`🏆 ${t}: +${m} Marken`); book(); }, (S.stats[k] || 0) < n)).join('');
    return `<h3>📓 Stufe ${l}</h3><div class="xp"><u style="width:${(S.xp - xpFor(l)) / (xpFor(l + 1) - xpFor(l)) * 100}%"></u></div><p><small>${S.xp - xpFor(l)} / ${xpFor(l + 1) - xpFor(l)} XP · 🪙 ${S.marken} · tiefste Ebene ${H - 1}</small></p>`
    + `<p>⛏️ <b>${PICKS[S.pick - 1][0]}</b></p>` + (u ? btn(`Verbessern: ${u[0]}<br><small>${cost(u[1])}</small>`, upgradePick, !can(u[1])) : '')
    + `<p><b>🏆 Meilensteine</b></p>${goals}<p><b>🧬 Sammlung</b> <small>${Object.keys(S.sorten).length} Sorten</small></p><p>` + Object.values(S.sorten).sort((a, b) => score(b) - score(a)).map(p => `${esc(p.name)} ${badge(p)}`).join('<br>') + `</p><textarea id="no" rows="3" placeholder="Deine Notizen und Pläne">${esc(S.notiz)}</textarea><p><small>Name des Bunkers</small></p><input id="in" maxlength="30" value="${esc(S.name)}">`
    + btn('Speichern', () => { S.name = $('in').value.trim() || S.name; S.notiz = $('no').value; hud(); close(); })
    + btn('🎨 Wandfarbe', () => { S.tint = (S.tint + 45) % 360; hud(); })
    + btn('Neu anfangen', () => sheet(() => '<h3>Wirklich alles löschen?</h3>' + btn('Ja, neuer Bunker', () => { S = newGame(); setView(1); hud(); close(); })))
    + '<p><small>' + S.log.map(esc).join('<br>') + '</small></p>';
  });
}

const NAV = [['Raus', 'M13 5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM9 8l-3 3 1.500 1.500L10 10l1 1-2 7-4 4 2 1 4-5 1-3 3 3v6h2v-7l-3-4 .5-2.500L17 13h4v-2h-3l-4-5z', outside], ['Lager', 'M3 7l9-5 9 5v10l-9 5-9-5zm9-2.700L6 7.500l6 3.300 6-3.300z', stock], ['Buch', 'M4 3h7v18H4zm9 0h7v18h-7z', book], ['Schlafen', 'M14 2a10 10 0 1 0 8 14A9 9 0 0 1 14 2z', sleep]];
$('bar').innerHTML = NAV.map(([t, p]) => `<button><svg viewBox="0 0 24 24"><path d="${p}"/></svg>${t}</button>`).join('');
[...$('bar').children].forEach((b, n) => b.onclick = () => { sel = -1; NAV[n][2](); });
function sleep() {
  const f = $('fade');
  if (f.classList.contains('on')) return;
  close(); f.innerHTML = `<div>Tag ${S.day + 1}</div>`; f.classList.add('on');
  setTimeout(() => { night(); f.classList.remove('on'); }, 1100);
}
$('sheet').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  if ('x' in b.dataset) return close();
  acts[b.dataset.a](); hud();
};
addEventListener('DOMContentLoaded', () => {
$('up').onclick = () => setView(view - 1);
$('down').onclick = () => setView(view + 1);
const saved = load();
S = saved || newGame();
H = S.g.length / A;
view = 1; hud(); walk(A + 3 * W + 3);
requestAnimationFrame(loop);
$('go').textContent = saved ? 'Weiterspielen' : 'Luke schließen';
$('go').onclick = () => {
  $('start').classList.add('gone');
  if (!saved) say('Dein Reich', 'Die Welt oben ist Asche. Unter deinen Füßen gehört alles dir.<br><br>Tippe auf ein Feld, um zu graben oder zu bauen. Wischen dreht die Ansicht, zwei Finger zoomen, die Pfeile rechts wechseln die Ebene. Es gibt keine Aufträge und kein Ende. Tipp für den Anfang: Ein Beet an der Oberfläche bekommt Licht, eine Pilzkiste gehört ins Dunkle.');
};
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js');
});
