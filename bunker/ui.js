import * as R from './rules.js';
import * as V from './view.js';
const { ITEMS, FLOORS, WALLS, MAT } = R;
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const cost = o => Object.entries(o).map(([k, v]) => `<span class="${R.S.mat[k] >= v ? '' : 'no'}">${v} ${MAT[k]}</span>`).join(' · ');
let tool = null, tab = 'Nutzen', moving = null, open = null;

// ---------- Töne ----------
let audio;
function beep(f, d = .07, type = 'triangle') {
  audio = audio || new (window.AudioContext || window.webkitAudioContext)();
  const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .6, t + d);
  g.gain.setValueAtTime(.08, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
  o.connect(g).connect(audio.destination); o.start(t); o.stop(t + d);
}
function toast(t) { const el = document.createElement('div'); el.textContent = t; $('toasts').append(el); while ($('toasts').children.length > 4) $('toasts').firstChild.remove(); setTimeout(() => el.remove(), 2200); }

function refresh() {
  R.events.splice(0).forEach(toast);
  const S = R.S, l = R.level();
  $('title').innerHTML = `<b>${esc(S.name)}</b><span>Stufe ${l} · Ebene ${S.d + 1} · 🪙 ${S.marken}</span>`;
  $('xp').style.width = (S.xp - R.xpFor(l)) / (R.xpFor(l + 1) - R.xpFor(l)) * 100 + '%';
  $('res').innerHTML = ['holz', 'stein', 'erde', 'schrott', 'wasser', 'kupfer', 'kristall', 'kern'].filter(k => S.mat[k] || !['kupfer', 'kristall', 'kern'].includes(k)).map(k => `<span class="c-${k}">${MAT[k]} <b>${S.mat[k]}</b></span>`).join('') + `<span>Satt <b>${Math.round(S.satt)}%</b>${S.satt > 50 ? ' +25%' : ''}</span>`;
  $('up').disabled = !S.d; $('lvl').innerHTML = `Ebene<b>${S.d + 1}</b>`;
  V.rebuild(); R.save();
}

// ---------- Blatt unten ----------
let acts = [];
const btn = (label, fn, off, cls = '') => `<button class="${cls}" data-a="${acts.push(fn) - 1}" ${off ? 'disabled' : ''}>${label}</button>`;
function sheet(build) { acts = []; open = build; const h = build(); $('sheet').innerHTML = `<button class="x" data-x aria-label="Schließen">✕</button>${h}`; $('sheet').hidden = false; V.setLift(.2); }
function close() { open = null; $('sheet').hidden = true; V.setLift(0); V.select(-1); }
function reopen() { if (!open) return; const y = $('sheet').scrollTop; sheet(open); $('sheet').scrollTop = y; }
function setTool(t, label) { tool = t; moving = null; $('tool').hidden = !t; if (t) $('tool').innerHTML = `<span>${label} – tippe auf Felder</span><button id="done">Fertig</button>`; if (t) $('done').onclick = () => setTool(null); }

const img = (key, make) => `<img src="${V.thumb(key, make)}" alt="">`;
function buildMenu() {
  setTool(null);
  sheet(() => {
    const tabs = ['Nutzen', 'Möbel', 'Licht', 'Deko', 'Boden', 'Wand'];
    let h = '<div class="tabs">' + tabs.map(t => btn(t, () => { tab = t; }, false, t === tab ? 'on' : '')).join('') + '</div><div class="grid">';
    if (tab === 'Boden' || tab === 'Wand') {
      const list = tab === 'Boden' ? FLOORS : WALLS, kind = tab === 'Boden' ? 'f' : 'w';
      h += list.map(([name, m, lvl], j) => btn(`${img(m, V.asset(m))}<b>${name}</b><small>${R.level() < lvl ? 'ab Stufe ' + lvl : 'kostenlos'}</small>`, () => { close(); setTool({ kind, j }, name); }, R.level() < lvl, 'card')).join('');
    } else h += Object.entries(ITEMS).filter(([, i]) => i.cat === tab).map(([k, i]) => btn(`${img(k, () => V.model(k))}<b>${i.name}</b><small>${R.level() < i.lvl ? 'ab Stufe ' + i.lvl : cost(i.cost)}</small>`, () => { close(); setTool({ kind: 'item', t: k }, i.name); }, R.level() < i.lvl || !R.can(i.cost), 'card')).join('');
    return h + '</div>';
  });
}

function cellMenu(i) {
  V.select(i);
  sheet(() => {
    const c = R.grid()[i];
    if (!c.i) return '<h3>Leer</h3>';
    const t = c.i.t, item = ITEMS[t];
    let h = `<h3>${item.name}</h3>`;
    if (item.bed) {
      if (!c.i.p) {
        const seeds = Object.entries(R.S.saat).filter(([, n]) => n > 0);
        h += `<p><small>Säen kostet 1 Wasser. Wachstumslampen und Brunnen in der Nähe beschleunigen, Pilze mögen es dunkel.</small></p>` + (seeds.length ? seeds.map(([k, n]) => btn(`🌱 ${esc(R.S.sorten[k].name)} ×${n}<br>${badge(R.S.sorten[k])}`, () => { R.plant(i, k); V.swing('pick'); })).join('') : '<p>Keine Saat. Geh nach draußen oder ernte.</p>');
      } else {
        const p = R.S.sorten[c.i.p.s], f = Math.min(1, c.i.p.g / p.t);
        h += `<p><b>${esc(p.name)}</b> ${badge(p)}</p><div class="bar"><u style="width:${f * 100}%"></u></div><p><small>Wachstum ×${R.speed(R.grid(), i).toFixed(1)} · wächst bei allem, was du tust</small></p>`;
        if (f < 1) h += btn('🤲 Pflegen', () => { R.care(i); V.swing('pick'); beep(520); });
      }
    }
    if (t === 'kueche') h += btn('🍲 Kochen', () => cook([]));
    if (t === 'handel') h += btn('⚖️ Handeln', trade);
    return h + '<hr>' + btn('↻ Drehen', () => { c.i.r = (c.i.r + 1) % 4; }) + btn('✥ Verschieben', () => { close(); setTool({ kind: 'move', from: i }, item.name + ' verschieben'); }) + btn('✕ Abbauen', () => { R.remove(i); close(); });
  });
}
const badge = p => `<em class="r${Math.min(5, R.rank(p))}">${'★'.repeat(Math.min(5, R.rank(p)) + 1)} ${R.rankName(p)}${p.trait ? ' · ' + p.trait : ''}</em>`;

function harvest(i) {
  const neu = R.harvest(i); beep(700, .12, 'sine'); V.swing('pick');
  if (neu) sheet(() => `<h3>🧬 Neue Sorte!</h3><p>${badge(neu)}</p><p>Generation ${neu.gen} · Ertrag ${neu.e} · Nährwert ${neu.n} · Wachstum ${neu.t}${neu.trait ? ' · ' + R.TRAITS[neu.trait] : ''}</p><input id="in" maxlength="24" value="${esc(neu.name)}">` + btn('Taufen', () => { neu.name = $('in').value.trim() || neu.name; close(); }));
}
function tap(i) {
  const c = R.grid()[i];
  if (c.k) {
    if (!R.reachable(i)) return;
    close(); setTool(null); V.select(i);
    return V.walkTo(i, () => { V.swing(); const res = R.dig(i); beep(res === 'open' ? 180 : res === 'water' ? 620 : 120 + Math.random() * 40, res === 'open' ? .18 : .07, res === 'water' ? 'sine' : 'square'); refresh(); });
  }
  if (tool) {
    if (tool.kind === 'item') { if (!c.i && R.place(i, tool.t)) beep(330); }
    else if (tool.kind === 'move') { if (!c.i) { c.i = R.grid()[tool.from].i; delete R.grid()[tool.from].i; setTool(null); } }
    else { c[tool.kind] = tool.j; beep(260); }
    return refresh();
  }
  if (c.i) {
    const p = c.i.p;
    V.select(i);
    return V.walkTo(i, () => { if (p && c.i?.p === p && p.g >= R.S.sorten[p.s].t) harvest(i); else cellMenu(i); refresh(); });
  }
  close(); V.walkTo(i);
}

function outside() {
  sheet(() => '<h3>🥾 Nach draußen</h3><p><small>Immer möglich. Mit Essen im Gepäck bringst du 50% mehr mit. Höhere Stufe öffnet neue Gebiete.</small></p>'
    + Array.from({ length: R.zones() }, (_, j) => R.zones() - j).slice(0, 8).map(z => btn(`${R.zoneName(z)} <small>Zone ${z}</small>`, () => { R.explore(z); beep(440, .2, 'sine'); })).join(''));
}
function cook(pot) {
  sheet(() => `<h3>🍲 Kochtopf</h3><p>${pot.map(k => esc(R.S.sorten[k].name)).join(' + ') || 'Bis zu 3 Zutaten. Abwechslung lohnt sich.'}</p>`
    + Object.entries(R.S.essen).map(([k, n]) => [k, n - pot.filter(x => x === k).length]).filter(x => x[1] > 0).map(([k, n]) => btn(`${esc(R.S.sorten[k].name)} ×${n}`, () => cook([...pot, k]), pot.length >= 3)).join('')
    + '<hr>' + btn('Kochen (1 Wasser)', () => { R.cook(pot); cook([]); }, !pot.length || R.S.mat.wasser < 1));
}
function trade() {
  sheet(() => `<h3>⚖️ Handel · 🪙 ${R.S.marken}</h3><p><small>Aufträge</small></p>`
    + R.orders().map((o, j) => btn(`${o.n}× ${esc(R.S.sorten[o.s].name)} → 🪙${o.pay} <small>(${R.S.essen[o.s] || 0})</small>`, () => R.deliver(j), (R.S.essen[o.s] || 0) < o.n)).join('')
    + '<p><small>Ernte verkaufen</small></p>' + Object.entries(R.S.essen).filter(e => e[1] > 0).map(([k, n]) => btn(`${n}× ${esc(R.S.sorten[k].name)} → 🪙${n * R.price(R.S.sorten[k])}`, () => R.sell(k))).join('')
    + '<p><small>Kaufen</small></p>' + R.SHOP.map(([n, p], j) => btn(`${n} 🪙${p}`, () => R.buy(j), R.S.marken < p)).join(''));
}
function stock() {
  sheet(() => '<h3>📦 Vorräte</h3><p><small>Antippen zum Essen. Über 50% satt gibt 25% mehr Ausbeute.</small></p>'
    + (Object.entries(R.S.essen).filter(e => e[1] > 0).map(([k, n]) => btn(`${esc(R.S.sorten[k].name)} ×${n} <small>+${R.S.sorten[k].n}</small>`, () => R.eat(k))).join('') || '<p>Noch nichts geerntet.</p>')
    + '<p><small>Saat</small></p><p>' + Object.entries(R.S.saat).filter(e => e[1] > 0).map(([k, n]) => `${esc(R.S.sorten[k].name)} ×${n}`).join(' · ') + '</p>');
}
function book() {
  sheet(() => `<h3>📓 Buch</h3><p>⛏️ <b>Werkzeug Stufe ${R.S.pick}</b></p>` + btn(`Verbessern<br><small>${cost(R.pickCost())}</small>`, () => { R.upgrade(); beep(520, .3); }, !R.can(R.pickCost()))
    + '<p><b>🏆 Meilensteine</b></p>' + R.GOALS.map(R.goal).map(g => btn(`${g.name} <small>${Math.min(g.have, g.need)}/${g.need} · 🪙${g.reward}</small>`, () => R.claim(g.k), g.have < g.need)).join('')
    + `<p><b>🧬 Sorten</b> <small>${Object.keys(R.S.sorten).length}</small></p><p>` + Object.values(R.S.sorten).sort((a, b) => R.score(b) - R.score(a)).slice(0, 30).map(p => `${esc(p.name)} ${badge(p)}`).join('<br>') + '</p>'
    + `<p><small>Name des Bunkers</small></p><input id="in" maxlength="30" value="${esc(R.S.name)}">` + btn('Speichern', () => { R.S.name = $('in').value.trim() || R.S.name; })
    + btn('Neu anfangen', () => sheet(() => '<h3>Wirklich alles löschen?</h3>' + btn('Ja, neuer Bunker', () => { R.reset(); close(); setTool(null); }))));
}

$('sheet').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if ('x' in b.dataset) return close();
  const before = open;
  acts[b.dataset.a]();
  if (open === before) reopen(); // Menü neu zeichnen, wenn die Aktion kein anderes geöffnet hat
  refresh();
};
for (const [id, fn] of [['nav-build', buildMenu], ['nav-out', outside], ['nav-stock', stock], ['nav-book', book]]) $(id).onclick = () => { setTool(null); V.select(-1); fn(); refresh(); };
$('turn').onclick = V.turn; $('center').onclick = V.home;
for (const [id, d] of [['up', -1], ['down', 1]]) $(id).onclick = () => { close(); setTool(null); R.goto(R.S.d + d); refresh(); V.walkTo(5 * R.N + 5); };

const saved = R.load();
V.loadAll(p => { $('load').style.width = p * 100 + '%'; }).then(() => {
  V.onTap(tap); refresh(); V.walkTo(5 * R.N + 5); V.start();
  $('go').disabled = false; $('go').textContent = saved ? 'Weiterspielen' : 'Luke öffnen';
  $('go').onclick = () => {
    $('start').classList.add('gone'); beep(200, .4, 'sine');
    if (!saved) sheet(() => '<h3>Dein Bunker</h3><p>Tippe auf das Gestein am Rand, um zu graben. Unter <b>Bauen</b> richtest du alles ein, wie du willst. Tippe auf ein Beet, um zu säen.</p><p><small>Nichts läuft in Echtzeit. Pflanzen wachsen, während du etwas tust.</small></p>');
  };
}).catch(e => { $('go').textContent = 'Laden fehlgeschlagen'; console.error(e); });
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
window.game = { R, V, tap }; // für Tests
